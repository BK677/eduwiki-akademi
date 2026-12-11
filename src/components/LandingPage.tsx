import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { GradeLevel } from '../types';
import { MAARIF_5_SUBJECTS } from '../data/maarif5Data';
import {
  ArrowRight,
  Play,
  X,
  Plus,
  Minus,
  Menu,
} from 'lucide-react';
import heroStudyImg from '../assets/images/hero_academy_study_1797004832618.jpg';
import featureScienceLabImg from '../assets/images/feature_science_lab_1797004833148.jpg';
import featureMathNotebookImg from '../assets/images/feature_math_notebook_1797004834340.jpg';

const GRADE_SPECIMENS: Record<
  GradeLevel,
  {
    tabLabel: string;
    shortRange: string;
    subject: string;
    question: string;
    answerLead: string;
    steps: string[];
    summaryTitle: string;
    highlights: string[];
  }
> = {
  ilkokul: {
    tabLabel: 'İlkokul',
    shortRange: '1–4. Sınıf',
    subject: 'Fen Bilimleri · 4. Sınıf',
    question: 'Dünya kendi etrafında dönerken biz neden bunu hissetmiyoruz?',
    answerLead:
      'Dünya hiç sarsılmadan, her saniye aynı sabit hızla döner. Üstelik etrafımızdaki hava, ağaçlar ve binalar da bizimle birlikte hareket eder.',
    steps: [
      'Düz bir yolda sabit hızla giden trende gözünü kapattığında hareketi neredeyse hissetmezsin.',
      'Dünya da tıpkı çok büyük ve sessiz bir tren gibi hiç ani fren yapmaz.',
      'Bu düzenli dönüş sayesinde 24 saat içinde gece ve gündüz sırayla oluşur.',
    ],
    summaryTitle: 'Temel alışkanlıklar, yalın anlatım',
    highlights: [
      'Yaş grubuna uygun kısa, günlük hayat örnekli konu özetleri',
      'Görsel kavram kartları ve temel dört işlem hız alıştırmaları',
      'Sesli dinleme desteği ile okuma ve anlama pekiştirmesi',
    ],
  },
  ortaokul: {
    tabLabel: 'Ortaokul',
    shortRange: '5–8. Sınıf',
    subject: 'Matematik · 5. Sınıf',
    question: 'Bir sayının 3/5’i 24 ise bu sayının tamamı kaçtır?',
    answerLead:
      'Kesir problemlerinde önce bütünü eşit parçalara ayırıp tek bir birim kesrin değerini bulmak en güvenli yoldur.',
    steps: [
      'Bütün 5 eş parçadan oluşur; bunlardan 3 parçanın toplamı 24’tür.',
      '1 parçayı bulmak için 24 ÷ 3 = 8 işlemini yaparız.',
      'Tamamı 5 parça olduğu için 8 × 5 = 40 olarak bulunur.',
    ],
    summaryTitle: 'Maarif Modeli ve LGS’ye düzenli hazırlık',
    highlights: [
      '5. sınıf derslerinin tamamında ünite, alt konu ve kazanım takibi',
      'MEB 1. ve 2. senaryo formatında süreli yazılı sınav provaları',
      'Kavrama testleri, açık uçlu çözüm basamakları ve kişisel takvim',
    ],
  },
  lise: {
    tabLabel: 'Lise',
    shortRange: '9–12. Sınıf',
    subject: 'Matematik · AYT',
    question: 'Bir fonksiyonun bir noktadaki türevi geometrik olarak neyi gösterir?',
    answerLead:
      'f fonksiyonunun x = a noktasındaki türevi f′(a), eğriye (a, f(a)) noktasında çizilen teğet doğrusunun eğimine eşittir.',
    steps: [
      'Kesen doğrunun eğimi [f(a + h) − f(a)] / h oranıyla hesaplanır.',
      'h sıfıra yaklaştıkça kesen doğru, tek noktadan değen teğet doğrusuna dönüşür.',
      'f′(a) > 0 ise eğri o noktada artan, f′(a) < 0 ise azalan eğilimdedir.',
    ],
    summaryTitle: 'Kavramsal derinlik ve sınav temposu',
    highlights: [
      'TYT ve AYT konularında adım adım formül ve çözüm mantığı',
      'Eksik kazanımları haftalık programa dağıtan çalışma planlayıcısı',
      'Pomodoro sayacı, bilgi kartları ve yazılım uygulama ortamı',
    ],
  },
};

const MODULES = [
  {
    number: '01',
    title: 'Dersler ve Üniteler',
    description:
      'Dönemlere ayrılmış ünite yapısı, alt konu başlıkları, video dersler, özet notlar ve kavram kartları tek ekranda düzenli olarak yer alır.',
  },
  {
    number: '02',
    title: 'Yazılı Sınav Merkezi',
    description:
      'MEB ortak yazılı senaryolarına göre hazırlanmış açık uçlu ve çoktan seçmeli sorularla süreli sınav provası yapabilir, çözümleri inceleyebilirsin.',
  },
  {
    number: '03',
    title: 'Birebir Canlı Derslik',
    description:
      'Takıldığın bir kavramı ya da soruyu sınıf seviyene göre adım adım açıklayan etkileşimli çalışma odasında anında destek alırsın.',
  },
  {
    number: '04',
    title: 'Sesli Çalışma Odası',
    description:
      'Klavye kullanmadan sorunu doğrudan konuşarak yöneltebilir, yanıtları ayarlanabilir okuma hızıyla sesli olarak dinleyebilirsin.',
  },
  {
    number: '05',
    title: 'Haftalık Ders Programı',
    description:
      'Hedeflerine göre yedi günlük dengeli çalışma takvimi oluşturabilir, görevlerini tamamlayıp günler arasında kolayca düzenleyebilirsin.',
  },
  {
    number: '06',
    title: 'Kodlama ve Odak Araçları',
    description:
      'Python, JavaScript ve HTML editörüyle uygulama yaparken Pomodoro sayacı, ortam sesleri ve serbest çizim tahtasından yararlanabilirsin.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'EduWiki Akademi hangi sınıf düzeylerini kapsıyor?',
    answer:
      'Platform ilkokul (1–4. sınıf), ortaokul (5–8. sınıf) ve lise (9–12. sınıf) düzeylerinin tamamına göre uyarlanır. Ayrıca 5. sınıf için güncel Maarif Modeline uygun ayrıntılı ünite, kazanım ve yazılı sınav arşivi içerir.',
  },
  {
    question: 'Üyelik oluşturmak ücretli mi?',
    answer:
      'Hayır. Ücretsiz hesap oluşturarak derslere, ünite özetlerine, yazılı sınav provalarına, çalışma takvimine ve kodlama laboratuvarına hemen erişebilirsin.',
  },
  {
    question: 'Yazılı sınav provaları okul sınavlarına uygun mu?',
    answer:
      'Yazılı sınav merkezi, 1. ve 2. dönem senaryo yapıları dikkate alınarak hazırlanmıştır. Süre sayacı, puanlama dağılımı ve her soru için ayrıntılı çözüm adımları içerir.',
  },
  {
    question: 'Çalışma programımı kendime göre değiştirebilir miyim?',
    answer:
      'Evet. Haftalık ders takvimine yeni görev ekleyebilir, tamamlanan dersleri işaretleyebilir veya eksik konularına göre yeni bir haftalık plan oluşturup tek tıkla takvimine aktarabilirsin.',
  },
  {
    question: 'İlerlemem ve ders notlarım kaybolur mu?',
    answer:
      'Çalışma notların, haftalık planın, seviyen ve rozetlerin tarayıcında düzenli olarak saklanır; kaldığın yerden kolayca devam edebilirsin.',
  },
];

export const LandingPage: React.FC = () => {
  const { openAuthModal, setGradeLevel } = useApp();
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>('ortaokul');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const specimen = GRADE_SPECIMENS[selectedGrade];

  const curriculumStats = useMemo(() => {
    const subjectCount = MAARIF_5_SUBJECTS.length;
    const unitCount = MAARIF_5_SUBJECTS.reduce((acc, s) => acc + s.units.length, 0);
    const topicCount = MAARIF_5_SUBJECTS.reduce(
      (acc, s) => acc + s.units.reduce((uAcc, u) => uAcc + u.topics.length, 0),
      0
    );
    return { subjectCount, unitCount, topicCount };
  }, []);

  const startWithGrade = (grade: GradeLevel) => {
    setGradeLevel(grade);
    openAuthModal('register');
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
      {/* Strict 3-zone, single-row editorial header — NO search bar on landing */}
      <header className="sticky top-0 z-40 h-16 border-b border-slate-200/80 bg-[#FAF9F6]/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0B1120]/90">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
          {/* Zone 1: Brand wordmark */}
          <a
            href="#"
            className="font-display text-[1.4rem] font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0"
          >
            eduwiki<span className="text-rose-700 dark:text-rose-500">.</span>
          </a>

          {/* Zone 2: Minimal navigation links */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Bölümler">
            <a
              href="#kademeler"
              className="text-sm font-medium text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white whitespace-nowrap shrink-0 transition-colors"
            >
              Kademeler
            </a>
            <a
              href="#moduller"
              className="text-sm font-medium text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white whitespace-nowrap shrink-0 transition-colors"
            >
              Modüller
            </a>
            <a
              href="#mufredat"
              className="text-sm font-medium text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white whitespace-nowrap shrink-0 transition-colors"
            >
              Müfredat
            </a>
            <a
              href="#sss"
              className="text-sm font-medium text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white whitespace-nowrap shrink-0 transition-colors"
            >
              SSS
            </a>
          </nav>

          {/* Zone 3: Auth actions */}
          <div className="hidden md:flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="text-sm font-medium text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white whitespace-nowrap shrink-0 transition-colors"
            >
              Giriş yap
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('register')}
              className="rounded-lg bg-rose-700 px-4 py-2 text-sm font-medium text-white hover:bg-rose-800 whitespace-nowrap shrink-0 transition-colors"
            >
              Ücretsiz başla
            </button>
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-200/60 dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
            aria-label={mobileMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-b border-slate-200 bg-[#FAF9F6] px-5 py-4 dark:border-slate-800 dark:bg-[#0B1120] md:hidden">
            <nav className="flex flex-col space-y-3 text-sm font-medium">
              <a
                href="#kademeler"
                onClick={() => setMobileMenuOpen(false)}
                className="text-slate-700 dark:text-slate-200"
              >
                Kademeler
              </a>
              <a
                href="#moduller"
                onClick={() => setMobileMenuOpen(false)}
                className="text-slate-700 dark:text-slate-200"
              >
                Modüller
              </a>
              <a
                href="#mufredat"
                onClick={() => setMobileMenuOpen(false)}
                className="text-slate-700 dark:text-slate-200"
              >
                Müfredat
              </a>
              <a
                href="#sss"
                onClick={() => setMobileMenuOpen(false)}
                className="text-slate-700 dark:text-slate-200"
              >
                SSS
              </a>
            </nav>
            <div className="mt-4 flex items-center gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal('login');
                }}
                className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 dark:border-slate-700 dark:text-slate-100"
              >
                Giriş yap
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal('register');
                }}
                className="flex-1 rounded-lg bg-rose-700 px-4 py-2 text-sm font-medium text-white"
              >
                Ücretsiz başla
              </button>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="mx-auto max-w-6xl px-5 pt-12 pb-16 sm:px-8 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-700 dark:text-rose-400">
                  İlkokul · Ortaokul · Lise
                </p>
                <h1 className="mt-4 font-display text-4xl font-bold leading-[1.06] tracking-[-0.028em] text-slate-950 text-balance sm:text-5xl lg:text-[3.35rem] dark:text-white">
                  Okul hayatın boyunca güvenilir çalışma arkadaşın.
                </h1>
                <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-[1.0625rem] dark:text-slate-300">
                  MEB müfredatı ve 5. sınıf Maarif Modeline göre hazırlanmış üniteler, yazılı
                  sınav provaları, video dersler ve birebir öğretmen desteği tek çalışma ortamında.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => openAuthModal('register')}
                    className="inline-flex items-center gap-2 rounded-lg bg-rose-700 px-6 py-3 text-sm font-semibold text-white hover:bg-rose-800 transition-colors"
                  >
                    <span>Ücretsiz hesap oluştur</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <a
                    href="#mufredat"
                    className="inline-flex items-center gap-1.5 px-2 py-3 text-sm font-semibold text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white transition-colors"
                  >
                    <span>Müfredatı incele</span>
                  </a>
                </div>
              </div>

              {/* Grounded inline metrics */}
              <dl className="mt-12 grid grid-cols-3 gap-6 border-t border-slate-200/90 pt-6 dark:border-slate-800">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Ana ders</dt>
                  <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-950 dark:text-white">
                    {curriculumStats.subjectCount}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Yapılandırılmış konu</dt>
                  <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-950 dark:text-white">
                    {curriculumStats.topicCount}+
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Sınıf aralığı</dt>
                  <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-950 dark:text-white">
                    1–12
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right Editorial Photography */}
            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] sm:min-h-[380px] lg:min-h-[450px] overflow-hidden rounded-2xl bg-stone-200 dark:bg-slate-800">
                <img
                  src={heroStudyImg}
                  alt="Doğal ışık alan çalışma masasında defter ve tablet ile ders çalışan öğrenci"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950/70 via-slate-950/25 to-transparent" />
                <button
                  type="button"
                  onClick={() => setVideoModalOpen(true)}
                  className="absolute bottom-5 left-5 inline-flex items-center gap-3 rounded-lg bg-white/95 px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm hover:bg-white transition-colors"
                >
                  <Play className="h-4 w-4 fill-rose-700 text-rose-700" />
                  <span>Tanıtımı izle</span>
                  <span className="font-mono text-xs font-normal text-slate-500 tabular-nums">
                    1:45
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 1: GRADE-LEVEL TEACHING SPECIMEN */}
        <section
          id="kademeler"
          className="border-t border-slate-200/80 bg-white py-20 dark:border-slate-800 dark:bg-[#0F172A]"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  Kademeye göre anlatım
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 text-balance sm:text-4xl dark:text-white">
                  Her sınıf düzeyinde doğru dil ve tempo.
                </h2>
              </div>

              {/* Clean underline switcher */}
              <div
                className="flex items-center gap-6 border-b border-slate-200 dark:border-slate-800"
                role="tablist"
                aria-label="Sınıf kademeleri"
              >
                {(['ilkokul', 'ortaokul', 'lise'] as GradeLevel[]).map((level) => {
                  const item = GRADE_SPECIMENS[level];
                  const active = selectedGrade === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedGrade(level)}
                      className={`-mb-px border-b-2 pb-3 text-sm font-semibold whitespace-nowrap transition-colors ${
                        active
                          ? 'border-rose-700 text-slate-950 dark:border-rose-500 dark:text-white'
                          : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      {item.tabLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Sample lesson explanation */}
              <div className="rounded-2xl border border-slate-200/90 bg-[#FAF9F6] p-6 sm:p-8 lg:col-span-7 dark:border-slate-800 dark:bg-[#0B1120]">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Örnek soru · {specimen.subject}
                </p>
                <p className="mt-3 font-display text-xl font-semibold leading-snug text-slate-950 dark:text-white">
                  “{specimen.question}”
                </p>

                <div className="mt-6 border-t border-slate-200/90 pt-6 dark:border-slate-800">
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {specimen.answerLead}
                  </p>
                  <ol className="mt-4 space-y-2.5">
                    {specimen.steps.map((step, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300"
                      >
                        <span className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-rose-700 dark:text-rose-400">
                          0{i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Grade highlights */}
              <div className="flex flex-col justify-between lg:col-span-5 lg:py-2">
                <div>
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {specimen.shortRange}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
                    {specimen.summaryTitle}
                  </h3>
                  <ul className="mt-6 divide-y divide-slate-200/80 border-t border-b border-slate-200/80 dark:divide-slate-800 dark:border-slate-800">
                    {specimen.highlights.map((line, i) => (
                      <li
                        key={i}
                        className="py-3.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300"
                      >
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => startWithGrade(selectedGrade)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-rose-700 hover:text-rose-800 dark:text-rose-400 dark:hover:text-rose-300 transition-colors"
                  >
                    <span>{specimen.tabLabel} seviyesiyle başla</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: CORE MODULES */}
        <section id="moduller" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Çalışma ortamı
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 text-balance sm:text-4xl dark:text-white">
              Düzenli bir öğrenme rutini için gereken her araç bir arada.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-10 border-t border-slate-200/90 pt-10 sm:grid-cols-2 lg:grid-cols-3 dark:border-slate-800">
            {MODULES.map((mod) => (
              <article key={mod.number} className="space-y-2.5">
                <span className="font-mono text-xs font-medium tabular-nums text-rose-700 dark:text-rose-400">
                  {mod.number}
                </span>
                <h3 className="font-display text-lg font-semibold tracking-tight text-slate-950 dark:text-white">
                  {mod.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {mod.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* SECTION 3: 5TH GRADE MAARIF CURRICULUM SHOWCASE */}
        <section
          id="mufredat"
          className="border-t border-slate-200/80 bg-white py-20 dark:border-slate-800 dark:bg-[#0F172A]"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Editorial photos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:col-span-6">
                <figure className="overflow-hidden rounded-2xl bg-stone-200 dark:bg-slate-800">
                  <img
                    src={featureScienceLabImg}
                    alt="Küre, optik prizma ve astronomi çalışma defteri bulunan fen masası"
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] h-full w-full object-cover"
                  />
                </figure>
                <figure className="overflow-hidden rounded-2xl bg-slate-200 dark:bg-slate-800">
                  <img
                    src={featureMathNotebookImg}
                    alt="Kareli defter üzerinde geometri çizimleri, pergel ve ahşap cetvel"
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] h-full w-full object-cover"
                  />
                </figure>
              </div>

              {/* Subject ledger */}
              <div className="lg:col-span-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    5. Sınıf Maarif Modeli
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 text-balance dark:text-white">
                    {curriculumStats.subjectCount} ders, {curriculumStats.unitCount} üniteye
                    ayrılmış eksiksiz müfredat.
                  </h2>
                </div>

                <ul className="mt-6 divide-y divide-slate-200/80 border-t border-b border-slate-200/80 dark:divide-slate-800 dark:border-slate-800">
                  {MAARIF_5_SUBJECTS.map((subject) => (
                    <li key={subject.id}>
                      <button
                        type="button"
                        onClick={() => startWithGrade('ortaokul')}
                        className="group flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:text-rose-700 dark:hover:text-rose-400"
                      >
                        <span className="text-sm font-semibold text-slate-900 group-hover:text-rose-700 dark:text-slate-100 dark:group-hover:text-rose-400">
                          {subject.name}
                        </span>
                        <span className="flex items-center gap-3 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          <span>{subject.units.length} ünite</span>
                          <span aria-hidden="true">·</span>
                          <span>{subject.mebWeeklyHours} saat/hafta</span>
                          <ArrowRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-rose-700 dark:group-hover:text-rose-400" />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: FAQ */}
        <section id="sss" className="mx-auto max-w-3xl px-5 py-20 sm:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Sıkça sorulan sorular
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
              Merak edilenler
            </h2>
          </div>

          <div className="mt-10 divide-y divide-slate-200/90 border-t border-b border-slate-200/90 dark:divide-slate-800 dark:border-slate-800">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left"
                  >
                    <span className="text-[15px] font-semibold text-slate-950 dark:text-white">
                      {item.question}
                    </span>
                    {isOpen ? (
                      <Minus className="h-4 w-4 shrink-0 text-slate-500" />
                    ) : (
                      <Plus className="h-4 w-4 shrink-0 text-slate-500" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="pb-5 pr-8 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* CLOSING CTA */}
        <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-slate-900 px-8 py-12 text-white sm:flex-row sm:items-center sm:px-12 dark:bg-slate-800/80 dark:border dark:border-slate-700/80">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-bold tracking-tight text-balance sm:text-3xl">
                Bugün kendi çalışma masanı düzenli bir şekilde kur.
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Ücretsiz hesabını saniyeler içinde oluştur, sınıfını seç ve hemen ilk konuya başla.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openAuthModal('register')}
              className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-6 py-3 text-sm font-semibold text-white hover:bg-rose-700 whitespace-nowrap shrink-0 transition-colors"
            >
              <span>Hemen başla</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </main>

      {/* QUIET FOOTER */}
      <footer className="border-t border-slate-200/80 py-8 dark:border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-xs text-slate-500 sm:flex-row sm:px-8 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="font-display text-base font-bold text-slate-950 dark:text-white">
              eduwiki<span className="text-rose-700 dark:text-rose-500">.</span>
            </span>
            <span>© 2026 EduWiki Akademi</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#kademeler" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Kademeler
            </a>
            <a href="#moduller" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Modüller
            </a>
            <a href="#mufredat" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Müfredat
            </a>
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Giriş yap
            </button>
          </div>
        </div>
      </footer>

      {/* INTRO VIDEO MODAL */}
      {videoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          onClick={() => setVideoModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Platform tanıtım videosu"
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-2xl bg-slate-950 shadow-2xl border border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5 text-white">
              <span className="text-sm font-medium">EduWiki Akademi — Kısa Tanıtım</span>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                aria-label="Videoyu kapat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 sm:p-8 text-slate-200 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                  <span className="font-mono text-xs text-rose-400">01</span>
                  <h3 className="mt-2 text-sm font-semibold text-white">Sınıfını seç</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    İlkokul, ortaokul veya lise düzeyine göre tüm konu ve sorular otomatik uyarlanır.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                  <span className="font-mono text-xs text-rose-400">02</span>
                  <h3 className="mt-2 text-sm font-semibold text-white">Ünite ve sınav çalış</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Video anlatımlar, özet notlar, kavram kartları ve süreli yazılı provalarıyla hazırlan.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                  <span className="font-mono text-xs text-rose-400">03</span>
                  <h3 className="mt-2 text-sm font-semibold text-white">Takıldığın yerde sor</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Canlı derslikte yazılı veya sesli soru sor, haftalık çalışma planını güncel tut.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setVideoModalOpen(false)}
                  className="rounded-lg px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Kapat
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVideoModalOpen(false);
                    openAuthModal('register');
                  }}
                  className="rounded-lg bg-rose-600 px-5 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition-colors"
                >
                  Ücretsiz hesaba geç
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
