export interface RouteMetadata {
  tab: string;
  path: string;
  aliases?: string[];
  title: string;
  description: string;
  siteName: string;
  publicAccess: boolean;
  indexable: boolean;
  keywords?: string;
}

export const APP_ROUTES: RouteMetadata[] = [
  {
    tab: 'dashboard',
    path: '/anasayfa',
    aliases: ['/'],
    title: 'EduWiki Akademi — 5. Sınıf Maarif Sanal Derslik Platformu',
    description:
      '5. Sınıf Türkiye Yüzyılı Maarif Modeli dersleri, MEB yazılı provaları, 3D fen laboratuvarı, eğitici oyunlar ve AI öğretmen destekli sanal derslik.',
    siteName: 'EduWiki Akademi',
    publicAccess: true,
    indexable: true,
    keywords: 'EduWiki Akademi, 5. sınıf maarif modeli, sanal derslik, MEB yazılı, online eğitim',
  },
  {
    tab: 'english-portal',
    path: '/ingilizce',
    title: 'EduWiki Akademi İngilizce Portalı — 5. Sınıf ÇYD & Maarif',
    description:
      'EduWiki Akademi İngilizce Portalı: 5. sınıf ÇYD ve Maarif İngilizce üniteleri, sesli kelime kartları, video dersler, dikte atölyesi, oyunlar ve Almanca A1.1.',
    siteName: 'EduWiki Akademi İngilizce Portalı',
    publicAccess: true,
    indexable: true,
    keywords: 'EduWiki Akademi İngilizce Portalı, 5. sınıf ÇYD İngilizce, ortaokul İngilizce, kelime oyunları',
  },
  {
    tab: 'unit-explorer',
    path: '/dersler',
    aliases: ['/uniteler'],
    title: 'Dersler & 5. Sınıf Maarif Üniteleri | EduWiki Akademi',
    description:
      'Matematik, Fen Bilimleri, Türkçe, Sosyal Bilgiler, Din Kültürü, Bilişim ve İngilizce 5. sınıf Türkiye Yüzyılı Maarif Modeli ünite ve kazanımları.',
    siteName: 'EduWiki Akademi',
    publicAccess: true,
    indexable: true,
    keywords: '5. sınıf dersler, maarif modeli üniteler, matematik, fen bilimleri, türkçe',
  },
  {
    tab: 'meb-exams',
    path: '/yazililar',
    aliases: ['/meb-yazili'],
    title: '5. Sınıf 1. & 2. Dönem Yazılı Provaları | EduWiki Akademi',
    description:
      'MEB 2026-2027 müfredatına uygun tüm dersler için açık uçlu ve çoktan seçmeli 1. ve 2. dönem yazılı provaları ile sözlü hazırlık merkezi.',
    siteName: 'EduWiki Akademi',
    publicAccess: true,
    indexable: true,
  },
  {
    tab: 'bursluluk',
    path: '/bursluluk',
    aliases: ['/iokbs'],
    title: '5. Sınıf Bursluluk (İOKBS) Deneme Sınavı | EduWiki Akademi',
    description:
      'Gerçek süreli 5. sınıf İOKBS bursluluk deneme sınavı, etkileşimli A/B/C/D optik form, 3 yanlış 1 doğru net hesabı ve tahmini 500 puan karnesi.',
    siteName: 'EduWiki Akademi',
    publicAccess: true,
    indexable: true,
  },
  {
    tab: 'simulations',
    path: '/laboratuvar',
    aliases: ['/deneyler', '/3d-lab'],
    title: '3D Fen & Matematik Laboratuvarı | EduWiki Akademi',
    description:
      '3D Güneş–Dünya–Ay simülasyonu, 3D geometrik cisimler açınımı, maddenin halleri, dinamometre, elektrik devresi, kesir ve açı ölçer deneyleri.',
    siteName: 'EduWiki Akademi',
    publicAccess: true,
    indexable: true,
  },
  {
    tab: 'turkey-spelling',
    path: '/harita-yazim',
    aliases: ['/turkiye-haritasi'],
    title: 'Türkiye Haritası & Yazım Dedektifi | EduWiki Akademi',
    description:
      '7 coğrafi bölgemizi tanıtan interaktif Türkiye haritası avı ve TDK yazım-noktalama kurallarını öğreten Türkçe yazım dedektifi oyunu.',
    siteName: 'EduWiki Akademi',
    publicAccess: true,
    indexable: true,
  },
  {
    tab: 'live-arena',
    path: '/canli-arena',
    aliases: ['/yarisma'],
    title: 'Canlı Bilgi Yarışması Arenası | EduWiki Akademi',
    description:
      '6 haneli oda koduyla sınıf arkadaşlarınla aynı anda yarışabileceğin gerçek zamanlı WebSocket tabanlı canlı bilgi yarışması arenası.',
    siteName: 'EduWiki Akademi',
    publicAccess: true,
    indexable: true,
  },
  {
    tab: 'articles',
    path: '/makaleler',
    title: 'Eğitim Makaleleri & Sınav Stratejileri | EduWiki Akademi',
    description:
      'Verimli ders çalışma teknikleri, Maarif Modeli rehberliği, sınav stratejileri ve bilim-teknoloji makaleleri kütüphanesi.',
    siteName: 'EduWiki Akademi',
    publicAccess: true,
    indexable: true,
  },
  {
    tab: 'videos',
    path: '/videolar',
    title: '5. Sınıf Video Ders Kütüphanesi | EduWiki Akademi',
    description:
      'Tüm dersler için seçkin konu anlatım videoları, zaman damgalı ders notları ve etkileşimli video izleme deneyimi.',
    siteName: 'EduWiki Akademi',
    publicAccess: true,
    indexable: true,
  },
  {
    tab: 'games',
    path: '/oyunlar',
    title: 'Eğitici Oyunlar & Oxford İngilizce | EduWiki Akademi',
    description:
      'Oxford İngilizce kelime oyunları, matematik zekâ yarışmaları ve hafıza kartlarıyla eğlenerek öğren.',
    siteName: 'EduWiki Akademi',
    publicAccess: true,
    indexable: true,
  },
  {
    tab: 'mistakes',
    path: '/hata-defteri',
    title: 'Akıllı Hata Defterim & Aralıklı Tekrar | EduWiki Akademi',
    description:
      'Deneme ve testlerde yanlış yaptığın soruları kaydet, aralıklı tekrar planıyla kalıcı öğrenme sağla.',
    siteName: 'EduWiki Akademi',
    publicAccess: false,
    indexable: false,
  },
  {
    tab: 'dictionary',
    path: '/sozluk',
    aliases: ['/turkce-sozluk', '/atasozleri', '/deyimler'],
    title: 'EduWiki Sözlük — Güncel Türkçe Sözlük, Atasözleri ve Deyimler (TDK)',
    description:
      'TDK Güncel Türkçe Sözlük verileriyle kelime anlamları, köken bilgisi, edebî örnekler, atasözleri ve deyimler arama portalı. Giriş yapmadan ücretsiz kullanın.',
    siteName: 'EduWiki Sözlük',
    publicAccess: true,
    indexable: true,
    keywords: 'EduWiki Sözlük, TDK sözlük, türkçe sözlük, atasözleri ve deyimler, kelime anlamı',
  },
  {
    tab: 'blog',
    path: '/blog',
    aliases: ['/egitim-blogu'],
    title: 'EduWiki Blog — Eğitim Rehberleri, Sınav Stratejileri ve Maarif Modeli',
    description:
      '5. sınıf Maarif Modeli rehberleri, LGS ve İOKBS bursluluk stratejileri, verimli çalışma teknikleri, okuduğunu anlama ve veli rehberliği yazıları. Giriş yapmadan ücretsiz okuyun.',
    siteName: 'EduWiki Blog',
    publicAccess: true,
    indexable: true,
    keywords: 'EduWiki Blog, eğitim blogu, verimli ders çalışma, maarif modeli rehberi, sınav stratejileri',
  },
  {
    tab: 'support',
    path: '/destek',
    aliases: ['/yardim', '/iletisim'],
    title: 'Destek Merkezi & Yardım | EduWiki Akademi',
    description:
      'EduWiki Akademi yardım merkezi, sıkça sorulan sorular, şifre sıfırlama desteği ve teknik destek talep formu.',
    siteName: 'EduWiki Akademi',
    publicAccess: true,
    indexable: true,
    keywords: 'EduWiki destek, yardım merkezi, şifre sıfırlama, iletişim',
  },
  {
    tab: 'files',
    path: '/dosyalar',
    title: 'Paylaşılan Ders Dosyaları & Özel Arşiv | EduWiki Akademi',
    description:
      'Ders notları, konuşma sınavı örnek metinleri, PDF ve Word dokümanlarını özel bağlantıyla paylaş, incele ve AI ile özetle.',
    siteName: 'EduWiki Akademi',
    publicAccess: true,
    indexable: true,
  },
  {
    tab: 'google-classroom',
    path: '/google-classroom',
    title: 'Google Classroom Entegrasyonu | EduWiki Akademi',
    description: 'Google Classroom sınıflarını, ödevlerini ve öğretmen duyurularını tek yerden takip et.',
    siteName: 'EduWiki Akademi',
    publicAccess: false,
    indexable: false,
  },
  {
    tab: 'classrooms',
    path: '/siniflar',
    title: 'Sınıflar, Ödevler & Sınıf Düellosu | EduWiki Akademi',
    description: 'Sınıf koduyla arkadaşlarına katıl, haftalık ligde yarış ve bilgi düelloları yap.',
    siteName: 'EduWiki Akademi',
    publicAccess: false,
    indexable: false,
  },
  {
    tab: 'voice-mode',
    path: '/sesli-mod',
    title: 'Sesli Yapay Zeka Öğretmen Modu | EduWiki Akademi',
    description: 'Mikrofonla sesli soru sor, anlık sesli ve yazılı konu anlatımı dinle.',
    siteName: 'EduWiki Akademi',
    publicAccess: false,
    indexable: false,
  },
  {
    tab: 'live-classroom',
    path: '/canli-ders',
    title: 'Canlı Ders Simülasyonu & Akıllı Tahta | EduWiki Akademi',
    description: 'Birebir AI öğretmen ve etkileşimli tahta ile adım adım ders işle.',
    siteName: 'EduWiki Akademi',
    publicAccess: false,
    indexable: false,
  },
  {
    tab: 'schedule',
    path: '/program',
    title: 'Haftalık Ders Çalışma Planı | EduWiki Akademi',
    description: 'Sürükle-bırak haftalık ders programı ve kişisel görev takibi.',
    siteName: 'EduWiki Akademi',
    publicAccess: false,
    indexable: false,
  },
  {
    tab: 'coding',
    path: '/kodlama',
    title: 'Python & JavaScript Kodlama Laboratuvarı | EduWiki Akademi',
    description: 'Tarayıcıda Python ve JavaScript kodları yaz, çalıştır ve algoritma geliştir.',
    siteName: 'EduWiki Akademi',
    publicAccess: false,
    indexable: false,
  },
  {
    tab: 'quiz',
    path: '/testler',
    title: 'Otomatik Test & Soru Çözüm Merkezi | EduWiki Akademi',
    description: 'Seviyene ve konuya özel 5 soruluk testler oluştur ve çözümleri incele.',
    siteName: 'EduWiki Akademi',
    publicAccess: false,
    indexable: false,
  },
  {
    tab: 'badges',
    path: '/rozetler',
    title: 'Dinamik Başarı Paneli & Rozetler | EduWiki Akademi',
    description: 'Kazandığın XP puanlarını, seviyeni ve eğitim rozetlerini incele.',
    siteName: 'EduWiki Akademi',
    publicAccess: false,
    indexable: false,
  },
  {
    tab: 'goals-cert',
    path: '/hedefler',
    title: 'Öğrenci Günlüğü, Hedefler & A4 Sertifika | EduWiki Akademi',
    description: 'Günlük çalışma hedeflerini takip et, not tut ve dijital başarı sertifikanı yazdır.',
    siteName: 'EduWiki Akademi',
    publicAccess: false,
    indexable: false,
  },
  {
    tab: 'study-tools',
    path: '/araclar',
    title: 'Pomodoro, Ambiyans & Bilgi Kartları | EduWiki Akademi',
    description: 'Pomodoro zamanlayıcı, odaklanma sesleri ve flashcard çalışma araçları.',
    siteName: 'EduWiki Akademi',
    publicAccess: false,
    indexable: false,
  },
  {
    tab: 'whiteboard',
    path: '/tahta',
    title: 'Sanal Çizim Tahtası | EduWiki Akademi',
    description: 'Matematik ve fen formüllerini özgürce çizebileceğin sanal beyaz tahta.',
    siteName: 'EduWiki Akademi',
    publicAccess: false,
    indexable: false,
  },
  {
    tab: 'speech-studio',
    path: '/konusma-studyosu',
    title: 'Konuşma & Dinleme Sınav Stüdyosu | EduWiki Akademi',
    description: 'Türkçe sözlü anlatım ve İngilizce dinleme–telaffuz sınav pratiği.',
    siteName: 'EduWiki Akademi',
    publicAccess: false,
    indexable: false,
  },
  {
    tab: 'mind-map',
    path: '/zihin-haritasi',
    title: 'Zihin Haritası & Kazanım Ağacı | EduWiki Akademi',
    description: 'Sürüklenebilir ünite kavram haritaları ve görsel öğrenme ağacı.',
    siteName: 'EduWiki Akademi',
    publicAccess: false,
    indexable: false,
  },
  {
    tab: 'parent-teacher',
    path: '/veli-ogretmen',
    title: 'Veli/Öğretmen Analitik & A/B Yazılı Paneli | EduWiki Akademi',
    description: 'Öğrenci kazanım analitiği ve yazdırılabilir A/B grubu yazılı sınav oluşturucu.',
    siteName: 'EduWiki Akademi',
    publicAccess: false,
    indexable: false,
  },
  {
    tab: 'data-lab',
    path: '/veri-lab',
    title: 'SQL & Grafik Laboratuvarı | EduWiki Akademi',
    description: 'Etkileşimli SQLite sorguları ve istatistiksel grafik analizi.',
    siteName: 'EduWiki Akademi',
    publicAccess: false,
    indexable: false,
  },
  {
    tab: 'about-us',
    path: '/hakkimizda',
    aliases: ['/hakkimizde'],
    title: 'Hakkımızda | EduWiki Akademi',
    description:
      'EduWiki Akademi’nin vizyonu, Türkiye Yüzyılı Maarif Modeli uyumu ve yapay zeka destekli sanal derslik teknolojileri hakkında bilgi edinin.',
    siteName: 'EduWiki Akademi',
    publicAccess: true,
    indexable: true,
  },
  {
    tab: 'legal',
    path: '/gizlilik',
    aliases: ['/kvkk', '/kullanim-sartlari'],
    title: 'Gizlilik Politikası, Kullanım Şartları & KVKK | EduWiki Akademi',
    description: 'EduWiki Akademi gizlilik politikası, çerez bilgilendirmesi, kullanım şartları ve KVKK metni.',
    siteName: 'EduWiki Akademi',
    publicAccess: true,
    indexable: true,
  },
];

export function normalizePathname(rawPath: string): string {
  const withoutQuery = rawPath.split('?')[0].split('#')[0].trim().toLowerCase();
  if (!withoutQuery || withoutQuery === '/') return '/';
  return withoutQuery.endsWith('/') ? withoutQuery.slice(0, -1) : withoutQuery;
}

export function getRouteByTab(tab: string): RouteMetadata {
  return APP_ROUTES.find((r) => r.tab === tab) || APP_ROUTES[0];
}

export function getRouteByLocation(pathname: string, hostname = '', search = ''): RouteMetadata {
  const host = hostname.toLowerCase();
  const cleanPath = normalizePathname(pathname);

  if (host.startsWith('ingilizce.') || cleanPath === '/ingilizce' || cleanPath.startsWith('/ingilizce/')) {
    return getRouteByTab('english-portal');
  }

  try {
    const params = new URLSearchParams(search);
    if (params.get('portal') === 'ingilizce') {
      return getRouteByTab('english-portal');
    }
  } catch {
    // Ignore malformed query
  }

  const matched = APP_ROUTES.find(
    (r) =>
      r.path === cleanPath ||
      (r.aliases && r.aliases.includes(cleanPath)) ||
      (cleanPath !== '/' && cleanPath.startsWith(`${r.path}/`))
  );

  return matched || APP_ROUTES[0];
}

export function slugifyTR(text: string): string {
  const map: Record<string, string> = {
    ç: 'c',
    Ç: 'c',
    ğ: 'g',
    Ğ: 'g',
    ı: 'i',
    I: 'i',
    İ: 'i',
    ö: 'o',
    Ö: 'o',
    ş: 's',
    Ş: 's',
    ü: 'u',
    Ü: 'u',
    â: 'a',
    Â: 'a',
    î: 'i',
    Î: 'i',
    û: 'u',
    Û: 'u',
  };
  return (text || '')
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

export function subjectToSlug(subject: string): string {
  const s = slugifyTR(subject || '');
  if (!s) return 'genel';
  if (s.startsWith('turkce')) return 'turkce';
  if (s.startsWith('sosyal-bilgiler')) return 'sosyal-bilgiler';
  if (s.startsWith('din-kulturu')) return 'din-kulturu';
  if (s.startsWith('bilisim')) return 'bilisim';
  return s;
}

export function parseFileSlugPath(pathname: string): { subjectSlug: string; fileSlug: string } | null {
  const clean = normalizePathname(pathname);
  const match = clean.match(/^\/dosyalar\/([a-z0-9-]+)\/([a-z0-9-]+)$/i);
  if (!match) return null;
  return {
    subjectSlug: match[1].toLowerCase(),
    fileSlug: match[2].toLowerCase(),
  };
}

export function parseDictionaryPath(pathname: string): string | null {
  const clean = normalizePathname(pathname);
  const match = clean.match(/^\/sozluk\/(.+)$/i);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]).trim();
  } catch {
    return match[1].trim();
  }
}

export function parseBlogSlugPath(pathname: string): string | null {
  const clean = normalizePathname(pathname);
  const match = clean.match(/^\/(?:blog|egitim-blogu)\/([a-z0-9-]+)$/i);
  if (!match) return null;
  return match[1].toLowerCase();
}

