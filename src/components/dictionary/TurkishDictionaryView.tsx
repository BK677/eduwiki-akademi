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
  Sparkles,
  Copy,
  Check,
  Quote,
  Compass,
} from 'lucide-react';

type SearchMode = 'all' | 'word' | 'idiom';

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

const STARTER_WORDS = ['kalem', 'bilgi', 'kitap', 'vatan', 'merhamet', 'azim'];
const STARTER_IDIOMS = [
  'gözden düşmek',
  'damlaya damlaya göl olur',
  'etekleri zil çalmak',
  'sakla samanı gelir zamanı',
  'ağaç yaşken eğilir',
  'gönül almak',
];

export const TurkishDictionaryView: React.FC = () => {
  const { currentPathname, navigateToPath, isAuthenticated, setActiveTab, openAuthModal, showToast } = useApp();

  const initialUrlQuery = parseDictionaryPath(currentPathname) || '';
  const [query, setQuery] = useState<string>(initialUrlQuery);
  const [mode, setMode] = useState<SearchMode>('all');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestBox, setShowSuggestBox] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<TdkSearchResponse | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const searchBoxRef = useRef<HTMLDivElement | null>(null);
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

  // Sync when URL path changes (e.g. /sozluk/kalem opened directly or popstate)
  useEffect(() => {
    const pathTerm = parseDictionaryPath(currentPathname);
    if (pathTerm && pathTerm !== query) {
      setQuery(pathTerm);
      performSearch(pathTerm, mode, false);
    } else if (!pathTerm && initialUrlQuery === '' && !result && !isLoading) {
      // Load nothing automatically until user picks or searches, OR keep welcome state crisp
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
        }
      } catch {}
    }, 220);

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

  const speakTurkish = (text: string) => {
    try {
      if (!('speechSynthesis' in window)) {
        showToast('Tarayıcınız sesli okuma özelliğini desteklemiyor.', 'info');
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'tr-TR';
      utter.rate = 0.95;
      window.speechSynthesis.speak(utter);
    } catch {
      showToast('Sesli okuma başlatılamadı.', 'info');
    }
  };

  const copyTermLink = (term: string) => {
    const url = `${window.location.origin}/sozluk/${encodeURIComponent(term)}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedKey(term);
      showToast(`"${term}" sözlük bağlantısı kopyalandı.`, 'success');
      setTimeout(() => setCopiedKey((prev) => (prev === term ? null : prev)), 2000);
    }).catch(() => {});
  };

  const handleModeChange = (nextMode: SearchMode) => {
    setMode(nextMode);
    if (query.trim()) {
      performSearch(query, nextMode, true);
    }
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

  const renderEntryCard = (entry: TdkEntry, idx: number, highlightLabel?: string) => {
    const headword = entry.on_taki ? `${entry.on_taki} ${entry.madde}` : entry.madde;
    const meanings = Array.isArray(entry.anlamlarListe) ? entry.anlamlarListe : [];
    const compounds = typeof entry.birlesikler === 'string'
      ? entry.birlesikler.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    return (
      <article
        key={`${entry.madde_id || entry.madde}-${idx}`}
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5"
      >
        {/* Entry Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                {headword}
              </h2>
              {entry.telaffuz && (
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  [{entry.telaffuz}]
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>{highlightLabel || (entry.isIdiomOrProverb ? 'Atasözü / Deyim' : 'Güncel Türkçe Sözlük')}</span>
              {entry.lisan && (
                <>
                  <span>·</span>
                  <span className="text-indigo-700 dark:text-indigo-400">Köken: {entry.lisan}</span>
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-indigo-400 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 transition"
              title="Türkçe telaffuzunu dinle"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Dinle</span>
            </button>
            <button
              type="button"
              onClick={() => copyTermLink(entry.madde)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 transition"
              title="Bu maddenin bağlantısını kopyala"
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
          <ol className="space-y-4">
            {meanings.map((m, mIdx) => {
              const propLabels = Array.isArray(m.ozelliklerListe)
                ? m.ozelliklerListe.map((p) => p.tam_adi).filter(Boolean)
                : [];
              const examples = Array.isArray(m.orneklerListe) ? m.orneklerListe : [];

              return (
                <li
                  key={m.anlam_id || mIdx}
                  className="flex items-start gap-3 text-sm leading-relaxed"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-extrabold text-slate-700 tabular-nums dark:bg-slate-800 dark:text-slate-200">
                    {m.anlam_sira || mIdx + 1}
                  </span>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    {propLabels.length > 0 && (
                      <div className="text-xs font-bold uppercase tracking-wide text-rose-700 dark:text-rose-400">
                        {propLabels.join(' · ')}
                      </div>
                    )}
                    <p className="text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                      {m.anlam}
                    </p>
                    {examples.length > 0 && (
                      <div className="mt-2 space-y-1.5 rounded-xl bg-slate-50/90 p-3 dark:bg-slate-800/50">
                        {examples.map((ex, exIdx) => {
                          const author = Array.isArray(ex.yazar) && ex.yazar[0]?.tam_adi
                            ? ex.yazar[0].tam_adi
                            : null;
                          return (
                            <div key={exIdx} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                              <Quote className="h-3.5 w-3.5 shrink-0 mt-0.5 text-slate-400" />
                              <div>
                                <span className="italic">“{ex.ornek}”</span>
                                {author && (
                                  <span className="ml-1.5 font-semibold text-slate-500 dark:text-slate-400">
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
            Bu madde için TDK kayıtlarında ayrıntılı anlam satırı bulunamadı.
          </p>
        )}

        {/* Compound Words (Birleşik Kelimeler) */}
        {compounds.length > 0 && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Birleşik Kelimeler ({compounds.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {compounds.slice(0, 24).map((comp) => (
                <button
                  key={comp}
                  type="button"
                  onClick={() => performSearch(comp, 'all', true)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-600 transition"
                >
                  {comp}
                </button>
              ))}
            </div>
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-600 text-white">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                Türkçe Sözlük, Atasözleri ve Deyimler
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                Türk Dil Kurumu (TDK) Güncel Türkçe Sözlük ve Atasözleri-Deyimler verileriyle kelime anlamlarını, köken bilgisini, edebî örnek cümleleri ve deyimleri giriş yapmadan anında sorgulayın.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 transition"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Platforma Dön</span>
            </button>
            {!isAuthenticated && (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 px-3.5 py-2 text-xs font-bold text-white whitespace-nowrap shrink-0 transition"
              >
                <span>Giriş Yap (İsteğe Bağlı)</span>
              </button>
            )}
          </div>
        </div>

        {/* Search Input & Mode Tabs */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            performSearch(query, mode, true);
          }}
          className="space-y-3"
        >
          <div ref={searchBoxRef} className="relative">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="h-4.5 w-4.5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onFocus={() => setShowSuggestBox(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setShowSuggestBox(true);
                  }}
                  placeholder="Kelime, deyim veya atasözü yazın (ör. kalem, gözden düşmek, damlaya damlaya)..."
                  aria-label="TDK Sözlükte Ara"
                  className="w-full h-12 rounded-2xl border border-slate-300 bg-slate-50 pl-11 pr-10 text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-none focus:border-rose-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800/80 dark:text-white dark:focus:border-rose-500 dark:focus:bg-slate-900 transition"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setSuggestions([]);
                      setResult(null);
                      setErrorMsg(null);
                      navigateToPath('/sozluk', 'dictionary');
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    aria-label="Temizle"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className="h-12 inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 px-6 text-sm font-extrabold text-white whitespace-nowrap shrink-0 transition"
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                <span>TDK’da Ara</span>
              </button>
            </div>

            {/* Live Autocomplete Dropdown */}
            {showSuggestBox && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 sm:right-36 mt-1.5 z-40 rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900 overflow-hidden">
                <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400">
                  TDK Sözlük Önerileri
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {suggestions.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => performSearch(item, mode, true)}
                      className="w-full flex items-center justify-between px-4 py-2.5 text-left text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800 transition"
                    >
                      <span>{item}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Interactive Search Mode Segmented Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {(
                [
                  { id: 'all', label: 'Tümü (Kelime + Deyim)' },
                  { id: 'word', label: 'Yalnızca Kelimeler' },
                  { id: 'idiom', label: 'Atasözleri ve Deyimler' },
                ] as { id: SearchMode; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleModeChange(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition ${
                    mode === tab.id
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Kaynak: Türk Dil Kurumu (sozluk.gov.tr) · Giriş zorunlu değildir
            </div>
          </div>
        </form>
      </section>

      {/* Starter / Quick Suggestions when no search active yet */}
      {!result && !isLoading && !errorMsg && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
              <Sparkles className="h-4 w-4 text-rose-600" />
              <span>Örnek Sözcük Aramaları</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Türkçe dersinde sık geçen kelimelerin tüm TDK anlamlarını, kökenlerini ve edebî cümle örneklerini inceleyin.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {STARTER_WORDS.map((word) => (
                <button
                  key={word}
                  type="button"
                  onClick={() => performSearch(word, 'word', true)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-rose-400 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
                >
                  {word}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
              <BookOpen className="h-4 w-4 text-indigo-600" />
              <span>Örnek Atasözleri ve Deyimler</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Atasözü veya deyimi tam bilmeseniz bile birkaç kelimesini yazarak resmi TDK anlamını bulabilirsiniz.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {STARTER_IDIOMS.map((idiom) => (
                <button
                  key={idiom}
                  type="button"
                  onClick={() => performSearch(idiom, 'idiom', true)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
                >
                  {idiom}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <Loader2 className="h-8 w-8 animate-spin text-rose-600 mx-auto" />
          <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
            TDK Güncel Türkçe Sözlük’ten kayıtlar getiriliyor...
          </div>
        </div>
      )}

      {/* Error State */}
      {!isLoading && errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 dark:border-rose-900/50 dark:bg-rose-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-extrabold text-rose-900 dark:text-rose-200">Sorgu Tamamlanamadı</div>
              <p className="text-xs text-rose-700 dark:text-rose-300 mt-0.5">{errorMsg}</p>
            </div>
          </div>
          {query.trim() && (
            <button
              type="button"
              onClick={() => performSearch(query, mode, false)}
              className="rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white whitespace-nowrap shrink-0"
            >
              Tekrar Dene
            </button>
          )}
        </div>
      )}

      {/* Results View */}
      {!isLoading && !errorMsg && result && (
        <div className="space-y-6">
          {/* Primary Entries */}
          {displayedEntries.length > 0 ? (
            <div className="space-y-4">
              {result.resolvedQuery &&
                result.resolvedQuery.toLocaleLowerCase('tr-TR') !== result.query.toLocaleLowerCase('tr-TR') && (
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    “{result.query}” için TDK kaydı:{' '}
                    <strong className="text-slate-900 dark:text-white">{result.resolvedQuery}</strong>
                  </div>
                )}

              {displayedEntries.map((entry, idx) => renderEntryCard(entry, idx))}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900 space-y-4">
              <div className="text-base font-extrabold text-slate-900 dark:text-white">
                “{result.query}” için TDK sözlüğünde tam eşleşme bulunamadı
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Kelimenin ek almamış yalın hâlini (ör. “kalemler” yerine “kalem”) veya deyimin kök sözcüğünü deneyebilirsiniz.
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
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 hover:border-rose-400 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Enriched Related Idioms & Proverbs Section */}
          {result.enrichedIdioms.length > 0 && mode !== 'word' && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-slate-900 dark:text-white">
                  Bu Sözcükle İlgili Atasözleri ve Deyimler (TDK)
                </h2>
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  Toplam {result.idiomsAndProverbs.length} kayıt
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

          {/* Full clickable index of all related idioms & proverbs from TDK */}
          {result.idiomsAndProverbs.length > 0 && mode !== 'word' && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  İlgili Tüm Atasözleri ve Deyimler ({result.idiomsAndProverbs.length})
                </h3>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Anlamını görmek istediğiniz deyim veya atasözüne tıklayın
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {result.idiomsAndProverbs.slice(0, 60).map((item) => {
                  const fullText = item.on_taki ? `${item.on_taki} ${item.madde}` : item.madde;
                  return (
                    <button
                      key={`${item.madde_id}-${item.madde}`}
                      type="button"
                      onClick={() => performSearch(item.madde, 'idiom', true)}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition text-left"
                    >
                      {fullText}
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
