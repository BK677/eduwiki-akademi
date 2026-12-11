import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { getGeminiModelInfo } from '../config/geminiModels';
import { SchoolProfileModal } from './profile/SchoolProfileModal';
import { SpotlightSearch } from './navigation/SpotlightSearch';
import { DailyQuestsModal } from './dashboard/DailyQuestsModal';
import {
  Sun,
  Moon,
  Flame,
  LogOut,
  ChevronDown,
  Menu,
  Sliders,
  School,
  Search,
  Volume2,
  VolumeX,
  Target,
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
    selectedModel,
    openAuthModal,
    setIsSettingsOpen,
    logout,
    setActiveTab,
    settings,
    updateSettings,
  } = useApp();

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [questsModalOpen, setQuestsModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Sync audio effects mute state
  useEffect(() => {
    sounds.setEnabled(settings.soundEffects !== false);
  }, [settings.soundEffects]);

  // Global Cmd+K / Ctrl+K shortcut — active only when signed in
  useEffect(() => {
    if (!isAuthenticated) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthenticated]);

  // Close account dropdown on outside click or Escape
  useEffect(() => {
    if (!userMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [userMenuOpen]);

  const xp = user?.xp ?? 0;
  const level = user?.level ?? 1;
  const xpInCurrentLevel = xp % 200;
  const xpProgress = Math.min(100, Math.round((xpInCurrentLevel / 200) * 100));

  const initials = (user?.name || 'Ö')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase('tr-TR') || '')
    .join('');

  const firstName = (user?.name || 'Öğrenci').trim().split(/\s+/)[0];
  const activeModelInfo = getGeminiModelInfo(selectedModel);

  const toggleSound = () => {
    const next = !(settings.soundEffects !== false);
    sounds.setEnabled(next);
    updateSettings({ soundEffects: next });
    if (next) sounds.playClick();
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-16 shrink-0 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-[#0F172A]/95">
        <div className="flex h-full items-center justify-between gap-4 px-4 sm:px-6">
          {/* Zone 1: Sidebar toggle (mobile) + Clean wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            {isAuthenticated && onToggleSidebar && (
              <button
                type="button"
                onClick={onToggleSidebar}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden transition-colors"
                aria-label="Menüyü aç"
              >
                <Menu className="h-5 w-5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => isAuthenticated && setActiveTab('dashboard')}
              className="font-display text-[1.35rem] font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0 focus:outline-none"
            >
              eduwiki<span className="text-rose-700 dark:text-rose-500">.</span>
            </button>
          </div>

          {/* Zone 2: Platform-wide search trigger (authenticated workspace only) */}
          {isAuthenticated && (
            <div className="flex-1 max-w-md mx-auto">
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setSpotlightOpen(true);
                }}
                className="flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-3 text-sm text-slate-500 hover:border-slate-300 hover:bg-white hover:text-slate-700 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Search className="h-4 w-4 text-slate-400 shrink-0" />
                  <span className="truncate text-[13px]">Konu, ünite, kazanım veya sınav ara...</span>
                </span>
                <kbd className="hidden sm:inline-flex items-center rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-400 shrink-0">
                  ⌘K
                </kbd>
              </button>
            </div>
          )}

          {/* Zone 3: Theme toggle + User menu */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleDarkMode}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
              aria-label={darkMode ? 'Açık temaya geç' : 'Koyu temaya geç'}
              title={darkMode ? 'Açık tema' : 'Koyu tema'}
            >
              {darkMode ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>

            {isAuthenticated && user ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2.5 rounded-lg border border-transparent py-1 pl-1 pr-2 hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-700 dark:hover:bg-slate-800/80 transition-colors"
                  aria-expanded={userMenuOpen}
                  aria-haspopup="menu"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-semibold text-white dark:bg-slate-100 dark:text-slate-900 shrink-0">
                    {initials || 'Ö'}
                  </span>
                  <span className="hidden sm:block text-sm font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap max-w-[120px] truncate">
                    {firstName}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden sm:block shrink-0" />
                </button>

                {userMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
                  >
                    {/* Profile summary */}
                    <div className="border-b border-slate-100 px-4 py-3.5 dark:border-slate-800">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {user.name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                        {user.classGrade || 'Ortaokul'} · {user.schoolName || 'EduWiki Akademi'}
                      </p>

                      {/* Progress & streak */}
                      <div className="mt-3 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="tabular-nums font-medium text-slate-700 dark:text-slate-200">
                            Seviye {level} · {xp} XP
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums text-amber-700 dark:text-amber-400 font-medium">
                            <Flame className="h-3 w-3" />
                            {user.streakDays || 0} gün seri
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-rose-700 dark:bg-rose-500 transition-all duration-300"
                            style={{ width: `${xpProgress}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="p-1.5 text-[13px]">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setUserMenuOpen(false);
                          setQuestsModalOpen(true);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Target className="h-4 w-4 text-slate-400" />
                        <span>Günlük görevler</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setUserMenuOpen(false);
                          setProfileModalOpen(true);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
                      >
                        <School className="h-4 w-4 text-slate-400" />
                        <span>Okul ve sınıf bilgileri</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={toggleSound}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
                      >
                        <span className="flex items-center gap-2.5">
                          {settings.soundEffects !== false ? (
                            <Volume2 className="h-4 w-4 text-slate-400" />
                          ) : (
                            <VolumeX className="h-4 w-4 text-slate-400" />
                          )}
                          <span>Ses efektleri</span>
                        </span>
                        <span className="text-xs text-slate-400">
                          {settings.soundEffects !== false ? 'Açık' : 'Kapalı'}
                        </span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setUserMenuOpen(false);
                          setIsSettingsOpen(true);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
                      >
                        <span className="flex items-center gap-2.5">
                          <Sliders className="h-4 w-4 text-slate-400" />
                          <span>Ayarlar ve model</span>
                        </span>
                        <span className="text-xs text-slate-400">{activeModelInfo.shortLabel}</span>
                      </button>
                    </div>

                    <div className="border-t border-slate-100 p-1.5 dark:border-slate-800">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setUserMenuOpen(false);
                          logout();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Çıkış yap</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="rounded-lg bg-rose-700 px-4 py-2 text-sm font-medium text-white hover:bg-rose-800 whitespace-nowrap transition-colors"
              >
                Giriş yap
              </button>
            )}
          </div>
        </div>
      </header>

      {isAuthenticated && (
        <>
          <SpotlightSearch isOpen={spotlightOpen} onClose={() => setSpotlightOpen(false)} />
          <SchoolProfileModal isOpen={profileModalOpen} onClose={() => setProfileModalOpen(false)} />
          <DailyQuestsModal isOpen={questsModalOpen} onClose={() => setQuestsModalOpen(false)} />
        </>
      )}
    </>
  );
};
