// Türkiye Yüzyılı Maarif Modeli - 5. Sınıf Müfredat ve İçerik Veritabanı
export interface Maarif5Topic {
  title: string;
  subtopics: string[];
}

export interface Maarif5ExamQuestion {
  id: number;
  question: string;
  type: 'coktan_secmeli' | 'acik_uclu';
  options?: string[];
  correctAnswer: number | string;
  solution: string;
  points: number;
  kazanimKodu: string;
}

export interface Maarif5Unit {
  id: string;
  unitNumber: number;
  title: string;
  description: string;
  semester: 1 | 2;
  topics: Maarif5Topic[];
  kazanimlar: string[];
  video: {
    title: string;
    youtubeId: string;
    duration: string;
    instructor: string;
    summary: string;
  };
  quiz: {
    title: string;
    questions: {
      id: number;
      question: string;
      options: string[];
      correctAnswer: number;
      explanation: string;
      hint: string;
    }[];
  };
  flashcards: {
    term: string;
    definition: string;
  }[];
  aiStudyPrompts: string[];
}

export interface Maarif5Subject {
  id: string;
  name: string;
  slug: string;
  icon: string;
  themeColor: {
    primary: string;
    bg: string;
    border: string;
    badge: string;
    accent: string;
  };
  description: string;
  mebWeeklyHours: number;
  totalUnitsCount: number;
  units: Maarif5Unit[];
  termExams: {
    id: string;
    title: string;
    term: '1. Dönem 1. Yazılı' | '1. Dönem 2. Yazılı' | '2. Dönem 1. Yazılı' | '2. Dönem 2. Yazılı';
    scenario: string; // MEB 1. / 2. Senaryo uyumlu
    durationMinutes: number;
    totalPoints: number;
    questions: Maarif5ExamQuestion[];
  }[];
}

export const MAARIF_5_SUBJECTS: Maarif5Subject[] = [
  // 1. MATEMATİK
  {
    id: 'matematik',
    name: 'Matematik',
    slug: 'matematik-5',
    icon: '📐',
    themeColor: {
      primary: 'from-blue-600 to-indigo-600',
      bg: 'bg-blue-50/50 dark:bg-blue-950/20',
      border: 'border-blue-200 dark:border-blue-800',
      badge: 'bg-blue-600 text-white',
      accent: 'text-blue-600 dark:text-blue-400',
    },
    description: 'Geometrik şekiller, milyonlu sayılar, geometrik nicelikler, kesir-ondalık-yüzde, veri analizi, cebirsel düşünme ve olasılık.',
    mebWeeklyHours: 5,
    totalUnitsCount: 7,
    units: [
      {
        id: 'mat-u1',
        unitNumber: 1,
        title: '1. Tema: Geometrik Şekiller',
        description: 'Temel geometrik çizimler (nokta, doğru, doğru parçası, ışın), açı çeşitleri, çokgenler, üçgen türleri ve çember kavramı.',
        semester: 1,
        topics: [
          {
            title: 'Temel Geometrik Kavramlar & Çizimler',
            subtopics: ['Nokta, doğru [AB], doğru parçası AB, ışın [AB', 'Paralel, kesişen ve dik doğrular çizme']
          },
          {
            title: 'Açılar ve Açı Çeşitleri',
            subtopics: ['Dar açı (<90°), Dik açı (90°), Geniş açı (>90°), Doğru açı (180°)', 'İletki ile açı ölçme ve çizme']
          },
          {
            title: 'Çokgenler, Üçgenler & Çember',
            subtopics: ['Çokgenlerin kenar, köşe ve iç açıları', 'Kenar ve açılarına göre üçgen sınıflandırması', 'Çember ve dairenin merkez-yarıçap ilişkisi']
          }
        ],
        kazanimlar: [
          'MAT.5.3.1. Temel geometrik kavramları ve çizimleri (doğru, doğru parçası, ışın, diklik) yorumlar ve oluşturur.',
          'MAT.5.3.2. Açıları dar, dik, geniş ve doğru açı olarak sınıflandırır ve ölçer.',
          'MAT.5.3.3. Çokgenlerin, üçgenlerin ve çemberin temel özelliklerini açıklar.'
        ],
        video: {
          title: '5. Sınıf Matematik Maarif Modeli - 1. Tema: Geometrik Şekiller',
          youtubeId: 'WE0eWUSRuK8',
          duration: '17:50',
          instructor: 'Mehmet Hoca (MEB Maarif Modeli)',
          summary: 'Maarif Modeli 1. Tema: Doğru-ışın-doğru parçası, açıölçer kullanımı, üçgenler ve çember temelleri.'
        },
        quiz: {
          title: '1. Tema: Geometrik Şekiller Tarama Testi',
          questions: [
            {
              id: 1,
              question: 'Başlangıç noktası sabit olup bir yönde sonsuza uzayan geometrik kavram hangisidir?',
              options: ['Doğru parçası', 'Doğru', 'Işın', 'Çember'],
              correctAnswer: 2,
              explanation: 'Işının bir ucu kapalı (başlangıç noktası), diğer ucu okla gösterilerek sonsuza gider: [AB.',
              hint: 'El fenerinden çıkan ışığı düşün.'
            },
            {
              id: 2,
              question: 'Bir üçgenin iki iç açısı 55° ve 75° ise üçüncü iç açısı kaç derecedir?',
              options: ['40°', '50°', '60°', '65°'],
              correctAnswer: 1,
              explanation: 'Üçgenin iç açıları toplamı 180° dir. 55 + 75 = 130°; 180 - 130 = 50°.',
              hint: 'Üçgenin tüm iç açıları toplamı 180° dir.'
            },
            {
              id: 3,
              question: 'Ölçüsü 135° olan bir açı hangi açı çeşidine girer?',
              options: ['Dar açı', 'Dik açı', 'Geniş açı', 'Doğru açı'],
              correctAnswer: 2,
              explanation: 'Ölçüsü 90° den büyük ve 180° den küçük olan açılar geniş açıdır (90° < 135° < 180°).',
              hint: '90° ile 180° arasındaki açıları hatırla.'
            },
            {
              id: 4,
              question: 'Tüm kenar uzunlukları birbirine eşit olan üçgen çeşidi hangisidir?',
              options: ['Çeşitkenar üçgen', 'İkizkenar üçgen', 'Eşkenar üçgen', 'Geniş açılı üçgen'],
              correctAnswer: 2,
              explanation: 'Üç kenar uzunluğu da eşit olan üçgene eşkenar üçgen denir ve her iç açısı 60° dir.',
              hint: 'Üç kenarı da "eş" olan üçgen.'
            }
          ]
        },
        flashcards: [
          { term: 'Işın [AB', definition: 'A noktasından başlayıp B yönünde sonsuza kadar uzanan düz çizgidir.' },
          { term: 'Dik Açı', definition: 'Ölçüsü tam olarak 90° olan açıdır.' },
          { term: 'Yarıçap (r)', definition: 'Çemberin merkezini çember üzerindeki herhangi bir noktaya birleştiren doğru parçasıdır.' }
        ],
        aiStudyPrompts: [
          '5. sınıf Maarif Modeli 1. Tema kapsamında doğru, doğru parçası ve ışını günlük hayattan örneklerle anlat.',
          'Üçgenin iç açılarının neden 180° olduğunu kağıt kesme etkinliğiyle açıkla.'
        ]
      },
      {
        id: 'mat-u2',
        unitNumber: 2,
        title: '2. Tema: Sayılar ve Nicelikler (1) – Doğal Sayılar',
        description: 'Çok basamaklı doğal sayılar (milyonlar), bölük ve basamak değeri, sayıların karşılaştırılması ve dört işlem problemleri.',
        semester: 1,
        topics: [
          {
            title: 'Milyonlar ve Bölükler',
            subtopics: ['9 basamağa kadar doğal sayıları okuma ve yazma', 'Birler, binler ve milyonlar bölüğü']
          },
          {
            title: 'Örüntüler ve Sayı İlişkileri',
            subtopics: ['Belirli bir kurala göre artan örüntüler', 'Eksik terimi bulma ve sonraki adımı tahmin etme']
          },
          {
            title: 'Doğal Sayılarla Dört İşlem & Zihinden İşlem',
            subtopics: ['Eldenli toplama ve onluk bozmalı çıkarma', 'Çarpma ve bölme algoritmaları', 'Tahmin etme stratejileri (yuvarlama)']
          },
          {
            title: 'Üslü İfadeler & Parantezli İşlemler',
            subtopics: ['Bir doğal sayının karesi (a²)', 'Bir doğal sayının küpü (a³)', 'İşlem önceliği ve parantezin rolü']
          }
        ],
        kazanimlar: [
          'MAT.5.1.1. En çok dokuz basamaklı doğal sayıları okur, yazar ve bölük basamak ilişkisini kurar.',
          'MAT.5.1.2. Kuralı verilen sayı ve şekil örüntülerinin istenen adımlarını belirler.',
          'MAT.5.1.3. Doğal sayılarla dört işlem yapar ve günlük hayat problemlerini çözüp modeller.',
          'MAT.5.1.4. Bir doğal sayının karesini ve küpünü üslü ifade olarak gösterir ve değerini hesaplar.'
        ],
        video: {
          title: '5. Sınıf Matematik - Doğal Sayılar ve Milyonlar Konu Anlatımı',
          youtubeId: 'NZQCvqCBt5g',
          duration: '18:40',
          instructor: 'Mehmet Hoca (MEB Maarif Modeli)',
          summary: 'Bölükler ayrımı, basamak değerinin hesaplanışı ve milyonlu sayıları hatasız okuma taktikleri.'
        },
        quiz: {
          title: 'Doğal Sayılar & İşlem Önceliği Tarama Testi',
          questions: [
            {
              id: 1,
              question: '"45 082 309" sayısının milyonlar bölüğündeki sayı ile birler bölüğündeki sayının toplamı kaçtır?',
              options: ['354', '391', '427', '309'],
              correctAnswer: 0,
              explanation: 'Milyonlar bölüğü: 45, Birler bölüğü: 309. Toplam: 45 + 309 = 354.',
              hint: 'Bölükler sağdan sola üçerli ayrılır: Birler (309), Binler (082), Milyonlar (45).'
            },
            {
              id: 2,
              question: '4³ - 3² işleminin sonucu kaçtır?',
              options: ['48', '55', '57', '61'],
              correctAnswer: 1,
              explanation: '4³ = 4 × 4 × 4 = 64. 3² = 3 × 3 = 9. 64 - 9 = 55.',
              hint: 'Bir sayının küpü o sayının 3 kere, karesi ise 2 kere kendisiyle çarpımıdır.'
            },
            {
              id: 3,
              question: '12 + 8 × (15 - 5) işleminin sonucu kaçtır?',
              options: ['92', '200', '132', '80'],
              correctAnswer: 0,
              explanation: 'Önce parantez içi: 15 - 5 = 10. Sonra çarpma: 8 × 10 = 80. Sonra toplama: 12 + 80 = 92.',
              hint: 'İşlem sırası: 1. Parantez içi, 2. Çarpma/Bölme, 3. Toplama/Çıkarma.'
            },
            {
              id: 4,
              question: '3, 7, 11, 15, ▲, 23 sayı örüntüsünde ▲ yerine hangi sayı gelmelidir?',
              options: ['17', '18', '19', '20'],
              correctAnswer: 2,
              explanation: 'Örüntü her adımda +4 artmaktadır: 15 + 4 = 19, 19 + 4 = 23.',
              hint: 'Ardışık iki sayı arasındaki farkı bul.'
            }
          ]
        },
        flashcards: [
          { term: 'Bölük', definition: 'Büyük sayıları kolay okumak için sağdan sola doğru üçerli ayrılan basamak grupları (Birler, Binler, Milyonlar).' },
          { term: 'Basamak Değeri', definition: 'Bir rakamın bulunduğu basamağa göre aldığı değer (Örn: On milyonlar basamağındaki 3 sayısı 30.000.000 değerindedir).' },
          { term: 'Sayının Karesi', definition: 'Bir sayının kendisi ile iki kez çarpılmasıdır (5² = 5 × 5 = 25).' },
          { term: 'Sayının Küpü', definition: 'Bir sayının kendisi ile üç kez çarpılmasıdır (2³ = 2 × 2 × 2 = 8).' }
        ],
        aiStudyPrompts: [
          '5. sınıf öğrencisiyim, bana milyonlu sayıları okumak için eğlenceli bir tekerleme yaz.',
          'İşlem önceliğinde parantezin mantığını günlük hayattan bir örnekle anlat.',
          '5. sınıf doğal sayılarla problem çözme konusunda bana bir soru sor ve cevabımı kontrol et.'
        ]
      },
      {
        id: 'mat-u3',
        unitNumber: 3,
        title: '3. Tema: Geometrik Nicelikler (Çevre ve Alan)',
        description: 'Dikdörtgen ve karenin çevre uzunluğu, birimkarelerden alan bağıntısına geçiş ve aynı çevreye sahip farklı alanlar.',
        semester: 1,
        topics: [
          {
            title: 'Çevre Uzunluğu Hesaplama',
            subtopics: ['Çokgenlerin çevre uzunlukları', 'Dikdörtgen ve karenin çevre ilişkisi']
          },
          {
            title: 'Alan Ölçme ve Dikdörtgenin Alanı',
            subtopics: ['Birimkarelerle alan tahmin etme', 'Dikdörtgenin alanı = kısa kenar × uzun kenar']
          }
        ],
        kazanimlar: [
          'MAT.5.3.4. Dikdörtgenin çevresi ve alanı arasındaki ilişkiyi belirleyip problemleri çözer.',
          'MAT.5.3.5. Standart alan ölçme birimleri (cm², m²) ile dikdörtgenin alanını hesaplar.'
        ],
        video: {
          title: '5. Sınıf Maarif Modeli - 3. Tema: Geometrik Nicelikler (Çevre & Alan)',
          youtubeId: 'E4NTUyDAoVg',
          duration: '16:00',
          instructor: 'Buket Hoca',
          summary: 'Çevre ve alan kavramlarının farkı ve dikdörtgenin alanı formülü.'
        },
        quiz: {
          title: '3. Tema: Geometrik Nicelikler Testi',
          questions: [
            {
              id: 1,
              question: 'Kısa kenarı 6 cm, uzun kenarı 10 cm olan dikdörtgenin alanı kaç cm² dir?',
              options: ['32', '60', '16', '120'],
              correctAnswer: 1,
              explanation: 'Dikdörtgenin alanı = Kısa kenar × Uzun kenar = 6 × 10 = 60 cm².',
              hint: 'Alan için iki komşu kenarı çarp.'
            },
            {
              id: 2,
              question: 'Bir kenar uzunluğu 9 cm olan karenin çevresi kaç cm dir?',
              options: ['18 cm', '27 cm', '36 cm', '81 cm'],
              correctAnswer: 2,
              explanation: 'Karenin 4 eşit kenarı vardır: Çevre = 4 × 9 = 36 cm.',
              hint: 'Karenin 4 kenarını topla.'
            },
            {
              id: 3,
              question: 'Alanı 48 cm² ve kısa kenarı 4 cm olan dikdörtgenin uzun kenarı kaç cm dir?',
              options: ['8 cm', '12 cm', '14 cm', '16 cm'],
              correctAnswer: 1,
              explanation: 'Alan = kısa kenar × uzun kenar olduğundan 48 ÷ 4 = 12 cm.',
              hint: 'Alanı verilen kenara böl.'
            },
            {
              id: 4,
              question: 'Çevresi 20 cm olan kenarları tam sayı dikdörtgenlerden alanı EN BÜYÜK olanın kenarları kaç cm dir?',
              options: ['1 cm ve 9 cm', '2 cm ve 8 cm', '4 cm ve 6 cm', '5 cm ve 5 cm'],
              correctAnswer: 3,
              explanation: 'Çevresi sabit dikdörtgenlerde kenarlar birbirine yaklaştıkça alan büyür. 5 × 5 = 25 cm² (kare aynı zamanda özel bir dikdörtgendir).',
              hint: 'Kenar uzunlukları birbirine en yakın olanı seç.'
            }
          ]
        },
        flashcards: [
          { term: 'Dikdörtgenin Alanı', definition: 'Kısa kenar ile uzun kenarın çarpımıdır (A = a × b).' },
          { term: 'Çevre Uzunluğu', definition: 'Şeklin tüm dış kenar uzunluklarının toplamıdır.' },
          { term: 'Birimkare', definition: 'Kenar uzunluğu 1 birim olan karenin kapladığı alan ölçüsüdür.' }
        ],
        aiStudyPrompts: [
          'Çevresi 24 cm olan farklı dikdörtgenlerin alanlarının nasıl değiştiğini örneklerle açıkla.'
        ]
      },
      {
        id: 'mat-u4',
        unitNumber: 4,
        title: '4. Tema: Sayılar ve Nicelikler (2) – Kesirler, Ondalık ve Yüzde',
        description: 'Kesirlerin farklı gösterimleri, tam sayılı ve bileşik kesirler, denk kesirler, ondalık gösterim ve yüzde (%) ilişkileri.',
        semester: 1,
        topics: [
          {
            title: 'Kesir Gösterimleri ve Sıralama',
            subtopics: ['Birim kesir, tam sayılı ve bileşik kesirler', 'Sadeleştirme, genişletme ve sayı doğrusunda gösterim']
          },
          {
            title: 'Ondalık Gösterim ve Yüzde (%) Dönüşümleri',
            subtopics: ['Paydası 10, 100, 1000 olan kesirlerin ondalık yazılışı', 'Kesir – Ondalık – Yüzde eşdeğerliği']
          }
        ],
        kazanimlar: [
          'MAT.5.1.5. Kesirlerin farklı gösterimlerini (tam sayılı, bileşik, ondalık, yüzde) birbiriyle ilişkilendirir.',
          'MAT.5.1.6. Kesirleri, ondalık gösterimleri ve yüzdeleri sayı doğrusunda sıralayıp karşılaştırır.'
        ],
        video: {
          title: '5. Sınıf Maarif Modeli - 4. Tema: Kesir, Ondalık ve Yüzde İlişkisi',
          youtubeId: 'A6Fzr71tGKs',
          duration: '15:20',
          instructor: 'Zehra Öğretmen (MEB Maarif)',
          summary: 'Kesir, ondalık gösterim ve yüzde kavramlarının aynı çokluğu nasıl temsil ettiğini öğren.'
        },
        quiz: {
          title: '4. Tema: Kesir, Ondalık ve Yüzde Testi',
          questions: [
            {
              id: 1,
              question: '3/4 kesrinin ondalık ve yüzde (%) olarak karşılığı hangisidir?',
              options: ['0,34 ve %34', '0,75 ve %75', '0,40 ve %40', '0,80 ve %80'],
              correctAnswer: 1,
              explanation: '3/4 = 75/100 = 0,75 = %75.',
              hint: 'Paydayı 25 ile genişleterek 100 yap.'
            },
            {
              id: 2,
              question: '11/4 bileşik kesrinin tam sayılı kesir olarak yazılışı hangisidir?',
              options: ['2 tam 1/4', '2 tam 3/4', '3 tam 1/4', '1 tam 3/4'],
              correctAnswer: 1,
              explanation: '11 ÷ 4 = 2 tam, kalan 3 olur. Dolayısıyla 2 tam 3/4 tür.',
              hint: 'Payı paydaya böl; bölüm tam kısım, kalan yeni paydır.'
            },
            {
              id: 3,
              question: '2/5, 0,45 ve %35 ifadelerinin küçükten büyüğe doğru sıralaması hangisidir?',
              options: ['%35 < 2/5 < 0,45', '2/5 < %35 < 0,45', '0,45 < 2/5 < %35', '%35 < 0,45 < 2/5'],
              correctAnswer: 0,
              explanation: '2/5 = %40, 0,45 = %45 tir. Buna göre %35 < %40 (2/5) < %45 (0,45).',
              hint: 'Hepsini yüzde (%) biçimine çevirip karşılaştır.'
            },
            {
              id: 4,
              question: '160 sayfalık bir kitabın %25 ini okuyan Zeynep kaç sayfa kitap okumuştur?',
              options: ['25', '32', '40', '48'],
              correctAnswer: 2,
              explanation: '%25 = 25/100 = 1/4 demektir. 160 ÷ 4 = 40 sayfa.',
              hint: '%25 demek çeyrek (1/4) demektir.'
            }
          ]
        },
        flashcards: [
          { term: 'Denk Gösterimler', definition: 'Örneğin 1/2 = 0,5 = %50 aynı miktarın farklı yazım biçimleridir.' },
          { term: 'Yüzde (%)', definition: 'Paydası 100 olan kesirlerin yüzde sembolüyle ifade edilmesidir.' },
          { term: 'Birim Kesir', definition: 'Payı 1 olan kesirlerdir (1/3, 1/8, 1/10 gibi); bütünün eş parçalarından tek birini gösterir.' }
        ],
        aiStudyPrompts: [
          '1/4, 2/5 ve 3/10 kesirlerini hem ondalık hem yüzde olarak nasıl dönüştürürüz?'
        ]
      },
      {
        id: 'mat-u5',
        unitNumber: 5,
        title: '5. Tema: İstatistiksel Araştırma Süreci',
        description: 'İstatistiksel araştırma sorusu oluşturma, veri toplama, çetele ve sıklık tablosu, nokta ve sütun grafiği ile yorumlama.',
        semester: 2,
        topics: [
          {
            title: 'Araştırma Sorusu & Veri Toplama',
            subtopics: ['Değişkenlik içeren araştırma sorusu yazma', 'Veri toplama ve çetele/sıklık tablosu oluşturma']
          },
          {
            title: 'Sütun Grafiği ve Nokta Grafiği',
            subtopics: ['Uygun ölçek belirleyerek grafik çizme', 'Grafik verilerinden çıkarım yapma']
          }
        ],
        kazanimlar: [
          'MAT.5.4.1. İstatistiksel araştırma gerektiren durumları belirleyip araştırma sorusu üretir.',
          'MAT.5.4.2. Toplanan verileri tablo, nokta grafiği ve sütun grafiği ile görselleştirip yorumlar.'
        ],
        video: {
          title: '5. Sınıf Maarif Modeli - 5. Tema: İstatistiksel Araştırma Süreci',
          youtubeId: '7S8ZXeii_cU',
          duration: '13:40',
          instructor: 'Mehmet Hoca',
          summary: 'Araştırma sorusu kuralları ve sütun grafiği yorumlama teknikleri.'
        },
        quiz: {
          title: '5. Tema: İstatistiksel Araştırma Testi',
          questions: [
            {
              id: 1,
              question: 'Hangisi istatistiksel bir araştırma sorusudur?',
              options: [
                'Ali kaç yaşındadır?',
                '5-A sınıfı öğrencilerinin en sevdiği spor dalları nelerdir?',
                'Türkiye’nin başkenti neresidir?',
                'Güneş hangi yönden doğar?'
              ],
              correctAnswer: 1,
              explanation: 'İstatistiksel araştırma sorusu bir gruba yöneltilir ve farklı yanıtlar (çeşitlilik) toplar.',
              hint: 'Tek bir cevabı olan değil, gruptan farklı veriler toplayan soruyu seç.'
            },
            {
              id: 2,
              question: 'Bir sütun grafiğinde kitap okuma saatleri Pazartesi 3, Salı 5, Çarşamba 4 ve Perşembe 8 saat olarak verilmiştir. Bu 4 günün toplamı kaç saattir?',
              options: ['16', '18', '20', '22'],
              correctAnswer: 2,
              explanation: '3 + 5 + 4 + 8 = 20 saat kitap okunmuştur.',
              hint: 'Dört günün sütun değerlerini topla.'
            },
            {
              id: 3,
              question: 'Verileri çizgiler halinde beşerli gruplayarak (dört dikey bir çapraz çizgi) gösteren tablo türü hangisidir?',
              options: ['Sıklık tablosu', 'Çetele tablosu', 'Nokta grafiği', 'Ağaç şeması'],
              correctAnswer: 1,
              explanation: 'Çizgilerle beşerli gruplama yapılan tabloya çetele tablosu, sayılarla yazılana sıklık tablosu denir.',
              hint: 'Beşerli çizgi desteleri kullanılan tablo.'
            },
            {
              id: 4,
              question: 'Bir sınıfta en sevilen meyveler sorulduğunda 12 öğrenci çilek, 9 öğrenci muz, 7 öğrenci elma ve 4 öğrenci armut demiştir. Sütun grafiğinde en kısa sütun hangisine ait olur?',
              options: ['Çilek', 'Muz', 'Elma', 'Armut'],
              correctAnswer: 3,
              explanation: 'En az oy alan kategori (4 öğrenci ile armut) sütun grafiğinde en kısa sütuna sahip olur.',
              hint: 'Sıklığı (kişi sayısı) en küçük olan meyveyi seç.'
            }
          ]
        },
        flashcards: [
          { term: 'Sıklık Tablosu', definition: 'Her bir kategoriye ait veri sayısının rakamlarla gösterildiği tablodur.' },
          { term: 'Sütun Grafiği', definition: 'Kategorik verileri eşit genişlikte sütunların yükseklikleriyle karşılaştıran grafiktir.' },
          { term: 'Çetele Tablosu', definition: 'Veri sayımını her biri 5 li gruplar oluşturan çizgilerle gösteren tablodur.' }
        ],
        aiStudyPrompts: [
          'Okul kantini için iyi bir istatistiksel araştırma sorusu ve 4 adımlık veri toplama planı öner.'
        ]
      },
      {
        id: 'mat-u6',
        unitNumber: 6,
        title: '6. Tema: İşlemlerle Cebirsel Düşünme',
        description: 'Eşitlik kavramı, işlem önceliği, sayı ve şekil örüntüleri, bilinmeyen yerine sembol kullanma ve cebirsel akıl yürütme.',
        semester: 2,
        topics: [
          {
            title: 'Eşitlik, İşlem Önceliği ve Özellikler',
            subtopics: ['Eşitliğin korunumu ve denge modeli', 'Parantezli işlemlerde işlem sırası']
          },
          {
            title: 'Örüntüler ve Sembollerle Akıl Yürütme',
            subtopics: ['Sayı ve şekil örüntülerinin genel kuralını sözel ifade etme', 'Verilmeyen sayıyı şekil/harfle bulma']
          }
        ],
        kazanimlar: [
          'MAT.5.2.1. Eşitliğin korunumunu ve işlem önceliğini kullanarak sayısal ifadeleri çözer.',
          'MAT.5.2.2. Sayı ve şekil örüntülerinin ilişkisini sözel ve sembolik olarak ifade eder.'
        ],
        video: {
          title: '5. Sınıf Maarif Modeli - 6. Tema: İşlemlerle Cebirsel Düşünme',
          youtubeId: 'VC37RV4QmpY',
          duration: '16:15',
          instructor: 'Tonguç 5. Sınıf',
          summary: 'Terazi dengesiyle eşitlik, örüntü kuralı çıkarma ve cebirsel akıl yürütme.'
        },
        quiz: {
          title: '6. Tema: Cebirsel Düşünme Testi',
          questions: [
            {
              id: 1,
              question: '14 + 3 × (10 - 4) = ▲ olduğuna göre ▲ sayısı kaçtır?',
              options: ['32', '102', '68', '48'],
              correctAnswer: 0,
              explanation: 'Önce parantez içi: 10 - 4 = 6. Sonra çarpma: 3 × 6 = 18. Toplama: 14 + 18 = 32.',
              hint: 'Parantez -> Çarpma -> Toplama sırasını izle.'
            },
            {
              id: 2,
              question: '25 + ■ = 40 - 7 eşitliğinin doğru olması için ■ yerine kaç yazılmalıdır?',
              options: ['8', '10', '12', '15'],
              correctAnswer: 0,
              explanation: 'Sağ taraf: 40 - 7 = 33. O halde 25 + ■ = 33 -> ■ = 33 - 25 = 8.',
              hint: 'Önce eşitliğin sağ tarafını hesapla.'
            },
            {
              id: 3,
              question: 'Bir terazi dengedeyken sol kefedeki 18 kg lık kütlenin yanına 4 kg daha eklenirse, dengenin bozulmaması için sağ kefeye kaç kg eklenmelidir?',
              options: ['2 kg', '4 kg', '14 kg', '22 kg'],
              correctAnswer: 1,
              explanation: 'Eşitliğin korunumu ilkesine göre her iki tarafa da aynı miktar (4 kg) eklenmelidir.',
              hint: 'Terazinin iki kefesine aynı değişim uygulanır.'
            },
            {
              id: 4,
              question: 'İlk terimi 5 olan ve her adımda 6 artan bir örüntünün 5. adımı kaçtır?',
              options: ['23', '29', '31', '35'],
              correctAnswer: 1,
              explanation: '1. adım: 5, 2. adım: 11, 3. adım: 17, 4. adım: 23, 5. adım: 29.',
              hint: '5 in üzerine dört kez 6 ekle.'
            }
          ]
        },
        flashcards: [
          { term: 'İşlem Önceliği', definition: '1. Üslü ifadeler, 2. Parantez içi, 3. Çarpma/Bölme, 4. Toplama/Çıkarma.' },
          { term: 'Örüntü Kuralı', definition: 'Ardışık terimler arasındaki sabit değişim ilişkisidir.' },
          { term: 'Eşitliğin Korunumu', definition: 'Bir eşitliğin her iki tarafına aynı sayı eklenir veya çıkarılırsa eşitlik bozulmaz.' }
        ],
        aiStudyPrompts: [
          'Terazi benzetmesiyle "eşitliğin iki yanına aynı sayı eklenirse eşitlik bozulmaz" ilkesini anlat.'
        ]
      },
      {
        id: 'mat-u7',
        unitNumber: 7,
        title: '7. Tema: Veriden Olasılığa',
        description: 'Olayların gerçekleşme durumlarını tahmin etme: imkansız olay (0), az olasılıklı, eşit olasılıklı, çok olasılıklı ve kesin olay (1).',
        semester: 2,
        topics: [
          {
            title: 'Olasılık Spektrumu (0 ile 1 Arası)',
            subtopics: ['İmkansız olay (0) ve Kesin olay (1)', 'Az olasılıklı, eşit olasılıklı ve çok olasılıklı durumlar']
          },
          {
            title: 'Deneysel ve Kuramsal Tahmin',
            subtopics: ['Madeni para ve zar atma deneyleri', 'Veri sıklığına göre olasılık sıralaması']
          }
        ],
        kazanimlar: [
          'MAT.5.5.1. Günlük yaşamdaki olayların gerçekleşme olasılıklarını "imkansız, az, eşit, çok, kesin" kavramlarıyla sınıflandırır.',
          'MAT.5.5.2. Bir olayın olasılık değerini 0 ile 1 arasında (0 ve 1 dahil) konumlandırır.'
        ],
        video: {
          title: '5. Sınıf Maarif Modeli - 7. Tema: Veriden Olasılığa',
          youtubeId: '7S8ZXeii_cU',
          duration: '12:40',
          instructor: 'Buket Hoca',
          summary: 'İmkansız ve kesin olaylar, 0-1 olasılık doğrusu üzerinde olayları karşılaştırma.'
        },
        quiz: {
          title: '7. Tema: Veriden Olasılığa Testi',
          questions: [
            {
              id: 1,
              question: 'İçinde 5 kırmızı, 1 mavi top bulunan bir torbadan rastgele çekilen topun sarı olma olasılığı nedir?',
              options: ['Az olasılıklı', 'Eşit olasılıklı', 'İmkansız olay (0)', 'Kesin olay (1)'],
              correctAnswer: 2,
              explanation: 'Torbada hiç sarı top olmadığı için sarı top çekilmesi imkansız olaydır ve olasılığı 0 dır.',
              hint: 'Torbada bulunmayan bir rengin gelme şansı nedir?'
            },
            {
              id: 2,
              question: 'Hilesiz bir madeni para havaya atıldığında üst yüzüne yazı veya tura gelme durumları nasıl olaylardır?',
              options: ['İmkansız olay', 'Eşit olasılıklı', 'Kesin olay', 'Az olasılıklı'],
              correctAnswer: 1,
              explanation: 'Parada 1 yazı, 1 tura yüzü olduğundan yazı ve tura gelme olasılıkları eşittir.',
              hint: 'İki yüzün şansı birbiriyle aynı mı?'
            },
            {
              id: 3,
              question: 'Hilesiz bir zar atıldığında üst yüzüne 7 den küçük bir sayma sayısı gelmesi nasıl bir olaydır?',
              options: ['Kesin olay (1)', 'İmkansız olay (0)', 'Az olasılıklı', 'Eşit olasılıklı'],
              correctAnswer: 0,
              explanation: 'Zar üzerindeki tüm sayılar (1, 2, 3, 4, 5, 6) 7 den küçüktür; bu yüzden her atışta kesinlikle gerçekleşir.',
              hint: 'Zar yüzlerindeki bütün sayılar 7 den küçük mü?'
            },
            {
              id: 4,
              question: 'Bir kutuda 8 yeşil, 2 beyaz ve 5 turuncu bilye vardır. Kutudan rastgele çekilen bilyenin hangi renk olma olasılığı EN FAZLADIR?',
              options: ['Beyaz', 'Turuncu', 'Yeşil', 'Hepsi eşittir'],
              correctAnswer: 2,
              explanation: 'Sayıca en fazla olan yeşil bilyenin (8 adet) çekilme olasılığı en yüksektir.',
              hint: 'Kutuda en çok hangi renkten var?'
            }
          ]
        },
        flashcards: [
          { term: 'İmkansız Olay', definition: 'Gerçekleşmesi mümkün olmayan olaydır; olasılık değeri 0 dır.' },
          { term: 'Kesin Olay', definition: 'Her durumda mutlaka gerçekleşen olaydır; olasılık değeri 1 dir.' },
          { term: 'Eşit Olasılıklı', definition: 'Olayların gerçekleşme şanslarının birbirine tam denk olmasıdır (para atışında yazı-tura).' }
        ],
        aiStudyPrompts: [
          '5. sınıf Maarif Modeli 7. Tema için günlük hayattan imkansız, eşit ve kesin olaylara 3 örnek ver.'
        ]
      }
    ],
    termExams: [
      {
        id: 'mat-exam-1',
        title: '5. Sınıf Matematik 1. Dönem 1. Yazılı Sınavı (1. & 2. Tema)',
        term: '1. Dönem 1. Yazılı',
        scenario: 'MEB 1. Senaryo (Geometrik Şekiller ve Doğal Sayılar)',
        durationMinutes: 40,
        totalPoints: 100,
        questions: [
          {
            id: 1,
            question: 'Doğru, doğru parçası ve ışını sembolle göstererek günlük hayattan birer örnek veriniz.',
            type: 'acik_uclu',
            correctAnswer: 'Doğru: AB (iki yönde sonsuz yol), Doğru parçası: [AB] (cetvel kenarı), Işın: [AB (fener ışığı).',
            solution: 'Doğru iki ucu sınırsız, doğru parçası iki ucu sınırlı, ışın tek ucu sınırlı diğer ucu sonsuzdur.',
            points: 15,
            kazanimKodu: 'MAT.5.3.1'
          },
          {
            id: 2,
            question: 'Bir üçgenin iki iç açısının ölçüsü 48° ve 72° olduğuna göre üçüncü iç açısı kaç derecedir? Bu üçgen açılarına göre hangi türdür?',
            type: 'acik_uclu',
            correctAnswer: '60° dir. Tüm açıları 90° den küçük olduğu için dar açılı üçgendir.',
            solution: '48 + 72 = 120°. 180 - 120 = 60°. Üç açısı da < 90° olduğundan dar açılı üçgendir.',
            points: 15,
            kazanimKodu: 'MAT.5.3.2'
          },
          {
            id: 3,
            question: '"342 085 614" doğal sayısının okunuşunu yazınız ve milyonlar, binler, birler bölüğündeki sayıları ayrı ayrı gösteriniz.',
            type: 'acik_uclu',
            correctAnswer: 'Üç yüz kırk iki milyon seksen beş bin altı yüz on dört. Milyonlar: 342, Binler: 085, Birler: 614.',
            solution: 'Sayı sağdan sola üçerli bölünerek milyonlar (342), binler (085) ve birler (614) bölüklerine ayrılır.',
            points: 15,
            kazanimKodu: 'MAT.5.1.1'
          },
          {
            id: 4,
            question: 'Bir okul gezisine katılan 380 öğrenci için 24 kişilik servis araçları kiralanacaktır. Tüm öğrencilerin gidebilmesi için en az kaç servis aracı gerekir?',
            type: 'acik_uclu',
            correctAnswer: '16 servis aracı',
            solution: '380 ÷ 24 = 15 (kalan 20). Kalan 20 öğrenci için de 1 araç kiralanır: 15 + 1 = 16 araç.',
            points: 15,
            kazanimKodu: 'MAT.5.1.3'
          },
          {
            id: 5,
            question: 'Yarıçapı 6 cm olan bir çemberin çap uzunluğu kaç cm dir? Çember ile daire arasındaki farkı yazınız.',
            type: 'acik_uclu',
            correctAnswer: 'Çap = 12 cm dir. Çemberin içi boştur (halka), dairenin içi doludur (madeni para).',
            solution: 'Çap yarıçapın 2 katıdır (2 × 6 = 12 cm).',
            points: 10,
            kazanimKodu: 'MAT.5.3.3'
          },
          {
            id: 6,
            question: '5³ - 6² işleminin sonucu aşağıdakilerden hangisidir?',
            type: 'coktan_secmeli',
            options: ['69', '79', '89', '99'],
            correctAnswer: 2,
            solution: '5³ = 5 × 5 × 5 = 125; 6² = 6 × 6 = 36. Fark: 125 - 36 = 89.',
            points: 10,
            kazanimKodu: 'MAT.5.1.4'
          },
          {
            id: 7,
            question: '6, 13, 20, 27, ★, 41 sayı örüntüsünde ★ yerine gelmesi gereken sayı kaçtır?',
            type: 'coktan_secmeli',
            options: ['32', '33', '34', '35'],
            correctAnswer: 2,
            solution: 'Örüntü her adımda +7 artmaktadır: 27 + 7 = 34.',
            points: 10,
            kazanimKodu: 'MAT.5.1.2'
          },
          {
            id: 8,
            question: 'Bir düzineden fazla ve köşe sayısı 5 olan çokgen aşağıdakilerden hangisidir?',
            type: 'coktan_secmeli',
            options: ['Üçgen', 'Dörtgen', 'Beşgen', 'Altıgen'],
            correctAnswer: 2,
            solution: '5 kenarı ve 5 köşesi olan çokgen beşgendir.',
            points: 10,
            kazanimKodu: 'MAT.5.3.3'
          }
        ]
      },
      {
        id: 'mat-exam-2',
        title: '5. Sınıf Matematik 1. Dönem 2. Yazılı Sınavı (1.–4. Temalar)',
        term: '1. Dönem 2. Yazılı',
        scenario: 'MEB 2. Senaryo (Geometrik Nicelikler, Kesir-Ondalık-Yüzde)',
        durationMinutes: 40,
        totalPoints: 100,
        questions: [
          {
            id: 1,
            question: 'Kısa kenarı 8 cm, uzun kenarı 15 cm olan dikdörtgenin çevre uzunluğunu ve alanını ayrı ayrı hesaplayınız.',
            type: 'acik_uclu',
            correctAnswer: 'Çevre = 46 cm, Alan = 120 cm².',
            solution: 'Çevre = 2 × (8 + 15) = 46 cm. Alan = 8 × 15 = 120 cm².',
            points: 15,
            kazanimKodu: 'MAT.5.3.4'
          },
          {
            id: 2,
            question: 'Çevresi 36 cm olan bir karenin bir kenar uzunluğu kaç cm dir ve alanı kaç cm² dir?',
            type: 'acik_uclu',
            correctAnswer: 'Kenar = 9 cm, Alan = 81 cm².',
            solution: 'Karenin 4 eşit kenarı vardır: 36 ÷ 4 = 9 cm. Alan = 9 × 9 = 81 cm².',
            points: 15,
            kazanimKodu: 'MAT.5.3.5'
          },
          {
            id: 3,
            question: '3/4, 0,65 ve %70 sayılarını kesir veya yüzdeye dönüştürerek küçükten büyüğe sıralayınız.',
            type: 'acik_uclu',
            correctAnswer: '0,65 (%65) < %70 < 3/4 (%75)',
            solution: '3/4 = 75/100 = %75; 0,65 = %65. Sıralama: 0,65 < %70 < 3/4.',
            points: 15,
            kazanimKodu: 'MAT.5.1.5'
          },
          {
            id: 4,
            question: 'Etiket fiyatı 200 TL olan bir okul çantası %20 indirimle kaç TL ye satılır? İşlem basamaklarını yazınız.',
            type: 'acik_uclu',
            correctAnswer: '160 TL',
            solution: '%20 = 1/5 tir. 200 ÷ 5 = 40 TL indirim. 200 - 40 = 160 TL.',
            points: 15,
            kazanimKodu: 'MAT.5.1.6'
          },
          {
            id: 5,
            question: '2 tam 3/5 kesrini bileşik kesre ve ondalık gösterime çeviriniz.',
            type: 'acik_uclu',
            correctAnswer: 'Bileşik kesir: 13/5; Ondalık gösterim: 2,6',
            solution: '(2 × 5 + 3) / 5 = 13/5. 2 ile genişletirsek 26/10 = 2,6 olur.',
            points: 10,
            kazanimKodu: 'MAT.5.1.5'
          },
          {
            id: 6,
            question: 'Aşağıdaki eşitliklerden hangisi DOĞRUDUR?',
            type: 'coktan_secmeli',
            options: ['1/4 = 0,40 = %40', '3/5 = 0,60 = %60', '2/5 = 0,25 = %25', '1/2 = 0,20 = %20'],
            correctAnswer: 1,
            solution: '3/5 kesrini 20 ile genişletirsek 60/100 = 0,60 = %60 olur.',
            points: 10,
            kazanimKodu: 'MAT.5.1.5'
          },
          {
            id: 7,
            question: 'Alanı 72 cm² olan bir dikdörtgenin uzun kenarı 9 cm ise çevresi kaç cm dir?',
            type: 'coktan_secmeli',
            options: ['17 cm', '34 cm', '36 cm', '42 cm'],
            correctAnswer: 1,
            solution: 'Kısa kenar = 72 ÷ 9 = 8 cm. Çevre = 2 × (9 + 8) = 34 cm.',
            points: 10,
            kazanimKodu: 'MAT.5.3.4'
          },
          {
            id: 8,
            question: '18 + 24 ÷ 6 × 2 işleminin sonucu kaçtır?',
            type: 'coktan_secmeli',
            options: ['14', '20', '26', '30'],
            correctAnswer: 2,
            solution: 'Bölme ve çarpma soldan sağa yapılır: 24 ÷ 6 = 4; 4 × 2 = 8; 18 + 8 = 26.',
            points: 10,
            kazanimKodu: 'MAT.5.1.3'
          }
        ]
      }
    ]
  },

  // 2. FEN BİLİMLERİ
  {
    id: 'fen-bilimleri',
    name: 'Fen Bilimleri',
    slug: 'fen-bilimleri-5',
    icon: '🔬',
    themeColor: {
      primary: 'from-emerald-600 to-teal-600',
      bg: 'bg-emerald-50/50 dark:bg-emerald-950/20',
      border: 'border-emerald-200 dark:border-emerald-800',
      badge: 'bg-emerald-600 text-white',
      accent: 'text-emerald-600 dark:text-emerald-400',
    },
    description: 'Gökyüzündeki Komşularımız ve Biz; Kuvveti Tanıyalım; Canlıların Yapısına Yolculuk; Işığın Dünyası; Maddenin Doğası; Yaşamımızdaki Elektrik; Sürdürülebilir Yaşam.',
    mebWeeklyHours: 4,
    totalUnitsCount: 7,
    units: [
      {
        id: 'fen-u1',
        unitNumber: 1,
        title: '1. Ünite: Gökyüzündeki Komşularımız ve Biz',
        description: 'Güneş’in yapısı ve dönme hareketi; Ay’ın özellikleri, hareketleri ve evreleri; Güneş, Dünya ve Ay arasındaki büyüklük-uzaklık ilişkisi.',
        semester: 1,
        topics: [
          {
            title: 'Güneş’in Yapısı ve Özellikleri',
            subtopics: ['Güneş’in gaz yapısı (Hidrojen & Helyum) ve ısı-ışık kaynağı oluşu', 'Güneş lekeleri ve kendi etrafında batıdan doğuya dönme hareketi']
          },
          {
            title: 'Ay’ın Yapısı ve Özellikleri',
            subtopics: ['Ay’ın atmosferinin yok denecek kadar ince olması', 'Kraterler, toz tabakası ve aşırı gece-gündüz sıcaklık farkı']
          },
          {
            title: 'Ay’ın Evreleri & Güneş-Dünya-Ay İlişkisi',
            subtopics: ['Ana evreler: Yeniay, İlk Dördün, Dolunay, Son Dördün', 'Ara evreler: Hilal ve Şişkin Ay', 'Ay’ın hep aynı yüzünün görülme nedeni']
          }
        ],
        kazanimlar: [
          'FB.5.1.1.1. Güneş’in yapısını ve dönme hareketini açıklar.',
          'FB.5.1.2.1. Ay’ın özelliklerini, hareketlerini ve evrelerini model üzerinde gösterir.',
          'FB.5.1.3.1. Güneş, Dünya ve Ay’ın birbirine göre hareketlerini temsil eden model oluşturur.'
        ],
        video: {
          title: '5. Sınıf Fen Maarif Modeli - Gökyüzündeki Komşularımız ve Biz',
          youtubeId: 'UIuqgb6YUjE',
          duration: '14:30',
          instructor: 'Elif Öğretmen (MEB Maarif)',
          summary: 'Güneş, Dünya ve Ay’ın özellikleri, evreleri ve hep aynı yüzünü görmemizin bilimsel nedeni.'
        },
        quiz: {
          title: 'Gökyüzündeki Komşularımız Testi',
          questions: [
            {
              id: 1,
              question: 'Dünya’dan bakıldığında Ay’ın daima aynı yüzünün görülmesinin temel sebebi nedir?',
              options: [
                'Ay’ın kendi ışığını üretmesi',
                'Ay’ın kendi etrafında dönme süresi ile Dünya etrafında dolanma süresinin eşit olması',
                'Güneş’in Ay’ı sürekli aydınlatması',
                'Ay’ın atmosferinin olmaması'
              ],
              correctAnswer: 1,
              explanation: 'Ay’ın kendi etrafında dönme süresi Dünya etrafında dolanma süresine eşit olduğundan Dünya’dan hep aynı yüzü görünür.',
              hint: 'Dönme ve dolanma sürelerinin eşitliğini hatırla.'
            },
            {
              id: 2,
              question: 'Ay’ın Güneş ile Dünya arasına girdiği ve karanlık yüzünün Dünya’ya baktığı ana evre hangisidir?',
              options: ['Dolunay', 'İlk Dördün', 'Yeniay', 'Son Dördün'],
              correctAnswer: 2,
              explanation: 'Yeniay evresinde Ay, Dünya ile Güneş arasındadır ve Dünya’ya bakan yüzü ışık almaz.',
              hint: 'Gökyüzünde Ay’ın görünmediği başlangıç evresidir.'
            },
            {
              id: 3,
              question: 'Güneş’in yapısında en bol bulunan iki gaz aşağıdakilerden hangisidir?',
              options: [
                'Oksijen ve Azot',
                'Hidrojen ve Helyum',
                'Karbondioksit ve Argon',
                'Metan ve Ozon'
              ],
              correctAnswer: 1,
              explanation: 'Güneş sıcak gazlardan oluşur ve yapısının büyük kısmı hidrojen ile helyum gazlarıdır.',
              hint: 'Evrende yıldızların ana yakıtı olan iki hafif gazı düşün.'
            },
            {
              id: 4,
              question: 'Ay’da gece ile gündüz arasındaki sıcaklık farkının çok fazla olmasının temel nedeni nedir?',
              options: [
                'Ay’ın Dünya’dan küçük olması',
                'Ay’da yok denecek kadar ince atmosfer bulunması',
                'Ay’ın yüzeyinde kraterler olması',
                'Ay’ın kendi etrafında dönmemesi'
              ],
              correctAnswer: 1,
              explanation: 'Atmosfer ısıyı dengeleyen bir örtüdür; Ay’da belirgin bir atmosfer olmadığı için gündüz aşırı sıcak, gece aşırı soğuk olur.',
              hint: 'Dünya’da hava olaylarını ve sıcaklığı dengeleyen gaz tabakasını hatırla.'
            }
          ]
        },
        flashcards: [
          { term: 'Krater', definition: 'Ay’ın yüzeyine gök taşlarının çarpması sonucu oluşan çukurlardır.' },
          { term: 'Yeniay', definition: 'Ay’ın Dünya’ya bakan yüzünün karanlık olduğu ana evredir.' },
          { term: 'Dolunay', definition: 'Ay’ın Dünya’ya bakan yüzünün tamamen aydınlık görüldüğü ana evredir.' }
        ],
        aiStudyPrompts: [
          'Neden Ay’da rüzgar ve yağmur görülmez? 5. sınıf Maarif Modeli seviyesinde açıkla.'
        ]
      },
      {
        id: 'fen-u2',
        unitNumber: 2,
        title: '2. Ünite: Kuvveti Tanıyalım',
        description: 'Kuvvetin ölçülmesi (dinamometre), kütle ve ağırlık kavramları, sürtünme kuvveti, hava ve su direnci.',
        semester: 1,
        topics: [
          {
            title: 'Kuvvet, Dinamometre ve Kütle-Ağırlık',
            subtopics: ['Kuvvetin birimi Newton (N) ve dinamometre yapısı', 'Kütle (değişmeyen madde miktarı) ve Ağırlık (yerçekimi kuvveti) farkı']
          },
          {
            title: 'Sürtünme Kuvveti, Hava ve Su Direnci',
            subtopics: ['Pürüzlü ve kaygan yüzeylerde sürtünme', 'Sürtünmeyi artırma ve azaltma yöntemleri', 'Taşıtların aerodinamik tasarımları ve paraşüt']
          }
        ],
        kazanimlar: [
          'FB.5.2.1.1. Kuvveti dinamometre ile ölçer ve kütle ile ağırlık arasındaki farkı açıklar.',
          'FB.5.2.2.1. Sürtünme kuvvetinin çeşitli ortamlardaki etkilerini günlük yaşamdan örneklerle açıklar.'
        ],
        video: {
          title: '5. Sınıf Fen Maarif Modeli - 2. Ünite: Kuvveti Tanıyalım',
          youtubeId: '2qWjJVIUkjI',
          duration: '15:40',
          instructor: 'Elif Öğretmen',
          summary: 'Dinamometre hesapları, kütle-ağırlık ayrımı ve sürtünme kuvveti.'
        },
        quiz: {
          title: 'Kuvveti Tanıyalım Testi',
          questions: [
            {
              id: 1,
              question: '10 bölmeli bir dinamometre en fazla 50 N kuvvet ölçmektedir. Yayın 3 bölme uzamasını sağlayan cismin ağırlığı kaç N’dur?',
              options: ['10 N', '15 N', '20 N', '30 N'],
              correctAnswer: 1,
              explanation: 'Her bölme 50 ÷ 10 = 5 N ölçer. 3 bölme = 3 × 5 = 15 N.',
              hint: 'Önce 1 bölmenin değerini bul.'
            },
            {
              id: 2,
              question: 'Aşağıdaki ifadelerden hangisi "kütle" için DOĞRU, "ağırlık" için YANLIŞTIR?',
              options: [
                'Dinamometre ile ölçülür.',
                'Bulunulan gök cismine göre değeri değişir.',
                'Eşit kollu terazi ile ölçülür ve her yerde aynıdır.',
                'Birimi Newton (N) olarak ifade edilir.'
              ],
              correctAnswer: 2,
              explanation: 'Kütle değişmeyen madde miktarıdır, eşit kollu teraziyle ölçülür ve birimi kg veya g dır.',
              hint: 'Değişmeyen madde miktarını seç.'
            },
            {
              id: 3,
              question: 'Aşağıdaki durumlardan hangisinde sürtünme kuvvetini AZALTMAYA yönelik bir uygulama vardır?',
              options: [
                'Kışın araç lastiklerine zincir takılması',
                'Kapı menteşelerinin yağlanması',
                'Dağcılık ayakkabı tabanlarının tırtıklı yapılması',
                'Kalecilerin pütürlü eldiven giymesi'
              ],
              correctAnswer: 1,
              explanation: 'Menteşeleri yağlamak yüzeyleri kayganlaştırarak sürtünmeyi azaltır; diğer seçenekler sürtünmeyi artırır.',
              hint: 'Hareketi kolaylaştırmak için kayganlaştırılan durumu bul.'
            },
            {
              id: 4,
              question: 'Uçakların burun kısmının sivri ve pürüzsüz tasarlanmasının temel amacı nedir?',
              options: [
                'Hava direncini azaltarak daha rahat ilerlemek',
                'Uçağın kütlesini artırmak',
                'Sürtünme kuvvetini en yüksek seviyeye çıkarmak',
                'Paraşüt gibi yavaşlamayı sağlamak'
              ],
              correctAnswer: 0,
              explanation: 'Sivri ve aerodinamik tasarım hava direncini azaltarak yakıt tasarrufu ve hız sağlar.',
              hint: 'Havanın oluşturduğu sürtünmeyi azaltan tasarımı düşün.'
            }
          ]
        },
        flashcards: [
          { term: 'Dinamometre', definition: 'Yayların esneklik özelliğinden yararlanarak kuvveti ölçen alettir.' },
          { term: 'Kütle vs Ağırlık', definition: 'Kütle her yerde sabittir (kg); ağırlık yerçekimine bağlıdır (Newton).' },
          { term: 'Sürtünme Kuvveti', definition: 'Temas eden yüzeyler arasında harekete zıt yönde oluşan ve hareketi zorlaştıran kuvvettir.' }
        ],
        aiStudyPrompts: [
          'Dünya’da 60 kg kütlesi olan bir astronotun Ay’daki kütlesi ve ağırlığı nasıl değişir?'
        ]
      },
      {
        id: 'fen-u3',
        unitNumber: 3,
        title: '3. Ünite: Canlıların Yapısına Yolculuk',
        description: 'Hücre ve temel kısımları (hücre zarı, sitoplazma, çekirdek), bitki-hayvan hücresi farkları, canlıların sınıflandırılması ve destek-hareket sistemi.',
        semester: 1,
        topics: [
          {
            title: 'Hücre ve Canlılığın Temel Birimi',
            subtopics: ['Hücre zarı, sitoplazma ve çekirdeğin görevleri', 'Bitki ve hayvan hücresi farkları (hücre duvarı, kloroplast)']
          },
          {
            title: 'Canlıların Çeşitliliği & Destek-Hareket',
            subtopics: ['Mikroskobik canlılar, mantarlar, bitkiler ve hayvanlar (omurgalı/omurgasız)', 'İskelet, kemik çeşitleri, eklemler ve kaslar']
          }
        ],
        kazanimlar: [
          'FB.5.3.1.1. Hücrenin temel kısımlarını ve bitki-hayvan hücresi arasındaki farkları karşılaştırır.',
          'FB.5.3.2.1. Destek ve hareket sistemini oluşturan yapıları (kemik, eklem, kas) açıklar.'
        ],
        video: {
          title: '5. Sınıf Fen Maarif Modeli - Canlıların Yapısına Yolculuk (Hücre & Sistemler)',
          youtubeId: 'djBPNiW0zD8',
          duration: '18:10',
          instructor: 'Sinan Hoca',
          summary: 'Hücre organelleri, mikroskobik canlılar ve destek-hareket sistemi.'
        },
        quiz: {
          title: 'Canlıların Yapısı Testi',
          questions: [
            {
              id: 1,
              question: 'Bitki hücresinde bulunup hayvan hücresinde BULUNMAYAN yapılar hangileridir?',
              options: [
                'Çekirdek ve hücre zarı',
                'Hücre duvarı (çeperi) ve kloroplast',
                'Sitoplazma ve çekirdek',
                'Hücre zarı ve mitokondri'
              ],
              correctAnswer: 1,
              explanation: 'Bitki hücrelerine şekil ve dayanıklılık veren hücre duvarı ile fotosentez yapan kloroplast hayvan hücresinde yoktur.',
              hint: 'Bitkilerin kendi besinini üretmesini ve sert gövdeli olmasını sağlayan yapılar.'
            },
            {
              id: 2,
              question: 'Hücrede yaşamsal olayların gerçekleştiği yarı akışkan ortam ve organelleri barındıran kısım hangisidir?',
              options: ['Hücre zarı', 'Sitoplazma', 'Çekirdek', 'Kloroplast'],
              correctAnswer: 1,
              explanation: 'Sitoplazma, hücre zarı ile çekirdek arasını dolduran yumurta akı kıvamındaki canlı sıvıdır.',
              hint: 'Organellerin içinde yüzdüğü jel benzeri kısım.'
            },
            {
              id: 3,
              question: 'Aşağıdaki canlılardan hangisi kendi besinini fotosentezle üretemediği halde bitkilere benzetilerek karıştırılan "mantarlar" grubundadır?',
              options: ['Eğrelti otu', 'Şapkalı mantar', 'Kara yosunu', 'Papatya'],
              correctAnswer: 1,
              explanation: 'Mantarlar klorofil taşımadıkları için fotosentez yapamaz ve bitkiler sınıfında yer almaz.',
              hint: 'Bitki olmayan ama toprakta yetişen canlı grubunu seç.'
            },
            {
              id: 4,
              question: 'Kafatasımızda yer alan ve kemiklerin birbirine sıkıca kenetlenip hiç hareket etmediği eklem türü hangisidir?',
              options: ['Oynar eklem', 'Yarı oynar eklem', 'Oynamaz eklem', 'Esnek eklem'],
              correctAnswer: 2,
              explanation: 'Kafatası kemikleri arasında beyni korumak için hareket etmeyen oynamaz eklemler bulunur.',
              hint: 'Hareket yeteneği olmayan eklem türü.'
            }
          ]
        },
        flashcards: [
          { term: 'Çekirdek', definition: 'Hücrenin yönetim ve kalıtım merkezidir.' },
          { term: 'Kloroplast', definition: 'Bitki hücrelerinde fotosentez yaparak besin ve oksijen üreten organeldir.' },
          { term: 'Hücre Zarı', definition: 'Hücreyi dıştan saran, koruyan ve madde alışverişini kontrol eden seçici geçirgen yapıdır.' }
        ],
        aiStudyPrompts: [
          'Bir hücreyi okul binasına benzeterek çekirdek, hücre zarı ve sitoplazmanın görevlerini anlat.'
        ]
      },
      {
        id: 'fen-u4',
        unitNumber: 4,
        title: '4. Ünite: Işığın Dünyası',
        description: 'Işığın doğrusal yayılması, maddelerin ışık geçirgenliği (saydam, yarı saydam, opak) ve tam gölge oluşumu.',
        semester: 2,
        topics: [
          {
            title: 'Işığın Yayılması & Madde Etkileşimi',
            subtopics: ['Işığın her yönde doğrusal yayılması', 'Saydam, yarı saydam ve opak maddeler']
          },
          {
            title: 'Tam Gölge Oluşumu',
            subtopics: ['Işık kaynağı veya cisim hareket ettirildiğinde tam gölge boyutunun değişimi']
          }
        ],
        kazanimlar: [
          'FB.5.4.1.1. Işığın her yönde doğrusal yayıldığını ve maddelerle etkileşimini gözlemler.',
          'FB.5.4.2.1. Tam gölge oluşumunu ve gölge büyüklüğünü etkileyen değişkenleri açıklar.'
        ],
        video: {
          title: '5. Sınıf Fen Maarif Modeli - 4. Ünite: Işığın Dünyası',
          youtubeId: 'RQ4zyb0R-gk',
          duration: '15:10',
          instructor: 'Elif Öğretmen',
          summary: 'Saydam-opak ayrımı ve tam gölge büyüklüğü deneyleri.'
        },
        quiz: {
          title: 'Işığın Dünyası Testi',
          questions: [
            {
              id: 1,
              question: 'Işık kaynağına yaklaştırılan opak bir cismin perdedeki tam gölgesi nasıl değişir?',
              options: ['Küçülür', 'Büyür', 'Değişmez', 'Kaybolur'],
              correctAnswer: 1,
              explanation: 'Opak cisim ışık kaynağına yaklaştıkça daha geniş ışık demetini engeller ve gölge büyür.',
              hint: 'Elini fenerin önüne yaklaştırdığında duvardaki gölge büyür mü küçülür mü?'
            },
            {
              id: 2,
              question: 'Aşağıdakilerden hangisi ışığı tamamen geçiren "saydam" bir maddeye örnektir?',
              options: ['Tahta kapı', 'Buzlu cam', 'Pencere camı', 'Alüminyum folyo'],
              correctAnswer: 2,
              explanation: 'Temiz pencere camı, hava ve temiz su ışığı büyük ölçüde geçirdiği için saydam maddedir.',
              hint: 'Arkasını net bir şekilde görebildiğimiz maddeyi seç.'
            },
            {
              id: 3,
              question: 'Bir ışık kaynağından çıkan ışık ışınları homojen bir ortamda nasıl yayılır?',
              options: [
                'Yalnızca yukarı doğru eğrisel olarak',
                'Her yönde ve doğrusal olarak',
                'Zikzak çizerek',
                'Sadece tek bir yöne doğru dairesel olarak'
              ],
              correctAnswer: 1,
              explanation: 'Işık bir kaynaktan çıktıktan sonra her yönde doğrular boyunca yayılır.',
              hint: 'Düz bir çizgi halinde her tarafa dağılır.'
            },
            {
              id: 4,
              question: 'Perde üzerindeki tam gölgeyi KÜÇÜLTMEK isteyen bir öğrenci aşağıdakilerden hangisini yapmalıdır?',
              options: [
                'Cismi ışık kaynağına yaklaştırmak',
                'Cismi perdeye yaklaştırmak',
                'Perdeyi cisimden uzaklaştırmak',
                'Yerine daha büyük bir opak cisim koymak'
              ],
              correctAnswer: 1,
              explanation: 'Opak cisim perdeye yaklaştırılırsa (veya ışık kaynağından uzaklaştırılırsa) oluşan tam gölge küçülür.',
              hint: 'Cismin ışığı engellediği açıyı küçültmek için perdeye doğru götür.'
            }
          ]
        },
        flashcards: [
          { term: 'Opak Madde', definition: 'Işığı hiç geçirmeyen ve arkasında tam gölge oluşturan maddedir.' },
          { term: 'Yarı Saydam', definition: 'Işığın bir kısmını geçiren maddelerdir (buzlu cam, yağlı kağıt).' },
          { term: 'Tam Gölge', definition: 'Işığın opak bir maddeye çarpıp arka tarafa geçememesiyle oluşan tamamen karanlık bölgedir.' }
        ],
        aiStudyPrompts: [
          'Gölge oyunu (Karagöz-Hacivat) perdesinde figürleri büyütmek için ışıkla nasıl oynanır?'
        ]
      },
      {
        id: 'fen-u5',
        unitNumber: 5,
        title: '5. Ünite: Maddenin Doğası',
        description: 'Maddenin tanecikli yapısı (katı, sıvı, gaz), ısı ve sıcaklık, hal değişimleri, ısı iletimi ve ısı yalıtımı.',
        semester: 2,
        topics: [
          {
            title: 'Maddenin Tanecikli Yapısı ve Hal Değişimi',
            subtopics: ['Katı, sıvı ve gaz taneciklerinin hareketi', 'Erime, donma, buharlaşma, yoğuşma, süblimleşme']
          },
          {
            title: 'Isı İletimi ve Yalıtımı',
            subtopics: ['Isı iletkeni (metaller) ve ısı yalıtkanı (ahşap, strafor, plastik) maddeler', 'Binalarda ısı yalıtımı ve enerji tasarrufu']
          }
        ],
        kazanimlar: [
          'FB.5.5.1.1. Maddenin tanecikli, boşluklu ve hareketli yapısını açıklar.',
          'FB.5.5.2.1. Maddeleri ısı iletkenliği ve yalıtkanlığı bakımından sınıflandırıp yalıtım tasarlar.'
        ],
        video: {
          title: '5. Sınıf Fen Maarif Modeli - 5. Ünite: Maddenin Doğası',
          youtubeId: '7hVI_SD_Ciw',
          duration: '16:50',
          instructor: 'Sinan Hoca',
          summary: 'Maddenin tanecikli yapısı, ısı iletkenleri ve binalarda ısı yalıtımı.'
        },
        quiz: {
          title: 'Maddenin Doğası Testi',
          questions: [
            {
              id: 1,
              question: 'Tencere kulplarının plastik veya ahşaptan, gövdesinin ise çelikten yapılmasının sebebi nedir?',
              options: [
                'Çeliğin ısı yalıtkanı olması',
                'Plastiğin ısı yalıtkanı, çeliğin ise iyi bir ısı iletkeni olması',
                'Plastiğin daha ağır olması',
                'Çeliğin ısıyı hiç geçirmemesi'
              ],
              correctAnswer: 1,
              explanation: 'Çelik ısıyı yemeğe hızla iletir (iletken), plastik kulp ise elimizi yakmamak için ısıyı iletmez (yalıtkan).',
              hint: 'Elimizin yanmaması için kulbun ısıyı geçirmemesi gerekir.'
            },
            {
              id: 2,
              question: 'Tanecikleri arasındaki boşluğun EN AZ olduğu ve yalnızca titreşim hareketi yaptığı madde hali hangisidir?',
              options: ['Katı', 'Sıvı', 'Gaz', 'Buhar'],
              correctAnswer: 0,
              explanation: 'Katı maddelerin tanecikleri birbirine çok yakındır, düzenli dizilir ve sadece oldukları yerde titreşir.',
              hint: 'Belirli bir şekli olan ve sıkıştırılamayan hal.'
            },
            {
              id: 3,
              question: 'Soğuk bir kış günü buğulanan pencere camında su damlacıkları oluşması hangi hal değişimine örnektir?',
              options: ['Erime', 'Buharlaşma', 'Yoğuşma', 'Kırağılaşma'],
              correctAnswer: 2,
              explanation: 'Gaz halindeki su buharı soğuk cama çarpıp ısı vererek sıvı suya dönüşür; buna yoğuşma denir.',
              hint: 'Gazdan sıvıya geçiş olayı.'
            },
            {
              id: 4,
              question: 'Binaların dış cephesinde kışın ısı kaybını önlemek için yapılan mantolamada aşağıdakilerden hangisi kullanılır?',
              options: ['Bakır levha', 'Demir plaka', 'Strafor köpük veya taş yünü', 'Alüminyum blok'],
              correctAnswer: 2,
              explanation: 'Strafor köpük ve taş yünü gözeneklerinde hava hapsettiği için çok iyi ısı yalıtım malzemeleridir.',
              hint: 'Isıyı iletmeyen, içinde hava boşlukları bulunan malzemeyi seç.'
            }
          ]
        },
        flashcards: [
          { term: 'Isı Yalıtkanı', definition: 'Isı akışını zorlaştıran maddelerdir (strafor köpük, taş yünü, ahşap).' },
          { term: 'Süblimleşme', definition: 'Katı maddenin ısı alarak doğrudan gaz hale geçmesidir (naftalin).' },
          { term: 'Yoğuşma', definition: 'Gaz halindeki maddenin dışarıya ısı vererek sıvı hale geçmesidir.' }
        ],
        aiStudyPrompts: [
          'Katı, sıvı ve gaz taneciklerinin hareketlerini sınıf arkadaşlarınla oynayabileceğin bir oyuna benzet.'
        ]
      },
      {
        id: 'fen-u6',
        unitNumber: 6,
        title: '6. Ünite: Yaşamımızdaki Elektrik',
        description: 'Basit elektrik devresi elemanları ve sembolleri, devre şeması çizimi, ampul parlaklığını etkileyen değişkenler.',
        semester: 2,
        topics: [
          {
            title: 'Devre Elemanları ve Sembolleri',
            subtopics: ['Pil, ampul, anahtar, bağlantı kablosu sembolleri', 'Devre şeması çizme ve okuma']
          },
          {
            title: 'Ampul Parlaklığı ve Değişkenler',
            subtopics: ['Pil ve ampul sayısının parlaklığa etkisi', 'Bağımlı, bağımsız ve kontrol edilen değişkenler']
          }
        ],
        kazanimlar: [
          'FB.5.6.1.1. Elektrik devresi elemanlarını sembolleriyle gösterir ve devre şeması çizer.',
          'FB.5.6.2.1. Ampul parlaklığını etkileyen değişkenleri deneyerek belirler.'
        ],
        video: {
          title: '5. Sınıf Fen Maarif Modeli - 6. Ünite: Yaşamımızdaki Elektrik',
          youtubeId: 'HGUv94J5dhw',
          duration: '15:50',
          instructor: 'Elif Öğretmen',
          summary: 'Devre sembolleri ve kontrollü deneylerde değişken analizi.'
        },
        quiz: {
          title: 'Yaşamımızdaki Elektrik Testi',
          questions: [
            {
              id: 1,
              question: 'Ampul sayısı sabit tutulup devredeki pil sayısı artırılırsa ampul parlaklığı nasıl değişir?',
              options: ['Azalır', 'Artar', 'Değişmez', 'Söner'],
              correctAnswer: 1,
              explanation: 'Pil sayısı arttıkça devreye verilen elektrik enerjisi artar ve ampul daha parlak yanar.',
              hint: 'Daha çok pil = daha fazla enerji.'
            },
            {
              id: 2,
              question: 'Basit bir elektrik devresinde devreyi açıp kapayarak elektrik akımını kontrol eden devre elemanı hangisidir?',
              options: ['Pil', 'Ampul', 'Anahtar', 'Duy'],
              correctAnswer: 2,
              explanation: 'Anahtar açıkken devreden akım geçmez (ampul söner); kapalıyken akım geçer (ampul yanar).',
              hint: 'Duvarlardaki lamba düğmesiyle aynı görevi yapar.'
            },
            {
              id: 3,
              question: 'Pil sayısı sabit tutulup devredeki özdeş ampul sayısı artırılırsa her bir ampulün parlaklığı nasıl değişir?',
              options: ['Artar', 'Azalır', 'Değişmez', 'İki katına çıkar'],
              correctAnswer: 1,
              explanation: 'Pil enerjisi daha fazla ampul arasında paylaşılacağı için ampuller daha sönük yanar.',
              hint: 'Aynı enerjiyi daha çok ampul paylaşırsa ne olur?'
            },
            {
              id: 4,
              question: 'Bir deneyde pil sayısının ampul parlaklığına etkisini test eden öğrencinin sabit tutması (kontrol etmesi) gereken değişken hangisidir?',
              options: ['Pil sayısı', 'Ampul sayısı', 'Devredeki enerji miktarı', 'Pillerin markasını rastgele değiştirmek'],
              correctAnswer: 1,
              explanation: 'Sadece pil sayısının etkisini görmek için ampul sayısı ve kablo uzunluğu aynı (kontrol edilen değişken) tutulmalıdır.',
              hint: 'Adil bir test için değiştirmeden aynı bıraktığımız elemanı bul.'
            }
          ]
        },
        flashcards: [
          { term: 'Bağımsız Değişken', definition: 'Deneyde araştırmacının kendi isteğiyle değiştirdiği etkendir (Örn: pil sayısı).' },
          { term: 'Bağımlı Değişken', definition: 'Yapılan değişime bağlı olarak gözlenen sonuçtur (Örn: ampul parlaklığı).' },
          { term: 'Devre Şeması', definition: 'Elektrik devrelerinin tüm dünyada ortak olan standart sembollerle çizilmiş halidir.' }
        ],
        aiStudyPrompts: [
          'Devre kurarken ampulün yanmamasının 4 olası nedenini listele.'
        ]
      },
      {
        id: 'fen-u7',
        unitNumber: 7,
        title: '7. Ünite: Sürdürülebilir Yaşam ve Geri Dönüşüm',
        description: 'Evsel atıklar ve geri dönüşüm (kağıt, cam, plastik, metal, pil), sıfır atık bilinci, biyoçeşitlilik ve kaynak tasarrufu.',
        semester: 2,
        topics: [
          {
            title: 'Sıfır Atık ve Geri Dönüşüm',
            subtopics: ['Geri dönüştürülebilen ve dönüştürülemeyen atıklar', 'Atıkların ayrıştırılması ve ekonomiye katkısı']
          },
          {
            title: 'Sürdürülebilirlik ve Biyoçeşitlilik',
            subtopics: ['Su ve enerji tasarrufu', 'Doğal yaşamı ve endemik türleri koruma']
          }
        ],
        kazanimlar: [
          'FB.5.7.1.1. Evsel atıklarda geri dönüştürülebilen ve dönüştürülemeyen maddeleri ayırt eder.',
          'FB.5.7.2.1. Kaynakların tasarruflu kullanımının sürdürülebilir yaşama katkısını değerlendirir.'
        ],
        video: {
          title: '5. Sınıf Fen Maarif Modeli - 7. Ünite: Sürdürülebilir Yaşam ve Geri Dönüşüm',
          youtubeId: 'zwVWzQwL5LA',
          duration: '14:20',
          instructor: 'Sinan Hoca',
          summary: 'Sıfır atık projesi, atık pil toplama ve sürdürülebilir çevre bilinci.'
        },
        quiz: {
          title: 'Sürdürülebilir Yaşam Testi',
          questions: [
            {
              id: 1,
              question: 'Aşağıdakilerden hangisi geri dönüşüm kutularına ATILMAMALIDIR?',
              options: ['Boş cam şişe', 'Atık kağıt ve karton', 'Yemek artıkları ve meyve kabukları', 'Alüminyum içecek kutusu'],
              correctAnswer: 2,
              explanation: 'Yemek artıkları organik atıktır (kompost yapılabilir); kağıt, cam, metal ve plastik geri dönüşüm kutularına atılır.',
              hint: 'Organik gıda atığını bul.'
            },
            {
              id: 2,
              question: 'Aşağıdaki davranışlardan hangisi "Sıfır Atık" ve kaynak tasarrufu bilincine UYGUNDUR?',
              options: [
                'Diş fırçalarken musluğu açık bırakmak',
                'Kullanılmış atık pilleri evsel çöp yerine atık pil kutusuna bırakmak',
                'Kağıtların sadece tek yüzünü kullanıp çöpe atmak',
                'Gündüzleri perdeyi kapatıp oda lambasını açmak'
              ],
              correctAnswer: 1,
              explanation: 'Atık piller toprağa ve suya zararlı ağır metaller içerdiğinden mutlaka özel pil toplama kutularına atılmalıdır.',
              hint: 'Çevreyi koruyan ve atıkları doğru ayrıştıran davranışı seç.'
            },
            {
              id: 3,
              question: 'Atık kağıtların geri dönüştürülmesi doğrudan hangi doğal kaynağımızın daha az tüketilmesini sağlar?',
              options: ['Petrol yatakları', 'Ormanlar ve ağaçlar', 'Doğal gaz rezervleri', 'Kuvars kumu'],
              correctAnswer: 1,
              explanation: 'Kağıt selülozdan yani ağaçlardan üretilir; kağıt geri dönüşümü binlerce ağacın kesilmesini önler.',
              hint: 'Kağıt üretiminin ham maddesini düşün.'
            },
            {
              id: 4,
              question: 'Belirli bir bölgede yaşayan canlı türlerinin sayıca ve çeşitlilik bakımından zenginliğine ne ad verilir?',
              options: ['Biyoçeşitlilik', 'Erozyon', 'Sürtünme', 'Geri kazanım'],
              correctAnswer: 0,
              explanation: 'Bir ekosistemdeki bitki, hayvan ve mikroorganizma türlerinin zenginliğine biyoçeşitlilik denir.',
              hint: 'Canlı (biyo) çeşitliliği anlamına gelen terim.'
            }
          ]
        },
        flashcards: [
          { term: 'Sürdürülebilir Yaşam', definition: 'Doğal kaynakları gelecek nesillerin hakkını koruyarak dengeli ve tasarruflu kullanmaktır.' },
          { term: 'Geri Dönüşüm', definition: 'Kullanım dışı kalan atık malzemelerin işlemden geçirilerek yeniden üretime kazandırılmasıdır.' },
          { term: 'Biyoçeşitlilik', definition: 'Bir bölgede yaşayan farklı bitki, hayvan ve diğer canlı türlerinin tamamını ifade eder.' }
        ],
        aiStudyPrompts: [
          'Okulumuzda uygulayabileceğimiz yaratıcı bir Sıfır Atık projesi tasarla.'
        ]
      }
    ],
    termExams: [
      {
        id: 'fen-exam-1',
        title: '5. Sınıf Fen Bilimleri 1. Dönem 1. Yazılı Sınavı',
        term: '1. Dönem 1. Yazılı',
        scenario: 'MEB 1. Senaryo (1. & 2. Ünite Açık Uçlu Sorular)',
        durationMinutes: 40,
        totalPoints: 100,
        questions: [
          {
            id: 1,
            question: 'Ay’ın ana evrelerini oluşum sırasına göre yazınız ve her evrede Ay’ın Dünya’dan nasıl göründüğünü kısaca açıklayınız.',
            type: 'acik_uclu',
            correctAnswer: '1. Yeniay (karanlık), 2. İlk Dördün (sağ yarısı aydınlık D), 3. Dolunay (tamamen aydınlık), 4. Son Dördün (sol yarısı aydınlık ters D).',
            solution: 'Sıralama: Yeniay -> İlk Dördün -> Dolunay -> Son Dördün. Ana evreler arasında yaklaşık 1 hafta süre vardır.',
            points: 15,
            kazanimKodu: 'FB.5.1.2.1'
          },
          {
            id: 2,
            question: 'Güneş’in şekli ve kendi etrafındaki dönme yönü hakkında bilgi verip, Ay’da neden rüzgar ve yağmur gibi hava olaylarının görülmediğini yazınız.',
            type: 'acik_uclu',
            correctAnswer: 'Güneş küre şeklindedir ve batıdan doğuya doğru döner. Ay’da atmosfer yok denecek kadar az olduğu için hava olayları görülmez.',
            solution: 'Hava olaylarının oluşması için atmosfer gerekir; Ay’da atmosfer olmadığı için rüzgar veya yağış gerçekleşmez.',
            points: 15,
            kazanimKodu: 'FB.5.1.1.1'
          },
          {
            id: 3,
            question: 'Kışın arabalara kar lastiği takılmasının ve ayakkabı tabanlarının tırtıklı yapılmasının sürtünme kuvvetiyle olan ilişkisini açıklayınız.',
            type: 'acik_uclu',
            correctAnswer: 'Pürüzlü yüzeyler sürtünme kuvvetini artırarak buzlu ve karlı zeminde kaymayı önler.',
            solution: 'Sürtünme kuvveti yüzeyin pürüzlülüğüne bağlıdır; tırtıklı ve dişli yüzeyler tutunmayı artırır.',
            points: 15,
            kazanimKodu: 'FB.5.2.2.1'
          },
          {
            id: 4,
            question: 'Kütle ile ağırlık arasındaki iki temel farkı yazınız.',
            type: 'acik_uclu',
            correctAnswer: '1. Kütle değişmeyen madde miktarıdır, ağırlık ise yerçekimi kuvvetidir. 2. Kütle eşit kollu terazi (kg/g) ile, ağırlık dinamometre (Newton) ile ölçülür.',
            solution: 'Kütle evrenin her yerinde sabit kalırken ağırlık bulunulan gök cismine göre değişir.',
            points: 15,
            kazanimKodu: 'FB.5.2.1.1'
          },
          {
            id: 5,
            question: 'Dünya’dan bakıldığında Ay’ın hep aynı yüzünü görmemizin bilimsel nedenini bir cümleyle yazınız.',
            type: 'acik_uclu',
            correctAnswer: 'Ay’ın kendi etrafında dönme süresi ile Dünya etrafında dolanma süresinin eşit (yaklaşık 27,3 gün) olmasıdır.',
            solution: 'Dönme ve dolanma sürelerinin eşit olması sebebiyle Ay’ın diğer yüzü Dünya’dan doğrudan görünmez.',
            points: 10,
            kazanimKodu: 'FB.5.1.3.1'
          },
          {
            id: 6,
            question: 'Güneş, Dünya ve Ay’ın büyüklük sıralaması büyükten küçüğe hangisinde doğru verilmiştir?',
            type: 'coktan_secmeli',
            options: ['Dünya > Güneş > Ay', 'Güneş > Ay > Dünya', 'Güneş > Dünya > Ay', 'Ay > Dünya > Güneş'],
            correctAnswer: 2,
            solution: 'En büyük gök cismi yıldız olan Güneş, ardından Dünya ve en küçükleri uydumuz Ay’dır.',
            points: 10,
            kazanimKodu: 'FB.5.1.3.1'
          },
          {
            id: 7,
            question: 'Aşağıdaki yüzeylerden hangisinde hareket eden bir bilye sürtünme kuvveti en az olduğu için EN UZAĞA gider?',
            type: 'coktan_secmeli',
            options: ['Halı kaplı zemin', 'Buz pisti', 'Çakıl taşlı yol', 'Zımpara kağıdı'],
            correctAnswer: 1,
            solution: 'Buz yüzeyi çok pürüzsüz olduğundan sürtünme kuvveti en küçüktür ve bilye daha uzağa gider.',
            points: 10,
            kazanimKodu: 'FB.5.2.2.1'
          },
          {
            id: 8,
            question: '20 bölmeli ve en fazla 40 N ölçebilen bir dinamometreye asılan elma yayı 6 bölme uzatmaktadır. Elmanın ağırlığı kaç Newtondur?',
            type: 'coktan_secmeli',
            options: ['6 N', '12 N', '16 N', '24 N'],
            correctAnswer: 1,
            solution: 'Bir bölme değeri = 40 ÷ 20 = 2 N. 6 bölme uzama = 6 × 2 = 12 N.',
            points: 10,
            kazanimKodu: 'FB.5.2.1.1'
          }
        ]
      },
      {
        id: 'fen-exam-2',
        title: '5. Sınıf Fen Bilimleri 1. Dönem 2. Yazılı Sınavı',
        term: '1. Dönem 2. Yazılı',
        scenario: 'MEB 2. Senaryo (1., 2. & 3. Ünite Ortak Sınav)',
        durationMinutes: 40,
        totalPoints: 100,
        questions: [
          {
            id: 1,
            question: 'Bir bitki hücresi ile hayvan hücresini karşılaştırarak sadece bitki hücresinde bulunan iki yapıyı ve görevlerini yazınız.',
            type: 'acik_uclu',
            correctAnswer: 'Hücre duvarı (bitkiye sertlik ve şekil verir) ve Kloroplast (fotosentez ile besin üretir).',
            solution: 'Hayvan hücrelerinde hücre duvarı ve kloroplast bulunmaz; şekilleri daha yuvarlaktır.',
            points: 15,
            kazanimKodu: 'FB.5.3.1.1'
          },
          {
            id: 2,
            question: 'Hücrenin 3 temel kısmını yazarak yönetim merkezinin hangisi olduğunu belirtiniz.',
            type: 'acik_uclu',
            correctAnswer: 'Hücre zarı, sitoplazma ve çekirdek. Yönetim merkezi çekirdektir.',
            solution: 'Çekirdek hücredeki yaşamsal faaliyetleri yönetir ve kalıtsal bilgileri taşır.',
            points: 15,
            kazanimKodu: 'FB.5.3.1.1'
          },
          {
            id: 3,
            question: 'Destek ve hareket sistemimizde yer alan kemik çeşitlerine birer örnek verip, eklemlerin görevini açıklayınız.',
            type: 'acik_uclu',
            correctAnswer: 'Uzun kemik: Uyluk/kaval kemiği. Kısa kemik: El/ayak bilek kemikleri. Yassı kemik: Kafatası/kaburga. Eklemler kemikleri birbirine bağlar ve hareketi sağlar.',
            solution: 'Oynar, yarı oynar ve oynamaz eklemler iskeletin hareket kabiliyetini belirler.',
            points: 15,
            kazanimKodu: 'FB.5.3.2.1'
          },
          {
            id: 4,
            question: '10 bölmeli ve en fazla 100 N ölçebilen bir dinamometreye asılan X cismi yayı 4 bölme uzatmaktadır. Bu cismin ağırlığı kaç Newtondur? İşlemini gösteriniz.',
            type: 'acik_uclu',
            correctAnswer: '40 N',
            solution: 'Bir bölmenin değeri: 100 ÷ 10 = 10 N. 4 bölme uzama: 4 × 10 = 40 N.',
            points: 15,
            kazanimKodu: 'FB.5.2.1.1'
          },
          {
            id: 5,
            question: 'Hava ve su direncini azaltmak için günlük yaşamda yapılan araç tasarımlarından iki örnek yazınız.',
            type: 'acik_uclu',
            correctAnswer: 'Hızlı trenlerin ve uçakların burnunun sivri yapılması (hava direncini azaltır), gemi ve denizaltıların ön kısmının V şeklinde tasarlanması (su direncini azaltır).',
            solution: 'Aerodinamik ve hidrodinamik şekiller akışkanların oluşturduğu sürtünme kuvvetini azaltır.',
            points: 10,
            kazanimKodu: 'FB.5.2.2.1'
          },
          {
            id: 6,
            question: 'Aşağıdakilerden hangisi "oynar eklem" örneğidir?',
            type: 'coktan_secmeli',
            options: ['Kafatası kemikleri', 'Omurgadaki kemikler', 'Diz ve dirsek eklemleri', 'Kuyruk sokumu'],
            correctAnswer: 2,
            solution: 'Kol ve bacaklardaki diz, dirsek, omuz gibi eklemler geniş hareket sağlayan oynar eklemlerdir.',
            points: 10,
            kazanimKodu: 'FB.5.3.2.1'
          },
          {
            id: 7,
            question: 'Mikroskobik canlıların yararlarına aşağıdakilerden hangisi örnek gösterilebilir?',
            type: 'coktan_secmeli',
            options: [
                'Yiyeceklerin küflenip bozulması',
                'Sütün mayalanarak yoğurt ve peynire dönüşmesi',
                'Diş çürüklerinin oluşması',
                'Grip hastalığına yol açması'
              ],
            correctAnswer: 1,
            solution: 'Yararlı bakteriler sütten yoğurt ve peynir yapılmasında görev alır.',
            points: 10,
            kazanimKodu: 'FB.5.3.1.1'
          },
          {
            id: 8,
            question: 'Ay’ın Dolunay evresi ile Yeniay evresi arasındaki temel fark nedir?',
            type: 'coktan_secmeli',
            options: [
              'Dolunayda Ay tamamen karanlıktır, Yeniayda tamamen aydınlıktır.',
              'Dolunayda Dünya’ya bakan yüzü tamamen aydınlıktır, Yeniayda ise karanlıktır.',
              'Her ikisi de ara evredir.',
              'Yeniayda Ay’ın yalnızca sağ yarısı aydınlık görünür.'
            ],
            correctAnswer: 1,
            solution: 'Yeniayda Ay karanlık görünürken, yaklaşık 14 gün sonra Dolunay evresinde tam parlak daire şeklinde görülür.',
            points: 10,
            kazanimKodu: 'FB.5.1.2.1'
          }
        ]
      }
    ]
  },

  // 3. TÜRKÇE
  {
    id: 'turkce',
    name: 'Türkçe',
    slug: 'turkce-5',
    icon: '📚',
    themeColor: {
      primary: 'from-rose-600 to-pink-600',
      bg: 'bg-rose-50/50 dark:bg-rose-950/20',
      border: 'border-rose-200 dark:border-rose-800',
      badge: 'bg-rose-600 text-white',
      accent: 'text-rose-600 dark:text-rose-400',
    },
    description: 'Oyun Dünyası, Atatürk’ü Tanımak, Duygularımı Tanıyorum, Geleneklerimiz, İletişim ve Sosyal İlişkiler, Sağlıklı Yaşıyorum temaları.',
    mebWeeklyHours: 6,
    totalUnitsCount: 6,
    units: [
      {
        id: 'turkce-u1',
        unitNumber: 1,
        title: '1. Tema: Oyun Dünyası',
        description: 'Sözcükte anlam (gerçek, mecaz, terim), eş ve zıt anlamlı kelimeler, dinleme ve konuşma stratejileri, oyun kültürü metinleri.',
        semester: 1,
        topics: [
          {
            title: 'Sözcükte Anlam Özellikleri',
            subtopics: ['Gerçek anlam (ilk akla gelen)', 'Mecaz anlam (benzetmeyle kazanılan yeni anlam)', 'Terim anlam (bilim, sanat, spor dalına özgü)']
          },
          {
            title: 'Eş, Zıt ve Eş Sesli Kelimeler',
            subtopics: ['Bağlama göre sözcük anlamı tahmin etme', 'Sözlük ve deyim kullanımı']
          }
        ],
        kazanimlar: [
          'T.5.1.1. Kelimelerin gerçek, mecaz ve terim anlamlarını metin bağlamında ayırt eder.',
          'T.5.1.2. Dinlediği/okuduğu oyun temalı metinlerden çıkarım yapar ve özetler.'
        ],
        video: {
          title: '5. Sınıf Türkçe Maarif Modeli - 1. Tema: Oyun Dünyası',
          youtubeId: '4MZzZ7cPZUo',
          duration: '16:00',
          instructor: 'Dilek Öğretmen',
          summary: 'Maarif Modeli 1. Tema: Sözcükte anlam derinliği ve metin bağlamından anlam çıkarma.'
        },
        quiz: {
          title: '1. Tema: Oyun Dünyası Testi',
          questions: [
            {
              id: 1,
              question: '"Öğretmenimiz bizi çok sıcak karşıladı." cümlesindeki "sıcak" kelimesi hangi anlamda kullanılmıştır?',
              options: ['Gerçek anlam', 'Mecaz anlam', 'Terim anlam', 'Yan anlam'],
              correctAnswer: 1,
              explanation: 'Burada "sıcak" kelimesi ısı anlamında değil, "samimi ve içten" anlamında mecaz olarak kullanılmıştır.',
              hint: 'Fiziksel ısı mı yoksa içten bir davranış mı?'
            },
            {
              id: 2,
              question: '"Hakem ofsayt gerekçesiyle golü iptal etti." cümlesindeki altı çizili "ofsayt" kelimesi hangi anlamda kullanılmıştır?',
              options: ['Gerçek anlam', 'Mecaz anlam', 'Terim anlam', 'Zıt anlam'],
              correctAnswer: 2,
              explanation: '"Ofsayt" futbol spor dalına özgü özel bir kavram olduğu için terim anlamlıdır.',
              hint: 'Bir spor dalına ait özel kural sözcüğüdür.'
            },
            {
              id: 3,
              question: 'Aşağıdaki sözcük çiftlerinden hangisi "eş anlamlı" (anlamdaş) değildir?',
              options: ['Cevap - Yanıt', 'Siyah - Ak', 'Öğrenci - Talebe', 'Vatan - Yurt'],
              correctAnswer: 1,
              explanation: '"Siyah - Ak" zıt anlamlı kelimelerdir; siyahın eş anlamlısı "kara"dır.',
              hint: 'Birbirinin karşıtı olan çifti bul.'
            },
            {
              id: 4,
              question: '"Yüz" sözcüğü aşağıdaki cümlelerin hangisinde "sayı" anlamı dışında farklı bir sesteş anlamıyla kullanılmıştır?',
              options: [
                'Kumbaramda tam yüz lira birikti.',
                'Bu yarışı yüz puanla tamamladık.',
                'Yaz tatilinde denizde bol bol yüz.',
                'Sınavda yüz üzerinden doksan aldım.'
              ],
              correctAnswer: 2,
              explanation: '"Denizde yüz" cümlesinde yüzmek eylemi (fiil) anlamında eş sesli olarak kullanılmıştır.',
              hint: 'Suda yapılan hareketi anlatan cümleyi seç.'
            }
          ]
        },
        flashcards: [
          { term: 'Mecaz Anlam', definition: 'Bir kelimenin gerçek anlamından tamamen uzaklaşarak kazandığı yeni ve soyut anlamdır.' },
          { term: 'Terim Anlam', definition: 'Bilim, sanat, meslek veya oyun/spor dalıyla ilgili özel kavramlardır (Örn: köşe vuruşu, nota).' },
          { term: 'Eş Sesli (Sesteş)', definition: 'Yazılışları ve okunuşları aynı, anlamları tamamen farklı sözcüklerdir (gül, yaz, yüz).' }
        ],
        aiStudyPrompts: [
          '"Açık" sözcüğünü gerçek, mecaz ve terim anlamında üç ayrı cümlede kullan.'
        ]
      },
      {
        id: 'turkce-u2',
        unitNumber: 2,
        title: '2. Tema: Atatürk’ü Tanımak',
        description: 'Millî Mücadele ve Atatürk metinleri; isim ve fiil kökleri, yapım ve çekim ekleri; büyük harflerin yazımı.',
        semester: 1,
        topics: [
          {
            title: 'Kök ve Ek Bilgisi',
            subtopics: ['İsim kökü (-mak/-mek almaz) ve Fiil kökü (-mak/-mek alır)', 'Yapım ekleri (-lık, -cı, -siz) ve Çekim ekleri (-lar, hal ekleri)']
          },
          {
            title: 'Büyük Harflerin Kullanımı',
            subtopics: ['Özel adlar, unvanlar, kurum ve bayram adları', 'Tarihlerin doğru yazımı']
          }
        ],
        kazanimlar: [
          'T.5.2.1. Sözcüklerin köklerini bulur, yapım ve çekim eklerinin işlevini açıklar.',
          'T.5.2.2. Atatürk ve Millî Mücadele temalı bilgilendirici metinlerde ana fikri belirler.'
        ],
        video: {
          title: '5. Sınıf Türkçe Maarif Modeli - 2. Tema: Atatürk’ü Tanımak & Kök-Ek',
          youtubeId: 'Amav2f_T7u8',
          duration: '15:30',
          instructor: 'Tonguç 5. Sınıf',
          summary: 'İsim ve fiil kökleri, yapım-çekim ekleri ayrımı ve özel isimlerde yazım kuralları.'
        },
        quiz: {
          title: '2. Tema: Kök ve Ekler Testi',
          questions: [
            {
              id: 1,
              question: 'Aşağıdaki kelimelerden hangisinin kökü bir "fiil kökü"dür?',
              options: ['Gözlük', 'Silgi', 'Evler', 'Suluk'],
              correctAnswer: 1,
              explanation: '"Silgi" kelimesinin kökü "sil-" fiilidir ("silmek" anlamlıdır); diğerleri isim köküdür.',
              hint: '-mak / -mek mastar ekini köke getirerek dene.'
            },
            {
              id: 2,
              question: 'Aşağıdaki sözcüklerden hangisi yalnızca "çekim eki" almıştır (basit yapılıdır)?',
              options: ['Simitçi', 'Kalemlik', 'Çiçekler', 'Tuzluk'],
              correctAnswer: 2,
              explanation: '"Çiçekler" sözcüğündeki -ler çoğul ekidir ve anlamı değiştirmediği için çekim ekidir.',
              hint: 'Sözcüğün anlamını değiştirmeyen çoğul ekini bul.'
            },
            {
              id: 3,
              question: 'Aşağıdaki cümlelerin hangisinde büyük harflerin yazımıyla ilgili bir YANLIŞLIK yapılmıştır?',
              options: [
                'Yarın Ankara’ya gideceğiz.',
                '29 Ekim Cumhuriyet Bayramı’nı kutladık.',
                'Kedim pamuk bütün gün uyudu.',
                'Atatürk 19 Mayıs 1919’da Samsun’a çıktı.'
              ],
              correctAnswer: 2,
              explanation: 'Hayvanlara verilen özel adlar (Pamuk) büyük harfle başlar; "Pamuk" şeklinde yazılmalıdır.',
              hint: 'Evcil hayvana verilen özel ismi kontrol et.'
            },
            {
              id: 4,
              question: '"Yolcu" sözcüğünün kökü ve aldığı ek hangisinde doğru verilmiştir?',
              options: [
                'Yol (isim kökü) + -cu (yapım eki)',
                'Yol (fiil kökü) + -cu (çekim eki)',
                'Yolcu (isim kökü) + eksiz',
                'Yol (isim kökü) + -cu (çekim eki)'
              ],
              correctAnswer: 0,
              explanation: '"Yol" isim kökünden "-cu" yapım ekiyle "yolculuk yapan kişi (yolcu)" sözcüğü türetilmiştir.',
              hint: '"Yol" ile "yolcu" farklı kavramlar olduğuna göre ek yeni anlam katmıştır.'
            }
          ]
        },
        flashcards: [
          { term: 'Yapım Eki', definition: 'Eklendiği sözcüğün anlamını veya türünü değiştirerek yeni sözcük türeten ektir.' },
          { term: 'Çekim Eki', definition: 'Sözcüğün anlamını değiştirmeyen, cümledeki görevini belirleyen ektir.' },
          { term: 'İsim ve Fiil Kökü', definition: 'Mastar eki (-mak/-mek) alabilen kökler fiil kökü, alamayanlar isim köküdür.' }
        ],
        aiStudyPrompts: [
          '"Kitaplıklarımız" kelimesinin kökünü ve aldığı ekleri sırasıyla çözümle.'
        ]
      },
      {
        id: 'turkce-u3',
        unitNumber: 3,
        title: '3. Tema: Duygularımı Tanıyorum',
        description: 'Cümlede anlam ilişkileri (neden-sonuç, amaç-sonuç, koşul-sonuç), öznel ve nesnel yargılar, empati ve duygu anlatımı.',
        semester: 1,
        topics: [
          {
            title: 'Cümlede Anlam İlişkileri',
            subtopics: ['Neden-Sonuç, Amaç-Sonuç ve Koşul-Sonuç cümleleri', 'Cümle bağlaçları (-dığı için, amacıyla, -sa/-se)']
          },
          {
            title: 'Öznel-Nesnel Yargılar & Empatik İletişim',
            subtopics: ['Kanıtlanabilir nesnel ifadeler ve kişisel öznel değerlendirmeler', 'Duyguları sağlıklı biçimde ifade etme ve empati kurma']
          }
        ],
        kazanimlar: [
          'T.5.3.1. Cümleler arasındaki neden-sonuç, amaç-sonuç ve koşul ilişkilerini belirler.',
          'T.5.3.2. Öznel ve nesnel yargıları birbirinden ayırt eder.'
        ],
        video: {
          title: '5. Sınıf Türkçe Maarif Modeli - 3. Tema: Duygularımı Tanıyorum',
          youtubeId: '7BecTq1bsiE',
          duration: '15:20',
          instructor: 'Dilek Öğretmen',
          summary: 'Neden-sonuç ile amaç-sonuç arasındaki fark ve duyguları doğru ifade etme.'
        },
        quiz: {
          title: '3. Tema: Cümlede Anlam Testi',
          questions: [
            {
              id: 1,
              question: 'Hangisi bir "amaç-sonuç" cümlesidir?',
              options: [
                'Yağmur yağdığı için ıslandık.',
                'Başarılı olmak için düzenli kitap okuyor.',
                'Geç kaldığından derse giremedi.',
                'Hava soğuk olduğundan montunu giydi.'
              ],
              correctAnswer: 1,
              explanation: '"Başarılı olmak amacıyla..." şeklinde ifade edilebildiği için amaç-sonuç cümlesidir.',
              hint: '"... amacıyla" ifadesini yerine koy.'
            },
            {
              id: 2,
              question: 'Aşağıdaki cümlelerden hangisi kanıtlanabilirliği açısından "nesnel" bir yargıdır?',
              options: [
                'Yazarın son kitabı oldukça sürükleyici bir dille yazılmış.',
                'Mavi renk her zaman insana büyük bir huzur verir.',
                'Türkiye’nin yüz ölçümü bakımından en büyük ili Konya’dır.',
                'Kış mevsimi yılın en sıkıcı dönemidir.'
              ],
              correctAnswer: 2,
              explanation: 'Konya’nın yüz ölçümü ölçüm verileriyle herkes tarafından kanıtlanabilir; bu yüzden nesneldir.',
              hint: 'Kişisel beğeni içermeyen, herkesçe ölçülüp doğrulanabilen ifadeyi bul.'
            },
            {
              id: 3,
              question: '"Ödevlerini vaktinde bitirirsen akşam bisiklet sürebilirsin." cümlesinde hangi anlam ilişkisi vardır?',
              options: ['Neden-Sonuç', 'Amaç-Sonuç', 'Koşul-Sonuç (Şart)', 'Karşılaştırma'],
              correctAnswer: 2,
              explanation: 'Bisiklet sürmenin gerçekleşmesi "ödevlerin bitirilmesi" şartına (-se/-sa) bağlanmıştır.',
              hint: 'Bir eylemin gerçekleşmesi başka bir duruma bağlı.'
            },
            {
              id: 4,
              question: '"Kar yağışı nedeniyle dağ yolları ulaşıma kapandı." cümlesi anlam ilişkisine göre nedir?',
              options: ['Neden-Sonuç', 'Amaç-Sonuç', 'Koşul-Sonuç', 'Öznel yargı'],
              correctAnswer: 0,
              explanation: 'Yolların kapanmasının sebebi ("kar yağışı") cümle içinde gerçekleşmiş bir neden olarak verilmiştir.',
              hint: '"Neden kapandı?" sorusuna cevap veriyor.'
            }
          ]
        },
        flashcards: [
          { term: 'Öznel Yargı', definition: 'Kişisel duygu ve beğeni içeren, kanıtlanamayan yargılardır.' },
          { term: 'Nesnel Yargı', definition: 'Kanıtlanabilen ve herkesçe aynı kabul edilen gerçeklerdir.' },
          { term: 'Koşul-Sonuç', definition: 'Bir durumun gerçekleşmesinin başka bir olayın gerçekleşmesine bağlı olduğu cümlelerdir.' }
        ],
        aiStudyPrompts: [
          'Duygularımızı anlatan bir metinde neden-sonuç ve amaç-sonuç cümlelerini nasıl ayırt ederiz?'
        ]
      },
      {
        id: 'turkce-u4',
        unitNumber: 4,
        title: '4. Tema: Geleneklerimiz',
        description: 'Atasözleri ve deyimler, hikaye unsurları (olay, yer, zaman, kişi), noktalama işaretleri ve bağlaçların yazımı.',
        semester: 2,
        topics: [
          {
            title: 'Atasözleri, Deyimler & Hikaye Unsurları',
            subtopics: ['Deyim ve atasözlerinin metne katkısı', 'Olay, yer, zaman ve şahıs kadrosu']
          },
          {
            title: 'Noktalama İşaretleri & Yazım Kuralları',
            subtopics: ['Virgül, iki nokta, tırnak işareti', 'de/da, ki bağlaçları ve mı/mi soru eki']
          }
        ],
        kazanimlar: [
          'T.5.4.1. Deyim ve atasözlerini anlamına uygun şekilde metinlerde kullanır.',
          'T.5.4.2. Noktalama işaretlerini ve yazım kurallarını doğru uygular.'
        ],
        video: {
          title: '5. Sınıf Türkçe Maarif Modeli - 4. Tema: Geleneklerimiz & Noktalama',
          youtubeId: 'dfE_ABwFhyM',
          duration: '16:10',
          instructor: 'Hakan Hoca',
          summary: 'Atasözleri, hikaye unsurları ve noktalama kuralları.'
        },
        quiz: {
          title: '4. Tema: Geleneklerimiz & Yazım Testi',
          questions: [
            {
              id: 1,
              question: 'Hangisinde "de/da" yazımında YANLIŞLIK yapılmıştır?',
              options: ['Evde kimse yoktu.', 'Sen de bizimle gel.', 'Kitap ta masadaydı.', 'Bahçede oynadık.'],
              correctAnswer: 2,
              explanation: 'Bağlaç olan "de/da" asla "te/ta" olmaz ve ayrı yazılır: "Kitap da masadaydı."',
              hint: 'Bağlaç olan de/da ünsüz benzeşmesine uğramaz.'
            },
            {
              id: 2,
              question: '"Etekleri zil çalmak" deyiminin anlamı aşağıdakilerden hangisidir?',
              options: [
                'Çok korkmak ve telaşlanmak',
                'Çok sevinmek ve coşku duymak',
                'Çok yorulup dinlenmek',
                'Bir sırrı kimseye söylememek'
              ],
              correctAnswer: 1,
              explanation: '"Etekleri zil çalmak", beklenen güzel bir haber veya olay karşısında aşırı derecede sevinmek demektir.',
              hint: 'Mutluluk ve heyecan ifade eden bir deyimdir.'
            },
            {
              id: 3,
              question: '"Damlaya damlaya göl olur." atasözü insanlara hangi güzel alışkanlığı öğütler?',
              options: ['Aceleci olmayı', 'Tasarruflu ve birikimli olmayı', 'Yalnız yaşamayı', 'Çok hızlı konuşmayı'],
              correctAnswer: 1,
              explanation: 'Küçük görülen birikimlerin zamanla büyük bir değere ulaşacağını ve tutumlu olmanın önemini vurgular.',
              hint: 'Küçük birikimlerin büyümesiyle ilgili öğüt.'
            },
            {
              id: 4,
              question: 'Bir hikâyede olayın geçtiği çevre ve dönemi ifade eden hikâye unsurları hangileridir?',
              options: ['Kişiler ve ana fikir', 'Yer ve zaman', 'Başlık ve noktalama', 'Konu ve kafiye'],
              correctAnswer: 1,
              explanation: 'Hikâyenin dört temel unsuru olay, yer (mekân), zaman ve şahıs kadrosudur (kişiler).',
              hint: '"Nerede ve ne zaman?" sorularına cevap veren unsurlar.'
            }
          ]
        },
        flashcards: [
          { term: 'Bağlaç Olan de/da', definition: 'Cümleden çıkarıldığında anlam bozulmaz ve daima ayrı yazılır.' },
          { term: 'Atasözü', definition: 'Ataların uzun deneyimlerinden doğan, öğüt verici kalıplaşmış sözlerdir.' },
          { term: 'Deyim', definition: 'Çoğunlukla gerçek anlamından uzaklaşıp bir durumu etkileyici anlatan kalıplaşmış söz grubudur.' }
        ],
        aiStudyPrompts: [
          'Geleneklerimizle ilgili 3 atasözü ve bu atasözlerinin anlamlarını açıkla.'
        ]
      },
      {
        id: 'turkce-u5',
        unitNumber: 5,
        title: '5. Tema: İletişim ve Sosyal İlişkiler',
        description: 'Paragrafın yapısı (giriş, gelişme, sonuç), ana düşünce ve yardımcı düşünceler, söz sanatları (benzetme, kişileştirme).',
        semester: 2,
        topics: [
          {
            title: 'Paragrafta Anlam ve Ana Düşünce',
            subtopics: ['Paragrafa başlık bulma ve konu-ana fikir ayrımı', 'Yardımcı düşünceleri belirleme']
          },
          {
            title: 'Söz Sanatları',
            subtopics: ['Benzetme (Teşbih) ve Kişileştirme (Teşhis)']
          }
        ],
        kazanimlar: [
          'T.5.5.1. Okuduğu metnin konusunu, ana fikrini ve yardımcı fikirlerini belirler.',
          'T.5.5.2. Metinlerdeki benzetme ve kişileştirme söz sanatlarını tespit eder.'
        ],
        video: {
          title: '5. Sınıf Türkçe Maarif Modeli - 5. Tema: İletişim & Paragraf Teknikleri',
          youtubeId: 'Zix3xIgWdzU',
          duration: '15:20',
          instructor: 'Dilek Öğretmen',
          summary: 'Paragrafta ana düşünce bulma ve benzetme-kişileştirme sanatları.'
        },
        quiz: {
          title: '5. Tema: Paragraf ve Söz Sanatları Testi',
          questions: [
            {
              id: 1,
              question: '"Rüzgar neşeyle şarkı söylüyor, ağaçlar selam veriyordu." cümlesinde hangi söz sanatı vardır?',
              options: ['Kişileştirme', 'Abartma', 'Karşıtlık', 'Konuşturma'],
              correctAnswer: 0,
              explanation: 'İnsana ait şarkı söyleme ve selam verme özellikleri doğadaki varlıklara verilmiştir.',
              hint: 'İnsan dışı varlığa insani özellik verilmiş.'
            },
            {
              id: 2,
              question: '"İnci gibi dişleriyle gülümsedi." cümlesinde hangi söz sanatı kullanılmıştır?',
              options: ['Kişileştirme', 'Benzetme', 'Abartma', 'Konuşturma'],
              correctAnswer: 1,
              explanation: 'Dişler parlaklığı ve beyazlığı yönünden "inci"ye benzetilmiştir.',
              hint: '"... gibi" edatıyla iki varlık arasında benzerlik kurulmuş.'
            },
            {
              id: 3,
              question: 'Bir paragrafta yazarın asıl anlatmak istediği ve okuyucuya vermek istediği temel mesaja ne ad verilir?',
              options: ['Yardımcı düşünce', 'Ana düşünce (Ana fikir)', 'Kişi kadrosu', 'Şiir dizesi'],
              correctAnswer: 1,
              explanation: 'Metnin yazılış amacını ve en temel mesajını özetleyen yargıya ana düşünce denir.',
              hint: '"Bu metinden çıkaracağımız asıl ders nedir?" sorusunun cevabı.'
            },
            {
              id: 4,
              question: 'İyi seçilmiş bir paragraf başlığı aşağıdakilerden hangisiyle doğrudan uyumlu olmalıdır?',
              options: [
                'Yalnızca son cümledeki bir kelimeyle',
                'Paragrafın tamamının konusu ve ana düşüncesiyle',
                'Sadece yazarın adıyla',
                'Metindeki noktalama işaretleriyle'
              ],
              correctAnswer: 1,
              explanation: 'Başlık, metnin tamamını kapsayan konuyu ve ana fikri kısa biçimde yansıtmalıdır.',
              hint: 'Metnin genelini temsil etmelidir.'
            }
          ]
        },
        flashcards: [
          { term: 'Ana Düşünce', definition: 'Yazarın okuyucuya vermek istediği temel mesaj veya asıl derstir.' },
          { term: 'Kişileştirme', definition: 'İnsan dışındaki varlıklara insana özgü özellikler verilmesidir.' },
          { term: 'Benzetme (Teşbih)', definition: 'Aralarında ilgi bulunan iki varlıktan zayıf olanı güçlü olana benzetmektir.' }
        ],
        aiStudyPrompts: [
          'Konu ile ana fikir arasındaki farkı tek bir örnekle göster.'
        ]
      },
      {
        id: 'turkce-u6',
        unitNumber: 6,
        title: '6. Tema: Sağlıklı Yaşıyorum',
        description: 'Bilgilendirici metin okuryazarlığı, şiirde ana duygu, sayıların ve kısaltmaların yazımı.',
        semester: 2,
        topics: [
          {
            title: 'Şiir İnceleme ve Bilgilendirici Metinler',
            subtopics: ['Dize, dörtlük ve ana duygu (tema)', 'Metin türlerini karşılaştırma']
          },
          {
            title: 'Sayıların ve Kısaltmaların Yazımı',
            subtopics: ['Üleştirme sayıları yazıyla yazılır (üçer)', 'Kısaltmalara gelen ekler (MEB’e, TDK’nin)']
          }
        ],
        kazanimlar: [
          'T.5.6.1. Şiirin ana duygusunu belirler ve bilgilendirici metin yazar.',
          'T.5.6.2. Sayıların ve kısaltmaların yazım kurallarını doğru uygular.'
        ],
        video: {
          title: '5. Sınıf Türkçe Maarif Modeli - 6. Tema: Sağlıklı Yaşıyorum & Yazım',
          youtubeId: 'DhU0BCl_v9Y',
          duration: '13:50',
          instructor: 'Dilek Öğretmen',
          summary: 'Kısaltmalar, sayılar ve sağlıklı yaşam metinleri incelemesi.'
        },
        quiz: {
          title: '6. Tema: Sağlıklı Yaşıyorum Testi',
          questions: [
            {
              id: 1,
              question: 'Aşağıdaki kısaltmalardan hangisinin yazımı DOĞRUDUR?',
              options: ['THY’na', 'MEB’e', 'TDK’ya', 'TBMM’ne'],
              correctAnswer: 1,
              explanation: 'Büyük harfli kısaltmalarda ek son harfin okunuşuna göre getirilir: MEB’e doğrudur.',
              hint: 'Kısaltmayı harf harf okuyup eki getir.'
            },
            {
              id: 2,
              question: 'Aşağıdaki cümlelerin hangisinde sayıların yazımıyla ilgili bir YANLIŞLIK vardır?',
              options: [
                'Yarışmada ikinci sırada yer aldı.',
                'Öğrencilere 3’er adet kitap dağıtıldı.',
                'Toplantı saat 14.30’da başlayacak.',
                'Yirmi beş öğrenci geziye katıldı.'
              ],
              correctAnswer: 1,
              explanation: 'Üleştirme sayıları rakamla değil mutlaka yazıyla yazılır: "üçer" şeklinde yazılmalıdır.',
              hint: 'Paylaştırma bildiren sayıların yazım kuralını hatırla.'
            },
            {
              id: 3,
              question: 'Bir şiirin bütününde şairin okura hissettirdiği temel his (örneğin vatan sevgisi, umut, özlem) nedir?',
              options: ['Ana duygu', 'Olay örgüsü', 'Kişileştirme', 'Sayısal veri'],
              correctAnswer: 0,
              explanation: 'Düz yazılarda ana fikir, şiirlerde ise ana duygu (tema) temel ögedir.',
              hint: 'Şiirde hissettirilen temel his.'
            },
            {
              id: 4,
              question: 'Okuduğu makaleden günlük hayatta kullanabileceği kesin, kanıtlanmış bilgiler edinen bir öğrenci hangi metin türünü okumaktadır?',
              options: ['Masal', 'Fabl', 'Bilgilendirici (Öğretici) Metin', 'Destan'],
              correctAnswer: 2,
              explanation: 'Amaç okuyucuya doğru bilgi aktarmak olduğunda bilgilendirici (öğretici) metinler kullanılır.',
              hint: 'Hayal ürünü değil bilgi verici metin türü.'
            }
          ]
        },
        flashcards: [
          { term: 'Kısaltmaların Yazımı', definition: 'Ek kısaltmanın son harfinin okunuşuna göre getirilir (TDK’nin, MEB’e).' },
          { term: 'Üleştirme Sayıları', definition: 'Rakamla değil mutlaka yazıyla yazılır (ikişer, beşer).' },
          { term: 'Ana Duygu', definition: 'Şiirde dizeler boyunca işlenen ve okuyucuda uyandırılan temel duygudur.' }
        ],
        aiStudyPrompts: [
          'Sağlıklı beslenme ve spor konulu 2 kıtalık bir şiir yaz ve ana duygusunu belirt.'
        ]
      }
    ],
    termExams: [
      {
        id: 'turkce-exam-1',
        title: '5. Sınıf Türkçe 1. Dönem 1. Yazılı Sınavı',
        term: '1. Dönem 1. Yazılı',
        scenario: 'MEB 1. Senaryo (1. & 2. Tema Açık Uçlu Metin ve Dil Bilgisi)',
        durationMinutes: 40,
        totalPoints: 100,
        questions: [
          {
            id: 1,
            question: 'Verilen kısa metinden hareketle: "Arkadaşlık, sadece oyun oynarken değil zor günde de birbirinin elini tutmaktır." cümlesinin vermek istediği ana fikri yazınız.',
            type: 'acik_uclu',
            correctAnswer: 'Gerçek arkadaşlık hem sevinçli hem zor zamanlarda dayanışma ve destek göstermektir.',
            solution: 'Ana fikir, metnin okuyucuya verdiği temel yaşam dersidir.',
            points: 15,
            kazanimKodu: 'T.5.1.2'
          },
          {
            id: 2,
            question: '"Gözlükçü" sözcüğünün kökünü, aldığı ekleri ve bu eklerin türünü (yapım/çekim) belirtiniz.',
            type: 'acik_uclu',
            correctAnswer: 'Kök: Göz (İsim kökü). -lük (Yapım eki), -çü (Yapım eki).',
            solution: 'Göz (kök) -> Gözlük (yeni anlam: yapım eki) -> Gözlükçü (meslek yapan kişi: yapım eki).',
            points: 15,
            kazanimKodu: 'T.5.2.1'
          },
          {
            id: 3,
            question: '"Ağır" sözcüğünü biri gerçek, diğeri mecaz anlamda olacak şekilde iki farklı cümlede kullanınız.',
            type: 'acik_uclu',
            correctAnswer: 'Gerçek: Bu çanta çok ağırdı, taşımakta zorlandım. Mecaz: Arkadaşının ağır sözleri kalbini çok kırdı.',
            solution: 'Gerçek anlam fiziksel ağırlık; mecaz anlam ise kırıcı/dokunaklı sözdür.',
            points: 15,
            kazanimKodu: 'T.5.1.1'
          },
          {
            id: 4,
            question: 'Sözlü iletişimde terim anlamlı sözcüklerin kullanıldığı bir spor veya bilim cümlesi yazıp terim olan kelimeyi işaretleyiniz.',
            type: 'acik_uclu',
            correctAnswer: 'Örnek: Hakem penaltı noktasını gösterdi. (Terim: penaltı) / Üçgenin iç açıları 180 derecedir. (Terim: üçgen, açı).',
            solution: 'Terim anlam bir bilim, sanat veya spor dalına özgü özel kavramlardır.',
            points: 15,
            kazanimKodu: 'T.5.1.1'
          },
          {
            id: 5,
            question: '"Yaz" ve "Gül" kelimelerinden birini seçerek eş sesli (sesteş) iki farklı anlamını gösteren iki kısa cümle yazınız.',
            type: 'acik_uclu',
            correctAnswer: '1. Defterine güzel bir şiir yaz. 2. Bu yaz tatilinde köyümüze gideceğiz.',
            solution: 'Yazılışları ve okunuşları aynı ancak anlamları tamamen farklı sözcüklere sesteş denir.',
            points: 10,
            kazanimKodu: 'T.5.1.1'
          },
          {
            id: 6,
            question: 'Aşağıdaki sözcüklerden hangisinin kökü "fiil kökü"dür?',
            type: 'coktan_secmeli',
            options: ['Balıkçı', 'Çiçeklik', 'Yazıcı', 'Sözlük'],
            correctAnswer: 2,
            solution: '"Yazıcı" sözcüğünün kökü "yaz-" fiilidir (yazmak); diğerlerinin kökü isimdir.',
            points: 10,
            kazanimKodu: 'T.5.2.1'
          },
          {
            id: 7,
            question: '"Kuru" sözcüğü aşağıdaki cümlelerin hangisinde mecaz anlamda kullanılmıştır?',
            type: 'coktan_secmeli',
            options: [
              'Kuru yapraklar rüzgarla savruldu.',
              'Çamaşırlar balkonda tamamen kuru kalmıştı.',
              'Kuru bir teşekkürle yetinip hemen ayrıldı.',
              'Kuru odunları şöminenin yanına dizdik.'
            ],
            correctAnswer: 2,
            solution: '"Kuru teşekkür" samimiyetsiz ve içtenlikten uzak anlamında mecazdır.',
            points: 10,
            kazanimKodu: 'T.5.1.1'
          },
          {
            id: 8,
            question: 'Aşağıdaki özel adlardan hangisinin yazımında YANLIŞLIK vardır?',
            type: 'coktan_secmeli',
            options: ['Türk Dil Kurumu', 'Cumhuriyet Caddesi', 'İzmir ili', 'Ağrı dağı'],
            correctAnswer: 3,
            solution: 'Özel ada dahil dağ, deniz, göl adları büyük harfle başlar: "Ağrı Dağı" yazılmalıdır.',
            points: 10,
            kazanimKodu: 'T.5.2.2'
          }
        ]
      },
      {
        id: 'turkce-exam-2',
        title: '5. Sınıf Türkçe 1. Dönem 2. Yazılı Sınavı',
        term: '1. Dönem 2. Yazılı',
        scenario: 'MEB 2. Senaryo (1., 2. & 3. Tema Ortak Sınav)',
        durationMinutes: 40,
        totalPoints: 100,
        questions: [
          {
            id: 1,
            question: 'İçinde amaç-sonuç ilişkisi bulunan özgün bir cümle yazınız ve amacını belirtiniz.',
            type: 'acik_uclu',
            correctAnswer: 'Kardeşine sürpriz yapmak için harçlıklarını biriktirdi. (Amaç: kardeşine sürpriz yapmak).',
            solution: '"... amacıyla" ifadesi yerleştirilebiliyorsa cümle amaç-sonuç bildirir.',
            points: 15,
            kazanimKodu: 'T.5.3.1'
          },
          {
            id: 2,
            question: 'Aşağıdaki cümlelerden hangisinin öznel, hangisinin nesnel olduğunu gerekçesiyle yazınız:\na) Türkiye’nin en kalabalık şehri İstanbul’dur.\nb) İlkbahar yılın en huzurlu mevsimidir.',
            type: 'acik_uclu',
            correctAnswer: 'a) Nesneldir çünkü nüfus verileriyle kanıtlanabilir. b) Özneldir çünkü kişiden kişiye değişen beğeni içerir.',
            solution: 'Kanıtlanabilen doğrular nesnel, kişisel görüşler özneldir.',
            points: 15,
            kazanimKodu: 'T.5.3.2'
          },
          {
            id: 3,
            question: '"29 ekim 1923 de cumhuriyet ilan edildi." cümlesindeki yazım ve noktalama hatalarını düzelterek yeniden yazınız.',
            type: 'acik_uclu',
            correctAnswer: '29 Ekim 1923’te Cumhuriyet ilan edildi.',
            solution: 'Belirli tarih bildiren ay adları (Ekim) büyük yazılır, 1923’te kesme işareti ve sertleşme uygulanır, Cumhuriyet özel/tarihi olay adı olduğu için büyük harfle başlar.',
            points: 15,
            kazanimKodu: 'T.5.2.2'
          },
          {
            id: 4,
            question: '"Kitapçılar" ve "Kitaplar" kelimelerindeki eklerin türünü (yapım eki / çekim eki) karşılaştırarak açıklayınız.',
            type: 'acik_uclu',
            correctAnswer: 'Kitapçılar: -çı yapım ekidir (yeni meslek anlamı türetir), -lar çekim ekidir. Kitaplar: -lar çoğul çekim ekidir, anlam değişmez.',
            solution: 'Yapım eki yeni kelime türetir, çekim eki sözcüğün temel anlamını değiştirmez.',
            points: 15,
            kazanimKodu: 'T.5.2.1'
          },
          {
            id: 5,
            question: 'İçinde koşul-sonuç (şart) ilişkisi bulunan bir cümle yazıp koşul bildiren bölümü gösteriniz.',
            type: 'acik_uclu',
            correctAnswer: 'Düzenli uyursan sabahları zinde uyanırsın. (Koşul: düzenli uyumak).',
            solution: 'Bir eylemin gerçekleşmesini başka bir duruma bağlayan cümleler koşul-sonuç cümlesidir.',
            points: 10,
            kazanimKodu: 'T.5.3.1'
          },
          {
            id: 6,
            question: '"Elektrikler kesildiği için ödevimi gündüz ışığında yaptım." cümlesinde hangi anlam ilişkisi vardır?',
            type: 'coktan_secmeli',
            options: ['Neden-Sonuç', 'Amaç-Sonuç', 'Koşul-Sonuç', 'Benzetme'],
            correctAnswer: 0,
            solution: 'Ödevin gündüz yapılmasının gerçekleşmiş sebebi "elektriklerin kesilmesi" olduğu için neden-sonuçtur.',
            points: 10,
            kazanimKodu: 'T.5.3.1'
          },
          {
            id: 7,
            question: 'Aşağıdaki cümlelerin hangisi "öznel" bir değerlendirme içermektedir?',
            type: 'coktan_secmeli',
            options: [
              'Sınıfımızdaki kitaplıkta 140 adet hikaye kitabı var.',
              'Ankara, Türkiye’nin başkentidir.',
              'Arkadaşımın anlattığı fıkra dünyanın en komik fıkrasıydı.',
              'Türkçe dersi haftada altı saat işlenmektedir.'
            ],
            correctAnswer: 2,
            solution: '"En komik" ifadesi kişisel beğeniye dayandığından öznel yargıdır.',
            points: 10,
            kazanimKodu: 'T.5.3.2'
          },
          {
            id: 8,
            question: 'Aşağıdaki kelimelerden hangisi hem yapım hem çekim eki almıştır?',
            type: 'coktan_secmeli',
            options: ['Evlerimiz', 'Simitler', 'Tuzluklar', 'Masalar'],
            correctAnswer: 2,
            solution: 'Tuz (kök) + -luk (yapım eki) + -lar (çekim eki) yapısındadır.',
            points: 10,
            kazanimKodu: 'T.5.2.1'
          }
        ]
      }
    ]
  },

  // 4. SOSYAL BİLGİLER
  {
    id: 'sosyal-bilgiler',
    name: 'Sosyal Bilgiler',
    slug: 'sosyal-bilgiler-5',
    icon: '🌍',
    themeColor: {
      primary: 'from-amber-600 to-orange-600',
      bg: 'bg-amber-50/50 dark:bg-amber-950/20',
      border: 'border-amber-200 dark:border-amber-800',
      badge: 'bg-amber-600 text-white',
      accent: 'text-amber-600 dark:text-amber-400',
    },
    description: 'Birlikte Yaşamak, Evimiz Dünya, Ortak Mirasımız, Yaşayan Demokrasimiz, Hayatımızdaki Ekonomi, Teknoloji ve Sosyal Bilimler öğrenme alanları.',
    mebWeeklyHours: 3,
    totalUnitsCount: 6,
    units: [
      {
        id: 'sos-u1',
        unitNumber: 1,
        title: '1. Öğrenme Alanı: Birlikte Yaşamak',
        description: 'Sosyal gruplar ve rollerimiz, hak ve sorumluluklar, yardımlaşma ve dayanışma, kültürel değerlere saygı.',
        semester: 1,
        topics: [
          {
            title: 'Rollerimiz, Hak ve Sorumluluklarımız',
            subtopics: ['Ailede, okulda ve arkadaş çevresinde üstlendiğimiz roller', 'Hak ve sorumlulukların birbirini tamamlaması']
          },
          {
            title: 'Toplumsal Dayanışma & Kültürümüz',
            subtopics: ['Kültürel özelliklere saygı ve birliktelik', 'Yardımlaşma ve gönüllülük çalışmaları']
          }
        ],
        kazanimlar: [
          'SB.5.1.1. Dahil olduğu gruplar ve bu gruplardaki rollerine göre hak ve sorumluluklarını analiz eder.',
          'SB.5.1.2. Toplumsal birliktelik ve kültürel değerlere saygı bilinci geliştirir.'
        ],
        video: {
          title: '5. Sınıf Sosyal Bilgiler Maarif Modeli - 1. Öğrenme Alanı: Birlikte Yaşamak',
          youtubeId: 'GcmB96gr4pc',
          duration: '14:45',
          instructor: 'Kemal Hoca',
          summary: 'Maarif Modeli: Rollerimiz, haklarımız, sorumluluklarımız ve dayanışma.'
        },
        quiz: {
          title: '1. Öğrenme Alanı: Birlikte Yaşamak Testi',
          questions: [
            {
              id: 1,
              question: 'Aşağıdakilerden hangisi bir öğrencinin okul grubundaki "sorumluluk" örneğidir?',
              options: [
                'Okul bahçesinde güvenle oyun oynamak',
                'Ders araç gereçlerini düzenli hazırlamak',
                'Sağlık hizmetlerinden yararlanmak',
                'Kütüphaneden kitap ödünç alma hakkına sahip olmak'
              ],
              correctAnswer: 1,
              explanation: 'Araç gereçlerini düzenli tutmak sorumluluktur; diğerleri ise sahip olduğumuz haklardır.',
              hint: 'Üzerimize düşen görevi seç.'
            },
            {
              id: 2,
              question: 'Bir öğrencinin okulda aldığı rol ile evde aldığı rolün farklı olması hangi durumu gösterir?',
              options: [
                'İnsanların yalnızca tek bir gruba üye olabileceğini',
                'Aynı bireyin farklı gruplarda farklı roller üstlenebileceğini',
                'Rollerimizin yaşam boyu hiç değişmediğini',
                'Evdeki rollerin sorumluluk gerektirmediğini'
              ],
              correctAnswer: 1,
              explanation: 'Evde çocuk/kardeş, okulda öğrenci, kursta basketbolcu olabiliriz; yani birden fazla rolümüz vardır.',
              hint: 'İnsan içinde bulunduğu her grupta aynı rolü mü taşır?'
            },
            {
              id: 3,
              question: 'Aşağıdakilerden hangisi toplumsal birliktelik ve kültürel değerlere saygı göstergesidir?',
              options: [
                'Farklı yörelere ait yemek ve halk oyunlarıyla alay etmek',
                'Bayramlarda yaşlıları ziyaret edip geleneklerimizi yaşatmak',
                'Komşuluk ilişkilerinden tamamen uzak durmak',
                'Sadece kendi alışkanlıklarımızın doğru olduğunu savunmak'
              ],
              correctAnswer: 1,
              explanation: 'Bayramlaşma, misafirperverlik ve yardımlaşma toplumsal dayanışmayı güçlendiren ortak değerlerimizdir.',
              hint: 'Toplumu bir araya getiren güzel geleneği seç.'
            },
            {
              id: 4,
              question: 'Birleşmiş Milletler Çocuk Hakları Sözleşmesi’ne göre kaç yaşına kadar her birey "çocuk" kabul edilir?',
              options: ['12 yaş', '15 yaş', '18 yaş', '21 yaş'],
              correctAnswer: 2,
              explanation: 'Çocuk Hakları Sözleşmesi’ne göre daha erken yaşta reşit olma durumu hariç 18 yaşına kadar herkes çocuktur.',
              hint: 'Ülkemizde de geçerli olan temel sınır yaşını hatırla.'
            }
          ]
        },
        flashcards: [
          { term: 'Sosyal Rol', definition: 'Bir kimsenin içinde bulunduğu grupta üzerine düşen görev ve konumdur.' },
          { term: 'Sorumluluk', definition: 'Kişinin kendi davranışlarının ve görevlerinin sonuçlarını üstlenmesidir.' },
          { term: 'Dayanışma', definition: 'Bir topluluğu oluşturan bireylerin duygu, düşünce ve ortak çıkarlarda birbirine destek olmasıdır.' }
        ],
        aiStudyPrompts: [
          'Bir 5. sınıf öğrencisinin gün içinde üstlendiği 4 farklı rolü ve sorumluluklarını yaz.'
        ]
      },
      {
        id: 'sos-u2',
        unitNumber: 2,
        title: '2. Öğrenme Alanı: Evimiz Dünya',
        description: 'Yaşadığımız ilin göreceli konumu, doğal ve beşeri çevre özellikleri, afetlere hazırlık ve Türkiye’nin komşuları.',
        semester: 1,
        topics: [
          {
            title: 'Göreceli Konum ve Doğal-Beşeri Çevre',
            subtopics: ['Yaşadığımız ilin coğrafi konumu ve fiziki harita renkleri', 'Doğal unsurlar ve beşeri yapılar']
          },
          {
            title: 'Doğal Afetler ve Komşularımız',
            subtopics: ['Deprem, sel, heyelan afetlerinden korunma bilinci', 'Türkiye’nin kara sınır komşuları']
          }
        ],
        kazanimlar: [
          'SB.5.2.1. Yaşadığı ilin göreceli konumunu ve doğal/beşeri çevre özelliklerini açıklar.',
          'SB.5.2.2. Yaşadığı çevrede görülebilecek afetlere karşı alınabilecek önlemleri belirler.'
        ],
        video: {
          title: '5. Sınıf Sosyal Bilgiler Maarif Modeli - 2. Öğrenme Alanı: Evimiz Dünya',
          youtubeId: 'sfiZkMB6qg8',
          duration: '16:15',
          instructor: 'Kemal Hoca',
          summary: 'Göreceli konum, harita renkleri ve afet bilinci.'
        },
        quiz: {
          title: '2. Öğrenme Alanı: Evimiz Dünya Testi',
          questions: [
            {
              id: 1,
              question: 'Fiziki bir haritada kahverengi renk tonlarının koyulaşması neyi ifade eder?',
              options: ['Orman yoğunluğunu', 'Yükseltinin (dağların) arttığını', 'Nüfus yoğunluğunu', 'Yağış miktarını'],
              correctAnswer: 1,
              explanation: 'Fiziki haritada renkler deniz seviyesinden yükseltiyi gösterir; koyu kahverengi en yüksek dağlık alanlardır.',
              hint: 'Fiziki haritada renkler yükseltiyi gösterir.'
            },
            {
              id: 2,
              question: 'Aşağıdakilerden hangisi insan eliyle yapılmış bir "beşeri unsur"dur?',
              options: ['Uludağ', 'Van Gölü', 'Osman Gazi Köprüsü', 'Kızılırmak'],
              correctAnswer: 2,
              explanation: 'Dağ, göl ve akarsular doğal unsurlardır; köprüler, yollar ve barajlar insanlar tarafından yapılan beşeri unsurlardır.',
              hint: 'Doğada kendiliğinden oluşmayan, insanların inşa ettiği yapıyı bul.'
            },
            {
              id: 3,
              question: 'Eğimli arazilerde toprağın üst tabakasının su veya rüzgarla aşınıp taşınmasını (erozyon) önlemek için en etkili yöntem nedir?',
              options: [
                'Tarlaları eğime paralel sürmek',
                'Ağaçlandırma (ormanlaştırma) yapmak',
                'Bitki örtüsünü tamamen temizlemek',
                'Arazide sürekli ağır araç kullanmak'
              ],
              correctAnswer: 1,
              explanation: 'Ağaç kökleri toprağı sıkıca tutar ve erozyon ile heyelan riskini önemli ölçüde azaltır.',
              hint: 'Toprağı kökleriyle koruyan doğal örtü.'
            },
            {
              id: 4,
              question: 'Aşağıdaki ülkelerden hangisi Türkiye’nin kara sınır komşularından biri DEĞİLDİR?',
              options: ['Bulgaristan', 'Gürcistan', 'İran', 'Mısır'],
              correctAnswer: 3,
              explanation: 'Türkiye’nin Bulgaristan, Yunanistan, Gürcistan, Ermenistan, Nahçıvan/Azerbaycan, İran, Irak ve Suriye ile kara sınırı vardır; Mısır Afrika kıtasındadır.',
              hint: 'Türkiye ile doğrudan kara sınırı bulunmayan ülkeyi seç.'
            }
          ]
        },
        flashcards: [
          { term: 'Göreceli Konum', definition: 'Bir yerin kıtalara, denizlere, boğazlara, dağlara ve komşu ülkelere göre bulunduğu konumdur.' },
          { term: 'Afet Bilinci', definition: 'Deprem, sel ve heyelan öncesinde hazırlıklı olma ve doğru davranışları bilmektir.' },
          { term: 'Beşeri Unsur', definition: 'İnsanların ihtiyaçları doğrultusunda doğada yaptığı köprü, baraj, yol ve bina gibi yapılardır.' }
        ],
        aiStudyPrompts: [
          'Yaşadığın şehrin göreceli konumunu 3 cümleyle tarif et.'
        ]
      },
      {
        id: 'sos-u3',
        unitNumber: 3,
        title: '3. Öğrenme Alanı: Ortak Mirasımız',
        description: 'Anadolu ve Mezopotamya medeniyetleri (Sümer, Hitit, Frig, Lidya, İyon, Urartu), somut ve somut olmayan ortak kültürel mirasımız.',
        semester: 1,
        topics: [
          {
            title: 'Anadolu ve Mezopotamya Medeniyetleri',
            subtopics: ['Sümerler (çivi yazısı, tekerlek, Ziggurat)', 'Hititler (Hattuşa, Kadeş Antlaşması), Frigler (tarım yasaları), Lidyalılar (para), İyonlar (bilim), Urartular (su kanalları)']
          },
          {
            title: 'Somut & Somut Olmayan Kültürel Miras',
            subtopics: ['UNESCO miras alanlarımız (Göbeklitepe, Efes, Hattuşa, Divriği Ulu Camii)', 'Ebru sanatı, halk oyunları, Karagöz-Hacivat']
          }
        ],
        kazanimlar: [
          'SB.5.3.1. Anadolu ve Mezopotamya medeniyetlerinin insanlık mirasına katkılarını karşılaştırır.',
          'SB.5.3.2. Yaşadığı çevredeki ve ülkemizdeki ortak kültürel mirası koruma bilinci geliştirir.'
        ],
        video: {
          title: '5. Sınıf Sosyal Bilgiler Maarif Modeli - 3. Öğrenme Alanı: Ortak Mirasımız',
          youtubeId: 'QZTi2mBcsmw',
          duration: '18:30',
          instructor: 'Kemal Hoca',
          summary: 'Mezopotamya-Anadolu medeniyetleri ve ortak miras eserlerimiz.'
        },
        quiz: {
          title: '3. Öğrenme Alanı: Ortak Mirasımız Testi',
          questions: [
            {
              id: 1,
              question: 'Tarihte parayı icat ederek takas ekonomisine son veren Anadolu uygarlığı hangisidir?',
              options: ['Hititler', 'Frigler', 'Lidyalılar', 'Urartular'],
              correctAnswer: 2,
              explanation: 'Lidyalılar parayı icat etmiş ve Sardes’ten başlayan Kral Yolu’nu kullanmışlardır.',
              hint: 'Parayı bulan Anadolu uygarlığı.'
            },
            {
              id: 2,
              question: 'Tarihte bilinen ilk yazılı antlaşma olan Kadeş Antlaşması hangi Anadolu uygarlığı ile Mısır arasında imzalanmıştır?',
              options: ['Urartular', 'Hititler', 'Frigler', 'Sümerler'],
              correctAnswer: 1,
              explanation: 'Başkenti Hattuşa olan Hititler, Mısır uygarlığı ile tarihin ilk yazılı barış antlaşması Kadeş’i imzalamışlardır.',
              hint: 'Başkenti Hattuşa olan uygarlık.'
            },
            {
              id: 3,
              question: 'Tarıma zarar verenlere, öküz kesenlere veya saban kıranlara çok ağır cezalar uygulayan Anadolu uygarlığı hangisidir?',
              options: ['Frigler', 'İyonlar', 'Lidyalılar', 'Babiller'],
              correctAnswer: 0,
              explanation: 'Ankara Polatlı çevresinde yaşayan Frigler geçim kaynakları tarımı sert yasalarla korumuştur.',
              hint: 'Başkenti Gordion olan tarım uygarlığı.'
            },
            {
              id: 4,
              question: 'Aşağıdakilerden hangisi "somut olmayan kültürel miras" örneklerimizden biridir?',
              options: [
                'Efes Antik Kenti',
                'Divriği Ulu Camii',
                'Karagöz ve Hacivat gölge oyunu',
                'İshak Paşa Sarayı'
              ],
              correctAnswer: 2,
              explanation: 'Gelenek, sözlü kültür, gölge oyunu, ebru sanatı ve halk oyunları somut olmayan kültürel mirastır.',
              hint: 'Taş veya bina olmayan, nesilden nesile aktarılan sanat geleneği.'
            }
          ]
        },
        flashcards: [
          { term: 'Ziggurat', definition: 'Sümerlerin alt katını depo, orta katını okul-tapınak, üst katını gözlemevi olarak kullandıkları yapıdır.' },
          { term: 'Ortak Miras', definition: 'Tüm insanlığa ait olup korunması gereken tarihî eser, doğal güzellik ve kültürel değerlerdir.' },
          { term: 'Kral Yolu', definition: 'Lidyalıların başkenti Sardes’ten Mezopotamya’ya uzanan ve ticareti canlandıran antik ticaret yoludur.' }
        ],
        aiStudyPrompts: [
          'Anadolu ve Mezopotamya medeniyetlerinin en önemli 1’er icadını özetle.'
        ]
      },
      {
        id: 'sos-u4',
        unitNumber: 4,
        title: '4. Öğrenme Alanı: Yaşayan Demokrasimiz',
        description: 'Demokrasi ve cumhuriyet ilkeleri, etkin vatandaşlık, temel hak ve özgürlükler, merkezi ve yerel yönetimler (Vali, Kaymakam, Belediye, Muhtar).',
        semester: 2,
        topics: [
          {
            title: 'Demokrasi Kültürü ve Etkin Vatandaşlık',
            subtopics: ['Eşitlik, özgürlük, katılım ve çoğulculuk ilkeleri', 'Çocuk hakları ve toplumsal katılım']
          },
          {
            title: 'Yönetim Birimlerimiz ve STK’lar',
            subtopics: ['Vali, Kaymakam, Belediye Başkanı ve Muhtarın görevleri', 'TEMA, Kızılay, Yeşilay gibi sivil toplum kuruluşları']
          }
        ],
        kazanimlar: [
          'SB.5.4.1. Demokrasinin temel ilkelerini cumhuriyet yönetimi ve etkin vatandaşlıkla ilişkilendirir.',
          'SB.5.4.2. Yerel ve merkezi yönetim birimlerinin vatandaşa sunduğu hizmetleri açıklar.'
        ],
        video: {
          title: '5. Sınıf Sosyal Bilgiler Maarif Modeli - 4. Öğrenme Alanı: Yaşayan Demokrasimiz',
          youtubeId: 'P9rYcaZJoxM',
          duration: '14:20',
          instructor: 'Kemal Hoca',
          summary: 'Demokrasinin temel nitelikleri ve yönetim birimlerimiz.'
        },
        quiz: {
          title: '4. Öğrenme Alanı: Yaşayan Demokrasimiz Testi',
          questions: [
            {
              id: 1,
              question: 'İlçede devleti temsil eden en yetkili mülki idare amiri kimdir?',
              options: ['Vali', 'Belediye Başkanı', 'Kaymakam', 'Muhtar'],
              correctAnswer: 2,
              explanation: 'İlde Vali, ilçede ise Kaymakam devleti temsil eden en yetkili yöneticidir.',
              hint: 'İlçe yöneticisi.'
            },
            {
              id: 2,
              question: 'Halkın yerel seçimler sonucunda doğrudan kendi oylarıyla göreve getirdiği yerel yönetici kimdir?',
              options: ['Vali', 'Kaymakam', 'Belediye Başkanı', 'Emniyet Müdürü'],
              correctAnswer: 2,
              explanation: 'Vali ve kaymakam atamayla göreve gelirken; belediye başkanı ve muhtar halkın oylarıyla seçilir.',
              hint: '5 yılda bir yapılan yerel seçimlerde seçilen yönetici.'
            },
            {
              id: 3,
              question: 'Erozyonla mücadele ve ağaçlandırma konularında gönüllü çalışmalar yürüten sivil toplum kuruluşu (STK) hangisidir?',
              options: ['Kızılay', 'TEMA Vakfı', 'Yeşilay', 'LÖSEV'],
              correctAnswer: 1,
              explanation: 'TEMA Vakfı, Türkiye Erozyonla Mücadele, Ağaçlandırma ve Doğal Varlıkları Koruma Vakfıdır.',
              hint: 'Doğayı ve toprağı koruyan vakfın adı.'
            },
            {
              id: 4,
              question: 'Demokrasilerde seçimlerde farklı görüşleri temsil eden birden fazla siyasi partinin bulunması hangi temel ilkeyle ilgilidir?',
              options: ['Çoğulculuk', 'Katılım', 'Millî Egemenlik', 'Kişi dokunulmazlığı'],
              correctAnswer: 0,
              explanation: 'Seçmenlerin önünde farklı seçeneklerin ve partilerin yer alması çoğulculuk ilkesinin gereğidir.',
              hint: 'Farklı seslerin ve birden çok seçeneğin varlığı.'
            }
          ]
        },
        flashcards: [
          { term: 'Etkin Vatandaş', definition: 'Hak ve sorumluluklarını bilen, kurallara uyan, toplumsal sorunlara duyarlı bireydir.' },
          { term: 'STK', definition: 'Gönüllülük esasına dayalı toplumsal fayda üreten sivil toplum kuruluşlarıdır.' },
          { term: 'Millî Egemenlik', definition: 'Yönetme yetkisinin tek bir kişide değil, doğrudan milletin iradesinde olmasıdır.' }
        ],
        aiStudyPrompts: [
          'Okul meclisi seçimlerinin demokrasimizle ne ilgisi olduğunu açıkla.'
        ]
      },
      {
        id: 'sos-u5',
        unitNumber: 5,
        title: '5. Öğrenme Alanı: Hayatımızdaki Ekonomi',
        description: 'Kaynakların verimli kullanımı, aile ve kişisel bütçe planlaması, bilinçli tüketici hakları ve ekonomik faaliyetler.',
        semester: 2,
        topics: [
          {
            title: 'Kaynakların Verimli Kullanımı & Bütçe',
            subtopics: ['İhtiyaç ve istek önceliklendirmesi', 'Gelir-gider dengesi ve tasarruf']
          },
          {
            title: 'Üretim-Dağıtım-Tüketim & Bilinçli Tüketici',
            subtopics: ['Coğrafi özelliklere göre tarım, hayvancılık, sanayi, turizm', 'TSE damgası, garanti belgesi, fiş/fatura']
          }
        ],
        kazanimlar: [
          'SB.5.5.1. Kaynakları verimli kullanma ve bütçe oluşturma becerisi geliştirir.',
          'SB.5.5.2. Yaşadığı çevredeki ekonomik faaliyetleri ve bilinçli tüketici haklarını değerlendirir.'
        ],
        video: {
          title: '5. Sınıf Sosyal Bilgiler Maarif Modeli - 5. Öğrenme Alanı: Hayatımızdaki Ekonomi',
          youtubeId: 'Tzl_6CwF5gE',
          duration: '15:40',
          instructor: 'Kemal Hoca',
          summary: 'İhtiyaç-istek dengesi, bütçe ve tüketici hakları.'
        },
        quiz: {
          title: '5. Öğrenme Alanı: Ekonomi Testi',
          questions: [
            {
              id: 1,
              question: 'Ürünün Türk standartlarına uygun üretildiğini gösteren resmi kalite işareti hangisidir?',
              options: ['CE', 'TSE', 'Barkod', 'ISO'],
              correctAnswer: 1,
              explanation: 'TSE (Türk Standardları Enstitüsü) damgası kalite ve standart güvencesidir.',
              hint: 'Türk Standardları Enstitüsü kısaltması.'
            },
            {
              id: 2,
              question: 'Aşağıdakilerden hangisi bir insanın yaşamını sürdürebilmesi için öncelikli olan temel "ihtiyaç" grubundadır?',
              options: [
                'Son model oyun konsolu',
                'Kışlık mont ve sağlıklı beslenme',
                'Pahalı koleksiyon oyuncağı',
                'Konser bileti'
              ],
              correctAnswer: 1,
              explanation: 'Barınma, sağlıklı gıda ve mevsime uygun giyinme temel ihtiyaçtır; diğerleri istektir.',
              hint: 'Olmazsa sağlığımızın bozulacağı temel gereksinimi seç.'
            },
            {
              id: 3,
              question: 'Satın aldığı elektronik üründe arıza çıkan bilinçli bir tüketici mağaza tarafından mağdur edilirse hangi kuruma başvurabilir?',
              options: [
                'Tüketici Hakem Heyeti (veya ALO 175)',
                'Meteoroloji Genel Müdürlüğü',
                'Karayolları Genel Müdürlüğü',
                'Orman İşletme Şefliği'
              ],
              correctAnswer: 0,
              explanation: 'Tüketiciler sorun yaşadıklarında Tüketici Hakem Heyetine veya ALO 175 Tüketici Danışma Hattına başvururlar.',
              hint: 'Tüketici haklarını koruyan resmi kurul.'
            },
            {
              id: 4,
              question: 'Her mevsim yağışlı olan Doğu Karadeniz kıyılarında iklim ve arazi yapısına bağlı olarak hangi tarım ürünü yaygınlaşmıştır?',
              options: ['Zeytin', 'Pamuk', 'Çay', 'Buğday'],
              correctAnswer: 2,
              explanation: 'Çay bitkisi bol yağış ve nem istediğinden Rize ve Trabzon çevresinde yoğun olarak yetiştirilir.',
              hint: 'Rize ilimizle özdeşleşen içecek bitkisi.'
            }
          ]
        },
        flashcards: [
          { term: 'Bütçe', definition: 'Belirli bir dönemdeki gelir ve giderleri dengeleyen mali plandır.' },
          { term: 'Bilinçli Tüketici', definition: 'İhtiyaca göre alışveriş yapan, son kullanma tarihine bakan ve fiş/fatura alan tüketicidir.' },
          { term: 'Girişimci', definition: 'Toplumun ihtiyaçlarını fark ederek yenilikçi fikirler ve yeni iş alanları üreten kişidir.' }
        ],
        aiStudyPrompts: [
          'Haftalık harçlığını yönetmek isteyen 5. sınıf öğrencisi için 4 maddelik bütçe rehberi hazırla.'
        ]
      },
      {
        id: 'sos-u6',
        unitNumber: 6,
        title: '6. Öğrenme Alanı: Teknoloji ve Sosyal Bilimler',
        description: 'Teknolojik gelişmelerin toplumsal yaşama etkisi, doğru ve güvenilir bilgiye erişim, telif hakkı, patent ve bilimsel etik.',
        semester: 2,
        topics: [
          {
            title: 'Teknoloji, Toplum ve Medya Okuryazarlığı',
            subtopics: ['Teknolojinin aile ve iletişim hayatına etkileri', 'Güvenilir kaynaklar (.edu, .gov) ve bilgi doğrulama']
          },
          {
            title: 'Telif, Patent ve Bilimsel Etik',
            subtopics: ['Kaynakça gösterme ve intihalden kaçınma', 'Telif hakkı ve buluş patenti']
          }
        ],
        kazanimlar: [
          'SB.5.6.1. Teknolojik gelişmelerin toplum ve sosyal ilişkiler üzerindeki etkilerini yorumlar.',
          'SB.5.6.2. Bilimsel araştırmalarda telif, patent ve kaynakça etik kurallarını uygular.'
        ],
        video: {
          title: '5. Sınıf Sosyal Bilgiler Maarif Modeli - 6. Öğrenme Alanı: Teknoloji ve Sosyal Bilimler',
          youtubeId: 'GLXzZM7QJ8Y',
          duration: '14:50',
          instructor: 'Kemal Hoca',
          summary: 'Dijital medya okuryazarlığı, telif hakları ve bilimsel etik.'
        },
        quiz: {
          title: '6. Öğrenme Alanı: Teknoloji ve Sosyal Bilimler Testi',
          questions: [
            {
              id: 1,
              question: 'Bir icat sahibine buluşunu üretme ve koruma hakkı veren resmi belge hangisidir?',
              options: ['Ruhsat', 'Patent', 'Sertifika', 'Fatura'],
              correctAnswer: 1,
              explanation: 'Buluş sahibinin haklarını koruyan resmi belgeye patent denir.',
              hint: 'İcatların tescil belgesi.'
            },
            {
              id: 2,
              question: 'İnternette bir araştırma ödevi hazırlarken güvenilir ve resmi kaynaklara ulaşmak isteyen öğrenci hangi site uzantılarını önceliklendirmelidir?',
              options: ['.gov ve .edu', '.xyz ve .fun', 'Anonim forum sayfaları', 'Sosyal medya söylentileri'],
              correctAnswer: 0,
              explanation: '".gov" devlet kurumlarını, ".edu" ise üniversite ve eğitim kurumlarını ifade ettiği için güvenilir kaynaklardır.',
              hint: 'Devlet ve üniversite uzantılarını seç.'
            },
            {
              id: 3,
              question: 'Başkasının yazdığı bir makaleyi veya çizdiği resmi kendi adıyla paylaşmaya, kaynak göstermeden kopyalamaya ne ad verilir?',
              options: ['Bilimsel araştırma', 'Telif hakkı ihlali (İntihal)', 'Patent tescili', 'Doğrulama'],
              correctAnswer: 1,
              explanation: 'Emek verilmiş bir eseri sahibinden izinsiz ve kaynak göstermeden kullanmak intihal ve telif ihlalidir.',
              hint: 'Bilimsel ahlaka aykırı olan kopyacılık.'
            },
            {
              id: 4,
              question: 'Teknolojik ürünlerin günlük yaşamımızda doğru ve dengeli kullanılmamasının doğurabileceği en önemli olumsuz sonuç hangisidir?',
              options: [
                'Bilgiye daha hızlı erişim sağlaması',
                'Aile içi yüz yüze iletişimin zayıflaması ve ekran bağımlılığı',
                'Sağlık alanında teşhislerin kolaylaşması',
                'Uzaktaki akrabalarla görüntülü konuşulabilmesi'
              ],
              correctAnswer: 1,
              explanation: 'Aşırı ekran kullanımı sosyal ilişkileri zayıflatabilir ve fiziksel hareketsizliğe yol açabilir.',
              hint: 'Teknolojinin olumsuz sosyal etkisini bul.'
            }
          ]
        },
        flashcards: [
          { term: 'Patent', definition: 'Bir buluşun belirli süre yalnızca mucidine ait olduğunu gösteren resmi tescil belgesidir.' },
          { term: 'Telif Hakkı', definition: 'Kitap, müzik, yazılım gibi fikir ve sanat eserlerini üreten kişinin yasal hakkıdır.' },
          { term: 'Kaynakça', definition: 'Araştırma ödevinin sonunda yararlanılan kitap, makale ve güvenilir internet adreslerinin listelendiği bölümdür.' }
        ],
        aiStudyPrompts: [
          'İnternetten ödev araştırırken bir bilginin doğru olup olmadığını nasıl kontrol ederiz?'
        ]
      }
    ],
    termExams: [
      {
        id: 'sos-exam-1',
        title: '5. Sınıf Sosyal Bilgiler 1. Dönem 1. Yazılı Sınavı',
        term: '1. Dönem 1. Yazılı',
        scenario: 'MEB 1. Senaryo (1. & 2. Öğrenme Alanı Açık Uçlu Sorular)',
        durationMinutes: 40,
        totalPoints: 100,
        questions: [
          {
            id: 1,
            question: 'İçinde bulunduğunuz iki farklı grubu (örneğin aile ve okul) yazarak bu gruplardaki rollerinizi ve birer sorumluluğunuzu belirtiniz.',
            type: 'acik_uclu',
            correctAnswer: 'Aile grubu: Rolüm çocuk/kardeş, sorumluluğum odamı düzenli tutmak. Okul grubu: Rolüm öğrenci, sorumluluğum derslere hazırlıklı gelmek.',
            solution: 'Farklı gruplarda farklı roller üstleniriz ve her rol beraberinde hak ve sorumluluk getirir.',
            points: 15,
            kazanimKodu: 'SB.5.1.1'
          },
          {
            id: 2,
            question: 'Yaşadığımız ilin göreceli konumunu tanımlarken hangi coğrafi veya beşeri unsurlardan yararlanırız? İki örnek yazınız.',
            type: 'acik_uclu',
            correctAnswer: 'Denizlere, komşu illere, dağlara, ulaşım yollarına veya önemli boğazlara göre konumu belirtilir.',
            solution: 'Göreceli konum bir yerin çevresindeki önemli yeryüzü şekillerine ve merkezlere göre konumudur.',
            points: 15,
            kazanimKodu: 'SB.5.2.1'
          },
          {
            id: 3,
            question: 'Doğal afetlerden deprem anında evde güvenli davranış biçimi olarak hangi hareket uygulanmalıdır? Kısaca açıklayınız.',
            type: 'acik_uclu',
            correctAnswer: 'Çök - Kapan - Tutun hareketi uygulanmalıdır. Sağlam bir eşyanın yanında diz çöküp baş ve ense korunmalıdır.',
            solution: 'Paniğe kapılmadan merdiven ve asansörden uzak durulmalı, Çök-Kapan-Tutun pozisyonu alınmalıdır.',
            points: 15,
            kazanimKodu: 'SB.5.2.2'
          },
          {
            id: 4,
            question: 'Fiziki haritada yeşil, sarı ve kahverengi renklerin neyi temsil ettiğini açıklayınız.',
            type: 'acik_uclu',
            correctAnswer: 'Yeşil 0-500 m alçak ovaları, sarı 500-1000 m orta yükseklikteki platoları, kahverengi 1000 m üzeri yüksek dağları gösterir.',
            solution: 'Fiziki haritalarda renkler bitki örtüsünü değil yükselti basamaklarını ifade eder.',
            points: 15,
            kazanimKodu: 'SB.5.2.1'
          },
          {
            id: 5,
            question: 'Toplumsal dayanışma ve yardımlaşmanın toplum hayatına sağladığı iki önemli faydayı yazınız.',
            type: 'acik_uclu',
            correctAnswer: '1. İnsanlar arasındaki sevgi, saygı ve güven bağlarını güçlendirir. 2. Zor zamanlarda ihtiyaç sahiplerinin sorunlarının hızlıca çözülmesini sağlar.',
            solution: 'Dayanışma kültürü toplumsal huzuru ve birlik beraberliği pekiştirir.',
            points: 10,
            kazanimKodu: 'SB.5.1.2'
          },
          {
            id: 6,
            question: 'Aşağıdakilerden hangisi insanların doğada yaptığı "beşeri unsurlara" örnektir?',
            type: 'coktan_secmeli',
            options: ['Toros Dağları', 'Tuz Gölü', 'Atatürk Barajı', 'Sakarya Nehri'],
            correctAnswer: 2,
            solution: 'Barajlar insanlar tarafından enerji ve sulama amacıyla inşa edildiği için beşeri unsurdur.',
            points: 10,
            kazanimKodu: 'SB.5.2.1'
          },
          {
            id: 7,
            question: 'Aşağıdakilerden hangisi Türkiye’nin kara sınırı bulunan komşularından biridir?',
            type: 'coktan_secmeli',
            options: ['İtalya', 'Gürcistan', 'Mısır', 'Almanya'],
            correctAnswer: 1,
            solution: 'Türkiye’nin kuzeydoğuda Gürcistan ile doğrudan kara sınırı vardır.',
            points: 10,
            kazanimKodu: 'SB.5.2.1'
          },
          {
            id: 8,
            question: 'Bir öğrencinin kütüphaneden aldığı kitabı zamanında ve temiz biçimde geri teslim etmesi neyin örneğidir?',
            type: 'coktan_secmeli',
            options: ['Tüketici hakkı', 'Sorumluluk', 'Ekonomik faaliyet', 'Göreceli konum'],
            correctAnswer: 1,
            solution: 'Kurallara uymak ve emaneti zamanında teslim etmek sorumluluk bilincidir.',
            points: 10,
            kazanimKodu: 'SB.5.1.1'
          }
        ]
      },
      {
        id: 'sos-exam-2',
        title: '5. Sınıf Sosyal Bilgiler 1. Dönem 2. Yazılı Sınavı',
        term: '1. Dönem 2. Yazılı',
        scenario: 'MEB 2. Senaryo (1., 2. & 3. Öğrenme Alanı Ortak Sınav)',
        durationMinutes: 40,
        totalPoints: 100,
        questions: [
          {
            id: 1,
            question: 'Sümerlerin insanlık uygarlığına kazandırdığı en önemli 2 icadı ve bunların tarihsel önemini yazınız.',
            type: 'acik_uclu',
            correctAnswer: '1. Çivi yazısı (Tarihi çağları başlattı). 2. Tekerlek (Ulaşımı ve ticareti hızlandırdı).',
            solution: 'Yazı bilginin kalıcı aktarılmasını sağlamış, tekerlek taşımacılıkta devrim yaratmıştır.',
            points: 15,
            kazanimKodu: 'SB.5.3.1'
          },
          {
            id: 2,
            question: 'Friglerin tarım ve hayvancılığı korumak için çok sert yasalar koymasının temel sebebi nedir?',
            type: 'acik_uclu',
            correctAnswer: 'Friglerin en temel geçim kaynağı tarım olduğu için öküz öldüren veya saban kırana ağır cezalar verilmiştir.',
            solution: 'Ekonomileri tarıma dayalı olduğundan üretim araçlarını yasalarla güvence altına almışlardır.',
            points: 15,
            kazanimKodu: 'SB.5.3.1'
          },
          {
            id: 3,
            question: 'Somut kültürel miras ile somut olmayan kültürel mirasa ülkemizden birer örnek veriniz.',
            type: 'acik_uclu',
            correctAnswer: 'Somut miras: Göbeklitepe / Efes Antik Kenti / Topkapı Sarayı. Somut olmayan miras: Ebru sanatı / Türk kahvesi geleneği / Karagöz-Hacivat.',
            solution: 'Elle tutulabilen tarihi yapılar somut, gelenek ve sanatlar somut olmayan kültürel mirastır.',
            points: 15,
            kazanimKodu: 'SB.5.3.2'
          },
          {
            id: 4,
            question: 'Lidyalıların parayı icat etmesi ticareti nasıl kolaylaştırmıştır? Açıklayınız.',
            type: 'acik_uclu',
            correctAnswer: 'Takas usulündeki mal değiştirme zorluğunu ortadan kaldırarak ortak ve standart bir değişim aracı sunmuştur.',
            solution: 'Para sayesinde alım-satım hızlanmış ve Kral Yolu üzerinden ticaret gelişmiştir.',
            points: 15,
            kazanimKodu: 'SB.5.3.1'
          },
          {
            id: 5,
            question: 'Anadolu’da kurulan Urartuların Van ve çevresinde yaptıkları su kanalları ve taş kaleler günümüze nasıl bilgi vermektedir?',
            type: 'acik_uclu',
            correctAnswer: 'Urartuların tarım sulamasına önem verdiklerini ve ileri düzeyde taş işçiliği ile mimari bildiklerini gösterir.',
            solution: 'Şamran Sulama Kanalı Urartu mühendisliğinin günümüze ulaşan önemli kanıtıdır.',
            points: 10,
            kazanimKodu: 'SB.5.3.1'
          },
          {
            id: 6,
            question: 'Sümerlerin alt katını tahıl deposu, orta katını okul-tapınak ve en üst katını gözlemevi olarak kullandıkları çok katlı yapıya ne ad verilir?',
            type: 'coktan_secmeli',
            options: ['Piramit', 'Ziggurat', 'Tiyatro', 'Su kemeri'],
            correctAnswer: 1,
            solution: 'Mezopotamya uygarlığı Sümerlerde çok amaçlı basamaklı tapınaklara Ziggurat denir.',
            points: 10,
            kazanimKodu: 'SB.5.3.1'
          },
          {
            id: 7,
            question: 'Bilim, felsefe ve özgür düşüncenin geliştiği; Efes ve Milet gibi kıyı şehirlerini kuran Anadolu uygarlığı hangisidir?',
            type: 'coktan_secmeli',
            options: ['Hititler', 'İyonlar', 'Urartular', 'Asurlar'],
            correctAnswer: 1,
            solution: 'Ege kıyılarında şehir devletleri kuran İyonlarda Tales, Pisagor ve Herodot gibi bilginler yetişmiştir.',
            points: 10,
            kazanimKodu: 'SB.5.3.1'
          },
          {
            id: 8,
            question: 'Şanlıurfa’da bulunan ve yaklaşık 12.000 yıllık tarihiyle insanlığın bilinen en eski anıtsal tapınak alanı sayılan ortak mirasımız hangisidir?',
            type: 'coktan_secmeli',
            options: ['Göbeklitepe', 'Çatalhöyük', 'Aspendos', 'Truva'],
            correctAnswer: 0,
            solution: 'UNESCO Dünya Mirası Listesi’ndeki Göbeklitepe Şanlıurfa ilimizdedir.',
            points: 10,
            kazanimKodu: 'SB.5.3.2'
          }
        ]
      }
    ]
  },

  // 5. İNGİLİZCE (TÜRKİYE YÜZYILI MAARİF MODELİ - THEMES)
  {
    id: 'ingilizce',
    name: 'İngilizce',
    slug: 'ingilizce-5',
    icon: '🇬🇧',
    themeColor: {
      primary: 'from-violet-600 to-purple-600',
      bg: 'bg-violet-50/50 dark:bg-violet-950/20',
      border: 'border-violet-200 dark:border-violet-800',
      badge: 'bg-violet-600 text-white',
      accent: 'text-violet-600 dark:text-violet-400',
    },
    description: 'Theme 1: Hello & School Life; Theme 2: My Town; Theme 3: Games & Hobbies; Theme 4: Daily Routine; Theme 5: Health; Theme 6: Movies; Theme 7: Party Time; Theme 8: Fitness; Theme 9: Animal Shelter; Theme 10: Festivals.',
    mebWeeklyHours: 3,
    totalUnitsCount: 10,
    units: [
      {
        id: 'ing-theme1',
        unitNumber: 1,
        title: 'Theme 1: Hello & School Life',
        description: 'Greetings, personal introductions, countries, nationalities, languages spoken, timetable and school subjects.',
        semester: 1,
        topics: [
          {
            title: 'Greetings & Personal Information',
            subtopics: ['Nice to meet you, My name is..., I am 10 years old', 'Where are you from? -> I am from Turkey']
          },
          {
            title: 'Countries & Nationalities',
            subtopics: ['Turkey - Turkish, England - English, Germany - German, Spain - Spanish, France - French, Italy - Italian']
          },
          {
            title: 'School Subjects & Favorite Classes',
            subtopics: ['Maths, Science, Social Studies, Art, Music, Physical Education (P.E.), English, Information Technology']
          }
        ],
        kazanimlar: [
          'E.5.1.1. Students will be able to introduce themselves and greet others politely.',
          'E.5.1.2. Students will be able to talk about countries, nationalities, and languages.',
          'E.5.1.3. Students will be able to express likes and dislikes regarding school subjects.'
        ],
        video: {
          title: '5. Sınıf İngilizce - Theme 1: Hello & School Life Konu Anlatımı',
          youtubeId: 'RijxD-K4MD8',
          duration: '14:20',
          instructor: 'Tonguç 5. Sınıf & Ms. Jasmin ELT',
          summary: 'Country vs Nationality distinctions, favorite school subjects dialogue.'
        },
        quiz: {
          title: 'Theme 1: Hello & School Life Quiz',
          questions: [
            {
              id: 1,
              question: 'Complete the dialogue:\n— "Where is Hans from?"\n— "He is from Germany. He is ______."',
              options: ['Germany', 'German', 'Turkish', 'English'],
              correctAnswer: 1,
              explanation: 'Ülke "Germany" olduğunda milliyet "German" (Alman) olur.',
              hint: 'Country (ülke) mi Nationality (milliyet) mi?'
            },
            {
              id: 2,
              question: 'Which subject is related to doing experiments and studying nature?',
              options: ['Art', 'Maths', 'Science', 'Music'],
              correctAnswer: 2,
              explanation: 'Science (Fen Bilimleri) deney yapma ve doğayı inceleme dersidir.',
              hint: 'Laboratuvar ve deney dersi.'
            },
            {
              id: 3,
              question: 'A: "Nice to meet you, Zeynep."\nB: "______"',
              options: [
                'I am from Spain.',
                'Nice to meet you, too!',
                'I speak English.',
                'I have double Maths.'
              ],
              correctAnswer: 1,
              explanation: '"Tanıştığıma memnun oldum" ifadesine "Ben de memnun oldum" (Nice to meet you, too) şeklinde cevap verilir.',
              hint: 'Kibar tanışma karşılığını seç.'
            },
            {
              id: 4,
              question: 'Elif lives in Madrid and she is from Spain. What languages does she speak?',
              options: [
                'She is Spanish and speaks Spanish.',
                'She is France and speaks French.',
                'She is Italy and speaks Italian.',
                'She is German and speaks Germany.'
              ],
              correctAnswer: 0,
              explanation: 'İspanya’dan (Spain) olan kişi İspanyol’dur (Spanish) ve İspanyolca (Spanish) konuşur.',
              hint: 'Ülke adı ile milliyet/dil ayrımına dikkat et.'
            }
          ]
        },
        flashcards: [
          { term: 'Country vs Nationality', definition: 'Country ülke adıdır (Turkey, Italy). Nationality milliyettir (Turkish, Italian).' },
          { term: 'Timetable', definition: 'Haftalık ders programı ve ders saatleri tablosu.' },
          { term: 'Favorite Subject', definition: 'En çok sevilen okul dersi (My favorite subject is Maths).' }
        ],
        aiStudyPrompts: [
          'Write an engaging 4-line dialogue where two 5th-grade students meet on their first day of middle school.'
        ]
      },
      {
        id: 'ing-theme2',
        unitNumber: 2,
        title: 'Theme 2: My Town & Public Places',
        description: 'Places in a town (hospital, pharmacy, library, bakery, cinema, museum), asking and giving directions, prepositions of place.',
        semester: 1,
        topics: [
          {
            title: 'Buildings and Places in Town',
            subtopics: ['Post office, bookshop, chemist / pharmacy, supermarket, bakery, police station, toy shop']
          },
          {
            title: 'Prepositions of Place',
            subtopics: ['In front of, behind, between, next to, opposite, on the corner of']
          },
          {
            title: 'Giving & Asking for Directions',
            subtopics: ['Excuse me, where is the...?', 'Go straight ahead, turn left, turn right, take the second turning on the right']
          }
        ],
        kazanimlar: [
          'E.5.2.1. Students will be able to describe the locations of public buildings on a map.',
          'E.5.2.2. Students will be able to ask for and give simple directions to locations in town.'
        ],
        video: {
          title: '5th Grade English - Theme 2: My Town, Places & Giving Directions',
          youtubeId: 'EMBeSItnO08',
          duration: '15:10',
          instructor: 'Tonguç 5. Sınıf & Ms. Jasmin ELT',
          summary: 'Turn left, go straight and prepositions of place with interactive town map.'
        },
        quiz: {
          title: 'Theme 2: My Town Quiz',
          questions: [
            {
              id: 1,
              question: 'Where do you go to buy bread and fresh cakes?',
              options: ['Pharmacy', 'Bakery', 'Library', 'Post Office'],
              correctAnswer: 1,
              explanation: 'Ekmek ve unlu mamuller için fırına (Bakery) gidilir.',
              hint: 'Fırın kelimesinin İngilizcesi.'
            },
            {
              id: 2,
              question: '"The hospital is ______ the bank and the pharmacy." (Hastane banka ile eczanenin ortasındadır)',
              options: ['behind', 'opposite', 'between', 'under'],
              correctAnswer: 2,
              explanation: 'İki nesne veya yerin arasında olduğunu belirtmek için "between" kullanılır.',
              hint: '"... arasında" anlamına gelen yer edatı.'
            },
            {
              id: 3,
              question: 'Where do you go when you are ill and need to buy medicine with a prescription?',
              options: ['Toy shop', 'Bakery', 'Pharmacy', 'Cinema'],
              correctAnswer: 2,
              explanation: 'İlaç almak için eczaneye (Pharmacy / Chemist) gidilir.',
              hint: 'Eczane anlamındaki İngilizce kelime.'
            },
            {
              id: 4,
              question: 'A: "Excuse me, ______ can I get to the post office?"\nB: "Go straight ahead and turn right."',
              options: ['what', 'how', 'who', 'when'],
              correctAnswer: 1,
              explanation: 'Bir yere nasıl gidileceğini sormak için "How can I get to...?" kalıbı kullanılır.',
              hint: '"Nasıl giderim?" sorusunun soru kelimesi.'
            }
          ]
        },
        flashcards: [
          { term: 'Opposite', definition: 'Karşısında (The school is opposite the municipal park).' },
          { term: 'Between', definition: 'İki yerin arasında (The library is between the cafe and the bookstore).' },
          { term: 'Go straight ahead', definition: 'Düz git / dosdoğru ilerle.' }
        ],
        aiStudyPrompts: [
          'Give me a step-by-step direction example from a train station to a museum using 5 key phrases.'
        ]
      },
      {
        id: 'ing-theme3',
        unitNumber: 3,
        title: 'Theme 3: Games and Hobbies & Free Time',
        description: 'Indoor and outdoor games (chess, hopscotch, hide and seek, blind man’s buff, dodgeball), expressing abilities with can/can’t and likes/dislikes.',
        semester: 1,
        topics: [
          {
            title: 'Popular Games and Activities',
            subtopics: ['Hopscotch (seksek), Hide and seek (saklambaç), Chess (satranç), Blind man’s buff (körebe), Origami']
          },
          {
            title: 'Expressing Ability (Can / Can’t)',
            subtopics: ['I can play chess well', 'She can’t ride a bicycle', 'Can you play guitar? Yes, I can']
          },
          {
            title: 'Likes & Dislikes (Like / Dislike / Love / Hate)',
            subtopics: ['I like playing board games', 'He hates playing computer games in daytime']
          }
        ],
        kazanimlar: [
          'E.5.3.1. Students will be able to talk about traditional and modern games.',
          'E.5.3.2. Students will be able to express abilities and inabilities with can/can’t.'
        ],
        video: {
          title: '5th Grade English - Theme 3: Games and Hobbies & Can/Can’t',
          youtubeId: 'laOK6rPzd0g',
          duration: '13:40',
          instructor: 'Tonguç 5. Sınıf & Ms. Jasmin ELT',
          summary: 'Traditional games vocabulary and can/can’t usage.'
        },
        quiz: {
          title: 'Theme 3: Games and Hobbies Quiz',
          questions: [
            {
              id: 1,
              question: 'Which game is played by folding paper into different shapes without using scissors?',
              options: ['Hopscotch', 'Origami', 'Hide and Seek', 'Chess'],
              correctAnswer: 1,
              explanation: 'Kağıt katlama sanatı "Origami"dir.',
              hint: 'Japon kağıt katlama sanatı.'
            },
            {
              id: 2,
              question: 'Tom enjoys outdoor games. He dislikes staying indoors. Which activity does Tom prefer?',
              options: [
                'Playing computer games',
                'Doing jigsaw puzzles in his room',
                'Playing hide and seek in the park',
                'Watching TV all day'
              ],
              correctAnswer: 2,
              explanation: 'Parkta saklambaç oynamak ("hide and seek") açık hava (outdoor) oyunudur.',
              hint: 'Parkta oynanan açık hava oyununu seç.'
            },
            {
              id: 3,
              question: 'A: "Can your brother ride a horse?"\nB: "No, he ______."',
              options: ['can', 'can’t', 'is', 'does'],
              correctAnswer: 1,
              explanation: '"Can" ile sorulan olumsuz cevaplarda "No, he can’t." kullanılır.',
              hint: 'Olumsuz yetenek cevabı.'
            },
            {
              id: 4,
              question: 'Which board game has a king, queen, knights, and 64 squares?',
              options: ['Dodgeball', 'Hopscotch', 'Chess', 'Tag'],
              correctAnswer: 2,
              explanation: '64 kareli tahtada şah ve vezirle oynanan strateji oyunu satrançtır (Chess).',
              hint: 'Strateji ve zekâ tahtası oyunu.'
            }
          ]
        },
        flashcards: [
          { term: 'Hopscotch', definition: 'Seksek oyunu.' },
          { term: 'Blind man’s buff', definition: 'Körebe oyunu.' },
          { term: 'Can / Can’t', definition: 'Yetenek ve yapabilme (Can) veya yapamama (Can’t) durumlarını bildirir.' }
        ],
        aiStudyPrompts: [
          'List 6 popular outdoor games with their Turkish equivalents and simple rule descriptions.'
        ]
      },
      {
        id: 'ing-theme4',
        unitNumber: 4,
        title: 'Theme 4: My Daily Routine & Time',
        description: 'Daily routines (wake up, brush teeth, have breakfast, catch the school bus, do homework, sleep), telling the time (o’clock, half past, quarter to/past), sequence words.',
        semester: 1,
        topics: [
          {
            title: 'Daily Activities & Routines',
            subtopics: ['Get up / Wake up, Wash face, Have breakfast, Go to school, Arrive home, Do homework, Go to bed']
          },
          {
            title: 'Telling the Time',
            subtopics: ['It is seven o’clock, It is half past eight (8:30), It is a quarter past nine (9:15), It is a quarter to ten (9:45)']
          },
          {
            title: 'Sequence Connectors',
            subtopics: ['First, Then, After that, Finally']
          }
        ],
        kazanimlar: [
          'E.5.4.1. Students will be able to describe their regular daily routines in simple present tense.',
          'E.5.4.2. Students will be able to tell the time correctly using o’clock, half past, quarter past/to.'
        ],
        video: {
          title: '5th Grade English - Theme 4: Daily Routine & Telling Time',
          youtubeId: 'xkWmyVFKLBw',
          duration: '16:00',
          instructor: 'Tonguç 5. Sınıf & Ms. Jasmin ELT',
          summary: 'Daily routine schedule and analog clock reading practice.'
        },
        quiz: {
          title: 'Theme 4: Daily Routine Quiz',
          questions: [
            {
              id: 1,
              question: 'What is "08:30" in English?',
              options: ['It is eight o’clock', 'It is half past eight', 'It is a quarter past eight', 'It is a quarter to eight'],
              correctAnswer: 1,
              explanation: 'Buçuklu saatler "half past" ile söylenir (half past eight).',
              hint: 'Buçuk anlamına gelen ifade.'
            },
            {
              id: 2,
              question: 'What time is "09:45"?',
              options: [
                'It is a quarter past nine',
                'It is a quarter to ten',
                'It is half past nine',
                'It is nine o’clock'
              ],
              correctAnswer: 1,
              explanation: '09:45, ona çeyrek var demektir: "It is a quarter to ten."',
              hint: '10 a çeyrek kala anlamındaki "to" kalıbını kullan.'
            },
            {
              id: 3,
              question: 'Which daily routine activity do you usually do right after waking up in the morning?',
              options: [
                'Go to bed',
                'Wash your face and have breakfast',
                'Do evening homework',
                'Watch a late night movie'
              ],
              correctAnswer: 1,
              explanation: 'Sabah uyandıktan sonra el-yüz yıkanır ve kahvaltı yapılır.',
              hint: 'Sabah rutini etkinliğini seç.'
            },
            {
              id: 4,
              question: 'How do you ask your friend about the hour of a bus or lesson?',
              options: [
                'What color is it?',
                'What time is it?',
                'How many books?',
                'Where is she from?'
              ],
              correctAnswer: 1,
              explanation: 'Saat sormak için "What time is it?" kalıbı kullanılır.',
              hint: 'Saat kaç sorusu.'
            }
          ]
        },
        flashcards: [
          { term: 'Quarter past', definition: 'Çeyrek geçiyor (It is a quarter past seven -> 07:15).' },
          { term: 'Quarter to', definition: 'Çeyrek var (It is a quarter to eight -> 07:45).' },
          { term: 'Half past', definition: 'Buçuk (It is half past eight -> 08:30).' }
        ],
        aiStudyPrompts: [
          'Write a typical morning routine paragraph for a 5th grade middle school student with time expressions.'
        ]
      },
      {
        id: 'ing-theme5',
        unitNumber: 5,
        title: 'Theme 5: Health & Illnesses',
        description: 'Health problems (headache, toothache, stomachache, sore throat, cough, fever, runny nose), giving advice with should/shouldn’t, feelings.',
        semester: 2,
        topics: [
          {
            title: 'Illnesses and Symptoms',
            subtopics: ['I have a terrible headache, She has a cold, He has a fever and broken arm']
          },
          {
            title: 'Giving Advice with Should / Shouldn’t',
            subtopics: ['You should see a doctor, You shouldn’t drink cold water, You should stay in bed and rest']
          }
        ],
        kazanimlar: [
          'E.5.5.1. Expressing common illnesses and asking about someone’s health (What is the matter with you?).',
          'E.5.5.2. Giving advice for illnesses using should / shouldn’t.'
        ],
        video: {
          title: '5th Grade English - Theme 5: Health, Illnesses & Giving Advice',
          youtubeId: 'H6g_TGkfyhM',
          duration: '14:30',
          instructor: 'Tonguç 5. Sınıf & Ms. Jasmin ELT',
          summary: 'Ache suffix, illnesses dialogue and should/shouldn’t recommendations.'
        },
        quiz: {
          title: 'Theme 5: Health Quiz',
          questions: [
            {
              id: 1,
              question: 'A: "I have a terrible toothache."\nB: "You ______."',
              options: ['should eat candies', 'should see a dentist', 'should go swimming', 'should run fast'],
              correctAnswer: 1,
              explanation: 'Diş ağrısı olan biri diş hekimine (dentist) gitmelidir.',
              hint: 'Diş doktoru kimdir?'
            },
            {
              id: 2,
              question: 'Doctor: "What is the ______ with you, Mert?"\nMert: "I have a sore throat and a cough."',
              options: ['weather', 'matter', 'colour', 'subject'],
              correctAnswer: 1,
              explanation: 'Birinin neyi olduğunu / rahatsızlığını sormak için "What is the matter with you?" denir.',
              hint: 'Sağlık şikayeti sorma kalıbı.'
            },
            {
              id: 3,
              question: 'Kerem has a high fever. What should he do?',
              options: [
                'He should drink ice-cold water.',
                'He should stay in bed and take a rest.',
                'He should play in the snow.',
                'He shouldn’t see a doctor.'
              ],
              correctAnswer: 1,
              explanation: 'Ateşi olan kişi yatakta dinlenmeli ve doktora başvurmalıdır.',
              hint: 'Sağlıklı iyileşme önerisini seç.'
            },
            {
              id: 4,
              question: 'Which item do you need if you have a runny nose?',
              options: ['A ruler', 'Tissues', 'A calculator', 'Scissors'],
              correctAnswer: 1,
              explanation: 'Burun akıntısı (runny nose) olduğunda kâğıt mendile (tissues) ihtiyaç duyulur.',
              hint: 'Mendil anlamındaki kelime.'
            }
          ]
        },
        flashcards: [
          { term: 'Toothache / Headache', definition: '-ache eki ağrı demektir (Toothache: diş ağrısı, Headache: baş ağrısı).' },
          { term: 'Should / Shouldn’t', definition: 'Tavsiye ve öğüt verirken kullanılır (You should drink warm tea).' },
          { term: 'Sore throat', definition: 'Boğaz ağrısı (You should drink warm mint and lemon tea).' }
        ],
        aiStudyPrompts: [
          'Create a dialogue between a doctor and a 5th-grade student with a sore throat.'
        ]
      },
      {
        id: 'ing-theme6',
        unitNumber: 6,
        title: 'Theme 6: Movies & Expressing Likes',
        description: 'Movie types (animation, comedy, action, horror, drama, sci-fi, documentary), movie characters, expressing opinions with interesting/boring/exciting.',
        semester: 2,
        topics: [
          {
            title: 'Movie Genres',
            subtopics: ['Animation, Cartoon, Action, Comedy, Science Fiction, Adventure, Documentary']
          },
          {
            title: 'Describing Characters & Opinions',
            subtopics: ['Brave, funny, frightening, clever, friendly, boring, exciting']
          }
        ],
        kazanimlar: [
          'E.5.6.1. Talking about favorite movie types and movie characters.',
          'E.5.6.2. Stating personal opinions about movies using adjectives.'
        ],
        video: {
          title: '5th Grade English - Theme 6: Movies & Movie Types',
          youtubeId: '66Q5MopruEo',
          duration: '12:45',
          instructor: 'Tonguç 5. Sınıf & Ms. Jasmin ELT',
          summary: 'Movie genres, expressing likes/dislikes and cinema time.'
        },
        quiz: {
          title: 'Theme 6: Movies Quiz',
          questions: [
            {
              id: 1,
              question: 'Which movie type makes people laugh with funny scenes and jokes?',
              options: ['Horror', 'Comedy', 'Documentary', 'Drama'],
              correctAnswer: 1,
              explanation: 'İnsanları güldüren film türü "Comedy" (Komedi) dir.',
              hint: 'Komik film türü.'
            },
            {
              id: 2,
              question: 'Which word describes a movie character who is not afraid of anything and helps people?',
              options: ['Brave', 'Lazy', 'Ugly', 'Evil'],
              correctAnswer: 0,
              explanation: 'Korkusuz ve cesur karakterleri tanımlamak için "Brave" (cesur) sıfatı kullanılır.',
              hint: 'Cesur anlamına gelen olumlu sıfat.'
            },
            {
              id: 3,
              question: 'A: "What do you think about science fiction movies?"\nB: "I love them! I think they are ______."',
              options: ['terrible', 'exciting', 'boring', 'frightening'],
              correctAnswer: 1,
              explanation: 'Sevdiği bir film türünden bahsederken "exciting" (heyecan verici) olumlu sıfatı kullanılır.',
              hint: 'Olumlu bir görüş sıfatı seç.'
            },
            {
              id: 4,
              question: 'Movies about spaceships, robots, and life in the future are called ______.',
              options: ['Documentary', 'Science fiction (Sci-Fi)', 'Drama', 'Cartoon'],
              correctAnswer: 1,
              explanation: 'Uzay, gelecek ve teknoloji temalı filmler bilim kurgu (Science fiction) türündedir.',
              hint: 'Bilim kurgu türünün İngilizcesi.'
            }
          ]
        },
        flashcards: [
          { term: 'Animation', definition: 'Animasyon / çizgi sinema filmi.' },
          { term: 'Exciting vs Boring', definition: 'Exciting heyecan verici, Boring ise sıkıcı demektir.' },
          { term: 'Brave & Honest', definition: 'Cesur ve dürüst; film karakterlerini betimleyen olumlu sıfatlardır.' }
        ],
        aiStudyPrompts: [
          'Recommend 3 animated family movies in English with short 1-sentence descriptions.'
        ]
      },
      {
        id: 'ing-theme7',
        unitNumber: 7,
        title: 'Theme 7: Party Time',
        description: 'Months of the year, days of the week, ordinal numbers (1st, 2nd, 3rd...), asking and giving permission (Can I...?), ordering a birthday party checklist.',
        semester: 2,
        topics: [
          {
            title: 'Months, Days and Ordinal Numbers',
            subtopics: ['January to December', 'First, second, third, fourth, fifth...', 'When is your birthday? It is in May / on 12th of May']
          },
          {
            title: 'Party Needs and Asking Permission',
            subtopics: ['Candles, balloons, party hats, clown, presents, birthday cake', 'Can I invite my friends? Yes, you can / No, you can’t']
          }
        ],
        kazanimlar: [
          'E.5.7.1. Students will be able to say the months and ordinal numbers in context.',
          'E.5.7.2. Students will be able to ask for permission and make simple invitations for a party.'
        ],
        video: {
          title: '5th Grade English - Theme 7: Party Time & Months, Dates and Permission',
          youtubeId: 'jJJ4tmzRbG8',
          duration: '14:15',
          instructor: 'Tonguç 5. Sınıf & Ms. Jasmin ELT',
          summary: 'Party invitations, months songs and ordinal number rules.'
        },
        quiz: {
          title: 'Theme 7: Party Time Quiz',
          questions: [
            {
              id: 1,
              question: 'Which month comes immediately after April?',
              options: ['March', 'May', 'June', 'August'],
              correctAnswer: 1,
              explanation: 'Nisan (April) ayından sonra Mayıs (May) gelir.',
              hint: 'Nisan’dan sonraki ay.'
            },
            {
              id: 2,
              question: 'A: "Mom, ______ I invite my classmates to my birthday party?"\nMom: "Of course, sweetheart!"',
              options: ['must', 'can', 'does', 'are'],
              correctAnswer: 1,
              explanation: 'İzin isterken "Can I ...?" soru kalıbı kullanılır.',
              hint: 'İzin istemek için kullanılan kibar kalıp.'
            },
            {
              id: 3,
              question: 'What is the ordinal number for "3" in English?',
              options: ['Three', 'Third (3rd)', 'Thirteen', 'Thirty'],
              correctAnswer: 1,
              explanation: 'Sıra sayılarında 1st (first), 2nd (second), 3rd (third - üçüncü) şeklindedir.',
              hint: 'Üçüncü anlamındaki sıra sayısı.'
            },
            {
              id: 4,
              question: 'Which list contains ONLY birthday party needs?',
              options: [
                'Balloons, candles, birthday cake, presents',
                'Headache, medicine, thermometer, syrup',
                'Ruler, eraser, sharpener, notebook',
                'Sofa, fridge, oven, carpet'
              ],
              correctAnswer: 0,
              explanation: 'Balon, mum, doğum günü pastası ve hediyeler parti hazırlık malzemeleridir.',
              hint: 'Doğum günü kutlaması eşyalarını seç.'
            }
          ]
        },
        flashcards: [
          { term: 'Ordinal Numbers', definition: 'Sıra sayılarıdır: 1st (first), 2nd (second), 3rd (third), 4th (fourth)...' },
          { term: 'Can I...?', definition: 'İzin istemek için kullanılan kibar soru kalıbıdır (Can I have some cake, please?).' },
          { term: 'Invitation Card', definition: 'Tarih, saat ve yer bilgilerini içeren parti davetiyesidir.' }
        ],
        aiStudyPrompts: [
          'Write a colorful birthday invitation card for a 5th-grade student with date, time, and address.'
        ]
      },
      {
        id: 'ing-theme8',
        unitNumber: 8,
        title: 'Theme 8: Fitness & Sports',
        description: 'Sports and fitness activities (swimming, cycling, running, ice-skating, karate, basketball), making suggestions with "Let’s...", expressing likes and dislikes.',
        semester: 2,
        topics: [
          {
            title: 'Sports and Exercises',
            subtopics: ['Play football/basketball, Go swimming/cycling/jogging, Do gymnastics/karate']
          },
          {
            title: 'Making Suggestions',
            subtopics: ['Let’s go roller-skating! Sounds great / Sorry, I can’t', 'How about playing chess?']
          }
        ],
        kazanimlar: [
          'E.5.8.1. Students will be able to name various sports with play/go/do collocations.',
          'E.5.8.2. Students will be able to make, accept, and refuse suggestions for sports.'
        ],
        video: {
          title: '5th Grade English - Theme 8: Fitness, Sports & Making Suggestions',
          youtubeId: 'K1a9yGUdMdk',
          duration: '13:45',
          instructor: 'Tonguç 5. Sınıf & Ms. Jasmin ELT',
          summary: 'Play vs Go vs Do distinctions with sports, Let’s practice.'
        },
        quiz: {
          title: 'Theme 8: Fitness Quiz',
          questions: [
            {
              id: 1,
              question: 'Complete the sentence:\n"Let’s ______ swimming this afternoon!"',
              options: ['play', 'go', 'do', 'make'],
              correctAnswer: 1,
              explanation: '-ing ile biten spor aktivitelerinde "go" fiili kullanılır (go swimming, go cycling, go jogging).',
              hint: '-ing takısı alan açık hava sporlarında hangi fiil kullanılır?'
            },
            {
              id: 2,
              question: 'A: "How about going camping this weekend?"\nB: "______. I love nature!"',
              options: [
                'Sorry, I am too busy.',
                'That sounds great!',
                'No, I hate tents.',
                'I am afraid I can’t.'
              ],
              correctAnswer: 1,
              explanation: 'Doğayı sevdiğini belirttiğine göre öneriyi kabul etmelidir: "That sounds great!" (Kulağa harika geliyor!).',
              hint: 'Öneriyi olumlu kabul eden ifadeyi seç.'
            },
            {
              id: 3,
              question: 'Which verb is used with individual martial arts and exercises like "karate" or "gymnastics"?',
              options: ['go', 'play', 'do', 'watch'],
              correctAnswer: 2,
              explanation: 'Jimnastik, karate, yoga gibi bireysel salon sporlarıyla "do" fiili kullanılır (do gymnastics).',
              hint: 'Play (toplu oyun), Go (-ing sporları), Peki bireysel sporlar?'
            },
            {
              id: 4,
              question: 'You need a bicycle and a helmet to go ______.',
              options: ['ice-skating', 'cycling', 'diving', 'climbing'],
              correctAnswer: 1,
              explanation: 'Bisiklet sürme sporu "cycling"dir.',
              hint: 'Bisikletle yapılan spor.'
            }
          ]
        },
        flashcards: [
          { term: 'Play - Go - Do', definition: 'Toplu oyunlar: Play (football). -ing sporları: Go (swimming). Dövüş/bireysel sporlar: Do (karate).' },
          { term: 'Let’s...', definition: 'Hadi ... yapalım öneri ifadesidir (Let’s ride our bikes!).' },
          { term: 'How about...?', definition: '... yapmaya ne dersin? (How about playing tennis?)' }
        ],
        aiStudyPrompts: [
          'Give me 5 sport suggestion sentences with positive and negative replies in English.'
        ]
      },
      {
        id: 'ing-theme9',
        unitNumber: 9,
        title: 'Theme 9: The Animal Shelter',
        description: 'Domestic and wild animals at a shelter, present continuous tense (am/is/are + V-ing), describing actions happening right now, shelter rules.',
        semester: 2,
        topics: [
          {
            title: 'Animals and What They Are Doing',
            subtopics: ['Puppy, kitten, rabbit, parrot, duck, horse, turtle', 'The dog is barking, The cat is sleeping, Birds are flying']
          },
          {
            title: 'Present Continuous Tense & Asking What Someone Is Doing',
            subtopics: ['What is the vet doing? He is examining the injured dog', 'Are you feeding the birds? Yes, I am']
          }
        ],
        kazanimlar: [
          'E.5.9.1. Describing actions happening right now using present continuous tense.',
          'E.5.9.2. Naming shelter animals and discussing caring for animals responsibly.'
        ],
        video: {
          title: '5th Grade English - Theme 9: Animal Shelter & Present Continuous Tense',
          youtubeId: 'EzmMyJv40BY',
          duration: '15:10',
          instructor: 'Tonguç 5. Sınıf & Ms. Jasmin ELT',
          summary: 'am/is/are + ing yapısı ve hayvan barınağı diyalogları.'
        },
        quiz: {
          title: 'Theme 9: Animal Shelter Quiz',
          questions: [
            {
              id: 1,
              question: 'Look! The kittens ______ milk in the basket right now.',
              options: ['drink', 'is drinking', 'are drinking', 'drinking'],
              correctAnswer: 2,
              explanation: '"The kittens" çoğul özne olduğu için "are" gelir ve fiile -ing eklenir: "are drinking".',
              hint: 'Çoğul özne (kittens) için am/is/are arasından hangisi seçilir?'
            },
            {
              id: 2,
              question: 'Who examines sick or injured animals at the animal shelter?',
              options: ['A pilot', 'A vet (veterinarian)', 'A chef', 'A tailor'],
              correctAnswer: 1,
              explanation: 'Hayvanların sağlığıyla ilgilenen ve tedavi eden kişi veterinerdir (vet).',
              hint: 'Hayvan doktoru.'
            },
            {
              id: 3,
              question: 'A: "Is the dog sleeping right now?"\nB: "No, it isn’t. It ______ in the garden."',
              options: ['run', 'runs', 'is running', 'are running'],
              correctAnswer: 2,
              explanation: 'Şimdiki zamanda tekil özne "It" için "is + V-ing" kullanılır: "is running".',
              hint: 'It öznesi için tekil şimdiki zaman yapısını seç.'
            },
            {
              id: 4,
              question: 'We can ______ a homeless puppy from the animal shelter and take good care of it.',
              options: ['adopt', 'ignore', 'climb', 'bake'],
              correctAnswer: 0,
              explanation: 'Barınaktan sahipsiz bir hayvanı sahiplenmek "adopt" fiiliyle ifade edilir.',
              hint: 'Sahiplenmek anlamına gelen kelime.'
            }
          ]
        },
        flashcards: [
          { term: 'Present Continuous', definition: 'Şu anda yapılmakta olan eylemleri anlatır: am / is / are + Fiil(-ing).' },
          { term: 'Animal Shelter', definition: 'Sahipsiz veya yaralı hayvanların korunduğu hayvan barınağıdır.' },
          { term: 'Adopt / Feed', definition: 'Adopt: Evlat edinmek / hayvan sahiplenmek. Feed: Hayvanları beslemek.' }
        ],
        aiStudyPrompts: [
          'Write 4 sentences describing what animals are doing at a busy animal shelter using present continuous tense.'
        ]
      },
      {
        id: 'ing-theme10',
        unitNumber: 10,
        title: 'Theme 10: Festivals & Celebrations',
        description: 'National and religious festivals in Turkey and around the world, numbers from 100 to 1000, festival traditions, singing songs, decorating classrooms.',
        semester: 2,
        topics: [
          {
            title: 'National & Religious Festivals',
            subtopics: ['Children’s Day (23 April), Republic Day (29 October), Victory Day, Ramadan Feast, Sacrifice Feast', 'Independence Day, Halloween, Chinese New Year']
          },
          {
            title: 'Big Numbers & Celebrations',
            subtopics: ['One hundred (100), Five hundred (500), One thousand (1000)', 'Wave flags, read poems, perform folk dances, wear traditional costumes']
          }
        ],
        kazanimlar: [
          'E.5.10.1. Expressing numbers from 100 up to 1000 correctly in speech and writing.',
          'E.5.10.2. Talking about national and international festivals and festival activities.'
        ],
        video: {
          title: '5th Grade English - Theme 10: Festivals, Numbers (100-1000) & Celebrations',
          youtubeId: 'i5XonshjCWo',
          duration: '16:00',
          instructor: 'Tonguç 5. Sınıf & Ms. Jasmin ELT',
          summary: 'Turkish national festivals in English, big numbers counting game.'
        },
        quiz: {
          title: 'Theme 10: Festivals Quiz',
          questions: [
            {
              id: 1,
              question: 'On 23rd of April, we celebrate ______ in Turkey.',
              options: ['Republic Day', 'Children’s Day', 'Victory Day', 'Democracy Day'],
              correctAnswer: 1,
              explanation: '23 Nisan "National Sovereignty and Children’s Day" (Ulusal Egemenlik ve Çocuk Bayramı) olarak kutlanır.',
              hint: 'Atatürk’ün çocuklara armağan ettiği bayram.'
            },
            {
              id: 2,
              question: 'What is the English reading of the number "645"?',
              options: [
                'Six hundred and fifty-four',
                'Six hundred and forty-five',
                'Seven hundred and forty-five',
                'Sixty-four and five'
              ],
              correctAnswer: 1,
              explanation: '600 = six hundred, 45 = forty-five -> "six hundred and forty-five".',
              hint: 'Yüzler basamağı 6, onlar 4, birler 5.'
            },
            {
              id: 3,
              question: 'Before a national festival, students ______ their classrooms with colourful flags and balloons.',
              options: ['decorate', 'forget', 'break', 'close'],
              correctAnswer: 0,
              explanation: 'Sınıfları bayrak ve balonlarla süslemek "decorate" fiiliyle söylenir.',
              hint: 'Süslemek anlamındaki fiil.'
            },
            {
              id: 4,
              question: 'When do Turkish people celebrate Republic Day with parades and poems?',
              options: ['On 23rd April', 'On 19th May', 'On 30th August', 'On 29th October'],
              correctAnswer: 3,
              explanation: 'Cumhuriyet Bayramı her yıl 29 Ekim’de (29th October) coşkuyla kutlanır.',
              hint: 'Cumhuriyetin ilan edildiği Ekim günü.'
            }
          ]
        },
        flashcards: [
          { term: 'Children’s Day', definition: '23 Nisan Ulusal Egemenlik ve Çocuk Bayramı.' },
          { term: 'Republic Day', definition: '29 Ekim Cumhuriyet Bayramı.' },
          { term: 'One Thousand', definition: '1000 sayısı.' }
        ],
        aiStudyPrompts: [
          'How do 5th-grade students celebrate 23rd April Children’s Day at their school? Write 3 festive sentences in English.'
        ]
      }
    ],
    termExams: [
      {
        id: 'ing-exam-1',
        title: '5. Sınıf İngilizce 1. Dönem 1. Yazılı (Theme 1 & Theme 2)',
        term: '1. Dönem 1. Yazılı',
        scenario: 'MEB 1. Senaryo (Dialogue, Countries & Town Places)',
        durationMinutes: 40,
        totalPoints: 100,
        questions: [
          {
            id: 1,
            question: 'Fill in the blanks with the correct nationality and subject:\n"A: Where are you from?\nB: I am from Italy. I am ________ (Italian / Italy). My favorite subject is ________ (Science / Music) because I love doing experiments."',
            type: 'acik_uclu',
            correctAnswer: 'Italian / Science',
            solution: 'Nationality: Italian. Doing experiments relates to Science.',
            points: 15,
            kazanimKodu: 'E.5.1.1'
          },
          {
            id: 2,
            question: 'Write simple directions from the school to the pharmacy:\n"Go ________ ahead, turn ________ at the corner. The pharmacy is next to the post office."',
            type: 'acik_uclu',
            correctAnswer: 'straight / left (or right)',
            solution: '"Go straight ahead" dosdoğru git, "turn left/right" sola/sağa dön demektir.',
            points: 15,
            kazanimKodu: 'E.5.2.2'
          },
          {
            id: 3,
            question: 'Match the places with what you do there:\n1. Bakery -> ________\n2. Library -> ________\n3. Pharmacy -> ________',
            type: 'acik_uclu',
            correctAnswer: '1. buy bread, 2. read/borrow books, 3. buy medicine.',
            solution: 'Bakery (fırın), Library (kütüphane), Pharmacy (eczane).',
            points: 15,
            kazanimKodu: 'E.5.2.1'
          },
          {
            id: 4,
            question: 'Introduce yourself in 3 complete English sentences (name, age, country, favorite school subject).',
            type: 'acik_uclu',
            correctAnswer: 'Hello! My name is Ali. I am 10 years old and I am from Turkey. My favorite class is Maths.',
            solution: 'İsim, yaş, ülke/milliyet ve sevilen dersi içeren 3 tam İngilizce cümle.',
            points: 15,
            kazanimKodu: 'E.5.1.3'
          },
          {
            id: 5,
            question: 'Write the English names of two countries and their nationalities (Example: Turkey - Turkish).',
            type: 'acik_uclu',
            correctAnswer: 'Germany - German, France - French (or Japan - Japanese, Spain - Spanish).',
            solution: 'Country (Ülke) ile Nationality (Milliyet) kelimeleri doğru eşleştirilmelidir.',
            points: 10,
            kazanimKodu: 'E.5.1.2'
          },
          {
            id: 6,
            question: '"The hospital is ______ the bank and the supermarket." cümlesinde hastane iki binanın arasındaysa boşluğa hangisi gelir?',
            type: 'coktan_secmeli',
            options: ['opposite', 'behind', 'between', 'under'],
            correctAnswer: 2,
            solution: 'İki yerin arasında olma durumu "between ... and ..." ile anlatılır.',
            points: 10,
            kazanimKodu: 'E.5.2.1'
          },
          {
            id: 7,
            question: 'Which school subject involves painting pictures and drawing?',
            type: 'coktan_secmeli',
            options: ['Maths', 'Art', 'Physical Education', 'History'],
            correctAnswer: 1,
            solution: 'Resim ve çizim dersi "Art"tır.',
            points: 10,
            kazanimKodu: 'E.5.1.3'
          },
          {
            id: 8,
            question: 'A: "How many languages do you speak?"\nB: "______"',
            type: 'coktan_secmeli',
            options: ['I am 11 years old.', 'Two; Turkish and English.', 'I am from France.', 'At 8 o’clock.'],
            correctAnswer: 1,
            solution: '"Kaç dil konuşuyorsun?" sorusuna "Two; Turkish and English." cevabı uygundur.',
            points: 10,
            kazanimKodu: 'E.5.1.2'
          }
        ]
      },
      {
        id: 'ing-exam-2',
        title: '5. Sınıf İngilizce 1. Dönem 2. Yazılı (Theme 1–4)',
        term: '1. Dönem 2. Yazılı',
        scenario: 'MEB 2. Senaryo (Hobbies, Can/Can’t, Daily Routine & Time)',
        durationMinutes: 40,
        totalPoints: 100,
        questions: [
          {
            id: 1,
            question: 'Write the English meanings of these times:\na) 07:30 -> It is ________________.\nb) 09:15 -> It is ________________.',
            type: 'acik_uclu',
            correctAnswer: 'a) half past seven, b) a quarter past nine',
            solution: 'Buçuk için "half past", çeyrek geçe için "a quarter past" kalıbı kullanılır.',
            points: 15,
            kazanimKodu: 'E.5.4.2'
          },
          {
            id: 2,
            question: 'Write two sentences using "can" and "can’t" about your hobbies and games (e.g. chess, hopscotch, origami).',
            type: 'acik_uclu',
            correctAnswer: 'I can play chess very well, but I can’t do origami.',
            solution: 'Yetenek bildirirken "can", yapamadığımız durumlar için "can’t" kullanılır.',
            points: 15,
            kazanimKodu: 'E.5.3.2'
          },
          {
            id: 3,
            question: 'Put your daily routine in order using sequence words (First, Then, Finally) in 3 short sentences.',
            type: 'acik_uclu',
            correctAnswer: 'First, I wake up at 7 o’clock. Then, I have breakfast with my family. Finally, I go to school.',
            solution: 'First (İlk olarak), Then (Sonra), Finally (Son olarak) bağlaçları doğru sırada kullanılmalıdır.',
            points: 15,
            kazanimKodu: 'E.5.4.1'
          },
          {
            id: 4,
            question: 'Complete the dialogue:\n— "What do you do after school?"\n— "I ________ my homework and ________ basketball with my friends."',
            type: 'acik_uclu',
            correctAnswer: 'do / play',
            solution: 'Ödev yapmak için "do homework", basketbol oynamak için "play basketball" kullanılır.',
            points: 15,
            kazanimKodu: 'E.5.3.1'
          },
          {
            id: 5,
            question: 'Write the English equivalents of these two games: "Seksek" and "Saklambaç".',
            type: 'acik_uclu',
            correctAnswer: 'Seksek: Hopscotch, Saklambaç: Hide and seek.',
            solution: 'Geleneksel oyun isimleri: Hopscotch (seksek) ve Hide and seek (saklambaç).',
            points: 10,
            kazanimKodu: 'E.5.3.1'
          },
          {
            id: 6,
            question: 'What time is "11:45" in English?',
            type: 'coktan_secmeli',
            options: [
              'It is a quarter past eleven',
              'It is half past eleven',
              'It is a quarter to twelve',
              'It is twelve o’clock'
            ],
            correctAnswer: 2,
            solution: '11:45, on ikiye çeyrek var demektir: "It is a quarter to twelve."',
            points: 10,
            kazanimKodu: 'E.5.4.2'
          },
          {
            id: 7,
            question: 'A: "______ do you arrive home from school?"\nB: "At half past three."',
            type: 'coktan_secmeli',
            options: ['Where', 'What time', 'Who', 'How'],
            correctAnswer: 1,
            solution: 'Saat sorulduğu için "What time" soru kalıbı kullanılır.',
            points: 10,
            kazanimKodu: 'E.5.4.1'
          },
          {
            id: 8,
            question: 'My sister ______ origami very well, so she makes paper birds for us.',
            type: 'coktan_secmeli',
            options: ['plays', 'goes', 'does', 'rides'],
            correctAnswer: 2,
            solution: 'Origami etkinliği ile "do" fiili kullanılır (She does origami).',
            points: 10,
            kazanimKodu: 'E.5.3.1'
          }
        ]
      }
    ]
  },

  // 6. DİN KÜLTÜRÜ VE AHLAK BİLGİSİ
  {
    id: 'din-kulturu',
    name: 'Din Kültürü ve Ahlak Bilgisi',
    slug: 'din-kulturu-5',
    icon: '🕌',
    themeColor: {
      primary: 'from-emerald-700 to-green-700',
      bg: 'bg-green-50/50 dark:bg-green-950/20',
      border: 'border-green-200 dark:border-green-800',
      badge: 'bg-green-700 text-white',
      accent: 'text-green-700 dark:text-green-400',
    },
    description: 'Allah İnancı; Evrendeki Mükemmel Düzen; İhlas Suresi; Ramazan ve Oruç; Adap ve Nezaket; Hz. Muhammed ve Aile Hayatı.',
    mebWeeklyHours: 2,
    totalUnitsCount: 5,
    units: [
      {
        id: 'din-u1',
        unitNumber: 1,
        title: 'Allah İnancı',
        description: 'Evrendeki mükemmel düzen, Allah’ın varlığı ve birliği, Allah’ın güzel isimleri (Esma-i Hüsna: Rahman, Rahim, Alim, Semi, Basir), İhlas Suresi.',
        semester: 1,
        topics: [
          {
            title: 'Evrendeki Düzen ve Allah’ın Varlığı',
            subtopics: ['Gece ile gündüzün birbirini izlemesi, mevsimler, canlıların mükemmel yaratılışı']
          },
          {
            title: 'Allah’ın Sıfatları ve İsimleri',
            subtopics: ['Semi (Her şeyi işiten), Basir (Her şeyi gören), Alim (Her şeyi bilen), Kadir (Her şeye gücü yeten)']
          },
          {
            title: 'Bir Dua ve Sure: İhlas Suresi',
            subtopics: ['Tevhit inancı (Allah’ın bir ve tek olması) ve surenin Türkçe anlamı']
          }
        ],
        kazanimlar: [
          'DKAB.5.1.1. Evrendeki mükemmel düzen ile Allah’ın varlığı ve birliği arasında bağ kurar.',
          'DKAB.5.1.2. Allah’ın Rahman, Rahim, Alim, Semi ve Basir isimlerinin anlamlarını açıklar.',
          'DKAB.5.1.3. İhlas suresini okur ve anlamını ana hatlarıyla açıklar.'
        ],
        video: {
          title: '5. Sınıf Din Kültürü - Allah İnancı ve İhlas Suresi',
          youtubeId: 'Egpbz7dpbFs',
          duration: '13:50',
          instructor: 'Ahmet Hoca',
          summary: 'Evrendeki ölçü ve denge, Allah’ın sıfatlarının günlük hayatımıza yansıması.'
        },
        quiz: {
          title: 'Allah İnancı Testi',
          questions: [
            {
              id: 1,
              question: 'Allah’ın "her şeyi eksiksiz işitmesi" anlamına gelen güzel ismi hangisidir?',
              options: ['Basir', 'Semi', 'Alim', 'Kadir'],
              correctAnswer: 1,
              explanation: 'Semi: Her şeyi işitendir. Basir: Her şeyi görendir. Alim: Her şeyi bilendir.',
              hint: 'İşitme duyusuyla ilgili olan sıfattır.'
            },
            {
              id: 2,
              question: 'İhlas Suresi aşağıdakilerden hangisini en özlü biçimde anlatmaktadır?',
              options: [
                'Oruç ibadetinin vakitlerini',
                'Allah’ın bir ve tek oluşunu (Tevhit inancını)',
                'Caminin mimari bölümlerini',
                'Ramazan ayı geleneklerini'
              ],
              correctAnswer: 1,
              explanation: 'İhlas Suresi, Allah’ın tek olduğunu, doğmadığını ve doğurulmadığını bildirerek tevhit inancını vurgular.',
              hint: '"De ki: O Allah birdir" anlamındaki ayeti hatırla.'
            },
            {
              id: 3,
              question: 'Dünyadaki bütün varlıklara ayırım yapmaksızın merhamet eden ve nimet veren anlamındaki Esma-i Hüsna ismi hangisidir?',
              options: ['Rahman', 'Semi', 'Kuddüs', 'Aziz'],
              correctAnswer: 0,
              explanation: 'Rahman ismi dünyada inanan-inanmayan bütün canlılara merhamet edip rızık veren anlamındadır.',
              hint: 'Besmelenin ilk isimlerinden biridir.'
            },
            {
              id: 4,
              question: 'Gece ile gündüzün düzenli şekilde birbirini takip etmesi ve mevsimlerin şaşmadan oluşması en çok neyin kanıtıdır?',
              options: [
                'Evrendeki olayların tesadüfen gerçekleştiğinin',
                'Evrende kusursuz bir ölçü, düzen ve yaratıcının bulunduğunun',
                'Dünya’nın kendi etrafında dönmediğinin',
                'Güneş’in her yıl söndüğünün'
              ],
              correctAnswer: 1,
              explanation: 'Evrendeki hassas ölçü ve denge, her şeyi planlayıp yaratan yüce bir Allah’ın varlığına işaret eder.',
              hint: 'Doğa olaylarındaki şaşmaz uyumu düşün.'
            }
          ]
        },
        flashcards: [
          { term: 'Tevhit', definition: 'Allah’ın bir ve tek olduğuna, eşi ve benzeri bulunmadığına inanmaktır.' },
          { term: 'Basir', definition: 'Allah’ın gizli veya açık her şeyi eksiksiz görmesidir.' },
          { term: 'Alim', definition: 'Allah’ın geçmişi, geleceği, gizli ve açık her şeyi en ince ayrıntısına kadar bilmesidir.' }
        ],
        aiStudyPrompts: [
          'İhlas Suresi’nin bize öğrettiği en temel mesajı 5. sınıf seviyesinde açıkla.'
        ]
      },
      {
        id: 'din-u2',
        unitNumber: 2,
        title: 'Ramazan ve Oruç',
        description: 'Oruç ibadetinin anlamı, sahur, imsak ve iftar kavramları, teravih namazı, fitre (fıtır sadakası) ve mahya geleneği.',
        semester: 1,
        topics: [
          {
            title: 'Oruç İbadeti ve Temel Kavramlar',
            subtopics: ['İmsak (orucun başlama vakti), İftar (orucun açılma vakti), Sahur yemeği']
          },
          {
            title: 'Ramazan Ayı Geleneklerimiz',
            subtopics: ['Teravih namazı, Mukabele okuma, Mahya (camiler arasına asılan ışıklı yazılar), Fitre']
          }
        ],
        kazanimlar: [
          'DKAB.5.2.1. Ramazan ayı ve orucun bireysel ve toplumsal önemini fark eder.',
          'DKAB.5.2.2. Ramazan ve oruçla ilgili temel kavramları (sahur, imsak, iftar, fitre, teravih) açıklar.'
        ],
        video: {
          title: '5. Sınıf Din Kültürü - Ramazan ve Oruç, İftar, Sahur ve Teravih',
          youtubeId: 'zyxHu9UCdFw',
          duration: '14:20',
          instructor: 'Ahmet Hoca',
          summary: 'İmsak ile iftar vakti arasındaki farklar ve fitre vermenin toplumsal dayanışmaya katkısı.'
        },
        quiz: {
          title: 'Ramazan ve Oruç Testi',
          questions: [
            {
              id: 1,
              question: 'Oruç tutmak amacıyla tan yerinin ağarmasından önce gece yenilen yemeğe ne ad verilir?',
              options: ['İftar', 'Sahur', 'Mukabele', 'İmsak'],
              correctAnswer: 1,
              explanation: 'Oruç tutmak için gece imsak vaktinden önce kalkıp yenen yemeğe sahur denir.',
              hint: 'Gece vakti yenilen bereket yemeği.'
            },
            {
              id: 2,
              question: 'Ramazan ayında akşam ezanının okunmasıyla orucun açıldığı vakte ne ad verilir?',
              options: ['İmsak', 'Sahur', 'İftar', 'Teravih'],
              correctAnswer: 2,
              explanation: 'Akşam güneşin batması ve akşam ezanının okunmasıyla orucun açıldığı ana iftar denir.',
              hint: 'Akşam sofrasında orucu açtığımız vakit.'
            },
            {
              id: 3,
              question: 'Ramazan ayında yatsı namazından sonra cemaatle veya tek başına kılınan sünnet namaz hangisidir?',
              options: ['Cuma namazı', 'Teravih namazı', 'Bayram namazı', 'Cenaze namazı'],
              correctAnswer: 1,
              explanation: 'Teravih namazı, sadece Ramazan ayına özgü olarak yatsı namazının ardından kılınan bir namazdır.',
              hint: 'Ramazan gecelerine özel namaz.'
            },
            {
              id: 4,
              question: 'Ramazan ayında bayram namazından önce ihtiyaç sahiplerine verilmesi gereken mali yardım (fıtır sadakası) nedir?',
              options: ['Fitre', 'Mahya', 'İmsakiye', 'Mukabele'],
              correctAnswer: 0,
              explanation: 'Fitre (fıtır sadakası), Ramazan bayramına ulaşmanın şükrü olarak ihtiyaç sahiplerine verilen sadakadır.',
              hint: 'Toplumsal dayanışmayı sağlayan maddi destek.'
            }
          ]
        },
        flashcards: [
          { term: 'İmsak', definition: 'Tan yerinin ağarmasıyla sabah orucun başlama vaktidir.' },
          { term: 'İftar', definition: 'Akşam ezanının okunmasıyla orucun açıldığı andır.' },
          { term: 'Mahya', definition: 'Ramazan gecelerinde minarelerin arasına gerilen ışıklı güzel söz yazılarıdır.' }
        ],
        aiStudyPrompts: [
          'Ramazan ayında yapılan mahya geleneğini 5. sınıf öğrencisine eğlenceli bir hikaye ile anlat.'
        ]
      },
      {
        id: 'din-u3',
        unitNumber: 3,
        title: 'Adap ve Nezaket',
        description: 'Nezaket kuralları, selamlaşma adabı, sofra adabı, iletişim ve konuşma adabı, Hz. Lokman’ın oğluna öğütleri.',
        semester: 2,
        topics: [
          {
            title: 'Nezaket Kuralları ve Selamlaşma',
            subtopics: ['"Selamün Aleyküm"ün anlamı (Barış ve esenlik üzerinize olsun)', 'Güler yüzlü olmak, teşekkür etmek, özür dilemek']
          },
          {
            title: 'Sofra ve İletişim Adabı',
            subtopics: ['Besmele ile başlamak, sağ elle yemek, israftan kaçınmak', 'Başkalarının sözünü kesmemek, sır saklamak']
          }
        ],
        kazanimlar: [
          'DKAB.5.3.1. Toplumsal hayatta nezaket ve görgü kurallarının önemini açıklar.',
          'DKAB.5.3.2. Selamlaşma ve sofra adabına uygun davranışlar sergiler.'
        ],
        video: {
          title: '5. Sınıf Din Kültürü - Adap ve Nezaket, Selamlaşma Kuralları',
          youtubeId: 'NHS2hAd1AQc',
          duration: '13:30',
          instructor: 'Ahmet Hoca',
          summary: 'Hz. Lokman’ın öğütleri ve günlük hayatta nezaket dili.'
        },
        quiz: {
          title: 'Adap ve Nezaket Testi',
          questions: [
            {
              id: 1,
              question: 'Hangisi iletişim ve konuşma adabına UYGUN bir davranıştır?',
              options: [
                'Başkası konuşurken sözünü kesmek',
                'İnsanlara lakap takarak hitap etmek',
                'Karşımızdaki kişiyi göz teması kurarak dinlemek',
                'Başkalarının gizli hallerini araştırmak'
              ],
              correctAnswer: 2,
              explanation: 'Karşıdaki kişiyi dikkatle ve saygıyla dinlemek en temel nezaket kuralıdır.',
              hint: 'Doğru ve saygılı olan davranışı seç.'
            },
            {
              id: 2,
              question: 'Yemeğe başlarken besmele çekmek, yiyecekleri israf etmemek ve yemekten sonra şükretmek hangi adabın kapsamındadır?',
              options: ['Yolculuk adabı', 'Sofra adabı', 'Alışveriş adabı', 'Komşuluk adabı'],
              correctAnswer: 1,
              explanation: 'Besmele, israftan kaçınma ve şükür, sofra ve yemek adabının temel ilkeleridir.',
              hint: 'Yemek yerken uyulan kurallar.'
            },
            {
              id: 3,
              question: 'Kur’an-ı Kerim’de oğluna "Yavrum! Namazı kıl, sabırlı ol, insanlara kibirlenip böbürlenme ve sesini alçalt" şeklinde öğütler veren peygamber veya bilge kişi kimdir?',
              options: ['Hz. Lokman', 'Hz. Süleyman', 'Hz. Yunus', 'Hz. Eyüp'],
              correctAnswer: 0,
              explanation: 'Lokman Suresi’nde Hz. Lokman’ın oğluna verdiği ahlak ve nezaket öğütleri yer alır.',
              hint: 'Adına sure bulunan bilge şahsiyet.'
            },
            {
              id: 4,
              question: '"Selamün Aleyküm" diyerek selam veren bir kişiye karşılık olarak ne anlamda cevap verilmiş olur?',
              options: [
                'Görüşmek üzere',
                'Allah’ın selamı, barış ve esenliği senin de üzerine olsun',
                'Afiyet olsun',
                'Hayırlı yolculuklar'
              ],
              correctAnswer: 1,
              explanation: '"Ve Aleyküm Selam" karşılığı, barış, huzur ve esenlik dileğinin iadesidir.',
              hint: 'Selam kelimesi barış ve esenlik demektir.'
            }
          ]
        },
        flashcards: [
          { term: 'Adap', definition: 'Toplumda insanların birbirleriyle olan ilişkilerinde uymaları gereken görgü ve terbiye kurallarıdır.' },
          { term: 'Selamlaşma', definition: 'Karşılaşıldığında iyi dilek ve barış temennisinde bulunmaktır.' },
          { term: 'Nezaket', definition: 'Başkalarına karşı saygılı, ince, kibar ve kırıcı olmayan bir tutum sergilemektir.' }
        ],
        aiStudyPrompts: [
          'Bir 5. sınıf öğrencisi için okulda ve evde uyulması gereken 5 nezaket kuralı maddesi yaz.'
        ]
      },
      {
        id: 'din-u4',
        unitNumber: 4,
        title: 'Hz. Muhammed ve Aile Hayatı',
        description: 'Peygamberimizin aile sevgisi, çocuklara ve torunlarına (Hz. Hasan ve Hz. Hüseyin) şefkati, aile içi istişare ve yardımlaşma.',
        semester: 2,
        topics: [
          {
            title: 'Hz. Muhammed’in Aile İçi Örnekliği',
            subtopics: ['Ev işlerinde ailesine yardım etmesi', 'Aile bireylerine değer vermesi ve fikirlerini sorması (İstişare)']
          },
          {
            title: 'Çocuklara ve Torunlarına Sevgisi',
            subtopics: ['Çocuklara selam vermesi, onlarla şakalaşması, öpüp koklaması']
          }
        ],
        kazanimlar: [
          'DKAB.5.4.1. Hz. Muhammed’in aile bireylerine yönelik sevgi ve saygılı tutumunu örnek alır.',
          'DKAB.5.4.2. Aile içi kararlarda istişare (danışma) kültürünün önemini kavrar.'
        ],
        video: {
          title: '5. Sınıf Din Kültürü - Hz. Muhammed’in Aile Hayatı ve Çocuk Sevgisi',
          youtubeId: 'AjbthikZyqU',
          duration: '15:10',
          instructor: 'Ahmet Hoca',
          summary: 'İstişare kavramı ve peygamberimizin torunları Hasan ve Hüseyin ile oyunları.'
        },
        quiz: {
          title: 'Hz. Muhammed ve Ailesi Testi',
          questions: [
            {
              id: 1,
              question: 'Bir konuda karar vermeden önce o konuyu bilenlerle konuşup fikir alışverişinde bulunmaya ne ad verilir?',
              options: ['İstişare', 'İhsan', 'İnfak', 'Tevhit'],
              correctAnswer: 0,
              explanation: 'Danışma ve fikir alışverişi yapmaya "istişare" denir.',
              hint: 'Fikir alışverişinde bulunmak, danışmak.'
            },
            {
              id: 2,
              question: 'Peygamber Efendimiz Hz. Muhammed’in (s.a.v.) "Sizin en hayırlınız ailesine karşı en hayırlı olanınızdır" sözü neyi vurgulamaktadır?',
              options: [
                'Aile bireylerine sevgi, saygı ve sorumlulukla yaklaşmanın önemini',
                'Sadece büyüklerin karar vermesi gerektiğini',
                'Ev işlerinin tamamen başkasına bırakılmasını',
                'Çocuklarla hiç konuşulmamasını'
              ],
              correctAnswer: 0,
              explanation: 'Peygamberimiz aile içi ilişkilerde merhamet, saygı ve yardımlaşmanın en temel değer olduğunu öğretmiştir.',
              hint: 'Aileye karşı iyi davranışın ölçüsü.'
            },
            {
              id: 3,
              question: 'Hz. Muhammed’in (s.a.v.) "Dünyadaki iki reyhanım (güzel kokulu çiçeğim)" diyerek sevgi gösterdiği torunları kimlerdir?',
              options: [
                'Hz. Ali ve Hz. Zeyd',
                'Hz. Hasan ve Hz. Hüseyin',
                'Hz. Osman ve Hz. Ömer',
                'Hz. Bilal ve Hz. Enes'
              ],
              correctAnswer: 1,
              explanation: 'Kızı Hz. Fatıma’nın çocukları olan Hz. Hasan ve Hz. Hüseyin, Peygamberimizin çok sevdiği torunlarıdır.',
              hint: 'Kızı Hz. Fatıma’nın iki oğlu.'
            },
            {
              id: 4,
              question: 'Aşağıdakilerden hangisi Peygamberimizin aile hayatındaki örnek davranışlarından biri DEĞİLDİR?',
              options: [
                'Ev işlerinde ailesine bizzat yardım etmesi',
                'Aile içinde önemli kararları istişare ile alması',
                'Çocuklara selam verip onlarla ilgilenmesi',
                'Aile fertlerinin görüşlerini tamamen göz ardı etmesi'
              ],
              correctAnswer: 3,
              explanation: 'Peygamberimiz aile fertlerinin fikirlerine daima değer verir ve onlarla istişare ederdi.',
              hint: 'Olumsuz ifadeyi bul.'
            }
          ]
        },
        flashcards: [
          { term: 'İstişare', definition: 'Bir konu hakkında doğru karara varmak için başkalarının görüş ve düşüncelerine başvurmaktır.' },
          { term: 'Ehlibeyt', definition: 'Peygamber Efendimiz Hz. Muhammed’in ev halkı ve ailesidir.' },
          { term: 'Sıla-i Rahim', definition: 'Akrabaları ziyaret etmek, hal hatır sormak ve aile bağlarını canlı tutmaktır.' }
        ],
        aiStudyPrompts: [
          'Peygamberimizin çocuklara gösterdiği şefkati anlatan bilinen bir hatırasını anlat.'
        ]
      },
      {
        id: 'din-u5',
        unitNumber: 5,
        title: 'Çevremizde Dinin İzleri: Mimari, Musiki ve Edebiyat',
        description: 'Mimarimizde caminin bölümleri (minare, kubbe, mihrap, minber, vaaz kürsüsü, şadırvan), dinî musiki (ezan, salâ, ilahi) ve edebiyattaki izler.',
        semester: 2,
        topics: [
          {
            title: 'Camimizin Bölümleri',
            subtopics: ['Dış bölümler: Minare, Kubbe, Şadırvan', 'İç bölümler: Mihrap (imamın namaz kıldırdığı yer), Minber (cuma hutbesi okunan merdivenli yer), Kürsü']
          },
          {
            title: 'Musiki ve Edebiyatımızda Dini Motifler',
            subtopics: ['Ezan makamları ve salâ', 'Yunus Emre ve Mevlana’nın sevgi dolu şiirleri']
          }
        ],
        kazanimlar: [
          'DKAB.5.5.1. Kültürümüzdeki mimari yapılarda dinin izlerini tanır ve caminin bölümlerini açıklar.',
          'DKAB.5.5.2. Musikimiz ve edebiyatımızdaki dinî unsurları ayırt eder.'
        ],
        video: {
          title: '5. Sınıf Din Kültürü - Caminin Bölümleri (Mihrap, Minber, Kubbe, Şadırvan)',
          youtubeId: 'p3z_ZrSHh-c',
          duration: '14:40',
          instructor: 'Ahmet Hoca',
          summary: 'Caminin iç ve dış mimari bölümleri ve görevleri.'
        },
        quiz: {
          title: 'Çevremizde Dinin İzleri Testi',
          questions: [
            {
              id: 1,
              question: 'Camilerde cuma ve bayram günleri imamın hutbe okumak için çıktığı yüksek merdivenli yere ne ad verilir?',
              options: ['Mihrap', 'Minber', 'Vaaz Kürsüsü', 'Şadırvan'],
              correctAnswer: 1,
              explanation: 'Merdivenli yüksek yere "Minber" denir. İmamın namaz kıldırdığı oyuk yer ise "Mihrap"tır.',
              hint: 'Merdivenle çıkılan hutbe yeri.'
            },
            {
              id: 2,
              question: 'Cami avlusunda yer alan ve namaz öncesi abdest almak için kullanılan çok musluklu su yapısına ne ad verilir?',
              options: ['Minare', 'Kubbe', 'Şadırvan', 'Mihrap'],
              correctAnswer: 2,
              explanation: 'Cami avlusunda abdest alma alanı olarak kullanılan üstü kapalı çeşme yapısına şadırvan denir.',
              hint: 'Avludaki abdest alma yeri.'
            },
            {
              id: 3,
              question: 'Caminin kıble duvarında bulunan ve imamın cemaate namaz kıldırırken önünde durduğu yarım daire şeklindeki girintili bölüme ne denir?',
              options: ['Mihrap', 'Kürsü', 'Minare', 'Kubbe'],
              correctAnswer: 0,
              explanation: 'Mihrap, caminin kıble yönünü gösteren ve imamın namaz kıldırdığı niş/oyuk bölümdür.',
              hint: 'Kıble duvarındaki oyuk kısım.'
            },
            {
              id: 4,
              question: 'Aşağıdakilerden hangisi Türk-İslam musikisi ve edebiyatımızda dinî motiflerin yer aldığı eser veya uygulamalardan biri değildir?',
              options: [
                'Yunus Emre’nin ilahi ve şiirleri',
                'Namaz vakitlerinde okunan ezan',
                'Mevlana’nın sevgi ve hoşgörü öğütleri',
                'Trafik kuralları yönetmeliği'
              ],
              correctAnswer: 3,
              explanation: 'Ezan, salâ, ilahi ve mutasavvıf şairlerin eserleri kültürümüzdeki dinî musiki ve edebiyatın önemli unsurlarıdır.',
              hint: 'Kültürel sanat ve edebiyatla ilgisi olmayanı seç.'
            }
          ]
        },
        flashcards: [
          { term: 'Mihrap', definition: 'Caminin kıble yönündeki duvarında bulunan ve imamın namaz kıldırırken durduğu girintili kısımdır.' },
          { term: 'Minber', definition: 'Cuma ve bayram namazlarında hatibin hutbe okumak için çıktığı basamaklı yapıdır.' },
          { term: 'Şadırvan', definition: 'Cami avlusunda abdest almak için yapılan kubbeli ve musluklu su tesisidir.' }
        ],
        aiStudyPrompts: [
          'Mihrap ile minber arasındaki farkı 5. sınıf öğrencisine görsel hafıza ipucuyla açıkla.'
        ]
      }
    ],
    termExams: [
      {
        id: 'din-exam-1',
        title: '5. Sınıf Din Kültürü 1. Dönem 1. Yazılı Sınavı',
        term: '1. Dönem 1. Yazılı',
        scenario: 'MEB 1. Senaryo (Allah İnancı ve İhlas Suresi)',
        durationMinutes: 40,
        totalPoints: 100,
        questions: [
          {
            id: 1,
            question: 'Evrendeki düzen ve uyuma çevremizden 2 somut örnek veriniz.',
            type: 'acik_uclu',
            correctAnswer: '1. Gece ile gündüzün kusursuz bir sırayla ardı ardına gelmesi. 2. Soluduğumuz havadaki oksijen ve karbondioksit dengesinin bitkiler ve hayvanlar arasında korunması.',
            solution: 'Evrendeki hassas dengeler bir düzenin ve yaratıcının varlığının göstergesidir.',
            points: 15,
            kazanimKodu: 'DKAB.5.1.1'
          },
          {
            id: 2,
            question: 'Allah’ın güzel isimlerinden "Semi", "Basir" ve "Alim" isimlerinin anlamlarını kısaca yazınız.',
            type: 'acik_uclu',
            correctAnswer: 'Semi: Her şeyi işiten. Basir: Her şeyi gören. Alim: Her şeyi bilen.',
            solution: 'Allah’ın sıfatları her şeyden haberdar olduğunu gösterir.',
            points: 15,
            kazanimKodu: 'DKAB.5.1.2'
          },
          {
            id: 3,
            question: 'Tevhit inancı ne demektir? İhlas Suresi ile ilişkisini bir cümleyle açıklayınız.',
            type: 'acik_uclu',
            correctAnswer: 'Tevhit, Allah’ın bir ve tek olduğuna, eşi ve benzeri bulunmadığına inanmaktır. İhlas Suresi tevhit inancını en özlü biçimde anlatır.',
            solution: 'İhlas Suresi İslam’ın tevhit ilkesini özetleyen temel suredir.',
            points: 15,
            kazanimKodu: 'DKAB.5.1.3'
          },
          {
            id: 4,
            question: 'Allah’ın "Rahman" ve "Rahim" isimlerinin günlük hayatımızdaki yansımalarına bir örnek veriniz.',
            type: 'acik_uclu',
            correctAnswer: 'Rahman dünyada tüm canlılara merhamet edip rızık vermesidir; su, hava ve güneş ışığı buna örnektir.',
            solution: 'Allah’ın yarattığı nimetler merhametinin birer göstergesidir.',
            points: 15,
            kazanimKodu: 'DKAB.5.1.2'
          },
          {
            id: 5,
            question: '"Kadir" ismi Allah’ın hangi özelliğini ifade eder? Kısaca yazınız.',
            type: 'acik_uclu',
            correctAnswer: 'Allah’ın her şeye gücünün yettiğini, sonsuz kudret sahibi olduğunu ifade eder.',
            solution: 'Evrendeki dev gezegenlerin ve canlıların yaratılışı Allah’ın Kadir isminin yansımasıdır.',
            points: 10,
            kazanimKodu: 'DKAB.5.1.2'
          },
          {
            id: 6,
            question: 'İhlas Suresi’nin ilk ayeti olan "Kul huvallahu ehad" ifadesinin Türkçe anlamı nedir?',
            type: 'coktan_secmeli',
            options: [
              'De ki: O Allah birdir',
              'Alemlerin Rabbine hamdolsun',
              'Yalnız sana ibadet ederiz',
              'Bizi doğru yola ilet'
            ],
            correctAnswer: 0,
            solution: '"Kul huvallahu ehad" ayeti "De ki: O, Allah’tır, bir tektir" anlamına gelir.',
            points: 10,
            kazanimKodu: 'DKAB.5.1.3'
          },
          {
            id: 7,
            question: 'Aşağıdakilerden hangisi Allah’ın "gizli ve açık her şeyi görmesi" anlamına gelen güzel ismidir?',
            type: 'coktan_secmeli',
            options: ['Semi', 'Basir', 'Alim', 'Rahim'],
            correctAnswer: 1,
            solution: 'Basir: Her şeyi eksiksiz gören demektir.',
            points: 10,
            kazanimKodu: 'DKAB.5.1.2'
          },
          {
            id: 8,
            question: '"Eğer yerde ve gökte Allah’tan başka tanrılar olsaydı kesinlikle ikisinin de düzeni bozulurdu." ayeti hangi kavramla doğrudan ilgilidir?',
            type: 'coktan_secmeli',
            options: ['Mahya', 'Tevhit', 'Teravih', 'Sahur'],
            correctAnswer: 1,
            solution: 'Evrendeki düzenin korunması, yaratıcının bir ve tek olması (Tevhit) ile doğrudan bağlantılıdır.',
            points: 10,
            kazanimKodu: 'DKAB.5.1.1'
          }
        ]
      },
      {
        id: 'din-exam-2',
        title: '5. Sınıf Din Kültürü 1. Dönem 2. Yazılı Sınavı',
        term: '1. Dönem 2. Yazılı',
        scenario: 'MEB 2. Senaryo (Allah İnancı, Ramazan ve Oruç)',
        durationMinutes: 40,
        totalPoints: 100,
        questions: [
          {
            id: 1,
            question: 'Ramazan ayında oruç tutarken karşılaştığımız "Sahur", "İmsak" ve "İftar" kavramlarını tanımlayınız.',
            type: 'acik_uclu',
            correctAnswer: 'Sahur: Gece oruca hazırlanmak için yenilen yemek. İmsak: Orucun başladığı tan yeri vakti. İftar: Akşam ezanıyla orucun açıldığı vakit.',
            solution: 'Bu üç kavram oruç ibadetinin zaman sınırlarını belirler.',
            points: 15,
            kazanimKodu: 'DKAB.5.2.2'
          },
          {
            id: 2,
            question: 'Ramazan ayına özgü kültürel ve dini geleneklerimizden "Teravih", "Mukabele" ve "Mahya" kavramlarını açıklayınız.',
            type: 'acik_uclu',
            correctAnswer: 'Teravih: Ramazan geceleri kılınan namaz. Mukabele: Kur’an’ın karşılıklı okunup takip edilmesi. Mahya: Minareler arasına asılan ışıklı yazılar.',
            solution: 'Ramazan gelenekleri toplumsal birlikteliği ve yardımlaşmayı güçlendirir.',
            points: 15,
            kazanimKodu: 'DKAB.5.2.2'
          },
          {
            id: 3,
            question: 'Fitre (Fıtır Sadakası) nedir ve toplumsal dayanışmaya nasıl katkı sağlar?',
            type: 'acik_uclu',
            correctAnswer: 'Ramazan ayında bayrama kadar ihtiyaç sahiplerine verilen mali yardımdır. Yoksulların da bayram sevincine katılmasını sağlar.',
            solution: 'Fitre paylaşma ve kardeşlik bağlarını güçlendirir.',
            points: 15,
            kazanimKodu: 'DKAB.5.2.1'
          },
          {
            id: 4,
            question: 'Oruç ibadetinin insana kazandırdığı iki güzel davranışı (örneğin sabır, şükür) kısaca açıklayınız.',
            type: 'acik_uclu',
            correctAnswer: 'Sabretmeyi öğretir, sahip olduğumuz nimetlerin kıymetini bilerek şükretmemizi sağlar ve ihtiyaç sahiplerinin halini anlamamıza yardımcı olur.',
            solution: 'Oruç sadece aç kalmak değil, empati ve özdenetim eğitimidir.',
            points: 15,
            kazanimKodu: 'DKAB.5.2.1'
          },
          {
            id: 5,
            question: 'Ramazan ayında ihtiyaç sahiplerini gözetmek neden özellikle vurgulanır? Bir cümleyle yazınız.',
            type: 'acik_uclu',
            correctAnswer: 'Açlığın ne demek olduğunu yaşayarak anlayan insanın paylaşma, yardımlaşma ve empati duygusu geliştiği için ihtiyaç sahiplerine destek olmak teşvik edilir.',
            solution: 'Paylaşma ve merhamet Ramazan ayının temel ruhunu oluşturur.',
            points: 10,
            kazanimKodu: 'DKAB.5.2.1'
          },
          {
            id: 6,
            question: 'Ramazan ayında camilerde veya evlerde bir kişinin Kur’an-ı Kerim okuyup diğerlerinin takip etmesi geleneğine ne denir?',
            type: 'coktan_secmeli',
            options: ['Mahya', 'Mukabele', 'İmsakiye', 'Fitre'],
            correctAnswer: 1,
            solution: 'Karşılıklı okuma ve takip etme anlamına gelen geleneğe mukabele denir.',
            points: 10,
            kazanimKodu: 'DKAB.5.2.2'
          },
          {
            id: 7,
            question: 'Çift minareli camilerde iki minare arasına asılan ve güzel mesajlar içeren ışıklı yazı geleneği hangisidir?',
            type: 'coktan_secmeli',
            options: ['Mahya', 'Mihrap', 'Minber', 'Şadırvan'],
            correctAnswer: 0,
            solution: 'Ramazan gecelerini süsleyen ışıklı yazılara mahya denir.',
            points: 10,
            kazanimKodu: 'DKAB.5.2.2'
          },
          {
            id: 8,
            question: 'Aşağıdaki kavramlardan hangisi oruç tutmaya başlama vaktini ifade eder?',
            type: 'coktan_secmeli',
            options: ['İftar', 'Teravih', 'İmsak', 'Bayram'],
            correctAnswer: 2,
            solution: 'İmsak, tan yerinin ağarmasıyla yeme-içmenin sona erip orucun başladığı vakittir.',
            points: 10,
            kazanimKodu: 'DKAB.5.2.2'
          }
        ]
      }
    ]
  },

  // 7. BİLİŞİM TEKNOLOJİLERİ VE YAZILIM
  {
    id: 'bilisim-teknolojileri',
    name: 'Bilişim Teknolojileri ve Yazılım',
    slug: 'bilisim-5',
    icon: '💻',
    themeColor: {
      primary: 'from-cyan-600 to-blue-600',
      bg: 'bg-cyan-50/50 dark:bg-cyan-950/20',
      border: 'border-cyan-200 dark:border-cyan-800',
      badge: 'bg-cyan-600 text-white',
      accent: 'text-cyan-600 dark:text-cyan-400',
    },
    description: 'Bilişim Teknolojileri ve Dijital Vatandaşlık; Güvenli İnternet; Algoritma ve Problem Çözme; Blok Tabanlı Kodlama (Scratch).',
    mebWeeklyHours: 2,
    totalUnitsCount: 5,
    units: [
      {
        id: 'bilisim-u1',
        unitNumber: 1,
        title: 'Dijital Vatandaşlık ve Güvenli İnternet',
        description: 'Donanım ve yazılım, işletim sistemleri, güçlü parola oluşturma, dijital ayak izi, telif hakları ve siber zorbalık.',
        semester: 1,
        topics: [
          {
            title: 'Donanım ve Yazılım',
            subtopics: ['Giriş birimleri (klavye, fare, mikrofon) & Çıkış birimleri (ekran, yazıcı, hoparlör)', 'Dahili ve harici donanımlar']
          },
          {
            title: 'Güvenli İnternet & Dijital Ayak İzi',
            subtopics: ['Güçlü şifre kuralları (en az 8 karakter, büyük-küçük harf, sembol)', 'Siber zorbalığa karşı korunma yolları']
          }
        ],
        kazanimlar: [
          'BT.5.1.1. Donanım ve yazılım kavramlarını ayırt eder ve işlevlerini açıklar.',
          'BT.5.1.2. Dijital kimlik ve güçlü parola oluşturma kriterlerini uygular.',
          'BT.5.1.3. Siber zorbalık karşısında doğru tutum sergiler ve kişisel verilerini korur.'
        ],
        video: {
          title: '5. Sınıf Bilişim - Donanım, Yazılım ve Güvenli İnternet',
          youtubeId: 'QrnauE5qVX0',
          duration: '14:10',
          instructor: 'Zeynep Hoca',
          summary: 'Giriş-çıkış birimleri oyunu ve güvenli şifre oluşturma püf noktaları.'
        },
        quiz: {
          title: 'Bilişim ve Güvenlik Testi',
          questions: [
            {
              id: 1,
              question: 'Hangisi bilgisayara veri girmemizi sağlayan bir "Giriş Birimi"dir?',
              options: ['Hoparlör', 'Monitör (Ekran)', 'Klavye', 'Yazıcı'],
              correctAnswer: 2,
              explanation: 'Klavye ve fare giriş birimidir; monitör, hoparlör ve yazıcı ise bilgisayardan dışarıya sonuç veren çıkış birimleridir.',
              hint: 'Bilgisayara yazı yazmamızı sağlayan donanımı düşün.'
            },
            {
              id: 2,
              question: 'Aşağıdaki şifrelerden hangisi dijital güvenlik kurallarına göre EN GÜÇLÜ paroladır?',
              options: ['12345678', 'ahmet2014', 'Mavi*Kedi#49!', 'parola123'],
              correctAnswer: 2,
              explanation: 'Güçlü parola en az 8 karakterli olmalı; büyük harf, küçük harf, rakam ve özel sembol içermeli, kişisel bilgi barındırmamalıdır.',
              hint: 'Büyük-küçük harf, rakam ve özel karakter içeren seçeneği bul.'
            },
            {
              id: 3,
              question: 'İnternette ziyaret ettiğimiz siteler, paylaşımlarımız ve yorumlarımızın oluşturduğu kayda ne ad verilir?',
              options: ['Dijital Ayak İzi', 'Anakart Belleği', 'Sistem Yazılımı', 'Ekran Kartı'],
              correctAnswer: 0,
              explanation: 'İnternet üzerinde bıraktığımız tüm etkinlik ve veriler dijital ayak izimizi oluşturur.',
              hint: 'Çevrimiçi ortamda bıraktığımız izler.'
            },
            {
              id: 4,
              question: 'Çevrimiçi ortamda tanımadığımız bir kişiden rahatsız edici veya tehdit edici mesajlar aldığımızda ilk yapmamız gereken nedir?',
              options: [
                'Kaba sözlerle karşılık vermek',
                'Kişisel bilgilerimizi gönderip barışmak',
                'Ekran görüntüsü alıp kişiyi engellemek ve ailemize/öğretmenimize haber vermek',
                'Mesajları hemen silip kimseye söylememek'
              ],
              correctAnswer: 2,
              explanation: 'Siber zorbalıkla karşılaşıldığında yanıt verilmemeli, kanıt saklanmalı ve güvendiğimiz büyüklere bildirilmelidir.',
              hint: 'Güvenli ve bilinçli davranışı seç.'
            }
          ]
        },
        flashcards: [
          { term: 'Donanım', definition: 'Bilgisayarın gözle görülebilen ve elle tutulabilen tüm fiziksel parçalarıdır (Kasa, fare, anakart).' },
          { term: 'Yazılım', definition: 'Donanımın çalışmasını sağlayan programlar ve komutlar dizisidir (Windows, oyunlar, Scratch).' },
          { term: 'Dijital Ayak İzi', definition: 'İnternet ortamında yaptığımız arama, paylaşım ve yorumların geride bıraktığı veri izleridir.' }
        ],
        aiStudyPrompts: [
          '5. sınıf öğrencisi için kırılması imkansız ama akılda kolay tutulan güçlü bir şifre taktiği ver.'
        ]
      },
      {
        id: 'bilisim-u2',
        unitNumber: 2,
        title: 'Algoritma ve Blok Tabanlı Kodlama (Scratch)',
        description: 'Algoritma basamakları, akış şeması, Scratch arayüzü, kuklalar, sahneler, döngüler ve koşul (eğer-ise) blokları ile ilk oyun tasarımı.',
        semester: 2,
        topics: [
          {
            title: 'Algoritma Mantığı',
            subtopics: ['Başla ve Bitir adımları', 'Günlük hayat algoritması (Çay demleme, okula hazırlanma)', 'Hata ayıklama (Debugging)']
          },
          {
            title: 'Scratch ile Kodlama',
            subtopics: ['Olaylar blokları (Tıklandığında)', 'Hareket ve Görünüm blokları', 'Kontrol blokları: Sürekli tekrarla, Eğer ... ise']
          }
        ],
        kazanimlar: [
          'BT.5.2.1. Bir problemin çözümü için adım adım algoritma oluşturur.',
          'BT.5.2.2. Blok tabanlı kodlama ortamında (Scratch) kukla ve sahne oluşturarak etkileşimli hikaye veya oyun geliştirir.'
        ],
        video: {
          title: '5. Sınıf Bilişim - Algoritma Nedir ve Scratch ile İlk Oyun',
          youtubeId: 'Vk4wmiJuMYw',
          duration: '16:40',
          instructor: 'Zeynep Hoca',
          summary: 'Kukla hareket ettirme, puan değişkeni oluşturma ve labirent oyunu.'
        },
        quiz: {
          title: 'Algoritma ve Kodlama Testi',
          questions: [
            {
              id: 1,
              question: 'Bir problemi çözmek veya bir hedefe ulaşmak için adım adım tasarlanan mantıksal işlem sırasına ne ad verilir?',
              options: ['Donanım', 'Algoritma', 'İşletim Sistemi', 'Piksel'],
              correctAnswer: 1,
              explanation: 'Algoritma, kodlamanın temelini oluşturan adım adım çözüm planıdır.',
              hint: 'Adım adım işlem sırası.'
            },
            {
              id: 2,
              question: 'Scratch programında bir oyunun yeşil bayrağa basıldığında başlamasını sağlamak için hangi kategori bloğu kullanılır?',
              options: ['Görünüm', 'Ses', 'Olaylar', 'Algılama'],
              correctAnswer: 2,
              explanation: '"Yeşil bayrağa tıklandığında" ve "Boşluk tuşuna basıldığında" gibi başlatıcı bloklar Olaylar kategorisindedir.',
              hint: 'Bir eylemi tetikleyen kategori.'
            },
            {
              id: 3,
              question: 'Scratch’te bir kuklanın aynı hareketi durmaksızın 10 kez yapmasını sağlayan blok hangisidir?',
              options: ['10 defa tekrarla', '10 adım git', '10 saniye bekle', 'Sesini 10 yap'],
              correctAnswer: 0,
              explanation: 'Kontrol kategorisindeki "10 defa tekrarla" döngü bloğu, içindeki komutları belirtilen sayı kadar tekrarlar.',
              hint: 'Döngü (tekrar) mantığını hatırla.'
            },
            {
              id: 4,
              question: 'Yazılan bir programdaki mantık veya yazım hatalarını bulup düzeltme sürecine ne ad verilir?',
              options: ['Biçimlendirme', 'Hata Ayıklama (Debugging)', 'Arşivleme', 'Şifreleme'],
              correctAnswer: 1,
              explanation: 'Kodlardaki hataları tespit edip düzeltme işlemine hata ayıklama (debugging) denir.',
              hint: 'İngilizce "bug" (böcek/hata) kelimesinden gelir.'
            }
          ]
        },
        flashcards: [
          { term: 'Algoritma', definition: 'Belirli bir problemi çözmek için başından sonuna kadar izlenen kurallar ve adımlar bütünüdür.' },
          { term: 'Döngü (Loop)', definition: 'Bir veya birden fazla komutun belirli bir sayıda ya da sürekli tekrarlanması işlemidir.' },
          { term: 'Koşul (Eğer-İse)', definition: 'Belirli bir şart sağlandığında ilgili komutların çalışmasını sağlayan kontrol yapısıdır.' }
        ],
        aiStudyPrompts: [
          'Sabah uyanıp okula gitmenin 6 adımlık net bir algoritmasını yaz.'
        ]
      },
      {
        id: 'bilisim-u3',
        unitNumber: 3,
        title: 'İletişim, Araştırma ve İş Birliği Araçları',
        description: 'Arama motorları ve arama operatörleri, e-posta oluşturma ve gönderme kuralları, bulut depolama, dijital ortamda ortak çalışma.',
        semester: 1,
        topics: [
          {
            title: 'İnternette Bilgi Arama Stratejileri',
            subtopics: ['Anahtar kelime kullanımı ve tırnak işareti ("...") ile kesin arama', 'Arama motorlarının çalışma mantığı']
          },
          {
            title: 'E-Posta & Bulut Depolama',
            subtopics: ['Kime (To), Bilgi (CC), Gizli Bilgi (BCC) ve Konu satırı', 'Google Drive, OneDrive ile dosya paylaşımı']
          }
        ],
        kazanimlar: [
          'BT.5.3.1. İnternet üzerinde arama yaparken uygun filtre ve anahtar kelimeleri kullanır.',
          'BT.5.3.2. E-posta hizmetlerini ve bulut depolama araçlarını kurallara uygun biçimde kullanır.'
        ],
        video: {
          title: '5. Sınıf Bilişim - Arama Motoru İpuçları ve E-Posta Gönderme',
          youtubeId: 'M-wOuv1STj4',
          duration: '13:40',
          instructor: 'Zeynep Hoca',
          summary: 'Tırnak işaretiyle nokta atışı Google araması ve e-postada netiket kuralları.'
        },
        quiz: {
          title: 'İnternet ve İletişim Testi',
          questions: [
            {
              id: 1,
              question: 'İnternette tam bir kelime öbeğini eksiksiz aratmak için arama kutusunda hangi işaret içine alınır?',
              options: ['Parantez ( )', 'Tırnak işareti " "', 'Köşeli parantez [ ]', 'Yıldız *'],
              correctAnswer: 1,
              explanation: 'Arama motorlarında kelime grubunun başına ve sonuna tırnak işareti konursa o ifade birebir aranır.',
              hint: 'Tırnak işareti kuralı.'
            },
            {
              id: 2,
              question: 'Resmî devlet kurumlarına ve üniversitelere ait güvenilir bilgi sitelerinin alan adı uzantıları sırasıyla hangileridir?',
              options: ['.com ve .net', '.gov ve .edu', '.org ve .tv', '.info ve .biz'],
              correctAnswer: 1,
              explanation: '.gov devlet kurumlarını (örneğin meb.gov.tr), .edu ise üniversite ve eğitim kurumlarını belirtir.',
              hint: 'Government ve Education kelimelerinin kısaltmaları.'
            },
            {
              id: 3,
              question: 'E-posta gönderirken alıcının mesajın içeriğini açmadan önce neden bahsettiğimizi anlaması için doldurulan bölüm hangisidir?',
              options: ['Konu (Subject)', 'Gizli Bilgi (BCC)', 'İmza', 'Taslak'],
              correctAnswer: 0,
              explanation: 'Konu (Subject) satırı e-postanın amacını birkaç kelimeyle özetler ve netiket gereği boş bırakılmamalıdır.',
              hint: 'E-posta başlık alanı.'
            },
            {
              id: 4,
              question: 'Google Drive veya OneDrive gibi bulut depolama hizmetlerini kullanmanın en büyük avantajı nedir?',
              options: [
                'Bilgisayarın ekran parlaklığını artırması',
                'Dosyalara internet olan farklı cihazlardan güvenle erişip paylaşabilmemiz',
                'İnternet bağlantısı olmadan yazıcıyı çalıştırması',
                'Klavye tuşlarını hızlandırması'
              ],
              correctAnswer: 1,
              explanation: 'Bulut depolama verilerin yedeklenmesini ve farklı cihazlardan kolayca paylaşılıp ortak düzenlenmesini sağlar.',
              hint: 'İnternet üzerindeki kişisel dosya alanının faydasını düşün.'
            }
          ]
        },
        flashcards: [
          { term: 'Bulut Depolama', definition: 'Dosyaların internet üzerindeki güvenli sunucularda saklanması ve her cihazdan erişilebilmesidir (Drive vb.).' },
          { term: 'Netiket', definition: 'İnternet ortamında uyulması gereken nezaket ve saygı kuralları bütünüdür.' },
          { term: 'Arama Operatörü', definition: 'Arama motorlarında sonuca daha hızlı ve kesin ulaşmak için kullanılan tırnak ("") veya eksi (-) gibi özel işaretlerdir.' }
        ],
        aiStudyPrompts: [
          'Bir 5. sınıf öğrencisinin öğretmenine göndereceği örnek bir kibar e-posta metni yaz.'
        ]
      },
      {
        id: 'bilisim-u4',
        unitNumber: 4,
        title: 'Problem Çözme ve Akış Şemaları',
        description: 'Problemi anlama, parçalara ayırma (ayrıştırma), örüntü tanıma, akış şeması sembolleri (elips, paralelkenar, dikdörtgen, eşkenar dörtgen).',
        semester: 2,
        topics: [
          {
            title: 'Hesaplamalı Düşünme Becerileri',
            subtopics: ['Problemi küçük parçalara bölme (Ayrıştırma)', 'Benzerlikleri fark etme (Örüntü tanıma)']
          },
          {
            title: 'Akış Şeması Sembolleri',
            subtopics: ['Elips: Başla / Dur', 'Dikdörtgen: İşlem ve hesaplama', 'Eşkenar dörtgen: Karar ve koşul verme (Evet/Hayır)']
          }
        ],
        kazanimlar: [
          'BT.5.4.1. Karmaşık bir problemi hesaplamalı düşünme basamaklarıyla çözüme kavuşturur.',
          'BT.5.4.2. Standart akış şeması sembolleriyle bir algoritmayı görselleştirir.'
        ],
        video: {
          title: '5. Sınıf Bilişim - Akış Şeması Sembolleri ve Karar Yapıları',
          youtubeId: 'a1h0HNZ-tq0',
          duration: '15:15',
          instructor: 'Zeynep Hoca',
          summary: 'Elips, dikdörtgen ve baklava dilimi sembolleriyle örnek hava durumu algoritması.'
        },
        quiz: {
          title: 'Akış Şemaları Testi',
          questions: [
            {
              id: 1,
              question: 'Akış şemasında bir "Karar veya Koşul" (Örn: Yağmur yağıyor mu?) belirtmek için hangi geometrik şekil kullanılır?',
              options: ['Dikdörtgen', 'Eşkenar dörtgen (Baklava dilimi)', 'Elips', 'Daire'],
              correctAnswer: 1,
              explanation: 'Eşkenar dörtgen (baklava dilimi) karar ve karşılaştırma durumlarında iki farklı çıkış (Evet/Hayır) için kullanılır.',
              hint: 'Evet/Hayır dallanması yapan şekil.'
            },
            {
              id: 2,
              question: 'Akış şemalarında algoritmanın "Başla" ve "Bitir" adımlarını göstermek için hangi şekil kullanılır?',
              options: ['Elips', 'Dikdörtgen', 'Üçgen', 'Eşkenar dörtgen'],
              correctAnswer: 0,
              explanation: 'Başlangıç ve bitiş adımları standart akış şemalarında elips (oval) şekliyle gösterilir.',
              hint: 'Köşeleri yuvarlatılmış oval şekil.'
            },
            {
              id: 3,
              question: 'Büyük ve karmaşık bir problemi çözmeyi kolaylaştırmak için daha küçük alt parçalara ayırma becerisine ne denir?',
              options: ['Ayrıştırma (Parçalara Ayırma)', 'Şifreleme', 'Kopyalama', 'Yansıtma'],
              correctAnswer: 0,
              explanation: 'Hesaplamalı düşünmede büyük problemi küçük yönetilebilir parçalara bölmeye ayrıştırma (decomposition) denir.',
              hint: 'Parçalara ayırma kelimesini hatırla.'
            },
            {
              id: 4,
              question: 'Akış şemasında "Sayıları topla" veya "Ortalama = Toplam / 2" gibi matematiksel işlem adımları hangi sembol içine yazılır?',
              options: ['Elips', 'Dikdörtgen', 'Eşkenar dörtgen', 'Ok'],
              correctAnswer: 1,
              explanation: 'Matematiksel hesaplama ve işlem adımları akış şemasında dikdörtgen sembolü ile gösterilir.',
              hint: 'İşlem kutusu olarak kullanılan dörtgen.'
            }
          ]
        },
        flashcards: [
          { term: 'Ayrıştırma (Decomposition)', definition: 'Büyük ve karmaşık bir problemi daha kolay çözülebilir küçük alt parçalara ayırma yöntemidir.' },
          { term: 'Akış Şeması', definition: 'Algoritmaların geometrik şekiller ve oklar kullanılarak görselleştirilmiş halidir.' },
          { term: 'Örüntü Tanıma', definition: 'Farklı problemler veya veriler arasındaki ortak benzerlikleri ve tekrar eden kalıpları fark etmektir.' }
        ],
        aiStudyPrompts: [
          'Yağmurlu bir günde şemsiye alıp almama kararını akış şeması mantığıyla adım adım anlat.'
        ]
      },
      {
        id: 'bilisim-u5',
        unitNumber: 5,
        title: 'Dijital Ürün Oluşturma (Kelime İşlemci ve Sunum)',
        description: 'Kelime işlemcide metin biçimlendirme, tablo ekleme, sunum programında slayt düzeni, geçiş efektleri ve animasyonlar.',
        semester: 2,
        topics: [
          {
            title: 'Kelime İşlemci Programları (Word / Docs)',
            subtopics: ['Yazı tipi, boyutu ve rengi ayarlama', 'Hizalama (sola, sağa, ortala, iki yana yasla)', 'Resim ve tablo ekleme']
          },
          {
            title: 'Etkili Sunum Hazırlama (PowerPoint / Slides)',
            subtopics: ['Slayt tasarımı ve renk uyumu (az metin, çok görsel ilkesi)', 'Slayt geçişleri ve nesne animasyonları']
          }
        ],
        kazanimlar: [
          'BT.5.5.1. Amacına uygun bir kelime işlemci belgesi oluşturur ve biçimlendirir.',
          'BT.5.5.2. Görsel tasarım ilkelerine uygun etkili bir dijital sunu tasarlar.'
        ],
        video: {
          title: '5. Sınıf Bilişim - Etkili Sunum Hazırlama ve Kelime İşlemci İpuçları',
          youtubeId: '2dyCS388wqE',
          duration: '14:50',
          instructor: 'Bilişim Ders Notları',
          summary: 'Bir sunumda yapılmaması gereken 3 büyük hata, slayt tasarımı ve görsel seçimi.'
        },
        quiz: {
          title: 'Dijital Ürün Testi',
          questions: [
            {
              id: 1,
              question: 'Başarılı ve etkili bir sunum hazırlarken hangisi TAVSİYE EDİLMEZ?',
              options: [
                'Slaytları uzun ve küçük yazılı paragraflarla doldurmak',
                'Konuyla alakalı yüksek kaliteli görseller seçmek',
                'Yazı ile arka plan arasında zıt (kontrast) renkler kullanmak',
                'Her slaytta tek bir ana fikre odaklanmak'
              ],
              correctAnswer: 0,
              explanation: 'Slaytlar kitap değildir; uzun paragraflar yerine anahtar kelimeler ve görseller kullanılmalıdır.',
              hint: 'İzleyicinin sıkılacağı durumu düşün.'
            },
            {
              id: 2,
              question: 'Kelime işlemci programında seçili bir metni kalın (bold) yapmak için kullanılan en yaygın klavye kısayolu veya simge harfi nedir?',
              options: ['K veya B (Bold)', 'U (Altı çizili)', 'Z (Geri al)', 'P (Yazdır)'],
              correctAnswer: 0,
              explanation: 'Türkçe arayüzlerde "K" (Kalın), İngilizce arayüzlerde "B" (Bold) simgesi yazıyı kalınlaştırır.',
              hint: 'Kalın kelimesinin baş harfi.'
            },
            {
              id: 3,
              question: 'Sunum programında bir slayttan diğer slayta geçerken uygulanan görsel etkiye ne ad verilir?',
              options: ['Slayt Geçişi', 'Satır Aralığı', 'Kenar Boşluğu', 'Üstbilgi'],
              correctAnswer: 0,
              explanation: 'Slaytlar arasındaki geçiş efektine "Slayt Geçişi", slayt içindeki tekil nesnelerin hareketine "Animasyon" denir.',
              hint: 'Slaytlar arası geçiş.'
            },
            {
              id: 4,
              question: 'Bir kelime işlemci belgesinde başlığı sayfanın tam ortasına almak için hangi hizalama düğmesi kullanılır?',
              options: ['Sola Hizala', 'Ortala', 'Sağa Hizala', 'Madde İşareti'],
              correctAnswer: 1,
              explanation: 'Başlıkları sayfanın ortasına konumlandırmak için "Ortala" hizalama seçeneği kullanılır.',
              hint: 'Sayfa merkezine yerleştirme.'
            }
          ]
        },
        flashcards: [
          { term: 'Kontrast', definition: 'Arka plan ile metin rengi arasındaki belirgin zıtlıktır (Koyu zemin üzerine beyaz yazı gibi).' },
          { term: 'Animasyon', definition: 'Sunum içerisindeki metin veya resimlere hareketlilik kazandırma efektidir.' },
          { term: 'Kelime İşlemci', definition: 'Metin yazma, biçimlendirme, tablo ve görsel ekleme işlemleri için kullanılan ofis programıdır.' }
        ],
        aiStudyPrompts: [
          '5. sınıf fen projesi için 4 slaytlık örnek bir sunum taslağı ve slayt başlıkları öner.'
        ]
      }
    ],
    termExams: [
      {
        id: 'bilisim-exam-1',
        title: '5. Sınıf Bilişim Teknolojileri 1. Dönem 1. Yazılı Sınavı',
        term: '1. Dönem 1. Yazılı',
        scenario: 'MEB 1. Senaryo (Donanım, Yazılım ve Güvenli İnternet)',
        durationMinutes: 40,
        totalPoints: 100,
        questions: [
          {
            id: 1,
            question: 'Bilgisayar donanımlarından 2 giriş birimi ve 2 çıkış birimi yazarak görevlerini kısaca belirtiniz.',
            type: 'acik_uclu',
            correctAnswer: 'Giriş: Klavye (metin girmek), Fare (işaretlemek). Çıkış: Monitör (görüntü göstermek), Hoparlör (ses aktarmak).',
            solution: 'Giriş birimleri bilgisayara veri aktarır; çıkış birimleri sonucu kullanıcıya sunar.',
            points: 15,
            kazanimKodu: 'BT.5.1.1'
          },
          {
            id: 2,
            question: 'Donanım ile yazılım arasındaki farkı bir cümleyle açıklayıp birer örnek veriniz.',
            type: 'acik_uclu',
            correctAnswer: 'Donanım bilgisayarın elle tutulabilen fiziksel parçalarıdır (örneğin ekran, anakart); yazılım ise donanımın çalışmasını sağlayan programlardır (örneğin işletim sistemi, Scratch).',
            solution: 'Donanım fiziksel, yazılım mantıksal/programsal yapıdır.',
            points: 15,
            kazanimKodu: 'BT.5.1.1'
          },
          {
            id: 3,
            question: 'Güçlü bir parola oluştururken uyulması gereken en az 3 kuralı yazınız.',
            type: 'acik_uclu',
            correctAnswer: '1. En az 8 karakter uzunluğunda olmalıdır. 2. Büyük harf, küçük harf, rakam ve özel sembol (!, ?, #) içermelidir. 3. Doğum tarihi veya ad-soyad gibi kişisel bilgilerden oluşmamalıdır.',
            solution: 'Karmaşık ve kişisel veri içermeyen şifreler hesap güvenliğini korur.',
            points: 15,
            kazanimKodu: 'BT.5.1.2'
          },
          {
            id: 4,
            question: 'Dijital ayak izi nedir ve internette siber zorbalıkla karşılaştığımızda ne yapmalıyız?',
            type: 'acik_uclu',
            correctAnswer: 'Dijital ayak izi internette paylaştığımız veya arattığımız her şeyin bıraktığı dijital izlerdir. Siber zorbalıkta yanıt vermemeli, kanıtı kaydedip ailemize veya öğretmenimize bildirmeliyiz.',
            solution: 'Güvenli dijital vatandaşlık için kişisel veriler gizli tutulmalıdır.',
            points: 15,
            kazanimKodu: 'BT.5.1.3'
          },
          {
            id: 5,
            question: 'Telif hakkı nedir? İnternetten ödev için aldığımız bir görselde telif hakkına nasıl saygı gösterebiliriz?',
            type: 'acik_uclu',
            correctAnswer: 'Telif hakkı bir eseri üreten kişinin emeği üzerindeki yasal hakkıdır. Görseli kullanırken kaynağını belirtmeli veya ücretsiz kullanım izinli görselleri seçmeliyiz.',
            solution: 'Dijital etik gereği başkalarının emeğine saygı duyulur ve kaynak gösterilir.',
            points: 10,
            kazanimKodu: 'BT.5.1.2'
          },
          {
            id: 6,
            question: 'Aşağıdakilerden hangisi bilgisayardaki görüntüyü kâğıda aktaran bir "Çıkış Birimi"dir?',
            type: 'coktan_secmeli',
            options: ['Mikrofon', 'Yazıcı', 'Tarayıcı', 'Klavye'],
            correctAnswer: 1,
            solution: 'Yazıcı bilgisayardan dışarıya çıktı ürettiği için çıkış birimidir; mikrofon, tarayıcı ve klavye giriş birimidir.',
            points: 10,
            kazanimKodu: 'BT.5.1.1'
          },
          {
            id: 7,
            question: 'Aşağıdakilerden hangisi bir "Yazılım" örneği DEĞİLDİR?',
            type: 'coktan_secmeli',
            options: ['Scratch', 'İşletim Sistemi', 'Kelime İşlemci', 'Anakart'],
            correctAnswer: 3,
            solution: 'Anakart kasanın içindeki fiziksel bir donanım parçasıdır; diğerleri yazılımdır.',
            points: 10,
            kazanimKodu: 'BT.5.1.1'
          },
          {
            id: 8,
            question: 'Kişisel verilerimizi korumak için aşağıdakilerden hangisini kesinlikle YAPMAMALIYIZ?',
            type: 'coktan_secmeli',
            options: [
              'Hesaplarımızda farklı ve güçlü şifreler kullanmak',
              'T.C. kimlik numaramızı ve ev adresimizi herkese açık profillerde paylaşmak',
              'Ortak bilgisayarlardan kalkarken oturumu kapatmak',
              'Güvenmediğimiz bağlantılara tıklamamak'
            ],
            correctAnswer: 1,
            solution: 'T.C. kimlik numarası ve adres gibi hassas kişisel veriler internette kesinlikle herkese açık paylaşılmamalıdır.',
            points: 10,
            kazanimKodu: 'BT.5.1.3'
          }
        ]
      },
      {
        id: 'bilisim-exam-2',
        title: '5. Sınıf Bilişim Teknolojileri 1. Dönem 2. Yazılı Sınavı',
        term: '1. Dönem 2. Yazılı',
        scenario: 'MEB 2. Senaryo (Arama Stratejileri, E-Posta & Bulut)',
        durationMinutes: 40,
        totalPoints: 100,
        questions: [
          {
            id: 1,
            question: 'Arama motorunda tam bir ifadeyi kelimesi kelimesine aratmak için hangi işaret kullanılır? Bir örnekle gösteriniz.',
            type: 'acik_uclu',
            correctAnswer: 'Tırnak işareti (" ") kullanılır. Örnek: "Türkiye Yüzyılı Maarif Modeli".',
            solution: 'Tırnak işareti arama motorunun sadece o tam söz öbeğini içeren sayfaları listelemesini sağlar.',
            points: 15,
            kazanimKodu: 'BT.5.3.1'
          },
          {
            id: 2,
            question: 'Resmî ve güvenilir bilgi ararken ".gov" ve ".edu" site uzantıları bize neyi ifade eder?',
            type: 'acik_uclu',
            correctAnswer: '".gov" devlet/resmî kurum sitelerini (MEB vb.), ".edu" ise üniversite ve eğitim kurumlarını ifade eder.',
            solution: 'Doğru ve teyitli bilgiye ulaşmak için uzantılara dikkat edilmelidir.',
            points: 15,
            kazanimKodu: 'BT.5.3.1'
          },
          {
            id: 3,
            question: 'E-posta gönderirken "Kime (To)", "Konu (Subject)" ve "Ek (Attachment)" bölümlerinin görevlerini yazınız.',
            type: 'acik_uclu',
            correctAnswer: 'Kime: Alıcının e-posta adresi yazılır. Konu: Mesajın kısa özeti yazılır. Ek: E-postaya PDF, resim veya belge dosyası eklenir.',
            solution: 'Doğru ve nazik (netiket kurallarına uygun) e-posta yazımının temel alanlarıdır.',
            points: 15,
            kazanimKodu: 'BT.5.3.2'
          },
          {
            id: 4,
            question: 'Bulut depolama nedir? Öğrencilere sağladığı iki faydayı yazınız.',
            type: 'acik_uclu',
            correctAnswer: 'Dosyaların internet üzerindeki güvenli sunucularda saklanmasıdır. 1. İstediğimiz cihazdan dosyaya erişebiliriz. 2. Bilgisayar bozulsa bile dosyalar kaybolmaz ve kolayca paylaşılır.',
            solution: 'Bulut depolama çalışma dosyalarının yedeklenmesini ve ortak çalışmayı kolaylaştırır.',
            points: 15,
            kazanimKodu: 'BT.5.3.2'
          },
          {
            id: 5,
            question: 'İnternet ortamında iletişim kurarken uymamız gereken "Netiket" (İnternet Görgü Kuralları) ilkelerinden 2 tanesini yazınız.',
            type: 'acik_uclu',
            correctAnswer: '1. Tamamı büyük harflerle (bağırır gibi) mesaj yazmamak. 2. Mesajlara kibar bir selamla başlayıp saygılı bir dil kullanmak.',
            solution: 'Netiket kuralları çevrimiçi iletişimin sağlıklı ve saygılı yürümesini sağlar.',
            points: 10,
            kazanimKodu: 'BT.5.3.2'
          },
          {
            id: 6,
            question: 'İnternette arama yaparken bir kelimenin sonuçlarda hiç çıkmamasını istiyorsak o kelimenin önüne hangi işareti koymalıyız?',
            type: 'coktan_secmeli',
            options: ['Eksi (-)', 'Artı (+)', 'Soru işareti (?)', 'Nokta (.)'],
            correctAnswer: 0,
            solution: 'Arama çubuğunda çıkarılmak istenen kelimenin hemen önüne bitişik olarak eksi (-) işareti konur.',
            points: 10,
            kazanimKodu: 'BT.5.3.1'
          },
          {
            id: 7,
            question: 'Bir öğretmene ödev göndermek için yazılan e-postada dosya eklemek istediğimizde genellikle hangi simgeye tıklarız?',
            type: 'coktan_secmeli',
            options: ['Çöp kutusu', 'Ataç (Kağıt kıskacı)', 'Büyüteç', 'Hoparlör'],
            correctAnswer: 1,
            solution: 'E-posta servislerinde dosya ekleme (Attachment) düğmesi ataç simgesiyle gösterilir.',
            points: 10,
            kazanimKodu: 'BT.5.3.2'
          },
          {
            id: 8,
            question: 'İnternette okuduğumuz bir bilginin doğruluğundan emin olmak için hangisini yapmalıyız?',
            type: 'coktan_secmeli',
            options: [
              'İlk karşımıza çıkan sitedeki yazıyı hemen doğru kabul etmek',
              'Bilgiyi farklı ve güvenilir (.gov, .edu) kaynaklardan doğrulamak',
              'Yalnızca sosyal medya yorumlarına bakmak',
              'Yazının tarihine ve yazarına hiç dikkat etmemek'
            ],
            correctAnswer: 1,
            solution: 'Bilgi okuryazarlığı gereği veriler birden fazla güvenilir kaynaktan teyit edilmelidir.',
            points: 10,
            kazanimKodu: 'BT.5.3.1'
          }
        ]
      }
    ]
  }
];
