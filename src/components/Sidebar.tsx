import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Mic,
  Video,
  Calendar,
  PlayCircle,
  Terminal,
  HelpCircle,
  Award,
  Clock,
  PenTool,
  Sliders,
  PanelLeftClose,
  PanelLeftOpen,
  Gamepad2,
  BookOpen,
  GraduationCap,
  X,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavGroup {
  heading: string;
  items: {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    heading: 'Müfredat',
    items: [
      { id: 'dashboard', label: 'Genel Bakış', icon: LayoutDashboard },
      { id: 'unit-explorer', label: 'Dersler ve Üniteler', icon: BookOpen },
      { id: 'meb-exams', label: 'Yazılı Sınavlar', icon: GraduationCap },
      { id: 'videos', label: 'Video Kütüphanesi', icon: PlayCircle },
    ],
  },
  {
    heading: 'Çalışma Odası',
    items: [
      { id: 'live-classroom', label: 'Canlı Derslik', icon: Video },
      { id: 'voice-mode', label: 'Sesli Çalışma', icon: Mic },
      { id: 'quiz', label: 'Kazanım Testleri', icon: HelpCircle },
      { id: 'schedule', label: 'Ders Programı', icon: Calendar },
      { id: 'coding', label: 'Kodlama Lab', icon: Terminal },
      { id: 'study-tools', label: 'Odak ve Kartlar', icon: Clock },
      { id: 'whiteboard', label: 'Çalışma Tahtası', icon: PenTool },
    ],
  },
  {
    heading: 'Gelişim',
    items: [
      { id: 'games', label: 'Eğitici Oyunlar', icon: Gamepad2 },
      { id: 'badges', label: 'Başarılar', icon: Award },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activeTab, setActiveTab, gradeLevel, setIsSettingsOpen } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  const gradeText =
    gradeLevel === 'ilkokul'
      ? 'İlkokul · 1–4. Sınıf'
      : gradeLevel === 'lise'
      ? 'Lise · 9–12. Sınıf'
      : 'Ortaokul · 5–8. Sınıf';

  const handleSelect = (id: string) => {
    setActiveTab(id);
    onCloseMobile();
  };

  const renderContent = (isCompact: boolean) => (
    <div className="flex h-full flex-col bg-white dark:bg-[#0F172A]">
      {/* Mobile Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-4 dark:border-slate-800 lg:hidden">
        <span className="font-display text-lg font-bold tracking-tight text-slate-950 dark:text-white">
          eduwiki<span className="text-rose-700 dark:text-rose-500">.</span>
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label="Menüyü kapat"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Ana gezinme">
        {NAV_GROUPS.map((group) => (
          <div key={group.heading}>
            {!isCompact && (
              <p className="mb-1.5 px-2.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                {group.heading}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    title={isCompact ? item.label : undefined}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-colors whitespace-nowrap ${
                      isCompact ? 'justify-center' : ''
                    } ${
                      isActive
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                    }`}
                  >
                    <Icon
                      className={`h-[17px] w-[17px] shrink-0 ${
                        isActive
                          ? 'text-white dark:text-slate-950'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    />
                    {!isCompact && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-200/80 p-3 space-y-1 dark:border-slate-800">
        {!isCompact && (
          <p className="px-2.5 pb-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
            {gradeText}
          </p>
        )}

        <button
          type="button"
          onClick={() => {
            setIsSettingsOpen(true);
            onCloseMobile();
          }}
          title={isCompact ? 'Ayarlar' : undefined}
          className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white transition-colors ${
            isCompact ? 'justify-center' : ''
          }`}
        >
          <Sliders className="h-[17px] w-[17px] text-slate-400 shrink-0" />
          {!isCompact && <span>Ayarlar</span>}
        </button>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          title={isCompact ? 'Menüyü genişlet' : 'Menüyü daralt'}
          className={`hidden lg:flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800/80 dark:hover:text-slate-300 transition-colors ${
            isCompact ? 'justify-center' : ''
          }`}
        >
          {isCompact ? (
            <PanelLeftOpen className="h-[17px] w-[17px] shrink-0" />
          ) : (
            <>
              <PanelLeftClose className="h-[17px] w-[17px] shrink-0" />
              <span>Daralt</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 border-r border-slate-200/80 dark:border-slate-800 transition-[width] duration-200 ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        {renderContent(collapsed)}
      </aside>

      {/* Mobile Slide-Over */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] border-r border-slate-200 shadow-2xl dark:border-slate-800">
            {renderContent(false)}
          </aside>
        </div>
      )}
    </>
  );
};
