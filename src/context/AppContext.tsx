import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { User, GradeLevel, AIModelType, StudyTask, DayOfWeek, AppSettings, Article, ExamResultRecord, MistakeNote } from '../types';
import { ALL_BADGES } from '../data/mockData';
import { CURATED_ARTICLES } from '../data/articlesData';
import { getRouteByLocation, getRouteByTab, parseFileSlugPath, parseDictionaryPath, parseBlogSlugPath } from '../config/routes';

const loadFirebaseService = () => import('../services/firebase');
const syncUserToFirestore = (u: User) =>
  loadFirebaseService().then((m) => m.syncUserToFirestore(u));
const syncExamResultToFirestore = (rec: ExamResultRecord) =>
  loadFirebaseService().then((m) => m.syncExamResultToFirestore(rec));
const syncMistakeNoteToFirestore = (note: MistakeNote, isUpdate: boolean) =>
  loadFirebaseService().then((m) => m.syncMistakeNoteToFirestore(note, isUpdate));
const deleteMistakeNoteFromFirestore = (id: string) =>
  loadFirebaseService().then((m) => m.deleteMistakeNoteFromFirestore(id));

interface ToastData {
  id: string;
  message: string;
  type: 'success' | 'info' | 'reward';
}

export interface HydratedAuthPayload {
  user: User;
  weeklyTasks: StudyTask[];
  settings: AppSettings;
  readArticleIds: string[];
  examResults: ExamResultRecord[];
  mistakeNotes?: MistakeNote[];
}

export interface GlobalSearchIntent {
  query?: string;
  subjectId?: string;
  unitId?: string;
  topicIndex?: number;
  openStudy?: boolean;
  studyTab?: 'video' | 'summary' | 'quiz' | 'flashcards' | 'ai';
  articleId?: string;
  fileQuery?: string;
  examPackId?: string;
  labTab?: 'fractions' | 'angles' | 'dynamometer' | 'solar3d' | 'circuit_friction' | 'geometry3d';
  videoId?: string;
  codingLang?: 'python' | 'javascript' | 'html';
  codingPresetIdx?: number;
  englishSection?: string;
  englishThemeId?: string;
  gameTab?: string;
  timestamp: number;
}

interface AppContextType {
  user: User | null;
  authToken: string | null;
  isAuthLoading: boolean;
  isAuthenticated: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  simplicityMode: boolean;
  toggleSimplicityMode: () => void;
  focusMode: boolean;
  enterFocusMode: () => void;
  exitFocusMode: () => void;
  toggleFocusMode: () => void;
  isFullscreen: boolean;
  toggleFullscreen: () => void;
  gradeLevel: GradeLevel;
  setGradeLevel: (grade: GradeLevel) => void;
  selectedModel: AIModelType;
  setSelectedModel: (model: AIModelType) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentPathname: string;
  navigateToPath: (path: string, tabOverride?: string) => void;
  globalSearchIntent: GlobalSearchIntent | null;
  triggerSearchNavigation: (tab: string, intent?: Omit<GlobalSearchIntent, 'timestamp'>) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  authModalMode: 'login' | 'register' | 'role_select' | 'forgot';
  setAuthModalMode: (mode: 'login' | 'register' | 'role_select' | 'forgot') => void;
  openAuthModal: (mode?: 'login' | 'register' | 'role_select' | 'forgot') => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  weeklyTasks: StudyTask[];
  addWeeklyTask: (task: Omit<StudyTask, 'id' | 'isCompleted'>) => void;
  updateWeeklyTask: (id: string, updates: Partial<StudyTask>) => void;
  deleteWeeklyTask: (id: string) => void;
  toggleTaskCompleted: (id: string) => void;
  reorderTaskDay: (taskId: string, targetDay: DayOfWeek) => void;
  setAllWeeklyTasks: (tasks: StudyTask[]) => void;
  hydrateAuthSession: (token: string, payload: HydratedAuthPayload, toastMessage?: string) => void;
  login: (userData: Partial<User>) => void;
  logout: () => void;
  updateUserProfile: (updates: Partial<User>) => void;
  addXP: (amount: number, reason?: string) => void;
  unlockBadge: (badgeId: string) => void;
  completeLesson: (lessonId: string) => void;
  recordQuizResult: (correctCount: number) => void;
  examResults: ExamResultRecord[];
  recordExamResult: (result: Omit<ExamResultRecord, 'id' | 'createdAt'>) => void;
  mistakeNotes: MistakeNote[];
  dueMistakeCount: number;
  addMistakeNote: (note: Omit<MistakeNote, 'id' | 'createdAt' | 'nextReviewAt' | 'reviewCount' | 'mastered'>) => void;
  reviewMistakeNote: (id: string, isCorrect: boolean) => void;
  deleteMistakeNote: (id: string) => void;
  toasts: ToastData[];
  showToast: (message: string, type?: 'success' | 'info' | 'reward') => void;
  // Articles state and actions
  articles: Article[];
  toggleLikeArticle: (id: string) => void;
  toggleBookmarkArticle: (id: string) => void;
  addArticle: (article: Article) => void;
  markArticleAsRead: (id: string) => void;
  readArticleIds: string[];
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const AUTH_TOKEN_KEY = 'eduwiki_auth_token';
const USER_STORAGE_KEY = 'eduwiki_user_session';
const THEME_STORAGE_KEY = 'eduwiki_theme_dark';
const TASKS_STORAGE_KEY = 'eduwiki_weekly_tasks';
const SETTINGS_STORAGE_KEY = 'eduwiki_settings';
const ARTICLES_STORAGE_KEY = 'eduwiki_articles_list';
const READ_ARTICLES_STORAGE_KEY = 'eduwiki_read_articles';
const EXAM_RESULTS_STORAGE_KEY = 'eduwiki_exam_results';
const MISTAKE_NOTES_STORAGE_KEY = 'eduwiki_mistake_notes';

const DEFAULT_SETTINGS: AppSettings = {
  speechRate: 1.0,
  speechPitch: 1.0,
  autoSpeak: true,
  continuousVoiceMode: false,
  soundEffects: true,
};

const INITIAL_TASKS: StudyTask[] = [
  { id: 'task_1', day: 'Pazartesi', timeSlot: '17:00 - 17:45', subject: 'Matematik', topic: '1. Tema: Geometrik Şekiller ve Açı Ölçme', durationMinutes: 45, isCompleted: true },
  { id: 'task_2', day: 'Pazartesi', timeSlot: '18:00 - 18:40', subject: 'Fen Bilimleri', topic: '1. Ünite: Gökyüzündeki Komşularımız (Güneş, Dünya, Ay)', durationMinutes: 40, isCompleted: false },
  { id: 'task_3', day: 'Salı', timeSlot: '16:30 - 17:15', subject: 'Türkçe & Edebiyat', topic: '1. Tema: Oyun Dünyası & Sözcükte Anlam', durationMinutes: 45, isCompleted: false },
  { id: 'task_4', day: 'Salı', timeSlot: '17:30 - 18:15', subject: 'Kodlama & Robotik', topic: 'Bilişim Etiği & Problem Çözme Algoritmaları', durationMinutes: 45, isCompleted: true },
  { id: 'task_5', day: 'Çarşamba', timeSlot: '17:00 - 18:00', subject: 'Matematik', topic: '2. Tema: Sayılar ve Nicelikler - 1. Dönem Yazılı Provası', durationMinutes: 60, isCompleted: false },
  { id: 'task_6', day: 'Perşembe', timeSlot: '17:15 - 18:00', subject: 'İngilizce', topic: 'Theme 1: School Life & Classroom Rules', durationMinutes: 45, isCompleted: false },
  { id: 'task_7', day: 'Cuma', timeSlot: '16:00 - 17:00', subject: 'Sosyal Bilgiler & Tarih', topic: '1. Öğrenme Alanı: Birlikte Yaşamak & Evimiz Dünya', durationMinutes: 60, isCompleted: false },
  { id: 'task_8', day: 'Cumartesi', timeSlot: '11:00 - 12:30', subject: 'Fen Bilimleri', topic: '2. Ünite: Kuvveti Tanıyalım & Dinamometre Deneyi', durationMinutes: 90, isCompleted: false },
  { id: 'task_9', day: 'Pazar', timeSlot: '14:00 - 15:00', subject: 'Matematik', topic: '1. Dönem 2. Yazılı Açık Uçlu Soru Çözümü', durationMinutes: 60, isCompleted: false },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved !== null) return saved === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Simplicity (Minimal) Mode state
  const [simplicityMode, setSimplicityMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('eduwiki_simplicity_mode') === 'true';
    } catch {
      return false;
    }
  });

  const toggleSimplicityMode = () => {
    setSimplicityMode(prev => {
      const next = !prev;
      localStorage.setItem('eduwiki_simplicity_mode', String(next));
      return next;
    });
  };

  // Dedicated Full-Screen Focus Mode state (Hides all distractions)
  const [focusMode, setFocusMode] = useState<boolean>(false);

  const enterFocusMode = () => {
    setFocusMode(true);
    // Request browser full screen if available
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {}
  };

  const exitFocusMode = () => {
    setFocusMode(false);
    try {
      if (document.exitFullscreen && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    } catch {}
  };

  const toggleFocusMode = () => {
    if (focusMode) {
      exitFocusMode();
    } else {
      enterFocusMode();
    }
  };

  // Browser Fullscreen Mode state & toggle
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => {
    return !!(typeof document !== 'undefined' && document.fullscreenElement);
  });

  const toggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().then(() => {
          setIsFullscreen(true);
          showToast('Tam ekran moduna geçildi! 🖥️', 'info');
        }).catch(() => {
          showToast('Tarayıcınız tam ekran izni vermedi.', 'info');
        });
      } else {
        document.exitFullscreen().then(() => {
          setIsFullscreen(false);
          showToast('Tam ekrandan çıkıldı.', 'info');
        }).catch(() => {});
      }
    } catch {
      setIsFullscreen(prev => !prev);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Keyboard shortcut: ESC exits focus mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && focusMode) {
        exitFocusMode();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusMode]);

  // Auth Token & User state
  const [authToken, setAuthToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(AUTH_TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(() => {
    try {
      return !!localStorage.getItem(AUTH_TOKEN_KEY);
    } catch {
      return false;
    }
  });

  const [user, setUser] = useState<User | null>(() => {
    try {
      const token = localStorage.getItem(AUTH_TOKEN_KEY);
      if (!token) return null;
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [examResults, setExamResults] = useState<ExamResultRecord[]>(() => {
    try {
      const saved = localStorage.getItem(EXAM_RESULTS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [mistakeNotes, setMistakeNotes] = useState<MistakeNote[]>(() => {
    try {
      const saved = localStorage.getItem(MISTAKE_NOTES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [gradeLevel, setGradeLevelState] = useState<GradeLevel>(() => {
    return user?.gradeLevel || 'ortaokul';
  });

  const [selectedModel, setSelectedModel] = useState<AIModelType>('gemini-3.5-flash');
  const [activeTab, setActiveTabState] = useState<string>(() => {
    try {
      const route = getRouteByLocation(
        window.location.pathname,
        window.location.hostname,
        window.location.search
      );
      return route.tab;
    } catch {
      return 'dashboard';
    }
  });

  const [currentPathname, setCurrentPathname] = useState<string>(() => {
    try {
      return window.location.pathname || '/';
    } catch {
      return '/';
    }
  });

  const [globalSearchIntent, setGlobalSearchIntent] = useState<GlobalSearchIntent | null>(null);

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    try {
      const host = window.location.hostname.toLowerCase();
      if (tab === 'english-portal' && host.startsWith('ingilizce.')) {
        return;
      }
      const targetRoute = getRouteByTab(tab);
      const targetPath = targetRoute.path;
      setCurrentPathname(targetPath);
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ tab, path: targetPath }, '', targetPath);
      }
    } catch {}
  };

  const navigateToPath = (path: string, tabOverride?: string) => {
    const cleanTarget = path.startsWith('/') ? path : `/${path}`;
    const route = tabOverride
      ? getRouteByTab(tabOverride)
      : getRouteByLocation(cleanTarget, window.location.hostname, '');
    setActiveTabState(route.tab);
    setCurrentPathname(cleanTarget.split('?')[0] || '/');
    try {
      if (window.location.pathname + window.location.search !== cleanTarget) {
        window.history.pushState({ tab: route.tab, path: cleanTarget }, '', cleanTarget);
      }
    } catch {}
  };

  const triggerSearchNavigation = (tab: string, intent?: Omit<GlobalSearchIntent, 'timestamp'>) => {
    setGlobalSearchIntent(intent ? { ...intent, timestamp: Date.now() } : null);
    setActiveTab(tab);
  };

  // Sync on browser popstate (back/forward)
  useEffect(() => {
    const handlePopState = () => {
      try {
        const nextPath = window.location.pathname || '/';
        const route = getRouteByLocation(
          nextPath,
          window.location.hostname,
          window.location.search
        );
        setCurrentPathname(nextPath);
        setActiveTabState(route.tab);
      } catch {}
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Dynamically update document <title>, OpenGraph, Twitter, canonical, and JSON-LD per route
  useEffect(() => {
    try {
      // Let dedicated File Detail Slug & Blog Article Slug views control their own document title & canonical URL
      if (activeTab === 'files' && parseFileSlugPath(currentPathname)) {
        return;
      }
      if (activeTab === 'blog' && parseBlogSlugPath(currentPathname)) {
        return;
      }

      const meta = getRouteByTab(activeTab);
      const origin = window.location.origin;
      const dictQuery = activeTab === 'dictionary' ? parseDictionaryPath(currentPathname) : null;
      const canonicalPath =
        activeTab === 'dashboard' && window.location.pathname === '/'
          ? '/'
          : dictQuery
          ? currentPathname
          : meta.path;
      const canonicalUrl = `${origin}${canonicalPath}`;
      const pageTitle = dictQuery
        ? `"${dictQuery}" TDK Sözlük Anlamı, Deyim ve Atasözleri | EduWiki Sözlük`
        : meta.title;

      document.title = pageTitle;

      const setMetaTag = (attr: 'name' | 'property', key: string, content: string) => {
        let el = document.querySelector(`meta[${attr}="${key}"]`);
        if (!el) {
          el = document.createElement('meta');
          el.setAttribute(attr, key);
          document.head.appendChild(el);
        }
        el.setAttribute('content', content);
      };

      setMetaTag('name', 'description', meta.description);
      setMetaTag('name', 'robots', meta.indexable ? 'index, follow' : 'noindex, nofollow');
      setMetaTag('property', 'og:site_name', meta.siteName);
      setMetaTag('property', 'og:title', pageTitle);
      setMetaTag('property', 'og:description', meta.description);
      setMetaTag('property', 'og:url', canonicalUrl);
      setMetaTag('name', 'twitter:title', pageTitle);
      setMetaTag('name', 'twitter:description', meta.description);

      let canonicalEl = document.querySelector('link[rel="canonical"]');
      if (!canonicalEl) {
        canonicalEl = document.createElement('link');
        canonicalEl.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalEl);
      }
      canonicalEl.setAttribute('href', canonicalUrl);

      const ldEl = document.getElementById('eduwiki-jsonld');
      if (ldEl) {
        ldEl.textContent = JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'EducationalApplication',
          name: meta.siteName,
          headline: pageTitle,
          url: canonicalUrl,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'All',
          inLanguage: activeTab === 'english-portal' ? ['tr', 'en', 'de'] : 'tr',
          description: meta.description,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'TRY',
          },
        });
      }
    } catch {}
  }, [activeTab, currentPathname]);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'role_select' | 'forgot'>('role_select');
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const openAuthModal = (mode: 'login' | 'register' | 'role_select' | 'forgot' = 'role_select') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  // Settings state
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Articles State & Persistence
  const [articles, setArticles] = useState<Article[]>(() => {
    try {
      const saved = localStorage.getItem(ARTICLES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return CURATED_ARTICLES;
    } catch {
      return CURATED_ARTICLES;
    }
  });

  const [readArticleIds, setReadArticleIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(READ_ARTICLES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sync articles & read items to local storage
  useEffect(() => {
    try {
      localStorage.setItem(ARTICLES_STORAGE_KEY, JSON.stringify(articles));
    } catch (e) {
      console.warn('Articles storage error:', e);
    }
  }, [articles]);

  useEffect(() => {
    try {
      localStorage.setItem(READ_ARTICLES_STORAGE_KEY, JSON.stringify(readArticleIds));
    } catch (e) {
      console.warn('Read articles storage error:', e);
    }
  }, [readArticleIds]);

  const toggleLikeArticle = (id: string) => {
    setArticles(prev =>
      prev.map(art => {
        if (art.id === id) {
          const isLiked = !art.isLiked;
          const likesCount = isLiked ? art.likesCount + 1 : Math.max(0, art.likesCount - 1);
          if (isLiked) {
            showToast('Makale beğenildi! ❤️', 'info');
            addXP(10, 'Makale etkileşimi');
          }
          return { ...art, isLiked, likesCount };
        }
        return art;
      })
    );
  };

  const toggleBookmarkArticle = (id: string) => {
    setArticles(prev =>
      prev.map(art => {
        if (art.id === id) {
          const isBookmarked = !art.isBookmarked;
          showToast(isBookmarked ? 'Makale yer imlerine eklendi! 🔖' : 'Yer imlerinden kaldırıldı.', 'info');
          if (isBookmarked) {
            addXP(10, 'Yer imlerine kaydetme');
          }
          return { ...art, isBookmarked };
        }
        return art;
      })
    );
  };

  const addArticle = (newArticle: Article) => {
    setArticles(prev => [newArticle, ...prev]);
    showToast(`"${newArticle.title}" kütüphaneye eklendi! ✨`, 'reward');
    addXP(35, 'Yeni yapay zeka makalesi üretme');
  };

  const markArticleAsRead = (id: string) => {
    if (readArticleIds.includes(id)) return;
    setReadArticleIds(prev => [...prev, id]);
    addXP(25, 'Eğitim makalesi tamamlama');
    showToast('Tebrikler! Makaleyi okudun (+25 XP)', 'reward');
  };

  // Weekly study tasks state
  const [weeklyTasks, setWeeklyTasks] = useState<StudyTask[]>(() => {
    try {
      const saved = localStorage.getItem(TASKS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_TASKS;
    } catch {
      return INITIAL_TASKS;
    }
  });

  // Apply dark mode class to HTML
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem(THEME_STORAGE_KEY, String(darkMode));
  }, [darkMode]);

  // Sync user state to local storage
  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, [user]);

  // Sync tasks to local storage
  useEffect(() => {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(weeklyTasks));
  }, [weeklyTasks]);

  // Sync settings & examResults to local storage
  useEffect(() => {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(EXAM_RESULTS_STORAGE_KEY, JSON.stringify(examResults));
    } catch (e) {
      console.warn('Exam results storage error:', e);
    }
  }, [examResults]);

  useEffect(() => {
    try {
      localStorage.setItem(MISTAKE_NOTES_STORAGE_KEY, JSON.stringify(mistakeNotes));
    } catch (e) {
      console.warn('Mistake notes storage error:', e);
    }
  }, [mistakeNotes]);

  // Boot: Check Firebase connection & hydrate persistent DB session from /api/auth/me
  const skipNextSyncRef = useRef<boolean>(false);

  useEffect(() => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) {
      setIsAuthLoading(false);
      return;
    }

    loadFirebaseService().then((m) => m.testConnection()).catch(() => {});

    let cancelled = false;
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    })
      .then(async (res) => {
        if (res.status === 401 || res.status === 403) {
          throw new Error('SESSION_INVALID');
        }
        if (!res.ok) {
          throw new Error('TRANSIENT_ERROR');
        }
        const raw = await res.text();
        if (!raw || raw.trim().startsWith('<')) {
          throw new Error('TRANSIENT_ERROR');
        }
        return JSON.parse(raw);
      })
      .then((payload: HydratedAuthPayload) => {
        if (cancelled) return;
        skipNextSyncRef.current = true;
        setUser(payload.user);
        setGradeLevelState(payload.user.gradeLevel || 'ortaokul');
        if (Array.isArray(payload.weeklyTasks) && payload.weeklyTasks.length > 0) {
          setWeeklyTasks(payload.weeklyTasks);
        }
        if (payload.settings) {
          setSettings((prev) => ({ ...prev, ...payload.settings }));
        }
        if (Array.isArray(payload.readArticleIds)) {
          setReadArticleIds(payload.readArticleIds);
        }
        if (Array.isArray(payload.examResults)) {
          setExamResults(payload.examResults);
        }
        if (Array.isArray(payload.mistakeNotes)) {
          setMistakeNotes(payload.mistakeNotes);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err?.message === 'SESSION_INVALID') {
          localStorage.removeItem(AUTH_TOKEN_KEY);
          localStorage.removeItem(USER_STORAGE_KEY);
          setAuthToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setIsAuthLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Debounced auto-sync progress, tasks, settings & exam results to Server SQLite + Firestore
  useEffect(() => {
    if (!authToken || !user || isAuthLoading) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      fetch('/api/user/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          user,
          weeklyTasks,
          settings,
          readArticleIds,
          examResults,
          mistakeNotes,
        }),
      }).catch((err) => console.warn('Auto-sync warning:', err));

      syncUserToFirestore(user).catch(() => {});
    }, 450);

    return () => clearTimeout(timer);
  }, [authToken, user, weeklyTasks, settings, readArticleIds, examResults, mistakeNotes, isAuthLoading]);

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev);
  };

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    showToast('Ayarlar başarıyla kaydedildi.', 'success');
  };

  const showToast = (message: string, type: 'success' | 'info' | 'reward' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const setGradeLevel = (newGrade: GradeLevel) => {
    setGradeLevelState(newGrade);
    if (user) {
      setUser(prev => prev ? { ...prev, gradeLevel: newGrade } : null);
    }
    const gradeLabels: Record<GradeLevel, string> = {
      ilkokul: 'İlkokul (1-4. Sınıf)',
      ortaokul: 'Ortaokul (5-8. Sınıf)',
      lise: 'Lise (9-12. Sınıf)',
    };
    showToast(`Ders seviyesi "${gradeLabels[newGrade]}" olarak güncellendi.`, 'info');
  };

  const addWeeklyTask = (task: Omit<StudyTask, 'id' | 'isCompleted'>) => {
    const newTask: StudyTask = {
      ...task,
      id: 'task_' + Date.now(),
      isCompleted: false,
    };
    setWeeklyTasks(prev => [...prev, newTask]);
    showToast(`"${task.topic}" haftalık plana eklendi!`, 'success');
    addXP(15, 'Yeni çalışma hedefi ekleme');
  };

  const updateWeeklyTask = (id: string, updates: Partial<StudyTask>) => {
    setWeeklyTasks(prev => prev.map(t => (t.id === id ? { ...t, ...updates } : t)));
  };

  const deleteWeeklyTask = (id: string) => {
    setWeeklyTasks(prev => prev.filter(t => t.id !== id));
    showToast('Ders görevi kaldırıldı.', 'info');
  };

  const toggleTaskCompleted = (id: string) => {
    setWeeklyTasks(prev =>
      prev.map(t => {
        if (t.id === id) {
          const newState = !t.isCompleted;
          if (newState) {
            addXP(30, `"${t.topic}" dersini tamamlama`);
          }
          return { ...t, isCompleted: newState };
        }
        return t;
      })
    );
  };

  const reorderTaskDay = (taskId: string, targetDay: DayOfWeek) => {
    setWeeklyTasks(prev =>
      prev.map(t => (t.id === taskId ? { ...t, day: targetDay } : t))
    );
    showToast(`Görev ${targetDay} gününe taşındı.`, 'info');
  };

  const setAllWeeklyTasks = (tasks: StudyTask[]) => {
    setWeeklyTasks(tasks);
    showToast('Haftalık ders programı başarıyla güncellendi!', 'success');
  };

  const hydrateAuthSession = (
    token: string,
    payload: HydratedAuthPayload,
    toastMessage?: string
  ) => {
    skipNextSyncRef.current = true;
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    setAuthToken(token);
    setUser(payload.user);
    setGradeLevelState(payload.user.gradeLevel || 'ortaokul');
    if (Array.isArray(payload.weeklyTasks) && payload.weeklyTasks.length > 0) {
      setWeeklyTasks(payload.weeklyTasks);
    } else {
      setWeeklyTasks(INITIAL_TASKS);
    }
    if (payload.settings) {
      setSettings((prev) => ({ ...prev, ...payload.settings }));
    }
    if (Array.isArray(payload.readArticleIds)) {
      setReadArticleIds(payload.readArticleIds);
    }
    if (Array.isArray(payload.examResults)) {
      setExamResults(payload.examResults);
    } else {
      setExamResults([]);
    }
    if (Array.isArray(payload.mistakeNotes)) {
      setMistakeNotes(payload.mistakeNotes);
    } else {
      setMistakeNotes([]);
    }
    setAuthModalOpen(false);
    showToast(toastMessage || `Hoş geldin, ${payload.user.name}!`, 'success');
    syncUserToFirestore(payload.user).catch(() => {});
  };

  const login = (userData: Partial<User>) => {
    const gl = userData.gradeLevel || gradeLevel;
    const defaultSchool = gl === 'ilkokul' ? 'Cumhuriyet İlkokulu' : gl === 'ortaokul' ? 'Cumhuriyet Ortaokulu' : 'Atatürk Anadolu Lisesi';
    const defaultExam = gl === 'ilkokul' ? 'Temel Kazanımlar' : gl === 'ortaokul' ? '5. Sınıf Maarif Modeli & Yazılı Başarısı' : 'YKS (TYT & AYT)';

    const fullUser: User = {
      id: userData.id || 'usr_' + Date.now(),
      name: userData.name || 'Öğrenci',
      email: userData.email || 'ogrenci@eduwiki.org',
      avatar: userData.avatar || '🎓',
      gradeLevel: gl,
      role: userData.role || 'ogrenci',
      schoolLevel: userData.schoolLevel || gl,
      classGrade: userData.classGrade || (gl === 'ilkokul' ? '4. Sınıf' : gl === 'ortaokul' ? '5. Sınıf (Maarif Modeli)' : '9. Sınıf'),
      schoolName: userData.schoolName || defaultSchool,
      targetExam: userData.targetExam || defaultExam,
      dailyGoalMinutes: userData.dailyGoalMinutes || 60,
      xp: userData.xp || 150,
      level: Math.floor((userData.xp || 150) / 200) + 1,
      streakDays: userData.streakDays || 3,
      badges: userData.badges || ['first_step'],
      completedLessons: userData.completedLessons || [],
      quizzesTaken: userData.quizzesTaken || 1,
      correctAnswersCount: userData.correctAnswersCount || 4,
    };
    setUser(fullUser);
    setGradeLevelState(fullUser.gradeLevel);
    setAuthModalOpen(false);
    showToast(`Hoş geldin, ${fullUser.name}! EduWiki Akademi seni bekliyor.`, 'success');
  };

  const updateUserProfile = (updates: Partial<User>) => {
    setUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, ...updates };
      if (updates.gradeLevel) {
        setGradeLevelState(updates.gradeLevel);
      }
      return updated;
    });
    showToast('Profil ve okul bilgileri güncellendi.', 'success');
  };

  const logout = () => {
    const token = authToken || localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(EXAM_RESULTS_STORAGE_KEY);
    localStorage.removeItem(MISTAKE_NOTES_STORAGE_KEY);
    setAuthToken(null);
    setUser(null);
    setExamResults([]);
    setMistakeNotes([]);
    setActiveTabState('dashboard');
    setCurrentPathname('/');
    try {
      window.history.pushState(null, '', '/');
    } catch {}
    showToast('Başarıyla çıkış yapıldı. Tüm verileriniz güvende.', 'info');
  };

  const addXP = (amount: number, reason?: string) => {
    if (!user) return;
    setUser(prev => {
      if (!prev) return null;
      const newXP = prev.xp + amount;
      const newLevel = Math.floor(newXP / 200) + 1;
      const levelUp = newLevel > prev.level;

      if (levelUp) {
        showToast(`🎉 TEBRİKLER! Seviye Atladın: Seviye ${newLevel}!`, 'reward');
      } else if (reason) {
        showToast(`+${amount} XP Kazandın: ${reason}`, 'reward');
      }

      return {
        ...prev,
        xp: newXP,
        level: newLevel,
      };
    });
  };

  const unlockBadge = (badgeId: string) => {
    if (!user || user.badges.includes(badgeId)) return;
    const badge = ALL_BADGES.find(b => b.id === badgeId);
    if (!badge) return;

    setUser(prev => {
      if (!prev) return null;
      return {
        ...prev,
        badges: [...prev.badges, badgeId],
      };
    });

    showToast(`🎖️ Yeni Rozet Açıldı: "${badge.name}" (${badge.icon})`, 'reward');
    addXP(100, `"${badge.name}" rozeti kazanımı`);
  };

  const completeLesson = (lessonId: string) => {
    if (!user || user.completedLessons.includes(lessonId)) return;
    setUser(prev => {
      if (!prev) return null;
      return {
        ...prev,
        completedLessons: [...prev.completedLessons, lessonId],
      };
    });
    addXP(80, 'Video Dersi Tamamlama');
    unlockBadge('video_expert');
  };

  const recordQuizResult = (correctCount: number) => {
    if (!user) return;
    setUser(prev => {
      if (!prev) return null;
      return {
        ...prev,
        quizzesTaken: prev.quizzesTaken + 1,
        correctAnswersCount: prev.correctAnswersCount + correctCount,
      };
    });
    const xpGained = correctCount * 25 + (correctCount === 5 ? 50 : 0);
    addXP(xpGained, `Test sonucu: ${correctCount}/5 Doğru`);
    if (correctCount === 5) {
      unlockBadge('quiz_master');
    }
  };

  const recordExamResult = (result: Omit<ExamResultRecord, 'id' | 'createdAt'>) => {
    const newRec: ExamResultRecord = {
      ...result,
      id: 'exres_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      createdAt: new Date().toISOString(),
    };
    setExamResults((prev) => [newRec, ...prev].slice(0, 50));
    syncExamResultToFirestore(newRec).catch(() => {});
  };

  const addMistakeNote = (
    note: Omit<MistakeNote, 'id' | 'createdAt' | 'nextReviewAt' | 'reviewCount' | 'mastered'>
  ) => {
    const trimmedQ = note.question.trim();
    if (!trimmedQ) return;

    const now = new Date();
    const nextReview = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString(); // +2 gün aralıklı tekrar

    setMistakeNotes((prev) => {
      const existsIdx = prev.findIndex((m) => m.question.trim() === trimmedQ && !m.mastered);
      if (existsIdx >= 0) {
        const updated = [...prev];
        updated[existsIdx] = {
          ...updated[existsIdx],
          studentAnswer: note.studentAnswer || updated[existsIdx].studentAnswer,
          nextReviewAt: nextReview,
          reviewCount: 0,
        };
        syncMistakeNoteToFirestore(updated[existsIdx], true).catch(() => {});
        return updated;
      }

      const created: MistakeNote = {
        ...note,
        id: 'mst_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        createdAt: now.toISOString(),
        nextReviewAt: nextReview,
        reviewCount: 0,
        mastered: false,
      };
      syncMistakeNoteToFirestore(created, false).catch(() => {});
      return [created, ...prev].slice(0, 120);
    });
  };

  const reviewMistakeNote = (id: string, isCorrect: boolean) => {
    const now = new Date();
    let awardXp = 0;
    let awardReason = '';

    setMistakeNotes((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        if (!isCorrect) {
          const resetItem: MistakeNote = {
            ...m,
            reviewCount: 0,
            mastered: false,
            nextReviewAt: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
          };
          syncMistakeNoteToFirestore(resetItem, true).catch(() => {});
          return resetItem;
        }

        const nextCount = m.reviewCount + 1;
        const isNowMastered = nextCount >= 3;
        const daysToAdd = nextCount === 1 ? 4 : nextCount === 2 ? 7 : 14;
        const updatedItem: MistakeNote = {
          ...m,
          reviewCount: nextCount,
          mastered: isNowMastered,
          masteredAt: isNowMastered ? now.toISOString() : undefined,
          nextReviewAt: new Date(now.getTime() + daysToAdd * 24 * 60 * 60 * 1000).toISOString(),
        };
        awardXp = isNowMastered ? 35 : 20;
        awardReason = isNowMastered
          ? 'Hata Defteri sorusunda ustalaşıldı!'
          : `Aralıklı tekrar başarılı (+${daysToAdd} gün sonraya planlandı)`;
        syncMistakeNoteToFirestore(updatedItem, true).catch(() => {});
        return updatedItem;
      })
    );

    if (awardXp > 0) {
      addXP(awardXp, awardReason);
    } else {
      showToast('Tekrar yarın yeniden hatırlatılacak, pes etmek yok!', 'info');
    }
  };

  const deleteMistakeNote = (id: string) => {
    setMistakeNotes((prev) => prev.filter((m) => m.id !== id));
    deleteMistakeNoteFromFirestore(id).catch(() => {});
    showToast('Kayıt hata defterinden silindi.', 'info');
  };

  const dueMistakeCount = mistakeNotes.filter(
    (m) => !m.mastered && new Date(m.nextReviewAt).getTime() <= Date.now()
  ).length;

  return (
    <AppContext.Provider
      value={{
        user,
        authToken,
        isAuthLoading,
        isAuthenticated: !!user,
        darkMode,
        toggleDarkMode,
        simplicityMode,
        toggleSimplicityMode,
        focusMode,
        enterFocusMode,
        exitFocusMode,
        toggleFocusMode,
        isFullscreen,
        toggleFullscreen,
        gradeLevel,
        setGradeLevel,
        selectedModel,
        setSelectedModel,
        activeTab,
        setActiveTab,
        currentPathname,
        navigateToPath,
        globalSearchIntent,
        triggerSearchNavigation,
        authModalOpen,
        setAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        openAuthModal,
        isSettingsOpen,
        setIsSettingsOpen,
        settings,
        updateSettings,
        weeklyTasks,
        addWeeklyTask,
        updateWeeklyTask,
        deleteWeeklyTask,
        toggleTaskCompleted,
        reorderTaskDay,
        setAllWeeklyTasks,
        hydrateAuthSession,
        login,
        logout,
        updateUserProfile,
        addXP,
        unlockBadge,
        completeLesson,
        recordQuizResult,
        examResults,
        recordExamResult,
        mistakeNotes,
        dueMistakeCount,
        addMistakeNote,
        reviewMistakeNote,
        deleteMistakeNote,
        toasts,
        showToast,
        articles,
        toggleLikeArticle,
        toggleBookmarkArticle,
        addArticle,
        markArticleAsRead,
        readArticleIds,
      }}
    >
      {children}
      {/* Toast Notification Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none max-w-sm">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium backdrop-blur-md animate-in slide-in-from-bottom-3 duration-200 ${
              t.type === 'reward'
                ? 'bg-amber-500/95 text-white border-amber-400'
                : t.type === 'success'
                ? 'bg-emerald-600/95 text-white border-emerald-500'
                : 'bg-slate-900/95 text-slate-100 border-slate-700 dark:bg-slate-800/95'
            }`}
          >
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

