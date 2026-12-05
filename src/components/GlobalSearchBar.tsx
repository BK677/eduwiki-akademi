import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useApp, GlobalSearchIntent } from '../context/AppContext';
import type { Maarif5Subject } from '../data/maarif5Data';
import type { MebExamPack } from '../data/mebExamsData';
import { StoredFileRecord } from '../types';
import {
  Search,
  X,
  BookOpen,
  FileCheck,
  FolderOpen,
  BookOpenCheck,
  Compass,
  ArrowRight,
  Globe,
} from 'lucide-react';

interface SearchResultItem {
  id: string;
  group: 'Bölüm' | 'Ünite & Konu' | 'MEB Yazılı' | 'Makale' | 'Dosya';
  title: string;
  subtitle: string;
  tab: string;
  intent?: Omit<GlobalSearchIntent, 'timestamp'>;
  visibility?: 'public' | 'private';
}

interface GlobalSearchBarProps {
  variant?: 'app' | 'landing';
  onLandingSelect?: (tab: string, intent?: Omit<GlobalSearchIntent, 'timestamp'>) => void;
  className?: string;
}

const APP_MODULES: { id: string; title: string; subtitle: string; keywords: string }[] = [
  { id: 'dashboard', title: 'Genel Bakış', subtitle: 'Özet paneli, ilerleme ve duyurular', keywords: 'özet ana sayfa panel dashboard' },
  { id: 'unit-explorer', title: '5. Sınıf Maarif Üniteleri', subtitle: 'Tüm dersler, ünite özetleri, videolar ve testler', keywords: 'maarif ünite konu ders matematik fen türkçe sosyal ingilizce din bilişim' },
  { id: 'meb-exams', title: '1. & 2. Dönem MEB Yazılılar', subtitle: '28 paket açık uçlu yazılı & sözlü provası', keywords: 'yazılı sınav sözlü açık uçlu meb senaryo 100 tam' },
  { id: 'mistakes', title: 'Akıllı Hata Defterim', subtitle: 'Yanlış sorular & aralıklı tekrar sistemi', keywords: 'hata defteri yanlış soru tekrar' },
  { id: 'simulations', title: 'Fen & Matematik Laboratuvarı', subtitle: 'Kesir, Açı Ölçer ve Dinamometre deneyleri', keywords: 'laboratuvar deney simülasyon kesir ondalık açı iletki dinamometre kuvvet' },
  { id: 'dictionary', title: 'Türkçe Sözlük, Atasözleri ve Deyimler (TDK)', subtitle: 'TDK kelime anlamları, köken bilgisi, deyimler ve atasözleri', keywords: 'tdk sözlük kelime anlam atasözü deyim türkçe' },
  { id: 'files', title: 'Dosya Arşivi + AI', subtitle: 'Özel ve herkese açık dosyalar, özetleme & düzenleme', keywords: 'dosya pdf word görsel ses paylaşım arşiv' },
  { id: 'google-classroom', title: 'Google Classroom', subtitle: 'Sınıflar, ödevler ve öğretmen duyuruları', keywords: 'google classroom ödev duyuru sınıf' },
  { id: 'classrooms', title: 'Sınıflar, Ödev & 5 Soruluk Düello', subtitle: 'Sınıf kodu ile katılım, ödev paylaşımı ve haftalık lig', keywords: 'sınıf kodu ödev lig düello yarışma sıralama' },
  { id: 'articles', title: 'EduWiki Kütüphane / Makaleler', subtitle: 'Sınav taktikleri, verimli çalışma ve rehberlik', keywords: 'makale rehberlik taktik okuma kütüphane' },
  { id: 'voice-mode', title: 'Sesli Etkileşim', subtitle: 'Web Speech ile sesli soru & cevap', keywords: 'ses mikrofon konuşma sesli öğretmen' },
  { id: 'live-classroom', title: 'Canlı Ders Simülasyonu', subtitle: 'Birebir AI Öğretmen & akıllı tahta', keywords: 'canlı ders yapay zeka öğretmen tahta sohbet' },
  { id: 'schedule', title: 'Haftalık Ders Planı', subtitle: 'Sürükle-bırak haftalık çalışma takvimi', keywords: 'program plan takvim görev hafta' },
  { id: 'videos', title: 'YouTube Video Dersler', subtitle: 'Konu anlatım videoları & not alma', keywords: 'video youtube ders izle' },
  { id: 'coding', title: 'Kodlama Laboratuvarı', subtitle: 'Python ve JavaScript kod editörü', keywords: 'kodlama python javascript algoritma yazılım' },
  { id: 'quiz', title: 'Soru Sor & Test Çöz', subtitle: '5 soruluk otomatik test üretici', keywords: 'test soru quiz çöz' },
  { id: 'games', title: 'Eğitici Oyunlar & Oxford', subtitle: 'Oxford kelime testi, matematik ve hafıza oyunu', keywords: 'oyun oxford ingilizce kelime eşleştirme' },
  { id: 'badges', title: 'Dinamik Başarı Paneli', subtitle: 'XP, seri, rozetler ve sıralama', keywords: 'rozet xp puan başarı seviye' },
  { id: 'study-tools', title: 'Çalışma Araçları', subtitle: 'Pomodoro zamanlayıcı, ambiyans ve bilgi kartları', keywords: 'pomodoro zamanlayıcı flashcard çalışma aracı' },
  { id: 'whiteboard', title: 'Sanal Çizim Tahtası', subtitle: 'Serbest çizim ve formül tahtası', keywords: 'çizim tahta beyaz tahta' },
  { id: 'speech-studio', title: 'Konuşma & Dinleme Stüdyosu', subtitle: 'Türkçe konuşma sınavı, İngilizce dinleme & telaffuz', keywords: 'konuşma dinleme telaffuz sözlü türkçe ingilizce mikrofon' },
  { id: 'mind-map', title: 'Zihin Haritası & Kazanım Ağacı', subtitle: 'İnteraktif kavram haritaları ve AI özet ağacı', keywords: 'zihin haritası mind map kavram ağacı şema görsel' },
  { id: 'parent-teacher', title: 'Veli & Öğretmen Paneli + A/B Yazılı', subtitle: 'Gelişim raporu ve A/B grubu yazılı oluşturucu', keywords: 'veli öğretmen analiz rapor a b grubu yazılı sınav kâğıdı' },
  { id: 'data-lab', title: 'Veri, SQL & Grafik Laboratuvarı', subtitle: 'Gerçek SQLite 3 sorguları ve Matematik grafikleri', keywords: 'sql sqlite veritabanı grafik sütun daire çizgi ortalama ranj medyan' },
  { id: 'english-portal', title: 'İngilizce Portalı (5. Sınıf ÇYD)', subtitle: 'Çoklu Yabancı Dil Okulları 8 tema, kelime kartları, video, oyun ve çalışma kâğıtları', keywords: 'ingilizce çoklu yabancı dil cyd 5. sınıf ortaokulingilizce theme tema oyun video kazanım' },
];

function normalizeTR(text: string): string {
  return (text || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .trim();
}

export const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({
  variant = 'app',
  onLandingSelect,
  className = '',
}) => {
  const { isAuthenticated, authToken, articles, triggerSearchNavigation } = useApp();

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const [cachedFiles, setCachedFiles] = useState<StoredFileRecord[]>([]);
  const [filesFetched, setFilesFetched] = useState(false);
  const [maarifSubjects, setMaarifSubjects] = useState<Maarif5Subject[]>([]);
  const [mebExamPacks, setMebExamPacks] = useState<MebExamPack[]>([]);
  const searchDatasetsLoadedRef = useRef(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Lazy-load 241KB curriculum & exam search index only when user opens or types in search
  useEffect(() => {
    if ((!isOpen && !query.trim()) || searchDatasetsLoadedRef.current) return;
    searchDatasetsLoadedRef.current = true;
    let cancelled = false;
    Promise.all([
      import('../data/maarif5Data'),
      import('../data/mebExamsData'),
    ])
      .then(([maarifMod, mebMod]) => {
        if (cancelled) return;
        setMaarifSubjects(maarifMod.MAARIF_5_SUBJECTS || []);
        setMebExamPacks(mebMod.MEB_OFFICIAL_EXAM_PACKS || []);
      })
      .catch(() => {
        searchDatasetsLoadedRef.current = false;
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, query]);

  // Lazy-fetch user + public files once when authenticated user opens search
  useEffect(() => {
    if (!isOpen || !isAuthenticated || !authToken || filesFetched) return;
    let cancelled = false;
    fetch('/api/files', {
      headers: { Authorization: `Bearer ${authToken}`, Accept: 'application/json' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.files)) {
          setCachedFiles(data.files);
          setFilesFetched(true);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOpen, isAuthenticated, authToken, filesFetched]);

  // Reset file cache if auth token changes
  useEffect(() => {
    setFilesFetched(false);
    setCachedFiles([]);
  }, [authToken]);

  // Close on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setMobileExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const results = useMemo<SearchResultItem[]>(() => {
    const qNorm = normalizeTR(query);
    if (!qNorm) {
      // Quick suggested destinations when focused with empty query
      return [
        {
          id: 'quick_units',
          group: 'Bölüm',
          title: '5. Sınıf Maarif Üniteleri',
          subtitle: 'Matematik, Fen Bilimleri, Türkçe, Sosyal ve İngilizce',
          tab: 'unit-explorer',
        },
        {
          id: 'quick_exams',
          group: 'Bölüm',
          title: '1. & 2. Dönem MEB Yazılıları',
          subtitle: 'Tüm 5. sınıf dersleri için açık uçlu yazılı & sözlü provası',
          tab: 'meb-exams',
        },
        {
          id: 'quick_dictionary',
          group: 'Bölüm',
          title: 'Türkçe Sözlük & Atasözleri (TDK)',
          subtitle: 'Girişsiz TDK kelime, deyim ve atasözü arama portalı',
          tab: 'dictionary',
        },
        {
          id: 'quick_files',
          group: 'Bölüm',
          title: 'Dosya Arşivi + AI',
          subtitle: 'Paylaşılan dosyalar, özetleme & 5 soruluk test',
          tab: 'files',
        },
        {
          id: 'quick_labs',
          group: 'Bölüm',
          title: 'Fen & Matematik Laboratuvarı',
          subtitle: '3D Güneş-Dünya-Ay, Kesir, Açı Ölçer ve Dinamometre deneyleri',
          tab: 'simulations',
        },
        {
          id: 'quick_classrooms',
          group: 'Bölüm',
          title: 'Sınıflar, Ödev & 5 Soruluk Düello',
          subtitle: '6 haneli sınıf kodu, haftalık lig ve canlı düello',
          tab: 'classrooms',
        },
      ];
    }

    const items: SearchResultItem[] = [];

    // 1. Platform modules
    for (const mod of APP_MODULES) {
      if (
        normalizeTR(`${mod.title} ${mod.subtitle} ${mod.keywords}`).includes(qNorm)
      ) {
        items.push({
          id: `mod_${mod.id}`,
          group: 'Bölüm',
          title: mod.title,
          subtitle: mod.subtitle,
          tab: mod.id,
        });
      }
    }

    // 2. 5. Sınıf Maarif Units & Topics
    for (const subj of maarifSubjects) {
      for (const unit of subj.units) {
        const topicText = unit.topics
          .map((t) => `${t.title} ${t.subtopics.join(' ')}`)
          .join(' ');
        const haystack = normalizeTR(
          `${subj.name} ${unit.title} ${unit.description} ${topicText} ${unit.video.title}`
        );
        if (haystack.includes(qNorm)) {
          items.push({
            id: `unit_${subj.id}_${unit.id}`,
            group: 'Ünite & Konu',
            title: unit.title,
            subtitle: `${subj.name} · ${unit.semester}. Dönem · ${unit.topics.length} konu`,
            tab: 'unit-explorer',
            intent: {
              subjectId: subj.id,
              unitId: unit.id,
              query: query.trim(),
            },
          });
        }
      }
    }

    // 3. MEB Exam Packs
    for (const pack of mebExamPacks) {
      const haystack = normalizeTR(
        `${pack.subject} ${pack.examTerm} ${pack.mebScenario} ${pack.gradeLevel}`
      );
      if (haystack.includes(qNorm)) {
        items.push({
          id: `meb_${pack.id}`,
          group: 'MEB Yazılı',
          title: `${pack.subject} — ${pack.examTerm}`,
          subtitle: `${pack.mebScenario} · ${pack.writtenQuestions.length} yazılı sorusu`,
          tab: 'meb-exams',
          intent: { query: pack.subject },
        });
      }
    }

    // 4. Articles
    for (const art of articles) {
      const haystack = normalizeTR(
        `${art.title} ${art.subtitle} ${art.category} ${(art.tags || []).join(' ')}`
      );
      if (haystack.includes(qNorm)) {
        items.push({
          id: `art_${art.id}`,
          group: 'Makale',
          title: art.title,
          subtitle: `${art.category} · ${art.readTime} okuma`,
          tab: 'articles',
          intent: { articleId: art.id, query: query.trim() },
        });
      }
    }

    // 5. Files (User's own + public shared files)
    for (const file of cachedFiles) {
      const haystack = normalizeTR(
        `${file.fileName} ${file.subject} ${file.unitTitle} ${file.description} ${file.ownerName}`
      );
      if (haystack.includes(qNorm)) {
        items.push({
          id: `file_${file.id}`,
          group: 'Dosya',
          title: file.fileName,
          subtitle: `${file.subject} · ${
            file.visibility === 'public'
              ? `Herkese Açık (${file.ownerName})`
              : 'Özel Dosya'
          }`,
          tab: 'files',
          visibility: file.visibility,
          intent: { fileQuery: file.fileName },
        });
      }
    }

    return items.slice(0, 12);
  }, [query, articles, cachedFiles, maarifSubjects, mebExamPacks]);

  useEffect(() => {
    setHighlightedIdx(0);
  }, [query, isOpen]);

  const handleSelectItem = (item: SearchResultItem) => {
    setIsOpen(false);
    setMobileExpanded(false);
    setQuery('');
    if (variant === 'landing' && onLandingSelect) {
      onLandingSelect(item.tab, item.intent);
    } else {
      triggerSearchNavigation(item.tab, item.intent);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      setMobileExpanded(false);
      inputRef.current?.blur();
      return;
    }
    if (!isOpen || results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[highlightedIdx] || results[0];
      if (target) handleSelectItem(target);
    }
  };

  const renderGroupIcon = (item: SearchResultItem) => {
    switch (item.group) {
      case 'Bölüm':
        return <Compass className="h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0" />;
      case 'Ünite & Konu':
        return <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />;
      case 'MEB Yazılı':
        return <FileCheck className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />;
      case 'Makale':
        return <BookOpenCheck className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />;
      case 'Dosya':
        return item.visibility === 'public' ? (
          <Globe className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
        ) : (
          <FolderOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
        );
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Mobile Compact Search Trigger (< sm) when not expanded */}
      {!mobileExpanded && (
        <button
          type="button"
          onClick={() => {
            setMobileExpanded(true);
            setIsOpen(true);
            requestAnimationFrame(() => inputRef.current?.focus());
          }}
          className="sm:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 transition"
          aria-label="Ara"
          title="Ders, ünite, yazılı veya dosya ara"
        >
          <Search className="h-4 w-4" />
        </button>
      )}

      {/* Search Input (Desktop always visible; Mobile visible when expanded as clean bar) */}
      <div
        className={`${
          mobileExpanded
            ? 'fixed inset-x-3 top-3 z-50 flex items-center bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 px-3 py-2'
            : 'hidden sm:flex items-center relative w-full'
        }`}
      >
        <Search className="h-4 w-4 text-slate-400 shrink-0 sm:absolute sm:left-3 sm:pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Ders, ünite, yazılı veya dosya ara..."
          aria-label="Platformda ara"
          className={`w-full text-xs sm:text-[13px] font-medium text-slate-800 placeholder:text-slate-400 outline-none dark:text-slate-100 dark:placeholder:text-slate-500 ${
            mobileExpanded
              ? 'bg-transparent pl-2.5 pr-7 py-0.5'
              : 'h-9 rounded-xl border border-slate-200 bg-slate-50/90 pl-9 pr-8 transition focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-800/80 dark:focus:border-indigo-500 dark:focus:bg-slate-900'
          }`}
        />
        {(query || mobileExpanded) && (
          <button
            type="button"
            onClick={() => {
              if (query) {
                setQuery('');
                inputRef.current?.focus();
              } else {
                setIsOpen(false);
                setMobileExpanded(false);
              }
            }}
            className="sm:absolute sm:right-2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            aria-label="Aramayı temizle"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Results Dropdown */}
      {isOpen && (
        <div
          className={`${
            mobileExpanded
              ? 'fixed inset-x-3 top-14 z-50'
              : 'absolute left-0 right-0 sm:min-w-[360px] mt-2 z-50'
          } rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 overflow-hidden`}
        >
          <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            <span>{query.trim() ? 'Arama Sonuçları' : 'Hızlı Erişim'}</span>
            <span className="tabular-nums">{results.length} sonuç</span>
          </div>

          {results.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              “{query}” için eşleşen ders, yazılı, makale veya dosya bulunamadı.
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
              {results.map((item, idx) => {
                const isActive = idx === highlightedIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setHighlightedIdx(idx)}
                    onClick={() => handleSelectItem(item)}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left transition ${
                      isActive
                        ? 'bg-slate-50 dark:bg-slate-800/80'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="mt-0.5">{renderGroupIcon(item)}</div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {item.group} · {item.subtitle}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
