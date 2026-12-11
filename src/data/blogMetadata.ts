export type BlogCategory =
  | 'Maarif Modeli'
  | 'Sınav Stratejileri'
  | 'Verimli Çalışma'
  | 'Matematik & Fen'
  | 'Dijital & Kodlama'
  | 'Rehberlik & Veli';

export type BlogCoverKey = 'study' | 'science' | 'coding' | 'calm' | 'literature' | 'geography';

export interface BlogPostMeta {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: BlogCategory;
  readTime: string;
  publishedDate: string;
  isoDate: string;
  authorName: string;
  authorRole: string;
  summary: string;
  coverKey: BlogCoverKey;
  tags: string[];
  featured?: boolean;
}

export const BLOG_POSTS_METADATA: BlogPostMeta[] = [
  {
    id: 'blog-maarif-modeli-rehberi',
    slug: 'turkiye-yuzyili-maarif-modeli-5-sinif-rehberi',
    title: 'Türkiye Yüzyılı Maarif Modeli: 5. Sınıf Öğrenci ve Veli Rehberi',
    subtitle:
      'Ezberden beceri temelli öğrenmeye geçişte yeni ders yapısını, açık uçlu yazılı mantığını ve evdeki çalışma düzenini anlama kılavuzu.',
    category: 'Maarif Modeli',
    readTime: '6 dk okuma',
    publishedDate: '4 Aralık 2026',
    isoDate: '2026-12-04',
    authorName: 'Öğr. Gör. Murat Demir',
    authorRole: 'Müfredat ve Ölçme Değerlendirme Uzmanı',
    summary:
      'Yeni Maarif Modeli yalnızca bilgiyi hatırlamayı değil; kavramlar arası ilişki kurmayı, günlük hayat problemlerini yorumlamayı ve açık uçlu sorularda akıl yürütmeyi ölçer.',
    coverKey: 'study',
    tags: ['Maarif Modeli', '5. Sınıf', 'Açık Uçlu Yazılı', 'MEB Müfredatı'],
    featured: true,
  },
  {
    id: 'blog-turlama-ve-iokbs-taktigi',
    slug: 'lgs-ve-iokbs-bursluluk-sinavinda-net-artiran-turlama-taktigi',
    title: 'İOKBS Bursluluk ve LGS’de Süre Yetiştirme: 3 Turlu Çözüm Stratejisi',
    subtitle:
      'Zor bir soruyla inatlaşmadan tüm kitapçığı zamanında bitirmeyi ve dikkatsizlik kaynaklı boşları en aza indirmeyi sağlayan pratik sistem.',
    category: 'Sınav Stratejileri',
    readTime: '5 dk okuma',
    publishedDate: '1 Aralık 2026',
    isoDate: '2026-12-01',
    authorName: 'Psk. Dan. Zeynep Kaya',
    authorRole: 'Sınav Koçluğu ve Rehberlik Uzmanı',
    summary:
      'Sınavda zamanın yetmemesinin temel nedeni bilgi eksikliği değil, tek bir zor soruya 4-5 dakika harcanmasıdır. 3 turlu çözüm tekniği bu kaybı ortadan kaldırır.',
    coverKey: 'calm',
    tags: ['İOKBS Bursluluk', 'LGS', 'Turlama Tekniği', 'Zaman Yönetimi'],
  },
  {
    id: 'blog-pomodoro-aktif-hatirlama',
    slug: 'pomodoro-ve-aktif-hatirlama-ile-kalici-ogrenme',
    title: 'Ezber Yapmadan Kalıcı Öğrenme: Pomodoro ve Aktif Hatırlama Yöntemi',
    subtitle:
      'Saatlerce aynı sayfaya bakmak yerine beynin bilgiyi geri çağırma kasını güçlendiren bilimsel çalışma döngüsü.',
    category: 'Verimli Çalışma',
    readTime: '6 dk okuma',
    publishedDate: '28 Kasım 2026',
    isoDate: '2026-11-28',
    authorName: 'Doç. Dr. Emre Çelik',
    authorRole: 'Bilişsel Öğrenme Araştırmacısı',
    summary:
      'Kitabın altını çizerek tekrar tekrar okumak aşinalık yanılgısı oluşturur. Gerçek öğrenme, kitabı kapatıp bilgiyi kendi cümlelerinle hatırlamaya çalıştığın anda başlar.',
    coverKey: 'study',
    tags: ['Aktif Hatırlama', 'Pomodoro', 'Kalıcı Hafıza', 'Tekrar Planı'],
  },
  {
    id: 'blog-yeni-nesil-matematik-cozumu',
    slug: 'yeni-nesil-matematik-sorulari-nasil-cozulur',
    title: 'Yeni Nesil Matematik Problemlerini Adım Adım Çözme Rehberi',
    subtitle:
      'Uzun paragraflı, görselli ve grafikli matematik sorularını sadeleştirerek denkleme ve çözüme dönüştürmenin 4 net adımı.',
    category: 'Matematik & Fen',
    readTime: '7 dk okuma',
    publishedDate: '24 Kasım 2026',
    isoDate: '2026-11-24',
    authorName: 'Selim Kurt',
    authorRole: 'Matematik Öğretmeni ve Soru Yazarı',
    summary:
      'Yeni nesil matematik soruları çoğu zaman zor işlemlerden değil, metindeki verileri sadeleştirememekten dolayı çözülemez. Doğru okuma sırası soruyu yarı yarıya kolaylaştırır.',
    coverKey: 'study',
    tags: ['Matematik', 'Yeni Nesil Sorular', 'Problem Çözme', 'Kesirler'],
  },
  {
    id: 'blog-paragraf-ve-okudugunu-anlama',
    slug: 'hizli-okuma-ve-paragraf-anlama-teknikleri',
    title: 'Paragraf Sorularında Hız ve Dikkat: Ana Düşünceyi Bulma Yöntemleri',
    subtitle:
      'Türkçe ve sözel derslerde iki şık arasında kalmayı önleyen soru kökü analizi ve günlük okuma alışkanlığı.',
    category: 'Sınav Stratejileri',
    readTime: '5 dk okuma',
    publishedDate: '20 Kasım 2026',
    isoDate: '2026-11-20',
    authorName: 'Elif Aksoy',
    authorRole: 'Türkçe Öğretmeni',
    summary:
      'Tüm derslerin temeli okuduğunu doğru anlamaktan geçer. Soru kökündeki olumsuz ifadeleri doğru okumak ve yazarın amacını yakalamak netleri doğrudan yükseltir.',
    coverKey: 'literature',
    tags: ['Türkçe', 'Paragraf', 'Okuduğunu Anlama', 'TDK Yazım'],
  },
  {
    id: 'blog-sinav-kaygisi-nefes-egzersizi',
    slug: 'sinav-kaygisi-ve-heyecan-kontrolu-nefes-egzersizleri',
    title: 'Sınav Kaygısını Yönetme: 4-7-8 Nefes Egzersizi ve Zihin Hazırlığı',
    subtitle:
      'Sınav sabahı veya deneme anında kalp çarpıntısı başladığında dikkati yeniden toplayan 90 saniyelik fizyolojik yöntemler.',
    category: 'Rehberlik & Veli',
    readTime: '4 dk okuma',
    publishedDate: '16 Kasım 2026',
    isoDate: '2026-11-16',
    authorName: 'Uzm. Klinik Psk. Derya Güneş',
    authorRole: 'Çocuk ve Ergen Psikoloğu',
    summary:
      'Ölçülü heyecan zihni uyanık tutar ancak aşırı kaygı bildiklerinizi hatırlamanızı zorlaştırır. Doğru nefes ritmi dakikalar içinde dikkati geri kazandırır.',
    coverKey: 'calm',
    tags: ['Sınav Kaygısı', 'Odaklanma', 'Nefes Egzersizi', 'Motivasyon'],
  },
  {
    id: 'blog-fen-deney-ve-gozlem',
    slug: 'fen-bilimlerinde-deney-ve-gozlemle-ogrenme',
    title: 'Fen Bilimlerinde Ezber Yerine Deney, Gözlem ve Neden-Sonuç İlişkisi',
    subtitle:
      'Güneş-Dünya-Ay hareketlerinden kuvvet ve dinamometreye kadar soyut fen konularını somutlaştırarak anlama yolları.',
    category: 'Matematik & Fen',
    readTime: '5 dk okuma',
    publishedDate: '12 Kasım 2026',
    isoDate: '2026-11-12',
    authorName: 'Dr. Hakan Yavuz',
    authorRole: 'Fen Bilimleri Eğitimcisi',
    summary:
      'Fen Bilimleri deneysel bir bilimdir. Değişkenleri kontrol etmeyi öğrenen bir öğrenci hem laboratuvarda hem de yorum sorularında çok daha sağlam çıkarımlar yapar.',
    coverKey: 'science',
    tags: ['Fen Bilimleri', 'Bilimsel Yöntem', '3D Deney', 'Güneş Dünya Ay'],
  },
  {
    id: 'blog-dijital-okuryazarlik-algoritma',
    slug: 'cocuklar-icin-guvenli-dijital-yasam-ve-algoritmik-dusunme',
    title: 'Öğrenciler İçin Dijital Okuryazarlık, Siber Güvenlik ve Algoritmik Düşünme',
    subtitle:
      'Güçlü şifre alışkanlığından kaynak doğrulamaya ve günlük hayat problemlerini algoritma basamaklarına ayırmaya pratik kılavuz.',
    category: 'Dijital & Kodlama',
    readTime: '6 dk okuma',
    publishedDate: '8 Kasım 2026',
    isoDate: '2026-11-08',
    authorName: 'Müh. Canan Eren',
    authorRole: 'Bilişim Teknolojileri ve Kodlama Eğitmeni',
    summary:
      'Teknolojiyi yalnızca tüketen değil, güvenli kullanan ve arkasındaki mantığı çözen öğrenciler hem bilişim dersinde hem diğer derslerde planlı düşünme avantajı elde eder.',
    coverKey: 'coding',
    tags: ['Bilişim', 'Siber Güvenlik', 'Algoritma', 'Python'],
  },
  {
    id: 'blog-veli-destegi-ve-evde-calisma',
    slug: 'verimli-ders-calisma-programi-ve-veli-destegi',
    title: 'Evde Verimli Çalışma Ortamı ve Veli Desteği: Baskı Kurmadan Motivasyon',
    subtitle:
      'Sürekli uyarı yerine çocuğun kendi sorumluluğunu almasını destekleyen haftalık plan, uyku düzeni ve iletişim ilkeleri.',
    category: 'Rehberlik & Veli',
    readTime: '5 dk okuma',
    publishedDate: '3 Kasım 2026',
    isoDate: '2026-11-03',
    authorName: 'Psk. Dan. Zeynep Kaya',
    authorRole: 'Aile ve Öğrenci Danışmanı',
    summary:
      'Düzenli bir çalışma masası, sabit uyku saati ve kıyaslamadan uzak destekleyici bir aile dili, öğrencinin içsel motivasyonunu kalıcı olarak güçlendirir.',
    coverKey: 'study',
    tags: ['Veli Rehberi', 'Çalışma Ortamı', 'Haftalık Plan', 'İçsel Motivasyon'],
  },
  {
    id: 'blog-ingilizce-kelime-dinleme',
    slug: 'yabanci-dil-ve-ingilizce-kelime-ogrenme-teknikleri',
    title: 'İngilizce ve Yabancı Dil Öğrenmede Kalıcı Kelime ve Dinleme Teknikleri',
    subtitle:
      'Liste ezberlemek yerine bağlam içinde cümle kurarak, gölgeleme tekniğiyle konuşarak ve günlük 10 dakikalık dinlemeyle dili aktif kullanma rehberi.',
    category: 'Maarif Modeli',
    readTime: '6 dk okuma',
    publishedDate: '7 Aralık 2026',
    isoDate: '2026-12-07',
    authorName: 'Seda Yılmaz',
    authorRole: 'İngilizce Öğretmeni (Çoklu Yabancı Dil Koordinatörü)',
    summary:
      'Yabancı dil kelimelerini tek başına Türkçe karşılıklarıyla ezberlemek yerine kısa kalıplar içinde duymak ve sesli tekrar etmek kalıcılığı üç katına çıkarır.',
    coverKey: 'literature',
    tags: ['İngilizce Portalı', 'Çoklu Yabancı Dil', 'Kelime Öğrenme', 'Dinleme'],
  },
  {
    id: 'blog-sosyal-bilgiler-harita',
    slug: 'sosyal-bilgiler-harita-okuma-ve-tarihsel-empati',
    title: 'Sosyal Bilgiler’de Harita Okuma, Ölçek Hesabı ve Tarihsel Empati',
    subtitle:
      '7 coğrafi bölgeden fiziki harita renklerine, kronoloji şeritlerinden kültür mirası yorumlamaya kadar Sosyal Bilgiler başarısının temel taşları.',
    category: 'Maarif Modeli',
    readTime: '6 dk okuma',
    publishedDate: '6 Aralık 2026',
    isoDate: '2026-12-06',
    authorName: 'Dr. Orhan Kaya',
    authorRole: 'Sosyal Bilgiler ve Tarih Eğitimcisi',
    summary:
      'Haritalardaki yeşil rengin orman değil alçak yükselti anlamına geldiğini bilmek ve tarihî olayları kendi döneminin şartlarıyla okumak Sosyal Bilgiler sorularını kolaylaştırır.',
    coverKey: 'geography',
    tags: ['Sosyal Bilgiler', 'Harita Okuma', '7 Bölge', 'Tarih'],
  },
  {
    id: 'blog-yazili-haftasi-hata-defteri',
    slug: 'yazili-haftasi-hazirlik-ve-hata-defteri-yontemi',
    title: 'Yazılı Haftasında Panik Yapmadan Hazırlık ve Akıllı Hata Defteri Yöntemi',
    subtitle:
      'Son gece sabahlama yerine 10 günlük yazılı geri sayım planı kurma ve yanlış yapılan soruları tekrar ederek aynı hatayı bir daha yapmama tekniği.',
    category: 'Sınav Stratejileri',
    readTime: '5 dk okuma',
    publishedDate: '5 Aralık 2026',
    isoDate: '2026-12-05',
    authorName: 'Psk. Dan. Zeynep Kaya',
    authorRole: 'Sınav Koçluğu ve Rehberlik Uzmanı',
    summary:
      'Yazılı haftasında asıl farkı doğru çözdüğün soruları tekrarlamak değil, daha önce yanlış yaptığın soruları 2, 4 ve 7 gün arayla yeniden çözmek oluşturur.',
    coverKey: 'study',
    tags: ['Yazılı Haftası', 'Hata Defteri', 'Aralıklı Tekrar', '1. Dönem'],
  },
  {
    id: 'blog-feynman-teknigi',
    slug: 'feynman-teknigi-ile-zor-konulari-basitce-ogrenme',
    title: 'Feynman Tekniği: Karmaşık Konuları 4 Adımda Kalıcı Kavrama Sanatı',
    subtitle:
      'Nobel ödüllü fizikçi Richard Feynman’ın ağır terimler arkasına saklanmadan her konuyu 10 yaşındaki bir çocuğa anlatır gibi sadeleştirme yöntemi.',
    category: 'Verimli Çalışma',
    readTime: '5 dk okuma',
    publishedDate: '3 Aralık 2026',
    isoDate: '2026-12-03',
    authorName: 'Prof. Dr. Deniz Arslan',
    authorRole: 'Fizik ve Eğitim Bilimci',
    summary:
      'Bir konuyu sade ve günlük örneklerle açıklayamıyorsanız o konuyu henüz tam kavramamışsınız demektir. Takıldığınız yer, tam olarak çalışmanız gereken boşluktur.',
    coverKey: 'science',
    tags: ['Feynman Tekniği', 'Kavramsal Anlama', 'Analoji', 'Hızlı Öğrenme'],
  },
  {
    id: 'blog-cornell-ve-zihin-haritasi',
    slug: 'etkili-ders-notu-tutma-cornell-ve-zihin-haritasi',
    title: 'Etkili Ders Notu Tutma: Cornell Yöntemi ve Zihin Haritaları',
    subtitle:
      'Sayfayı baştan sona düz yazı gibi doldurmak yerine soru sütunu, anahtar kelimeler ve görsel dallanmayla tekrar süresini yarıya indirme.',
    category: 'Verimli Çalışma',
    readTime: '6 dk okuma',
    publishedDate: '2 Aralık 2026',
    isoDate: '2026-12-02',
    authorName: 'Doç. Dr. Emre Çelik',
    authorRole: 'Bilişsel Öğrenme Araştırmacısı',
    summary:
      'Sayfanın soluna anahtar soruları, sağına kısa notları ve en altına üç cümlelik özeti yazmak, defterinizi aynı anda hazır bir sınav çalışma kartına dönüştürür.',
    coverKey: 'literature',
    tags: ['Cornell Notu', 'Zihin Haritası', 'Ders Notu', 'Görsel Hafıza'],
  },
  {
    id: 'blog-kesirler-ondalik-yuzdeler',
    slug: 'kesirler-ondalik-gosterim-ve-yuzdeler-gunluk-hayat',
    title: 'Kesirler, Ondalık Gösterim ve Yüzdeler Arasındaki Köprü',
    subtitle:
      'Payda eşitlemeden mağaza indirimine, 1/4 = 0,25 = %25 dönüşümlerini tek tabloda kavrama ve oran problemlerinde hata yapmama yolları.',
    category: 'Matematik & Fen',
    readTime: '6 dk okuma',
    publishedDate: '30 Kasım 2026',
    isoDate: '2026-11-30',
    authorName: 'Selim Kurt',
    authorRole: 'Matematik Öğretmeni ve Soru Yazarı',
    summary:
      'Kesirler, ondalık gösterimler ve yüzdeler aslında aynı miktarı anlatmanın üç farklı dilidir. Aralarındaki dönüşüm köprüsünü kuran öğrenci işlem hızını katlar.',
    coverKey: 'study',
    tags: ['Kesirler', 'Ondalık Gösterim', 'Yüzdeler', '5. Sınıf Matematik'],
  },
  {
    id: 'blog-python-ve-blok-kodlama',
    slug: 'python-ve-blok-kodlamaya-ilk-adim-degiskenler-donguler',
    title: 'Blok Kodlamadan Python’a İlk Adım: Değişkenler, Koşullar ve Döngüler',
    subtitle:
      'Görsel bloklardan metin tabanlı programlamaya geçerken değişken kutuları, if-else karar yapıları ve for döngülerini oyunlaştırarak öğrenme.',
    category: 'Dijital & Kodlama',
    readTime: '6 dk okuma',
    publishedDate: '26 Kasım 2026',
    isoDate: '2026-11-26',
    authorName: 'Müh. Canan Eren',
    authorRole: 'Bilişim Teknolojileri ve Kodlama Eğitmeni',
    summary:
      'Programlama öğrenirken ezberlenecek kurallar değil; bilgiyi saklayan değişkenler, karar veren koşullar ve işi tekrarlayan döngüler temel taşını oluşturur.',
    coverKey: 'coding',
    tags: ['Python', 'Blok Kodlama', 'Döngüler', 'Değişkenler'],
  },
  {
    id: 'blog-yapay-zeka-ogrenme-ortagi',
    slug: 'yapay-zekayi-kopya-araci-degil-ogrenme-ortagi-olarak-kullanma',
    title: 'Yapay Zekayı Ödev Yaptırma Aracı Değil, Kişisel Ders Koçu Olarak Kullanma',
    subtitle:
      'Doğrudan cevap istemek yerine ipucu talep etme, kendi çözümündeki hatayı buldurma ve Sokratik soru sorma yöntemleriyle gerçek öğrenme.',
    category: 'Dijital & Kodlama',
    readTime: '5 dk okuma',
    publishedDate: '22 Kasım 2026',
    isoDate: '2026-11-22',
    authorName: 'Öğr. Gör. Murat Demir',
    authorRole: 'Eğitim Teknolojileri Danışmanı',
    summary:
      'Yapay zekaya sadece "cevabı ver" demek sınav gününde öğrenciyi savunmasız bırakır; ama adım adım ipucu istemek öğrenmeyi benzersiz biçimde hızlandırır.',
    coverKey: 'coding',
    tags: ['Yapay Zeka', 'Sokratik Öğrenme', 'Etik Kullanım', 'Özel Ders'],
  },
  {
    id: 'blog-uyku-beslenme-ekran-dengesi',
    slug: 'uyku-beslenme-ve-ekran-dengesiyle-okul-basarisi',
    title: 'Uyku Düzeni, Dikkat Süresi ve Ekran Dengesi: Başarıyı Besleyen Alışkanlıklar',
    subtitle:
      'Gün içinde öğrenilen bilgilerin gece uykusunda kalıcı hafızaya nasıl işlendiği ve ekran süresini sağlıklı sınırlamanın pratik yolları.',
    category: 'Rehberlik & Veli',
    readTime: '5 dk okuma',
    publishedDate: '18 Kasım 2026',
    isoDate: '2026-11-18',
    authorName: 'Uzm. Klinik Psk. Derya Güneş',
    authorRole: 'Çocuk ve Ergen Psikoloğu',
    summary:
      'Kaliteli uyku, düzenli su tüketimi ve yatmadan önce ekran molası vermek; öğrencinin gün boyu dikkatini korumasında ek test çözmek kadar belirleyicidir.',
    coverKey: 'calm',
    tags: ['Uyku Düzeni', 'Ekran Dengesi', 'Odaklanma', 'Sağlıklı Çalışma'],
  },
];

export function findBlogMetaBySlug(slug: string): BlogPostMeta | undefined {
  const clean = (slug || '').trim().toLowerCase();
  return BLOG_POSTS_METADATA.find((p) => p.slug === clean);
}
