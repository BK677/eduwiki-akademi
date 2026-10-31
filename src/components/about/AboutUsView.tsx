import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  BookOpen,
  Award,
  ShieldCheck,
  Cpu,
  GraduationCap,
  Globe,
  Heart,
  CheckCircle2,
  Copy,
  Check,
  ArrowRight,
  ExternalLink,
  Users,
  Target,
  Zap,
  School,
  Share2,
  HelpCircle,
  FileText,
  BadgeCheck,
  Star,
  Layers,
  Sparkle,
  Compass
} from 'lucide-react';

export const AboutUsView: React.FC = () => {
  const { setActiveTab, openAuthModal, isAuthenticated, showToast } = useApp();
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [activeTab, setActiveTabLocal] = useState<'genel' | 'teknoloji' | 'maarif' | 'vizyon'>('genel');

  const customStudioUrl = 'https://eduwiki-akademi.ai.studio/hakkimizda';

  const handleCopyStudioUrl = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(customStudioUrl);
      setCopiedUrl(true);
      showToast('Özel AI Studio URL kopyalandı: ' + customStudioUrl, 'success');
      setTimeout(() => setCopiedUrl(false), 2500);
    }
  };

  const stats = [
    { label: 'Aktif Öğrenci & Kullanıcı', value: '50.000+', icon: Users, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/50' },
    { label: 'MEB Maarif Müfredat Uyumu', value: '%100', icon: ShieldCheck, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50' },
    { label: 'Gemini AI Destekli Derslik', value: '24 / 7', icon: Cpu, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50' },
    { label: 'Çözümlü Soru & Makale', value: '12.000+', icon: BookOpen, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50' },
  ];

  const features = [
    {
      title: 'MEB Türkiye Yüzyılı Maarif Modeli',
      desc: 'Ezberci kalıpları yıkan, beceri ve süreç odaklı, eleştirel düşünmeyi teşvik eden yeni nesil eğitim mimarisiyle tam senkronize.',
      tag: 'Kazanım Odaklı',
      icon: GraduationCap,
      color: 'from-blue-500 to-indigo-600',
    },
    {
      title: 'Google Gemini AI Öğretmen Motoru',
      desc: 'Gemini 3.8 Flash ve Gemini 3.1 Pro ile her öğrencinin anlama hızına uyarlanan, kişiselleştirilmiş rehberlik ve anlık akıllı özetler.',
      tag: 'Son Teknoloji',
      icon: Sparkles,
      color: 'from-purple-500 to-pink-600',
    },
    {
      title: 'Sesli & İnteraktif Canlı Derslik',
      desc: 'Web Speech API ile sesli konuşarak soru sorabilme, otomatik tahta notu çıkarma ve doğal pedagojik diyalog.',
      tag: 'Sesli Yapay Zeka',
      icon: Zap,
      color: 'from-amber-500 to-orange-600',
    },
    {
      title: 'Odak Modu & Dikkat Dağıtıcıları Gizleme',
      desc: 'Tek tıkla tam ekrana geçen, dahili Pomodoro sayacı ve ambiyans sesleriyle öğrencilerin derin odaklanmasını sağlayan özel alan.',
      tag: 'Derin Odak',
      icon: Target,
      color: 'from-emerald-500 to-teal-600',
    },
    {
      title: 'MEB Ortak Yazılı & Açık Uçlu Sınav Simülatörü',
      desc: 'Ülke ve il geneli 1. ve 2. dönem açık uçlu yazılı sınav senaryoları, puanlama rubrikleri ve sesli sözlü mülakat antrenmanları.',
      tag: 'Sınav Başarısı',
      icon: BadgeCheck,
      color: 'from-red-500 to-rose-600',
    },
    {
      title: 'Oxford 3000™ İngilizce & Kodlama Laboratuvarı',
      desc: 'Canlı Python/JavaScript kod editörü, Oxford kelime yarışmaları ve matematik zeka oyunlarıyla çok yönlü gelişim.',
      tag: 'Geleceğin Becerileri',
      icon: Layers,
      color: 'from-cyan-500 to-blue-600',
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-12">
      {/* 1. HERO BANNER */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-white via-rose-50/40 to-indigo-50/40 p-6 sm:p-10 shadow-xs dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-rose-950/20">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-gradient-to-br from-rose-400/10 via-pink-400/10 to-indigo-400/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/90 px-3.5 py-1 text-xs font-bold text-[#e11d48] shadow-2xs dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
              <Sparkles className="h-3.5 w-3.5 text-[#e11d48]" />
              <span>EduWiki Akademi • Geleceğin Akıllı Dersliği</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
              Her Öğrenci İçin <span className="bg-gradient-to-r from-[#e11d48] to-purple-600 bg-clip-text text-transparent">Kişiselleştirilmiş</span> ve Eşit Eğitim
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              <strong>EduWiki Akademi</strong>, Türkiye Yüzyılı Maarif Modeli ile Google Gemini yapay zeka teknolojisini birleştiren; öğrencilere 7/24 rehberlik eden, sınav stresini azaltan ve öğrenmeyi keyifli hale getiren yeni nesil sanal derslik ve eğitim kütüphanesidir.
            </p>

            {/* Custom AI Studio URL Badge */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <div className="flex items-center gap-2 rounded-2xl border border-indigo-200 bg-indigo-50/90 px-3.5 py-2 text-xs font-bold text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200">
                <Globe className="h-4 w-4 text-indigo-600 shrink-0" />
                <span className="font-mono text-[11px] sm:text-xs text-indigo-700 dark:text-indigo-300 select-all">
                  eduwiki-akademi.ai.studio/hakkimizda
                </span>
              </div>

              <button
                onClick={handleCopyStudioUrl}
                className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition shadow-2xs"
                title="URL'yi Panoya Kopyala"
              >
                {copiedUrl ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedUrl ? 'Kopyalandı!' : 'Kopyala'}</span>
              </button>
            </div>
          </div>

          {/* Quick CTA Card */}
          <div className="lg:w-80 shrink-0 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-[#e11d48] to-pink-500 text-white font-black shadow-xs">
                🎓
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">EduWiki Vizyonu</div>
                <div className="text-[11px] text-slate-500">Pedagoji + Yapay Zeka</div>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              İlkokul, ortaokul (LGS) ve lise (YKS) kademelerindeki tüm öğrencilere ücretsiz, reklamsız ve kaliteli eğitim desteği sunuyoruz.
            </p>

            <div className="pt-1 flex flex-col gap-2">
              <button
                onClick={() => setActiveTab('unit-explorer')}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#e11d48] hover:bg-rose-700 py-2.5 px-4 text-xs font-bold text-white shadow-sm transition"
              >
                <BookOpen className="h-4 w-4" />
                <span>Dersleri & Üniteleri Keşfet</span>
              </button>
              <button
                onClick={() => setActiveTab('meb-exams')}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 hover:bg-slate-50 py-2 px-4 text-xs font-bold text-slate-700 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900 transition"
              >
                <BadgeCheck className="h-4 w-4 text-rose-500" />
                <span>MEB Ortak Yazılı Simülasyonu</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. STATS BAR */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 flex items-center gap-3.5"
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl shrink-0 ${s.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight">
                  {s.value}
                </div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {s.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. ABOUT CONTENT TABS */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 scrollbar-none">
          <button
            onClick={() => setActiveTabLocal('genel')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
              activeTab === 'genel'
                ? 'bg-[#e11d48] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Compass className="h-4 w-4" />
            <span>EduWiki Nedir?</span>
          </button>
          <button
            onClick={() => setActiveTabLocal('maarif')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
              activeTab === 'maarif'
                ? 'bg-[#e11d48] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            <span>Türkiye Yüzyılı Maarif Modeli</span>
          </button>
          <button
            onClick={() => setActiveTabLocal('teknoloji')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
              activeTab === 'teknoloji'
                ? 'bg-[#e11d48] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Cpu className="h-4 w-4" />
            <span>Gemini Yapay Zeka Altyapısı</span>
          </button>
          <button
            onClick={() => setActiveTabLocal('vizyon')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
              activeTab === 'vizyon'
                ? 'bg-[#e11d48] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Heart className="h-4 w-4" />
            <span>Misyonumuz & Ekibimiz</span>
          </button>
        </div>

        {/* Tab 1: Genel Bakış */}
        {activeTab === 'genel' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Star className="h-5 w-5 text-[#e11d48]" />
                  <span>Neden EduWiki Akademi?</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Geleneksel eğitim materyalleri genellikle statiktir ve öğrencinin nerede takıldığını anlayamaz. EduWiki Akademi, öğrencinin seviyesini dinamik olarak analiz eden yapay zeka öğretmenleri ve interaktif araçları bir araya getirerek öğrenme deneyimini tamamen kişiselleştirir.
                </p>
                <div className="space-y-2 pt-2">
                  {[
                    'Öğrencinin sınıf kademesine (İlkokul, Ortaokul, Lise) göre otomatik dil ve pedagoji adaptasyonu.',
                    'Ders konularına göre Gemini ile saniyeler içinde üretilen otomatik Akıllı Özet Kartları.',
                    'Dikkati dağıtan tüm öğeleri gizleyen tam ekran Odak Modu ve yerleşik Pomodoro sayacı.',
                    'Açık uçlu MEB ortak sınav provası ve ayrıntılı puanlama kriterleri (rubrikler).'
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-950/40 space-y-4">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkle className="h-4 w-4 text-indigo-500" />
                  <span>Temel Prensiplerimiz</span>
                </h4>
                <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
                    <strong className="text-slate-900 dark:text-white block mb-0.5">🎯 1. Öğrenci Merkezli Pedagoji:</strong>
                    Ezberletmek yerine merak uyandıran, neden-sonuç bağını kuran ve günlük hayatla ilişkilendiren içerikler.
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
                    <strong className="text-slate-900 dark:text-white block mb-0.5">🔒 2. Güvenli & Reklamsız Ortam:</strong>
                    Çocuklar ve gençler için dikkat dağıtıcı banner ve reklamlardan tamamen arındırılmış temiz tasarım.
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
                    <strong className="text-slate-900 dark:text-white block mb-0.5">⚡ 3. Anında Geri Bildirim:</strong>
                    Soru çözümlerinde öğrencinin hatasını nazikçe gösteren ve adım adım çözüm sunan Gemini akıllı rehberi.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Maarif Modeli */}
        {activeTab === 'maarif' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 p-5 dark:from-blue-950/30 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-900">
              <h3 className="text-base font-black text-blue-950 dark:text-blue-100 flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-blue-600" />
                <span>Türkiye Yüzyılı Maarif Modeli Uyumu</span>
              </h3>
              <p className="text-xs sm:text-sm text-blue-800 dark:text-blue-200 mt-2 leading-relaxed">
                Milli Eğitim Bakanlığı'nın 2024 yılı itibarıyla yürürlüğe koyduğu <strong>Türkiye Yüzyılı Maarif Modeli</strong>, bilgiyi salt depolamayı değil; bilgiyi beceriye, tutuma ve üretime dönüştürmeyi hedefler. EduWiki Akademi platformu bu felsefeyi merkezine alarak geliştirilmiştir.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="rounded-2xl border border-slate-200 p-4 bg-white dark:border-slate-800 dark:bg-slate-950 space-y-2">
                <div className="text-xs font-black text-indigo-600 uppercase">Alan Becerileri</div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Matematiksel ve Fen Okuryazarlığı</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Formülleri ezberlemek yerine somut modelleme, deneyler ve hipotez kurma becerisi.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4 bg-white dark:border-slate-800 dark:bg-slate-950 space-y-2">
                <div className="text-xs font-black text-rose-600 uppercase">Kavramsal Beceriler</div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Açık Uçlu Çözümleme</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Şıklı testlerin ötesinde kendi cümleleriyle düşüncelerini ifade etme ve sentez yapma.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4 bg-white dark:border-slate-800 dark:bg-slate-950 space-y-2">
                <div className="text-xs font-black text-emerald-600 uppercase">Eğilimler & Değerler</div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Öz Düzenlemeli Öğrenme</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Haftalık çalışma planı, odaklanma sayacı ve gelişim paneliyle öğrencinin kendi sürecini yönetmesi.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Teknoloji */}
        {activeTab === 'teknoloji' && (
          <div className="space-y-4">
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Cpu className="h-5 w-5 text-indigo-600" />
              <span>Gücünü Google Gemini AI'dan Alan Akıllı Motor</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              EduWiki Akademi, Google'ın en güncel ve en yetenekli yapay zeka modelleri olan <strong>Gemini 3.8 Flash</strong> ve <strong>Gemini 3.1 Pro</strong> ile desteklenmektedir. Bu modeller sayesinde:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl border border-slate-200 p-4 bg-white dark:border-slate-800 dark:bg-slate-950 space-y-2">
                <div className="text-xs font-black text-blue-600">⚡ Hızlı ve Akıcı Yanıtlar</div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Gemini 3.8 Flash</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Ders esnasında sorulan sorulara saniyeden kısa sürede yanıt verir, akıllı özet kartları oluşturur ve soru çözümlerini anında aktarır.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4 bg-white dark:border-slate-800 dark:bg-slate-950 space-y-2">
                <div className="text-xs font-black text-purple-600">🧠 Derin Mantıksal Akıl Yürütme</div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Gemini 3.1 Pro</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  LGS ve YKS seviyesindeki karmaşık çok adımlı matematik problemleri, fizik formül ispatları ve kodlama algoritmalarını derinlemesine çözümler.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Vizyon & Misyon */}
        {activeTab === 'vizyon' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 dark:border-rose-900/60 dark:bg-rose-950/20 space-y-2">
                <h4 className="text-sm font-black text-rose-900 dark:text-rose-200 uppercase tracking-wider">
                  Misyonumuz
                </h4>
                <p className="text-xs sm:text-sm text-rose-800 dark:text-rose-300 leading-relaxed">
                  Coğrafi konum veya sosyoekonomik durum ne olursa olsun; her öğrencinin cebinde veya bilgisayarında 7/24 sabırlı, anlayışlı ve alanında uzman bir öğretmen rehberine sahip olmasını sağlamak.
                </p>
              </div>

              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 dark:border-indigo-900/60 dark:bg-indigo-950/20 space-y-2">
                <h4 className="text-sm font-black text-indigo-900 dark:text-indigo-200 uppercase tracking-wider">
                  Vizyonumuz
                </h4>
                <p className="text-xs sm:text-sm text-indigo-800 dark:text-indigo-300 leading-relaxed">
                  Türkiye'nin eğitimde dijital dönüşümüne öncülük ederek, gençlerin ulusal ve uluslararası sınavlarda özgüvenli, araştırmacı ve analitik düşünen bireyler olarak yetişmesine katkı sunmak.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white font-bold text-sm">
                  AI
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">EduWiki Eğitim Teknolojileri A.Ş.</div>
                  <div className="text-[11px] text-slate-500">Google AI Studio Prototip & Geliştirici Yayını</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyStudioUrl}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition"
                >
                  {copiedUrl ? 'Kopyalandı ✓' : 'Resmi URL: eduwiki-akademi.ai.studio'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. PLATFORM FEATURES GRID */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              EduWiki Platformunun Öne Çıkan Modülleri
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Öğrencinin tüm ihtiyaçlarını tek bir çatı altında karşılayan zengin araç kiti
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="group relative rounded-3xl border border-slate-200/90 bg-white p-5 shadow-2xs hover:shadow-md transition-all dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr ${f.color} text-white shadow-xs`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-black uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {f.tag}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white group-hover:text-[#e11d48] transition">
                      {f.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {f.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-400">EduWiki Akademi</span>
                  <span className="text-xs font-bold text-[#e11d48] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    İncele →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. CONTACT & FOOTER ANCHOR */}
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-r from-slate-900 to-indigo-950 p-6 sm:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
            Kurumsal & İletişim
          </div>
          <h3 className="text-xl sm:text-2xl font-black">
            Okulunuz veya Kurumunuz İçin EduWiki Entegrasyonu
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Öğretmenler, okul müdürlükleri ve veliler için sınıf içi takip, toplu deneme sınavları ve kurumsal yapay zeka paneli sunuyoruz.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href="mailto:iletisim@eduwiki.com.tr"
            className="rounded-xl bg-[#e11d48] hover:bg-rose-700 px-5 py-2.5 text-xs font-black text-white shadow-md transition"
          >
            Bize Ulaşın (E-Posta)
          </a>
          <button
            onClick={() => setActiveTab('dashboard')}
            className="rounded-xl border border-white/20 hover:bg-white/10 px-5 py-2.5 text-xs font-bold text-white transition"
          >
            Derslik Paneline Dön
          </button>
        </div>
      </div>
    </div>
  );
};
