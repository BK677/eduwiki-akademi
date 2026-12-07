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

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activeTab, setActiveTab, user, gradeLevel, setIsSettingsOpen, enterFocusMode, mistakeNotes, dueMistakeCount } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Genel Bakış',
      icon: LayoutDashboard,
      badge: null,
      desc: 'Derslik ana paneli',
    },
    {
      id: 'unit-explorer',
      label: '5. Sınıf Maarif Üniteleri',
      icon: BookOpen,
      badge: 'MAARİF',
      badgeColor: 'bg-blue-600 text-white font-bold',
      desc: 'Yeni müfredat tema ve kazanımları',
    },
    {
      id: 'meb-exams',
      label: '1. & 2. Dönem Yazılılar',
      icon: FileCheck,
      badge: '28 PAKET',
      badgeColor: 'bg-rose-600 text-white font-bold',
      desc: 'Tüm dersler açık uçlu yazılı & sözlü',
    },
    {
      id: 'bursluluk',
      label: 'Bursluluk (İOKBS) Denemesi',
      icon: ClipboardCheck,
      badge: 'OPTİK FORM',
      badgeColor: 'bg-indigo-600 text-white font-bold',
      desc: 'Süreli deneme, 3Y 1D net & puan',
    },
    {
      id: 'mistakes',
      label: 'Akıllı Hata Defterim',
      icon: BookMarked,
      badge: dueMistakeCount > 0 ? `${dueMistakeCount} TEKRAR` : mistakeNotes.length > 0 ? `${mistakeNotes.length} KAYIT` : 'ARALIKLI',
      badgeColor: dueMistakeCount > 0 ? 'bg-rose-600 text-white font-bold' : 'bg-amber-500 text-white font-bold',
      desc: 'Yanlış sorular & aralıklı tekrar',
    },
    {
      id: 'simulations',
      label: 'Fen & Matematik 3D Lab',
      icon: FlaskConical,
      badge: '3D DENEY',
      badgeColor: 'bg-cyan-600 text-white font-bold',
      desc: '3D Geometri, Madde, Güneş–Ay & Devre',
    },
    {
      id: 'turkey-spelling',
      label: 'Harita & Yazım Dedektifi',
      icon: Compass,
      badge: 'SOSYAL+TR',
      badgeColor: 'bg-emerald-600 text-white font-bold',
      desc: '7 Bölge Türkiye Haritası & TDK Oyunu',
    },
    {
      id: 'dictionary',
      label: 'Türkçe Sözlük (TDK)',
      icon: BookOpen,
      badge: 'TDK',
      badgeColor: 'bg-rose-600 text-white font-bold',
      desc: 'Kelimeler, atasözleri ve deyimler',
    },
    {
      id: 'files',
      label: 'Dosya Arşivi + AI',
      icon: FolderOpen,
      badge: 'GEMINI',
      badgeColor: 'bg-indigo-600 text-white font-bold',
      desc: 'Yükle, özetle & 5 soruluk test çıkar',
    },
    {
      id: 'google-classroom',
      label: 'Google Classroom',
      icon: GraduationCap,
      badge: 'GOOGLE',
      badgeColor: 'bg-emerald-600 text-white font-bold',
      desc: 'Sınıflar, ödevler, duyurular & materyaller',
    },
    {
      id: 'classrooms',
      label: 'Sınıflar, Ödev & Düello',
      icon: Users,
      badge: 'LİG & KOD',
      badgeColor: 'bg-gradient-to-r from-indigo-600 to-rose-600 text-white font-black',
      desc: 'Sınıf kodu paylaşımı, lig & 5 soruluk düello',
    },
    {
      id: 'articles',
      label: 'EduWiki Kütüphane / Makaleler',
      icon: BookOpenCheck,
      badge: null,
      desc: 'Sınav taktikleri, rehberlik & AI makaleleri',
    },
    {
      id: 'voice-mode',
      label: 'Sesli Etkileşim',
      icon: Mic,
      badge: 'SESLİ',
      badgeColor: 'bg-purple-600 text-white',
      desc: 'Web Speech ile sesli soru & cevap',
    },
    {
      id: 'live-classroom',
      label: 'Canlı Ders Simülasyonu',
      icon: Video,
      badge: 'CANLI',
      badgeColor: 'bg-red-600 text-white',
      desc: 'Birebir AI Öğretmen & Tahta',
    },
    {
      id: 'schedule',
      label: 'Haftalık Ders Planı',
      icon: Calendar,
      badge: 'PLAN',
      badgeColor: 'bg-amber-500 text-white',
      desc: 'Sürükle-bırak haftalık takvim',
    },
    {
      id: 'videos',
      label: 'YouTube Video Dersler',
      icon: PlayCircle,
      badge: null,
      desc: 'Konu anlatımları & not alma',
    },
    {
      id: 'coding',
      label: 'Kodlama Laboratuvarı',
      icon: Terminal,
      badge: 'KOD',
      badgeColor: 'bg-indigo-600 text-white',
      desc: 'Python & JS kod editörü',
    },
    {
      id: 'quiz',
      label: 'Soru Sor & Test Çöz',
      icon: HelpCircle,
      badge: '5 Soru',
      badgeColor: 'bg-emerald-600 text-white',
      desc: 'Otomatik test & soru çözümü',
    },
    {
      id: 'live-arena',
      label: 'Canlı Bilgi Arenası (Kahoot)',
      icon: Zap,
      badge: 'CANLI WS',
      badgeColor: 'bg-violet-600 text-white font-bold',
      desc: 'Oda kodu ile çok oyunculu yarışma',
    },
    {
      id: 'games',
      label: 'Eğitici Oyunlar & Oxford',
      icon: Gamepad2,
      badge: 'OXFORD',
      badgeColor: 'bg-indigo-600 text-white font-bold',
      desc: 'Oxford İngilizce, Matematik & Hafıza',
    },
    {
      id: 'badges',
      label: 'Dinamik Başarı Paneli',
      icon: Award,
      badge: user ? `${user.badges.length} Rozet` : null,
      badgeColor: 'bg-amber-500 text-white font-bold',
      desc: 'Puanlar, seviye, görevler ve sıralama',
    },
    {
      id: 'goals-cert',
      label: 'Hedefler, Günlük & Sertifika',
      icon: Target,
      badge: 'A4 BELGE',
      badgeColor: 'bg-amber-500 text-slate-950 font-bold',
      desc: 'Çalışma grafiği, günlük & A4 sertifika',
    },
    {
      id: 'study-tools',
      label: 'Çalışma Araçları',
      icon: Clock,
      badge: null,
      desc: 'Pomodoro, Ambiyans & Flashcard',
    },
    {
      id: 'whiteboard',
      label: 'Sanal Çizim Tahtası',
      icon: PenTool,
      badge: null,
      desc: 'Formül çizimi ve karalama',
    },
    {
      id: 'speech-studio',
      label: 'Konuşma & Dinleme Stüdyosu',
      icon: Headphones,
      badge: 'SINAV',
      badgeColor: 'bg-rose-600 text-white font-bold',
      desc: 'Türkçe sözlü, İngilizce dinleme & telaffuz',
    },
    {
      id: 'mind-map',
      label: 'Zihin Haritası & Kazanım Ağacı',
      icon: Network,
      badge: 'GÖRSEL',
      badgeColor: 'bg-indigo-600 text-white font-bold',
      desc: 'Sürüklenebilir ünite kavram haritaları',
    },
    {
      id: 'parent-teacher',
      label: 'Veli/Öğretmen & A/B Yazılı',
      icon: BarChart3,
      badge: 'VELİ/ÖĞR',
      badgeColor: 'bg-emerald-600 text-white font-bold',
      desc: 'Kazanım analitiği & A/B grubu yazılı üretimi',
    },
    {
      id: 'data-lab',
      label: 'SQL & Grafik Laboratuvarı',
      icon: Database,
      badge: 'SQL+GRAFİK',
      badgeColor: 'bg-cyan-600 text-white font-bold',
      desc: 'SQLite sorguları, ortalama, ranj & grafikler',
    },
    {
      id: 'english-portal',
      label: 'İngilizce Portalı (ingilizce.)',
      icon: Globe,
      badge: '5. ÇYD',
      badgeColor: 'bg-violet-600 text-white font-bold',
      desc: 'Çoklu Yabancı Dil 8 tema, oyun, video & testler',
    },
    {
      id: 'blog',
      label: 'EduWiki Blog',
      icon: Newspaper,
      badge: 'REHBER',
      badgeColor: 'bg-rose-600 text-white font-bold',
      desc: 'Maarif Modeli, sınav ve çalışma yazıları',
    },
    {
      id: 'support',
      label: 'Destek Merkezi',
      icon: LifeBuoy,
      badge: 'YARDIM',
      badgeColor: 'bg-teal-600 text-white font-bold',
      desc: 'Sık sorulan sorular & talep takibi',
    },
    {
      id: 'about-us',
      label: 'Hakkımızda',
      icon: Info,
      badge: 'BİZ KİMİZ',
      badgeColor: 'bg-gradient-to-r from-rose-500 to-indigo-600 text-white font-black',
      desc: 'Vizyon, Maarif Modeli & AI Studio',
    },
    {
      id: 'legal',
      label: 'Gizlilik & Kullanım Şartları',
      icon: ShieldCheck,
      badge: 'KVKK',
      badgeColor: 'bg-emerald-600 text-white font-bold',
      desc: 'Gizlilik politikası, şartlar ve KVKK',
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
        <div className="space-y-3 overflow-y-auto">
          {/* Mobile Close Button & Desktop Collapse Toggle */}
          <div className="flex items-center justify-between pb-1 px-1">
            <span className={`text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 ${collapsed ? 'lg:hidden' : ''}`}>
              Menü & Derslik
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
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span>AKTİF MÜFREDAT</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">Maarif Modeli</span>
              </div>
              <div className="mt-1 font-bold text-slate-800 dark:text-slate-100 text-xs">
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

          {/* Navigation Links */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  title={collapsed ? item.label : undefined}
                  className={`group flex w-full items-center rounded-2xl transition-all ${
                    collapsed ? 'justify-center p-3' : 'justify-between px-3 py-2.5 text-left'
                  } ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25 font-bold'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
                    <Icon
                      className={`h-4.5 w-4.5 transition-transform group-hover:scale-110 shrink-0 ${
                        isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400 group-hover:text-blue-600'
                      }`}
                    />
                    {!collapsed && (
                      <div className="overflow-hidden">
                        <div className="leading-tight text-xs font-bold truncate">{item.label}</div>
                        <div
                          className={`text-[10px] truncate ${
                            isActive ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {item.desc}
                        </div>
                      </div>
                    )}
                  </div>

                  {!collapsed && (
                    <div className="flex items-center gap-1 shrink-0">
                      {item.badge && (
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ${
                            isActive ? 'bg-white/20 text-white' : item.badgeColor || 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {item.badge}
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
          </nav>
        </div>

        {/* Bottom AI Tip Card / Quick Settings */}
        <div className="pt-2">
          {!collapsed ? (
            <div className="rounded-2xl border border-indigo-200/60 bg-gradient-to-br from-indigo-50/80 to-blue-50/80 p-3 text-xs dark:border-indigo-900/50 dark:from-indigo-950/40 dark:to-blue-950/40">
              <div className="flex items-center justify-between font-bold text-indigo-700 dark:text-indigo-300">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>EduWiki Asistan</span>
                </span>
                <button
                  onClick={() => setIsSettingsOpen(true)}
                  className="rounded-md p-1 hover:bg-indigo-100 dark:hover:bg-indigo-900 transition"
                  title="Ayarlar"
                >
                  <Sliders className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                </button>
              </div>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                Web Speech ile sesli soru sorabilir, haftalık takvimde derslerini planlayabilirsin!
              </p>
              <button
                onClick={enterFocusMode}
                className="mt-2.5 w-full flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 py-1.5 text-[11px] font-black text-white shadow-xs transition"
              >
                <Maximize2 className="h-3 w-3" />
                <span>Odak Modunu Aç</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5">
              <button
                onClick={enterFocusMode}
                className="flex w-full items-center justify-center rounded-2xl p-2 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition"
                title="Odak Modu"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="flex w-full items-center justify-center rounded-2xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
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
