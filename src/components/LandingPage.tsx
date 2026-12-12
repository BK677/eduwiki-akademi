import React, { useState, lazy, Suspense } from 'react';
import { useApp, GlobalSearchIntent } from '../context/AppContext';
import heroClassroomImg from '../assets/images/hero_eduwiki_classroom_1797063204723.jpg';
import maarifWorkspaceImg from '../assets/images/maarif_science_workspace_1797063204383.jpg';
import {
  Play,
  PlayCircle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Building2,
  ShieldCheck,
  Mic,
  Calendar,
  Code2,
  Brain,
  X,
  BookOpenCheck,
  Clock,
  FileText,
  Star,
  Compass,
  Menu,
  BookOpen,
  Layers,
  Award,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { CURATED_ARTICLES } from '../data/articlesData';
import { Article } from '../types';
import type { LegalDocTab } from './legal/LegalDocsView';
import { BrandLogo } from './BrandLogo';

const ArticleReaderModal = lazy(() =>
  import('./articles/ArticleReaderModal').then((m) => ({ default: m.ArticleReaderModal }))
);
const LegalDocsModal = lazy(() =>
  import('./legal/LegalDocsView').then((m) => ({ default: m.LegalDocsModal }))
);

export const LandingPage: React.FC = () => {
  const { openAuthModal, login, hydrateAuthSession, showToast, setActiveTab, triggerSearchNavigation } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePreviewGrade, setActivePreviewGrade] = useState<'ilkokul' | 'ortaokul' | 'lise'>('ortaokul');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [classesDropdownOpen, setClassesDropdownOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [articleCategoryFilter, setArticleCategoryFilter] = useState<string>('Tümü');
  const [isQuickEntering, setIsQuickEntering] = useState(false);
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<LegalDocTab>('privacy');

  const openLegalDoc = (tab: LegalDocTab) => {
    setLegalModalTab(tab);
    setLegalModalOpen(true);
  };

  const handleQuickDemoEnter = async (
    payload: {
      email: string;
      name: string;
      avatar?: string;
      gradeLevel?: 'ilkokul' | 'ortaokul' | 'lise';
      classGrade?: string;
      schoolName?: string;
      targetExam?: string;
      xp?: number;
      badges?: string[];
      isGoogleUser?: boolean;
    },
    targetTab?: string,
    toastMsg?: string,
    searchIntent?: Omit<GlobalSearchIntent, 'timestamp'>
  ) => {
    if (isQuickEntering) return;
    setIsQuickEntering(true);
    try {
      const res = await fetch('/api/auth/demo-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'ogrenci',
          schoolLevel: payload.gradeLevel || 'ortaokul',
          ...payload,
        }),
      });
      if (!res.ok) throw new Error('DEMO_LOGIN_FAILED');
      const data = await res.json();
      hydrateAuthSession(data.token, data, toastMsg);
      if (targetTab) {
        if (searchIntent) {
          triggerSearchNavigation(targetTab, searchIntent);
        } else {
          setActiveTab(targetTab);
        }
      }
    } catch {
      login({
        ...payload,
        role: 'ogrenci',
        schoolLevel: payload.gradeLevel || 'ortaokul',
      });
      if (targetTab) {
        if (searchIntent) {
          triggerSearchNavigation(targetTab, searchIntent);
        } else {
          setActiveTab(targetTab);
        }
      }
      if (toastMsg) {
        showToast(toastMsg, 'success');
      }
    } finally {
      setIsQuickEntering(false);
    }
  };

  const gradeToneExamples = {
    ilkokul: {
      title: 'İlkokul Anlatımı (3. Sınıf · Fen Bilimleri)',
      levelTag: 'İlkokul (1–4. Sınıf)',
      toneDesc: 'Somut benzetmeler, hikâyeleştirilmiş anlatım ve temel kavram keşfi:',
      quote:
        '“Elindeki topu yukarı attığında görünmez bir çekim kuvveti onu Dünya’nın merkezine doğru geri çağırır. Kütle bir cismin değişmeyen madde miktarıdır; ağırlık ise Dünya’nın o cisme uyguladığı çekim kuvvetidir.”',
      borderClass: 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20',
    },
    ortaokul: {
      title: '5. Sınıf Türkiye Yüzyılı Maarif Modeli (Fen & Matematik)',
      levelTag: 'Ortaokul (5–8. Sınıf / LGS)',
      toneDesc: 'Beceri temelli açıklama, yazılı çözüm basamakları ve günlük yaşam bağlantısı:',
      quote:
        '“Kütle evrenin her yerinde sabit kalır ve eşit kollu terazi ile ölçülür (kg). Ağırlık ise yer çekimine bağlı bir kuvvettir ve dinamometre ile ölçülür (Newton). Açık uçlu yazılı sorularında hem birimi hem de gerekçeyi mutlaka yazmalısın.”',
      borderClass: 'border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20',
    },
    lise: {
      title: 'Lise Anlatımı (12. Sınıf · YKS / AYT Odaklı)',
      levelTag: 'Lise (9–12. Sınıf / YKS)',
      toneDesc: 'Akademik formüller, vektörel analiz ve derinlemesine problem çözümü:',
      quote:
        '“Newton’un Evrensel Kütleçekim Kanunu F = G·(m₁·m₂)/r² bağıntısıyla ifade edilir. Merkezi kuvvet alanında potansiyel enerji değişimi hesaplanırken referans düzleminin sonsuz kabul edildiğini ve skaler korunum ilkelerini dikkatle uygulamalısın.”',
      borderClass: 'border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/20',
    },
  };

  const faqs = [
    {
      q: 'EduWiki Akademi MEB Türkiye Yüzyılı Maarif Modeline uyumlu mu?',
      a: 'Evet. 5. Sınıf Türkiye Yüzyılı Maarif Modelindeki tüm 7 dersin tema, ünite ve kazanım çerçeveleri ile 1. ve 2. dönem yazılı senaryoları platforma tam entegredir. İlkokul (1–4) ve Lise (9–12) kademeleri de seçilebilir durumdadır.',
    },
    {
      q: 'Platformdaki kişisel çalışma rehberi nasıl çalışır?',
      a: 'Öğrencinin seçtiği sınıf kademesine göre anlatım dilini ve soru zorluğunu otomatik olarak uyarlar. Hızlı tekrar, adım adım çözüm veya derin analiz modlarıyla takıldığın sorularda ipucu vererek gerçek öğrenmeyi destekler.',
    },
    {
      q: 'Kişisel Dosya Arşivi ile hangi dokümanları saklayabilirim?',
      a: 'Ders notu, ödev veya çalışma kâğıdı olarak PDF, Word (.doc/.docx), Görsel (PNG, JPG, WEBP) ve Ses (MP3, WAV, M4A) dosyalarını yükleyebilir, tarayıcıda önizleyip özel bağlantıyla paylaşabilir veya özet çıkarabilirsiniz.',
    },
    {
      q: 'Haftalık Sürükle-Bırak Ders Çalışma Takvimi nasıl kullanılır?',
      a: 'Pazartesi’den Pazar’a tüm çalışma görevlerinizi sürükleyip günler arasında taşıyabilir, eksik konularınıza göre tek tıkla dengeli bir haftalık çalışma programı oluşturabilirsiniz.',
    },
    {
      q: 'MEB Yazılı Provaları ve Bursluluk (İOKBS) Denemeleri ücretsiz mi?',
      a: 'Evet. 1. ve 2. dönem açık uçlu yazılı provaları, sözlü sınav pratikleri, optik formlu İOKBS denemesi, Türkçe Sözlük (TDK) ve EduWiki Blog rehberleri tüm öğrencilere ücretsiz olarak sunulmaktadır.',
    },
  ];

  const pillars = [
    {
      kicker: 'Sesli Öğrenme',
      title: 'Sesli Soru-Cevap & Konuşma Stüdyosu',
      desc: 'Mikrofonla sesli sorular sorun, Türkçe sözlü anlatım ve İngilizce telaffuz pratikleriyle akıcı konuşma becerinizi geliştirin.',
      icon: Mic,
      iconTone: 'bg-rose-50 text-[#e11d48] dark:bg-rose-950/50 dark:text-rose-400',
    },
    {
      kicker: 'Zaman Yönetimi',
      title: 'Sürükle-Bırak Haftalık Ders Takvimi',
      desc: 'Pazartesi’den Pazar’a 7 günlük etkileşimli çalışma planı. Hedeflerinize ve eksik konularınıza göre dengeli programlar oluşturun.',
      icon: Calendar,
      iconTone: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400',
    },
    {
      kicker: 'Kişisel Rehberlik',
      title: 'Kademeye Uygun Akıllı Ders Asistanı',
      desc: 'Hızlı özet, adım adım soru çözümü ve derin kavram analizi modlarıyla sınıf düzeyinize uygun birebir rehberlik alın.',
      icon: Brain,
      iconTone: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400',
    },
    {
      kicker: 'Ölçme & Tekrar',
      title: 'Kazanım Testleri & Akıllı Hata Defteri',
      desc: 'Her şıkkın çözüm mantığını gösteren 5 soruluk kazanım testlerini çözün; yanlış sorularınızı aralıklı tekrar sistemiyle pekiştirin.',
      icon: CheckCircle2,
      iconTone: 'bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-400',
    },
    {
      kicker: 'Uygulamalı Eğitim',
      title: 'Kodlama, SQL & 3D Fen Laboratuvarı',
      desc: 'Python, JavaScript ve SQLite sorgularını canlı çalıştırın; 3D Güneş–Dünya–Ay, kesir, açı ölçer ve dinamometre deneylerini inceleyin.',
      icon: Code2,
      iconTone: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-400',
    },
    {
      kicker: 'Sınav Hazırlığı',
      title: 'MEB Yazılılar & Bursluluk Denemeleri',
      desc: '1. ve 2. dönem açık uçlu yazılı provaları, puanlama rubrikleri, optik formlu İOKBS denemesi ve başarı rozetleriyle hedeflerinize ulaşın.',
      icon: Award,
      iconTone: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
    },
  ];

  const testimonials = [
    {
      name: 'Kadir K.',
      role: '5. Sınıf Öğrencisi · İstanbul',
      metric: 'Matematik ve Fen Başarısı',
      comment:
        'Takıldığım matematik sorularını sesli sorduğumda adım adım mantığını anlatıyor. Makaleler bölümündeki sınav turlama tekniği deneme netlerimi belirgin şekilde artırdı.',
    },
    {
      name: 'Duygu Yılmaz',
      role: 'Fen Bilimleri Zümre Başkanı',
      metric: 'Maarif Modeli Sınıf Uygulaması',
      comment:
        'Türkiye Yüzyılı Maarif Modelinin beceri temelli kazanımlarına bu kadar özenle hazırlanmış bir platform görmek sevindirici. Öğrencilerime haftalık tekrar için öneriyorum.',
    },
    {
      name: 'Mehmet B.',
      role: 'Veli · Ankara',
      metric: 'Düzenli Çalışma Alışkanlığı',
      comment:
        'Kızımın dikkatini dağıtmadan 25 dakikalık Pomodoro bloklarıyla ders çalışması ve kodlama alıştırmaları yapması okul motivasyonunu çok yükseltti.',
    },
    {
      name: 'Zeynep S.',
      role: '8. Sınıf LGS Öğrencisi',
      metric: '32 Günlük Çalışma Serisi',
      comment:
        'LGS Fen ve Paragraf yeni nesil soruları çok kaliteli. Her sorudan sonra yanlış şıkların neden çeldirici olduğunu görmek dikkatsizlik hatalarımı azalttı.',
    },
    {
      name: 'Emre T.',
      role: '11. Sınıf Sayısal Öğrencisi',
      metric: 'Algoritma ve Geometri',
      comment:
        'Kodlama laboratuvarında Python alıştırmaları yapıp anında çıktı görmek ve karatahtada fizik sorularını çizerek çalışmak çok pratik.',
    },
    {
      name: 'Ahmet Kaya',
      role: 'Matematik Öğretmeni',
      metric: 'Sınıf İçi Etkileşim',
      comment:
        'Açık uçlu yazılı senaryolarının ve puanlama rubriklerinin kalitesi çok yüksek. Derslerimde akıllı tahtaya yansıtıp öğrencilerle birlikte çözüyoruz.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 font-sans transition-colors">
      {/* 1. CLEAN 3-ZONE TOP BAR (NO SEARCH BAR ON LANDING SCREEN) */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-8">
          {/* ZONE 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="cursor-pointer whitespace-nowrap shrink-0 text-left"
          >
            <BrandLogo variant="header" />
          </button>

          {/* ZONE 2: 5 Clean Single-Line Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <div className="relative">
              <button
                type="button"
                onClick={() => setClassesDropdownOpen(!classesDropdownOpen)}
                className="flex items-center gap-1 hover:text-[#e11d48] transition-colors py-2 whitespace-nowrap shrink-0"
              >
                <span>Sınıflar</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>

              {classesDropdownOpen && (
                <div className="absolute top-full left-0 mt-1.5 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900 z-50">
                  <button
                    type="button"
                    onClick={() => {
                      setActivePreviewGrade('ilkokul');
                      setClassesDropdownOpen(false);
                      document.getElementById('sinif-kesfet')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      İlkokul (1, 2, 3, 4. Sınıf)
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">Temel okuryazarlık ve somut öğrenme</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePreviewGrade('ortaokul');
                      setClassesDropdownOpen(false);
                      document.getElementById('sinif-kesfet')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                  >
                    <div className="text-xs font-bold text-[#e11d48]">
                      Ortaokul (5–8. Sınıf / Maarif & LGS)
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">5. Sınıf Maarif Modeli & LGS hazırlık</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePreviewGrade('lise');
                      setClassesDropdownOpen(false);
                      document.getElementById('sinif-kesfet')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      Lise (9–12. Sınıf / YKS)
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">TYT & AYT derinlemesine konu analizi</div>
                  </button>
                </div>
              )}
            </div>

            <a
              href="/dersler"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('unit-explorer');
              }}
              className="hover:text-[#e11d48] transition-colors whitespace-nowrap shrink-0"
            >
              Dersler
            </a>

            <a
              href="/yazililar"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('meb-exams');
              }}
              className="hover:text-[#e11d48] transition-colors whitespace-nowrap shrink-0"
            >
              Yazılı Provaları
            </a>

            <a
              href="/ingilizce"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('english-portal');
              }}
              className="hover:text-[#e11d48] transition-colors whitespace-nowrap shrink-0"
            >
              İngilizce Portalı
            </a>

            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('blog');
              }}
              className="hover:text-[#e11d48] transition-colors whitespace-nowrap shrink-0"
            >
              Blog
            </a>
          </nav>

          {/* ZONE 3: Primary Account Actions */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="hidden sm:inline-flex items-center px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white transition whitespace-nowrap shrink-0"
            >
              Giriş Yap
            </button>

            <button
              type="button"
              onClick={() => openAuthModal('role_select')}
              className="rounded-xl bg-[#e11d48] hover:bg-rose-700 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-xs transition whitespace-nowrap shrink-0"
            >
              Ücretsiz Başla
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 dark:border-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
              aria-label="Menü"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-3 shadow-xl">
            <div className="grid grid-cols-3 gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              {(['ilkokul', 'ortaokul', 'lise'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setActivePreviewGrade(g);
                    setMobileMenuOpen(false);
                    document.getElementById('sinif-kesfet')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`p-2 text-center rounded-xl text-xs font-bold transition ${
                    activePreviewGrade === g
                      ? 'bg-[#e11d48] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {g === 'ilkokul' ? 'İlkokul' : g === 'ortaokul' ? 'Ortaokul' : 'Lise'}
                </button>
              ))}
            </div>

            <div className="flex flex-col space-y-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('unit-explorer');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-left"
              >
                <span>Dersler ve Üniteler</span>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('meb-exams');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-left"
              >
                <span>MEB Yazılı Provaları</span>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('english-portal');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-left"
              >
                <span>İngilizce Portalı (5. Sınıf ÇYD)</span>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('dictionary');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-left"
              >
                <span>Türkçe Sözlük (TDK)</span>
                <span className="text-[11px] text-slate-400">Açık Erişim</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('blog');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-left"
              >
                <span>EduWiki Blog</span>
                <span className="text-[11px] text-slate-400">Rehberler</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('support');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 text-left"
              >
                <span>Destek Merkezi</span>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => {
                  openAuthModal('login');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-left sm:hidden"
              >
                <span>Giriş Yap</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. HERO SECTION */}
      <section className="px-4 sm:px-6 pt-8 pb-12 lg:py-16">
        <div className="max-w-7xl mx-auto">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-10 lg:p-14 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Column: Editorial Headline, Value Prop, CTAs, Metrics */}
              <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
                <div className="space-y-5">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span>2026–2027 Eğitim Öğretim Yılı</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#e11d48]">Türkiye Yüzyılı Maarif Modeli</span>
                  </div>

                  <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-slate-950 dark:text-white leading-[1.1] text-balance">
                    Okul hayatın boyunca güvenilir öğrenme rehberin.
                  </h1>

                  <p className="text-base sm:text-[17px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                    İlkokuldan liseye tüm kademelerde MEB müfredatına uyumlu konu anlatımları, 1. ve 2. dönem yazılı provaları, 3D fen laboratuvarı ve kişiselleştirilmiş çalışma araçları tek platformda.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickDemoEnter(
                          {
                            name: 'Demo Öğrenci',
                            email: 'ogrenci@eduwiki.org',
                            avatar: '🎓',
                            gradeLevel: 'ortaokul',
                            classGrade: '5. Sınıf (Maarif Modeli)',
                            schoolName: 'Cumhuriyet Ortaokulu',
                            targetExam: '5. Sınıf Maarif Modeli & Yazılılar',
                          },
                          'dashboard',
                          '5. Sınıf Maarif Modeli Dersliğine hoş geldin!'
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-[#e11d48] hover:bg-rose-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors whitespace-nowrap"
                    >
                      <span>Dersliğe Başla</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        document.getElementById('sinif-kesfet')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                    >
                      <span>Müfredatı İncele</span>
                    </button>
                  </div>
                </div>

                {/* Clean 3-Stat Metrics Strip */}
                <div className="pt-6 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-6">
                  <div>
                    <div className="flex items-center gap-1.5 text-slate-900 dark:text-white">
                      <GraduationCap className="h-4 w-4 text-[#e11d48] shrink-0" />
                      <span className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                        2.3M+
                      </span>
                    </div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                      Kayıtlı Öğrenci
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-slate-900 dark:text-white">
                      <Building2 className="h-4 w-4 text-slate-600 dark:text-slate-300 shrink-0" />
                      <span className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                        500+
                      </span>
                    </div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                      Ortak Okul
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-slate-900 dark:text-white">
                      <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                        %100
                      </span>
                    </div>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                      MEB Uyumlu İçerik
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Editorial Photography + Video Intro Trigger */}
              <div className="lg:col-span-6 flex">
                <button
                  type="button"
                  onClick={() => setVideoModalOpen(true)}
                  className="group relative w-full min-h-[280px] lg:h-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 text-left"
                  aria-label="Platform tanıtım videosunu izle"
                >
                  <img
                    src={heroClassroomImg}
                    alt="EduWiki Akademi dijital derslikte çalışan öğrenci"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

                  <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex items-end justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-white/80">
                        Platform Tanıtımı · 01:15
                      </div>
                      <div className="text-base sm:text-lg font-bold text-white leading-snug">
                        EduWiki Akademi Nasıl Çalışır?
                      </div>
                    </div>

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e11d48] text-white shadow-lg group-hover:bg-rose-700 transition-colors">
                      <Play className="h-5 w-5 fill-white translate-x-0.5" />
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. GRADE-ADAPTIVE PEDAGOGY PREVIEW */}
      <section id="sinif-kesfet" className="py-16 px-4 sm:px-6 border-y border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
            <div className="text-xs font-bold text-[#e11d48]">
              Kademeye Göre Pedagojik Uyum
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight text-balance">
              Her Yaş Grubunun Kendi Anlatım Dili Var
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Derslik içeriği seçtiğiniz sınıf seviyesine göre üslubunu, örneklerini ve soru derinliğini otomatik olarak düzenler.
            </p>
          </div>

          {/* Segmented Grade Tabs */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              {(['ilkokul', 'ortaokul', 'lise'] as const).map((grade) => (
                <button
                  key={grade}
                  type="button"
                  onClick={() => setActivePreviewGrade(grade)}
                  className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    activePreviewGrade === grade
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {grade === 'ilkokul' ? 'İlkokul (1–4)' : grade === 'ortaokul' ? 'Ortaokul / LGS' : 'Lise / YKS'}
                </button>
              ))}
            </div>
          </div>

          {/* Grade Preview Box */}
          <div className={`rounded-2xl border p-6 sm:p-8 transition-colors ${gradeToneExamples[activePreviewGrade].borderClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                {gradeToneExamples[activePreviewGrade].title}
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {gradeToneExamples[activePreviewGrade].levelTag}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-4">
              {gradeToneExamples[activePreviewGrade].toneDesc}
            </p>
            <div className="rounded-xl bg-white dark:bg-slate-900 p-5 text-sm sm:text-base text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-800 leading-relaxed">
              {gradeToneExamples[activePreviewGrade].quote}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                MEB kazanımlarına uygun kademeli anlatım ve çözüm rehberliği
              </span>
              <button
                type="button"
                onClick={() => openAuthModal('role_select')}
                className="text-xs font-bold text-[#e11d48] hover:underline flex items-center gap-1 whitespace-nowrap"
              >
                <span>Kademeni Seç ve Dene</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SIX CORE PLATFORM PILLARS */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-12 space-y-2">
            <div className="text-xs font-bold text-[#e11d48]">
              Bütüncül Eğitim Mimarisi
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight text-balance">
              Bir Öğrencinin İhtiyaç Duyduğu Tüm Modüller Tek Çatıda
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Konu anlatımından açık uçlu yazılı provalarına, 3D deneylerden haftalık planlamaya kadar eksiksiz dijital okul deneyimi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between space-y-5 transition-colors hover:border-slate-300 dark:hover:border-slate-700"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.iconTone}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {item.kicker}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. ACTIVE LEARNING TOOLS & SCIENCE SHOWCASE */}
      <section className="py-20 px-4 sm:px-6 bg-white dark:bg-slate-900/50 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5 flex">
            <div className="relative w-full min-h-[280px] lg:h-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
              <img
                src={maarifWorkspaceImg}
                alt="Matematik ve fen bilimleri çalışma araçları"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6 text-white">
                <div className="text-xs font-semibold text-white/80">
                  5. Sınıf Maarif Modeli · 7 Ana Ders
                </div>
                <div className="text-lg font-bold mt-1">
                  Somut Modelleme ve Aktif Deneyim
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#e11d48]">
                Uygulamalı Çalışma Ortamı
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight text-balance">
                Sadece Dinleme, Aktif Olarak Deneyimle
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
                Odaklanma zamanlayıcılarından etkileşimli geometri tahtasına ve ünite haritalarına kadar tüm araçlar elinin altında.
              </p>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900 flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400">
                  <Clock className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      25/5 Pomodoro Odak Sayacı & Ambiyans
                    </h3>
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      25:00 Blok · +50 XP
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Dikkat süresini koruyan dahili çalışma sayacı ve odak sesleriyle dikkatiniz dağılmadan verimli çalışma blokları tamamlayın.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900 flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-[#e11d48] dark:bg-rose-950/50 dark:text-rose-400">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      Sanal Karatahta & Geometri Çizimi
                    </h3>
                    <span className="text-xs font-semibold text-slate-500">
                      Çoklu Renk · SVG Dışa Aktar
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    Formülleri kâğıda döker gibi serbest çizim yapın, açı ve üçgen modellerini tahta üzerinde adım adım çözün.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900 flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                  <Compass className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      Maarif Konu ve Kazanım Yol Haritası
                    </h3>
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      7 Ders · 100% Müfredat
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    MEB Türkiye Yüzyılı Maarif Modeli kazanım ağacı üzerinden tamamladığınız konuları, kavram kartlarını ve yazılı durumunuzu takip edin.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FEATURED ARTICLES & GUIDANCE LIBRARY */}
      <section id="makaleler-section" className="py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-bold text-[#e11d48]">
                <BookOpenCheck className="h-4 w-4" />
                <span>EduWiki Blog & Rehberlik Kütüphanesi</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight text-balance">
                Eğitim, Sınav Stratejisi ve Çalışma Rehberleri
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
                Kanıtlanmış verimli çalışma teknikleri, Maarif Modeli kılavuzları ve sınav yönetimi yazıları.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('blog')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 transition whitespace-nowrap shrink-0"
            >
              <span>Tüm Yazıları Oku</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Interactive Category Filter Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {['Tümü', 'Sınav Stratejileri', 'Verimli Çalışma', 'Maarif Modeli', 'Bilim & Kodlama', 'Yapay Zeka & Teknoloji'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setArticleCategoryFilter(cat)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  articleCategoryFilter === cat
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {cat === 'Yapay Zeka & Teknoloji' ? 'Dijital Beceriler' : cat}
              </button>
            ))}
          </div>

          {/* Articles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CURATED_ARTICLES.filter(
              (art) => articleCategoryFilter === 'Tümü' || art.category === articleCategoryFilter
            )
              .slice(0, 6)
              .map((article, idx) => (
                <article
                  key={article.id}
                  onClick={() => setSelectedArticle(article)}
                  className={`group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer ${
                    idx === 0 && articleCategoryFilter === 'Tümü' ? 'md:col-span-2 lg:col-span-2' : ''
                  }`}
                >
                  <div
                    className={`relative w-full overflow-hidden bg-slate-100 dark:bg-slate-800 ${
                      idx === 0 && articleCategoryFilter === 'Tümü' ? 'aspect-16/9 sm:aspect-21/9' : 'aspect-16/9'
                    }`}
                  >
                    <img
                      src={article.coverImage}
                      alt={article.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent pointer-events-none" />
                    <div className="absolute bottom-3 left-4 flex items-center gap-2 text-xs font-medium text-white/95">
                      <span>{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{article.readTime} okuma</span>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3
                        className={`font-bold text-slate-900 dark:text-white group-hover:text-[#e11d48] transition-colors leading-snug ${
                          idx === 0 && articleCategoryFilter === 'Tümü' ? 'text-lg sm:text-xl' : 'text-base'
                        }`}
                      >
                        {article.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                        {article.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {article.author.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {article.author.role}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 text-[#e11d48] font-semibold shrink-0">
                        <span>Oku</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    </div>
                  </div>
                </article>
              ))}
          </div>
        </div>
      </section>

      {/* 7. SOCIAL PROOF & TESTIMONIALS */}
      <section className="py-16 px-4 sm:px-6 bg-white dark:bg-slate-900/50 border-t border-slate-200/80 dark:border-slate-800 overflow-hidden">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="flex text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-500" />
                  ))}
                </div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                  4.9 / 5.0 · 28.400+ Öğrenci ve Veli Değerlendirmesi
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Öğrenciler, Öğretmenler ve Veliler Ne Diyor?
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openAuthModal('role_select')}
              className="rounded-xl bg-[#e11d48] text-white hover:bg-rose-700 px-5 py-2.5 text-xs sm:text-sm font-bold transition shrink-0 whitespace-nowrap"
            >
              Ücretsiz Katıl
            </button>
          </div>

          <div className="relative w-full overflow-hidden mask-[linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <div className="flex gap-4 animate-marquee py-2">
              {[...testimonials, ...testimonials].map((item, idx) => (
                <div
                  key={idx}
                  className="w-80 sm:w-96 shrink-0 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {item.metric}
                      </span>
                      <div className="flex text-amber-500 shrink-0">
                        {[...Array(5)].map((_, s) => (
                          <Star key={s} className="h-3.5 w-3.5 fill-amber-500" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      “{item.comment}”
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 text-xs">
                    <div className="font-bold text-slate-900 dark:text-white">{item.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ SECTION */}
      <section id="sss-section" className="py-16 px-4 sm:px-6 border-t border-slate-200/80 dark:border-slate-800">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10 space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Sıkça Sorulan Sorular
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              EduWiki Akademi müfredatı, çalışma araçları ve üyelik hakkında merak edilenler
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900 transition"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 text-left text-sm font-bold text-slate-900 dark:text-white"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-[#e11d48] shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-3 border-t border-slate-100 dark:border-slate-800">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. BOTTOM CTA */}
      <section className="py-16 px-4 sm:px-6 bg-[#e11d48] text-white text-center">
        <div className="max-w-3xl mx-auto space-y-4">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-balance">
            Düzenli Çalışma ve Sınav Başarısı İçin Bugün Başla
          </h2>
          <p className="text-sm sm:text-base text-rose-100">
            Öğrenci ve öğretmen hesapları ücretsizdir. Tüm 5. sınıf Maarif Modeli derslerine ve açık uçlu yazılı provalarına hemen erişin.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => openAuthModal('role_select')}
              className="rounded-xl bg-white text-[#e11d48] hover:bg-slate-50 px-7 py-3 text-sm font-bold shadow-sm transition"
            >
              Ücretsiz Hesap Oluştur
            </button>
          </div>
        </div>
      </section>

      {/* 10. FOOTER */}
      <footer id="footer-section" className="border-t border-slate-200 bg-white py-12 px-4 sm:px-6 dark:border-slate-800 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <BrandLogo variant="compact" />
              <span className="text-xs text-slate-500 dark:text-slate-400">
                © 2026 EduWiki Eğitim Teknolojileri A.Ş. · MEB Müfredatına Uyumlu Dijital Derslik
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <a
                href="/dersler"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('unit-explorer');
                }}
                className="hover:text-[#e11d48] transition"
              >
                Dersler
              </a>
              <a
                href="/yazililar"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('meb-exams');
                }}
                className="hover:text-[#e11d48] transition"
              >
                Yazılı Provaları
              </a>
              <a
                href="/bursluluk"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('bursluluk');
                }}
                className="hover:text-[#e11d48] transition"
              >
                Bursluluk (İOKBS)
              </a>
              <a
                href="/ingilizce"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('english-portal');
                }}
                className="hover:text-[#e11d48] transition"
              >
                İngilizce Portalı
              </a>
              <a
                href="/sozluk"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('dictionary');
                }}
                className="hover:text-[#e11d48] transition"
              >
                Türkçe Sözlük (TDK)
              </a>
              <a
                href="/dosyalar"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('files');
                }}
                className="hover:text-[#e11d48] transition"
              >
                Dosya Arşivi
              </a>
              <a
                href="/blog"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('blog');
                }}
                className="hover:text-[#e11d48] transition"
              >
                EduWiki Blog
              </a>
              <a
                href="/destek"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('support');
                }}
                className="hover:text-[#e11d48] transition"
              >
                Destek Merkezi
              </a>
              <a
                href="/hakkimizda"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('about-us');
                }}
                className="hover:text-[#e11d48] transition inline-flex items-center gap-1"
              >
                <Info className="h-3.5 w-3.5" />
                <span>Hakkımızda</span>
              </a>
              <button
                type="button"
                onClick={() => openLegalDoc('privacy')}
                className="hover:text-[#e11d48] transition"
              >
                Gizlilik Politikası
              </button>
              <button
                type="button"
                onClick={() => openLegalDoc('terms')}
                className="hover:text-[#e11d48] transition"
              >
                Kullanım Şartları
              </button>
              <button
                type="button"
                onClick={() => openLegalDoc('kvkk')}
                className="hover:text-[#e11d48] transition"
              >
                KVKK
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Video Modal */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="relative w-full max-w-3xl rounded-2xl bg-slate-950 p-5 border border-slate-800 shadow-2xl">
            <button
              type="button"
              onClick={() => setVideoModalOpen(false)}
              className="absolute right-4 top-4 z-10 rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-3 pr-10">
              <div className="flex items-center gap-2">
                <PlayCircle className="h-5 w-5 text-[#e11d48]" />
                <h3 className="text-base sm:text-lg font-bold text-white">
                  EduWiki Akademi Tanıtım Videosu
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Etkileşimli derslik, sesli soru-cevap, haftalık planlayıcı ve deney laboratuvarı tanıtımı
              </p>
            </div>

            <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-slate-800">
              <iframe
                className="w-full h-full"
                src="https://www.youtube-nocookie.com/embed/nB_d-iKkI9c?autoplay=1&rel=0&modestbranding=1"
                title="EduWiki Akademi Tanıtımı"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
              <span className="text-xs text-slate-400">
                EduWiki Eğitim Teknolojileri A.Ş. · MEB Müfredatına Uygun
              </span>
              <button
                type="button"
                onClick={() => {
                  setVideoModalOpen(false);
                  openAuthModal('role_select');
                }}
                className="rounded-xl bg-[#e11d48] px-5 py-2 text-xs font-bold text-white hover:bg-rose-700 transition"
              >
                Hemen Ücretsiz Başla
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Article Reader Modal */}
      {selectedArticle && (
        <Suspense fallback={null}>
          <ArticleReaderModal
            article={selectedArticle}
            isOpen={!!selectedArticle}
            onClose={() => setSelectedArticle(null)}
            onOpenAuth={() => openAuthModal('role_select')}
          />
        </Suspense>
      )}

      {/* Legal Policy Modal */}
      {legalModalOpen && (
        <Suspense fallback={null}>
          <LegalDocsModal
            isOpen={legalModalOpen}
            onClose={() => setLegalModalOpen(false)}
            initialTab={legalModalTab}
          />
        </Suspense>
      )}
    </div>
  );
};
