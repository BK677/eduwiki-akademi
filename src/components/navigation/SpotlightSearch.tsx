import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  X,
  BookOpen,
  Layers,
  FileText,
  GraduationCap,
  PlayCircle,
  Compass,
  Code2,
  Gamepad2,
  Award,
  CheckCircle2,
  Bookmark,
  CornerDownLeft,
  ArrowRight,
  Sliders,
} from 'lucide-react';
import { MAARIF_5_SUBJECTS } from '../../data/maarif5Data';
import { ALL_BADGES, CODING_STARTERS, CURATED_VIDEOS } from '../../data/mockData';
import { useApp } from '../../context/AppContext';
import { sounds } from '../../utils/soundEffects';

type CategoryKey =
  | 'all'
  | 'konu'
  | 'unite'
  | 'kazanim'
  | 'ders'
  | 'sinav'
  | 'video'
  | 'arac';

interface SearchItem {
  id: string;
  category: Exclude<CategoryKey, 'all'>;
  categoryLabel: string;
  title: string;
  meta: string;
  snippet?: string;
  normTitle: string;
  normMeta: string;
  normKeywords: string;
  priority: number;
  icon: 'subject' | 'unit' | 'topic' | 'outcome' | 'card' | 'exam' | 'video' | 'code' | 'game' | 'badge' | 'tool' | 'settings';
  onSelect: () => void;
}

interface SpotlightSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

function normalizeTr(value: string): string {
  return value
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const CATEGORY_TABS: { key: CategoryKey; label: string }[] = [
  { key: 'all', label: 'Tümü' },
  { key: 'konu', label: 'Konular' },
  { key: 'unite', label: 'Üniteler' },
  { key: 'kazanim', label: 'Kazanımlar' },
  { key: 'ders', label: 'Dersler' },
  { key: 'sinav', label: 'Sınavlar' },
  { key: 'video', label: 'Videolar' },
  { key: 'arac', label: 'Araçlar' },
];

const SUGGESTED_QUERIES = [
  'Kesirler',
  'Güneş Dünya Ay',
  'Paragrafta anlam',
  '1. Dönem Yazılı',
  'Python',
  'Açılar',
];

export const SpotlightSearch: React.FC<SpotlightSearchProps> = ({ isOpen, onClose }) => {
  const { navigateFromSearch, setIsSettingsOpen } = useApp();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const allItems: SearchItem[] = useMemo(() => {
    const items: SearchItem[] = [];

    const go = (target: Parameters<typeof navigateFromSearch>[0]) => {
      sounds.playClick();
      navigateFromSearch(target);
      onClose();
    };

    // 1. Subjects, Units, Topics, Subtopics, Learning Outcomes (Kazanımlar), Flashcards, Unit Videos & Term Exams
    MAARIF_5_SUBJECTS.forEach((subject) => {
      const subjectTitle = `${subject.name} (5. Sınıf)`;
      items.push({
        id: `subj-${subject.id}`,
        category: 'ders',
        categoryLabel: 'Ders',
        title: subjectTitle,
        meta: `${subject.units.length} ünite · Haftalık ${subject.mebWeeklyHours} saat`,
        snippet: subject.description,
        normTitle: normalizeTr(subjectTitle),
        normMeta: normalizeTr(`ders 5 sinif maarif ${subject.name}`),
        normKeywords: normalizeTr(subject.description),
        priority: 100,
        icon: 'subject',
        onSelect: () => go({ tab: 'unit-explorer', subjectId: subject.id }),
      });

      subject.units.forEach((unit) => {
        items.push({
          id: `unit-${unit.id}`,
          category: 'unite',
          categoryLabel: 'Ünite',
          title: unit.title,
          meta: `${subject.name} · ${unit.unitNumber}. Ünite · ${unit.semester}. Dönem`,
          snippet: unit.description,
          normTitle: normalizeTr(unit.title),
          normMeta: normalizeTr(`${subject.name} ${unit.unitNumber} unite ${unit.semester} donem`),
          normKeywords: normalizeTr(
            `${unit.description} ${unit.topics.map((t) => `${t.title} ${t.subtopics.join(' ')}`).join(' ')}`
          ),
          priority: 92,
          icon: 'unit',
          onSelect: () =>
            go({
              tab: 'unit-explorer',
              subjectId: subject.id,
              unitId: unit.id,
              openUnitModal: false,
            }),
        });

        // Topics & their subtopics
        unit.topics.forEach((topic, topicIdx) => {
          items.push({
            id: `topic-${unit.id}-${topicIdx}`,
            category: 'konu',
            categoryLabel: 'Konu',
            title: topic.title,
            meta: `${subject.name} · ${unit.unitNumber}. Ünite`,
            snippet: topic.subtopics.slice(0, 3).join(' · '),
            normTitle: normalizeTr(topic.title),
            normMeta: normalizeTr(`${subject.name} ${unit.title} konu`),
            normKeywords: normalizeTr(topic.subtopics.join(' ')),
            priority: 95,
            icon: 'topic',
            onSelect: () =>
              go({
                tab: 'unit-explorer',
                subjectId: subject.id,
                unitId: unit.id,
                topicIndex: topicIdx,
                unitModalTab: 'video',
                openUnitModal: true,
              }),
          });

          topic.subtopics.forEach((sub, subIdx) => {
            items.push({
              id: `sub-${unit.id}-${topicIdx}-${subIdx}`,
              category: 'konu',
              categoryLabel: 'Alt Konu',
              title: sub,
              meta: `${subject.name} · ${topic.title}`,
              normTitle: normalizeTr(sub),
              normMeta: normalizeTr(`${subject.name} ${unit.title} ${topic.title} alt konu`),
              normKeywords: normalizeTr(unit.description),
              priority: 86,
              icon: 'topic',
              onSelect: () =>
                go({
                  tab: 'unit-explorer',
                  subjectId: subject.id,
                  unitId: unit.id,
                  topicIndex: topicIdx,
                  unitModalTab: 'summary',
                  openUnitModal: true,
                }),
            });
          });
        });

        // MEB Learning Outcomes (Kazanımlar)
        unit.kazanimlar.forEach((kazanim, kIdx) => {
          items.push({
            id: `kaz-${unit.id}-${kIdx}`,
            category: 'kazanim',
            categoryLabel: 'Kazanım',
            title: kazanim,
            meta: `${subject.name} · ${unit.title}`,
            normTitle: normalizeTr(kazanim),
            normMeta: normalizeTr(`${subject.name} ${unit.title} kazanim meb maarif`),
            normKeywords: '',
            priority: 72,
            icon: 'outcome',
            onSelect: () =>
              go({
                tab: 'unit-explorer',
                subjectId: subject.id,
                unitId: unit.id,
                topicIndex: 0,
                unitModalTab: 'summary',
                openUnitModal: true,
              }),
          });
        });

        // Unit Flashcards (Kavram Kartları)
        unit.flashcards.forEach((card, fIdx) => {
          items.push({
            id: `fc-${unit.id}-${fIdx}`,
            category: 'konu',
            categoryLabel: 'Kavram',
            title: card.term,
            meta: `${subject.name} · ${unit.unitNumber}. Ünite · Kavram Kartı`,
            snippet: card.definition,
            normTitle: normalizeTr(card.term),
            normMeta: normalizeTr(`${subject.name} ${unit.title} kavram karti tanim sozluk`),
            normKeywords: normalizeTr(card.definition),
            priority: 76,
            icon: 'card',
            onSelect: () =>
              go({
                tab: 'unit-explorer',
                subjectId: subject.id,
                unitId: unit.id,
                topicIndex: 0,
                unitModalTab: 'flashcards',
                openUnitModal: true,
              }),
          });
        });

        // Unit Video
        const unitVideoId = `maarif5_${subject.id}_${unit.id}`;
        items.push({
          id: `vid-${unitVideoId}`,
          category: 'video',
          categoryLabel: 'Video Ders',
          title: unit.video.title || `${subject.name} — ${unit.title}`,
          meta: `${subject.name} · ${unit.video.instructor} · ${unit.video.duration}`,
          snippet: unit.video.summary,
          normTitle: normalizeTr(`${unit.video.title} ${unit.title}`),
          normMeta: normalizeTr(`video ders anlatim ${subject.name} ${unit.video.instructor}`),
          normKeywords: normalizeTr(`${unit.video.summary} ${unit.description}`),
          priority: 82,
          icon: 'video',
          onSelect: () => go({ tab: 'videos', videoId: unitVideoId }),
        });

        // Unit Quiz shortcut
        items.push({
          id: `uquiz-${unit.id}`,
          category: 'sinav',
          categoryLabel: 'Kavrama Testi',
          title: unit.quiz.title || `${unit.title} Kavrama Testi`,
          meta: `${subject.name} · ${unit.quiz.questions.length} soru`,
          normTitle: normalizeTr(`${unit.quiz.title} ${unit.title} testi`),
          normMeta: normalizeTr(`test quiz kavrama soru ${subject.name}`),
          normKeywords: normalizeTr(unit.quiz.questions.map((q) => q.question).join(' ')),
          priority: 80,
          icon: 'exam',
          onSelect: () =>
            go({
              tab: 'unit-explorer',
              subjectId: subject.id,
              unitId: unit.id,
              topicIndex: 0,
              unitModalTab: 'quiz',
              openUnitModal: true,
            }),
        });
      });

      // Term Exams (MEB Yazılı Sınavlar)
      subject.termExams.forEach((exam) => {
        const questionKeywords = exam.questions
          .map((q) => `${q.kazanimKodu} ${q.question}`)
          .join(' ');
        items.push({
          id: `exam-${exam.id}`,
          category: 'sinav',
          categoryLabel: 'Yazılı Sınav',
          title: exam.title,
          meta: `${subject.name} · ${exam.term} · ${exam.durationMinutes} dk`,
          snippet: `${exam.scenario} · ${exam.questions.length} soru`,
          normTitle: normalizeTr(exam.title),
          normMeta: normalizeTr(`yazili sinav meb ortak senaryo ${subject.name} ${exam.term}`),
          normKeywords: normalizeTr(`${exam.scenario} ${questionKeywords}`),
          priority: 90,
          icon: 'exam',
          onSelect: () =>
            go({
              tab: 'meb-exams',
              subjectId: subject.id,
              examId: exam.id,
            }),
        });
      });
    });

    // 2. Curated Videos (İlkokul / Ortaokul / Lise)
    CURATED_VIDEOS.forEach((video) => {
      items.push({
        id: `cvid-${video.id}`,
        category: 'video',
        categoryLabel: 'Video Ders',
        title: video.title,
        meta: `${video.subject} · ${video.instructor} · ${video.duration}`,
        snippet: video.description,
        normTitle: normalizeTr(video.title),
        normMeta: normalizeTr(`video ders ${video.subject} ${video.instructor} ${video.gradeLevel}`),
        normKeywords: normalizeTr(`${video.description} ${video.keyPoints.join(' ')}`),
        priority: 80,
        icon: 'video',
        onSelect: () => go({ tab: 'videos', videoId: video.id }),
      });
    });

    // 3. Coding Lab Starters
    (['python', 'javascript', 'html'] as const).forEach((lang) => {
      const presets = CODING_STARTERS[lang] || [];
      presets.forEach((preset, idx) => {
        items.push({
          id: `code-${lang}-${idx}`,
          category: 'arac',
          categoryLabel: 'Kodlama Şablonu',
          title: preset.title,
          meta: `Kodlama Laboratuvarı · ${lang.toUpperCase()}`,
          normTitle: normalizeTr(preset.title),
          normMeta: normalizeTr(`kodlama yazilim programlama ${lang}`),
          normKeywords: normalizeTr(preset.code.slice(0, 160)),
          priority: 74,
          icon: 'code',
          onSelect: () => go({ tab: 'coding', codingLang: lang, codingPresetIndex: idx }),
        });
      });
    });

    // 4. Educational Games
    const games = [
      { title: 'Matematik Hız Düellosu', desc: 'Süreye karşı dört işlem ve zihinden hesaplama alıştırması.' },
      { title: 'Kelime Anagram', desc: 'Karışık harflerden ders kavramlarını bulma oyunu.' },
      { title: 'Kavram Hafıza Kartları', desc: 'Formül ve tanımları eşleştirme egzersizi.' },
      { title: 'Dikkat ve Refleks Testi', desc: 'Odaklanma ve tepki hızını ölçen kısa çalışma.' },
    ];
    games.forEach((g, idx) => {
      items.push({
        id: `game-${idx}`,
        category: 'arac',
        categoryLabel: 'Oyun',
        title: g.title,
        meta: 'Eğitici Oyunlar',
        snippet: g.desc,
        normTitle: normalizeTr(g.title),
        normMeta: normalizeTr('oyun egitici zeka pratik'),
        normKeywords: normalizeTr(g.desc),
        priority: 73,
        icon: 'game',
        onSelect: () => go({ tab: 'games' }),
      });
    });

    // 5. Badges
    ALL_BADGES.forEach((badge) => {
      items.push({
        id: `badge-${badge.id}`,
        category: 'arac',
        categoryLabel: 'Rozet',
        title: badge.name,
        meta: 'Başarılar ve Rozetler',
        snippet: badge.description,
        normTitle: normalizeTr(badge.name),
        normMeta: normalizeTr(`rozet basari odul ${badge.category}`),
        normKeywords: normalizeTr(badge.description),
        priority: 65,
        icon: 'badge',
        onSelect: () => go({ tab: 'badges' }),
      });
    });

    // 6. Core Workspace Sections & Tools
    const tools = [
      { id: 't-dash', title: 'Genel Bakış', meta: 'Ana sayfa · İlerleme ve günlük öneriler', tab: 'dashboard', kw: 'anasayfa panel ozet ilerleme eksik konu' },
      { id: 't-units', title: 'Dersler ve Üniteler', meta: '5. Sınıf müfredatı · Konu anlatımları ve kartlar', tab: 'unit-explorer', kw: 'mufredat dersler uniteler konular maarif' },
      { id: 't-exams', title: 'Yazılı Sınav Merkezi', meta: 'MEB senaryolarına uygun yazılı provaları', tab: 'meb-exams', kw: 'yazili ortak sinav deneme senaryo karne' },
      { id: 't-videos', title: 'Video Ders Kütüphanesi', meta: 'Konu anlatım videoları ve ders notları', tab: 'videos', kw: 'video ders anlatim youtube izle' },
      { id: 't-live', title: 'Canlı Derslik', meta: 'Birebir öğretmen anlatımı ve soru çözümü', tab: 'live-classroom', kw: 'ogretmen soru sor birebir canli ders chat' },
      { id: 't-voice', title: 'Sesli Çalışma Odası', meta: 'Mikrofonla soru sorup sesli dinleme', tab: 'voice-mode', kw: 'sesli mikrofon konusma dinleme' },
      { id: 't-quiz', title: 'Kazanım Testleri', meta: '5 soruluk hızlı konu ölçme testleri', tab: 'quiz', kw: 'test quiz soru coz hizli deneme lgs yks' },
      { id: 't-sched', title: 'Haftalık Ders Programı', meta: '7 günlük etkileşimli çalışma takvimi', tab: 'schedule', kw: 'takvim plan program haftalik gorev' },
      { id: 't-code', title: 'Kodlama Laboratuvarı', meta: 'Python, JavaScript ve HTML uygulama alanı', tab: 'coding', kw: 'kod python javascript html editor algoritma' },
      { id: 't-tools', title: 'Odaklanma ve Bilgi Kartları', meta: 'Pomodoro sayacı, ortam sesleri ve flashcard', tab: 'study-tools', kw: 'pomodoro sayac kronometre bilgi karti flashcard odak yagmur kutuphane' },
      { id: 't-board', title: 'Çizim ve Çalışma Tahtası', meta: 'Serbest çizim ve problem çözme alanı', tab: 'whiteboard', kw: 'tahta cizim karalama beyaz tahta geometri' },
      { id: 't-games', title: 'Eğitici Oyunlar', meta: 'Konu pekiştiren zeka ve hız etkinlikleri', tab: 'games', kw: 'oyun eglence zeka' },
      { id: 't-badges', title: 'Başarılar ve Rozetler', meta: 'Kazanılan rozetler ve sıralama durumu', tab: 'badges', kw: 'rozet seviye xp siralama liderlik' },
    ];
    tools.forEach((tool) => {
      items.push({
        id: tool.id,
        category: 'arac',
        categoryLabel: 'Bölüm',
        title: tool.title,
        meta: tool.meta,
        normTitle: normalizeTr(tool.title),
        normMeta: normalizeTr(tool.meta),
        normKeywords: normalizeTr(tool.kw),
        priority: 88,
        icon: 'tool',
        onSelect: () => go({ tab: tool.tab }),
      });
    });

    items.push({
      id: 't-settings',
      category: 'arac',
      categoryLabel: 'Tercihler',
      title: 'Platform ve Model Ayarları',
      meta: 'Tema, odak modu, ses hızı ve Gemini model seçimi',
      normTitle: normalizeTr('Platform ve Model Ayarları'),
      normMeta: normalizeTr('ayarlar tercihler tema karanlik mod ses gemini model'),
      normKeywords: normalizeTr('basitlik odak modu'),
      priority: 78,
      icon: 'settings',
      onSelect: () => {
        sounds.playClick();
        onClose();
        setIsSettingsOpen(true);
      },
    });

    return items;
  }, [navigateFromSearch, onClose, setIsSettingsOpen]);

  // Score and match across the entire platform
  const scoredMatches = useMemo(() => {
    const normQuery = normalizeTr(query);
    if (!normQuery) {
      return allItems.filter((item) =>
        ['ders', 'sinav', 'arac'].includes(item.category) && item.priority >= 88
      );
    }

    const tokens = normQuery.split(' ').filter(Boolean);
    const ranked: { item: SearchItem; score: number }[] = [];

    for (const item of allItems) {
      const combined = `${item.normTitle} ${item.normMeta} ${item.normKeywords}`;
      // Every query term must appear somewhere in the item record
      let allMatch = true;
      for (const token of tokens) {
        if (!combined.includes(token)) {
          allMatch = false;
          break;
        }
      }
      if (!allMatch) continue;

      let score = item.priority;
      if (item.normTitle === normQuery) score += 200;
      else if (item.normTitle.startsWith(normQuery)) score += 140;
      else if (item.normTitle.includes(normQuery)) score += 100;

      let titleTokenHits = 0;
      for (const token of tokens) {
        if (item.normTitle.includes(token)) {
          titleTokenHits++;
          score += 24;
        } else if (item.normMeta.includes(token)) {
          score += 10;
        } else {
          score += 4;
        }
      }
      if (titleTokenHits === tokens.length) score += 45;

      ranked.push({ item, score });
    }

    ranked.sort((a, b) => b.score - a.score);
    return ranked.map((r) => r.item);
  }, [query, allItems]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryKey, number> = {
      all: scoredMatches.length,
      konu: 0,
      unite: 0,
      kazanim: 0,
      ders: 0,
      sinav: 0,
      video: 0,
      arac: 0,
    };
    for (const item of scoredMatches) {
      counts[item.category]++;
    }
    return counts;
  }, [scoredMatches]);

  const visibleResults = useMemo(() => {
    const list =
      activeCategory === 'all'
        ? scoredMatches
        : scoredMatches.filter((item) => item.category === activeCategory);
    return list.slice(0, 40);
  }, [scoredMatches, activeCategory]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveCategory('all');
      setSelectedIndex(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, activeCategory]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (visibleResults.length > 0 ? (prev + 1) % visibleResults.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          visibleResults.length > 0 ? (prev - 1 + visibleResults.length) % visibleResults.length : 0
        );
      } else if (e.key === 'Enter') {
        if (visibleResults[selectedIndex]) {
          e.preventDefault();
          visibleResults[selectedIndex].onSelect();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, visibleResults, selectedIndex, onClose]);

  useEffect(() => {
    if (!listRef.current) return;
    const activeEl = listRef.current.querySelector(`[data-search-index="${selectedIndex}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  const renderIcon = (kind: SearchItem['icon']) => {
    const cls = 'h-4 w-4 text-slate-400 dark:text-slate-500 shrink-0';
    switch (kind) {
      case 'subject':
        return <BookOpen className={cls} />;
      case 'unit':
        return <Layers className={cls} />;
      case 'topic':
        return <FileText className={cls} />;
      case 'outcome':
        return <CheckCircle2 className={cls} />;
      case 'card':
        return <Bookmark className={cls} />;
      case 'exam':
        return <GraduationCap className={cls} />;
      case 'video':
        return <PlayCircle className={cls} />;
      case 'code':
        return <Code2 className={cls} />;
      case 'game':
        return <Gamepad2 className={cls} />;
      case 'badge':
        return <Award className={cls} />;
      case 'settings':
        return <Sliders className={cls} />;
      default:
        return <Compass className={cls} />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 px-4 pt-[10vh] backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Platform genelinde arama"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-slate-200/80 px-4 py-3.5 dark:border-slate-800">
          <Search className="h-4.5 w-4.5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ders, ünite, konu, alt konu, kazanım, yazılı sınav veya araç ara..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
              aria-label="Aramayı temizle"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="hidden sm:inline-flex items-center rounded-md border border-slate-200 px-1.5 py-0.5 text-[11px] font-medium text-slate-400 hover:text-slate-600 dark:border-slate-700 dark:text-slate-500"
          >
            Esc
          </button>
        </div>

        {/* Category Filter Strip */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-100 px-3 py-2 dark:border-slate-800/80">
          {CATEGORY_TABS.map((tab) => {
            const count = categoryCounts[tab.key];
            const isActive = activeCategory === tab.key;
            if (query.trim() && tab.key !== 'all' && count === 0) return null;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveCategory(tab.key)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                {query.trim() && (
                  <span
                    className={`tabular-nums text-[11px] ${
                      isActive ? 'text-slate-300 dark:text-slate-600' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quick suggestions when empty */}
        {!query.trim() && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs dark:border-slate-800/80 dark:bg-slate-900/60">
            <span className="text-slate-400 dark:text-slate-500">Hızlı arama:</span>
            {SUGGESTED_QUERIES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="font-medium text-slate-600 hover:text-rose-700 dark:text-slate-300 dark:hover:text-rose-400 transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        )}

        {/* Results */}
        <div ref={listRef} className="max-h-[54vh] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
          {visibleResults.length > 0 ? (
            visibleResults.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-search-index={idx}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={item.onSelect}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
                    isSelected
                      ? 'bg-slate-100/90 dark:bg-slate-800/80'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="mt-0.5">{renderIcon(item.icon)}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                        {item.title}
                      </p>
                      <span className="shrink-0 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                        {item.categoryLabel}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      {item.meta}
                    </p>
                    {query.trim() && item.snippet && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-400 dark:text-slate-500">
                        {item.snippet}
                      </p>
                    )}
                  </div>
                  <ArrowRight
                    className={`mt-1 h-3.5 w-3.5 shrink-0 transition-opacity ${
                      isSelected ? 'text-rose-700 dark:text-rose-400 opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })
          ) : (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                “{query}” için sonuç bulunamadı
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Farklı bir konu adı, ünite başlığı, kazanım ifadesi veya ders adı deneyin.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft className="h-3 w-3" />
              Açmak için Enter
            </span>
            <span className="hidden sm:inline">Gezinmek için ↑ ↓</span>
          </div>
          <span className="tabular-nums">
            {query.trim()
              ? `${scoredMatches.length} sonuç`
              : `${allItems.length} içerik dizinlendi`}
          </span>
        </div>
      </div>
    </div>
  );
};
