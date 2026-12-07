import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AIModelType } from '../types';
import { SchoolProfileModal } from './profile/SchoolProfileModal';
import { BrandLogo } from './BrandLogo';
import { GlobalSearchBar } from './GlobalSearchBar';
import { PWAInstallButton } from './pwa/PWAInstallButton';
import { getCachedAccessToken } from '../services/googleTokenCache';
import {
  Sun,
  Moon,
  Sparkles,
  LogIn,
  LogOut,
  ChevronDown,
  Menu,
  Sliders,
  School,
  Maximize2,
  Minimize2,
  Brain,
  Bell,
  ShieldCheck,
  Calendar,
  FileCheck,
  GraduationCap,
  BookMarked,
  Newspaper,
  LifeBuoy
} from 'lucide-react';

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
    setSelectedModel,
    openAuthModal,
    setIsSettingsOpen,
    logout,
    setActiveTab,
    enterFocusMode,
    isFullscreen,
    toggleFullscreen,
    weeklyTasks,
    examResults,
    dueMistakeCount,
  } = useApp();

  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [schoolModalOpen, setSchoolModalOpen] = useState(false);

  // Real academic notifications derived from live user & classroom state
  const pendingTasksCount = weeklyTasks.filter((t) => !t.isCompleted).length;
  const classroomConnected = !!getCachedAccessToken();
  const academicNotifications = isAuthenticated
    ? [
        ...(dueMistakeCount > 0
          ? [
              {
                id: 'notif_mistakes',
                title: `${dueMistakeCount} Hata Defteri Tekrarı Bekliyor`,
                desc: 'Aralıklı tekrar zamanı gelen sorularını çözerek +20 XP kazan.',
                tab: 'mistakes',
                icon: BookMarked,
              },
            ]
          : []),
        ...(pendingTasksCount > 0
          ? [
              {
                id: 'notif_tasks',
                title: `${pendingTasksCount} Tamamlanmamış Haftalık Görev`,
                desc: 'Haftalık ders planındaki bekleyen görevlerini tamamlayarak XP kazan.',
                tab: 'schedule',
                icon: Calendar,
              },
            ]
          : []),
        {
          id: 'notif_meb',
          title:
            examResults.length > 0
              ? `${examResults.length} Kayıtlı MEB Yazılı Puanı`
              : '1. & 2. Dönem Yazılı Provaları Hazır',
          desc: '5. Sınıf Maarif Modeli açık uçlu yazılı ve sözlü simülasyonuna göz at.',
          tab: 'meb-exams',
          icon: FileCheck,
        },
        ...(!classroomConnected
          ? [
              {
                id: 'notif_classroom',
                title: 'Google Classroom Duyurularını Bağla',
                desc: 'Öğretmen duyurularını özet ekranında görmek için Google ile giriş yap.',
                tab: 'google-classroom',
                icon: GraduationCap,
              },
            ]
          : []),
      ]
    : [];

  const modelLabels: Record<AIModelType, { label: string; short: string }> = {
    'gemini-4-hydrogen': { label: 'Gemini 4 Hydrogen (Yeni)', short: '4 Hydrogen' },
    'gemini-3.8-flash': { label: 'Gemini 3.8 Flash (Önerilen)', short: '3.8 Flash' },
    'gemini-3.1-flash-lite': { label: 'Gemini 3.1 Flash Lite', short: '3.1 Lite' },
    'gemini-3.1-pro-preview': { label: 'Gemini 3.1 Pro (Derin)', short: '3.1 Pro' },
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between gap-2 sm:gap-4 border-b border-slate-200/80 bg-white/95 px-3 sm:px-6 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-900/95">
      {/* LEFT ZONE: Mobile Menu + Brand Logo */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {isAuthenticated && (
          <button
            onClick={onToggleSidebar}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden shrink-0"
            aria-label="Menü"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        <div
          onClick={() => setActiveTab('dashboard')}
          className="cursor-pointer group whitespace-nowrap shrink-0"
        >
          <BrandLogo variant="header" />
        </div>
      </div>

      {/* CENTER ZONE: Functional Global Search Bar */}
      <div className="flex-1 flex justify-end sm:justify-center min-w-0">
        <GlobalSearchBar variant="app" className="w-auto sm:w-full sm:max-w-md" />
      </div>

      {/* RIGHT ZONE: PWA Install + Model Selector + Theme + Notifications + User Menu */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <PWAInstallButton compact />
        {/* Compact Gemini Model Selector */}
        <div className="relative">
          <button
            onClick={() => {
              setModelDropdownOpen(!modelDropdownOpen);
              setUserMenuOpen(false);
              setNotifOpen(false);
            }}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200 transition whitespace-nowrap shrink-0"
            title="Gemini Yapay Zeka Modeli Seç"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-500 shrink-0" />
            <span className="hidden md:inline whitespace-nowrap">{modelLabels[selectedModel]?.short || '3.8 Flash'}</span>
            <ChevronDown className="h-3 w-3 opacity-60 shrink-0" />
          </button>

          {modelDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900 animate-in fade-in zoom-in-95 duration-150 z-50">
              <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Gemini Model Seçimi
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
                      ? 'bg-pink-50 text-[#e11d48] dark:bg-pink-950/50 dark:text-pink-400'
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
          onClick={toggleDarkMode}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 shrink-0"
          aria-label={darkMode ? 'Açık Mod' : 'Koyu Mod'}
          title={darkMode ? 'Açık Moda Geç' : 'Koyu Moda Geç'}
        >
          {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-700" />}
        </button>

        {/* Academic Notification Center (Authenticated Only) */}
        {isAuthenticated && (
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen(!notifOpen);
                setUserMenuOpen(false);
                setModelDropdownOpen(false);
              }}
              aria-label="Akademik Bildirimler"
              title="Akademik Hatırlatmalar & Bildirimler"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 shrink-0"
            >
              <Bell className="h-4 w-4" />
              {academicNotifications.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#e11d48] px-1 text-[9px] font-black text-white tabular-nums">
                  {academicNotifications.length}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-800 dark:bg-slate-900 z-50">
                <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                    Akademik Hatırlatmalar
                  </span>
                  <span className="text-[10px] font-bold text-slate-500 tabular-nums">
                    Hedef: {user?.dailyGoalMinutes || 45} dk/gün
                  </span>
                </div>
                <div className="py-1.5 space-y-1">
                  {academicNotifications.map((n) => {
                    const NIcon = n.icon;
                    return (
                      <button
                        type="button"
                        key={n.id}
                        onClick={() => {
                          setNotifOpen(false);
                          setActiveTab(n.tab);
                        }}
                        className="w-full flex items-start gap-2.5 rounded-xl px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                      >
                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-[#e11d48] dark:bg-rose-950/50 dark:text-rose-300">
                          <NIcon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                            {n.title}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                            {n.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Authenticated User Menu Dropdown */}
        {isAuthenticated && user ? (
          <div className="relative">
            <button
              onClick={() => {
                setUserMenuOpen(!userMenuOpen);
                setModelDropdownOpen(false);
                setNotifOpen(false);
              }}
              className="flex items-center gap-1 rounded-full p-0.5 border border-slate-200 hover:border-pink-300 dark:border-slate-800 transition shrink-0"
              aria-label="Kullanıcı Menüsü"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-[#e11d48] to-pink-500 text-base font-black text-white shadow-xs">
                {user.avatar || '🎓'}
              </div>
              <ChevronDown className="h-3 w-3 text-slate-500 mr-1" />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-in fade-in zoom-in-95 duration-150 z-50">
                {/* User Header */}
                <div className="p-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                    {user.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {user.email}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 text-[10px] font-bold text-pink-600 dark:text-pink-400 bg-pink-50 dark:bg-pink-950/50 px-2 py-1 rounded-md">
                    <span className="flex items-center gap-1.5 min-w-0">
                      <School className="h-3 w-3 shrink-0" />
                      <span className="truncate">{user.schoolName || 'Cumhuriyet Ortaokulu'}</span>
                    </span>
                    <span className="shrink-0 tabular-nums text-amber-700 dark:text-amber-300">{user.xp} XP</span>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="py-1 space-y-0.5">
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      setSchoolModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 transition"
                  >
                    <School className="h-4 w-4 text-[#e11d48]" />
                    <span>Okul & Sınıfı Düzenle</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      enterFocusMode();
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 transition"
                  >
                    <Brain className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    <span>Odak Modunu Aç</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      toggleFullscreen();
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 transition"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                    ) : (
                      <Maximize2 className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                    )}
                    <span>{isFullscreen ? 'Normal Ekrana Dön' : 'Tam Ekran Görünüm'}</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      setIsSettingsOpen(true);
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 transition"
                  >
                    <Sliders className="h-4 w-4 text-slate-500" />
                    <span>Derslik Ayarları & API</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      setActiveTab('blog');
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 transition"
                  >
                    <Newspaper className="h-4 w-4 text-rose-600" />
                    <span>EduWiki Blog</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      setActiveTab('support');
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 transition"
                  >
                    <LifeBuoy className="h-4 w-4 text-teal-600" />
                    <span>Destek & Yardım Merkezi</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      setActiveTab('legal');
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800 transition"
                  >
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    <span>Gizlilik, Şartlar & KVKK</span>
                  </button>

                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Çıkış Yap</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => openAuthModal('login')}
            className="flex items-center gap-1.5 rounded-full bg-[#e11d48] px-4 py-1.5 text-xs font-bold text-white shadow-md hover:bg-rose-700 transition"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Giriş Yap</span>
          </button>
        )}
      </div>

      {/* School & Profile Editor Modal */}
      <SchoolProfileModal
        isOpen={schoolModalOpen}
        onClose={() => setSchoolModalOpen(false)}
      />
    </header>
  );
};
