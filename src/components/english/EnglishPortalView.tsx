import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MAARIF_5_SUBJECTS } from '../../data/maarif5Data';
import {
  CYD_ENGLISH_5_THEMES,
  CYD_GENERAL_DOCS,
  CYD_STORY_BOOKS,
  CydEnglishTheme,
  CydVocabItem,
  MAARIF_UNIT_VOCAB,
} from '../../data/cydEnglish5Data';
import {
  EnglishSentenceDictationLab,
  GermanA1CornerView,
} from './EnglishExtraWorkshops';
import {
  ArrowLeft,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Eye,
  EyeOff,
  FileCheck,
  FolderOpen,
  Gamepad2,
  Globe,
  Headphones,
  HelpCircle,
  Home,
  Menu,
  MonitorPlay,
  Moon,
  Play,
  Printer,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Square,
  Sun,
  Volume2,
  Wand2,
  X,
  XCircle,
  Zap,
} from 'lucide-react';

type SidebarSection =
  | 'home'
  | 'search'
  | 'notebook'
  | 'exams'
  | 'docs'
  | 'slides'
  | 'cyd5'
  | 'maarif5'
  | 'general'
  | 'stories'
  | 'videos'
  | 'cyd-games'
  | 'maarif-games'
  | 'story-quiz'
  | 'sentence-dictation'
  | 'german-a1';

type HomeFilter =
  | 'all'
  | 'cyd5'
  | 'maarif5'
  | 'exams'
  | 'games'
  | 'stories'
  | 'videos';

type SemesterFilter = 'all' | '1' | '2';
type VideoProgramFilter = 'all' | 'cyd' | 'maarif';
type ExamProgramFilter = 'all' | 'cyd' | 'maarif';
type CydSubView = 'grammar' | 'vocab' | 'kazanim' | 'worksheet';
type MiniGameKind = 'match' | 'scramble' | 'speed';

interface PlayableWord {
  word: string;
  turkish: string;
}

interface FeaturedCard {
  id: string;
  filterGroup: Exclude<HomeFilter, 'all'>;
  coverKicker: string;
  coverBig: string;
  coverSub: string;
  categoryLabel: string;
  title: string;
  meta: string;
  sectionTarget: SidebarSection;
  themeId?: string;
  maarifUnitIdx?: number;
  storyId?: string;
  openDetail?: boolean;
}

function speakEnglish(text: string, rate = 0.95, onEnd?: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'en-US';
  utter.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const enVoice =
    voices.find((v) => v.lang === 'en-US') ||
    voices.find((v) => v.lang.startsWith('en'));
  if (enVoice) utter.voice = enVoice;
  utter.onend = () => onEnd?.();
  utter.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utter);
}

function playFeedbackTone(kind: 'good' | 'bad', enabled: boolean) {
  if (!enabled) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (kind === 'good') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(784, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(210, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(150, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    }
  } catch {
    // Ignore autoplay lock
  }
}

export const EnglishPortalView: React.FC = () => {
  const {
    user,
    setActiveTab,
    darkMode,
    toggleDarkMode,
    settings,
    addXP,
    addMistakeNote,
    showToast,
    globalSearchIntent,
  } = useApp();

  const soundEnabled = settings?.soundEffects !== false;
  const isSubdomainActive =
    typeof window !== 'undefined' &&
    window.location.hostname.toLowerCase().startsWith('ingilizce.');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [section, setSection] = useState<SidebarSection>('home');
  const [homeFilter, setHomeFilter] = useState<HomeFilter>('all');

  // Catalog vs Detail modes for card-first navigation (ortaokulingilizce.com pattern)
  const [cydDetailOpen, setCydDetailOpen] = useState(false);
  const [cydSemesterFilter, setCydSemesterFilter] =
    useState<SemesterFilter>('all');

  const [maarifDetailOpen, setMaarifDetailOpen] = useState(false);
  const [maarifSemesterFilter, setMaarifSemesterFilter] =
    useState<SemesterFilter>('all');

  const [videoFilter, setVideoFilter] = useState<VideoProgramFilter>('all');
  const [activeVideoItem, setActiveVideoItem] = useState<{
    source: 'cyd' | 'maarif';
    id: string;
  } | null>(null);

  const [gameArenaOpen, setGameArenaOpen] = useState(false);
  const [gameSemesterFilter, setGameSemesterFilter] =
    useState<SemesterFilter>('all');

  const [examFilter, setExamFilter] = useState<ExamProgramFilter>('all');
  const [activeExamItem, setActiveExamItem] = useState<{
    source: 'cyd' | 'maarif';
    id: string;
  } | null>(null);

  const [docDetailOpen, setDocDetailOpen] = useState(false);
  const [docSemesterFilter, setDocSemesterFilter] =
    useState<SemesterFilter>('all');

  const [slidesDetailOpen, setSlidesDetailOpen] = useState(false);
  const [storyDetailOpen, setStoryDetailOpen] = useState(false);

  // Shared active theme & Maarif unit
  const [selectedThemeId, setSelectedThemeId] = useState<string>(
    CYD_ENGLISH_5_THEMES[0].id
  );
  const [cydSubView, setCydSubView] = useState<CydSubView>('grammar');

  const activeTheme: CydEnglishTheme = useMemo(
    () =>
      CYD_ENGLISH_5_THEMES.find((t) => t.id === selectedThemeId) ||
      CYD_ENGLISH_5_THEMES[0],
    [selectedThemeId]
  );

  const maarifEnglishSubject = useMemo(
    () => MAARIF_5_SUBJECTS.find((s) => s.id === 'ingilizce'),
    []
  );
  const maarifUnits = maarifEnglishSubject?.units || [];
  const [selectedMaarifUnitIdx, setSelectedMaarifUnitIdx] = useState(0);
  const activeMaarifUnit =
    maarifUnits[selectedMaarifUnitIdx] || maarifUnits[0];

  useEffect(() => {
    if (!globalSearchIntent) return;
    if (globalSearchIntent.englishThemeId) {
      setSelectedThemeId(globalSearchIntent.englishThemeId);
      setSection('cyd5');
      setCydDetailOpen(true);
    } else if (globalSearchIntent.englishSection) {
      setSection(globalSearchIntent.englishSection as SidebarSection);
      if (globalSearchIntent.englishSection === 'maarif5') {
        setMaarifDetailOpen(false);
      } else if (globalSearchIntent.englishSection === 'stories') {
        setStoryDetailOpen(false);
      }
    }
  }, [globalSearchIntent]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [selectedThemeId, section]);

  const handleReturnHome = () => {
    if (typeof window !== 'undefined' && isSubdomainActive) {
      const rootHost = window.location.host.replace(/^ingilizce\./i, '');
      window.location.href = `${window.location.protocol}//${rootHost}/`;
      return;
    }
    try {
      window.history.pushState(null, '', '/');
    } catch {}
    setActiveTab('dashboard');
  };

  const selectSection = (id: SidebarSection) => {
    setSection(id);
    setMobileMenuOpen(false);
    // Reset detail views so each sidebar section opens cleanly on its categorized card catalog
    setCydDetailOpen(false);
    setMaarifDetailOpen(false);
    setActiveVideoItem(null);
    setGameArenaOpen(false);
    setActiveExamItem(null);
    setDocDetailOpen(false);
    setSlidesDetailOpen(false);
    setStoryDetailOpen(false);
  };

  // =========================================================
  // FEATURED CARDS ("Gündemdeki Dosyalar" — Catalog Overview)
  // =========================================================
  const featuredCards: FeaturedCard[] = useMemo(
    () => [
      {
        id: 'fc-cyd-t1',
        filterGroup: 'cyd5',
        coverKicker: '5. SINIF ÇYD · THEME 1',
        coverBig: 'SCHOOL LIFE',
        coverSub: 'Kulüpler, Ülkeler & Okul Kuralları',
        categoryLabel: '5. Sınıf Çoklu Yab. Dil',
        title: 'Theme 1: School Life Konu Anlatımı, Kelimeler & Diyalog',
        meta: '12 Kelime · 4 Kazanım · A1.1',
        sectionTarget: 'cyd5',
        themeId: 'cyd-theme-1',
        openDetail: true,
      },
      {
        id: 'fc-cyd-t5',
        filterGroup: 'cyd5',
        coverKicker: '5. SINIF ÇYD · THEME 5',
        coverBig: 'NEIGHBOURHOOD',
        coverSub: 'Şehir Mekânları & Yön Tarifi Kalıpları',
        categoryLabel: '5. Sınıf Çoklu Yab. Dil',
        title: 'Theme 5: Neighbourhood & City Tam Tema Paketi',
        meta: '2. Dönem · 12 Kelime · A1.2',
        sectionTarget: 'cyd5',
        themeId: 'cyd-theme-5',
        openDetail: true,
      },
      {
        id: 'fc-cyd-exam',
        filterGroup: 'exams',
        coverKicker: 'BAĞLAM TEMELLİ SINAV',
        coverBig: 'ÇYD KAZANIM TESTİ',
        coverSub: 'İpucu Destekli Çoktan Seçmeli Sorular',
        categoryLabel: 'Sınav Merkezi',
        title: '5. Sınıf ÇYD & Maarif Bağlam Temelli Ünite Sınavları',
        meta: '18 Ünite Testi · Hata Defterli',
        sectionTarget: 'exams',
        openDetail: false,
      },
      {
        id: 'fc-cyd-games',
        filterGroup: 'games',
        coverKicker: '3 FARKLI OYUN MOTORU',
        coverBig: 'KELİME ARENASI',
        coverSub: 'Eşleştirme, Harf Avcısı & 45 Sn Hız Yarışı',
        categoryLabel: '5. Sınıf ÇYD Oyunlar',
        title: 'Tüm Temalar İçin Sesli Kelime & Yazım Oyunları',
        meta: '8 ÇYD + 10 Maarif Ünitesi',
        sectionTarget: 'cyd-games',
        themeId: 'cyd-theme-3',
        openDetail: false,
      },
      {
        id: 'fc-maarif-games',
        filterGroup: 'games',
        coverKicker: 'MAARİF OYUN PAKETİ',
        coverBig: 'MY TOWN & HOBBIES',
        coverSub: '10 Ünite İçin İnteraktif Kelime Yarışı',
        categoryLabel: '5. Sınıf Oyunlar (Maarif)',
        title: 'Maarif Modeli 10 Ünite Kelime Eşleştirme & Hız Oyunları',
        meta: '10 Ünite · Sesli Telaffuz',
        sectionTarget: 'maarif-games',
        maarifUnitIdx: 1,
        openDetail: false,
      },
      {
        id: 'fc-story-1',
        filterGroup: 'stories',
        coverKicker: 'STORY BOOK · A1.1',
        coverBig: 'SCIENCE LAB MYSTERY',
        coverSub: 'Sesli İngilizce Hikâye + Çeviri & Test',
        categoryLabel: 'Story Books',
        title: 'Fen Laboratuvarındaki Gizem — Sesli Okuma Kitabı',
        meta: '3 Sayfa · Anlama Testli',
        sectionTarget: 'stories',
        storyId: 'story-1',
        openDetail: true,
      },
      {
        id: 'fc-video-1',
        filterGroup: 'videos',
        coverKicker: 'VİDEO & AKILLI TAHTA',
        coverBig: 'CLASSROOM & TIME',
        coverSub: 'Saatler, Ders Programı & Video Anlatım',
        categoryLabel: 'Videolar',
        title: 'Theme 2: Classroom Life & Time Video Dersi',
        meta: '15:30 · 3 Akıllı Tahta Slaydı',
        sectionTarget: 'videos',
        themeId: 'cyd-theme-2',
        openDetail: true,
      },
      {
        id: 'fc-maarif-1',
        filterGroup: 'maarif5',
        coverKicker: '5. SINIF MAARİF MODEL',
        coverBig: '10 ÜNİTE TAM ARŞİV',
        coverSub: 'Konu Özeti, Sesli Kartlar & Ünite Testleri',
        categoryLabel: '5. Sınıf (Maarif Model)',
        title: 'Hello, My Town, Health, Movies ve Festivals Arşivi',
        meta: '10 Ünite · 1. & 2. Dönem',
        sectionTarget: 'maarif5',
        openDetail: false,
      },
      {
        id: 'fc-docs-1',
        filterGroup: 'cyd5',
        coverKicker: 'A4 YAZDIRILABİLİR',
        coverBig: 'ÇALIŞMA KÂĞITLARI',
        coverSub: 'Okuma Parçası, Alıştırma & Cevap Anahtarı',
        categoryLabel: 'Evrak Merkezi',
        title: 'Tüm ÇYD Temaları İçin A4 Okuma ve Alıştırma Kâğıtları',
        meta: '8 Tema · Yazdırmaya Hazır',
        sectionTarget: 'docs',
        openDetail: false,
      },
    ],
    []
  );

  const visibleFeaturedCards = useMemo(() => {
    if (homeFilter === 'all') return featuredCards;
    return featuredCards.filter((c) => c.filterGroup === homeFilter);
  }, [featuredCards, homeFilter]);

  const openFeaturedCard = (card: FeaturedCard) => {
    if (card.themeId) setSelectedThemeId(card.themeId);
    if (card.maarifUnitIdx !== undefined)
      setSelectedMaarifUnitIdx(card.maarifUnitIdx);
    if (card.storyId) setSelectedStoryId(card.storyId);

    setSection(card.sectionTarget);
    setCydDetailOpen(
      card.sectionTarget === 'cyd5' && Boolean(card.openDetail)
    );
    setMaarifDetailOpen(
      card.sectionTarget === 'maarif5' && Boolean(card.openDetail)
    );
    setStoryDetailOpen(
      card.sectionTarget === 'stories' && Boolean(card.openDetail)
    );
    if (card.sectionTarget === 'videos' && card.openDetail && card.themeId) {
      setActiveVideoItem({ source: 'cyd', id: card.themeId });
    } else {
      setActiveVideoItem(null);
    }
    setGameArenaOpen(false);
    setActiveExamItem(null);
    setDocDetailOpen(false);
    setSlidesDetailOpen(false);
  };

  // =========================================================
  // UNIFIED SEARCH STATE ("Dosya, İçerik ve Oyun Ara")
  // =========================================================
  const [searchQuery, setSearchQuery] = useState('');
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const items: {
      id: string;
      kind: string;
      title: string;
      subtitle: string;
      action: () => void;
    }[] = [];

    CYD_ENGLISH_5_THEMES.forEach((t) => {
      if (
        !q ||
        `${t.title} ${t.turkishTitle} ${t.overview}`.toLowerCase().includes(q)
      ) {
        items.push({
          id: `t_${t.id}`,
          kind: 'ÇYD Ünite',
          title: `${t.title} — ${t.turkishTitle}`,
          subtitle: `${t.semester}. Dönem · ${t.vocabulary.length} kelime · ${t.kazanimlar.length} kazanım`,
          action: () => {
            setSelectedThemeId(t.id);
            setSection('cyd5');
            setCydDetailOpen(true);
          },
        });
      }
      t.vocabulary.forEach((v) => {
        if (q && `${v.word} ${v.turkish}`.toLowerCase().includes(q)) {
          items.push({
            id: `v_${t.id}_${v.word}`,
            kind: `Kelime (${t.title})`,
            title: `${v.word} — ${v.turkish}`,
            subtitle: v.example,
            action: () => {
              setSelectedThemeId(t.id);
              setCydSubView('vocab');
              setSection('cyd5');
              setCydDetailOpen(true);
            },
          });
        }
      });
    });

    maarifUnits.forEach((u, idx) => {
      if (!q || `${u.title} ${u.description}`.toLowerCase().includes(q)) {
        items.push({
          id: `m_${u.id}`,
          kind: 'Maarif Ünite',
          title: u.title,
          subtitle: `${u.semester}. Dönem · ${u.topics.length} konu`,
          action: () => {
            setSelectedMaarifUnitIdx(idx);
            setSection('maarif5');
            setMaarifDetailOpen(true);
          },
        });
      }
    });

    CYD_STORY_BOOKS.forEach((st) => {
      if (!q || `${st.title} ${st.turkishTitle}`.toLowerCase().includes(q)) {
        items.push({
          id: `s_${st.id}`,
          kind: 'Story Book',
          title: `${st.title} (${st.turkishTitle})`,
          subtitle: st.level,
          action: () => {
            setSelectedStoryId(st.id);
            setSection('stories');
            setStoryDetailOpen(true);
          },
        });
      }
    });

    return items.slice(0, 24);
  }, [searchQuery, maarifUnits]);

  // =========================================================
  // NOTEBOOK STATE ("Defter Doldur")
  // =========================================================
  const [personalNotes, setPersonalNotes] = useState<Record<string, string>>(
    () => {
      try {
        const saved = localStorage.getItem('eduwiki_cyd_notebook');
        return saved ? JSON.parse(saved) : {};
      } catch {
        return {};
      }
    }
  );

  const handleSavePersonalNote = (themeId: string, val: string) => {
    const next = { ...personalNotes, [themeId]: val };
    setPersonalNotes(next);
    try {
      localStorage.setItem('eduwiki_cyd_notebook', JSON.stringify(next));
    } catch {}
  };

  // =========================================================
  // VOCAB FLASHCARD & SLIDES & DIALOGUE
  // =========================================================
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashFlipped, setFlashFlipped] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [showDialogueTr, setShowDialogueTr] = useState(true);
  const [activeDialogueLine, setActiveDialogueLine] = useState<number | null>(
    null
  );
  const dialoguePlayingRef = useRef(false);

  useEffect(() => {
    setFlashIdx(0);
    setFlashFlipped(false);
    setSlideIdx(0);
  }, [selectedThemeId]);

  const activeFlashcard: CydVocabItem | undefined =
    activeTheme.vocabulary[flashIdx % activeTheme.vocabulary.length];

  const handlePlayAllDialogue = () => {
    if (dialoguePlayingRef.current) {
      dialoguePlayingRef.current = false;
      setActiveDialogueLine(null);
      window.speechSynthesis?.cancel();
      return;
    }
    dialoguePlayingRef.current = true;
    const lines = activeTheme.dialogue.lines;
    const step = (idx: number) => {
      if (!dialoguePlayingRef.current || idx >= lines.length) {
        dialoguePlayingRef.current = false;
        setActiveDialogueLine(null);
        return;
      }
      setActiveDialogueLine(idx);
      speakEnglish(lines[idx].en, 0.95, () => step(idx + 1));
    };
    step(0);
  };

  // =========================================================
  // STORY BOOKS & STORY QUIZ STATE
  // =========================================================
  const [selectedStoryId, setSelectedStoryId] = useState(CYD_STORY_BOOKS[0].id);
  const activeStory = useMemo(
    () =>
      CYD_STORY_BOOKS.find((s) => s.id === selectedStoryId) ||
      CYD_STORY_BOOKS[0],
    [selectedStoryId]
  );
  const [storyPageIdx, setStoryPageIdx] = useState(0);
  const [showStoryTr, setShowStoryTr] = useState(true);
  const [storyQuizAns, setStoryQuizAns] = useState<Record<number, number>>({});
  const [storyQuizDone, setStoryQuizDone] = useState(false);

  useEffect(() => {
    setStoryPageIdx(0);
    setStoryQuizAns({});
    setStoryQuizDone(false);
  }, [selectedStoryId]);

  // =========================================================
  // GAMES STATE (Shared Engine for Both ÇYD 8 Themes & Maarif 10 Units)
  // =========================================================
  const activeGameDeck = useMemo((): {
    title: string;
    words: PlayableWord[];
  } => {
    if (section === 'maarif-games' && activeMaarifUnit) {
      const words = MAARIF_UNIT_VOCAB[activeMaarifUnit.id] || [
        { word: 'English', turkish: 'İngilizce' },
        { word: 'school', turkish: 'okul' },
        { word: 'student', turkish: 'öğrenci' },
        { word: 'teacher', turkish: 'öğretmen' },
        { word: 'lesson', turkish: 'ders' },
        { word: 'friend', turkish: 'arkadaş' },
      ];
      return { title: activeMaarifUnit.title, words };
    }
    return {
      title: `${activeTheme.title} (${activeTheme.turkishTitle})`,
      words: activeTheme.vocabulary.map((v) => ({
        word: v.word,
        turkish: v.turkish,
      })),
    };
  }, [section, activeTheme, activeMaarifUnit]);

  const [gameKind, setGameKind] = useState<MiniGameKind>('match');
  const [matchPairs, setMatchPairs] = useState<PlayableWord[]>([]);
  const [shuffledTr, setShuffledTr] = useState<PlayableWord[]>([]);
  const [selectedEn, setSelectedEn] = useState<string | null>(null);
  const [matchedWords, setMatchedWords] = useState<string[]>([]);
  const [matchMoves, setMatchMoves] = useState(0);

  const initMatchGame = (wordsOverride?: PlayableWord[]) => {
    const src = wordsOverride || activeGameDeck.words;
    const pool = [...src].sort(() => Math.random() - 0.5).slice(0, 6);
    setMatchPairs(pool);
    setShuffledTr([...pool].sort(() => Math.random() - 0.5));
    setSelectedEn(null);
    setMatchedWords([]);
    setMatchMoves(0);
  };

  const [scrambleItem, setScrambleItem] = useState<PlayableWord>(
    activeGameDeck.words[0]
  );
  const [scrambledWord, setScrambledWord] = useState('');
  const [scrambleInput, setScrambleInput] = useState('');
  const [scrambleStreak, setScrambleStreak] = useState(0);
  const [scrambleStatus, setScrambleStatus] = useState<'ok' | 'err' | null>(
    null
  );

  const nextScrambleRound = (wordsOverride?: PlayableWord[]) => {
    const src = wordsOverride || activeGameDeck.words;
    const candidates = src.filter(
      (v) => !v.word.includes(' ') && v.word.length >= 4 && v.word.length <= 12
    );
    const pool = candidates.length > 0 ? candidates : src;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const clean = chosen.word.toLowerCase();
    const mixed = clean
      .split('')
      .sort(() => Math.random() - 0.5)
      .join('');
    setScrambleItem(chosen);
    setScrambledWord(
      mixed === clean ? clean.split('').reverse().join('') : mixed
    );
    setScrambleInput('');
    setScrambleStatus(null);
  };

  const [speedPlaying, setSpeedPlaying] = useState(false);
  const [speedTime, setSpeedTime] = useState(45);
  const [speedScore, setSpeedScore] = useState(0);
  const [speedQuestion, setSpeedQuestion] = useState<{
    prompt: string;
    options: string[];
    correct: string;
  } | null>(null);

  const nextSpeedQuestion = (wordsOverride?: PlayableWord[]) => {
    const pool = wordsOverride || activeGameDeck.words;
    const target = pool[Math.floor(Math.random() * pool.length)];
    const distractors = pool
      .filter((v) => v.word !== target.word)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((d) => d.turkish);
    const options = [target.turkish, ...distractors].sort(
      () => Math.random() - 0.5
    );
    setSpeedQuestion({
      prompt: target.word,
      options,
      correct: target.turkish,
    });
  };

  useEffect(() => {
    initMatchGame(activeGameDeck.words);
    nextScrambleRound(activeGameDeck.words);
    setSpeedPlaying(false);
    setSpeedTime(45);
    setSpeedScore(0);
  }, [activeGameDeck]);

  useEffect(() => {
    if (!speedPlaying) return;
    if (speedTime <= 0) {
      setSpeedPlaying(false);
      if (speedScore >= 40) {
        addXP(25, 'İngilizce Hızlı Kelime Yarışı');
        showToast(`Süre doldu! Skorun ${speedScore} (+25 XP)`, 'reward');
      }
      return;
    }
    const t = setTimeout(() => setSpeedTime((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [speedPlaying, speedTime]);

  // =========================================================
  // QUIZ & WORKSHEET STATE (Works for ÇYD Themes & Maarif Units)
  // =========================================================
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>(
    {}
  );
  const [showWorksheetAnswers, setShowWorksheetAnswers] = useState(false);

  const activeExamData = useMemo(() => {
    if (activeExamItem?.source === 'maarif') {
      const mUnit =
        maarifUnits.find((u) => u.id === activeExamItem.id) || activeMaarifUnit;
      return {
        title: `${mUnit?.title || 'Maarif'} — Ünite Değerlendirme Testi`,
        subtitle: `5. Sınıf Maarif Modeli · ${mUnit?.semester || 1}. Dönem`,
        questions: mUnit?.quiz.questions || [],
      };
    }
    const cTheme =
      CYD_ENGLISH_5_THEMES.find((t) => t.id === activeExamItem?.id) ||
      activeTheme;
    return {
      title: `${cTheme.title} — ÇYD Kazanım Sınavı`,
      subtitle: `${cTheme.turkishTitle} · ${cTheme.semester}. Dönem`,
      questions: cTheme.quiz,
    };
  }, [activeExamItem, activeTheme, activeMaarifUnit, maarifUnits]);

  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setRevealedHints({});
    setShowWorksheetAnswers(false);
  }, [selectedThemeId, activeExamItem]);

  const quizScore = useMemo(
    () =>
      activeExamData.questions.filter(
        (q) => quizAnswers[q.id] === q.correctAnswer
      ).length,
    [activeExamData, quizAnswers]
  );

  // =========================================================
  // UNIFIED VIDEO CATALOG ITEMS (8 ÇYD + 10 Maarif)
  // =========================================================
  const allVideoCards = useMemo(() => {
    const cydItems = CYD_ENGLISH_5_THEMES.map((t) => ({
      source: 'cyd' as const,
      id: t.id,
      kicker: `5. SINIF ÇYD · THEME ${t.themeNumber}`,
      coverTitle: t.title.replace(/^Theme \d+:\s*/, '').toUpperCase(),
      title: t.video.title,
      duration: t.video.duration,
      instructor: t.video.instructor,
      semester: t.semester,
      meta: `${t.video.smartBoardSlides.length} Akıllı Tahta Slaydı · ${t.cefrLevel}`,
      youtubeId: t.video.youtubeId,
      themeRef: t,
    }));

    const maarifItems = maarifUnits.map((u) => ({
      source: 'maarif' as const,
      id: u.id,
      kicker: `MAARİF MODEL · UNIT ${u.unitNumber}`,
      coverTitle: u.title.replace(/^Theme \d+:\s*/, '').toUpperCase(),
      title: u.video.title,
      duration: u.video.duration,
      instructor: u.video.instructor,
      semester: u.semester,
      meta: `${u.topics.length} Konu Özeti · ${u.semester}. Dönem`,
      youtubeId: u.video.youtubeId,
      maarifRef: u,
    }));

    return [...cydItems, ...maarifItems];
  }, [maarifUnits]);

  const filteredVideoCards = useMemo(() => {
    if (videoFilter === 'cyd')
      return allVideoCards.filter((v) => v.source === 'cyd');
    if (videoFilter === 'maarif')
      return allVideoCards.filter((v) => v.source === 'maarif');
    return allVideoCards;
  }, [allVideoCards, videoFilter]);

  const currentVideoDetail = useMemo(() => {
    if (!activeVideoItem) return null;
    return (
      allVideoCards.find(
        (v) =>
          v.source === activeVideoItem.source && v.id === activeVideoItem.id
      ) || null
    );
  }, [allVideoCards, activeVideoItem]);

  // Filtered Unit Lists
  const filteredCydThemes = useMemo(() => {
    if (cydSemesterFilter === 'all') return CYD_ENGLISH_5_THEMES;
    return CYD_ENGLISH_5_THEMES.filter(
      (t) => String(t.semester) === cydSemesterFilter
    );
  }, [cydSemesterFilter]);

  const filteredMaarifUnits = useMemo(() => {
    if (maarifSemesterFilter === 'all') return maarifUnits;
    return maarifUnits.filter(
      (u) => String(u.semester) === maarifSemesterFilter
    );
  }, [maarifUnits, maarifSemesterFilter]);

  // Reusable Compact Theme Switcher for sub-workspaces (Notebook, Slides Detail, etc.)
  const renderThemeDropdown = () => (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div>
        <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">
          Tema {activeTheme.themeNumber} · {activeTheme.semester}. Dönem ·{' '}
          {activeTheme.cefrLevel}
        </div>
        <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
          {activeTheme.title} — {activeTheme.turkishTitle}
        </div>
      </div>

      <select
        value={selectedThemeId}
        onChange={(e) => setSelectedThemeId(e.target.value)}
        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        aria-label="Tema Seç"
      >
        {CYD_ENGLISH_5_THEMES.map((t) => (
          <option key={t.id} value={t.id}>
            {t.title} ({t.semester}. Dönem)
          </option>
        ))}
      </select>
    </div>
  );

  const navBtnClass = (id: SidebarSection) =>
    `w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition whitespace-nowrap ${
      section === id
        ? 'bg-amber-50 text-amber-800 font-bold dark:bg-amber-950/50 dark:text-amber-300'
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70'
    }`;

  const filterBtnClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition whitespace-nowrap shrink-0 ${
      active
        ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-600 dark:bg-amber-950/60 dark:text-amber-300'
        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
    }`;

  const sectionHeaderLabel: Record<SidebarSection, string> = {
    home: 'Gündemdeki Dosyalar',
    search: 'Dosya, İçerik ve Oyun Ara',
    notebook: 'Defter Doldur',
    exams: 'Sınav Merkezi',
    docs: 'Evrak Merkezi',
    slides: 'Sunum Oluşturucu',
    cyd5: '5. Sınıf Çoklu Yabancı Dil',
    maarif5: '5. Sınıf (Maarif Model)',
    general: 'Genel Evraklar',
    stories: 'Story Books',
    videos: 'Video Ders Merkezi',
    'cyd-games': '5. Sınıf ÇYD Oyunlar',
    'maarif-games': '5. Sınıf Oyunlar (Maarif)',
    'story-quiz': 'Story Books Quiz',
    'sentence-dictation': 'Cümle Kurucu & Dikte Atölyesi',
    'german-a1': '2. Yabancı Dil: Almanca A1.1',
  };

  return (
    <div className="min-h-screen w-full bg-slate-50/80 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex font-sans">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* =========================================================
          LEFT SIDEBAR (ortaokulingilizce.com Layout)
         ========================================================= */}
      <aside
        className={`print:hidden fixed inset-y-0 left-0 z-50 w-64 shrink-0 border-r border-slate-200/80 bg-white flex flex-col justify-between transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full overflow-y-auto p-3.5 space-y-5">
          {/* Split Brand Logo Lockup */}
          <div className="flex items-center justify-between gap-2 px-1 pt-1">
            <button
              type="button"
              onClick={() => selectSection('home')}
              className="flex items-stretch border-2 border-slate-900 dark:border-slate-200 rounded-md overflow-hidden text-left shrink-0"
            >
              <span className="bg-amber-500 px-2 py-1 text-[11px] font-black tracking-tight text-slate-950">
                EDUWİKİ
              </span>
              <span className="bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-black tracking-tight text-slate-900 dark:text-white">
                İNGİLİZCE.5
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Menüyü Kapat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Primary Menu */}
          <nav className="space-y-1">
            <button
              type="button"
              onClick={() => selectSection('home')}
              className={navBtnClass('home')}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 shrink-0">
                <Home className="h-3.5 w-3.5" />
              </span>
              <span className="truncate">Anasayfa</span>
            </button>

            <button
              type="button"
              onClick={() => selectSection('search')}
              className={navBtnClass('search')}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-300 shrink-0">
                <Search className="h-3.5 w-3.5" />
              </span>
              <span className="truncate">Dosya, İçerik ve Oyun Ara</span>
            </button>

            <button
              type="button"
              onClick={() => selectSection('notebook')}
              className={navBtnClass('notebook')}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-950/60 dark:text-orange-300 shrink-0">
                <BookOpen className="h-3.5 w-3.5" />
              </span>
              <span className="truncate">Defter Doldur</span>
            </button>

            <button
              type="button"
              onClick={() => selectSection('exams')}
              className={navBtnClass('exams')}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300 shrink-0">
                <FileCheck className="h-3.5 w-3.5" />
              </span>
              <span className="truncate">Sınav Merkezi</span>
            </button>

            <button
              type="button"
              onClick={() => selectSection('docs')}
              className={navBtnClass('docs')}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300 shrink-0">
                <FolderOpen className="h-3.5 w-3.5" />
              </span>
              <span className="truncate">Evrak Merkezi</span>
            </button>

            <button
              type="button"
              onClick={() => selectSection('slides')}
              className={navBtnClass('slides')}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300 shrink-0">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <span className="flex-1 truncate">Sunum Oluşturucu</span>
              <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                Yeni
              </span>
            </button>
          </nav>

          {/* ORTAOKUL İNGİLİZCE */}
          <div className="space-y-1.5">
            <div className="px-3 text-[11px] font-semibold text-slate-400">
              Ortaokul İngilizce
            </div>
            <button
              type="button"
              onClick={() => selectSection('cyd5')}
              className={navBtnClass('cyd5')}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 font-mono text-xs font-bold tabular-nums text-slate-700 dark:bg-slate-800 dark:text-slate-200 shrink-0">
                5
              </span>
              <span className="truncate">5. Sınıf Çoklu Yab. Dil</span>
            </button>

            <button
              type="button"
              onClick={() => selectSection('maarif5')}
              className={navBtnClass('maarif5')}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 font-mono text-xs font-bold tabular-nums text-slate-700 dark:bg-slate-800 dark:text-slate-200 shrink-0">
                5
              </span>
              <span className="truncate">5. Sınıf (Maarif Model)</span>
            </button>

            <button
              type="button"
              onClick={() => selectSection('general')}
              className={navBtnClass('general')}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 shrink-0">
                <ClipboardList className="h-3.5 w-3.5" />
              </span>
              <span className="truncate">Genel Evraklar</span>
            </button>

            <button
              type="button"
              onClick={() => selectSection('stories')}
              className={navBtnClass('stories')}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 shrink-0">
                <BookOpenCheck className="h-3.5 w-3.5" />
              </span>
              <span className="truncate">Story Books</span>
            </button>
          </div>

          {/* MATERYALLER */}
          <div className="space-y-1.5">
            <div className="px-3 text-[11px] font-semibold text-slate-400">
              Materyaller
            </div>
            <button
              type="button"
              onClick={() => selectSection('videos')}
              className={navBtnClass('videos')}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300 shrink-0">
                <MonitorPlay className="h-3.5 w-3.5" />
              </span>
              <span className="truncate">Videolar</span>
            </button>
          </div>

          {/* ÜNİTE OYUNLARI */}
          <div className="space-y-1.5">
            <div className="px-3 text-[11px] font-semibold text-slate-400">
              Ünite Oyunları
            </div>
            <button
              type="button"
              onClick={() => selectSection('cyd-games')}
              className={navBtnClass('cyd-games')}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 font-mono text-xs font-bold tabular-nums text-slate-700 dark:bg-slate-800 dark:text-slate-200 shrink-0">
                5
              </span>
              <span className="truncate">5. Sınıf ÇYD Oyunlar</span>
            </button>

            <button
              type="button"
              onClick={() => selectSection('maarif-games')}
              className={navBtnClass('maarif-games')}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 font-mono text-xs font-bold tabular-nums text-slate-700 dark:bg-slate-800 dark:text-slate-200 shrink-0">
                5
              </span>
              <span className="truncate">5. Sınıf Oyunlar (Maarif)</span>
            </button>

            <button
              type="button"
              onClick={() => selectSection('story-quiz')}
              className={navBtnClass('story-quiz')}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 shrink-0">
                <Wand2 className="h-3.5 w-3.5" />
              </span>
              <span className="truncate">Story Books Quiz</span>
            </button>

            <button
              type="button"
              onClick={() => selectSection('sentence-dictation')}
              className={navBtnClass('sentence-dictation')}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300 shrink-0">
                <Headphones className="h-3.5 w-3.5" />
              </span>
              <span className="truncate">Cümle Kurucu & Dikte</span>
            </button>
          </div>

          {/* 2. YABANCI DİL */}
          <div className="space-y-1.5">
            <div className="px-3 text-[11px] font-semibold text-slate-400">
              2. Yabancı Dil
            </div>
            <button
              type="button"
              onClick={() => selectSection('german-a1')}
              className={navBtnClass('german-a1')}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300 shrink-0">
                <Globe className="h-3.5 w-3.5" />
              </span>
              <span className="flex-1 truncate">Almanca A1.1 (Deutsch)</span>
              <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                Yeni
              </span>
            </button>
          </div>

          {/* SAYFALAR */}
          <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={handleReturnHome}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition whitespace-nowrap"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 shrink-0">
                <ArrowLeft className="h-3.5 w-3.5" />
              </span>
              <span className="truncate">Ana Platforma Dön</span>
            </button>
          </div>
        </div>
      </aside>

      {/* =========================================================
          RIGHT WORKSPACE (Clean White Topbar + Card Catalogs)
         ========================================================= */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Minimal Top Bar */}
        <header className="print:hidden sticky top-0 z-30 h-16 border-b border-slate-200/80 bg-white/95 px-4 sm:px-8 flex items-center justify-between gap-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-300 shrink-0"
              aria-label="Menüyü Aç"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {sectionHeaderLabel[section]}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => selectSection('search')}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              title="Dosya, İçerik ve Oyun Ara"
              aria-label="İçerik Ara"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleDarkMode}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              title={darkMode ? 'Açık Tema' : 'Koyu Tema'}
              aria-label={darkMode ? 'Açık Tema' : 'Koyu Tema'}
            >
              {darkMode ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {user && (
              <div className="hidden sm:flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-500 text-[11px] font-black text-white">
                  {user.name?.[0]?.toUpperCase() || 'Ö'}
                </span>
                <span className="max-w-[100px] truncate">{user.name}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleReturnHome}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-3.5 py-2 text-xs font-bold text-white dark:bg-amber-600 dark:hover:bg-amber-700 transition whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Ana Platforma Dön</span>
              <span className="sm:hidden">Çıkış</span>
            </button>
          </div>
        </header>

        {/* Focused Workspace Content */}
        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* =====================================================
              1. ANASAYFA ("Gündemdeki Dosyalar" — Categorized Card Grid)
             ===================================================== */}
          {section === 'home' && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-950/50 dark:border-amber-900/50 dark:text-amber-400 shrink-0">
                  <BookOpen className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    Gündemdeki Dosyalar
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    En çok ilgi gören güncel 5. sınıf Çoklu Yabancı Dil ve Maarif ders materyalleri.
                  </p>
                </div>
              </div>

              {/* Category Filter Strip */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {(
                  [
                    { id: 'all', label: 'Tüm Dosyalar' },
                    { id: 'cyd5', label: '5. Sınıf Çoklu Yab. Dil' },
                    { id: 'maarif5', label: '5. Sınıf (Maarif Model)' },
                    { id: 'exams', label: 'Denemeler' },
                    { id: 'games', label: 'Oyunlar' },
                    { id: 'stories', label: 'Story Books' },
                    { id: 'videos', label: 'Videolar' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setHomeFilter(tab.id)}
                    className={filterBtnClass(homeFilter === tab.id)}
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Prominent Warm-Amber Resource Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {visibleFeaturedCards.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => openFeaturedCard(card)}
                    className="group rounded-2xl border border-slate-200 bg-white p-3.5 text-left hover:border-amber-400 transition dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-3 w-full">
                      {/* Crisp Graphic Cover Banner */}
                      <div className="rounded-xl bg-amber-500 p-5 text-slate-950 min-h-[154px] flex flex-col justify-between relative overflow-hidden">
                        <div className="text-[11px] font-extrabold tracking-wide text-amber-950">
                          {card.coverKicker}
                        </div>
                        <div className="space-y-1 pt-4">
                          <div className="text-xl font-black leading-tight tracking-tight text-white">
                            {card.coverBig}
                          </div>
                          <div className="text-xs font-bold text-amber-950">
                            {card.coverSub}
                          </div>
                        </div>
                      </div>

                      <div className="px-1 space-y-1">
                        <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
                          {card.categoryLabel}
                        </div>
                        <div className="text-sm font-black text-slate-900 dark:text-white group-hover:text-amber-600 transition line-clamp-2">
                          {card.title}
                        </div>
                      </div>
                    </div>

                    <div className="px-1 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums w-full">
                      <span>{card.meta}</span>
                      <ChevronRight className="h-4 w-4 text-amber-600 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* =====================================================
              2. DOSYA, İÇERİK VE OYUN ARA
             ===================================================== */}
          {section === 'search' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-black text-slate-900 dark:text-white">
                  Dosya, İçerik ve Oyun Ara
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  8 ÇYD teması, 10 Maarif ünitesi, 96+ İngilizce kelime ve sesli hikâyeler içinde ara.
                </p>
              </div>

              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tema, kelime veya konu yaz (ör. library, neighbourhood, be going to)..."
                  className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 py-3 text-sm outline-none focus:border-amber-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {searchResults.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={res.action}
                    className="rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-amber-400 dark:border-slate-800 dark:bg-slate-900 transition"
                  >
                    <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
                      {res.kind}
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                      {res.title}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                      {res.subtitle}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* =====================================================
              3. 5. SINIF ÇOKLU YABANCI DİL (UNIT CARDS -> DETAIL)
             ===================================================== */}
          {section === 'cyd5' && (
            <div className="space-y-6">
              {!cydDetailOpen ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-950/50 dark:border-amber-900/50 dark:text-amber-400 shrink-0">
                        <BookOpen className="h-6 w-6" />
                      </div>
                      <div>
                        <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                          5. Sınıf Çoklu Yabancı Dil (ÇYD) Üniteleri
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                          8 resmi MEB ÇYD teması — konu anlatımları, sesli kelime kartları, diyaloglar ve kazanımlar.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Semester Filter */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {(
                      [
                        { id: 'all', label: 'Tüm Temalar (8)' },
                        { id: '1', label: '1. Dönem (Theme 1–4)' },
                        { id: '2', label: '2. Dönem (Theme 5–8)' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCydSemesterFilter(tab.id)}
                        className={filterBtnClass(cydSemesterFilter === tab.id)}
                      >
                        <FolderOpen className="h-3.5 w-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Prominent Unit Card Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredCydThemes.map((t) => {
                      const shortName = t.title
                        .replace(/^Theme \d+:\s*/, '')
                        .toUpperCase();
                      return (
                        <div
                          key={t.id}
                          className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between space-y-3 hover:border-amber-400 transition"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedThemeId(t.id);
                              setCydSubView('grammar');
                              setCydDetailOpen(true);
                            }}
                            className="text-left space-y-3 w-full group"
                          >
                            <div className="rounded-xl bg-amber-500 p-5 text-slate-950 min-h-[146px] flex flex-col justify-between">
                              <div className="flex items-center justify-between text-xs font-extrabold text-amber-950 tabular-nums">
                                <span>THEME {t.themeNumber} · {t.semester}. DÖNEM</span>
                                <span>{t.cefrLevel}</span>
                              </div>
                              <div className="space-y-1 pt-3">
                                <div className="text-xl font-black leading-tight text-white">
                                  {shortName}
                                </div>
                                <div className="text-xs font-bold text-amber-950 line-clamp-1">
                                  {t.turkishTitle}
                                </div>
                              </div>
                            </div>

                            <div className="px-1 space-y-1">
                              <div className="text-sm font-black text-slate-900 dark:text-white group-hover:text-amber-600 transition">
                                {t.title}
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                                {t.overview}
                              </p>
                              <div className="pt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                {t.vocabulary.length} Kelime · {t.kazanimlar.length} Kazanım · {t.quiz.length} Soru
                              </div>
                            </div>
                          </button>

                          {/* Direct Quick-Launch Actions */}
                          <div className="px-1 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedThemeId(t.id);
                                setCydSubView('vocab');
                                setCydDetailOpen(true);
                              }}
                              className="font-bold text-amber-600 hover:text-amber-700 dark:text-amber-400 whitespace-nowrap"
                            >
                              Kelimeler
                            </button>
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedThemeId(t.id);
                                  setSection('videos');
                                  setActiveVideoItem({ source: 'cyd', id: t.id });
                                }}
                                className="font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 whitespace-nowrap"
                              >
                                Video
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedThemeId(t.id);
                                  setSection('cyd-games');
                                  setGameArenaOpen(true);
                                }}
                                className="font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 whitespace-nowrap"
                              >
                                Oyun
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                /* Focused ÇYD Theme Workspace */
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setCydDetailOpen(false)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 whitespace-nowrap"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Tüm ÇYD Ünite Kartlarına Dön</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSection('videos');
                          setActiveVideoItem({ source: 'cyd', id: activeTheme.id });
                        }}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-amber-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 whitespace-nowrap"
                      >
                        Ünite Videosunu İzle
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSection('cyd-games');
                          setGameArenaOpen(true);
                        }}
                        className="rounded-xl bg-amber-500 hover:bg-amber-600 px-3.5 py-2 text-xs font-bold text-white whitespace-nowrap"
                      >
                        Ünite Oyununu Oyna
                      </button>
                    </div>
                  </div>

                  {renderThemeDropdown()}

                  {/* 4-Option Focus Bar */}
                  <div className="inline-flex flex-wrap gap-1 rounded-xl bg-white border border-slate-200 p-1 dark:bg-slate-900 dark:border-slate-800">
                    {(
                      [
                        { id: 'grammar', label: 'Konu Anlatımı' },
                        { id: 'vocab', label: 'Kelimeler & Sesli Kartlar' },
                        { id: 'kazanim', label: 'Kazanımlar & Diyalog' },
                        { id: 'worksheet', label: 'Alıştırma & Okuma' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setCydSubView(t.id)}
                        className={`rounded-lg px-3.5 py-2 text-xs font-bold transition whitespace-nowrap ${
                          cydSubView === t.id
                            ? 'bg-amber-500 text-white'
                            : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {cydSubView === 'grammar' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      {activeTheme.grammarNotes.map((note, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-4"
                        >
                          <div>
                            <h2 className="text-base font-black text-slate-900 dark:text-white">
                              {note.title}
                            </h2>
                            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                              {note.ruleTurkish}
                            </p>
                          </div>
                          <div className="rounded-xl bg-amber-50/70 px-3.5 py-2.5 font-mono text-xs font-bold text-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                            {note.formula}
                          </div>
                          <div className="space-y-2">
                            {note.examples.map((ex, i) => (
                              <div
                                key={i}
                                className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60"
                              >
                                <div>
                                  <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                                    {ex.en}
                                  </div>
                                  <div className="text-xs text-slate-500 dark:text-slate-400">
                                    {ex.tr}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => speakEnglish(ex.en)}
                                  className="rounded-lg p-2 text-amber-600 hover:bg-amber-50 dark:text-amber-400"
                                  aria-label="Cümleyi Seslendir"
                                >
                                  <Volume2 className="h-4 w-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-400">
                            <strong>Dikkat:</strong> {note.watchOut}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {cydSubView === 'vocab' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                      <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-4">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                          <span>Sesli Kelime Kartı</span>
                          <span className="font-mono tabular-nums">
                            {(flashIdx % activeTheme.vocabulary.length) + 1} /{' '}
                            {activeTheme.vocabulary.length}
                          </span>
                        </div>
                        {activeFlashcard && (
                          <div
                            onClick={() => setFlashFlipped((f) => !f)}
                            className="cursor-pointer rounded-2xl bg-amber-50/60 hover:bg-amber-50 p-6 text-center dark:bg-slate-800/70 min-h-[190px] flex flex-col items-center justify-center space-y-2 transition"
                          >
                            {!flashFlipped ? (
                              <>
                                <span className="font-mono text-xs text-amber-700 dark:text-amber-400">
                                  {activeFlashcard.phonetic}
                                </span>
                                <div className="text-2xl font-black text-slate-900 dark:text-white">
                                  {activeFlashcard.word}
                                </div>
                                <span className="text-xs text-slate-400">
                                  Çeviri için karta tıkla
                                </span>
                              </>
                            ) : (
                              <>
                                <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                                  {activeFlashcard.turkish}
                                </div>
                                <div className="text-xs font-medium text-slate-700 dark:text-slate-200">
                                  {activeFlashcard.example}
                                </div>
                              </>
                            )}
                          </div>
                        )}
                        {activeFlashcard && (
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => speakEnglish(activeFlashcard.word)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-3.5 py-2 text-xs font-bold text-white"
                            >
                              <Volume2 className="h-4 w-4" />
                              <span>Dinle</span>
                            </button>
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setFlashFlipped(false);
                                  setFlashIdx((i) =>
                                    i === 0
                                      ? activeTheme.vocabulary.length - 1
                                      : i - 1
                                  );
                                }}
                                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold dark:border-slate-700"
                              >
                                Önceki
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setFlashFlipped(false);
                                  setFlashIdx(
                                    (i) =>
                                      (i + 1) % activeTheme.vocabulary.length
                                  );
                                }}
                                className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white dark:bg-slate-700"
                              >
                                Sonraki
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 overflow-x-auto max-h-[380px] overflow-y-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                              <th className="py-2 pr-3">Kelime</th>
                              <th className="py-2 px-3">Türkçe</th>
                              <th className="py-2 pl-3 text-right">Ses</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {activeTheme.vocabulary.map((v) => (
                              <tr key={v.word}>
                                <td className="py-2.5 pr-3">
                                  <div className="font-bold text-slate-900 dark:text-white">
                                    {v.word}
                                  </div>
                                  <div className="font-mono text-[11px] text-slate-400">
                                    {v.phonetic}
                                  </div>
                                </td>
                                <td className="py-2.5 px-3 font-semibold text-amber-700 dark:text-amber-300">
                                  {v.turkish}
                                </td>
                                <td className="py-2.5 pl-3 text-right">
                                  <button
                                    type="button"
                                    onClick={() => speakEnglish(v.word)}
                                    className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                                    aria-label={`${v.word} seslendir`}
                                  >
                                    <Volume2 className="h-4 w-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {cydSubView === 'kazanim' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                      <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3">
                        <h2 className="text-sm font-black text-slate-900 dark:text-white">
                          MEB ÇYD Kazanımları
                        </h2>
                        {activeTheme.kazanimlar.map((k) => (
                          <div
                            key={k.code}
                            className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60"
                          >
                            <div className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                              {k.code}
                            </div>
                            <div className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                              {k.text}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h2 className="text-sm font-black text-slate-900 dark:text-white">
                            Diyalog: {activeTheme.dialogue.title}
                          </h2>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setShowDialogueTr((v) => !v)}
                              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold dark:border-slate-700"
                            >
                              {showDialogueTr
                                ? 'Çeviriyi Gizle'
                                : 'Çeviriyi Göster'}
                            </button>
                            <button
                              type="button"
                              onClick={handlePlayAllDialogue}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-3 py-1.5 text-xs font-bold text-white"
                            >
                              {activeDialogueLine !== null ? (
                                <Square className="h-3.5 w-3.5 fill-white" />
                              ) : (
                                <Play className="h-3.5 w-3.5 fill-white" />
                              )}
                              <span>
                                {activeDialogueLine !== null
                                  ? 'Durdur'
                                  : 'Dinle'}
                              </span>
                            </button>
                          </div>
                        </div>

                        {activeTheme.dialogue.lines.map((line, i) => (
                          <div
                            key={i}
                            className={`flex items-start justify-between gap-2 rounded-xl p-3 ${
                              activeDialogueLine === i
                                ? 'bg-amber-50 dark:bg-amber-950/40'
                                : 'bg-slate-50 dark:bg-slate-800/50'
                            }`}
                          >
                            <div>
                              <div className="text-xs font-black text-amber-700 dark:text-amber-300">
                                {line.speaker}
                              </div>
                              <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                                {line.en}
                              </div>
                              {showDialogueTr && (
                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                  {line.tr}
                                </div>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => speakEnglish(line.en)}
                              className="rounded-lg p-1.5 hover:bg-white dark:hover:bg-slate-700"
                              aria-label="Satırı dinle"
                            >
                              <Volume2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {cydSubView === 'worksheet' && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-base font-black text-slate-900 dark:text-white">
                          Reading: {activeTheme.worksheet.readingTitle}
                        </h2>
                        <button
                          type="button"
                          onClick={() =>
                            speakEnglish(
                              activeTheme.worksheet.readingPassage,
                              0.9
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-3 py-1.5 text-xs font-bold text-white"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Parçayı Dinle</span>
                        </button>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl">
                        {activeTheme.worksheet.readingPassage}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSection('docs');
                          setDocDetailOpen(true);
                        }}
                        className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold hover:bg-slate-50 dark:border-slate-700"
                      >
                        Evrak Merkezinde A4 Çalışma Kâğıdını Aç →
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* =====================================================
              4. 5. SINIF (MAARİF MODEL — UNIT CARDS -> DETAIL)
             ===================================================== */}
          {section === 'maarif5' && maarifEnglishSubject && (
            <div className="space-y-6">
              {!maarifDetailOpen ? (
                <>
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-950/50 dark:border-amber-900/50 dark:text-amber-400 shrink-0">
                      <BookOpen className="h-6 w-6" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                        5. Sınıf İngilizce (Maarif Modeli — 10 Ünite)
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        Standart 5. sınıf müfredatındaki 10 ünitenin konu özetleri, sesli kartları ve testleri.
                      </p>
                    </div>
                  </div>

                  {/* Semester Filter */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {(
                      [
                        { id: 'all', label: 'Tüm Üniteler (10)' },
                        { id: '1', label: '1. Dönem (Unit 1–4)' },
                        { id: '2', label: '2. Dönem (Unit 5–10)' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setMaarifSemesterFilter(tab.id)}
                        className={filterBtnClass(
                          maarifSemesterFilter === tab.id
                        )}
                      >
                        <FolderOpen className="h-3.5 w-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* 10 Maarif Unit Card Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredMaarifUnits.map((u) => {
                      const originalIdx = maarifUnits.findIndex(
                        (item) => item.id === u.id
                      );
                      const shortTitle = u.title
                        .replace(/^Theme \d+:\s*/, '')
                        .toUpperCase();
                      return (
                        <div
                          key={u.id}
                          className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between space-y-3 hover:border-amber-400 transition"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedMaarifUnitIdx(
                                originalIdx >= 0 ? originalIdx : 0
                              );
                              setMaarifDetailOpen(true);
                            }}
                            className="text-left space-y-3 w-full group"
                          >
                            <div className="rounded-xl bg-amber-500 p-5 text-slate-950 min-h-[140px] flex flex-col justify-between">
                              <div className="text-xs font-extrabold text-amber-950 tabular-nums">
                                UNIT {u.unitNumber} · {u.semester}. DÖNEM
                              </div>
                              <div className="space-y-1 pt-3">
                                <div className="text-lg font-black leading-tight text-white">
                                  {shortTitle}
                                </div>
                                <div className="text-xs font-bold text-amber-950">
                                  5. Sınıf Maarif Modeli
                                </div>
                              </div>
                            </div>

                            <div className="px-1 space-y-1">
                              <div className="text-sm font-black text-slate-900 dark:text-white group-hover:text-amber-600 transition">
                                {u.title}
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                                {u.description}
                              </p>
                              <div className="pt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                {u.topics.length} Konu · {u.flashcards.length}{' '}
                                Kart · {u.quiz.questions.length} Soru
                              </div>
                            </div>
                          </button>

                          <div className="px-1 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedMaarifUnitIdx(
                                  originalIdx >= 0 ? originalIdx : 0
                                );
                                setSection('videos');
                                setActiveVideoItem({
                                  source: 'maarif',
                                  id: u.id,
                                });
                              }}
                              className="font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300"
                            >
                              Video Ders
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedMaarifUnitIdx(
                                  originalIdx >= 0 ? originalIdx : 0
                                );
                                setSection('maarif-games');
                                setGameArenaOpen(true);
                              }}
                              className="font-bold text-amber-600 hover:text-amber-700 dark:text-amber-400"
                            >
                              Ünite Oyunu →
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                activeMaarifUnit && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setMaarifDetailOpen(false)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Tüm Maarif Ünitelerine Dön</span>
                      </button>

                      <select
                        value={selectedMaarifUnitIdx}
                        onChange={(e) =>
                          setSelectedMaarifUnitIdx(Number(e.target.value))
                        }
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold dark:border-slate-800 dark:bg-slate-900"
                        aria-label="Maarif Ünite Seç"
                      >
                        {maarifUnits.map((u, idx) => (
                          <option key={u.id} value={idx}>
                            {u.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3">
                        <h2 className="text-base font-black text-slate-900 dark:text-white">
                          {activeMaarifUnit.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                          {activeMaarifUnit.description}
                        </p>
                        <div className="space-y-2 pt-2">
                          {activeMaarifUnit.topics.map((tp, i) => (
                            <div
                              key={i}
                              className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60"
                            >
                              <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
                                {tp.title}
                              </div>
                              <ul className="mt-1 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                                {tp.subtopics.map((st, sIdx) => (
                                  <li key={sIdx}>• {st}</li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-4">
                        <div className="flex items-center justify-between">
                          <h2 className="text-base font-black text-slate-900 dark:text-white">
                            Bilgi Kartları & Kazanımlar
                          </h2>
                          <button
                            type="button"
                            onClick={() => {
                              setSection('maarif-games');
                              setGameArenaOpen(true);
                            }}
                            className="rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-white"
                          >
                            Bu Ünitenin Oyununu Aç
                          </button>
                        </div>

                        {activeMaarifUnit.flashcards.map((fc, i) => (
                          <div
                            key={i}
                            className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60"
                          >
                            <div>
                              <div className="text-xs font-bold text-slate-900 dark:text-white">
                                {fc.term}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {fc.definition}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => speakEnglish(fc.term)}
                              className="rounded-lg p-1.5 hover:bg-white dark:hover:bg-slate-700"
                              aria-label="Seslendir"
                            >
                              <Volume2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}

                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                          <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Kazanımlar
                          </div>
                          {activeMaarifUnit.kazanimlar.map((k, kIdx) => (
                            <div
                              key={kIdx}
                              className="text-xs text-slate-500 dark:text-slate-400"
                            >
                              • {k}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          {/* =====================================================
              5. DEFTER DOLDUR ("Notebook Studio")
             ===================================================== */}
          {section === 'notebook' && (
            <div className="space-y-5">
              {renderThemeDropdown()}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-black text-slate-900 dark:text-white">
                      Deftere Yazılacak Ünite Özeti ({activeTheme.title})
                    </h2>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold dark:border-slate-700"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Yazdır</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {activeTheme.grammarNotes.map((g, i) => (
                      <div
                        key={i}
                        className="rounded-xl bg-amber-50/50 p-3.5 dark:bg-slate-800/60 space-y-1"
                      >
                        <div className="text-xs font-black text-amber-800 dark:text-amber-300">
                          {g.title}
                        </div>
                        <div className="font-mono text-xs text-slate-800 dark:text-slate-200">
                          {g.formula}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">
                          Örnek: {g.examples[0]?.en} ({g.examples[0]?.tr})
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2">
                    <div className="text-xs font-black text-slate-800 dark:text-slate-200 mb-2">
                      Temel Kelimeler (Word Bank)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {activeTheme.vocabulary.map((v) => (
                        <div
                          key={v.word}
                          className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/50"
                        >
                          <strong>{v.word}</strong> = {v.turkish}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3">
                  <h2 className="text-sm font-black text-slate-900 dark:text-white">
                    Dijital Öğrenci Defterim
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Kendi cümlelerini ve öğrendiğin yeni kelimeleri buraya not et (otomatik kaydedilir).
                  </p>
                  <textarea
                    rows={12}
                    value={personalNotes[activeTheme.id] || ''}
                    onChange={(e) =>
                      handleSavePersonalNote(activeTheme.id, e.target.value)
                    }
                    placeholder={`${activeTheme.title} defter notların...`}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs sm:text-sm outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* =====================================================
              6. SINAV MERKEZİ (EXAM CARDS -> QUIZ PLAYER)
             ===================================================== */}
          {section === 'exams' && (
            <div className="space-y-6">
              {!activeExamItem ? (
                <>
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-950/50 dark:border-amber-900/50 dark:text-amber-400 shrink-0">
                      <FileCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                        Sınav Merkezi & Bağlam Temelli Testler
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        İpucu destekli ünite testleri ve otomatik Akıllı Hata Defteri entegrasyonu.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {(
                      [
                        { id: 'all', label: 'Tüm Sınavlar (18)' },
                        { id: 'cyd', label: '5. Sınıf ÇYD (8)' },
                        { id: 'maarif', label: '5. Sınıf Maarif (10)' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setExamFilter(tab.id)}
                        className={filterBtnClass(examFilter === tab.id)}
                      >
                        <FolderOpen className="h-3.5 w-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {(examFilter === 'all' || examFilter === 'cyd') &&
                      CYD_ENGLISH_5_THEMES.map((t) => (
                        <button
                          key={`ex_cyd_${t.id}`}
                          type="button"
                          onClick={() =>
                            setActiveExamItem({ source: 'cyd', id: t.id })
                          }
                          className="group rounded-2xl border border-slate-200 bg-white p-3.5 text-left hover:border-amber-400 transition dark:border-slate-800 dark:bg-slate-900 space-y-3"
                        >
                          <div className="rounded-xl bg-amber-500 p-5 text-slate-950 min-h-[130px] flex flex-col justify-between">
                            <div className="text-xs font-extrabold text-amber-950 tabular-nums">
                              ÇYD DENEME · THEME {t.themeNumber}
                            </div>
                            <div className="text-lg font-black text-white">
                              {t.title.replace(/^Theme \d+:\s*/, '').toUpperCase()}
                            </div>
                          </div>
                          <div className="px-1 space-y-1">
                            <div className="text-sm font-black text-slate-900 dark:text-white group-hover:text-amber-600">
                              {t.title} Kazanım Testi
                            </div>
                            <div className="text-xs text-slate-500 tabular-nums">
                              {t.quiz.length} Bağlam Temelli Soru · {t.semester}. Dönem
                            </div>
                          </div>
                        </button>
                      ))}

                    {(examFilter === 'all' || examFilter === 'maarif') &&
                      maarifUnits.map((u) => (
                        <button
                          key={`ex_maarif_${u.id}`}
                          type="button"
                          onClick={() =>
                            setActiveExamItem({ source: 'maarif', id: u.id })
                          }
                          className="group rounded-2xl border border-slate-200 bg-white p-3.5 text-left hover:border-amber-400 transition dark:border-slate-800 dark:bg-slate-900 space-y-3"
                        >
                          <div className="rounded-xl bg-slate-900 p-5 text-white min-h-[130px] flex flex-col justify-between">
                            <div className="text-xs font-extrabold text-amber-400 tabular-nums">
                              MAARİF TESTİ · UNIT {u.unitNumber}
                            </div>
                            <div className="text-lg font-black text-white">
                              {u.title.replace(/^Theme \d+:\s*/, '').toUpperCase()}
                            </div>
                          </div>
                          <div className="px-1 space-y-1">
                            <div className="text-sm font-black text-slate-900 dark:text-white group-hover:text-amber-600">
                              {u.quiz.title}
                            </div>
                            <div className="text-xs text-slate-500 tabular-nums">
                              {u.quiz.questions.length} Soru · {u.semester}. Dönem
                            </div>
                          </div>
                        </button>
                      ))}
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setActiveExamItem(null)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Tüm Sınav Kartlarına Dön</span>
                  </button>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-base font-black text-slate-900 dark:text-white">
                          {activeExamData.title}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {activeExamData.subtitle} · Yanlış yaptığın soruları Hata Defterine ekle.
                        </p>
                      </div>
                      {quizSubmitted && (
                        <span className="font-mono text-sm font-black tabular-nums text-amber-600">
                          Skor: {quizScore} / {activeExamData.questions.length}
                        </span>
                      )}
                    </div>

                    <div className="space-y-4">
                      {activeExamData.questions.map((q, idx) => {
                        const chosen = quizAnswers[q.id];
                        const isCorrect = chosen === q.correctAnswer;
                        return (
                          <div
                            key={q.id}
                            className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50 space-y-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white whitespace-pre-line">
                                {idx + 1}. {q.question}
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedHints((p) => ({
                                    ...p,
                                    [q.id]: !p[q.id],
                                  }))
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-600 dark:bg-slate-900 dark:text-slate-300 shrink-0"
                              >
                                <HelpCircle className="h-3.5 w-3.5" />
                                <span>İpucu</span>
                              </button>
                            </div>

                            {revealedHints[q.id] && (
                              <div className="text-xs text-amber-700 dark:text-amber-300">
                                İpucu: {q.hint}
                              </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {q.options.map((opt, oIdx) => {
                                const selected = chosen === oIdx;
                                let cls =
                                  'border-slate-200 bg-white text-slate-800 hover:border-amber-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';
                                if (quizSubmitted) {
                                  if (oIdx === q.correctAnswer) {
                                    cls =
                                      'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300';
                                  } else if (selected) {
                                    cls =
                                      'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300';
                                  }
                                } else if (selected) {
                                  cls =
                                    'border-amber-500 bg-amber-500 text-white';
                                }
                                return (
                                  <button
                                    key={oIdx}
                                    type="button"
                                    disabled={quizSubmitted}
                                    onClick={() =>
                                      setQuizAnswers((p) => ({
                                        ...p,
                                        [q.id]: oIdx,
                                      }))
                                    }
                                    className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition ${cls}`}
                                  >
                                    {String.fromCharCode(65 + oIdx)}) {opt}
                                  </button>
                                );
                              })}
                            </div>

                            {quizSubmitted && (
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span
                                  className={`inline-flex items-center gap-1.5 font-semibold ${
                                    isCorrect
                                      ? 'text-emerald-600'
                                      : 'text-rose-600'
                                  }`}
                                >
                                  {isCorrect ? (
                                    <CheckCircle2 className="h-4 w-4" />
                                  ) : (
                                    <XCircle className="h-4 w-4" />
                                  )}
                                  <span>{q.explanation}</span>
                                </span>
                                {!isCorrect && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      addMistakeNote({
                                        source: 'quiz',
                                        subject: 'İngilizce',
                                        topic: activeExamData.title,
                                        question: q.question,
                                        options: q.options,
                                        correctAnswerIndex: q.correctAnswer,
                                        correctAnswerText:
                                          q.options[q.correctAnswer],
                                        explanation: q.explanation,
                                        studentAnswer:
                                          chosen !== undefined
                                            ? q.options[chosen]
                                            : 'Boş',
                                      });
                                      showToast(
                                        'Soru Akıllı Hata Defterim modülüne eklendi.',
                                        'success'
                                      );
                                    }}
                                    className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-bold text-white"
                                  >
                                    Hata Defterine Ekle
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex justify-end">
                      {quizSubmitted ? (
                        <button
                          type="button"
                          onClick={() => {
                            setQuizAnswers({});
                            setQuizSubmitted(false);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold dark:border-slate-700"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Tekrar Çöz</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setQuizSubmitted(true);
                            const pct = Math.round(
                              (quizScore / activeExamData.questions.length) *
                                100
                            );
                            addXP(
                              pct >= 60 ? 25 : 10,
                              activeExamData.title
                            );
                            showToast(
                              `Sınav tamamlandı: ${quizScore}/${activeExamData.questions.length} (+${
                                pct >= 60 ? 25 : 10
                              } XP)`,
                              'reward'
                            );
                          }}
                          disabled={
                            Object.keys(quizAnswers).length <
                            activeExamData.questions.length
                          }
                          className="rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 px-5 py-2.5 text-xs font-extrabold text-white"
                        >
                          Sınavı Bitir (+25 XP)
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =====================================================
              7. EVRAK MERKEZİ & GENEL EVRAKLAR
             ===================================================== */}
          {(section === 'docs' || section === 'general') && (
            <div className="space-y-6">
              {section === 'general' ? (
                <div className="space-y-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-950/50 dark:border-amber-900/50 dark:text-amber-400 shrink-0">
                      <ClipboardList className="h-6 w-6" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                        Genel Evraklar ve ÇYD Planlama Belgeleri
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        Yıllık tema çerçevesi, konuşma-dinleme rubriği ve defter tutma kılavuzu.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {CYD_GENERAL_DOCS.map((doc) => (
                      <div
                        key={doc.id}
                        className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3"
                      >
                        <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
                          {doc.category}
                        </div>
                        <h2 className="text-base font-black text-slate-900 dark:text-white">
                          {doc.title}
                        </h2>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {doc.description}
                        </p>
                        <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 pt-1">
                          {doc.bullets.map((b, i) => (
                            <li key={i}>• {b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ) : !docDetailOpen ? (
                <>
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-950/50 dark:border-amber-900/50 dark:text-amber-400 shrink-0">
                      <FolderOpen className="h-6 w-6" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                        Evrak Merkezi — A4 Çalışma Kâğıtları
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        Okuma parçalı, cevap anahtarlı ve yazdırmaya hazır 5. sınıf ÇYD çalışma yaprakları.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {(
                      [
                        { id: 'all', label: 'Tüm Kâğıtlar (8)' },
                        { id: '1', label: '1. Dönem (Theme 1–4)' },
                        { id: '2', label: '2. Dönem (Theme 5–8)' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setDocSemesterFilter(tab.id)}
                        className={filterBtnClass(docSemesterFilter === tab.id)}
                      >
                        <FolderOpen className="h-3.5 w-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {CYD_ENGLISH_5_THEMES.filter(
                      (t) =>
                        docSemesterFilter === 'all' ||
                        String(t.semester) === docSemesterFilter
                    ).map((t) => (
                      <button
                        key={`doc_${t.id}`}
                        type="button"
                        onClick={() => {
                          setSelectedThemeId(t.id);
                          setDocDetailOpen(true);
                        }}
                        className="group rounded-2xl border border-slate-200 bg-white p-3.5 text-left hover:border-amber-400 transition dark:border-slate-800 dark:bg-slate-900 space-y-3"
                      >
                        <div className="rounded-xl bg-amber-500 p-5 text-slate-950 min-h-[126px] flex flex-col justify-between">
                          <div className="text-xs font-extrabold text-amber-950 tabular-nums">
                            A4 WORKSHEET · THEME {t.themeNumber}
                          </div>
                          <div className="text-lg font-black text-white">
                            {t.worksheet.readingTitle.toUpperCase()}
                          </div>
                        </div>
                        <div className="px-1 space-y-1">
                          <div className="text-sm font-black text-slate-900 dark:text-white group-hover:text-amber-600">
                            {t.title} Çalışma Kâğıdı
                          </div>
                          <div className="text-xs text-slate-500 tabular-nums">
                            {t.worksheet.exercises.length} Bölüm · Cevap Anahtarlı · Yazdırılabilir
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setDocDetailOpen(false)}
                    className="print:hidden inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Tüm Çalışma Kâğıtlarına Dön</span>
                  </button>

                  <div className="rounded-2xl border border-slate-300 bg-white p-6 sm:p-8 text-slate-900 print:border-none print:p-2 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                      <div>
                        <div className="text-xs font-bold text-slate-500">
                          5. Sınıf Çoklu Yabancı Dil (ÇYD) Çalışma Kâğıdı
                        </div>
                        <h2 className="text-lg font-black">
                          {activeTheme.title} — Okuma ve Alıştırma Kâğıdı
                        </h2>
                      </div>
                      <div className="print:hidden flex gap-2">
                        <button
                          type="button"
                          onClick={() => setShowWorksheetAnswers((v) => !v)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold"
                        >
                          {showWorksheetAnswers ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {showWorksheetAnswers
                              ? 'Cevapları Gizle'
                              : 'Cevap Anahtarı'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>Yazdır</span>
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4 space-y-1">
                      <div className="text-xs font-black text-amber-700">
                        Reading: {activeTheme.worksheet.readingTitle}
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {activeTheme.worksheet.readingPassage}
                      </p>
                    </div>

                    {activeTheme.worksheet.exercises.map((ex, idx) => (
                      <div key={idx} className="space-y-2">
                        <h3 className="text-sm font-black">{ex.partTitle}</h3>
                        <p className="text-xs text-slate-500">
                          {ex.instruction}
                        </p>
                        {ex.items.map((it, i) => (
                          <div
                            key={i}
                            className="rounded-lg bg-slate-50 p-3 text-xs sm:text-sm"
                          >
                            <div>{it.prompt}</div>
                            {showWorksheetAnswers && (
                              <div className="mt-1 font-bold text-emerald-700">
                                Cevap: {it.answer}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =====================================================
              8. VİDEOLAR (CATEGORIZED VIDEO CARDS -> THEATER PLAYER)
             ===================================================== */}
          {section === 'videos' && (
            <div className="space-y-6">
              {!currentVideoDetail ? (
                <>
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-950/50 dark:border-amber-900/50 dark:text-amber-400 shrink-0">
                      <MonitorPlay className="h-6 w-6" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                        Video Ders & Akıllı Tahta Merkezi
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        Hem 5. Sınıf ÇYD hem de Maarif Modeli üniteleri için video dersler ve sesli tahta slaytları.
                      </p>
                    </div>
                  </div>

                  {/* Filter Bar */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {(
                      [
                        {
                          id: 'all',
                          label: `Tüm Videolar (${allVideoCards.length})`,
                        },
                        { id: 'cyd', label: '5. Sınıf ÇYD (8)' },
                        { id: 'maarif', label: '5. Sınıf Maarif (10)' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setVideoFilter(tab.id)}
                        className={filterBtnClass(videoFilter === tab.id)}
                      >
                        <MonitorPlay className="h-3.5 w-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Prominent Video Card Catalog */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredVideoCards.map((vid) => (
                      <button
                        key={`${vid.source}_${vid.id}`}
                        type="button"
                        onClick={() => {
                          setSlideIdx(0);
                          setActiveVideoItem({
                            source: vid.source,
                            id: vid.id,
                          });
                        }}
                        className="group rounded-2xl border border-slate-200 bg-white p-3.5 text-left hover:border-amber-400 transition dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between space-y-3"
                      >
                        <div className="space-y-3 w-full">
                          {/* Theater Cover Thumbnail (Zero Broken Images) */}
                          <div className="relative rounded-xl bg-slate-900 p-5 aspect-video flex flex-col justify-between overflow-hidden">
                            <div className="flex items-center justify-between text-[11px] font-bold text-amber-400">
                              <span>{vid.kicker}</span>
                              <span className="font-mono tabular-nums text-slate-300">
                                {vid.duration}
                              </span>
                            </div>

                            <div className="flex items-center justify-center my-1">
                              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500 text-slate-950 group-hover:scale-105 transition-transform">
                                <Play className="h-5 w-5 fill-slate-950 ml-0.5" />
                              </span>
                            </div>

                            <div className="text-sm font-black text-white truncate">
                              {vid.coverTitle}
                            </div>
                          </div>

                          <div className="px-1 space-y-1">
                            <div className="text-sm font-black text-slate-900 dark:text-white group-hover:text-amber-600 transition line-clamp-2">
                              {vid.title}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {vid.instructor} · {vid.meta}
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                /* Focused Video Player + Smartboard Slides */
                <div className="space-y-5">
                  <button
                    type="button"
                    onClick={() => setActiveVideoItem(null)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Tüm Video Kartlarına Dön</span>
                  </button>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
                    <div>
                      <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
                        {currentVideoDetail.kicker} · {currentVideoDetail.duration}
                      </div>
                      <h2 className="text-lg font-black text-slate-900 dark:text-white">
                        {currentVideoDetail.title}
                      </h2>
                    </div>

                    <div className="aspect-video w-full overflow-hidden rounded-2xl bg-slate-950">
                      <iframe
                        className="h-full w-full"
                        src={`https://www.youtube.com/embed/${currentVideoDetail.youtubeId}`}
                        title={currentVideoDetail.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>

                    {currentVideoDetail.source === 'cyd' &&
                      currentVideoDetail.themeRef && (
                        <div className="rounded-2xl bg-slate-900 p-6 text-white space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs text-amber-400 font-bold tabular-nums">
                              Akıllı Tahta Slayt {slideIdx + 1} /{' '}
                              {
                                currentVideoDetail.themeRef.video
                                  .smartBoardSlides.length
                              }
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                speakEnglish(
                                  currentVideoDetail.themeRef!.video
                                    .smartBoardSlides[slideIdx]?.spokenSample ||
                                    ''
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-3 py-1.5 text-xs font-bold text-white"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                              <span>Seslendir</span>
                            </button>
                          </div>

                          {currentVideoDetail.themeRef.video.smartBoardSlides[
                            slideIdx
                          ] && (
                            <div className="space-y-3">
                              <h3 className="text-lg font-black text-amber-300">
                                {
                                  currentVideoDetail.themeRef.video
                                    .smartBoardSlides[slideIdx].heading
                                }
                              </h3>
                              <ul className="space-y-2 text-sm text-slate-200">
                                {currentVideoDetail.themeRef.video.smartBoardSlides[
                                  slideIdx
                                ].bullets.map((b, idx) => (
                                  <li key={idx}>• {b}</li>
                                ))}
                              </ul>
                              <div className="rounded-xl bg-slate-800 p-3.5 text-xs text-indigo-200">
                                &ldquo;
                                {
                                  currentVideoDetail.themeRef.video
                                    .smartBoardSlides[slideIdx].spokenSample
                                }
                                &rdquo;
                              </div>
                            </div>
                          )}

                          <div className="flex justify-between pt-2">
                            <button
                              type="button"
                              onClick={() =>
                                setSlideIdx((i) =>
                                  i === 0
                                    ? currentVideoDetail.themeRef!.video
                                        .smartBoardSlides.length - 1
                                    : i - 1
                                )
                              }
                              className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold"
                            >
                              Önceki Slayt
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setSlideIdx(
                                  (i) =>
                                    (i + 1) %
                                    currentVideoDetail.themeRef!.video
                                      .smartBoardSlides.length
                                )
                              }
                              className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white"
                            >
                              Sonraki Slayt
                            </button>
                          </div>
                        </div>
                      )}

                    {currentVideoDetail.source === 'maarif' &&
                      currentVideoDetail.maarifRef && (
                        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-5 space-y-2">
                          <div className="text-xs font-black text-amber-700 dark:text-amber-300">
                            Video Özeti & Anahtar Kazanımlar
                          </div>
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                            {currentVideoDetail.maarifRef.video.summary}
                          </p>
                        </div>
                      )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =====================================================
              9. SUNUM OLUŞTURUCU (SLIDE DECK CARDS -> PRESENTER)
             ===================================================== */}
          {section === 'slides' && (
            <div className="space-y-6">
              {!slidesDetailOpen ? (
                <>
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-950/50 dark:border-amber-900/50 dark:text-amber-400 shrink-0">
                      <Sparkles className="h-6 w-6" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                        Sunum Oluşturucu — Akıllı Tahta Slaytları
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        Sınıf içi akıllı tahta kullanımı ve sesli örnek cümle anlatımı için hazır sunum paketleri.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {CYD_ENGLISH_5_THEMES.map((t) => (
                      <button
                        key={`sl_${t.id}`}
                        type="button"
                        onClick={() => {
                          setSelectedThemeId(t.id);
                          setSlideIdx(0);
                          setSlidesDetailOpen(true);
                        }}
                        className="group rounded-2xl border border-slate-200 bg-white p-3.5 text-left hover:border-amber-400 transition dark:border-slate-800 dark:bg-slate-900 space-y-3"
                      >
                        <div className="rounded-xl bg-slate-900 p-5 text-white min-h-[132px] flex flex-col justify-between">
                          <div className="text-xs font-bold text-amber-400 tabular-nums">
                            SUNUM · {t.video.smartBoardSlides.length} SLAYT
                          </div>
                          <div className="text-lg font-black">
                            {t.title.replace(/^Theme \d+:\s*/, '').toUpperCase()}
                          </div>
                        </div>
                        <div className="px-1 space-y-1">
                          <div className="text-sm font-black text-slate-900 dark:text-white group-hover:text-amber-600">
                            {t.title} Tahta Sunumu
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {t.turkishTitle}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setSlidesDetailOpen(false)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Tüm Sunum Kartlarına Dön</span>
                  </button>

                  {renderThemeDropdown()}

                  <div className="rounded-2xl bg-slate-900 p-6 sm:p-8 text-white space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-amber-400 font-bold tabular-nums">
                        Slayt {slideIdx + 1} /{' '}
                        {activeTheme.video.smartBoardSlides.length}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          speakEnglish(
                            activeTheme.video.smartBoardSlides[slideIdx]
                              ?.spokenSample || ''
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-3.5 py-2 text-xs font-bold text-white"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Seslendir</span>
                      </button>
                    </div>

                    {activeTheme.video.smartBoardSlides[slideIdx] && (
                      <div className="space-y-4">
                        <h3 className="text-xl font-black text-amber-300">
                          {activeTheme.video.smartBoardSlides[slideIdx].heading}
                        </h3>
                        <ul className="space-y-2.5 text-sm sm:text-base text-slate-200">
                          {activeTheme.video.smartBoardSlides[
                            slideIdx
                          ].bullets.map((b, idx) => (
                            <li key={idx}>• {b}</li>
                          ))}
                        </ul>
                        <div className="rounded-xl bg-slate-800 p-4 text-xs sm:text-sm text-indigo-200">
                          &ldquo;
                          {
                            activeTheme.video.smartBoardSlides[slideIdx]
                              .spokenSample
                          }
                          &rdquo;
                        </div>
                      </div>
                    )}

                    <div className="flex justify-between pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSlideIdx((i) =>
                            i === 0
                              ? activeTheme.video.smartBoardSlides.length - 1
                              : i - 1
                          )
                        }
                        className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold"
                      >
                        Önceki Slayt
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSlideIdx(
                            (i) =>
                              (i + 1) %
                              activeTheme.video.smartBoardSlides.length
                          )
                        }
                        className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white"
                      >
                        Sonraki Slayt
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =====================================================
              10. STORY BOOKS & STORY BOOKS QUIZ (BOOK SHELF -> READER)
             ===================================================== */}
          {(section === 'stories' || section === 'story-quiz') && (
            <div className="space-y-6">
              {!storyDetailOpen ? (
                <>
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-950/50 dark:border-amber-900/50 dark:text-amber-400 shrink-0">
                      <BookOpenCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                        {section === 'stories'
                          ? 'Story Books — Sesli İngilizce Kitaplık'
                          : 'Story Books Quiz — Okuduğunu Anlama Testleri'}
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        5. sınıf düzeyinde sesli İngilizce hikâyeler, sayfa sayfa Türkçe çeviriler ve anlama testleri.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {CYD_STORY_BOOKS.map((st, idx) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setSelectedStoryId(st.id);
                          setStoryDetailOpen(true);
                        }}
                        className="group rounded-2xl border border-slate-200 bg-white p-3.5 text-left hover:border-amber-400 transition dark:border-slate-800 dark:bg-slate-900 space-y-3"
                      >
                        <div className="rounded-xl bg-amber-500 p-5 text-slate-950 min-h-[160px] flex flex-col justify-between">
                          <div className="text-xs font-extrabold text-amber-950 tabular-nums">
                            BOOK {idx + 1} · {st.level}
                          </div>
                          <div className="space-y-1">
                            <div className="text-xl font-black leading-tight text-white">
                              {st.title}
                            </div>
                            <div className="text-xs font-bold text-amber-950">
                              {st.turkishTitle}
                            </div>
                          </div>
                        </div>
                        <div className="px-1 space-y-1">
                          <div className="text-sm font-black text-slate-900 dark:text-white group-hover:text-amber-600">
                            {section === 'stories'
                              ? 'Sesli Kitabı Oku'
                              : 'Hikâye Testini Çöz'}
                          </div>
                          <div className="text-xs text-slate-500 tabular-nums">
                            {st.pages.length} Sayfa · {st.quiz.length} Soru · {st.themeRef}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => setStoryDetailOpen(false)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Kitaplığa Dön</span>
                  </button>

                  {section === 'stories' ? (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-amber-600 tabular-nums">
                            {activeStory.level} · Sayfa {storyPageIdx + 1} /{' '}
                            {activeStory.pages.length}
                          </div>
                          <h2 className="text-lg font-black text-slate-900 dark:text-white">
                            {activeStory.title} — {activeStory.turkishTitle}
                          </h2>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setShowStoryTr((v) => !v)}
                            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold dark:border-slate-700"
                          >
                            {showStoryTr ? 'Çeviriyi Gizle' : 'Türkçe Çeviri'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              speakEnglish(
                                activeStory.pages[storyPageIdx]?.en || '',
                                0.9
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                            <span>Sayfayı Dinle</span>
                          </button>
                        </div>
                      </div>

                      {activeStory.pages[storyPageIdx] && (
                        <div className="rounded-2xl bg-amber-50/40 p-6 dark:bg-slate-800/60 space-y-3">
                          <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                            {activeStory.pages[storyPageIdx].en}
                          </p>
                          {showStoryTr && (
                            <p className="text-sm text-slate-600 dark:text-slate-300">
                              {activeStory.pages[storyPageIdx].tr}
                            </p>
                          )}
                          <div className="text-xs text-slate-500 pt-1">
                            Anahtar Kelimeler:{' '}
                            <span className="font-semibold text-amber-700 dark:text-amber-300">
                              {activeStory.pages[storyPageIdx].keyWords.join(
                                ', '
                              )}
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() =>
                            setStoryPageIdx((i) => Math.max(0, i - 1))
                          }
                          disabled={storyPageIdx === 0}
                          className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold disabled:opacity-40 dark:border-slate-700"
                        >
                          Önceki Sayfa
                        </button>
                        {storyPageIdx < activeStory.pages.length - 1 ? (
                          <button
                            type="button"
                            onClick={() => setStoryPageIdx((i) => i + 1)}
                            className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white"
                          >
                            Sonraki Sayfa
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              addXP(15, 'Story Book Okuma');
                              setSection('story-quiz');
                              setStoryDetailOpen(true);
                            }}
                            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
                          >
                            Hikâye Testini Çöz (+15 XP) →
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
                      <h2 className="text-base font-black text-slate-900 dark:text-white">
                        Story Quiz: {activeStory.title}
                      </h2>
                      {activeStory.quiz.map((sq, idx) => (
                        <div
                          key={sq.id}
                          className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50 space-y-2.5"
                        >
                          <div className="text-sm font-bold">
                            {idx + 1}. {sq.question}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {sq.options.map((opt, oIdx) => (
                              <button
                                key={oIdx}
                                type="button"
                                disabled={storyQuizDone}
                                onClick={() =>
                                  setStoryQuizAns((p) => ({
                                    ...p,
                                    [sq.id]: oIdx,
                                  }))
                                }
                                className={`rounded-xl border px-3 py-2 text-left text-xs font-bold ${
                                  storyQuizDone && oIdx === sq.correctAnswer
                                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                                    : storyQuizAns[sq.id] === oIdx
                                    ? 'border-amber-500 bg-amber-500 text-white'
                                    : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                          {storyQuizDone && (
                            <div className="text-xs text-slate-600 dark:text-slate-300">
                              {sq.explanation}
                            </div>
                          )}
                        </div>
                      ))}
                      {!storyQuizDone && (
                        <button
                          type="button"
                          onClick={() => {
                            setStoryQuizDone(true);
                            addXP(15, 'Story Book Quiz');
                          }}
                          className="rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-extrabold text-white"
                        >
                          Sonuçları Kontrol Et
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* =====================================================
              11. ÜNİTE OYUNLARI (PROMINENT GAME + DECK CARDS -> ARENA)
             ===================================================== */}
          {(section === 'cyd-games' || section === 'maarif-games') && (
            <div className="space-y-6">
              {!gameArenaOpen ? (
                <>
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-950/50 dark:border-amber-900/50 dark:text-amber-400 shrink-0">
                      <Gamepad2 className="h-6 w-6" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                        {section === 'cyd-games'
                          ? '5. Sınıf ÇYD İnteraktif Ünite Oyunları'
                          : '5. Sınıf Maarif Modeli Ünite Oyunları'}
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                        Önce oyun modunu seç, ardından oynamak istediğin ünite kartına tıkla.
                      </p>
                    </div>
                  </div>

                  {/* Step 1: 3 Prominent Game Mode Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {(
                      [
                        {
                          id: 'match',
                          title: 'Kelime Eşleştirme Arenası',
                          desc: 'İngilizce kelime ile Türkçe karşılığını hızlıca eşleştir.',
                          xp: '+20 XP',
                          Icon: Sparkles,
                        },
                        {
                          id: 'scramble',
                          title: 'Karışık Harf Avcısı',
                          desc: 'Harfleri karışmış kelimenin doğru yazımını bul ve telaffuzunu dinle.',
                          xp: '+10 XP / Seri',
                          Icon: Shuffle,
                        },
                        {
                          id: 'speed',
                          title: '45 Saniye Hız Yarışı',
                          desc: 'Zamana karşı yarışarak en yüksek kelime puanını topla.',
                          xp: '+25 XP',
                          Icon: Zap,
                        },
                      ] as const
                    ).map(({ id, title, desc, xp, Icon }) => {
                      const active = gameKind === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setGameKind(id)}
                          className={`rounded-2xl border p-4 text-left transition space-y-2 ${
                            active
                              ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/40'
                              : 'border-slate-200 bg-white hover:border-amber-300 dark:border-slate-800 dark:bg-slate-900'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                                active
                                  ? 'bg-amber-500 text-white'
                                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                              {xp}
                            </span>
                          </div>
                          <div className="text-sm font-black text-slate-900 dark:text-white">
                            {title}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Semester Tabs */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {(
                      [
                        { id: 'all', label: 'Tüm Ünite Oyunları' },
                        { id: '1', label: '1. Dönem Üniteleri' },
                        { id: '2', label: '2. Dönem Üniteleri' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setGameSemesterFilter(tab.id)}
                        className={filterBtnClass(
                          gameSemesterFilter === tab.id
                        )}
                      >
                        <Gamepad2 className="h-3.5 w-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Step 2: Unit Game Deck Cards */}
                  {section === 'cyd-games' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {CYD_ENGLISH_5_THEMES.filter(
                        (t) =>
                          gameSemesterFilter === 'all' ||
                          String(t.semester) === gameSemesterFilter
                      ).map((t) => (
                        <button
                          key={`gm_${t.id}`}
                          type="button"
                          onClick={() => {
                            setSelectedThemeId(t.id);
                            setGameArenaOpen(true);
                          }}
                          className="group rounded-2xl border border-slate-200 bg-white p-3.5 text-left hover:border-amber-400 transition dark:border-slate-800 dark:bg-slate-900 space-y-3"
                        >
                          <div className="rounded-xl bg-amber-500 p-4 text-slate-950 min-h-[112px] flex flex-col justify-between">
                            <div className="text-xs font-extrabold text-amber-950 tabular-nums">
                              THEME {t.themeNumber} · {t.semester}. DÖNEM
                            </div>
                            <div className="text-base font-black text-white">
                              {t.title.replace(/^Theme \d+:\s*/, '').toUpperCase()}
                            </div>
                          </div>
                          <div className="px-1 flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                              {t.vocabulary.length} Kelime
                            </span>
                            <span className="font-bold text-amber-600 group-hover:translate-x-0.5 transition-transform">
                              Oyunu Başlat →
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {maarifUnits
                        .filter(
                          (u) =>
                            gameSemesterFilter === 'all' ||
                            String(u.semester) === gameSemesterFilter
                        )
                        .map((u) => {
                          const originalIdx = maarifUnits.findIndex(
                            (m) => m.id === u.id
                          );
                          const deckCount =
                            MAARIF_UNIT_VOCAB[u.id]?.length || 8;
                          return (
                            <button
                              key={`mgm_${u.id}`}
                              type="button"
                              onClick={() => {
                                setSelectedMaarifUnitIdx(
                                  originalIdx >= 0 ? originalIdx : 0
                                );
                                setGameArenaOpen(true);
                              }}
                              className="group rounded-2xl border border-slate-200 bg-white p-3.5 text-left hover:border-amber-400 transition dark:border-slate-800 dark:bg-slate-900 space-y-3"
                            >
                              <div className="rounded-xl bg-amber-500 p-4 text-slate-950 min-h-[112px] flex flex-col justify-between">
                                <div className="text-xs font-extrabold text-amber-950 tabular-nums">
                                  MAARİF UNIT {u.unitNumber} · {u.semester}. DÖNEM
                                </div>
                                <div className="text-base font-black text-white">
                                  {u.title.replace(/^Theme \d+:\s*/, '').toUpperCase()}
                                </div>
                              </div>
                              <div className="px-1 flex items-center justify-between text-xs">
                                <span className="font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                                  {deckCount} Kelime
                                </span>
                                <span className="font-bold text-amber-600 group-hover:translate-x-0.5 transition-transform">
                                  Oyunu Başlat →
                                </span>
                              </div>
                            </button>
                          );
                        })}
                    </div>
                  )}
                </>
              ) : (
                /* Focused Active Game Arena */
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSpeedPlaying(false);
                        setGameArenaOpen(false);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Oyun Kartlarına Dön</span>
                    </button>

                    <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                      {activeGameDeck.title}
                    </div>
                  </div>

                  {/* Mode Switcher Bar */}
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        {
                          id: 'match',
                          label: '1. Kelime Eşleştirme',
                          Icon: Sparkles,
                        },
                        {
                          id: 'scramble',
                          label: '2. Karışık Harf Avcısı',
                          Icon: Shuffle,
                        },
                        {
                          id: 'speed',
                          label: '3. 45 Sn Hız Yarışı',
                          Icon: Zap,
                        },
                      ] as const
                    ).map(({ id, label, Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setGameKind(id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold transition whitespace-nowrap ${
                          gameKind === id
                            ? 'border-amber-500 bg-amber-500 text-white'
                            : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>

                  {gameKind === 'match' && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black tabular-nums">
                          Eşleştirme Arenası ({matchedWords.length}/
                          {matchPairs.length}) · Hamle: {matchMoves}
                        </span>
                        <button
                          type="button"
                          onClick={() => initMatchGame(activeGameDeck.words)}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold dark:border-slate-700"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Yenile</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          {matchPairs.map((item) => {
                            const done = matchedWords.includes(item.word);
                            const active = selectedEn === item.word;
                            return (
                              <button
                                key={item.word}
                                type="button"
                                disabled={done}
                                onClick={() => setSelectedEn(item.word)}
                                className={`w-full rounded-xl border px-4 py-3 text-left text-xs font-bold ${
                                  done
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                    : active
                                    ? 'border-amber-500 bg-amber-500 text-white'
                                    : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60'
                                }`}
                              >
                                {item.word}
                              </button>
                            );
                          })}
                        </div>
                        <div className="space-y-2">
                          {shuffledTr.map((item) => {
                            const done = matchedWords.includes(item.word);
                            return (
                              <button
                                key={item.word}
                                type="button"
                                disabled={done}
                                onClick={() => {
                                  if (!selectedEn || done) return;
                                  setMatchMoves((m) => m + 1);
                                  if (selectedEn === item.word) {
                                    playFeedbackTone('good', soundEnabled);
                                    speakEnglish(item.word);
                                    const next = [...matchedWords, item.word];
                                    setMatchedWords(next);
                                    setSelectedEn(null);
                                    if (next.length === matchPairs.length) {
                                      addXP(20, 'İngilizce Kelime Eşleştirme');
                                      showToast('Tebrikler! +20 XP', 'reward');
                                    }
                                  } else {
                                    playFeedbackTone('bad', soundEnabled);
                                    setSelectedEn(null);
                                  }
                                }}
                                className={`w-full rounded-xl border px-4 py-3 text-left text-xs font-bold ${
                                  done
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-800/40'
                                }`}
                              >
                                {item.turkish}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {gameKind === 'scramble' && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 max-w-lg mx-auto text-center space-y-4">
                      <div className="text-xs font-bold text-slate-500 tabular-nums">
                        Türkçesi:{' '}
                        <strong className="text-slate-900 dark:text-white">
                          {scrambleItem.turkish}
                        </strong>{' '}
                        · Seri: {scrambleStreak}
                      </div>
                      <div className="rounded-xl bg-amber-50 py-4 font-mono text-2xl font-black tracking-[0.25em] text-amber-700 dark:bg-slate-800 dark:text-amber-300 uppercase">
                        {scrambledWord}
                      </div>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (
                            scrambleInput.trim().toLowerCase() ===
                            scrambleItem.word.toLowerCase()
                          ) {
                            playFeedbackTone('good', soundEnabled);
                            speakEnglish(scrambleItem.word);
                            setScrambleStreak((s) => s + 1);
                            setScrambleStatus('ok');
                            addXP(10, 'Karışık Harf Oyunu');
                            setTimeout(
                              () => nextScrambleRound(activeGameDeck.words),
                              650
                            );
                          } else {
                            playFeedbackTone('bad', soundEnabled);
                            setScrambleStreak(0);
                            setScrambleStatus('err');
                          }
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={scrambleInput}
                          onChange={(e) => {
                            setScrambleInput(e.target.value);
                            setScrambleStatus(null);
                          }}
                          placeholder="Doğru yazımı gir..."
                          className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-bold dark:border-slate-700 dark:bg-slate-800"
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-white"
                        >
                          Kontrol
                        </button>
                      </form>
                      {scrambleStatus === 'ok' && (
                        <div className="text-xs font-bold text-emerald-600">
                          Doğru!
                        </div>
                      )}
                      {scrambleStatus === 'err' && (
                        <div className="text-xs font-bold text-rose-600">
                          Tekrar dene!
                        </div>
                      )}
                    </div>
                  )}

                  {gameKind === 'speed' && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 max-w-lg mx-auto text-center space-y-4">
                      {!speedPlaying ? (
                        <div className="space-y-3 py-4">
                          <h3 className="text-base font-black">
                            45 Saniye Hızlı Kelime Yarışı
                          </h3>
                          {speedScore > 0 && (
                            <div className="font-mono font-bold text-emerald-600 tabular-nums">
                              Son Skor: {speedScore}
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setSpeedScore(0);
                              setSpeedTime(45);
                              setSpeedPlaying(true);
                              nextSpeedQuestion(activeGameDeck.words);
                            }}
                            className="rounded-xl bg-amber-500 px-6 py-2.5 text-xs font-extrabold text-white"
                          >
                            Oyunu Başlat
                          </button>
                        </div>
                      ) : (
                        speedQuestion && (
                          <div className="space-y-4">
                            <div className="flex justify-between font-mono text-xs font-bold tabular-nums">
                              <span className="text-rose-600">
                                Süre: {speedTime}s
                              </span>
                              <span>Skor: {speedScore}</span>
                            </div>
                            <div className="rounded-xl bg-amber-50 py-5 text-2xl font-black text-amber-800 dark:bg-slate-800 dark:text-amber-300">
                              {speedQuestion.prompt}
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              {speedQuestion.options.map((opt) => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => {
                                    if (opt === speedQuestion.correct) {
                                      playFeedbackTone('good', soundEnabled);
                                      setSpeedScore((s) => s + 10);
                                    } else {
                                      playFeedbackTone('bad', soundEnabled);
                                    }
                                    nextSpeedQuestion(activeGameDeck.words);
                                  }}
                                  className="rounded-xl border border-slate-200 p-3 text-xs font-bold hover:border-amber-500 dark:border-slate-700"
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {section === 'sentence-dictation' && <EnglishSentenceDictationLab />}

          {section === 'german-a1' && <GermanA1CornerView />}
        </main>
      </div>
    </div>
  );
};
