import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { GradeLevel, AIModelType } from '../types';
import { SchoolProfileModal } from './profile/SchoolProfileModal';
import { SpotlightSearch } from './navigation/SpotlightSearch';
import { DailyQuestsModal } from './dashboard/DailyQuestsModal';
import {
  Sun,
  Moon,
  Sparkles,
  Flame,
  Award,
  LogIn,
  LogOut,
  ChevronDown,
  Menu,
  Sliders,
  School,
  User as UserIcon,
  Search,
  Volume2,
  VolumeX,
  Target,
  X
} from 'lucide-react';
import { sounds } from '../utils/soundEffects';

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const {
    user,
    isAuthenticated,
    darkMode,
    toggleDarkMode,
    gradeLevel,
    setGradeLevel,
    selectedModel,
    setSelectedModel,
    openAuthModal,
    setIsSettingsOpen,
    logout,
    setActiveTab,
  } = useApp();

  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [schoolModalOpen, setSchoolModalOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [questsOpen, setQuestsOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(() => sounds.isEnabled());

  // Listen for Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setSpotlightOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleToggleSound = () => {
    const newState = sounds.toggleSound();
    setSoundOn(newState);
    if (newState) {
      sounds.playClick();
    }
  };

  const modelLabels: Record<AIModelType, { label: string; short: string }> = {
    'gemini-3.1-flash-lite': { label: 'Gemini 3.1 Flash Lite', short: '3.1 Lite' },
    'gemini-3.6-flash-lite': { label: 'Gemini 3.6 Flash Lite', short: '3.6 Lite' },
    'gemini-3.7-flash-lite': { label: 'Gemini 3.7 Flash Lite', short: '3.7 Lite' },
    'gemini-3.8-flash': { label: 'Gemini 3.8 Flash (Önerilen)', short: '3.8 Flash' },
    'gemini-3.1-pro-preview': { label: 'Gemini 3.1 Pro (Derin)', short: '3.1 Pro' },
  };

  // Level computation: e.g. every 150 XP is 1 level
  const userXP = user?.xp || 240;
  const currentLevel = Math.max(1, Math.floor(userXP / 150) + 1);
  const xpInCurrentLevel = userXP % 150;
  const levelProgressPercent = Math.min(100, Math.round((xpInCurrentLevel / 150) * 100));

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/95 px-3 sm:px-6 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-900/95">
        {/* LEFT: Mobile Menu + Brand Logo + School/Grade Badge */}
        <div className="flex items-center gap-2 sm:gap-4">
          {isAuthenticated && (
            <button
              onClick={onToggleSidebar}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Menü"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          {/* Brand Logo */}
          <div
            onClick={() => {
              sounds.playClick();
              setActiveTab('dashboard');
            }}
            className="flex items-center gap-2 cursor-pointer select-none group"
          >
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-rose-500 via-pink-600 to-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-md group-hover:scale-105 transition-transform">
              E
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5 leading-none">
                <span className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
                  EduWiki
                </span>
                <span className="text-xs font-black uppercase text-rose-600 dark:text-rose-400">
                  Akademi
                </span>
              </div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 leading-tight">
                Maarif Modeli 5. Sınıf
              </span>
            </div>
          </div>

          {/* School & Grade Badge (Clickable to Edit/Switch) */}
          {isAuthenticated && (
            <button
              onClick={() => {
                sounds.playClick();
                setSchoolModalOpen(true);
              }}
              className="hidden md:flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/80 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200 transition shadow-sm"
              title="Okul ve Sınıf Bilgilerini Düzenle"
            >
              <School className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span className="max-w-[120px] truncate font-bold">
                {user?.schoolName || 'Cumhuriyet O.O.'}
              </span>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="text-blue-600 dark:text-blue-400 font-bold">
                5. Sınıf
              </span>
            </button>
          )}
        </div>

        {/* CENTER / SEARCH: Global Spotlight Trigger */}
        <div className="hidden sm:flex items-center flex-1 max-w-xs mx-4">
          <button
            onClick={() => setSpotlightOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 hover:border-blue-400 dark:hover:border-blue-600 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-all text-xs"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span>Hızlı arama...</span>
            </span>
            <kbd className="px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[10px] font-mono text-slate-500 font-bold">
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* RIGHT: Streaks + Level/XP + Sound + Theme + User Menu */}
        <div className="flex items-center gap-2 sm:gap-2.5">

          {/* Mobile Search Button */}
          <button
            onClick={() => setSpotlightOpen(true)}
            className="flex sm:hidden h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            title="Arama"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Sound FX Toggle */}
          <button
            onClick={handleToggleSound}
            className={`flex h-9 w-9 items-center justify-center rounded-2xl border transition-all ${
              soundOn
                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                : 'border-slate-200 dark:border-slate-800 text-slate-400 hover:bg-slate-100'
            }`}
            title={soundOn ? 'Ses Efektleri Açık' : 'Ses Efektleri Kapalı'}
          >
            {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          {/* Streak Flame Badge (Interactive -> Opens Daily Quests) */}
          {isAuthenticated && (
            <button
              onClick={() => {
                sounds.playStreak();
                setQuestsOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl border border-orange-300 dark:border-orange-800/80 bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 text-xs font-black hover:scale-105 transition-transform shadow-sm"
              title="Günlük Seri ve Görevler"
            >
              <Flame className="h-4 w-4 fill-orange-500 text-orange-500 animate-pulse" />
              <span>{user?.streakDays || 5} Gün</span>
            </button>
          )}

          {/* Level & XP Progress Pill */}
          {isAuthenticated && (
            <div
              onClick={() => setActiveTab('badges')}
              className="hidden lg:flex items-center gap-2.5 px-3 py-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 cursor-pointer hover:border-blue-300 transition text-xs"
              title={`Seviye ${currentLevel} • Toplam ${userXP} XP (Sonraki Seviyeye: ${150 - xpInCurrentLevel} XP)`}
            >
              <div className="flex items-center gap-1 font-bold text-slate-800 dark:text-slate-200">
                <span className="w-5 h-5 rounded-lg bg-blue-600 text-white flex items-center justify-center text-[10px] font-black">
                  {currentLevel}
                </span>
                <span>Seviye</span>
              </div>

              {/* Mini XP bar */}
              <div className="w-14 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"
                  style={{ width: `${levelProgressPercent}%` }}
                />
              </div>

              <span className="font-extrabold text-amber-600 dark:text-amber-400 text-[11px]">
                {userXP} XP
              </span>
            </div>
          )}

          {/* Model Selector */}
          <div className="relative hidden xl:block">
            <button
              onClick={() => {
                setModelDropdownOpen(!modelDropdownOpen);
                setUserMenuOpen(false);
              }}
              className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 transition"
            >
              <Sparkles className="h-3.5 w-3.5 text-cyan-500" />
              <span>{modelLabels[selectedModel]?.short || '3.8 Flash'}</span>
              <ChevronDown className="h-3 w-3 opacity-60" />
            </button>

            {modelDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900 animate-in fade-in zoom-in-95 duration-150 z-50">
                <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Gemini Modeli
                </div>
                {(Object.keys(modelLabels) as AIModelType[]).map((mKey) => (
                  <button
                    key={mKey}
                    onClick={() => {
                      setSelectedModel(mKey);
                      setModelDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-left transition ${
                      selectedModel === mKey
                        ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400'
                        : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{modelLabels[mKey].label}</span>
                    {selectedModel === mKey && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={() => {
              sounds.playClick();
              toggleDarkMode();
            }}
            className="flex h-9 w-9 items-center justify-center rounded-2xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label={darkMode ? 'Açık Mod' : 'Koyu Mod'}
            title={darkMode ? 'Açık Moda Geç' : 'Koyu Moda Geç'}
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-700" />}
          </button>

          {/* User Profile Avatar / Menu */}
          {isAuthenticated && user ? (
            <div className="relative">
              <button
                onClick={() => {
                  setUserMenuOpen(!userMenuOpen);
                  setModelDropdownOpen(false);
                }}
                className="flex items-center gap-1.5 rounded-2xl p-1 border border-slate-200 hover:border-blue-400 dark:border-slate-800 transition shadow-sm"
              >
                <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                  {user.avatar || user.name.slice(0, 1).toUpperCase()}
                </div>
                <ChevronDown className="h-3 w-3 text-slate-400 mr-1" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-3xl border border-slate-200 bg-white p-3 shadow-2xl dark:border-slate-800 dark:bg-slate-900 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center gap-3 p-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                      {user.avatar || user.name.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                        {user.name}
                      </div>
                      <div className="text-xs text-slate-400 truncate">
                        {user.email}
                      </div>
                    </div>
                  </div>

                  <div className="py-2 space-y-1">
                    <button
                      onClick={() => {
                        setActiveTab('dashboard');
                        setUserMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 transition"
                    >
                      Öğrenci Paneli
                    </button>
                    <button
                      onClick={() => {
                        setSchoolModalOpen(true);
                        setUserMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 transition"
                    >
                      Okul & Sınıf Bilgileri
                    </button>
                    <button
                      onClick={() => {
                        setIsSettingsOpen(true);
                        setUserMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 transition"
                    >
                      Ayarlar & Ses
                    </button>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => {
                        logout();
                        setUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Çıkış Yap</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => openAuthModal('login')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Giriş Yap</span>
            </button>
          )}

        </div>
      </header>

      {/* Global Modals */}
      <SpotlightSearch isOpen={spotlightOpen} onClose={() => setSpotlightOpen(false)} />
      <DailyQuestsModal isOpen={questsOpen} onClose={() => setQuestsOpen(false)} />
      <SchoolProfileModal isOpen={schoolModalOpen} onClose={() => setSchoolModalOpen(false)} />
    </>
  );
};
