import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { parseDictionaryPath } from '../../config/routes';
import {
  BookOpen,
  Search,
  Volume2,
  X,
  Loader2,
  AlertCircle,
  ArrowRight,
  Copy,
  Check,
  Quote,
  Moon,
  Sun,
  ArrowLeft,
  Sparkles,
  BookMarked,
  CheckCircle2,
} from 'lucide-react';

type SearchMode = 'all' | 'word' | 'idiom';
type EntryTab = 'meanings' | 'idioms' | 'compounds';

interface TdkAuthor {
  tam_adi?: string;
  kisa_adi?: string;
}

interface TdkExample {
  ornek: string;
  yazar?: TdkAuthor[];
}

interface TdkProperty {
  tam_adi?: string;
  kisa_adi?: string;
}

interface TdkMeaning {
  anlam_id?: string;
  anlam_sira?: string;
  anlam: string;
  fiil?: string;
  ozelliklerListe?: TdkProperty[];
  orneklerListe?: TdkExample[];
}

interface TdkIdiomRef {
  madde_id: string;
  madde: string;
  on_taki?: string | null;
}

interface TdkEntry {
  madde_id?: string;
  madde: string;
  on_taki?: string | null;
  lisan?: string;
  telaffuz?: string;
  birlesikler?: string | null;
  isIdiomOrProverb?: boolean;
  anlamlarListe?: TdkMeaning[];
  atasozu?: TdkIdiomRef[];
}

interface TdkSearchResponse {
  query: string;
  resolvedQuery?: string;
  mode: SearchMode;
  entries: TdkEntry[];
  idiomsAndProverbs: TdkIdiomRef[];
  enrichedIdioms: TdkEntry[];
  suggestions: string[];
  source: string;
  error?: string;
}

interface TdkHighlightsResponse {
  karistirma: { id: string; yanlis: string; dogru: string }[];
  syyd: { id: string; yanliskelime: string; dogrukelime: string }[];
  yabanci: {
    karsid: string;
    kkelime: string;
    kkoken: string;
    kkarsilik: string;
    anlam: string;
  } | null;
  kural: { adi: string; url: string }[];
  sayac?: string | null;
}

const TURKISH_SPECIAL_CHARS = ['â', 'î', 'û', 'ç', 'ğ', 'ı', 'ö', 'ş', 'ü'];
const STARTER_WORDS = ['kalem', 'bilgi', 'kitap', 'vatan', 'merhamet', 'azim', 'hâkim', 'kâğıt'];
const STARTER_IDIOMS = [
  'gözden düşmek',
  'damlaya damlaya göl olur',
  'etekleri zil çalmak',
  'sakla samanı gelir zamanı',
  'ağaç yaşken eğilir',
  'gönül almak',
];

function syllabifyTurkishWord(word: string): string | null {
  const clean = (word || '').trim();
  if (!clean || clean.includes(' ') || clean.length < 3 || /[^a-zçğıöşüâîû]/i.test(clean)) {
    return null;
  }
  const vowels = new Set(['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü', 'â', 'î', 'û', 'A', 'E', 'I', 'İ', 'O', 'Ö', 'U', 'Ü', 'Â', 'Î', 'Û']);
  const chars = Array.from(clean);
  const vowelIndices: number[] = [];
  chars.forEach((ch, idx) => {
    if (vowels.has(ch)) vowelIndices.push(idx);
  });
  if (vowelIndices.length <= 1) return clean;

  const syllables: string[] = [];
  let start = 0;
  for (let i = 0; i < vowelIndices.length - 1; i++) {
    const v1 = vowelIndices[i];
    const v2 = vowelIndices[i + 1];
    const consonantsBetween = v2 - v1 - 1;
    let splitAt = v1 + 1;
    if (consonantsBetween === 1) {
      splitAt = v1 + 1;
    } else if (consonantsBetween === 2) {
      splitAt = v1 + 2;
    } else if (consonantsBetween >= 3) {
      splitAt = v2 - 1;
    }
    syllables.push(chars.slice(start, splitAt).join(''));
    start = splitAt;
  }
  syllables.push(chars.slice(start).join(''));
  return syllables.join('-');
}

export const TurkishDictionaryView: React.FC = () => {
  const { currentPathname, navigateToPath, setActiveTab, darkMode, toggleDarkMode, showToast } = useApp();

  const initialUrlQuery = parseDictionaryPath(currentPathname) || '';
  const [query, setQuery] = useState<string>(initialUrlQuery);
  const [mode, setMode] = useState<SearchMode>('all');
  const [activeEntryTab, setActiveEntryTab] = useState<EntryTab>('meanings');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestBox, setShowSuggestBox] = useState<boolean>(false);
  const [highlightedIdx, setHighlightedIdx] = useState<number>(-1);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<TdkSearchResponse | null>(null);
  const [highlights, setHighlights] = useState<TdkHighlightsResponse | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const searchBoxRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastFetchedRef = useRef<string>('');

  const performSearch = async (rawTerm: string, searchMode: SearchMode = mode, pushUrl = true) => {
    const clean = rawTerm.trim();
    if (!clean) {
      setResult(null);
      setErrorMsg(null);
      if (pushUrl) {
        navigateToPath('/sozluk', 'dictionary');
      }
      return;
    }

    setQuery(clean);
    setShowSuggestBox(false);
    setHighlightedIdx(-1);
    setActiveEntryTab('meanings');
    setIsLoading(true);
    setErrorMsg(null);

    if (pushUrl) {
      navigateToPath(`/sozluk/${encodeURIComponent(clean)}`, 'dictionary');
    }

    const requestKey = `${searchMode}:${clean.toLocaleLowerCase('tr-TR')}`;
    lastFetchedRef.current = requestKey;

    try {
      const resp = await fetch(
        `/api/tdk/search?q=${encodeURIComponent(clean)}&mode=${encodeURIComponent(searchMode)}`,
        { headers: { Accept: 'application/json' } }
      );
      const rawText = await resp.text();
      if (!rawText || rawText.trim().startsWith('<')) {
        throw new Error('TDK sözlük servisine geçici olarak ulaşılamadı. Lütfen birkaç saniye sonra tekrar deneyin.');
      }
      const data: TdkSearchResponse = JSON.parse(rawText);
      if (lastFetchedRef.current !== requestKey) return;

      if (!resp.ok) {
        throw new Error(data.error || 'Arama sırasında bir sorun oluştu.');
      }
      setResult(data);
    } catch (err: any) {
      if (lastFetchedRef.current !== requestKey) return;
      setErrorMsg(err?.message || 'TDK verisi alınamadı. Lütfen tekrar deneyin.');
      setResult(null);
    } finally {
      if (lastFetchedRef.current === requestKey) {
        setIsLoading(false);
      }
    }
  };

  // Load TDK homepage highlights (confused words, common mistakes, foreign equivalents)
  useEffect(() => {
    let cancelled = false;
    fetch('/api/tdk/highlights', { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data) setHighlights(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync when URL path changes (/sozluk/kalem or /sozluk)
  useEffect(() => {
    const pathTerm = parseDictionaryPath(currentPathname);
    if (pathTerm && pathTerm !== query) {
      setQuery(pathTerm);
      performSearch(pathTerm, mode, false);
    } else if (!pathTerm && (result || errorMsg)) {
      setQuery('');
      setResult(null);
      setErrorMsg(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPathname]);

  // Trigger initial search once if loaded directly at /sozluk/<term>
  useEffect(() => {
    if (initialUrlQuery) {
      performSearch(initialUrlQuery, mode, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced live TDK autocomplete suggestions
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setHighlightedIdx(-1);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const resp = await fetch(`/api/tdk/suggest?q=${encodeURIComponent(trimmed)}`, {
          headers: { Accept: 'application/json' },
        });
        if (!resp.ok) return;
        const data = await resp.json();
        if (!cancelled && Array.isArray(data?.suggestions)) {
          setSuggestions(data.suggestions);
          setHighlightedIdx(-1);
        }
      } catch {}
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  // Close suggestion popover on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setShowSuggestBox(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const insertSpecialChar = (ch: string) => {
    const el = inputRef.current;
    if (!el) {
      setQuery((prev) => prev + ch);
      return;
    }
    const start = el.selectionStart ?? query.length;
    const end = el.selectionEnd ?? query.length;
    const next = query.slice(0, start) + ch + query.slice(end);
    setQuery(next);
    setShowSuggestBox(true);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + ch.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setShowSuggestBox(false);
      return;
    }
    if (!showSuggestBox || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === 'Enter' && highlightedIdx >= 0 && suggestions[highlightedIdx]) {
      e.preventDefault();
      performSearch(suggestions[highlightedIdx], mode, true);
    }
  };

  const speakTurkish = (text: string) => {
    try {
      if (!('speechSynthesis' in window)) {
        showToast('Tarayıcınız sesli okuma özelliğini desteklemiyor.', 'info');
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'tr-TR';
      utter.rate = 0.94;
      window.speechSynthesis.speak(utter);
    } catch {
      showToast('Sesli okuma başlatılamadı.', 'info');
    }
  };

  const copyTermLink = (term: string) => {
    const url = `${window.location.origin}/sozluk/${encodeURIComponent(term)}`;
    navigator.clipboard
      ?.writeText(url)
      .then(() => {
        setCopiedKey(term);
        showToast(`"${term}" sözlük bağlantısı kopyalandı.`, 'success');
        setTimeout(() => setCopiedKey((prev) => (prev === term ? null : prev)), 2000);
      })
      .catch(() => {});
  };

  const handleModeChange = (nextMode: SearchMode) => {
    setMode(nextMode);
    if (query.trim()) {
      performSearch(query, nextMode, true);
    }
  };

  const resetToHome = () => {
    setQuery('');
    setResult(null);
    setErrorMsg(null);
    setSuggestions([]);
    setShowSuggestBox(false);
    navigateToPath('/sozluk', 'dictionary');
  };

  const displayedEntries = (() => {
    if (!result) return [];
    if (mode === 'word') {
      const words = result.entries.filter((e) => !e.isIdiomOrProverb);
      return words.length > 0 ? words : result.entries;
    }
    if (mode === 'idiom') {
      const directIdioms = result.entries.filter((e) => e.isIdiomOrProverb);
      if (directIdioms.length > 0) return directIdioms;
      if (result.enrichedIdioms.length > 0) return result.enrichedIdioms;
      return result.entries;
    }
    return result.entries;
  })();

  const allCompoundWords = Array.from(
    new Set(
      displayedEntries.flatMap((entry) =>
        typeof entry.birlesikler === 'string'
          ? entry.birlesikler
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : []
      )
    )
  );

  const renderEntryCard = (entry: TdkEntry, idx: number, highlightLabel?: string) => {
    const headword = entry.on_taki ? `${entry.on_taki} ${entry.madde}` : entry.madde;
    const meanings = Array.isArray(entry.anlamlarListe) ? entry.anlamlarListe : [];
    const syllabified = syllabifyTurkishWord(entry.madde);

    return (
      <article
        key={`${entry.madde_id || entry.madde}-${idx}`}
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-5"
      >
        {/* Entry Title Row (Classic TDK Typography) */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#991b2b] dark:text-rose-400">
                {headword}
              </h2>
              {entry.telaffuz && (
                <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                  [{entry.telaffuz}]
                </span>
              )}
              {syllabified && syllabified !== entry.madde && (
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Heceler: {syllabified}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>{highlightLabel || (entry.isIdiomOrProverb ? 'Atasözleri ve Deyimler Sözlüğü' : 'Güncel Türkçe Sözlük')}</span>
              {entry.lisan && (
                <>
                  <span>·</span>
                  <span className="text-slate-700 dark:text-slate-300">Köken: {entry.lisan}</span>
                </>
              )}
              {meanings.length > 0 && (
                <>
                  <span>·</span>
                  <span className="tabular-nums">{meanings.length} anlam</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => speakTurkish(entry.madde)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-rose-400 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 transition"
              title="Sesli dinle"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Dinle</span>
            </button>
            <button
              type="button"
              onClick={() => copyTermLink(entry.madde)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 transition"
              title="Madde bağlantısını kopyala"
            >
              {copiedKey === entry.madde ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === entry.madde ? 'Kopyalandı' : 'Bağlantı'}</span>
            </button>
          </div>
        </div>

        {/* Meanings List */}
        {meanings.length > 0 ? (
          <ol className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {meanings.map((m, mIdx) => {
              const propLabels = Array.isArray(m.ozelliklerListe)
                ? m.ozelliklerListe.map((p) => p.tam_adi).filter(Boolean)
                : [];
              const examples = Array.isArray(m.orneklerListe) ? m.orneklerListe : [];

              return (
                <li
                  key={m.anlam_id || mIdx}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3 text-sm leading-relaxed"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-rose-50 text-xs font-black text-[#991b2b] tabular-nums dark:bg-rose-950/50 dark:text-rose-300">
                    {m.anlam_sira || mIdx + 1}
                  </span>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    {propLabels.length > 0 && (
                      <div className="text-xs font-bold italic text-[#991b2b] dark:text-rose-400">
                        {propLabels.join(' · ')}
                      </div>
                    )}
                    <p className="text-slate-900 dark:text-slate-100 font-medium leading-relaxed">
                      {m.anlam}
                    </p>
                    {examples.length > 0 && (
                      <div className="mt-2 space-y-1.5 rounded-xl bg-[#faf8f5] p-3 dark:bg-slate-800/50">
                        {examples.map((ex, exIdx) => {
                          const author =
                            Array.isArray(ex.yazar) && ex.yazar[0]?.tam_adi ? ex.yazar[0].tam_adi : null;
                          return (
                            <div
                              key={exIdx}
                              className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300"
                            >
                              <Quote className="h-3.5 w-3.5 shrink-0 mt-0.5 text-rose-500/70" />
                              <div>
                                <span className="italic">“{ex.ornek}”</span>
                                {author && (
                                  <span className="ml-1.5 font-bold text-slate-700 dark:text-slate-300">
                                    — {author}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Bu madde için ayrıntılı anlam kaydı bulunamadı.
          </p>
        )}
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-[#f6f5f1] text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* 1. STANDALONE EDWIKI SÖZLÜK HEADER (No lesson search, no login/register buttons) */}
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: EduWiki Sözlük Brand */}
          <button
            type="button"
            onClick={resetToHome}
            className="flex items-center gap-3 text-left group shrink-0"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#991b2b] text-white shadow-xs group-hover:bg-[#7f1d28] transition">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white leading-none">
                EduWiki Sözlük
              </div>
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
                Türkçe Sözlük · Atasözleri ve Deyimler
              </div>
            </div>
          </button>

          {/* Center: Dictionary Mode Links */}
          <nav
            aria-label="Sözlük Bölümleri"
            className="hidden md:flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
          >
            {(
              [
                { id: 'all', label: 'Tümü' },
                { id: 'word', label: 'Güncel Sözlük' },
                { id: 'idiom', label: 'Atasözleri ve Deyimler' },
              ] as { id: SearchMode; label: string }[]
            ).map((navItem) => (
              <button
                key={navItem.id}
                type="button"
                onClick={() => handleModeChange(navItem.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition ${
                  mode === navItem.id
                    ? 'bg-white text-[#991b2b] shadow-xs dark:bg-slate-700 dark:text-rose-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {navItem.label}
              </button>
            ))}
          </nav>

          {/* Right: Theme Toggle & Optional Back to Main Platform (No Login/Register) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleDarkMode}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition"
              aria-label={darkMode ? 'Açık Tema' : 'Koyu Tema'}
              title={darkMode ? 'Açık Tema' : 'Koyu Tema'}
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <a
              href="/anasayfa"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('dashboard');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">EduWiki Akademi</span>
              <span className="sm:hidden">Akademi</span>
            </a>
          </div>
        </div>
      </header>

      {/* 2. TDK SIGNATURE CRIMSON SEARCH BAND */}
      <section className="bg-gradient-to-b from-[#991b2b] via-[#881326] to-[#720f20] text-white border-b border-rose-950/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-7 sm:py-10 space-y-5">
          <div className="text-center space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Güncel Türkçe Sözlük, Atasözleri ve Deyimler
            </h1>
            <p className="text-xs sm:text-sm text-rose-100/90 font-medium">
              Türk Dil Kurumu (sozluk.gov.tr) resmi verileriyle sözcük anlamları, kökenler, edebî örnekler ve deyimler
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              performSearch(query, mode, true);
            }}
            className="space-y-3"
          >
            <div ref={searchBoxRef} className="relative">
              <div className="flex items-stretch rounded-2xl bg-white p-1.5 shadow-xl dark:bg-slate-900 dark:border dark:border-slate-700">
                <div className="relative flex-1 flex items-center min-w-0">
                  <Search className="h-4.5 w-4.5 text-slate-400 ml-3 shrink-0" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onFocus={() => setShowSuggestBox(true)}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setShowSuggestBox(true);
                    }}
                    onKeyDown={handleInputKeyDown}
                    placeholder="Sözcük, deyim veya atasözü arayın (ör. kalem, gözden düşmek, hâkim)..."
                    aria-label="Türkçe Sözlükte Ara"
                    className="w-full h-11 bg-transparent px-3 text-sm sm:text-base font-semibold text-slate-900 placeholder:text-slate-400 outline-none dark:text-white"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={resetToHome}
                      className="rounded-lg p-1.5 mr-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      aria-label="Aramayı temizle"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !query.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#991b2b] hover:bg-[#7f1d28] disabled:opacity-50 px-5 sm:px-7 text-xs sm:text-sm font-extrabold text-white whitespace-nowrap shrink-0 transition"
                >
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                  <span>Ara</span>
                </button>
              </div>

              {/* Autocomplete Popover */}
              {showSuggestBox && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 z-40 rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 overflow-hidden">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400">
                    TDK Sözlük Önerileri
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {suggestions.map((item, idx) => (
                      <button
                        key={item}
                        type="button"
                        onMouseEnter={() => setHighlightedIdx(idx)}
                        onClick={() => performSearch(item, mode, true)}
                        className={`w-full flex items-center justify-between px-4 py-2.5 text-left text-xs sm:text-sm font-semibold transition ${
                          idx === highlightedIdx
                            ? 'bg-rose-50 text-[#991b2b] dark:bg-rose-950/40 dark:text-rose-300'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span>{item}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* TDK Signature Turkish Special Character Keyboard + Mobile Mode Switch */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-0.5">
              <div className="flex flex-wrap items-center justify-center gap-1">
                <span className="text-[11px] font-semibold text-rose-100/80 mr-1 hidden sm:inline">
                  Özel Harfler:
                </span>
                {TURKISH_SPECIAL_CHARS.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => insertSpecialChar(ch)}
                    className="h-7 w-7 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-extrabold text-white transition flex items-center justify-center"
                    title={`"${ch}" harfini ekle`}
                  >
                    {ch}
                  </button>
                ))}
              </div>

              <div className="flex md:hidden items-center gap-1 rounded-xl bg-black/20 p-1">
                {(
                  [
                    { id: 'all', label: 'Tümü' },
                    { id: 'word', label: 'Kelimeler' },
                    { id: 'idiom', label: 'Atasözü & Deyim' },
                  ] as { id: SearchMode; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleModeChange(tab.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shrink-0 transition ${
                      mode === tab.id ? 'bg-white text-[#991b2b]' : 'text-rose-100 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* 3. MAIN DICTIONARY WORKSPACE */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-7 space-y-6">
        {/* Loading State */}
        {isLoading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-14 text-center dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#991b2b] mx-auto" />
            <div className="text-sm font-bold text-slate-700 dark:text-slate-300">
              TDK Güncel Türkçe Sözlük’ten kayıtlar getiriliyor...
            </div>
          </div>
        )}

        {/* Error State */}
        {!isLoading && errorMsg && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 dark:border-rose-900/50 dark:bg-rose-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-[#991b2b] shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-extrabold text-rose-950 dark:text-rose-200">
                  Sözlük Kaydı Alınamadı
                </div>
                <p className="text-xs text-rose-800 dark:text-rose-300 mt-0.5">{errorMsg}</p>
              </div>
            </div>
            {query.trim() && (
              <button
                type="button"
                onClick={() => performSearch(query, mode, false)}
                className="rounded-xl bg-[#991b2b] hover:bg-[#7f1d28] px-4 py-2 text-xs font-bold text-white whitespace-nowrap shrink-0"
              >
                Tekrar Dene
              </button>
            )}
          </div>
        )}

        {/* Search Results View (Classic TDK 2-Column Editorial Layout) */}
        {!isLoading && !errorMsg && result && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left / Primary Entry Column */}
            <div className="lg:col-span-8 space-y-5">
              {/* Sub-navigation Tabs within Search Result (TDK pattern) */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveEntryTab('meanings')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition ${
                      activeEntryTab === 'meanings'
                        ? 'bg-[#991b2b] text-white'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    Anlamlar ({displayedEntries.reduce((acc, e) => acc + (e.anlamlarListe?.length || 0), 0)})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveEntryTab('idioms')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition ${
                      activeEntryTab === 'idioms'
                        ? 'bg-[#991b2b] text-white'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    Atasözleri ve Deyimler ({result.idiomsAndProverbs.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveEntryTab('compounds')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition ${
                      activeEntryTab === 'compounds'
                        ? 'bg-[#991b2b] text-white'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    Birleşik Kelimeler ({allCompoundWords.length})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={resetToHome}
                  className="text-xs font-bold text-slate-500 hover:text-[#991b2b] dark:text-slate-400"
                >
                  Ana Sayfaya Dön
                </button>
              </div>

              {activeEntryTab === 'meanings' && (
                <>
                  {displayedEntries.length > 0 ? (
                    <div className="space-y-4">
                      {result.resolvedQuery &&
                        result.resolvedQuery.toLocaleLowerCase('tr-TR') !==
                          result.query.toLocaleLowerCase('tr-TR') && (
                          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                            “{result.query}” araması için TDK kaydı:{' '}
                            <strong className="text-slate-900 dark:text-white">{result.resolvedQuery}</strong>
                          </div>
                        )}

                      {displayedEntries.map((entry, idx) => renderEntryCard(entry, idx))}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900 space-y-4">
                      <div className="text-base font-extrabold text-slate-900 dark:text-white">
                        “{result.query}” sözü TDK kayıtlarında bulunamadı
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                        Sözcüğün ek almamış yalın hâlini veya şapkalı harfleri (â, î, û) deneyerek yeniden arayabilirsiniz.
                      </p>
                      {result.suggestions.length > 0 && (
                        <div className="space-y-2 pt-2">
                          <div className="text-xs font-bold text-slate-500">Yakın TDK Maddeleri:</div>
                          <div className="flex flex-wrap justify-center gap-2">
                            {result.suggestions.map((sug) => (
                              <button
                                key={sug}
                                type="button"
                                onClick={() => performSearch(sug, 'all', true)}
                                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 hover:border-rose-400 hover:text-[#991b2b] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
                              >
                                {sug}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Enriched Idioms & Proverbs Cards when searching a root word */}
                  {result.enrichedIdioms.length > 0 && mode !== 'word' && (
                    <section className="space-y-3 pt-2">
                      <h3 className="text-base font-black text-slate-900 dark:text-white">
                        Bu Sözcükle İlgili Atasözleri ve Deyimler (TDK)
                      </h3>
                      <div className="space-y-3">
                        {result.enrichedIdioms
                          .filter(
                            (en) =>
                              !displayedEntries.some(
                                (d) => d.madde.toLocaleLowerCase('tr-TR') === en.madde.toLocaleLowerCase('tr-TR')
                              )
                          )
                          .map((idiomEntry, idx) =>
                            renderEntryCard(idiomEntry, idx + 100, 'TDK Atasözleri ve Deyimler')
                          )}
                      </div>
                    </section>
                  )}
                </>
              )}

              {activeEntryTab === 'idioms' && (
                <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <h2 className="text-lg font-black text-slate-900 dark:text-white">
                      Atasözleri ve Deyimler ({result.idiomsAndProverbs.length})
                    </h2>
                    <span className="text-xs text-slate-500">Anlamını açmak için tıklayın</span>
                  </div>

                  {result.idiomsAndProverbs.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      Bu maddeyle doğrudan ilişkilendirilmiş atasözü veya deyim kaydı bulunamadı.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {result.idiomsAndProverbs.map((item) => {
                        const label = item.on_taki ? `${item.on_taki} ${item.madde}` : item.madde;
                        return (
                          <button
                            key={`${item.madde_id}-${item.madde}`}
                            type="button"
                            onClick={() => performSearch(item.madde, 'idiom', true)}
                            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#faf8f5] px-3.5 py-2.5 text-left text-xs sm:text-sm font-semibold text-slate-800 hover:border-rose-400 hover:text-[#991b2b] dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 transition"
                          >
                            <span>{label}</span>
                            <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {activeEntryTab === 'compounds' && (
                <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <h2 className="text-lg font-black text-slate-900 dark:text-white">
                      Birleşik Kelimeler ({allCompoundWords.length})
                    </h2>
                    <span className="text-xs text-slate-500">Sözlükte açmak için tıklayın</span>
                  </div>

                  {allCompoundWords.length === 0 ? (
                    <p className="text-sm text-slate-500">Bu madde için listelenmiş birleşik kelime bulunmuyor.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {allCompoundWords.map((comp) => (
                        <button
                          key={comp}
                          type="button"
                          onClick={() => performSearch(comp, 'all', true)}
                          className="rounded-xl border border-slate-200 bg-[#faf8f5] px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:border-rose-400 hover:text-[#991b2b] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
                        >
                          {comp}
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>

            {/* Right Sidebar Rail (TDK Context Panel) */}
            <aside className="lg:col-span-4 space-y-5">
              {/* Quick Related Idioms List */}
              {result.idiomsAndProverbs.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Atasözleri ve Deyimler
                    </h3>
                    <span className="text-xs font-bold text-[#991b2b] tabular-nums dark:text-rose-400">
                      {result.idiomsAndProverbs.length}
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto pr-1">
                    {result.idiomsAndProverbs.slice(0, 20).map((item) => {
                      const label = item.on_taki ? `${item.on_taki} ${item.madde}` : item.madde;
                      return (
                        <button
                          key={`${item.madde_id}-${item.madde}`}
                          type="button"
                          onClick={() => performSearch(item.madde, 'idiom', true)}
                          className="w-full py-2 text-left text-xs font-semibold text-slate-700 hover:text-[#991b2b] dark:text-slate-300 dark:hover:text-rose-400 flex items-center justify-between gap-2 transition"
                        >
                          <span>{label}</span>
                          <ArrowRight className="h-3 w-3 text-slate-400 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quick Compound Words List */}
              {allCompoundWords.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Birleşik Kelimeler
                    </h3>
                    <span className="text-xs font-bold text-slate-500 tabular-nums">
                      {allCompoundWords.length}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {allCompoundWords.slice(0, 18).map((comp) => (
                      <button
                        key={comp}
                        type="button"
                        onClick={() => performSearch(comp, 'all', true)}
                        className="rounded-lg border border-slate-200 bg-[#faf8f5] px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-rose-400 hover:text-[#991b2b] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
                      >
                        {comp}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Confused Words Snippet from TDK */}
              {highlights?.karistirma && highlights.karistirma.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Sıkça Karıştırılan Sözcükler
                  </h3>
                  <div className="space-y-2">
                    {highlights.karistirma.slice(0, 4).map((pair) => (
                      <div
                        key={pair.id}
                        className="flex items-center justify-between gap-2 text-xs rounded-xl bg-[#faf8f5] px-3 py-2 dark:bg-slate-800/60"
                      >
                        <button
                          type="button"
                          onClick={() => performSearch(pair.yanlis, 'word', true)}
                          className="font-semibold text-slate-600 hover:text-[#991b2b] dark:text-slate-300"
                        >
                          {pair.yanlis}
                        </button>
                        <span className="text-slate-400">/</span>
                        <button
                          type="button"
                          onClick={() => performSearch(pair.dogru, 'word', true)}
                          className="font-bold text-[#991b2b] hover:underline dark:text-rose-400"
                        >
                          {pair.dogru}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        )}

        {/* TDK Homepage Highlights & Starters (When no search active yet) */}
        {!isLoading && !errorMsg && !result && (
          <div className="space-y-6">
            {/* Live TDK Editorial Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Card 1: Yabancı Sözlere Karşılıklar */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#991b2b] dark:text-rose-400">
                    Yabancı Sözlere Karşılıklar (TDK)
                  </div>
                  {highlights?.yabanci ? (
                    <>
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-lg font-black text-slate-900 dark:text-white">
                          {highlights.yabanci.kkelime}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="text-lg font-black text-emerald-700 dark:text-emerald-400">
                          {highlights.yabanci.kkarsilik}
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Köken: {highlights.yabanci.kkoken}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {highlights.yabanci.anlam}
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-slate-500">TDK önerisi yükleniyor...</p>
                  )}
                </div>
                {highlights?.yabanci && (
                  <button
                    type="button"
                    onClick={() => performSearch(highlights.yabanci!.kkelime, 'word', true)}
                    className="self-start text-xs font-bold text-[#991b2b] hover:underline dark:text-rose-400"
                  >
                    Sözlükte İncele →
                  </button>
                )}
              </div>

              {/* Card 2: Sıkça Karıştırılan Sözcükler */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900 space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#991b2b] dark:text-rose-400">
                  Sıkça Karıştırılan Sözcükler (TDK)
                </div>
                {highlights?.karistirma && highlights.karistirma.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2">
                    {highlights.karistirma.slice(0, 4).map((pair) => (
                      <div
                        key={pair.id}
                        className="flex items-center justify-between rounded-xl bg-[#faf8f5] px-3.5 py-2 text-xs dark:bg-slate-800/70"
                      >
                        <button
                          type="button"
                          onClick={() => performSearch(pair.yanlis, 'word', true)}
                          className="font-semibold text-slate-700 hover:text-[#991b2b] dark:text-slate-200"
                        >
                          {pair.yanlis}
                        </button>
                        <span className="text-slate-400 font-medium">ile</span>
                        <button
                          type="button"
                          onClick={() => performSearch(pair.dogru, 'word', true)}
                          className="font-extrabold text-[#991b2b] hover:underline dark:text-rose-400"
                        >
                          {pair.dogru}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">TDK listesi yükleniyor...</p>
                )}
              </div>

              {/* Card 3: Yazımı Sıkça Karıştırılanlar (Yanlış -> Doğru) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900 space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#991b2b] dark:text-rose-400">
                  Doğru Yazım Rehberi (TDK)
                </div>
                {highlights?.syyd && highlights.syyd.length > 0 ? (
                  <div className="space-y-2">
                    {highlights.syyd.slice(0, 4).map((item) => {
                      const cleanDogru = item.dogrukelime.replace(/[:.,]+$/, '').trim();
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => performSearch(cleanDogru, 'word', true)}
                          className="w-full flex items-center justify-between rounded-xl bg-[#faf8f5] px-3.5 py-2 text-xs hover:bg-rose-50/70 dark:bg-slate-800/70 dark:hover:bg-rose-950/30 transition"
                        >
                          <span className="line-through text-slate-400 font-medium">
                            {item.yanliskelime}
                          </span>
                          <span className="inline-flex items-center gap-1 font-extrabold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{cleanDogru}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">TDK yazım rehberi yükleniyor...</p>
                )}
              </div>
            </div>

            {/* Starter Word & Idiom Quick Search Rows */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900 space-y-3">
                <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                  <Sparkles className="h-4 w-4 text-[#991b2b]" />
                  <span>Güncel Türkçe Sözlük — Hızlı Aramalar</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sözcüklerin TDK anlamlarını, kökenlerini, hece ayrımını ve edebî örnek cümlelerini inceleyin.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {STARTER_WORDS.map((word) => (
                    <button
                      key={word}
                      type="button"
                      onClick={() => performSearch(word, 'word', true)}
                      className="rounded-xl border border-slate-200 bg-[#faf8f5] px-3.5 py-1.5 text-xs font-bold text-slate-800 hover:border-rose-400 hover:text-[#991b2b] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
                    >
                      {word}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900 space-y-3">
                <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                  <BookMarked className="h-4 w-4 text-[#991b2b]" />
                  <span>Atasözleri ve Deyimler — Hızlı Aramalar</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Atasözü veya deyimin birkaç sözcüğünü yazarak doğrudan resmi TDK açıklamasına ulaşabilirsiniz.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {STARTER_IDIOMS.map((idiom) => (
                    <button
                      key={idiom}
                      type="button"
                      onClick={() => performSearch(idiom, 'idiom', true)}
                      className="rounded-xl border border-slate-200 bg-[#faf8f5] px-3.5 py-1.5 text-xs font-bold text-slate-800 hover:border-rose-400 hover:text-[#991b2b] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
                    >
                      {idiom}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 4. STANDALONE FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-5 px-4 sm:px-6 dark:border-slate-800 dark:bg-slate-900 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-bold text-slate-700 dark:text-slate-300">
            EduWiki Sözlük — Türk Dil Kurumu (sozluk.gov.tr) Güncel Verileriyle
          </span>
          <span>Giriş yapmadan ücretsiz kelime, atasözü ve deyim arama portalı</span>
        </div>
      </footer>
    </div>
  );
};
