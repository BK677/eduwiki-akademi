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
  ChevronRight,
  Sparkles,
  Sliders,
  PanelLeftClose,
  PanelLeftOpen,
  Gamepad2,
  BookOpen,
  BookOpenCheck,
  FileCheck,
  ShieldCheck,
  Maximize2,
  Info,
  FolderOpen,
  GraduationCap,
  BookMarked,
  FlaskConical,
  Users,
  X,
  Headphones,
  Network,
  BarChart3,
  Database,
  Globe,
  Target,
  Zap,
  Compass,
  ClipboardCheck,
  Newspaper,
  LifeBuoy,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface SidebarMenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  countBadge?: string | null;
  desc: string;
}

interface SidebarGroup {
  title: string;
  items: SidebarMenuItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activeTab, setActiveTab, user, gradeLevel, setIsSettingsOpen, enterFocusMode, mistakeNotes, dueMistakeCount } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  const menuGroups: SidebarGroup[] = [
    {
      title: 'Dersler & Müfredat',
      items: [
        {
          id: 'dashboard',
          label: 'Genel Bakış',
          icon: LayoutDashboard,
          desc: 'Derslik ana paneli',
        },
        {
          id: 'unit-explorer',
          label: '5. Sınıf Maarif Üniteleri',
          icon: BookOpen,
          desc: 'Müfredat tema, konu ve kazanımları',
        },
        {
          id: 'english-portal',
          label: 'İngilizce Portalı (5. ÇYD)',
          icon: Globe,
          desc: '8 tema, kelime, hikâye & oyunlar',
        },
        {
          id: 'videos',
          label: 'Video Ders Kütüphanesi',
          icon: PlayCircle,
          desc: 'Konu anlatımları & ders notları',
        },
        {
          id: 'dictionary',
          label: 'Türkçe Sözlük (TDK)',
          icon: BookOpen,
          desc: 'Kelime, atasözü ve deyimler',
        },
      ],
    },
    {
      title: 'Sınav & Ölçme',
      items: [
        {
          id: 'meb-exams',
          label: '1. & 2. Dönem Yazılılar',
          icon: FileCheck,
          desc: '28 paket açık uçlu yazılı & sözlü',
        },
        {
          id: 'bursluluk',
          label: 'Bursluluk (İOKBS) Denemesi',
          icon: ClipboardCheck,
          desc: 'Optik formlu süreli deneme',
        },
        {
          id: 'quiz',
          label: 'Soru Bankası & Test Çöz',
          icon: HelpCircle,
          desc: 'Konu testi & fotoğraftan çözüm',
        },
        {
          id: 'mistakes',
          label: 'Akıllı Hata Defterim',
          icon: BookMarked,
          countBadge:
            dueMistakeCount > 0
              ? `${dueMistakeCount}`
              : mistakeNotes.length > 0
              ? `${mistakeNotes.length}`
              : null,
          desc: 'Yanlış sorular & aralıklı tekrar',
        },
        {
          id: 'speech-studio',
          label: 'Konuşma & Dinleme Stüdyosu',
          icon: Headphones,
          desc: 'Türkçe sözlü & İngilizce dinleme',
        },
      ],
    },
    {
      title: 'Laboratuvar & Uygulama',
      items: [
        {
          id: 'simulations',
          label: 'Fen & Matematik 3D Lab',
          icon: FlaskConical,
          desc: '3D Geometri, Madde, Güneş–Ay & Devre',
        },
        {
          id: 'turkey-spelling',
          label: 'Harita & Yazım Dedektifi',
          icon: Compass,
          desc: '7 Bölge Türkiye Haritası & TDK oyunu',
        },
        {
          id: 'coding',
          label: 'Kodlama Laboratuvarı',
          icon: Terminal,
          desc: 'Python 3.11, JS & HTML editörü',
        },
        {
          id: 'data-lab',
          label: 'SQL & Grafik Laboratuvarı',
          icon: Database,
          desc: 'SQLite sorguları & veri analizi',
        },
        {
          id: 'games',
          label: 'Eğitici Oyunlar & Oxford',
          icon: Gamepad2,
          desc: 'Oxford kelime, matematik & hafıza',
        },
        {
          id: 'live-arena',
          label: 'Canlı Bilgi Arenası',
          icon: Zap,
          desc: 'Oda kodu ile çok oyunculu yarışma',
        },
      ],
    },
    {
      title: 'Çalışma Araçları & Rehberlik',
      items: [
        {
          id: 'live-classroom',
          label: 'Birebir Canlı Derslik',
          icon: Video,
          desc: 'Adım adım ders asistanı & tahta',
        },
        {
          id: 'voice-mode',
          label: 'Sesli Ders Asistanı',
          icon: Mic,
          desc: 'Mikrofon ile sesli soru & cevap',
        },
        {
          id: 'schedule',
          label: 'Haftalık Ders Planı',
          icon: Calendar,
          desc: 'Sürükle-bırak haftalık takvim',
        },
        {
          id: 'study-tools',
          label: 'Odak & Pomodoro Araçları',
          icon: Clock,
          desc: 'Pomodoro, ambiyans & kartlar',
        },
        {
          id: 'mind-map',
          label: 'Zihin Haritası Stüdyosu',
          icon: Network,
          desc: 'Kazanım & kavram haritaları',
        },
        {
          id: 'whiteboard',
          label: 'Sanal Çizim Tahtası',
          icon: PenTool,
          desc: 'Formül çizimi ve karalama',
        },
        {
          id: 'files',
          label: 'Dosya Arşivi',
          icon: FolderOpen,
          desc: 'Çalışma kâğıdı özetleme & test',
        },
      ],
    },
    {
      title: 'Sınıf, Gelişim & Kurumsal',
      items: [
        {
          id: 'classrooms',
          label: 'Sınıflar, Ödev & Düello',
          icon: Users,
          desc: 'Sınıf kodu, lig & 5 soruluk düello',
        },
        {
          id: 'google-classroom',
          label: 'Google Classroom',
          icon: GraduationCap,
          desc: 'Sınıflar, ödevler & materyaller',
        },
        {
          id: 'parent-teacher',
          label: 'Veli/Öğretmen & A/B Yazılı',
          icon: BarChart3,
          desc: 'Kazanım analitiği & yazılı üretimi',
        },
        {
          id: 'badges',
          label: 'Başarı Paneli & Rozetler',
          icon: Award,
          countBadge: user && user.badges.length > 0 ? `${user.badges.length}` : null,
          desc: 'XP, seviye, görevler ve sıralama',
        },
        {
          id: 'goals-cert',
          label: 'Hedefler, Günlük & Sertifika',
          icon: Target,
          desc: 'Çalışma grafiği & A4 başarı belgesi',
        },
        {
          id: 'blog',
          label: 'EduWiki Blog',
          icon: Newspaper,
          desc: 'Maarif Modeli & sınav rehberleri',
        },
        {
          id: 'articles',
          label: 'Kütüphane & Makaleler',
          icon: BookOpenCheck,
          desc: 'Çalışma teknikleri ve rehberlik',
        },
        {
          id: 'support',
          label: 'Destek Merkezi',
          icon: LifeBuoy,
          desc: 'Sık sorulan sorular & talep takibi',
        },
        {
          id: 'about-us',
          label: 'Hakkımızda',
          icon: Info,
          desc: 'Vizyon, Maarif Modeli & Kurumsal',
        },
        {
          id: 'legal',
          label: 'Gizlilik & Kullanım Şartları',
          icon: ShieldCheck,
          desc: 'Gizlilik politikası, şartlar ve KVKK',
        },
      ],
    },
  ];

  const handleSelect = (id: string) => {
    setActiveTab(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden animate-in fade-in"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 flex flex-col justify-between border-r border-slate-200/80 bg-white/95 p-3 backdrop-blur-md transition-all duration-300 dark:border-slate-800 dark:bg-slate-900/95 lg:static lg:h-full lg:overflow-y-auto lg:shrink-0 ${
          mobileOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:translate-x-0'
        } ${collapsed ? 'lg:w-20' : 'lg:w-68'}`}
      >
        <div className="space-y-3 overflow-y-auto pr-0.5">
          {/* Mobile Close Button & Desktop Collapse Toggle */}
          <div className="flex items-center justify-between pb-1 px-1">
            <span className={`text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 ${collapsed ? 'lg:hidden' : ''}`}>
              Derslik Menüsü
            </span>

            {/* Mobile close button */}
            <button
              onClick={onCloseMobile}
              className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Desktop collapse/expand toggle */}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden lg:flex items-center justify-center rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition"
              title={collapsed ? 'Genişlet' : 'Daralt'}
            >
              {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          </div>

          {/* Sınıf Seviyesi Durum Kartı (Expanded Only) */}
          {!collapsed && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span>Aktif Müfredat</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">Maarif Modeli</span>
              </div>
              <div className="mt-0.5 font-bold text-slate-800 dark:text-slate-100 text-xs">
                {user?.classGrade
                  ? user.classGrade
                  : gradeLevel === 'ilkokul'
                  ? 'İlkokul (1-4. Sınıf)'
                  : gradeLevel === 'ortaokul'
                  ? '5. Sınıf (Maarif Modeli)'
                  : 'Lise (9-12. Sınıf)'}
              </div>
            </div>
          )}

          {/* Grouped Navigation Links */}
          <nav className="space-y-4">
            {menuGroups.map((group) => (
              <div key={group.title} className="space-y-0.5">
                {!collapsed && (
                  <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {group.title}
                  </div>
                )}
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item.id)}
                      title={collapsed ? item.label : undefined}
                      className={`group flex w-full items-center rounded-xl transition-all ${
                        collapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2 text-left'
                      } ${
                        isActive
                          ? 'bg-rose-600 text-white shadow-sm font-bold'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      <div className={`flex items-center gap-2.5 min-w-0 ${collapsed ? 'justify-center' : ''}`}>
                        <Icon
                          className={`h-4 w-4 transition-transform group-hover:scale-105 shrink-0 ${
                            isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400 group-hover:text-rose-600 dark:group-hover:text-rose-400'
                          }`}
                        />
                        {!collapsed && (
                          <div className="overflow-hidden">
                            <div className="leading-tight text-xs font-semibold truncate">{item.label}</div>
                            <div
                              className={`text-[10px] truncate ${
                                isActive ? 'text-rose-100' : 'text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              {item.desc}
                            </div>
                          </div>
                        )}
                      </div>

                      {!collapsed && (
                        <div className="flex items-center gap-1 shrink-0">
                          {item.countBadge && (
                            <span
                              className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                                isActive
                                  ? 'bg-white/20 text-white'
                                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                              }`}
                            >
                              {item.countBadge}
                            </span>
                          )}
                          <ChevronRight
                            className={`h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100 ${
                              isActive ? 'opacity-100 text-white' : 'text-slate-400'
                            }`}
                          />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Focus Mode & Quick Settings Card */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
          {!collapsed ? (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/50">
              <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-rose-600" />
                  <span>Çalışma Modu</span>
                </span>
                <button
                  onClick={() => setIsSettingsOpen(true)}
                  className="rounded-md p-1 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition"
                  title="Derslik & Ses Ayarları"
                >
                  <Sliders className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                </button>
              </div>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                Dikkat dağıtıcıları gizleyerek tam ekran odak moduna geçebilirsin.
              </p>
              <button
                onClick={enterFocusMode}
                className="mt-2.5 w-full flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 py-1.5 text-[11px] font-bold text-white transition"
              >
                <Maximize2 className="h-3 w-3" />
                <span>Odak Modunu Aç</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5">
              <button
                onClick={enterFocusMode}
                className="flex w-full items-center justify-center rounded-xl p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                title="Odak Modu"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="flex w-full items-center justify-center rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                title="EduWiki Ayarları"
              >
                <Sliders className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
