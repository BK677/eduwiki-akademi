import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  ChevronDown,
  ChevronUp,
  KeyRound,
  BookOpen,
  FolderOpen,
  Newspaper,
  Send,
  CheckCircle2,
  Ticket,
  ShieldCheck,
  Mail,
  Clock,
  HelpCircle,
  Loader2,
  AlertCircle,
  ArrowRight,
  Copy,
  Check,
} from 'lucide-react';

type FaqCategory = 'Tümü' | 'Hesap & Şifre' | 'Dersler & Yazılılar' | 'Sözlük & Dosyalar' | 'Teknik & Güvenlik';

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'Tümü'>;
  question: string;
  answer: string;
  actionLabel?: string;
  onAction?: 'forgot' | 'blog' | 'dictionary' | 'files' | 'exams';
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-reset-password',
    category: 'Hesap & Şifre',
    question: 'Şifremi unuttum, hesabımı nasıl geri alabilirim?',
    answer:
      'Giriş penceresindeki "Şifremi Unuttum?" bağlantısına veya bu sayfadaki Şifre Sıfırlama kartına tıklayarak kayıtlı e-posta adresinizi girin. Sistem 6 haneli doğrulama kodu üretir ve yeni şifrenizi belirlediğinizde tüm eski oturumlarınız güvenlik amacıyla sonlandırılır.',
    actionLabel: 'Şifre Sıfırlamayı Başlat',
    onAction: 'forgot',
  },
  {
    id: 'faq-public-portals',
    category: 'Hesap & Şifre',
    question: 'Blog ve Türkçe Sözlük portallarını kullanmak için giriş yapmam gerekiyor mu?',
    answer:
      'Hayır. EduWiki Sözlük (/sozluk), EduWiki Blog (/blog), Dosya Arşivi (/dosyalar), İngilizce Portalı (/ingilizce) ve Destek Merkezi (/destek) herkese açıktır ve herhangi bir üyelik veya giriş zorunluluğu olmadan kullanılabilir.',
  },
  {
    id: 'faq-role-switch',
    category: 'Hesap & Şifre',
    question: 'Sınıf seviyemi (İlkokul / Ortaokul / Lise) sonradan değiştirebilir miyim?',
    answer:
      'Evet. Giriş yaptıktan sonra sağ üst köşedeki profil menüsünden "Okul & Sınıfı Düzenle" penceresini açarak sınıf seviyenizi ve okul bilginizi dilediğiniz zaman güncelleyebilirsiniz.',
  },
  {
    id: 'faq-maarif-exams',
    category: 'Dersler & Yazılılar',
    question: '1. ve 2. Dönem yazılı provaları Türkiye Yüzyılı Maarif Modeline uygun mu?',
    answer:
      'Evet. Tüm 5. Sınıf Türkçe, Matematik, Fen Bilimleri, Sosyal Bilgiler, İngilizce, Din Kültürü ve Bilişim Teknolojileri derslerindeki yazılı senaryoları ve örnek açık uçlu sorular güncel MEB Maarif Modeli kazanım çerçevesine göre hazırlanmıştır.',
    actionLabel: 'Blog Rehberlerini İncele',
    onAction: 'blog',
  },
  {
    id: 'faq-wrong-notebook',
    category: 'Dersler & Yazılılar',
    question: 'Testlerde yanlış yaptığım sorular nereye kaydediliyor?',
    answer:
      'Çözdüğünüz test ve deneme sınavlarında yanlış yaptığınız sorular Akıllı Hata Defterine eklenir ve aralıklı tekrar (2, 4, 7 gün) döngüsüyle size tekrar hatırlatılır.',
  },
  {
    id: 'faq-tdk-dictionary',
    category: 'Sözlük & Dosyalar',
    question: 'Türkçe Sözlük verileri nereden alınıyor ve atasözleri dahil mi?',
    answer:
      'EduWiki Sözlük doğrudan Türk Dil Kurumu (TDK) Güncel Türkçe Sözlük ile Atasözleri ve Deyimler Sözlüğü verilerini kullanır. Ayrıca /sozluk/<kelime> bağlantısıyla her kelimenin kalıcı sayfasına ulaşabilirsiniz.',
    actionLabel: 'TDK Sözlüğü Aç',
    onAction: 'dictionary',
  },
  {
    id: 'faq-file-slugs',
    category: 'Sözlük & Dosyalar',
    question: 'Dosya arşivinde paylaştığım dokümanlara özel URL nasıl oluşuyor?',
    answer:
      'Sisteme yeni bir doküman eklediğinizde ders ve başlık adından otomatik olarak temiz bir URL yolu üretilir (örneğin /dosyalar/turkce/konusma-sinavi-icin-ornek-metin). Bu bağlantıyı doğrudan kopyalayıp öğretmeninizle veya arkadaşlarınızla paylaşabilirsiniz.',
    actionLabel: 'Dosya Arşivine Git',
    onAction: 'files',
  },
  {
    id: 'faq-data-security',
    category: 'Teknik & Güvenlik',
    question: 'Şifrelerim ve çalışma verilerim nasıl korunuyor?',
    answer:
      'Tüm kullanıcı şifreleri sunucuda kriptografik tuzlama (scrypt) ile özetlenerek saklanır, düz metin olarak tutulmaz. Oturum belirteçleri benzersizdir ve şifre sıfırlama sonrasında önceki tüm aktif oturumlar otomatik olarak geçersiz kılınır.',
  },
  {
    id: 'faq-offline-pwa',
    category: 'Teknik & Güvenlik',
    question: 'Sayfaları çevrimdışı veya uygulama gibi kullanabilir miyim?',
    answer:
      'Evet. EduWiki Akademi PWA (Progressive Web App) uyumludur. Tarayıcınızın adres çubuğundaki veya üst menüdeki yükleme düğmesiyle cihazınıza ekleyebilirsiniz.',
  },
];

const TICKET_CATEGORIES = [
  'Hesap & Giriş Sorunu',
  'Şifre Sıfırlama',
  'Ders İçeriği & Yazılı Hatası',
  'Dosya Yükleme & Özel URL',
  'TDK Sözlük & Blog Önerisi',
  'Teknik Hata Bildirimi',
];

const STATUS_LABELS: Record<string, { label: string; tone: string }> = {
  open: { label: 'İncelemede (Açık)', tone: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/60' },
  in_progress: { label: 'İşleme Alındı', tone: 'text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800/60' },
  resolved: { label: 'Çözüldü', tone: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/60' },
};

export const SupportCenterView: React.FC = () => {
  const { user, openAuthModal, navigateToPath, setActiveTab, showToast } = useApp();

  // FAQ state
  const [faqQuery, setFaqQuery] = useState('');
  const [selectedFaqCat, setSelectedFaqCat] = useState<FaqCategory>('Tümü');
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-reset-password');

  // Ticket creation state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [category, setCategory] = useState(TICKET_CATEGORIES[0]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false);
  const [ticketError, setTicketError] = useState<string | null>(null);
  const [createdTicket, setCreatedTicket] = useState<{
    ticketCode: string;
    status: string;
    createdAt: string;
    email: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Ticket status lookup state
  const [lookupCode, setLookupCode] = useState('');
  const [lookupEmail, setLookupEmail] = useState(user?.email || '');
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<{
    ticketCode: string;
    category: string;
    subject: string;
    status: string;
    createdAt: string;
    message?: string;
  } | null>(null);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLocaleLowerCase('tr-TR');
    return FAQ_ITEMS.filter((item) => {
      if (selectedFaqCat !== 'Tümü' && item.category !== selectedFaqCat) return false;
      if (!q) return true;
      return (
        item.question.toLocaleLowerCase('tr-TR').includes(q) ||
        item.answer.toLocaleLowerCase('tr-TR').includes(q) ||
        item.category.toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [faqQuery, selectedFaqCat]);

  const handleFaqAction = (action?: FaqItem['onAction']) => {
    if (action === 'forgot') {
      openAuthModal('forgot');
    } else if (action === 'blog') {
      navigateToPath('/blog', 'blog');
    } else if (action === 'dictionary') {
      navigateToPath('/sozluk', 'dictionary');
    } else if (action === 'files') {
      navigateToPath('/dosyalar', 'files');
    } else if (action === 'exams') {
      setActiveTab('meb-exams');
    }
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setTicketError(null);
    setCreatedTicket(null);

    if (name.trim().length < 2) {
      setTicketError('Lütfen adınızı ve soyadınızı giriniz.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setTicketError('Lütfen geçerli bir e-posta adresi giriniz.');
      return;
    }
    if (subject.trim().length < 4) {
      setTicketError('Konu başlığı en az 4 karakter olmalıdır.');
      return;
    }
    if (message.trim().length < 10) {
      setTicketError('Sorununuzu veya talebinizi en az 10 karakter ile açıklayınız.');
      return;
    }

    setIsSubmittingTicket(true);
    try {
      const resp = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          category,
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setTicketError(data.error || 'Destek talebi gönderilemedi.');
        return;
      }

      const created = data.ticket || data;
      setCreatedTicket({
        ticketCode: created.ticketCode,
        status: created.status,
        createdAt: created.createdAt,
        email: email.trim().toLowerCase(),
      });
      setLookupCode(created.ticketCode);
      setLookupEmail(email.trim().toLowerCase());
      setSubject('');
      setMessage('');
      showToast(`Destek talebiniz oluşturuldu (${created.ticketCode}).`, 'success');
    } catch {
      setTicketError('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
    } finally {
      setIsSubmittingTicket(false);
    }
  };

  const handleLookupTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupResult(null);

    if (!lookupCode.trim() || !lookupEmail.trim()) {
      setLookupError('Takip numarası ve e-posta adresi gereklidir.');
      return;
    }

    setIsLookingUp(true);
    try {
      const resp = await fetch('/api/support/tickets/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketCode: lookupCode.trim().toUpperCase(),
          email: lookupEmail.trim().toLowerCase(),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setLookupError(data.error || 'Talep bulunamadı.');
        return;
      }
      setLookupResult(data.ticket);
    } catch {
      setLookupError('Sorgulama sırasında sunucu hatası oluştu.');
    } finally {
      setIsLookingUp(false);
    }
  };

  const handleCopyTicketCode = (code: string) => {
    try {
      navigator.clipboard.writeText(code);
      setCopiedCode(true);
      showToast('Takip kodu panoya kopyalandı.', 'info');
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {}
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-10">
      {/* 1. Editorial Hero Header & Live FAQ Search */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="max-w-3xl space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            EduWiki Destek Merkezi · Herkese Açık Yardım
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            Size nasıl yardımcı olabiliriz?
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Şifre sıfırlama, dosya bağlantıları, TDK sözlük ve Maarif Modeli dersleri hakkında sık sorulan sorulara anında ulaşın veya doğrudan destek kaydı oluşturun.
          </p>

          {/* Search Bar */}
          <div className="pt-2">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
              <input
                type="search"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder="Soru veya konu arayın (örn: şifre, dosya url, tdk, yazılı)..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 py-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-rose-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-rose-400 transition"
              />
            </div>
          </div>
        </div>

        {/* 2. Self-Service Quick Action Cards */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => openAuthModal('forgot')}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-left hover:border-rose-300 hover:bg-rose-50/40 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-rose-700/60 transition"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                <KeyRound className="h-5 w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-rose-600 group-hover:translate-x-0.5 transition" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">Şifremi Sıfırla</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                E-posta doğrulama koduyla yeni şifre oluşturun
              </div>
            </div>
          </button>

          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              navigateToPath('/blog', 'blog');
            }}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-left hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-indigo-700/60 transition"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <Newspaper className="h-5 w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">EduWiki Blog</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Maarif Modeli, sınav stratejileri ve rehber yazılar
              </div>
            </div>
          </a>

          <a
            href="/sozluk"
            onClick={(e) => {
              e.preventDefault();
              navigateToPath('/sozluk', 'dictionary');
            }}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-left hover:border-amber-300 hover:bg-amber-50/40 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-amber-700/60 transition"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
                <BookOpen className="h-5 w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">Türkçe Sözlük (TDK)</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Kelime anlamları, atasözleri ve deyimler
              </div>
            </div>
          </a>

          <a
            href="/dosyalar"
            onClick={(e) => {
              e.preventDefault();
              navigateToPath('/dosyalar', 'files');
            }}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-left hover:border-emerald-300 hover:bg-emerald-50/40 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-emerald-700/60 transition"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                <FolderOpen className="h-5 w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">Dosya Arşivi</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Paylaşılan evraklar ve özel dosya bağlantıları
              </div>
            </div>
          </a>
        </div>
      </section>

      {/* 3. Main Two-Column Content: FAQ Accordion + Support Ticket Form & Lookup */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: FAQ Section */}
        <section className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                <span>Sık Sorulan Sorular</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {filteredFaqs.length} soru listeleniyor
              </p>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex flex-wrap gap-1.5 border-b border-slate-100 pb-4 dark:border-slate-800">
            {(['Tümü', 'Hesap & Şifre', 'Dersler & Yazılılar', 'Sözlük & Dosyalar', 'Teknik & Güvenlik'] as FaqCategory[]).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedFaqCat(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    selectedFaqCat === cat
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          {/* FAQ Accordion List */}
          <div className="space-y-3">
            {filteredFaqs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-700">
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  Aramanızla eşleşen soru bulunamadı.
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Sağdaki formdan bize doğrudan mesaj gönderebilirsiniz.
                </p>
              </div>
            ) : (
              filteredFaqs.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border transition ${
                      isOpen
                        ? 'border-rose-200 bg-rose-50/30 dark:border-rose-900/50 dark:bg-rose-950/15'
                        : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      className="w-full flex items-start justify-between gap-3 p-4 text-left"
                    >
                      <div>
                        <div className="text-[11px] font-bold text-rose-600 dark:text-rose-400 mb-1">
                          {item.category}
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                          {item.question}
                        </div>
                      </div>
                      <span className="mt-1 shrink-0 text-slate-400">
                        {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4 pt-0 space-y-3">
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200/70 pt-3 dark:border-slate-800">
                          {item.answer}
                        </p>
                        {item.actionLabel && item.onAction && (
                          <button
                            type="button"
                            onClick={() => handleFaqAction(item.onAction)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
                          >
                            <span>{item.actionLabel}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Right: Ticket Form + Ticket Status Lookup */}
        <div className="lg:col-span-5 space-y-6">
          {/* Create Support Ticket Form */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-5">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Mail className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                <span>Destek Talebi Oluştur</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Kaydınız veritabanına işlenir ve size özel bir takip numarası verilir.
              </p>
            </div>

            {createdTicket && (
              <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/40 space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-xs">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Talebiniz başarıyla alındı</span>
                </div>
                <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 border border-emerald-200 dark:bg-slate-900 dark:border-emerald-800">
                  <div>
                    <div className="text-[10px] font-semibold text-slate-500 uppercase">Takip Kodunuz</div>
                    <div className="text-sm font-mono font-extrabold text-slate-900 dark:text-white">
                      {createdTicket.ticketCode}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyTicketCode(createdTicket.ticketCode)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1.5 text-[11px] font-bold text-white transition"
                  >
                    {copiedCode ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedCode ? 'Kopyalandı' : 'Kopyala'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                  Bu kodu ve e-posta adresinizi aşağıdaki sorgulama kutusundan takip edebilirsiniz.
                </p>
              </div>
            )}

            {ticketError && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{ticketError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitTicket} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Ad Soyad
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Örn: Zeynep Kaya"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-900 outline-none focus:border-rose-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    E-posta
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ornek@eduwiki.org"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-900 outline-none focus:border-rose-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Kategori
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-900 outline-none focus:border-rose-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {TICKET_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Konu Başlığı
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Kısa ve net bir başlık yazın"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-900 outline-none focus:border-rose-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Açıklama
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Karşılaştığınız durumu, ilgili sayfa bağlantısını veya önerinizi detaylıca yazın..."
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-900 outline-none focus:border-rose-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingTicket}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 py-3 text-xs font-extrabold text-white shadow-sm transition"
              >
                {isSubmittingTicket ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                <span>{isSubmittingTicket ? 'Kaydediliyor...' : 'Destek Talebini Gönder'}</span>
              </button>
            </form>
          </section>

          {/* Ticket Status Lookup */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Ticket className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
                <span>Talep Durumu Sorgula</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Takip kodunuz (EDW-...) ve e-postanız ile güncel durumu görüntüleyin.
              </p>
            </div>

            <form onSubmit={handleLookupTicket} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                  placeholder="EDW-123456"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono uppercase text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <input
                  type="email"
                  value={lookupEmail}
                  onChange={(e) => setLookupEmail(e.target.value)}
                  placeholder="E-posta adresi"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={isLookingUp}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 py-2.5 text-xs font-bold text-slate-800 dark:text-slate-200 transition disabled:opacity-60"
              >
                {isLookingUp && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Talebi Sorgula</span>
              </button>
            </form>

            {lookupError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                {lookupError}
              </div>
            )}

            {lookupResult && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-slate-800/60 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold text-slate-900 dark:text-white">
                    {lookupResult.ticketCode}
                  </span>
                  <span
                    className={`rounded-lg border px-2 py-0.5 text-[11px] font-bold ${
                      (STATUS_LABELS[lookupResult.status] || STATUS_LABELS.open).tone
                    }`}
                  >
                    {(STATUS_LABELS[lookupResult.status] || STATUS_LABELS.open).label}
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {lookupResult.subject}
                </div>
                {lookupResult.message && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {lookupResult.message}
                  </p>
                )}
                <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(lookupResult.createdAt).toLocaleDateString('tr-TR')}
                  </span>
                  <span>·</span>
                  <span>{lookupResult.category}</span>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Talepleriniz gizlilik esaslarına uygun şekilde güvenle saklanır.</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
