import { MEB_5TH_GRADE_TERM2_PACKS } from './mebExamsTerm2Data';

export interface ExamQuestion {
  id: number;
  question: string;
  points: number;
  type: 'open_ended' | 'short_answer' | 'multiple_choice';
  options?: string[];
  correctAnswer: string;
  rubricCriteria: string[]; // MEB Puanlama Kriterleri
  sampleHighAnswer: string; // 100 Tam Puanlık Örnek Öğrenci Cevabı
  commonMistakes: string;   // Sık Yapılan Hatalar & Puan Kırma Sebepleri
}

export interface OralExamQuestion {
  id: number;
  question: string;
  category: 'bilgi' | 'yorum' | 'muhakeme';
  expectedKeyPoints: string[];
  teacherFeedbackTip: string;
  difficulty: 'Kolay' | 'Orta' | 'Zor';
  voicePrompt: string;
}

export interface MebExamPack {
  id: string;
  gradeLevel: '5. Sınıf' | '8. Sınıf (LGS)' | '12. Sınıf (YKS)';
  subject: string;
  examTerm: '1. Dönem 1. Yazılı' | '1. Dönem 2. Yazılı' | '2. Dönem 1. Yazılı' | '2. Dönem 2. Yazılı';
  durationMinutes: number;
  totalPoints: number;
  mebScenario: string; // MEB Ortak Sınav Senaryo 1 / Senaryo 2
  learningOutcomes: string[]; // MEB Kazanımları
  writtenQuestions: ExamQuestion[];
  oralQuestions: OralExamQuestion[];
}

export const MEB_OFFICIAL_EXAM_PACKS: MebExamPack[] = [
  // =========================================================================
  // 1. 5. SINIF MATEMATİK — 1. DÖNEM 1. YAZILI & 2. YAZILI (MAARİF MODELİ)
  // =========================================================================
  {
    id: 'meb-5-mat-1',
    gradeLevel: '5. Sınıf',
    subject: 'Matematik',
    examTerm: '1. Dönem 1. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 1. Senaryo (1. Tema Geometrik Şekiller & 2. Tema Doğal Sayılar)',
    learningOutcomes: [
      'MAT.5.3.1. Temel geometrik kavramları (doğru, doğru parçası, ışın, diklik) yorumlar ve oluşturur.',
      'MAT.5.3.2. Açıları dar, dik, geniş ve doğru açı olarak sınıflandırır ve ölçer.',
      'MAT.5.3.3. Çokgenlerin, üçgenlerin ve çemberin temel özelliklerini açıklar.',
      'MAT.5.1.1. Çok basamaklı doğal sayıları bölük ve basamak değerleriyle çözümler.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: 'Sembollerle gösterilen [AB], [CD ve EF geometrik çizimlerinin adlarını yazıp aralarındaki uzanma farkını birer cümleyle açıklayınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: '[AB] doğru parçasıdır (iki ucu sınırlı), [CD ışındır (C ucu sabit, D ucu sonsuz), EF doğrudur (iki ucu sonsuz).',
        rubricCriteria: [
          'Her üç gösterimin doğru adlandırılması: 9 Puan (3+3+3)',
          'Sınırlı/sonsuz uç farkının doğru açıklanması: 6 Puan'
        ],
        sampleHighAnswer: '[AB] -> Doğru parçasıdır; her iki ucu kapalı ve ölçülebilir uzunluktadır.\n[CD -> Işındır; C noktasından başlar, D yönünde sonsuza kadar uzar.\nEF -> Doğrudur; her iki yönde de sınırsızca uzar.',
        commonMistakes: 'Köşeli parantezlerin yerini karıştırmak ve ışının başlangıç noktasını yanlış belirlemek.'
      },
      {
        id: 2,
        question: 'Ölçüleri 45°, 90°, 132° ve 180° olan dört açının türlerini (dar, dik, geniş, doğru açı) sırasıyla yazınız. 132°\'lik açıyı bir doğru açıya tamamlamak için kaç derecelik açı eklenmelidir?',
        points: 15,
        type: 'open_ended',
        correctAnswer: '45° dar açı, 90° dik açı, 132° geniş açı, 180° doğru açı. Tamamlamak için 180 - 132 = 48° eklenmelidir.',
        rubricCriteria: [
          'Dört açının türünün doğru sınıflandırılması: 8 Puan',
          'Doğru açıya tamamlama işlemi (180 - 132 = 48°): 7 Puan'
        ],
        sampleHighAnswer: '• 45° -> Dar açı (90°\'den küçük)\n• 90° -> Dik açı\n• 132° -> Geniş açı (90° ile 180° arası)\n• 180° -> Doğru açı\nDoğru açı 180° olduğu için 180° - 132° = 48° eklenmelidir.',
        commonMistakes: '180° açıyı tam açı (360°) ile karıştırmak.'
      },
      {
        id: 3,
        question: 'Bir okul kütüphanesi projesinde "Dört yüz sekiz milyon yetmiş iki bin beş yüz dokuz" TL bağış toplanmıştır. Bu sayıyı rakamlarla yazıp milyonlar, binler ve birler bölüğündeki sayıları ayrı ayrı gösteriniz.',
        points: 15,
        type: 'open_ended',
        correctAnswer: '408.072.509 | Milyonlar: 408 | Binler: 072 | Birler: 509',
        rubricCriteria: [
          'Sayının sıfırları atlamadan rakamla yazılması (408.072.509): 9 Puan',
          'Üç bölüğün doğru ayrılması: 6 Puan'
        ],
        sampleHighAnswer: 'Rakamla yazılışı: 408.072.509\nMilyonlar Bölüğü: 408\nBinler Bölüğü: 072\nBirler Bölüğü: 509',
        commonMistakes: 'Binler bölüğündeki "yetmiş iki bin" ifadesinde yüz binler basamağındaki sıfırı unutarak 408.72.509 yazmak.'
      },
      {
        id: 4,
        question: 'Yarıçapı 6 cm olan bir çemberin merkezinden geçen en uzun kirişinin (çapının) uzunluğu kaç cm\'dir? Bu çemberin dış bölgesinde alınan bir K noktasının merkeze uzaklığı hangi tam sayı değerlerinden büyük olmalıdır?',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Çap = 2 × 6 = 12 cm. Dış bölgedeki K noktasının merkeze uzaklığı 6 cm\'den büyük olmalıdır.',
        rubricCriteria: [
          'Çap uzunluğunun R = 2r ile bulunması (12 cm): 7 Puan',
          'Dış bölge koşulunun (uzaklık > 6 cm) doğru yazılması: 8 Puan'
        ],
        sampleHighAnswer: 'Çap, yarıçapın iki katıdır: 2 × 6 = 12 cm.\nÇemberin dış bölgesindeki her noktanın merkeze olan uzaklığı yarıçaptan büyüktür; yani K noktasının merkeze uzaklığı 6 cm\'den büyük olmalıdır (örneğin 7 cm, 8 cm...).',
        commonMistakes: 'Çap ile yarıçapı karıştırmak ya da 6 cm\'nin çemberin üzerinde kaldığını unutmak.'
      },
      {
        id: 5,
        question: '345.608.912 doğal sayısındaki 6 rakamının basamak değerini ve sayı değerini yazınız.',
        points: 10,
        type: 'short_answer',
        correctAnswer: 'Basamak değeri 600.000, sayı değeri 6.',
        rubricCriteria: [
          'Basamak değeri (600.000): 6 Puan',
          'Sayı değeri (6): 4 Puan'
        ],
        sampleHighAnswer: '6 rakamı yüz binler basamağında olduğu için basamak değeri 600.000, sayı değeri ise 6\'dır.',
        commonMistakes: 'Basamak adı yerine sadece sayının okunuşunu yazmak.'
      },
      {
        id: 6,
        question: 'Aşağıdaki açılardan hangisi bir geniş açıdır?',
        points: 10,
        type: 'multiple_choice',
        options: ['89°', '90°', '115°', '180°'],
        correctAnswer: '115°',
        rubricCriteria: ['Doğru seçenek (115°): 10 Puan'],
        sampleHighAnswer: '115° (90° ile 180° arasında olduğu için geniş açıdır).',
        commonMistakes: '180° açıyı (doğru açı) geniş açı sanmak.'
      },
      {
        id: 7,
        question: '5 köşesi ve 5 kenarı bulunan çokgen aşağıdakilerden hangisidir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Dörtgen', 'Beşgen', 'Altıgen', 'Sekizgen'],
        correctAnswer: 'Beşgen',
        rubricCriteria: ['Doğru seçenek (Beşgen): 10 Puan'],
        sampleHighAnswer: 'Beşgen',
        commonMistakes: 'Köşe sayısını kenar sayısından farklı düşünmek.'
      },
      {
        id: 8,
        question: '"Altı yüz iki milyon kırk beş bin sekiz" doğal sayısının rakamlarla yazılışı hangisidir?',
        points: 10,
        type: 'multiple_choice',
        options: ['602.450.008', '602.045.008', '620.045.008', '602.045.080'],
        correctAnswer: '602.045.008',
        rubricCriteria: ['Doğru seçenek (602.045.008): 10 Puan'],
        sampleHighAnswer: '602.045.008',
        commonMistakes: 'Bölüklerdeki eksik basamaklara sıfır koymayı unutmak.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Günlük hayattan dar, dik ve geniş açıya birer somut örnek verebilir misin?',
        category: 'yorum',
        expectedKeyPoints: [
          'Saat 03:00 veya kapı köşesi dik açıya (90°) örnektir.',
          'Açık bir makasın dar ağzı veya pizza dilimi dar açıya (<90°) örnektir.',
          'Saat 04:00 veya geriye yaslanmış koltuk açısı geniş açıya (>90°) örnektir.'
        ],
        teacherFeedbackTip: 'Harika görsel örnekler verdin! Çevremizdeki geometrik açıları çok iyi gözlemlemişsin.',
        difficulty: 'Kolay',
        voicePrompt: 'Günlük hayattan dar, dik ve geniş açıya birer somut örnek verebilir misin?'
      },
      {
        id: 2,
        question: 'Bir sayının basamak değeri ile sayı değeri arasındaki farkı bir örnekle açıklar mısın?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Sayı değeri rakamın kendi değeridir.',
          'Basamak değeri rakamın bulunduğu basamakla çarpılmasıyla elde edilir.'
        ],
        teacherFeedbackTip: 'Basamak kavramını mantığıyla birlikte çok net özetledin.',
        difficulty: 'Orta',
        voicePrompt: 'Bir sayının basamak değeri ile sayı değeri arasındaki farkı açıklar mısın?'
      },
      {
        id: 3,
        question: 'Birbirine paralel iki doğru ile dik kesişen iki doğru arasındaki temel fark nedir?',
        category: 'bilgi',
        expectedKeyPoints: [
          'Paralel doğrular ne kadar uzatılırsa uzatılsın asla kesişmez.',
          'Dik doğrular bir noktada 90 derecelik açıyla kesişir.'
        ],
        teacherFeedbackTip: 'Doğru ilişkilerini çok açık tanımladın!',
        difficulty: 'Kolay',
        voicePrompt: 'Paralel doğrular ile dik kesişen doğrular arasındaki fark nedir?'
      }
    ]
  },

  {
    id: 'meb-5-mat-2',
    gradeLevel: '5. Sınıf',
    subject: 'Matematik',
    examTerm: '1. Dönem 2. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 2. Senaryo (2. Tema Doğal Sayılar İşlemleri & 3. Tema Geometrik Nicelikler)',
    learningOutcomes: [
      'MAT.5.1.2. Doğal sayılarla dört işlem ve çok adımlı problemleri çözer.',
      'MAT.5.1.3. Üslü gösterim (karesi ve küpü) ile işlem önceliği sırasını uygular.',
      'MAT.5.3.4. Dikdörtgen ve karenin çevre uzunluğu ve alanını hesaplar.',
      'MAT.5.3.5. Verilen alan değerine sahip farklı dikdörtgenler oluşturur.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: '24 + 3² × (15 - 7) işlemini işlem önceliği kurallarına dikkat ederek adım adım hesaplayınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: '3² = 9; 15 - 7 = 8; 9 × 8 = 72; 24 + 72 = 96.',
        rubricCriteria: [
          'Üslü ifade (3² = 9) ve parantez içinin (8) doğru bulunması: 5 Puan',
          'Çarpmanın toplamadan önce yapılması (9 × 8 = 72): 5 Puan',
          'Sonucun doğru hesaplanması (96): 5 Puan'
        ],
        sampleHighAnswer: '1. Adım (Üs ve Parantez): 3² = 9 ve (15 - 7) = 8\n2. Adım (Çarpma): 9 × 8 = 72\n3. Adım (Toplama): 24 + 72 = 96',
        commonMistakes: 'Önce 24 + 9 işlemini yapıp çıkan sonucu 8 ile çarpmak (işlem önceliği hatası).'
      },
      {
        id: 2,
        question: 'Kısa kenarı 14 metre, uzun kenarı kısa kenarının 2 katından 5 metre fazla olan dikdörtgen şeklindeki bir okul bahçesinin çevresine 2 sıra tel çekilecektir. Kaç metre tel gerekir?',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Uzun kenar = 14×2+5 = 33 m. Çevre = 2×(14+33) = 94 m. 2 sıra tel = 94 × 2 = 188 metre.',
        rubricCriteria: [
          'Uzun kenarın doğru hesaplanması (33 m): 5 Puan',
          'Bahçe çevresinin bulunması (94 m): 5 Puan',
          '2 sıra tel uzunluğunun bulunması (188 m): 5 Puan'
        ],
        sampleHighAnswer: 'Uzun kenar = (14 × 2) + 5 = 28 + 5 = 33 m\nÇevre = 2 × (14 + 33) = 2 × 47 = 94 m\n2 sıra tel için = 94 × 2 = 188 metre tel gerekir.',
        commonMistakes: 'Yalnızca bir kısa ve bir uzun kenarı toplayıp 2 ile çarpmayı unutmak veya 2 sıra tel koşulunu atlamak.'
      },
      {
        id: 3,
        question: 'Alanı 36 cm² olan ve kenar uzunlukları santimetre cinsinden doğal sayı olan tüm farklı dikdörtgenlerin kenar uzunluklarını yazınız. Hangisinin çevresi en kısadır?',
        points: 15,
        type: 'open_ended',
        correctAnswer: '(1,36), (2,18), (3,12), (4,9), (6,6 - kare). En kısa çevre 6×6 karesindedir (24 cm).',
        rubricCriteria: [
          '36\'nın çarpan çiftlerinin eksiksiz yazılması: 9 Puan',
          'Kenarları birbirine en yakın olan (6×6) şeklin en kısa çevreye (24 cm) sahip olduğunun bulunması: 6 Puan'
        ],
        sampleHighAnswer: 'Kenar çiftleri (cm):\n• 1 × 36 -> Çevre = 74 cm\n• 2 × 18 -> Çevre = 40 cm\n• 3 × 12 -> Çevre = 30 cm\n• 4 × 9 -> Çevre = 26 cm\n• 6 × 6 (Kare de özel dikdörtgendir) -> Çevre = 24 cm\nEn kısa çevre 6 cm × 6 cm olandır.',
        commonMistakes: 'Karenin özel bir dikdörtgen olduğunu unutup 6×6 seçeneğini atlamak.'
      },
      {
        id: 4,
        question: 'Bir kütüphane 1.350 adet kitabı her biri 24 kitap alan kolilere yerleştirecektir. Tüm kitapları sığdırmak için en az kaç koli gerekir ve son kolide kaç kitap bulunur?',
        points: 15,
        type: 'open_ended',
        correctAnswer: '1350 ÷ 24 = 56 bölüm, kalan 6. En az 57 koli gerekir, son kolide 6 kitap bulunur.',
        rubricCriteria: [
          'Bölme işleminin doğru yapılması (56 bölüm, 6 kalan): 8 Puan',
          'Kalanı yorumlayıp en az 57 koli gerektiğinin belirtilmesi: 7 Puan'
        ],
        sampleHighAnswer: '1.350 ÷ 24 = 56 tam koli dolar ve 6 kitap artar.\nArtan 6 kitap için 1 koli daha gerektiğinden en az 56 + 1 = 57 koli gerekir. Son kolide 6 kitap bulunur.',
        commonMistakes: 'Kalan 6 kitabı yok sayıp cevaba sadece 56 koli yazmak.'
      },
      {
        id: 5,
        question: '4³ + 5² üslü ifadelerinin toplamını adım adım hesaplayınız.',
        points: 10,
        type: 'short_answer',
        correctAnswer: '4³ = 64, 5² = 25. Toplam = 64 + 25 = 89.',
        rubricCriteria: ['Üslü değerler (64 ve 25): 6 Puan', 'Toplam 89: 4 Puan'],
        sampleHighAnswer: '4³ = 4×4×4 = 64; 5² = 5×5 = 25; 64 + 25 = 89.',
        commonMistakes: '4³ işlemini 4 × 3 = 12 şeklinde çarpmak.'
      },
      {
        id: 6,
        question: '48 ÷ (6 + 2) × 3 işleminin sonucu kaçtır?',
        points: 10,
        type: 'multiple_choice',
        options: ['2', '12', '18', '27'],
        correctAnswer: '18',
        rubricCriteria: ['Doğru seçenek (18): 10 Puan'],
        sampleHighAnswer: '48 ÷ 8 × 3 = 6 × 3 = 18.',
        commonMistakes: 'Soldan sağa sırayı bozup önce 8 × 3 yapmak.'
      },
      {
        id: 7,
        question: 'Bir kenar uzunluğu 9 cm olan karenin alanı kaç cm²dir?',
        points: 10,
        type: 'multiple_choice',
        options: ['18 cm²', '36 cm²', '72 cm²', '81 cm²'],
        correctAnswer: '81 cm²',
        rubricCriteria: ['Doğru seçenek (81 cm²): 10 Puan'],
        sampleHighAnswer: '9 × 9 = 81 cm²',
        commonMistakes: 'Alan yerine çevreyi (36 cm) hesaplamak.'
      },
      {
        id: 8,
        question: 'Bir fabrikada günde 125 oyuncak üretilmektedir. Bu fabrikada 24 günde toplam kaç oyuncak üretilir?',
        points: 10,
        type: 'multiple_choice',
        options: ['2.500', '2.800', '3.000', '3.250'],
        correctAnswer: '3.000',
        rubricCriteria: ['Doğru seçenek (3.000): 10 Puan'],
        sampleHighAnswer: '125 × 24 = 3.000',
        commonMistakes: 'Onlar basamağını kaydırmadan çarpmak.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Çevre uzunlukları aynı olan iki farklı dikdörtgenin alanları da her zaman aynı mıdır? Örnekle açıklar mısın?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Hayır, alanları farklı olur.',
          'Kenar uzunlukları birbirine yaklaştıkça alan büyür; örneğin çevresi 20 cm olan 1×9 dikdörtgenin alanı 9 cm², 5×5 karenin alanı 25 cm² dir.'
        ],
        teacherFeedbackTip: 'Harika bir matematiksel muhakeme! Çevre sabitken alanın değişebildiğini çok güzel kanıtladın.',
        difficulty: 'Zor',
        voicePrompt: 'Çevreleri eşit iki dikdörtgenin alanları da her zaman eşit midir?'
      },
      {
        id: 2,
        question: '2³ üslü ifadesi neden 2×3 ile aynı değildir? Anlamını açıklar mısın?',
        category: 'bilgi',
        expectedKeyPoints: [
          'Üslü ifade tekrarlı çarpmadır.',
          '2³ = 2 × 2 × 2 = 8 iken, 2 × 3 = 6 olur.'
        ],
        teacherFeedbackTip: 'Üs ile çarpma farkını çok net açıkladın!',
        difficulty: 'Kolay',
        voicePrompt: '2 üssü 3 neden 2 çarpı 3 ile aynı değildir?'
      },
      {
        id: 3,
        question: 'Zihinden çarpma yaparken bir sayıyı 5 veya 10 ile çarpmanın pratik yolu nedir?',
        category: 'yorum',
        expectedKeyPoints: [
          '10 ile çarpmak sayının sonuna bir sıfır eklemektir.',
          '5 ile çarpmak için önce 10 ile çarpıp sonra 2\'ye bölebiliriz.'
        ],
        teacherFeedbackTip: 'Çok pratik bir zihinden işlem stratejisi!',
        difficulty: 'Kolay',
        voicePrompt: 'Bir sayıyı zihinden 5 ile kolayca nasıl çarparsın?'
      }
    ]
  },

  // =========================================================================
  // 2. 5. SINIF FEN BİLİMLERİ — 1. DÖNEM 1. YAZILI & 2. YAZILI
  // =========================================================================
  {
    id: 'meb-5-fen-1',
    gradeLevel: '5. Sınıf',
    subject: 'Fen Bilimleri',
    examTerm: '1. Dönem 1. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 1. Senaryo (1. Ünite Gökyüzündeki Komşularımız & 2. Ünite Kuvvet)',
    learningOutcomes: [
      'FB.5.1.1. Güneş\'in yapısı ve dönme hareketini açıklar.',
      'FB.5.1.2. Ay\'ın özellikleri, hareketleri ve evrelerini modeller.',
      'FB.5.1.3. Güneş, Dünya ve Ay\'ın göreli büyüklüklerini ve hareketlerini karşılaştırır.',
      'FB.5.2.1. Kuvveti büyüklük olarak tanımlar ve dinamometre ile ölçer.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: 'Güneş\'in yapısı ve hareketi hakkında iki bilimsel bilgi yazınız. Güneş lekelerini ilk gözlemleyen bilim insanı kimdir ve bu lekeler Güneş\'in hangi hareketini kanıtlamıştır?',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Güneş orta büyüklükte sıcak gazlardan oluşan küresel bir yıldızdır ve kendi ekseni etrafında saat yönünün tersine döner. Galileo Galilei lekelerin yer değiştirmesini izleyerek Güneş\'in döndüğünü kanıtlamıştır.',
        rubricCriteria: [
          'Güneş\'in yapısı (gaz, yıldız, katmanlar) hakkında 2 doğru bilgi: 7 Puan',
          'Galileo ve lekelerin dönme hareketini kanıtlaması: 8 Puan'
        ],
        sampleHighAnswer: 'Güneş sıcak gazlardan (hidrojen ve helyum) oluşan orta büyüklükte bir yıldızdır ve küresel şekildedir. Güneş lekelerini inceleyen Galileo Galilei, lekelerin zamanla yer değiştirmesinden yola çıkarak Güneş\'in kendi ekseni etrafında saat yönünün tersine döndüğünü kanıtlamıştır.',
        commonMistakes: 'Güneş lekelerini soğuk değil sıcak delikler sanmak veya dönme yönünü saat yönü yazmak.'
      },
      {
        id: 2,
        question: 'Ay\'da atmosferin yok denecek kadar az olmasının üç farklı bilimsel sonucunu maddeler halinde yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: '1. Gece-gündüz sıcaklık farkı aşırı yüksektir. 2. Yağmur, rüzgar gibi hava olayları yaşanmaz. 3. Göktaşları yanmadan çarparak krater oluşturur.',
        rubricCriteria: [
          'Her doğru bilimsel sonuç maddesi: 5+5+5 = 15 Puan'
        ],
        sampleHighAnswer: '1. Gece ve gündüz arasındaki sıcaklık farkı çok yüksektir.\n2. Rüzgar ve yağış gibi hava olayları oluşmaz, astronot izleri bozulmaz.\n3. Meteorlar sürtünmeyle yanmadığı için yüzeye çarpıp kraterler oluşturur.',
        commonMistakes: 'Ay\'da kütleçekiminin tamamen sıfır olduğunu yazmak.'
      },
      {
        id: 3,
        question: 'Ay\'ın ana evrelerini sırasıyla yazarak Yeni Ay evresinden yaklaşık 14 gün sonra hangi ana evrenin gözlemleneceğini belirtiniz.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Ana evreler: Yeni Ay, İlk Dördün, Dolunay, Son Dördün. Yeni Ay\'dan yaklaşık 14 gün sonra Dolunay gözlemlenir.',
        rubricCriteria: [
          '4 ana evrenin doğru sırayla yazılması: 9 Puan',
          '14 gün sonraki evrenin Dolunay olarak bulunması: 6 Puan'
        ],
        sampleHighAnswer: 'Ana evreler sırasıyla:\n1. Yeni Ay\n2. İlk Dördün\n3. Dolunay\n4. Son Dördün\nHer ana evre arasında yaklaşık 7 gün (1 hafta) vardır. Yeni Ay\'dan 14 gün (2 hafta) sonra Dolunay evresi görülür.',
        commonMistakes: 'Ara evreleri (Hilal, Şişkin Ay) ana evre olarak yazmak.'
      },
      {
        id: 4,
        question: 'Kuvvetin birimi nedir ve hangi aletle ölçülür? Kuvvet ölçen aletin yapısında hangi temel fiziksel özellikten (esneklik) yararlanılır?',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Kuvvetin birimi Newton (N)\'dır, dinamometre (kuvvetölçer) ile ölçülür. Yayların esneklik özelliğinden yararlanılır.',
        rubricCriteria: [
          'Birim (Newton - N) ve alet (Dinamometre): 9 Puan',
          'Esnek yayların uzama özelliğiyle ilişkilendirme: 6 Puan'
        ],
        sampleHighAnswer: 'Kuvvetin birimi Newton (N) olup dinamometre ile ölçülür. Dinamometrenin içinde sarmal bir yay bulunur; cisim asıldıkça yayın esneklik sınırları içinde uzama miktarı kuvvetin büyüklüğünü gösterir.',
        commonMistakes: 'Kuvvet birimini kilogram (kg) ile veya dinamometreyi eşit kollu terazi ile karıştırmak.'
      },
      {
        id: 5,
        question: 'Ay\'ın kendi ekseni etrafında dönme süresi ile Dünya etrafında dolanma süresinin yaklaşık 27 gün ve birbirine eşit olmasının sonucu nedir?',
        points: 10,
        type: 'short_answer',
        correctAnswer: 'Dünya\'dan bakıldığında Ay\'ın hep aynı yüzü görülür.',
        rubricCriteria: ['Dünya\'dan hep aynı yüzünün görünmesi: 10 Puan'],
        sampleHighAnswer: 'Ay\'ın dönme ve dolanma süreleri eşit olduğu için Dünya\'dan bakıldığında Ay\'ın hep aynı yüzünü görürüz.',
        commonMistakes: 'Ay\'ın hiç dönmediğini yazmak.'
      },
      {
        id: 6,
        question: 'Güneş, Dünya ve Ay\'ın büyüklüklerinin büyükten küçüğe doğru sıralanışı hangisidir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Güneş > Ay > Dünya', 'Dünya > Güneş > Ay', 'Güneş > Dünya > Ay', 'Ay > Dünya > Güneş'],
        correctAnswer: 'Güneş > Dünya > Ay',
        rubricCriteria: ['Doğru seçenek (Güneş > Dünya > Ay): 10 Puan'],
        sampleHighAnswer: 'Güneş > Dünya > Ay',
        commonMistakes: 'Ay\'ı Dünya\'dan büyük sanmak.'
      },
      {
        id: 7,
        question: 'Bir dinamometreye 10 N ağırlığında bir cisim asıldığında yayı 2 cm uzamaktadır. Aynı dinamometreye esneklik sınırı aşılmadan 30 N cisim asılırsa yayı kaç cm uzar?',
        points: 10,
        type: 'multiple_choice',
        options: ['4 cm', '5 cm', '6 cm', '8 cm'],
        correctAnswer: '6 cm',
        rubricCriteria: ['Doğru seçenek (6 cm): 10 Puan'],
        sampleHighAnswer: '30 N, 10 N\'ın 3 katı olduğu için uzama miktarı 2 × 3 = 6 cm olur.',
        commonMistakes: 'Orantı kurmadan sabit 2 cm eklemek.'
      },
      {
        id: 8,
        question: 'Yeni Ay ile Dolunay evreleri arasında gözlemlenen ve aydınlık yüzü düz "D" harfine benzeyen ana evre hangisidir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Yeni Ay', 'İlk Dördün', 'Son Dördün', 'Dolunay'],
        correctAnswer: 'İlk Dördün',
        rubricCriteria: ['Doğru seçenek (İlk Dördün): 10 Puan'],
        sampleHighAnswer: 'İlk Dördün',
        commonMistakes: 'Son Dördün (ters D) ile karıştırmak.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Dünya\'dan baktığımızda Güneş ile Ay\'ı neredeyse aynı boyda görmemizin sebebi nedir?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Güneş Ay\'dan yaklaşık 400 kat büyüktür.',
          'Ancak Güneş Dünya\'ya yaklaşık 400 kat daha uzaktır (perspektif etkisi).'
        ],
        teacherFeedbackTip: 'Perspektif yasasını harika bir cümleyle kanıtladın!',
        difficulty: 'Kolay',
        voicePrompt: 'Dünyadan baktığımızda Güneş ile Ayı neden neredeyse aynı boyda görürüz?'
      },
      {
        id: 2,
        question: 'Bir dinamometrenin ölçebileceği en büyük kuvvet sınırından daha ağır bir yük asarsak ne olur?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'İçindeki yay esnekliğini kaybeder ve eski haline dönemez.',
          'Dinamometre bozulur ve sonraki ölçümleri yanlış gösterir.'
        ],
        teacherFeedbackTip: 'Esneklik sınırını çok güzel açıkladın!',
        difficulty: 'Orta',
        voicePrompt: 'Dinamometreye kapasitesinden ağır bir yük asarsak ne olur?'
      },
      {
        id: 3,
        question: 'Güneş\'e doğrudan çıplak gözle veya dürbünle bakmak neden tehlikelidir?',
        category: 'bilgi',
        expectedKeyPoints: [
          'Güneş ışınları çok güçlüdür ve göze kalıcı hasar verebilir.',
          'Gözlem için özel güneş filtreleri veya projeksiyon yöntemi kullanılmalıdır.'
        ],
        teacherFeedbackTip: 'Bilimsel güvenlik kuralını harika hatırlattın!',
        difficulty: 'Kolay',
        voicePrompt: 'Güneş gözlemlerinde göz sağlığımızı nasıl korumalıyız?'
      }
    ]
  },

  {
    id: 'meb-5-fen-2',
    gradeLevel: '5. Sınıf',
    subject: 'Fen Bilimleri',
    examTerm: '1. Dönem 2. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 2. Senaryo (2. Ünite Kütle-Ağırlık-Sürtünme & 3. Ünite Canlıların Yapısı)',
    learningOutcomes: [
      'FB.5.2.2. Kütle ve ağırlık arasındaki farkları deneylerle açıklar.',
      'FB.5.2.3. Sürtünme kuvvetinin günlük yaşama etkilerini analiz eder.',
      'FB.5.3.1. Bitki ve hayvan hücrelerinin temel kısımlarını karşılaştırır.',
      'FB.5.3.2. Destek ve hareket sistemini oluşturan yapıları (kemik, eklem, kas) açıklar.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: 'Kütle ile ağırlık arasındaki 3 temel farkı ölçüm aracı, birimi ve yere göre değişip değişmeme yönlerinden karşılaştırınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Kütle eşit kollu teraziyle ölçülür, birimi kg/g\'dır ve evrenin her yerinde sabit kalır. Ağırlık dinamometre ile ölçülür, birimi Newton\'dır ve yer çekimine göre değişir.',
        rubricCriteria: [
          'Ölçüm araçlarının doğru karşılaştırılması: 5 Puan',
          'Birimlerin (kg vs Newton) doğru yazılması: 5 Puan',
          'Değişmezlik vs yerçekimine bağlı değişim açıklaması: 5 Puan'
        ],
        sampleHighAnswer: '1. Ölçüm Aracı: Kütle eşit kollu teraziyle, ağırlık dinamometre ile ölçülür.\n2. Birim: Kütle birimi kg/g iken, ağırlık birimi Newton (N)\'dur.\n3. Konum Etkisi: Kütle evrenin her yerinde sabittir; ağırlık ise Ay\'da veya kutup/ekvatorda yerçekimine bağlı olarak değişir.',
        commonMistakes: 'Ağırlığın her yerde aynı kaldığını sanmak.'
      },
      {
        id: 2,
        question: 'Sürtünme kuvvetini azaltmanın yararlı olduğu iki durum ile artırmanın gerekli olduğu iki durumu örneklerle yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Azaltma: Kapı menteşelerini yağlamak, gemilerin önünü sivri (V şeklinde) yapmak. Artırma: Kış lastiklerinin dişli olması, spor ayakkabı tabanlarının tırtıklı olması.',
        rubricCriteria: [
          'Azaltmaya yönelik 2 geçerli örnek: 7 Puan',
          'Artırmaya yönelik 2 geçerli örnek: 8 Puan'
        ],
        sampleHighAnswer: 'Sürtünmeyi Azaltma:\n1. Bisiklet zincirlerinin ve kapı menteşelerinin yağlanması.\n2. Uçak ve hızlı trenlerin burunlarının sivri tasarlanması.\nSürtünmeyi Artırma:\n1. Kışın araba tekerleklerine zincir takılması.\n2. Kışlık botların altının derin tırtıklı üretilmesi.',
        commonMistakes: 'Hava direnci ve su direncini sürtünme kuvveti saymamak.'
      },
      {
        id: 3,
        question: 'Bitki hücresi ile hayvan hücresinin 3 temel ortak kısmını yazınız. Yalnızca bitki hücresinde bulunup ona köşeli şekil ve fotosentez özelliği kazandıran iki yapıyı belirtiniz.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Ortak kısımlar: Hücre zarı, sitoplazma, çekirdek. Bitkiye özgü yapılar: Hücre duvarı (çeperi) ve kloroplast.',
        rubricCriteria: [
          '3 temel ortak kısmın yazılması: 7 Puan',
          'Hücre duvarı ve kloroplastın görevleriyle doğru belirtilmesi: 8 Puan'
        ],
        sampleHighAnswer: 'Ortak kısımlar: Hücre zarı, sitoplazma ve çekirdek.\nYalnızca bitki hücresinde bulunanlar:\n• Hücre Duvarı (Çeperi): Bitki hücresine köşeli şekil ve dayanıklılık kazandırır.\n• Kloroplast: Bitkiye yeşil renk verir ve fotosentez yapılmasını sağlar.',
        commonMistakes: 'Kofulları tamamen bitkiye özgü sanmak (hayvan hücresinde de küçük ve çok sayıda vardır).'
      },
      {
        id: 4,
        question: 'İnsan vücudundaki kemik çeşitlerini (uzun, kısa, yassı) birer örnekle yazınız ve kalp kasının çalışma özelliğini açıklayınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Uzun kemik: Uyluk/kaval kemiği; Kısa kemik: El/ayak bilek kemikleri; Yassı kemik: Kafatası/kaburga. Kalp kası çizgili yapıdadır fakat isteğimiz dışında, düzenli ve yorulmadan çalışır.',
        rubricCriteria: [
          '3 kemik çeşidi ve doğru örnekleri: 9 Puan',
          'Kalp kasının yapısı ve istemsiz düzenli çalışması: 6 Puan'
        ],
        sampleHighAnswer: '• Uzun kemik: Uyluk veya ön kol kemiği.\n• Kısa kemik: El ve ayak bilek kemikleri.\n• Yassı kemik: Kafatası veya kürek kemiği.\nKalp Kası: Yapısı çizgili kasa benzer ama düz kas gibi isteğimiz dışında, ritmik ve ömür boyu yorulmadan çalışır.',
        commonMistakes: 'Omur kemiklerini uzun kemik saymak (düzensiz şekilli/kısa yapılıdır).'
      },
      {
        id: 5,
        question: 'Hücreyi yöneten ve canlının kalıtsal bilgilerini (DNA) taşıyan temel kısım hangisidir? Kısaca görevini yazınız.',
        points: 10,
        type: 'short_answer',
        correctAnswer: 'Çekirdek; hücredeki büyüme, solunum ve bölünme gibi hayatsal olayları yönetir.',
        rubricCriteria: ['Çekirdek adı: 5 Puan', 'Yönetim görevi: 5 Puan'],
        sampleHighAnswer: 'Çekirdektir. Kalıtsal bilgiyi taşır ve hücrenin yönetim merkezidir.',
        commonMistakes: 'Sitoplazmayı yönetim merkezi sanmak.'
      },
      {
        id: 6,
        question: 'Aşağıdaki yapılardan hangisi hayvan hücresinde bulunmaz, yalnızca bitki hücresinde bulunur?',
        points: 10,
        type: 'multiple_choice',
        options: ['Hücre zarı', 'Sitoplazma', 'Çekirdek', 'Hücre duvarı (çeperi)'],
        correctAnswer: 'Hücre duvarı (çeperi)',
        rubricCriteria: ['Doğru seçenek (Hücre duvarı (çeperi)): 10 Puan'],
        sampleHighAnswer: 'Hücre duvarı (çeperi)',
        commonMistakes: 'Hücre zarı ile hücre duvarını karıştırmak.'
      },
      {
        id: 7,
        question: 'Özdeş oyuncak bir araba aynı hızla itildiğinde aşağıdaki yüzeylerden hangisinde sürtünme kuvveti en fazla olduğu için en kısa mesafede durur?',
        points: 10,
        type: 'multiple_choice',
        options: ['Cam yüzey', 'Buz pisti', 'Zımpara kağıdı', 'Cilalı mermer'],
        correctAnswer: 'Zımpara kağıdı',
        rubricCriteria: ['Doğru seçenek (Zımpara kağıdı): 10 Puan'],
        sampleHighAnswer: 'Zımpara kağıdı (pürüzlülüğü en fazla olduğu için sürtünme en büyüktür).',
        commonMistakes: 'Pürüzsüz yüzeylerde sürtünmenin daha çok olduğunu düşünmek.'
      },
      {
        id: 8,
        question: 'İskeletimizde kemiklerin birbirine bağlanmasını ve hareketini sağlayan yapılara ne ad verilir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Kıkırdak', 'Eklem', 'Düz kas', 'Hücre'],
        correctAnswer: 'Eklem',
        rubricCriteria: ['Doğru seçenek (Eklem): 10 Puan'],
        sampleHighAnswer: 'Eklem',
        commonMistakes: 'Kıkırdak ile eklemi karıştırmak.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Dünya\'da kütlesi 60 kg ve ağırlığı 600 N olan bir astronot Ay\'a gittiğinde kütlesi ve ağırlığı nasıl değişir?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Kütlesi değişmez, yine 60 kg kalır.',
          'Ay\'daki kütleçekimi Dünya\'nın 1/6\'sı olduğundan ağırlığı 100 N\'a düşer.'
        ],
        teacherFeedbackTip: 'Sayısal oranlarıyla tam bir bilim insanı gibi çözdün!',
        difficulty: 'Orta',
        voicePrompt: 'Dünyada 60 kg olan astronotun Ayda kütlesi ve ağırlığı ne olur?'
      },
      {
        id: 2,
        question: 'Paraşütlerin geniş yüzeyli tasarlanması hava direncinden nasıl yararlanır?',
        category: 'yorum',
        expectedKeyPoints: [
          'Geniş yüzey hava ile temas alanını artırarak hava direncini büyütür.',
          'Böylece düşüş hızını yavaşlatarak güvenli iniş sağlar.'
        ],
        teacherFeedbackTip: 'Hava direncini harika bir örnekle açıkladın!',
        difficulty: 'Orta',
        voicePrompt: 'Paraşütlerin geniş yapılmasının sebebi nedir?'
      },
      {
        id: 3,
        question: 'İsteğimizle çalışan çizgili kaslar ile isteğimiz dışında çalışan düz kaslara birer örnek verebilir misin?',
        category: 'bilgi',
        expectedKeyPoints: [
          'Kol ve bacak kasları çizgili kastır (istemli).',
          'Mide ve bağırsak kasları düz kastır (istemsiz).'
        ],
        teacherFeedbackTip: 'Kas çeşitlerini harika ayırt ettin!',
        difficulty: 'Kolay',
        voicePrompt: 'İstemli ve istemsiz çalışan kaslara birer örnek verebilir misin?'
      }
    ]
  },

  // =========================================================================
  // 3. 5. SINIF TÜRKÇE — 1. DÖNEM 1. YAZILI & 2. YAZILI (MAARİF MODELİ)
  // =========================================================================
  {
    id: 'meb-5-turkce-1',
    gradeLevel: '5. Sınıf',
    subject: 'Türkçe',
    examTerm: '1. Dönem 1. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 1. Senaryo (1. Tema Oyun Dünyası & 2. Tema Atatürk\'ü Tanımak)',
    learningOutcomes: [
      'T.O.5.5. Metindeki sözcüklerin gerçek, mecaz ve terim anlamlarını ayırt eder.',
      'T.O.5.9. Okuduğu metnin konusunu, ana fikrini ve yardımcı düşüncelerini belirler.',
      'T.D.5.4. Kök ve ek (yapım eki / çekim eki) kavramlarını kavrar.',
      'T.Y.5.3. Yazılarında noktalama ve yazım kurallarına uyar.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: '"Büyüklerimiz çocukken sokakta oynadıkları oyunlarla hem paylaşmayı öğrenir hem de kalpleri sevinçle dolardı. Günümüzde ekran başında tek başına geçirilen saatler ise o sıcak dostlukları gölgeliyor." metninin konusunu ve ana fikrini yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Konu: Eski sokak oyunları ile günümüz dijital oyunlarının arkadaşlık ilişkilerine etkisi. Ana Fikir: Birlikte oynanan geleneksel oyunlar paylaşmayı ve sıcak dostlukları güçlendirir.',
        rubricCriteria: [
          'Metnin konusunun kısaca ifade edilmesi: 7 Puan',
          'Ana fikrin yargı bildiren cümleyle verilmesi: 8 Puan'
        ],
        sampleHighAnswer: 'Konu: Geleneksel sokak oyunları ile ekran oyunlarının arkadaşlığa etkisi.\nAna Fikir: Arkadaşlarla yüz yüze oynanan oyunlar paylaşma duygusunu ve gerçek dostlukları pekiştirir.',
        commonMistakes: 'Konuyu tek bir kelimeyle geçiştirmek veya ana fikri soru cümlesi olarak yazmak.'
      },
      {
        id: 2,
        question: '"Kırmak" sözcüğünü birer cümle içinde hem GERÇEK anlamda hem de MECAZ anlamda kullanınız. Ayrıca "nota" sözcüğünü TERİM anlamda bir cümlede kullanınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Gerçek: Masadaki cam bardağı yanlışlıkla kırdı. Mecaz: Arkadaşının kalbini kıracak sözler söyledi. Terim: Müzik dersinde yeni şarkının notalarını öğrendik.',
        rubricCriteria: [
          'Gerçek anlam cümlesi: 5 Puan',
          'Mecaz anlam cümlesi: 5 Puan',
          'Terim anlam cümlesi: 5 Puan'
        ],
        sampleHighAnswer: 'Gerçek Anlam: Bahçedeki kuru dalı elindeki değnekle kırdı.\nMecaz Anlam: Yanlış anlaşılan sözleri arkadaşının kalbini çok kırdı.\nTerim Anlam: Flüt çalmadan önce müzik defterindeki notaları tek tek okuduk.',
        commonMistakes: 'Gerçek anlam yerine mecaz anlamlı bir deyim yazmak.'
      },
      {
        id: 3,
        question: 'Aşağıdaki sözcüklerin kökünü ve aldığı eklerin türünü (yapım eki / çekim eki) yazınız:\n1) Simitçi   2) Kitaplar   3) Gözlük',
        points: 15,
        type: 'open_ended',
        correctAnswer: '1) Simit (kök) + -çi (yapım eki). 2) Kitap (kök) + -lar (çekim eki). 3) Göz (kök) + -lük (yapım eki).',
        rubricCriteria: [
          'Simitçi kelimesi (yapım eki - yeni kelime türetir): 5 Puan',
          'Kitaplar kelimesi (çoğul eki = çekim eki): 5 Puan',
          'Gözlük kelimesi (yapım eki): 5 Puan'
        ],
        sampleHighAnswer: '1) Simit + -çi -> Yapım eki almıştır (simit satan kişi anlamı türetmiştir).\n2) Kitap + -lar -> Çekim eki (çoğul eki; anlamı değiştirmez).\n3) Göz + -lük -> Yapım eki almıştır (yeni anlamda türemiş sözcüktür).',
        commonMistakes: 'Çoğul ekini (-lar/-ler) yapım eki sanmak.'
      },
      {
        id: 4,
        question: '"Mustafa Kemal Atatürk\'ün 19 Mayıs 1919\'da Samsun\'a çıkmasıyla ulusal bağımsızlık meşalesi yanmıştır." cümlesinde neden üç kelimede kesme işareti kullanılmıştır? Yazım kuralını açıklayınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Özel adlara (Atatürk, Samsun) ve belirli tarih sayılarına (1919) getirilen çekim ekleri kesme işaretiyle ayrılır.',
        rubricCriteria: [
          'Özel isimlere gelen çekim eklerinin ayrılması kuralı: 9 Puan',
          'Belirli tarih yılına gelen ekin ayrılması kuralı: 6 Puan'
        ],
        sampleHighAnswer: 'Özel adlara (Atatürk, Samsun) ve belirli bir tarihi bildiren rakamlara (1919) getirilen çekim ekleri TDK yazım kurallarına göre kesme işareti (\') ile ayrılır.',
        commonMistakes: 'Samsun kelimesinin özel ad olduğunu belirtmeyi unutmak.'
      },
      {
        id: 5,
        question: '"Sıcak" sözcüğünü mecaz anlamda kullanacağınız özgün bir cümle yazınız.',
        points: 10,
        type: 'short_answer',
        correctAnswer: 'Yeni sınıf arkadaşımız bize çok sıcak (samimi) davrandı.',
        rubricCriteria: ['Sıcak kelimesinin duygu/samimiyet bildirecek şekilde mecaz kullanımı: 10 Puan'],
        sampleHighAnswer: 'Köy halkı bizi kapıda çok sıcak bir gülümsemeyle karşıladı.',
        commonMistakes: '"Sıcak çay" veya "sıcak hava" gibi gerçek anlamlı örnek yazmak.'
      },
      {
        id: 6,
        question: 'Aşağıdaki cümlelerin hangisinde terim anlamlı bir sözcük kullanılmıştır?',
        points: 10,
        type: 'multiple_choice',
        options: [
          'Bugün hava dışarıda oldukça serindi.',
          'Öğretmenimiz dar açıyı iletkiyle dikkatlice ölçtü.',
          'Çocuklar teneffüste bahçede neşeyle koştu.',
          'Akşam yemeğinde sıcak mercimek çorbası içtik.'
        ],
        correctAnswer: 'Öğretmenimiz dar açıyı iletkiyle dikkatlice ölçtü.',
        rubricCriteria: ['Doğru seçenek (açı/iletki matematik terimleri): 10 Puan'],
        sampleHighAnswer: 'Öğretmenimiz dar açıyı iletkiyle dikkatlice ölçtü.',
        commonMistakes: 'Günlük anlamdaki sözcükleri terim sanmak.'
      },
      {
        id: 7,
        question: 'Aşağıdaki sözcüklerden hangisi yapım eki alarak yeni bir anlam kazanmış (türemiş) sözcüktür?',
        points: 10,
        type: 'multiple_choice',
        options: ['Evler', 'Kalemim', 'Tuzluk', 'Okulda'],
        correctAnswer: 'Tuzluk',
        rubricCriteria: ['Doğru seçenek (Tuzluk): 10 Puan'],
        sampleHighAnswer: 'Tuzluk (tuz + -luk yapım eki).',
        commonMistakes: 'Çoğul, iyelik veya hal eklerini yapım eki sanmak.'
      },
      {
        id: 8,
        question: 'Hangi cümlede "de/da" bağlacının yazımında yanlışlık yapılmıştır?',
        points: 10,
        type: 'multiple_choice',
        options: [
          'Sen de bizimle kütüphaneye gelmelisin.',
          'Masada iki yeni hikâye kitabı duruyor.',
          'Bu soruyu ben de doğru çözdüm.',
          'Yarınki törene annemde katılacak.'
        ],
        correctAnswer: 'Yarınki törene annemde katılacak.',
        rubricCriteria: ['Doğru seçenek ("annemde" -> "annem de"): 10 Puan'],
        sampleHighAnswer: 'Yarınki törene annemde katılacak. (Doğrusu: annem de).',
        commonMistakes: 'Bulunma hal eki olan "Masada" sözcüğünü yanlış sanmak.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Atatürk\'ün "Hayatta en hakiki mürşit ilimdir, fendir." sözünden bir 5. sınıf öğrencisi olarak nasıl bir mesaj çıkarıyorsun?',
        category: 'yorum',
        expectedKeyPoints: [
          'Gerçek yol gösterici bilim, akıl ve araştırmadır.',
          'Hurafeler yerine bilimsel kanıtlara güvenmeliyiz.'
        ],
        teacherFeedbackTip: 'Çok bilinçli ve olgun bir yorum yaptın!',
        difficulty: 'Orta',
        voicePrompt: 'Atatürkün Hayatta en hakiki mürşit ilimdir sözünden ne anlıyorsun?'
      },
      {
        id: 2,
        question: 'Eş anlamlı ve zıt anlamlı sözcüklere birer örnek verip aralarındaki farkı açıklar mısın?',
        category: 'bilgi',
        expectedKeyPoints: [
          'Eş anlamlı sözcüklerin yazılışı farklı anlamı aynıdır (Öykü - Hikâye).',
          'Zıt anlamlı sözcükler anlamca birbirinin karşıtıdır (Siyah - Beyaz).'
        ],
        teacherFeedbackTip: 'Sözcük ilişkilerini çok net örneklendirdin!',
        difficulty: 'Kolay',
        voicePrompt: 'Eş anlamlı ve zıt anlamlı kelimeler arasındaki farkı örnekle açıklar mısın?'
      },
      {
        id: 3,
        question: 'Bir metni sesli okurken soru işareti ve ünlem işareti gördüğümüzde ses tonumuzu nasıl ayarlamalıyız?',
        category: 'yorum',
        expectedKeyPoints: [
          'Soru işaretinde sesimizi soru sorar gibi vurgularız.',
          'Ünlemde heyecan, sevinç veya uyarı duygusunu sesimize yansıtırız.'
        ],
        teacherFeedbackTip: 'Akıcı ve vurgulu okuma bilincin harika!',
        difficulty: 'Kolay',
        voicePrompt: 'Okurken soru ve ünlem işaretlerinde ses tonumuzu nasıl değiştiririz?'
      }
    ]
  },

  {
    id: 'meb-5-turkce-2',
    gradeLevel: '5. Sınıf',
    subject: 'Türkçe',
    examTerm: '1. Dönem 2. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 2. Senaryo (3. Tema Duygularım & Söz Sanatları & Cümlede Anlam)',
    learningOutcomes: [
      'T.O.5.7. Metindeki benzetme, kişileştirme ve abartma söz sanatlarını belirler.',
      'T.O.5.12. Neden-sonuç, amaç-sonuç ve koşul-sonuç cümlelerini ayırt eder.',
      'T.O.5.14. Metindeki nesnel ve öznel yargıları belirler.',
      'T.Y.5.5. Duygu ve düşüncelerini giriş-gelişme-sonuç düzeniyle yazar.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: '"Sabah erkenden uyanan güneş, köyün tepesinden gülümseyerek pamuk gibi bulutları selamladı." cümlesinde kullanılan iki söz sanatını bularak hangi varlıklarla yapıldığını yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: '1) Kişileştirme: Güneş\'in uyanması, gülümsemesi ve selamlaması. 2) Benzetme: Bulutların pamuğa benzetilmesi.',
        rubricCriteria: [
          'Kişileştirmenin (güneşin gülümsemesi) tespiti: 8 Puan',
          'Benzetmenin (bulut - pamuk) tespiti: 7 Puan'
        ],
        sampleHighAnswer: '1. Kişileştirme (Teşhis): İnsana özgü "uyanmak, gülümsemek, selamlamak" özellikleri güneşe verilmiştir.\n2. Benzetme (Teşbih): Bulutlar yumuşaklığı ve beyazlığı yönünden pamuğa benzetilmiştir.',
        commonMistakes: 'Kişileştirmeyi benzetme ile karıştırmak.'
      },
      {
        id: 2,
        question: 'Aşağıdaki cümlelerin anlam ilişkisini (Neden-Sonuç / Amaç-Sonuç / Koşul-Sonuç) karşılarına yazınız:\n1) Yağmur şiddetli yağdığı için pikniğe gidemedik.\n2) Yarışmada birinci olmak amacıyla her gün antrenman yaptı.\n3) Ödevini bitirirsen parkta oynayabilirsin.',
        points: 15,
        type: 'open_ended',
        correctAnswer: '1) Neden-Sonuç | 2) Amaç-Sonuç | 3) Koşul-Sonuç',
        rubricCriteria: [
          '1. cümle Neden-Sonuç: 5 Puan',
          '2. cümle Amaç-Sonuç: 5 Puan',
          '3. cümle Koşul-Sonuç: 5 Puan'
        ],
        sampleHighAnswer: '1) Neden-Sonuç (Yağmurun yağması gerçekleşmiş bir sebeptir).\n2) Amaç-Sonuç (Birinci olmak hedefiyle yapılmıştır).\n3) Koşul-Sonuç (Parka gitmek ödevin bitmesi şartına bağlıdır).',
        commonMistakes: 'Amaç-sonuç ile neden-sonuç cümlelerini karıştırmak ("-mak için / amacıyla" amaç bildirir).'
      },
      {
        id: 3,
        question: 'Öznel yargı ile nesnel yargı arasındaki farkı belirtip "İstanbul" ile ilgili birer adet öznel ve nesnel cümle yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Nesnel yargı kanıtlanabilir, öznel yargı kişisel beğeni içerir. Nesnel: İstanbul iki kıtayı birbirine bağlayan bir şehirdir. Öznel: İstanbul dünyanın en büyüleyici şehridir.',
        rubricCriteria: [
          'Tanım farkının doğru yazılması: 5 Puan',
          'Geçerli nesnel cümle: 5 Puan',
          'Geçerli öznel cümle: 5 Puan'
        ],
        sampleHighAnswer: 'Nesnel yargılar herkesçe kanıtlanabilen gerçeklerdir; öznel yargılar kişisel duygu ve beğeni içerir.\nNesnel Cümle: İstanbul, Marmara Bölgesi\'nde yer alır.\nÖznel Cümle: İstanbul Boğazı\'nın manzarası insana huzur verir.',
        commonMistakes: 'Öznel cümleye kişisel duygu/sıfat katmayı unutmak.'
      },
      {
        id: 4,
        question: '"Empati kurmanın arkadaşlık ilişkilerindeki önemi" konusunda duygu ve düşüncelerinizi anlatan en az 4 cümlelik anlamlı bir paragraf yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Kendini arkadaşının yerine koymanın kırgınlıkları azalttığı, anlayış ve sevgiyi artırdığı yazım kurallarına uygun anlatılmalıdır.',
        rubricCriteria: [
          'Tema ve düşünce bütünlüğü: 9 Puan',
          'Yazım ve noktalama doğruluğu: 6 Puan'
        ],
        sampleHighAnswer: 'Empati, kendimizi karşımızdaki insanın yerine koyarak onun duygularını anlamaya çalışmaktır. Okulda bir arkadaşımız üzüldüğünde onu yargılamak yerine nasıl hissettiğini düşünürsek aramızdaki bağ güçlenir. Böylece küçük tartışmalar yerini hoşgörüye ve dayanışmaya bırakır. Empati kurabilen öğrenciler daha mutlu bir sınıf ortamı oluşturur.',
        commonMistakes: 'Cümle sonlarında nokta kullanmamak veya bağlaç olan de/da yazımını bozmak.'
      },
      {
        id: 5,
        question: '"Bugün dünyalar kadar ödevim birikti." cümlesinde kullanılan söz sanatının adını yazıp nedenini kısaca açıklayınız.',
        points: 10,
        type: 'short_answer',
        correctAnswer: 'Abartma (Mübalağa) sanatı; ödevlerin miktarı gerçek sınırların çok üstünde büyütülmüştür.',
        rubricCriteria: ['Abartma sanatı adı ve gerekçesi: 10 Puan'],
        sampleHighAnswer: 'Abartma (mübalağa) sanatı vardır; ödev miktarı "dünyalar kadar" denilerek olduğundan çok büyük gösterilmiştir.',
        commonMistakes: 'Abartmayı benzetme ile karıştırmak.'
      },
      {
        id: 6,
        question: 'Aşağıdaki cümlelerin hangisi herkesçe kanıtlanabilen nesnel bir yargı bildirir?',
        points: 10,
        type: 'multiple_choice',
        options: [
          'İstanbul en güzel mevsimini ilkbaharda yaşar.',
          'Macera filmleri diğer türlerden daha heyecanlıdır.',
          'Türkiye’nin başkenti Ankara’dır.',
          'Şiir okumak insana her zaman huzur verir.'
        ],
        correctAnswer: 'Türkiye’nin başkenti Ankara’dır.',
        rubricCriteria: ['Doğru seçenek (Türkiye’nin başkenti Ankara’dır.): 10 Puan'],
        sampleHighAnswer: 'Türkiye’nin başkenti Ankara’dır.',
        commonMistakes: 'Kişisel beğeni içeren ifadeleri nesnel sanmak.'
      },
      {
        id: 7,
        question: '"Yarışmaya iyi hazırlanmak amacıyla her gün 20 soru çözdü." cümlesindeki anlam ilişkisi hangisidir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Neden-Sonuç', 'Amaç-Sonuç', 'Koşul-Sonuç', 'Karşılaştırma'],
        correctAnswer: 'Amaç-Sonuç',
        rubricCriteria: ['Doğru seçenek (Amaç-Sonuç): 10 Puan'],
        sampleHighAnswer: 'Amaç-Sonuç',
        commonMistakes: 'Amaç-sonuç ile neden-sonucu karıştırmak.'
      },
      {
        id: 8,
        question: 'Aşağıdaki cümlelerin hangisinde kişileştirme (insana ait bir özelliğin insan dışı varlığa verilmesi) vardır?',
        points: 10,
        type: 'multiple_choice',
        options: [
          'Deniz bugün öğleden sonra masmaviydi.',
          'Kuşlar gökyüzünde kanat çırparak uçtu.',
          'Yaşlı çınar ağacı rüzgâra dertlerini fısıldadı.',
          'Güneş öğle saatlerinde oldukça sıcaktı.'
        ],
        correctAnswer: 'Yaşlı çınar ağacı rüzgâra dertlerini fısıldadı.',
        rubricCriteria: ['Doğru seçenek (Yaşlı çınar ağacı rüzgâra dertlerini fısıldadı.): 10 Puan'],
        sampleHighAnswer: 'Yaşlı çınar ağacı rüzgâra dertlerini fısıldadı.',
        commonMistakes: 'Sadece doğa betimlemesi yapan cümleleri kişileştirme sanmak.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Bir cümlenin neden-sonuç mu yoksa amaç-sonuç mu olduğunu en pratik şekilde nasıl ayırt edersin?',
        category: 'bilgi',
        expectedKeyPoints: [
          'Neden-sonuçta sebep olan eylem gerçekleşmiştir.',
          'Amaç-sonuçta ise hedeflenen durum henüz gerçekleşmemiştir, "hangi amaçla?" sorusuna cevap verir.'
        ],
        teacherFeedbackTip: 'Harika bir dil bilgisi stratejisi paylaştın!',
        difficulty: 'Orta',
        voicePrompt: 'Neden-sonuç ve amaç-sonuç cümlelerini nasıl ayırt edersin?'
      },
      {
        id: 2,
        question: 'Bir hikâyenin giriş, gelişme ve sonuç bölümlerinde sırasıyla neler yer alır?',
        category: 'bilgi',
        expectedKeyPoints: [
          'Girişte kahramanlar, yer ve zaman tanıtılır.',
          'Gelişmede olaylar ve merak unsuru artar; sonuçta olay çözüme kavuşur.'
        ],
        teacherFeedbackTip: 'Metin planını çok düzenli özetledin!',
        difficulty: 'Kolay',
        voicePrompt: 'Bir öykünün giriş, gelişme ve sonuç bölümlerinde neler anlatılır?'
      },
      {
        id: 3,
        question: 'Konuşturma (intak) ile kişileştirme (teşhis) söz sanatları arasında nasıl bir ilişki vardır?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Konuşturma yapılan her yerde aynı zamanda kişileştirme de vardır.',
          'Ancak her kişileştirmede varlık mutlaka konuşturulmaz.'
        ],
        teacherFeedbackTip: 'Söz sanatları arasındaki ince mantığı mükemmel yakaladın!',
        difficulty: 'Zor',
        voicePrompt: 'Konuşturma ile kişileştirme sanatları arasında nasıl bir bağ vardır?'
      }
    ]
  },

  // =========================================================================
  // 4. 5. SINIF SOSYAL BİLGİLER — 1. DÖNEM 1. YAZILI & 2. YAZILI
  // =========================================================================
  {
    id: 'meb-5-sosyal-1',
    gradeLevel: '5. Sınıf',
    subject: 'Sosyal Bilgiler',
    examTerm: '1. Dönem 1. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 1. Senaryo (1. Öğrenme Alanı: Birlikte Yaşamak & 2. Öğrenme Alanı: Evimiz Dünya)',
    learningOutcomes: [
      'SB.5.1.1. Dahil olduğu gruplar ve bu gruplardaki rollerini ilişkilendirir.',
      'SB.5.1.2. Çok boyutlu bakış açısıyla kültürel değerlere saygı duyar ve yardımlaşmaya katılır.',
      'SB.5.2.1. Yaşadığı ilin göreceli konum özelliklerini belirler.',
      'SB.5.2.2. Yaşadığı çevrede görülen doğal ve beşerî unsurları ayırt eder.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: 'Bir öğrencinin gün içinde içinde bulunduğu iki farklı grubu (örneğin aile ve okul) ve bu gruplarda üstlendiği birer rol ile sorumluluğu yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Aile grubunda evlat rolü (odasını toplama), Okul grubunda öğrenci/sınıf başkanı rolü (dersleri dinleme).',
        rubricCriteria: [
          'İki farklı grup ve rolün doğru yazılması: 7 Puan',
          'Her role ait somut sorumluluğun belirtilmesi: 8 Puan'
        ],
        sampleHighAnswer: '1. Aile Grubu: Rolüm "Evlat / Abla-Ağabey". Sorumluluğum odamı düzenli tutmak ve aile büyüklerine yardımcı olmaktır.\n2. Okul / Sınıf Grubu: Rolüm "Öğrenci". Sorumluluğum derslere zamanında katılmak, arkadaşlarıma saygılı olmak ve ödevlerimi yapmaktır.',
        commonMistakes: 'Hak ile sorumluluk kavramlarını birbiriyle karıştırmak.'
      },
      {
        id: 2,
        question: 'Toplumda birlik ve beraberliği güçlendiren geleneksel yardımlaşma örneklerimizden 2 tanesini (örneğin imece, askıda ekmek, Kızılay vb.) kısaca açıklayınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'İmece: Köy halkının tarla veya yol işlerini el birliğiyle yapması. Askıda ekmek: İhtiyaç sahiplerinin faydalanması için fırında fazladan ekmek ücreti bırakılması.',
        rubricCriteria: [
          'İlk yardımlaşma örneğinin doğru açıklanması: 7 Puan',
          'İkinci yardımlaşma örneğinin doğru açıklanması: 8 Puan'
        ],
        sampleHighAnswer: '1) İmece: Bir toplulukta bireylerin kendi güçleriyle bitiremeyeceği işleri (hasat, okul yapımı vb.) gönüllü el birliğiyle tamamlamasıdır.\n2) Askıda Ekmek: İmkanı olan vatandaşların fırına fazladan ödeme yaparak ihtiyaç sahiplerinin ücretsiz ekmek almasını sağlayan dayanışma geleneğidir.',
        commonMistakes: 'Yardımlaşma örneği yerine ticari alışveriş örnekleri vermek.'
      },
      {
        id: 3,
        question: 'Bir yerin göreceli konumunu tanımlarken hangi unsurlar dikkate alınır? Yaşadığınız ilin göreceli konumuna dair iki özellik yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Komşu iller, denizlere/boğazlara yakınlık, yer şekilleri, ulaşım yolları ve iklim özellikleri dikkate alınır.',
        rubricCriteria: [
          'Göreceli konum ölçütlerinin belirtilmesi: 8 Puan',
          'Yaşanan ile ait iki somut özelliğin yazılması: 7 Puan'
        ],
        sampleHighAnswer: 'Göreceli konum; bir yerin denizlere, dağlara, akarsulara, komşu illere ve önemli ticaret yollarına göre sahip olduğu konumdur.\nÖrneğin yaşadığım ilin kara ve demir yolu kavşağında bulunması ve deniz kıyısına komşu olması göreceli konum özelliğidir.',
        commonMistakes: 'Göreceli konumu enlem-boylam (mutlak konum) ile karıştırmak.'
      },
      {
        id: 4,
        question: 'Doğal unsur ve beşerî unsur kavramlarını tanımlayarak her birine ikişer örnek veriniz.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Doğal unsur doğada kendiliğinden vardır (dağ, akarsu, göl). Beşerî unsur insan eliyle yapılır (köprü, baraj, bina).',
        rubricCriteria: [
          'Doğal unsur tanımı ve 2 örnek: 7 Puan',
          'Beşerî unsur tanımı ve 2 örnek: 8 Puan'
        ],
        sampleHighAnswer: 'Doğal Unsur: İnsan müdahalesi olmadan doğada kendiliğinden oluşan varlıklardır. Örnek: Van Gölü, Ağrı Dağı.\nBeşerî Unsur: İnsanlar tarafından doğadan yararlanılarak inşa edilen yapılardır. Örnek: Osmangazi Köprüsü, Atatürk Barajı.',
        commonMistakes: 'Baraj göllerini doğal göl sanarak doğal unsur grubuna yazmak.'
      },
      {
        id: 5,
        question: 'Farklı kültürlere ve yaşam biçimlerine saygı göstermek toplumsal huzuru nasıl etkiler?',
        points: 10,
        type: 'short_answer',
        correctAnswer: 'Ön yargıları azaltır, hoşgörüyü artırır ve birlikte yaşama kültürünü güçlendirir.',
        rubricCriteria: ['Hoşgörü ve ön yargıyı azaltma etkisi: 10 Puan'],
        sampleHighAnswer: 'Farklılıklara saygı duymak toplumda hoşgörüyü artırır, ön yargıları azaltır ve barış içinde birlikte yaşamayı sağlar.',
        commonMistakes: 'Sadece tek bir kelime yazıp toplumsal etkiyi açıklamamak.'
      },
      {
        id: 6,
        question: 'Aşağıdakilerden hangisi beşerî (insan eliyle yapılmış) bir unsurdur?',
        points: 10,
        type: 'multiple_choice',
        options: ['Van Gölü', 'Ağrı Dağı', 'Atatürk Barajı', 'Sakarya Nehri'],
        correctAnswer: 'Atatürk Barajı',
        rubricCriteria: ['Doğru seçenek (Atatürk Barajı): 10 Puan'],
        sampleHighAnswer: 'Atatürk Barajı',
        commonMistakes: 'Barajı doğal göl gibi düşünmek.'
      },
      {
        id: 7,
        question: 'Fiziki haritalarda yükseltisi az olan ovalar ve alçak alanlar hangi renkle gösterilir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Kahverengi', 'Yeşil', 'Mor', 'Turuncu'],
        correctAnswer: 'Yeşil',
        rubricCriteria: ['Doğru seçenek (Yeşil): 10 Puan'],
        sampleHighAnswer: 'Yeşil (0-500 m yükselti basamağı).',
        commonMistakes: 'Yeşili sadece ormanlık alan sanmak.'
      },
      {
        id: 8,
        question: 'Kendi haklarımızı kullanırken başkalarının hak ve özgürlüklerine zarar vermemek hangi değerin gereğidir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Sorumluluk ve saygının', 'Kalıp yargının', 'Bencilliğin', 'Ayrımcılığın'],
        correctAnswer: 'Sorumluluk ve saygının',
        rubricCriteria: ['Doğru seçenek (Sorumluluk ve saygının): 10 Puan'],
        sampleHighAnswer: 'Sorumluluk ve saygının',
        commonMistakes: 'Hakların sınırsız olduğunu sanmak.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Ön yargı ve kalıp yargı toplumsal huzuru nasıl etkiler? Bir örnekle açıklar mısın?',
        category: 'yorum',
        expectedKeyPoints: [
          'İnsanları tanımadan peşin hüküm vermek iletişimi bozar ve ayrımcılığa yol açar.',
          'Farklılıklara saygı duyarak empati kurmak birlikteliği güçlendirir.'
        ],
        teacherFeedbackTip: 'Çok duyarlı ve bilinçli bir yurttaş bakış açısıyla açıkladın!',
        difficulty: 'Kolay',
        voicePrompt: 'Ön yargı toplumsal huzuru nasıl etkiler?'
      },
      {
        id: 2,
        question: 'Kızılay ve TEMA Vakfı gibi sivil toplum kuruluşlarının (STK) toplumumuza sağladığı faydalar nelerdir?',
        category: 'bilgi',
        expectedKeyPoints: [
          'Kızılay afet ve acil durumlarda kan ve insani yardım sağlar.',
          'TEMA Vakfı ağaçlandırma yaparak erozyonla ve doğa kirliliğiyle mücadele eder.'
        ],
        teacherFeedbackTip: 'Gönüllü kurumlarımızın görevlerini çok iyi biliyorsun!',
        difficulty: 'Kolay',
        voicePrompt: 'Kızılay ve TEMA Vakfının topluma faydaları nelerdir?'
      },
      {
        id: 3,
        question: 'Doğal unsurlar ile beşerî unsurların bir arada bulunması bir şehrin gelişimini nasıl etkiler?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Doğal liman veya nehir kenarına yapılan köprü ve limanlar ticareti ve turizmi canlandırır.'
        ],
        teacherFeedbackTip: 'Coğrafi ve ekonomik ilişkiyi harika kurdun!',
        difficulty: 'Orta',
        voicePrompt: 'Doğal ve beşerî unsurlar bir şehrin gelişimini nasıl etkiler?'
      }
    ]
  },

  {
    id: 'meb-5-sosyal-2',
    gradeLevel: '5. Sınıf',
    subject: 'Sosyal Bilgiler',
    examTerm: '1. Dönem 2. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 2. Senaryo (2. Öğrenme Alanı Afetler & 3. Öğrenme Alanı Ortak Mirasımız)',
    learningOutcomes: [
      'SB.5.2.3. Doğal afetlerin çevreye ve insan yaşamına etkilerini ve alınacak önlemleri açıklar.',
      'SB.5.3.1. Anadolu\'da kurulmuş ilk uygarlıkların (Hitit, Frig, Urartu, Lidya, İyon) insanlığa katkılarını inceler.',
      'SB.5.3.2. Kültürel ve doğal ortak mirasımızı korumaya yönelik sorumluluk alır.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: 'Deprem öncesi, deprem sırası (Çök-Kapan-Tutun) ve deprem sonrasında yapılması gereken birer hayati davranışı yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Öncesi: Eşyaları sabitlemek ve deprem çantası hazırlamak. Sırası: Sağlam bir eşya yanında Çök-Kapan-Tutun yapmak. Sonrası: Asansör kullanmadan toplanma alanına çıkmak.',
        rubricCriteria: [
          'Deprem öncesi önlem: 5 Puan',
          'Deprem sırası davranış: 5 Puan',
          'Deprem sonrası davranış: 5 Puan'
        ],
        sampleHighAnswer: '1. Deprem Öncesi: Dolapları duvara sabitlemeli ve acil durum çantası hazırlamalıyız.\n2. Deprem Sırası: Sağlam bir masa/koltuk yanında "Çök-Kapan-Tutun" pozisyonu almalıyız.\n3. Deprem Sonrası: Paniğe kapılmadan merdivenleri (asansörsüz) kullanarak güvenli toplanma alanına çıkmalıyız.',
        commonMistakes: 'Deprem anında balkona çıkmak veya merdivenlere koşmak (çok tehlikelidir).'
      },
      {
        id: 2,
        question: 'Anadolu uygarlıklarından Lidyalılar, Hititler ve Urartuların tarihe ve günümüze en önemli birer katkısını yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Lidyalılar: Parayı icat ederek takas dönemini bitirdiler. Hititler: Kadeş Antlaşması\'nı ve Anal adı verilen yıllıkları yazdılar. Urartular: Şamran Su Kanalı ve taş işçiliğinde ileri gittiler.',
        rubricCriteria: [
          'Lidyalılar (Para ve Kral Yolu): 5 Puan',
          'Hititler (Kadeş / Anal Yıllıkları / Pankuş): 5 Puan',
          'Urartular (Su kanalları / Kaya mezarları): 5 Puan'
        ],
        sampleHighAnswer: '• Lidyalılar: Tarihte ilk kez madeni parayı basarak ticareti kolaylaştırdılar.\n• Hititler: Tarihin bilinen ilk yazılı antlaşması olan Kadeş Antlaşması\'nı imzaladılar ve Anal yıllıklarını tuttular.\n• Urartular: Van çevresinde taş işçiliği ve bugün bile kullanılan Şamran Su Kanalı\'nı inşa ettiler.',
        commonMistakes: 'Parayı Sümerlerin icat ettiğini yazmak (Sümerler yazıyı, Lidyalılar parayı bulmuştur).'
      },
      {
        id: 3,
        question: 'Mezopotamya uygarlığı olan Sümerlerin insanlık tarihine en büyük buluşu nedir? Bu buluşun tarih çağları üzerindeki etkisini açıklayınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Sümerler çivi yazısını bulmuştur. Yazının icadıyla Tarih Öncesi Devirler sona erip Tarihi Çağlar başlamış, bilgiler gelecek nesillere aktarılmıştır.',
        rubricCriteria: [
          'Çivi yazısının belirtilmesi: 7 Puan',
          'Tarihi çağların başlaması ve bilginin kalıcılığı etkisi: 8 Puan'
        ],
        sampleHighAnswer: 'Sümerler kil tabletler üzerine "çivi yazısını" icat etmiştir. Yazının bulunmasıyla Tarih Öncesi Devirler kapanıp Tarihi Çağlar başlamış; yasalar, edebi eserler ve bilimsel bilgiler kalıcı olarak sonraki nesillere aktarılmıştır.',
        commonMistakes: 'Yazıyı bulan uygarlığı Mısırlılar sanmak (Mısırlılar hiyeroglifi, Sümerler ilk yazıyı buldu).'
      },
      {
        id: 4,
        question: 'UNESCO Dünya Mirası Listesi\'nde yer alan ülkemizdeki ortak miras değerlerimizden 2 tanesini (örneğin Göbeklitepe, Kapadokya, Efes, Pamukkale) yazarak bunları neden korumamız gerektiğini belirtiniz.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Göbeklitepe (Şanlıurfa) ve Kapadokya (Nevşehir). Bu eserler tüm insanlığın geçmişine ışık tutan eşsiz kültürel/doğal miraslardır ve gelecek kuşaklara aktarılmalıdır.',
        rubricCriteria: [
          '2 doğru miras örneği: 7 Puan',
          'Koruma gerekçesi: 8 Puan'
        ],
        sampleHighAnswer: 'Örnekler: Göbeklitepe (Şanlıurfa) ve Kapadokya - Göreme (Nevşehir).\nKoruma Gerekçesi: Bu eserler binlerce yıllık insanlık tarihinin canlı tanıklarıdır; yalnızca bize değil gelecek tüm nesillere ait ortak mirastır.',
        commonMistakes: 'Sadece yerel bir belediye binasını dünya mirası olarak göstermek.'
      },
      {
        id: 5,
        question: 'Sel ve heyelan gibi doğal afetlerin zararlarını azaltmak için çevremizde yapılabilecek en etkili iki önlemi yazınız.',
        points: 10,
        type: 'short_answer',
        correctAnswer: 'Yamaçları ağaçlandırmak ve dere yataklarına ev/bina yapmamak.',
        rubricCriteria: ['Ağaçlandırma (5 Puan) ve dere yataklarından uzak yerleşim (5 Puan)'],
        sampleHighAnswer: '1. Eğimli yamaçları ağaçlandırmak. 2. Dere yataklarına yerleşim kurmamak ve su kanallarını temiz tutmak.',
        commonMistakes: 'Sadece afet sonrasında yapılacakları yazmak.'
      },
      {
        id: 6,
        question: 'Tarihte madeni parayı icat ederek takas usulüne son veren Anadolu uygarlığı hangisidir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Sümerler', 'Hititler', 'Lidyalılar', 'Urartular'],
        correctAnswer: 'Lidyalılar',
        rubricCriteria: ['Doğru seçenek (Lidyalılar): 10 Puan'],
        sampleHighAnswer: 'Lidyalılar',
        commonMistakes: 'Sümerler ile Lidyalıları karıştırmak.'
      },
      {
        id: 7,
        question: 'Tarihin bilinen ilk yazılı antlaşması olan Kadeş Antlaşması\'nı hangi Anadolu uygarlığı imzalamıştır?',
        points: 10,
        type: 'multiple_choice',
        options: ['Hititler', 'Frigler', 'İyonlar', 'Lidyalılar'],
        correctAnswer: 'Hititler',
        rubricCriteria: ['Doğru seçenek (Hititler): 10 Puan'],
        sampleHighAnswer: 'Hititler',
        commonMistakes: 'Urartular veya Frigler ile karıştırmak.'
      },
      {
        id: 8,
        question: 'Deprem çantasında aşağıdakilerden hangisinin mutlaka bulunması gerekir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Ağır porselen tabaklar', 'Su, el feneri ve ilk yardım kiti', 'Cam süs eşyaları', 'Büyük çalışma masası'],
        correctAnswer: 'Su, el feneri ve ilk yardım kiti',
        rubricCriteria: ['Doğru seçenek (Su, el feneri ve ilk yardım kiti): 10 Puan'],
        sampleHighAnswer: 'Su, el feneri ve ilk yardım kiti',
        commonMistakes: 'Kırılabilir eşyaları seçmek.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Paranın Lidyalılar tarafından icat edilmesi ticaret hayatını nasıl değiştirmiştir?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Takas (değiş tokuş) sistemindeki değer uyuşmazlığı sorununu ortadan kaldırmıştır.',
          'Alışverişi hızlandırmış ve Kral Yolu sayesinde uluslararası ticareti geliştirmiştir.'
        ],
        teacherFeedbackTip: 'Ekonomi ve tarih ilişkisini harika bir mantıkla kurdun!',
        difficulty: 'Kolay',
        voicePrompt: 'Paranın icadı ticaret hayatını nasıl değiştirmiştir?'
      },
      {
        id: 2,
        question: 'Friglerin tarımı korumak için koyduğu sert yasalar (öküz kesme veya saban kırma cezası) bize neyi gösterir?',
        category: 'yorum',
        expectedKeyPoints: [
          'Tarımın Frig toplumunda en temel geçim kaynağı olduğunu ve hukuk kurallarını bile etkilediğini gösterir.'
        ],
        teacherFeedbackTip: 'Tarihsel kanıtlardan çok güzel çıkarım yaptın!',
        difficulty: 'Orta',
        voicePrompt: 'Friglerin tarımla ilgili sert yasaları bize neyi gösterir?'
      },
      {
        id: 3,
        question: 'Doğal miras (örneğin Pamukkale) ile kültürel miras (örneğin Efes) arasındaki fark nedir?',
        category: 'bilgi',
        expectedKeyPoints: [
          'Doğal miras doğada kendiliğinden oluşmuştur.',
          'Kültürel miras ise geçmiş toplumların insan eliyle yaptığı eserlerdir.'
        ],
        teacherFeedbackTip: 'Miras türlerini çok doğru ayırdın!',
        difficulty: 'Kolay',
        voicePrompt: 'Doğal miras ve kültürel miras arasındaki fark nedir?'
      }
    ]
  },

  // =========================================================================
  // 5. 5. SINIF İNGİLİZCE — 1. DÖNEM 1. YAZILI & 2. YAZILI (MAARİF MODELİ)
  // =========================================================================
  {
    id: 'meb-5-ing-1',
    gradeLevel: '5. Sınıf',
    subject: 'İngilizce',
    examTerm: '1. Dönem 1. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 1. Senaryo (Theme 1: School Life & Theme 2: Classroom Life)',
    learningOutcomes: [
      'ENG.5.1.1. Introduces oneself, greets people and states countries and nationalities.',
      'ENG.5.1.2. Expresses likes, dislikes and favorite school subjects.',
      'ENG.5.2.1. Understands and uses classroom rules, objects and permission requests.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: 'Read the short paragraph and answer the questions:\n"Hello! I am Elif. I am 11 years old and I am from Türkiye. I speak Turkish and English. My favorite school subject is Science because I love doing experiments, but I dislike History."\na) How old is Elif?  b) Where is she from?  c) What is her favorite subject and why?',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'a) She is 11 years old. b) She is from Türkiye. c) Her favorite subject is Science because she loves doing experiments.',
        rubricCriteria: [
          'a) Yaş bilgisinin tam cümleyle yazılması: 5 Puan',
          'b) Ülke bilgisinin doğru verilmesi: 5 Puan',
          'c) Favori ders ve nedeninin yazılması: 5 Puan'
        ],
        sampleHighAnswer: 'a) She is 11 (eleven) years old.\nb) She is from Türkiye.\nc) Her favorite school subject is Science because she loves doing experiments.',
        commonMistakes: 'Sorulara sadece "11" veya "Science" yazıp özneyi (She) kullanmamak.'
      },
      {
        id: 2,
        question: 'Complete the dialogue with the correct words (countries / nationalities / languages):\nA: Where are you from, Hans?\nB: I am from __________ (Germany / German). So I am __________.\nA: How many languages do you speak?\nB: I __________ German and English.',
        points: 15,
        type: 'open_ended',
        correctAnswer: '1) Germany  2) German  3) speak',
        rubricCriteria: [
          'Ülke adı (Germany): 5 Puan',
          'Milliyet (German): 5 Puan',
          'Fiil (speak): 5 Puan'
        ],
        sampleHighAnswer: '1) Germany\n2) German\n3) speak',
        commonMistakes: '"I am from German" yazarak ülke ile milliyeti karıştırmak.'
      },
      {
        id: 3,
        question: 'Write 3 classroom rules in English (e.g., Raise your hand, Keep the classroom clean) and ask one polite permission question to open the window.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Rules: Raise your hand, Be quiet, Listen to your teacher. Permission: May I open the window, please?',
        rubricCriteria: [
          '3 doğru İngilizce sınıf kuralı (3 × 3 = 9 Puan)',
          'Kibar izin isteme sorusu ("May I..." / "Can I..."): 6 Puan'
        ],
        sampleHighAnswer: 'Classroom Rules:\n1. Raise your hand before speaking.\n2. Keep your desk and classroom clean.\n3. Listen to your teacher carefully.\nPermission: May I open the window, please?',
        commonMistakes: 'İzin cümlesinde soru işareti koymamak veya lütfen (please) nezaket kelimesini unutmak.'
      },
      {
        id: 4,
        question: 'Write 4 sentences about your own school timetable and school subjects using "like", "love", "dislike" and "on Monday / on Friday".',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'I have Maths on Monday. I love English. I like Art, but I dislike P.E. I have Science on Friday.',
        rubricCriteria: [
          'Doğru gün ve ders kullanımı: 7 Puan',
          'like/love/dislike yapılarının doğru kurgulanması: 8 Puan'
        ],
        sampleHighAnswer: '1. I have Maths and Turkish on Monday.\n2. I love English and Information Technology.\n3. I like Art very much.\n4. I have Science on Friday.',
        commonMistakes: 'Günlerden önce "on" edatı yerine "in" kullanmak.'
      },
      {
        id: 5,
        question: 'Write one polite question in English to borrow an eraser or a pencil from your classmate.',
        points: 10,
        type: 'short_answer',
        correctAnswer: 'Can I borrow your pencil, please? / May I use your eraser, please?',
        rubricCriteria: ['Kibar izin kalıbı ve "please" kullanımı: 10 Puan'],
        sampleHighAnswer: 'May I borrow your pencil, please?',
        commonMistakes: '"Give me pencil" şeklinde kaba emir cümlesi yazmak.'
      },
      {
        id: 6,
        question: '"Hello, I am Tom. I am from England. So, I am _______." Choose the correct nationality.',
        points: 10,
        type: 'multiple_choice',
        options: ['English', 'Germany', 'Spain', 'Japanese'],
        correctAnswer: 'English',
        rubricCriteria: ['Doğru seçenek (English): 10 Puan'],
        sampleHighAnswer: 'English',
        commonMistakes: 'Ülke adıyla milliyet adını karıştırmak.'
      },
      {
        id: 7,
        question: 'Which school subject is about doing experiments in a laboratory?',
        points: 10,
        type: 'multiple_choice',
        options: ['History', 'Science', 'Music', 'Art'],
        correctAnswer: 'Science',
        rubricCriteria: ['Doğru seçenek (Science): 10 Puan'],
        sampleHighAnswer: 'Science',
        commonMistakes: 'Ders adlarının anlamlarını karıştırmak.'
      },
      {
        id: 8,
        question: 'Complete the classroom rule: "_______ your hand before you speak."',
        points: 10,
        type: 'multiple_choice',
        options: ['Raise', 'Draw', 'Close', 'Eat'],
        correctAnswer: 'Raise',
        rubricCriteria: ['Doğru seçenek (Raise): 10 Puan'],
        sampleHighAnswer: 'Raise',
        commonMistakes: 'Fiillerin anlamını bağlamla eşleştirmemek.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Introduce yourself in English in 3 sentences (Name, age, country, and favorite school subject).',
        category: 'bilgi',
        expectedKeyPoints: [
          'My name is... / I am ... years old.',
          'I am from Türkiye. My favorite subject is...'
        ],
        teacherFeedbackTip: 'Great pronunciation and confident English sentence structure!',
        difficulty: 'Kolay',
        voicePrompt: 'Can you introduce yourself in English in three sentences?'
      },
      {
        id: 2,
        question: 'Which school subjects do you have on Monday and which one do you like most?',
        category: 'yorum',
        expectedKeyPoints: [
          'I have Turkish, Maths and English on Monday.',
          'I love Science because it is fun.'
        ],
        teacherFeedbackTip: 'Very clear timetable description!',
        difficulty: 'Kolay',
        voicePrompt: 'What subjects do you have on Monday and which one do you like most?'
      },
      {
        id: 3,
        question: 'Say two important classroom rules in English.',
        category: 'bilgi',
        expectedKeyPoints: [
          'Listen to your teacher.',
          'Keep the classroom clean / Be quiet.'
        ],
        teacherFeedbackTip: 'Perfect imperative sentence structure!',
        difficulty: 'Kolay',
        voicePrompt: 'Tell me two classroom rules in English.'
      }
    ]
  },

  {
    id: 'meb-5-ing-2',
    gradeLevel: '5. Sınıf',
    subject: 'İngilizce',
    examTerm: '1. Dönem 2. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 2. Senaryo (Theme 3: Personal Life / Daily Routines & Theme 4: Family Life)',
    learningOutcomes: [
      'ENG.5.3.1. Tells the time and describes daily routines using Simple Present Tense.',
      'ENG.5.3.2. Describes physical appearance and hobbies/abilities (can/can\'t).',
      'ENG.5.4.1. Introduces family members and their occupations/roles.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: 'Read the times and write them in English words:\na) 07:00   b) 08:30   c) 12:15   d) 15:45',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'a) It is seven o\'clock. b) It is half past eight. c) It is a quarter past twelve. d) It is a quarter to four.',
        rubricCriteria: [
          'Her doğru saat yazılışı: 4+4+4+3 = 15 Puan'
        ],
        sampleHighAnswer: 'a) It is seven o\'clock.\nb) It is half past eight.\nc) It is a quarter past twelve.\nd) It is a quarter to four.',
        commonMistakes: '15:45 için "a quarter to three" yazmak (doğrusu bir sonraki saat olan four\'dur).'
      },
      {
        id: 2,
        question: 'Write a short paragraph (4 sentences) about your daily routine in the morning and after school using time expressions (at 7:30, in the afternoon, etc.).',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'I wake up at half past seven. I have breakfast with my family. I go to school at eight o\'clock. In the afternoon, I do my homework.',
        rubricCriteria: [
          'En az 4 doğru Simple Present Tense cümlesi: 9 Puan',
          'Saat ve zaman zarflarının ("at", "in the afternoon") doğru kullanımı: 6 Puan'
        ],
        sampleHighAnswer: 'I get up at seven o\'clock every weekday. I wash my face and have breakfast at half past seven. I go to school at eight o\'clock. In the afternoon, I do my homework and read a book.',
        commonMistakes: 'Saatlerden önce "at" edatını unutmak.'
      },
      {
        id: 3,
        question: 'Fill in the blanks with "can" or "can\'t" and answer the question:\n1. A bird _______ fly, but a turtle _______ fly.\n2. Fish _______ swim in the sea.\n3. Question: Can you play chess? (Write a full short answer).',
        points: 15,
        type: 'open_ended',
        correctAnswer: '1) can / can\'t  2) can  3) Yes, I can. / No, I can\'t.',
        rubricCriteria: [
          '1. ve 2. boşluklar: 9 Puan',
          'Kısa cevap kalıbı ("Yes, I can." / "No, I can\'t."): 6 Puan'
        ],
        sampleHighAnswer: '1. A bird can fly, but a turtle can\'t fly.\n2. Fish can swim in the sea.\n3. Yes, I can. (veya No, I can\'t.)',
        commonMistakes: '"Yes, I can play" yerine sadece "Yes" yazıp kalıbı eksik bırakmak.'
      },
      {
        id: 4,
        question: 'Write 4 sentences introducing two members of your family (their relationship to you, their age or appearance, and what they do).',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'My mother\'s name is Ayşe and she is a teacher. She has brown eyes. My brother is 8 years old and he likes playing football.',
        rubricCriteria: [
          'İki aile bireyinin doğru tanıtılması: 9 Puan',
          '3. tekil şahıs (-s / has / is) dilbilgisi uyumu: 6 Puan'
        ],
        sampleHighAnswer: 'My father\'s name is Ahmet and he is an engineer. He is tall and has short black hair. My sister is seven years old. She likes drawing pictures.',
        commonMistakes: '"He/She" öznesinde "have" yerine "has" ve fiilde "-s" takısını unutmak.'
      },
      {
        id: 5,
        question: 'Write two sentences about what you do at weekends (Saturday and Sunday) in English.',
        points: 10,
        type: 'short_answer',
        correctAnswer: 'On Saturday, I ride my bike in the park. On Sunday, I visit my grandparents.',
        rubricCriteria: ['Hafta sonu aktiviteleri ve "on Saturday/Sunday" kullanımı: 10 Puan'],
        sampleHighAnswer: 'I play basketball on Saturday and read storybooks on Sunday.',
        commonMistakes: 'Fiillerde zaman veya özne uyumunu bozmak.'
      },
      {
        id: 6,
        question: 'What time is 10:15 in English?',
        points: 10,
        type: 'multiple_choice',
        options: [
          'It is half past ten.',
          'It is a quarter past ten.',
          'It is a quarter to ten.',
          'It is ten o\'clock.'
        ],
        correctAnswer: 'It is a quarter past ten.',
        rubricCriteria: ['Doğru seçenek (It is a quarter past ten.): 10 Puan'],
        sampleHighAnswer: 'It is a quarter past ten.',
        commonMistakes: '"past" ve "to" ifadelerini karıştırmak.'
      },
      {
        id: 7,
        question: 'Choose the correct verb form: "My sister _______ up at 7 o\'clock every morning."',
        points: 10,
        type: 'multiple_choice',
        options: ['get', 'getting', 'gets', 'to get'],
        correctAnswer: 'gets',
        rubricCriteria: ['Doğru seçenek (gets): 10 Puan'],
        sampleHighAnswer: 'gets',
        commonMistakes: '3. tekil şahıs (she) için "-s" takısını unutmak.'
      },
      {
        id: 8,
        question: 'Which word is a family member?',
        points: 10,
        type: 'multiple_choice',
        options: ['Pencil', 'Uncle', 'Library', 'Tuesday'],
        correctAnswer: 'Uncle',
        rubricCriteria: ['Doğru seçenek (Uncle): 10 Puan'],
        sampleHighAnswer: 'Uncle',
        commonMistakes: 'Yer ve gün isimlerini akrabalık adı sanmak.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'What time do you get up on school days and what do you do after school?',
        category: 'bilgi',
        expectedKeyPoints: [
          'I get up at ... o\'clock.',
          'After school, I do my homework / play games.'
        ],
        teacherFeedbackTip: 'Well done! Your daily routine sentences and time expressions are accurate.',
        difficulty: 'Kolay',
        voicePrompt: 'What time do you get up on school days and what do you do after school?'
      },
      {
        id: 2,
        question: 'Describe your best friend\'s hair and eyes in two English sentences.',
        category: 'bilgi',
        expectedKeyPoints: [
          'He/She has short brown hair and green/brown eyes.',
          'He/She is tall/medium height.'
        ],
        teacherFeedbackTip: 'Great use of "has" for physical appearance!',
        difficulty: 'Kolay',
        voicePrompt: 'How does your best friend look?'
      },
      {
        id: 3,
        question: 'What can your mother or father do very well?',
        category: 'yorum',
        expectedKeyPoints: [
          'My mother can cook delicious meals / drive a car.',
          'My father can play chess / fix things.'
        ],
        teacherFeedbackTip: 'Nice family sentences using "can"!',
        difficulty: 'Kolay',
        voicePrompt: 'What can your parents do very well?'
      }
    ]
  },

  // =========================================================================
  // 6. 5. SINIF DİN KÜLTÜRÜ VE AHLAK BİLGİSİ — 1. DÖNEM 1. YAZILI & 2. YAZILI
  // =========================================================================
  {
    id: 'meb-5-din-1',
    gradeLevel: '5. Sınıf',
    subject: 'Din Kültürü ve Ahlak Bilgisi',
    examTerm: '1. Dönem 1. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 1. Senaryo (1. Ünite: Allah İnancı)',
    learningOutcomes: [
      'DKAB.5.1.1. Evrendeki mükemmel düzeni gözlemleyerek Allah\'ın (c.c.) varlığı ve birliğiyle ilişkilendirir.',
      'DKAB.5.1.2. Allah\'ın (c.c.) güzel isimlerinden (Esma-i Hüsna: Rahman, Rahim, Kadir, Semi, Basir, Alim) anlamlarını açıklar.',
      'DKAB.5.1.3. İhlas suresini okur ve temel mesajlarını (Tevhid) ifade eder.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: 'Evrendeki düzene (gece-gündüzün birbirini takip etmesi, mevsimler, su döngüsü) bakarak Allah\'ın (c.c.) varlığı ve birliği (Tevhid) hakkında nasıl bir sonuca ulaşırız? Açıklayınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Evrendeki bu kusursuz uyum, ölçü ve düzen tesadüfen oluşamaz; her şeyi yaratan ve yöneten tek bir Yaratıcı (Allah) vardır.',
        rubricCriteria: [
          'Evrendeki düzenden somut örnek verilmesi: 6 Puan',
          'Bu düzenin tek bir yaratıcıya (Tevhid inancına) işaret ettiğinin açıklanması: 9 Puan'
        ],
        sampleHighAnswer: 'Güneş ve Dünya arasındaki mesafenin tam yaşamaya uygun olması, mevsimlerin aksamadan dönmesi ve canlıların birbirine uyumu evrende kusursuz bir ölçü olduğunu gösterir. Bu muhteşem düzen kendi kendine oluşamayacağından, her şeyi yaratan ve yöneten tek bir Allah\'ın (c.c.) varlığı ve birliği sonucuna ulaşırız.',
        commonMistakes: 'Soruyu sadece örnek sayıp Tevhid/Yaratıcı bağlantısını yazmamak.'
      },
      {
        id: 2,
        question: 'Esma-i Hüsna\'dan "Rahman", "Rahim", "Alim" ve "Kadir" isimlerinin anlamlarını kısaca yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Rahman: Dünyada tüm canlılara merhamet eden. Rahim: Ahirette inananlara merhamet eden. Alim: Her şeyi en ince ayrıntısına kadar bilen. Kadir: Her şeye gücü yeten.',
        rubricCriteria: [
          '4 güzel ismin doğru anlamları: 4+4+4+3 = 15 Puan'
        ],
        sampleHighAnswer: '• Rahman: Dünyada ayrım yapmaksızın bütün canlılara nimet veren, merhamet eden.\n• Rahim: Ahirette müminlere özel merhamet ve şefkat gösteren.\n• Alim: Gizli ve açık her şeyi hakkıyla bilen.\n• Kadir: Sonsuz güç ve kudret sahibi olan, dilediğini yapabilen.',
        commonMistakes: 'Semi (işiten) ve Basir (gören) isimlerini Alim (bilen) ile karıştırmak.'
      },
      {
        id: 3,
        question: 'İhlas suresinin temel mesajı nedir? Sureden öğrendiğimiz Allah inancına dair iki ilkeyi yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Temel mesaj Tevhid inancıdır. 1) Allah birdir (Ehad) ve her şey O\'na muhtaçtır (Samed). 2) Allah doğmamıştır, doğurmamıştır ve hiçbir şey O\'nun dengi değildir.',
        rubricCriteria: [
          'Tevhid ana temasının belirtilmesi: 6 Puan',
          'Sureden 2 temel ilkenin doğru yazılması: 9 Puan'
        ],
        sampleHighAnswer: 'İhlas suresinin ana mesajı Tevhid (Allah\'ın tekliği) inancıdır.\n1. Allah birdir ve eşi benzeri yoktur; bütün varlıklar O\'na muhtaçtır (Samed), O hiçbir şeye muhtaç değildir.\n2. Allah doğmamış ve doğurmamıştır; hiçbir varlık O\'na denk değildir.',
        commonMistakes: 'Samed kavramının anlamını yanlış yazmak.'
      },
      {
        id: 4,
        question: 'Dua nedir ve sadece istekte bulunmak için mi dua edilir? Günlük yaşamda nasıl dua edilmelidir?',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Dua insanın Allah ile iletişim kurmasıdır. Sadece istekte bulunmak için değil, şükretmek, hamdetmek ve af dilemek için de dua edilir. Samimi ve içtenlikle edilmelidir.',
        rubricCriteria: [
          'Duanın iletişim ve şükür yönünün vurgulanması: 9 Puan',
          'Dua adabının (samimiyet, gayretle birlikte dua) belirtilmesi: 6 Puan'
        ],
        sampleHighAnswer: 'Dua, kulun yüce Allah\'a (c.c.) içtenlikle yönelmesi, O\'nunla kurduğu manevi iletişimdir. Sadece bir şey isterken değil; sahip olduğumuz nimetlere şükretmek, sevinçlerimizi paylaşmak ve hatalarımızdan af dilemek için de dua ederiz. Önce üzerimize düşen gayreti gösterip sonra samimi bir kalple dua etmeliyiz.',
        commonMistakes: 'Duayı yalnızca zor durumda başvurulan bir eylem gibi tanımlamak.'
      },
      {
        id: 5,
        question: 'Allah\'ın (c.c.) "her şeyi hakkıyla işiten" anlamına gelen güzel ismini (Esma-i Hüsna) yazınız.',
        points: 10,
        type: 'short_answer',
        correctAnswer: 'Semi (Es-Semi) ismi, Allah\'ın her şeyi en gizli fısıltılara kadar işittiğini ifade eder.',
        rubricCriteria: ['Semi isminin doğru yazılması: 10 Puan'],
        sampleHighAnswer: 'Es-Semi (Semi) ismidir; Allah her şeyi duyar ve işitir.',
        commonMistakes: 'Semi ile Basir (gören) isimlerini karıştırmak.'
      },
      {
        id: 6,
        question: 'Esma-i Hüsna\'dan "her şeyi gören" anlamına gelen güzel isim hangisidir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Basir', 'Semi', 'Alim', 'Kadir'],
        correctAnswer: 'Basir',
        rubricCriteria: ['Doğru seçenek (Basir): 10 Puan'],
        sampleHighAnswer: 'Basir',
        commonMistakes: 'Alim (bilen) ile karıştırmak.'
      },
      {
        id: 7,
        question: 'Allah\'ın var ve tek olduğuna, eşi ve benzeri bulunmadığına inanmaya ne ad verilir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Tevhid', 'İbadet', 'Kıraat', 'Tefekkür'],
        correctAnswer: 'Tevhid',
        rubricCriteria: ['Doğru seçenek (Tevhid): 10 Puan'],
        sampleHighAnswer: 'Tevhid',
        commonMistakes: 'Tevhid ile tefekkürü karıştırmak.'
      },
      {
        id: 8,
        question: 'İhlas suresinde "hiçbir şeye muhtaç olmayan, her varlığın kendisine muhtaç olduğu" anlamına gelen sıfat hangisidir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Ehad', 'Samed', 'Kadir', 'Rahman'],
        correctAnswer: 'Samed',
        rubricCriteria: ['Doğru seçenek (Samed): 10 Puan'],
        sampleHighAnswer: 'Samed',
        commonMistakes: 'Ehad (tek) ile Samed sıfatını karıştırmak.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'İhlas suresinde geçen "Samed" sıfatı bize ne anlatmaktadır?',
        category: 'bilgi',
        expectedKeyPoints: [
          'Her varlık Allah\'a muhtaçtır.',
          'Allah ise hiçbir şeye muhtaç değildir.'
        ],
        teacherFeedbackTip: 'Çok öz ve doğru bir açıklama yaptın!',
        difficulty: 'Orta',
        voicePrompt: 'İhlas suresindeki Samed sıfatı bize ne anlatmaktadır?'
      },
      {
        id: 2,
        question: 'Bir öğrencinin sınav başarısı için dua ederken aynı zamanda düzenli ders çalışması (fiili dua) neden gereklidir?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'İslam\'da önce elimizden gelen gayreti gösterip sonra sözlü dua ve tevekkül etmek esastır.'
        ],
        teacherFeedbackTip: 'Çaba ve dua dengesini çok güzel kurdun!',
        difficulty: 'Orta',
        voicePrompt: 'Sadece sözle dua etmek yerine neden çalışmamız da gerekir?'
      },
      {
        id: 3,
        question: 'Doğaya bakıp mevsimlerin düzenini gözlemlemek insana nasıl bir farkındalık (tefekkür) kazandırır?',
        category: 'yorum',
        expectedKeyPoints: [
          'Evrendeki düzenin bir Yaratıcı tarafından konulduğunu kavrar ve nimetlere şükür bilinci gelişir.'
        ],
        teacherFeedbackTip: 'Tefekkür ve şükür ilişkisini güzel açıkladın!',
        difficulty: 'Kolay',
        voicePrompt: 'Doğadaki düzeni düşünmek bize ne kazandırır?'
      }
    ]
  },

  {
    id: 'meb-5-din-2',
    gradeLevel: '5. Sınıf',
    subject: 'Din Kültürü ve Ahlak Bilgisi',
    examTerm: '1. Dönem 2. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 2. Senaryo (2. Ünite: Namaz İbadeti)',
    learningOutcomes: [
      'DKAB.5.2.1. Namaz ibadetinin anlamını ve insan davranışlarına etkilerini açıklar.',
      'DKAB.5.2.2. Abdestin alınışını ve namazın hazırlık (dış) ve kılınış (iç) şartlarını sıralar.',
      'DKAB.5.2.3. Tahiyyat duasını ve anlamını kavrar.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: 'Namazın dışındaki (hazırlık) şartlarından 4 tanesini maddeler halinde yazarak kısaca açıklayınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: '1. Hadesten Taharet (Abdest/boy abdesti almak), 2. Necasetten Taharet (Beden, elbise ve yerin temizliği), 3. Setr-i Avret (Örtünme), 4. İstikbal-i Kıble (Kabe\'ye yönelme), 5. Vakit, 6. Niyet.',
        rubricCriteria: [
          '4 şartın doğru adlandırılması ve açıklanması: 15 Puan'
        ],
        sampleHighAnswer: '1. Hadesten Taharet: Abdest veya gerektiğinde boy abdesti almak.\n2. Necasetten Taharet: Namaz kılınacak yerin, elbisenin ve bedenin maddi kirlerden temiz olması.\n3. İstikbal-i Kıble: Yüzünü Kabe yönüne dönmek.\n4. Vakit ve Niyet: Namazı vaktinde kılmak ve kalben niyet etmek.',
        commonMistakes: 'İçindeki şartları (Kıyam, Rükü, Secde) dışındaki şartlar bölümüne yazmak.'
      },
      {
        id: 2,
        question: 'Namazın içindeki (rükün) şartlardan "Kıyam", "Kıraat", "Rükû" ve "Secde" kavramlarını sırasıyla tanımlayınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Kıyam: Ayakta durmak. Kıraat: Kur\'an okumak. Rükû: Elleri dizlere koyarak eğilmek. Secde: Alnı, burnu, elleri, dizleri ve ayak uçlarını yere koymak.',
        rubricCriteria: [
          'Her 4 rüknün doğru tanımlanması: 4+4+4+3 = 15 Puan'
        ],
        sampleHighAnswer: '• Kıyam: Namazda ayakta durmaktır.\n• Kıraat: Ayaktayken Kur\'an-ı Kerim\'den ayet veya sure okumaktır.\n• Rükû: Elleri dizlere koyup sırtı düz tutarak eğilmektir.\n• Secde: Alın, burun, eller, dizler ve ayak parmaklarını yere koyarak Allah\'a en yakın olunan duruşu yapmaktır.',
        commonMistakes: 'Kıyam ile Kade-i Ahire (son oturuş) kavramlarını karıştırmak.'
      },
      {
        id: 3,
        question: 'Abdestin farzları kaç tanedir ve nelerdir? Sırasıyla yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Abdestin 4 farzı vardır: 1) Yüzü yıkamak, 2) Elleri dirseklerle beraber yıkamak, 3) Başın dörtte birini meshetmek, 4) Ayakları topuklarla beraber yıkamak.',
        rubricCriteria: [
          '4 farzın eksiksiz ve doğru sınırlarla (dirsekler, topuklar) yazılması: 15 Puan'
        ],
        sampleHighAnswer: 'Abdestin 4 farzı şunlardır:\n1. Yüzü yıkamak.\n2. Elleri ve kolları dirseklerle beraber yıkamak.\n3. Başın en az dörtte birini ıslak elle meshetmek.\n4. Ayakları topuk kemikleriyle beraber yıkamak.',
        commonMistakes: 'Ağza ve burna su vermeyi (sünnettir) abdestin farzları arasında saymak.'
      },
      {
        id: 4,
        question: 'Cuma namazı ile bayram namazları neden topluca kılınır? Toplu ibadetlerin sosyal dayanışmaya iki katkısını yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'İnsanları bir araya getirir, kardeşlik duygularını pekiştirir, birbirinin halini hatırını sormayı ve yardımlaşmayı sağlar.',
        rubricCriteria: [
          'Birinci sosyal katkı (kardeşlik/tanışma): 7 Puan',
          'İkinci sosyal katkı (yardımlaşma/birlik duygusu): 8 Puan'
        ],
        sampleHighAnswer: '1. Aynı safta omuz omuza durmak insanlar arasında eşitlik ve kardeşlik bağını güçlendirir.\n2. Mahalle sakinleri birbirinin halini hatırını sorar; ihtiyaç sahiplerine yardım etme ve bayramlaşma fırsatı doğar.',
        commonMistakes: 'Sadece vakit bilgisini yazıp sosyal faydaya değinmemek.'
      },
      {
        id: 5,
        question: 'Sabah namazı sünneti ve farzı ile birlikte toplam kaç rekattır? Sırasıyla yazınız.',
        points: 10,
        type: 'short_answer',
        correctAnswer: 'Toplam 4 rekattır: 2 rekat sünnet ve 2 rekat farz.',
        rubricCriteria: ['Toplam 4 rekat (2 sünnet + 2 farz): 10 Puan'],
        sampleHighAnswer: 'Sabah namazı 2 rekat sünnet ve 2 rekat farz olmak üzere toplam 4 rekattır.',
        commonMistakes: 'Sünneti veya farzı yanlış saymak.'
      },
      {
        id: 6,
        question: 'Namazın içindeki şartlardan "ayakta durmak" anlamına gelen kavram hangisidir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Kıyam', 'Rükû', 'Secde', 'Kıraat'],
        correctAnswer: 'Kıyam',
        rubricCriteria: ['Doğru seçenek (Kıyam): 10 Puan'],
        sampleHighAnswer: 'Kıyam',
        commonMistakes: 'Kıyam ile kıraati (okumak) karıştırmak.'
      },
      {
        id: 7,
        question: 'Aşağıdakilerden hangisi namazın dışındaki (hazırlık) şartlarından biridir?',
        points: 10,
        type: 'multiple_choice',
        options: ['İftitah tekbiri', 'Kıraat', 'İstikbal-i Kıble', 'Secde'],
        correctAnswer: 'İstikbal-i Kıble',
        rubricCriteria: ['Doğru seçenek (İstikbal-i Kıble): 10 Puan'],
        sampleHighAnswer: 'İstikbal-i Kıble (Kâbe\'ye yönelmek).',
        commonMistakes: 'İftitah tekbirini dış şartlardan sanmak.'
      },
      {
        id: 8,
        question: 'Aşağıdakilerden hangisi abdestin dört farzından biridir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Ağza su vermek', 'Burna su vermek', 'Yüzü yıkamak', 'Kulakları meshetmek'],
        correctAnswer: 'Yüzü yıkamak',
        rubricCriteria: ['Doğru seçenek (Yüzü yıkamak): 10 Puan'],
        sampleHighAnswer: 'Yüzü yıkamak',
        commonMistakes: 'Sünnet olan eylemleri farz sanmak.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Namaz ibadeti bir öğrencinin günlük hayatında zaman yönetimi ve temizlik alışkanlığına nasıl katkı sağlar?',
        category: 'yorum',
        expectedKeyPoints: [
          'Günde beş vakit abdest almak düzenli temizlik alışkanlığı kazandırır.',
          'Vakitlere uymak planlı ve disiplinli yaşamayı öğretir.'
        ],
        teacherFeedbackTip: 'İbadetlerin hayatımıza kattığı düzen ve temizlik değerini çok güzel açıkladın.',
        difficulty: 'Kolay',
        voicePrompt: 'Namaz ibadeti zaman yönetimi ve temizliğe nasıl katkı sağlar?'
      },
      {
        id: 2,
        question: 'Tahiyyat duasında selam verdiğimiz ve salatü selam getirdiğimiz peygamber kimdir?',
        category: 'bilgi',
        expectedKeyPoints: [
          'Peygamberimiz Hz. Muhammed\'e (s.a.v.) ve salih kullara selam gönderilir.'
        ],
        teacherFeedbackTip: 'Tahiyyat duasının anlamını çok iyi kavramışsın!',
        difficulty: 'Kolay',
        voicePrompt: 'Tahiyyat duasında kime selam ve dua edilir?'
      },
      {
        id: 3,
        question: 'Namazda "Kıraat" ne anlama gelir ve bu sırada hangi sureyi her rekatta mutlaka okuruz?',
        category: 'bilgi',
        expectedKeyPoints: [
          'Kıraat Kur\'an okumak demektir.',
          'Her rekatta Fatiha Suresini okuruz.'
        ],
        teacherFeedbackTip: 'Namazın rükünlerini çok net biliyorsun!',
        difficulty: 'Kolay',
        voicePrompt: 'Kıraat nedir ve namazın her rekatında hangi sure okunur?'
      }
    ]
  },

  // =========================================================================
  // 7. 5. SINIF BİLİŞİM TEKNOLOJİLERİ VE YAZILIM — 1. DÖNEM 1. & 2. YAZILI
  // =========================================================================
  {
    id: 'meb-5-bilisim-1',
    gradeLevel: '5. Sınıf',
    subject: 'Bilişim Teknolojileri ve Yazılım',
    examTerm: '1. Dönem 1. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 1. Senaryo (1. Ünite: Bilişim Etiği, Dijital Vatandaşlık & Donanım-Yazılım)',
    learningOutcomes: [
      'BT.5.1.1. Bilişim teknolojilerinin günlük yaşamdaki yerini ve dijital vatandaşlık sorumluluklarını açıklar.',
      'BT.5.1.2. İnternet etiği, siber zorbalık ve güçlü parola oluşturma kurallarını uygular.',
      'BT.5.2.1. Bilgisayarın donanım (giriş-çıkış-depolama) ve yazılım bileşenlerini sınıflandırır.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: 'Güçlü ve güvenli bir parola oluştururken dikkat edilmesi gereken 4 temel kuralı yazınız ve bu kurallara uyan örnek bir güçlü parola yapısı gösteriniz.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'En az 8 karakter olmalı; büyük harf, küçük harf, rakam ve özel sembol içermeli; kişisel bilgiler (doğum tarihi/ad) kullanılmamalıdır. Örnek: Egitim#2026!',
        rubricCriteria: [
          '4 güvenlik kuralının doğru yazılması: 10 Puan',
          'Geçerli örnek parola yazımı: 5 Puan'
        ],
        sampleHighAnswer: '1. En az 8-12 karakter uzunluğunda olmalıdır.\n2. Büyük harf, küçük harf, rakam ve özel sembol (!, #, @) içermelidir.\n3. Doğum tarihi, ad-soyad veya 123456 gibi tahmin edilebilir bilgiler olmamalıdır.\n4. Farklı hesaplarda aynı parola kullanılmamalıdır.\nÖrnek: Kitap*58Okul!',
        commonMistakes: 'Örnek olarak "Adim1234" gibi kişisel bilgi içeren zayıf şifre yazmak.'
      },
      {
        id: 2,
        question: 'Siber zorbalık nedir? Bir arkadaşınız internette siber zorbalığa maruz kalırsa izlemesi gereken iki doğru adımı yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Siber zorbalık dijital ortamlarda başkalarına kasıtlı zarar verme/hakaret etme davranışıdır. Adımlar: Karşılık vermeyip kanıt (ekran görüntüsü) almak, kullanıcıyı engellemek ve durumu güvendiği bir yetişkin/öğretmenle paylaşmak.',
        rubricCriteria: [
          'Siber zorbalığın doğru tanımı: 6 Puan',
          'İki doğru korunma adımının yazılması: 9 Puan'
        ],
        sampleHighAnswer: 'Siber zorbalık; internet, sosyal medya veya oyunlar üzerinden bir kişiye kasıtlı olarak rahatsızlık vermek, hakaret etmek veya tehdit etmektir.\nYapılması Gerekenler:\n1. Zorbalık yapan kişiyle tartışmaya girmeden mesajların ekran görüntüsünü alıp kişiyi engellemek/şikayet etmek.\n2. Durumu hemen anne-baba, okul rehber öğretmeni veya güvendiği bir yetişkinle paylaşmak.',
        commonMistakes: 'Zorbaya aynı sertlikte küfür veya hakaretle karşılık vermeyi önermek.'
      },
      {
        id: 3,
        question: 'Bilgisayardaki donanım birimlerini "Giriş Birimleri" ve "Çıkış Birimleri" olarak ayırıp her gruba üçer örnek yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Giriş: Klavye, fare, mikrofon (veya kamera/tarayıcı). Çıkış: Monitör (ekran), yazıcı, hoparlör.',
        rubricCriteria: [
          '3 doğru giriş birimi: 7 Puan',
          '3 doğru çıkış birimi: 8 Puan'
        ],
        sampleHighAnswer: 'Giriş Birimleri (Veri girer): Klavye, Fare, Mikrofon (veya Web Kamerası).\nÇıkış Birimleri (Sonuç verir): Monitör, Yazıcı, Hoparlör (veya Projeksiyon).',
        commonMistakes: 'Yazıcıyı giriş birimi ya da mikrofonu çıkış birimi grubuna yazmak.'
      },
      {
        id: 4,
        question: 'Sistem yazılımı (işletim sistemi) ile uygulama yazılımı arasındaki farkı birer örnekle açıklayınız. Dosya uzantısı ne işe yarar? (.pdf ve .png uzantılarının türünü yazınız).',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Sistem yazılımı donanımı yönetir (Windows, Linux, macOS); uygulama yazılımı kullanıcıya özel iş yaptırır (Word, Paint, Scratch). Uzantı dosyanın türünü belirler (.pdf belge, .png görsel).',
        rubricCriteria: [
          'Yazılım türlerinin farkı ve örnekleri: 8 Puan',
          'Dosya uzantısı tanımı ile .pdf / .png açıklaması: 7 Puan'
        ],
        sampleHighAnswer: 'Sistem Yazılımı (İşletim Sistemi): Bilgisayar donanımlarını yöneten temel yazılımdır (Örn: Windows, Pardus).\nUygulama Yazılımı: Belirli bir görevi yapmak için kurulan programlardır (Örn: Scratch, Word).\nDosya Uzantısı: Dosyanın hangi tür veri içerdiğini ve hangi programla açılacağını belirler. ".pdf" taşınabilir belge dosyasıdır, ".png" resim/görsel dosyasıdır.',
        commonMistakes: 'RAM veya işlemciyi yazılım sanmak.'
      },
      {
        id: 5,
        question: 'Bilgisayar verilerini kalıcı olarak saklayan depolama birimlerinden iki tanesini yazınız.',
        points: 10,
        type: 'short_answer',
        correctAnswer: 'Sabit disk (SSD / HDD) ve USB flash bellek (veya hafıza kartı).',
        rubricCriteria: ['2 doğru kalıcı depolama birimi: 10 Puan'],
        sampleHighAnswer: '1. SSD / Sabit Disk  2. USB Bellek (veya SD Hafıza Kartı).',
        commonMistakes: 'Geçici bellek olan RAM\'i kalıcı depolama yazmak.'
      },
      {
        id: 6,
        question: 'Aşağıdaki donanım birimlerinden hangisi bir ÇIKIŞ birimidir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Klavye', 'Fare', 'Mikrofon', 'Yazıcı'],
        correctAnswer: 'Yazıcı',
        rubricCriteria: ['Doğru seçenek (Yazıcı): 10 Puan'],
        sampleHighAnswer: 'Yazıcı (bilgisayardaki belgeyi kağıda aktarır).',
        commonMistakes: 'Mikrofonu çıkış birimi sanmak.'
      },
      {
        id: 7,
        question: 'Aşağıdaki parolalardan hangisi siber güvenlik açısından en güçlüdür?',
        points: 10,
        type: 'multiple_choice',
        options: ['12345678', 'ahmet2015', 'Mavi#Kus74!', 'okulnumaram'],
        correctAnswer: 'Mavi#Kus74!',
        rubricCriteria: ['Doğru seçenek (Mavi#Kus74!): 10 Puan'],
        sampleHighAnswer: 'Mavi#Kus74!',
        commonMistakes: 'Sadece harf veya doğum yılı içeren şifreyi seçmek.'
      },
      {
        id: 8,
        question: 'Bir belge adının sonundaki ".pdf" eki neyi ifade eder?',
        points: 10,
        type: 'multiple_choice',
        options: [
          'Ekran parlaklık ayarını',
          'Dosyanın türünü (dosya uzantısını)',
          'Bilgisayarın internet hızını',
          'Klavye dil düzenini'
        ],
        correctAnswer: 'Dosyanın türünü (dosya uzantısını)',
        rubricCriteria: ['Doğru seçenek: 10 Puan'],
        sampleHighAnswer: 'Dosyanın türünü (dosya uzantısını)',
        commonMistakes: 'Dosya uzantısını dosya boyutu sanmak.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'İnternette bulduğumuz her bilgiyi ve görseli kaynak göstermeden ödevimizde kullanmamız neden etik değildir?',
        category: 'yorum',
        expectedKeyPoints: [
          'Telif hakları ve fikri mülkiyet emeğe saygıyı gerektirir.',
          'Kaynak göstermek bilimsel dürüstlüktür ve intihali önler.'
        ],
        teacherFeedbackTip: 'Dijital vatandaşlık ve telif bilincin mükemmel!',
        difficulty: 'Kolay',
        voicePrompt: 'İnternetteki bilgileri kaynak göstermeden kullanmak neden etik değildir?'
      },
      {
        id: 2,
        question: 'Bilgisayar ekranına uzun süre bakarken göz ve duruş sağlığımızı korumak için nelere dikkat etmeliyiz?',
        category: 'bilgi',
        expectedKeyPoints: [
          'Dik oturmak, ekranı göz hizasında ve uygun mesafede tutmak.',
          '20 dakikada bir ara verip gözleri dinlendirmek.'
        ],
        teacherFeedbackTip: 'Ergonomi kurallarını çok güzel özetledin!',
        difficulty: 'Kolay',
        voicePrompt: 'Bilgisayar kullanırken ergonomi kuralları nelerdir?'
      },
      {
        id: 3,
        question: 'Dijital ayak izi nedir ve gelecekte bizi nasıl etkileyebilir?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'İnternette bıraktığımız yorum, paylaşım ve arama geçmişlerinin tümüdür.',
          'Paylaştığımız her şey kalıcı olabileceği için saygılı ve güvenli davranmalıyız.'
        ],
        teacherFeedbackTip: 'Dijital ayak izi bilincin çok yüksek!',
        difficulty: 'Orta',
        voicePrompt: 'Dijital ayak izi nedir ve neden önemlidir?'
      }
    ]
  },

  {
    id: 'meb-5-bilisim-2',
    gradeLevel: '5. Sınıf',
    subject: 'Bilişim Teknolojileri ve Yazılım',
    examTerm: '1. Dönem 2. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 2. Senaryo (3. Ünite: Problem Çözme, Algoritma, Akış Şemaları & Blok Kodlama)',
    learningOutcomes: [
      'BT.5.3.1. Günlük hayat problemlerini analiz ederek adım adım algoritma oluşturur.',
      'BT.5.3.2. Akış şeması sembollerini (Başla/Bitir, İşlem, Karar, Girdi/Çıktı) kullanır.',
      'BT.5.3.3. Sabit ve değişken kavramlarını ayırt eder, döngü ve koşul yapılarıyla algoritma kurar.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: 'Algoritma nedir? Bir öğrencinin sabah uyanıp okula gitmek için hazırlık yapmasını anlatan en az 6 adımlı sıralı bir algoritma yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Algoritma bir problemi çözmek için izlenen mantıklı, net ve sıralı adımlar bütünüdür. 1. Başla, 2. Uyan, 3. Yüzünü yıka, 4. Kahvaltı yap, 5. Okul kıyafetlerini giy ve çantanı al, 6. Evden çık, 7. Bitir.',
        rubricCriteria: [
          'Algoritmanın doğru tanımı: 5 Puan',
          'Başla-Bitir adımlarının ve mantıklı sıranın kurulması: 10 Puan'
        ],
        sampleHighAnswer: 'Algoritma: Bir işi tamamlamak veya bir sorunu çözmek için tasarlanan, başı ve sonu belli, sıralı işlem adımlarıdır.\n1. Başla\n2. Saatin alarmıyla uyan\n3. Elini yüzünü yıka\n4. Kahvaltını yap\n5. Okul kıyafetini giy ve çantanı kontrol et\n6. Okula gitmek üzere evden çık\n7. Bitir',
        commonMistakes: 'Algoritmada "Başla" ve "Bitir" adımlarını yazmayı unutmak.'
      },
      {
        id: 2,
        question: 'Akış şemalarında kullanılan Elips (Oval), Dikdörtgen, Baklava (Eşkenar Dörtgen) ve Paralelkenar şekillerinin görevlerini yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Elips: Başla/Bitir. Dikdörtgen: İşlem. Baklava: Karar/Koşul (Evet-Hayır). Paralelkenar: Veri Giriş-Çıkış.',
        rubricCriteria: [
          'Her 4 sembolün doğru görevi: 4+4+4+3 = 15 Puan'
        ],
        sampleHighAnswer: '• Elips (Oval): Algoritmanın Başla ve Bitir noktalarını gösterir.\n• Dikdörtgen: Hesaplama, atama gibi işlem adımlarını gösterir.\n• Baklava (Eşkenar Dörtgen): Koşul ve karar (Evet/Hayır) kontrolü yapar.\n• Paralelkenar: Kullanıcıdan veri girişi veya ekrana çıktı vermeyi gösterir.',
        commonMistakes: 'Karar sembolünü dikdörtgenle karıştırmak.'
      },
      {
        id: 3,
        question: 'Klavyeden girilen iki sayının ortalamasını hesaplayıp sonucu ekranda gösteren algoritmayı adım adım yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: '1. Başla 2. Birinci sayıyı (A) oku 3. İkinci sayıyı (B) oku 4. Toplam = A + B 5. Ortalama = Toplam / 2 6. Ortalamayı ekrana yaz 7. Bitir.',
        rubricCriteria: [
          'Girdi adımları (A ve B sayılarının okunması): 5 Puan',
          'Toplama ve 2\'ye bölme formülü: 6 Puan',
          'Çıktı yazdırma ve Başla/Bitir uyumu: 4 Puan'
        ],
        sampleHighAnswer: '1. Başla\n2. 1. sayıyı gir (Sayi1)\n3. 2. sayıyı gir (Sayi2)\n4. Toplam = Sayi1 + Sayi2\n5. Ortalama = Toplam / 2\n6. Ortalama değerini ekrana yazdır\n7. Bitir',
        commonMistakes: 'Parantezsiz şekilde Sayi1 + Sayi2 / 2 yazarak işlem önceliği hatası yapmak.'
      },
      {
        id: 4,
        question: 'Programlamada "Sabit" ve "Değişken" kavramlarını tanımlayıp bir oyun projesi için iki değişken (örneğin puan, can) ve bir sabit (örneğin pi sayısı) örneği veriniz.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Değişken program çalışırken değeri değişebilen veri alanıdır (skor, kalan süre). Sabit ise program boyunca aynı kalan değerdir (pi=3.14, başlangıç hızı sınırı).',
        rubricCriteria: [
          'Sabit ve değişken tanımlarının doğruluğu: 8 Puan',
          'Oyun projesi üzerinden geçerli örnekler: 7 Puan'
        ],
        sampleHighAnswer: 'Değişken: Program çalışırken içeriğindeki değer artabilen veya azalabilen hafıza alanıdır. Örnek: Oyun skoru (puan), kalan can sayısı.\nSabit: Programın başından sonuna kadar değeri hiç değişmeyen veridir. Örnek: Pi sayısı (3.14) veya yerçekimi katsayısı.',
        commonMistakes: 'Oyundaki sürekli değişen skoru sabit sanmak.'
      },
      {
        id: 5,
        question: 'Bir algoritmada tekrar eden adımları kısaltmak için kullanılan kontrol yapısının adı nedir? Kısaca açıklayınız.',
        points: 10,
        type: 'short_answer',
        correctAnswer: 'Döngü (Tekrarla) yapısı; belirlenen koşul veya sayı kadar komutların tekrar çalışmasını sağlar.',
        rubricCriteria: ['Döngü adı (5 Puan) ve görevi (5 Puan)'],
        sampleHighAnswer: 'Döngü (tekrarla) yapısıdır; aynı komutu defalarca yazmak yerine tek blokta tekrar ettirir.',
        commonMistakes: 'Koşul (Eğer) yapısı ile döngüyü karıştırmak.'
      },
      {
        id: 6,
        question: 'Akış şemalarında "Karar / Koşul (Evet - Hayır)" kontrolü yapmak için hangi şekil kullanılır?',
        points: 10,
        type: 'multiple_choice',
        options: ['Elips', 'Dikdörtgen', 'Baklava (Eşkenar Dörtgen)', 'Daire'],
        correctAnswer: 'Baklava (Eşkenar Dörtgen)',
        rubricCriteria: ['Doğru seçenek (Baklava (Eşkenar Dörtgen)): 10 Puan'],
        sampleHighAnswer: 'Baklava (Eşkenar Dörtgen)',
        commonMistakes: 'Dikdörtgeni karar şekli sanmak.'
      },
      {
        id: 7,
        question: 'Akış şemasında algoritmayı BAŞLATMAK ve BİTİRMEK için kullanılan sembol hangisidir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Elips (Oval)', 'Paralelkenar', 'Üçgen', 'Kare'],
        correctAnswer: 'Elips (Oval)',
        rubricCriteria: ['Doğru seçenek (Elips (Oval)): 10 Puan'],
        sampleHighAnswer: 'Elips (Oval)',
        commonMistakes: 'Paralelkenarı başlangıç sembolü sanmak.'
      },
      {
        id: 8,
        question: 'Bir oyunda oyuncunun topladığı puanın sürekli değişerek saklanması bellekte hangi yapıyla sağlanır?',
        points: 10,
        type: 'multiple_choice',
        options: ['Sabit', 'Değişken', 'Yazıcı', 'Tarayıcı'],
        correctAnswer: 'Değişken',
        rubricCriteria: ['Doğru seçenek (Değişken): 10 Puan'],
        sampleHighAnswer: 'Değişken',
        commonMistakes: 'Değeri değişen veriyi sabit sanmak.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Bir robotu bir kare şekli çizmesi için programlarken aynı kodları 4 kez alt alta yazmak yerine neden "döngü" kullanırız?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Kod tekrarını önler ve programı kısaltır.',
          'Hata yapma ihtimalini azaltır, okumayı ve güncellemeyi kolaylaştırır.'
        ],
        teacherFeedbackTip: 'Tam bir yazılımcı refleksi! Temiz kod ve döngü mantığını harika açıkladın.',
        difficulty: 'Kolay',
        voicePrompt: 'Bir kare çizdirirken neden dört kez yazmak yerine döngü kullanırız?'
      },
      {
        id: 2,
        question: 'Günlük hayattan "Eğer ... ise ... değilse ..." koşul cümlesine bir örnek verebilir misin?',
        category: 'yorum',
        expectedKeyPoints: [
          'Eğer hava yağmurlu ise şemsiye al, değilse güneş gözlüğü tak.'
        ],
        teacherFeedbackTip: 'Koşul mantığını günlük yaşama mükemmel uyarladın!',
        difficulty: 'Kolay',
        voicePrompt: 'Günlük hayattan Eğer-Değilse koşuluna bir örnek verir misin?'
      },
      {
        id: 3,
        question: 'Büyük bir problemi küçük parçalara bölerek (ayrıştırma) çözmek bize nasıl kolaylık sağlar?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Karmaşık sorunlar yönetilebilir adımlara ayrılır ve hata bulmak kolaylaşır.'
        ],
        teacherFeedbackTip: 'Bilgi işlemsel düşünme becerin çok güçlü!',
        difficulty: 'Orta',
        voicePrompt: 'Büyük bir problemi küçük adımlara bölmenin faydası nedir?'
      }
    ]
  },

  // =========================================================================
  // 8. SINIF (LGS) — TÜRKÇE & MATEMATİK ÖRNEK ORTAK YAZILILAR
  // =========================================================================
  {
    id: 'meb-8-turkce-1',
    gradeLevel: '8. Sınıf (LGS)',
    subject: 'Türkçe',
    examTerm: '1. Dönem 1. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB LGS Ortak Yazılı Senaryosu (Metin Tahlili & Fiilimsiler)',
    learningOutcomes: [
      'T.8.1.2. Fiilimsilerin cümledeki işlevlerini fark eder.',
      'T.8.3.18. Metindeki ana fikir ve yardımcı fikirleri belirler.',
      'T.8.3.26. Metin türlerini ayırt eder (Deneme, Makale, Fıkra).',
      'T.8.4.16. Yazdıklarını yazım ve noktalama kuralları bakımından gözden geçirir.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: '"Yağmur dindiğinde ıslak sokaklarda yürümek, geçmiş günleri anımsayan bir şaire sonsuz ilham verir." cümlesindeki fiilimsileri (eylemsileri) bularak türlerini (isim-fiil, sıfat-fiil, zarf-fiil) yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'dindiğinde (zarf-fiil), yürümek (isim-fiil), anımsayan (sıfat-fiil)',
        rubricCriteria: [
          '"dindiğinde" zarf-fiil (zarf fiil eki: -dığında/-diğinde): 5 Puan',
          '"yürümek" isim-fiil (ek: -mak/-mek): 5 Puan',
          '"anımsayan" sıfat-fiil (ek: -an/-en): 5 Puan'
        ],
        sampleHighAnswer: '1. dindiğinde -> Zarf-fiil (-diğinde ekiyle zaman bildirir)\n2. yürümek -> İsim-fiil (-mek eki almıştır)\n3. anımsayan -> Sıfat-fiil (-an ekiyle şair ismini nitelemiştir)',
        commonMistakes: '"verir" çekimli fiilini fiilimsiyle karıştırmak veya eklerin türlerini birbirine karıştırmak.'
      },
      {
        id: 2,
        question: 'Bir köşe yazısı (fıkra) ile makale arasındaki en belirgin iki farkı dil, anlatım ve kanıtlama ihtiyacı bakımından yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Makale nesneldir, bilimsel verilerle kanıtlama amacı taşır, ciddi bir üslubu vardır. Fıkra (köşe yazısı) ise özneldir, kanıtlama amacı yoktur, yazar samimi ve akıcı bir dille güncel konuları işler.',
        rubricCriteria: [
          'Makalede kanıtlama ve nesnellik vurgusu: 8 Puan',
          'Fıkrada öznellik, güncellik ve samimi dil vurgusu: 7 Puan'
        ],
        sampleHighAnswer: '1. Kanıtlama Zorunluluğu: Makalede yazar öne sürdüğü iddiayı istatistik veya deneylerle kanıtlamak zorundadır; fıkrada ise kanıtlama kaygısı yoktur.\n2. Dil ve Üslup: Makale nesnel ve akademik bir dille yazılırken, fıkra samimi, konuşma havasında ve öznel bir dille kaleme alınır.',
        commonMistakes: 'Fıkrayı Nasreddin Hoca fıkraları (mizahi hikayeler) ile karıştırmak.'
      },
      {
        id: 3,
        question: '"Sanatçı, fildişi kulesine çekilip topluma sırtını dönemez; aksi halde ürettiği eserler soğuk bir taş parçasından farksız olur." sözünden hareketle sanatçının toplumsal sorumluluğu üzerine 4-5 cümlelik düşünce paragrafı yazınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Sanatçının toplumdan kopmaması, halkın duygularına ve sorunlarına ayna tutması gerektiği ifade edilmelidir.',
        rubricCriteria: [
          'Düşüncenin tutarlılığı ve temaya uygunluk: 6 Puan',
          'Cümle yapıları ve kelime zenginliği: 5 Puan',
          'Yazım ve noktalama kurallarına uyum: 4 Puan'
        ],
        sampleHighAnswer: 'Gerçek bir sanatçı, içinde yaşadığı toplumun sevinçlerini ve acılarını yüreğinde hisseden kişidir. Fildişi kule olarak nitelendirilen soyut ve izole dünyalarda üretilen eserler, halkın ruhuna dokunamaz. Sanat, insanla buluştuğu ve toplumsal meselelere ışık tuttuğu ölçüde ölümsüzleşir.',
        commonMistakes: 'Tekrar eden sığ cümleler kurmak ve paragraf bütünlüğünü sağlayamamak.'
      },
      {
        id: 4,
        question: 'Aşağıdaki cümlede geçen yazım yanlışlarını bularak cümlenin doğru halini yeniden yazınız:\n"24 kasım 1928 de TBMM\'nin başöğretmenlik unvanını kabul eden Mustafa Kemal Atatürk, türkçe\'nin gelişimine büyük önem vermiştir."',
        points: 15,
        type: 'open_ended',
        correctAnswer: '"24 Kasım 1928\'de TBMM\'nin başöğretmenlik unvanını kabul eden Mustafa Kemal Atatürk, Türkçenin gelişimine büyük önem vermiştir."',
        rubricCriteria: [
          'Kasım kelimesinin büyük yazılması: 4 Puan',
          '1928\'de kesme işareti ve sertleşme kuralı: 4 Puan',
          'Türkçenin kelimesinde kesme işaretinin kaldırılması: 7 Puan'
        ],
        sampleHighAnswer: 'Doğru Hali: "24 Kasım 1928\'de TBMM\'nin başöğretmenlik unvanını kabul eden Mustafa Kemal Atatürk, Türkçenin gelişimine büyük önem vermiştir."',
        commonMistakes: 'Türkçenin sözcüğünde kesme işareti kullanmak.'
      },
      {
        id: 5,
        question: '"Koşa koşa okulun bahçesine girdi." cümlesindeki ikilemeyi oluşturan fiilimsilerin türünü yazınız.',
        points: 10,
        type: 'short_answer',
        correctAnswer: 'Zarf-fiil (bağ-fiil / ulaç); "-a / -e" zarf-fiil eki ile durum bildirmiştir.',
        rubricCriteria: ['Zarf-fiil türü ve "-a" eki açıklaması: 10 Puan'],
        sampleHighAnswer: 'Zarf-fiildir (-a ... -a ekiyle durum zarfı görevi kazanmıştır).',
        commonMistakes: 'İkilemeyi sıfat-fiil sanmak.'
      },
      {
        id: 6,
        question: 'Aşağıdaki cümlelerin hangisinde sıfat-fiil (ortaç) kullanılmıştır?',
        points: 10,
        type: 'multiple_choice',
        options: [
          'Eve gelince hemen ders çalışmaya başladı.',
          'Çalışan öğrenci emeğinin karşılığını mutlaka alır.',
          'Kitap okumak ufkumuzu her zaman genişletir.',
          'Gülerek yanımıza doğru yaklaştı.'
        ],
        correctAnswer: 'Çalışan öğrenci emeğinin karşılığını mutlaka alır.',
        rubricCriteria: ['Doğru seçenek ("Çalışan öğrenci"): 10 Puan'],
        sampleHighAnswer: 'Çalışan öğrenci emeğinin karşılığını mutlaka alır.',
        commonMistakes: 'İsim-fiil (-mak) ile sıfat-fiili (-an) karıştırmak.'
      },
      {
        id: 7,
        question: 'Yazarın kendi düşüncelerini kanıtlama kaygısı taşımadan, okuyucuyla sohbet eder gibi kaleme aldığı öznel metin türü hangisidir?',
        points: 10,
        type: 'multiple_choice',
        options: ['Makale', 'Deneme', 'Haber Yazısı', 'Tutanak'],
        correctAnswer: 'Deneme',
        rubricCriteria: ['Doğru seçenek (Deneme): 10 Puan'],
        sampleHighAnswer: 'Deneme',
        commonMistakes: 'Bilimsel kanıt gerektiren makale ile karıştırmak.'
      },
      {
        id: 8,
        question: 'Aşağıdaki cümlelerin hangisinde yazım yanlışı vardır?',
        points: 10,
        type: 'multiple_choice',
        options: [
          'Türkçenin zengin bir söz varlığı vardır.',
          '19 Mayıs 1919’da Samsun’a ayak bastı.',
          'TBMM’de önemli eğitim kararları alındı.',
          'Türkçe’nin kurallarını doğru öğrenmeliyiz.'
        ],
        correctAnswer: 'Türkçe’nin kurallarını doğru öğrenmeliyiz.',
        rubricCriteria: ['Doğru seçenek ("Türkçe’nin" yapım eki sonrası kesme konmaz): 10 Puan'],
        sampleHighAnswer: 'Türkçe’nin kurallarını doğru öğrenmeliyiz. (Doğrusu: Türkçenin).',
        commonMistakes: 'Özel ada gelen yapım eki (-çe) sonrası çekim ekinin kesme ile ayrıldığını sanmak.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Bize bir paragrafta "ana düşünce" ile "konu" arasındaki farkı tek bir cümleyle özetleyebilir misin?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Konu metinde neyin anlatıldığıdır.',
          'Ana fikir ise yazarın okuyucuya vermek istediği temel mesajdır.'
        ],
        teacherFeedbackTip: 'Harika bir ayrım yaptın!',
        difficulty: 'Kolay',
        voicePrompt: 'Bir paragrafta ana düşünce ile konu arasındaki farkı nasıl açıklarsın?'
      },
      {
        id: 2,
        question: 'Bir sözcüğün fiilimsi mi yoksa çekimli fiil mi olduğunu cümlede nasıl ayırt edersin?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Çekimli fiil kip ve kişi eki alır ve genellikle yüklem olur.',
          'Fiilimsi ise isim, sıfat veya zarf görevinde yan cümlecik kurar.'
        ],
        teacherFeedbackTip: 'LGS dil bilgisinin temel kuralını çok iyi kavramışsın!',
        difficulty: 'Orta',
        voicePrompt: 'Fiilimsi ile çekimli fiili nasıl ayırt edersin?'
      },
      {
        id: 3,
        question: 'Yapım eki almış özel adlara (örneğin Türkçe, İstanbullu) gelen çekim ekleri neden kesme işaretiyle ayrılmaz?',
        category: 'bilgi',
        expectedKeyPoints: [
          'TDK kuralına göre özel adlara yapım eki geldikten sonra gelen çekim ekleri de kesme işaretiyle ayrılmaz.'
        ],
        teacherFeedbackTip: 'LGS yazım kurallarının en kritik maddesini tam bildin!',
        difficulty: 'Orta',
        voicePrompt: 'Türkçenin sözcüğü neden kesme işareti olmadan yazılır?'
      }
    ]
  },

  {
    id: 'meb-8-mat-1',
    gradeLevel: '8. Sınıf (LGS)',
    subject: 'Matematik',
    examTerm: '1. Dönem 2. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB LGS Ortak Yazılı Senaryosu (Çarpanlar-Katlar, Üslü İfadeler, Kareköklü İfadeler)',
    learningOutcomes: [
      'M.8.1.1.2. İki doğal sayının EBOB ve EKOK\'unu hesaplar, problemleri çözer.',
      'M.8.1.2.2. Üslü ifadelerle çarpma ve bölme kurallarını uygular.',
      'M.8.1.3.3. Kareköklü bir ifadeyi a√b biçiminde yazar ve karşılaştırır.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: 'Kenar uzunlukları 48 m ve 60 m olan dikdörtgen şeklindeki bir tarlanın etrafına ve köşelerine eşit aralıklarla en az kaç ağaç dikilebilir?',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'EBOB(48,60) = 12 m. Çevre = 2×(48+60) = 216 m. Ağaç sayısı = 216 ÷ 12 = 18 ağaç.',
        rubricCriteria: [
          'EBOB(48,60) = 12 bulunması: 7 Puan',
          'Çevre / EBOB = 18 ağaç sonucunun bulunması: 8 Puan'
        ],
        sampleHighAnswer: 'Aralıkların en büyük olması için EBOB(48, 60) = 12 m bulunur.\nTarlanın çevresi = 2 × (48 + 60) = 216 m.\nGerekli ağaç sayısı = 216 ÷ 12 = 18 ağaç.',
        commonMistakes: 'EBOB yerine EKOK almak veya dikdörtgen çevresinde 2 ile çarpmayı unutmak.'
      },
      {
        id: 2,
        question: '(8⁴ × 4⁻²) / 2⁵ işleminin sonucunu 2\'nin kuvveti biçiminde yazarak bulunuz.',
        points: 15,
        type: 'open_ended',
        correctAnswer: '8⁴ = 2¹², 4⁻² = 2⁻⁴. Pay = 2⁸. 2⁸ / 2⁵ = 2³ = 8.',
        rubricCriteria: [
          'Tabanların 2\'ye çevrilmesi: 8 Puan',
          'Üs toplama/çıkarma ile 2³ = 8 bulunması: 7 Puan'
        ],
        sampleHighAnswer: '8⁴ = (2³)⁴ = 2¹²\n4⁻² = (2²)⁻² = 2⁻⁴\nPay = 2¹² × 2⁻⁴ = 2⁸\nSonuç = 2⁸ / 2⁵ = 2³ = 8.',
        commonMistakes: 'Bölme işleminde paydadaki üssü çıkarırken işaret hatası yapmak.'
      },
      {
        id: 3,
        question: '√75 + √48 - √12 işleminin sonucunu a√b biçiminde hesaplayınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: '5√3 + 4√3 - 2√3 = 7√3.',
        rubricCriteria: [
          'Karekök dışına çıkarma (5√3, 4√3, 2√3): 9 Puan',
          'Katsayı toplama/çıkarma (7√3): 6 Puan'
        ],
        sampleHighAnswer: '√75 = 5√3\n√48 = 4√3\n√12 = 2√3\n5√3 + 4√3 - 2√3 = (5 + 4 - 2)√3 = 7√3.',
        commonMistakes: 'Kök içindeki sayıları doğrudan toplayıp √111 yazmak.'
      },
      {
        id: 4,
        question: 'Alanı 180 cm² olan bir karenin bir kenar uzunluğu hangi iki ardışık doğal sayı arasındadır? Hangisine daha yakındır?',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'Kenar = √180. 13²=169 ve 14²=196 olduğundan 13 ile 14 arasındadır ve 13\'e (180-169=11) 14\'ten (196-180=16) daha yakındır.',
        rubricCriteria: [
          'Tam kare sınırların (169 ve 196) tespiti: 9 Puan',
          '13\'e daha yakın olduğunun kanıtlanması: 6 Puan'
        ],
        sampleHighAnswer: 'Bir kenar = √180 cm.\n13² = 169 < 180 < 196 = 14² olduğundan 13 ile 14 arasındadır.\n180 - 169 = 11 birim, 196 - 180 = 16 birim olduğu için 13 sayısına daha yakındır.',
        commonMistakes: '180\'i tam kare gibi düşünmek veya sadece aralığı yazıp yakınlığı belirtmemek.'
      },
      {
        id: 5,
        question: '45 × 10⁶ sayısının bilimsel gösterimini yazınız.',
        points: 10,
        type: 'short_answer',
        correctAnswer: '4,5 × 10⁷.',
        rubricCriteria: ['Katsayının [1,10) aralığına getirilmesi ve üssün 7 olması: 10 Puan'],
        sampleHighAnswer: '45 sayısı 1 basamak sola kaydırılarak 4,5 yapılır; üs 1 artarak 4,5 × 10⁷ olur.',
        commonMistakes: 'Üssü artırmak yerine 4,5 × 10⁵ yazmak.'
      },
      {
        id: 6,
        question: '24 ve 36 doğal sayılarının en büyük ortak böleni (EBOB) kaçtır?',
        points: 10,
        type: 'multiple_choice',
        options: ['6', '8', '12', '72'],
        correctAnswer: '12',
        rubricCriteria: ['Doğru seçenek (12): 10 Puan'],
        sampleHighAnswer: '12',
        commonMistakes: 'EKOK değeri olan 72\'yi seçmek.'
      },
      {
        id: 7,
        question: '√72 kareköklü ifadesinin a√b biçiminde en sade yazılışı aşağıdakilerden hangisidir?',
        points: 10,
        type: 'multiple_choice',
        options: ['2√18', '3√8', '6√2', '8√3'],
        correctAnswer: '6√2',
        rubricCriteria: ['Doğru seçenek (6√2): 10 Puan'],
        sampleHighAnswer: '√72 = √(36 × 2) = 6√2',
        commonMistakes: 'Kök içinde tam kare çarpanı tamamen dışarı çıkarmamak.'
      },
      {
        id: 8,
        question: '(3²)³ ÷ 3⁴ işleminin sonucu kaçtır?',
        points: 10,
        type: 'multiple_choice',
        options: ['3', '9', '27', '81'],
        correctAnswer: '9',
        rubricCriteria: ['Doğru seçenek (9): 10 Puan'],
        sampleHighAnswer: '3⁶ ÷ 3⁴ = 3² = 9',
        commonMistakes: 'Üssün üssünde kuvvetleri toplamak (3⁵).'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Günlük hayattan bir problemde EBOB mu yoksa EKOK mu kullanacağımızı nasıl anlarsın?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Bütünden küçük eş parçalara ayırıyorsak EBOB kullanırız.',
          'Küçük parçalardan ortak bir büyüğe veya buluşma zamanına gidiyorsak EKOK kullanırız.'
        ],
        teacherFeedbackTip: 'LGS sorularının altın kuralını harika özetledin!',
        difficulty: 'Orta',
        voicePrompt: 'Bir problemde EBOB mu EKOK mu kullanacağını nasıl anlarsın?'
      },
      {
        id: 2,
        question: 'Aralarında asal iki sayının EBOB ve EKOK değerleri nasıl pratik hesaplanır?',
        category: 'bilgi',
        expectedKeyPoints: [
          'Aralarında asal sayıların EBOB\'u 1, EKOK\'u ise iki sayının çarpımıdır.'
        ],
        teacherFeedbackTip: 'Bu kural sınavlarda büyük hız kazandırır!',
        difficulty: 'Kolay',
        voicePrompt: 'Aralarında asal sayıların EBOB ve EKOK\'u nedir?'
      },
      {
        id: 3,
        question: 'Çok büyük veya çok küçük bir sayıyı bilimsel gösterimle yazarken katsayının hangi aralıkta olması gerekir?',
        category: 'bilgi',
        expectedKeyPoints: [
          'Katsayı (a) 1 veya 1\'den büyük, 10\'dan küçük olmalıdır (1 ≤ |a| < 10).'
        ],
        teacherFeedbackTip: 'Bilimsel gösterim şartını eksiksiz söyledin!',
        difficulty: 'Kolay',
        voicePrompt: 'Bilimsel gösterimde katsayı hangi aralıkta olmalıdır?'
      }
    ]
  },

  // =========================================================================
  // 12. SINIF (YKS) — MATEMATİK & EDEBİYAT ORTAK YAZILI
  // =========================================================================
  {
    id: 'meb-12-mat-1',
    gradeLevel: '12. Sınıf (YKS)',
    subject: 'Matematik',
    examTerm: '1. Dönem 1. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 12. Sınıf YKS Hazırlık Senaryosu (Üstel-Logaritmik Fonksiyonlar & Diziler)',
    learningOutcomes: [
      'M.12.1.1. Üstel ve logaritmik fonksiyonların özelliklerini kavrar ve denklem çözer.',
      'M.12.2.1. Aritmetik ve geometrik dizilerin genel terimini ve toplamını hesaplar.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: 'log₂(x - 3) + log₂(x + 1) = 5 denkleminin gerçek sayılardaki çözüm kümesini tanım aralığını kontrol ederek bulunuz.',
        points: 15,
        type: 'open_ended',
        correctAnswer: '(x-3)(x+1) = 32 -> x² - 2x - 35 = 0 -> (x-7)(x+5) = 0. Tanım aralığı x > 3 olduğundan x = 7.',
        rubricCriteria: [
          'Logaritma toplamının çarpıma dönüştürülmesi ve 2⁵ = 32 yazımı: 7 Puan',
          'Köklerin bulunması (7 ve -5) ve tanım aralığı (x > 3) ile elenmesi: 8 Puan'
        ],
        sampleHighAnswer: 'log₂[(x - 3)(x + 1)] = 5 => (x - 3)(x + 1) = 2⁵ = 32\nx² - 2x - 35 = 0 => (x - 7)(x + 5) = 0 => x = 7 veya x = -5.\nLogaritma içi pozitif olmalı (x - 3 > 0 => x > 3) olduğundan x = -5 elenir. ÇK = {7}.',
        commonMistakes: 'Tanım kümesini kontrol etmeyip -5 kökünü de çözüm kümesine dahil etmek.'
      },
      {
        id: 2,
        question: 'Bir (aₙ) aritmetik dizisinde a₄ = 14 ve a₁₀ = 38 olduğuna göre bu dizinin ortak farkını (d) ve ilk 10 teriminin toplamını (S₁₀) hesaplayınız.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'a₁₀ - a₄ = 6d = 24 -> d = 4. a₁ = 14 - 3(4) = 2. S₁₀ = (10/2)×(2 + 38) = 200.',
        rubricCriteria: [
          'Ortak fark d = 4 bulunması: 6 Puan',
          'İlk terim a₁ = 2 bulunması: 3 Puan',
          'S₁₀ = 200 toplamının hesaplanması: 6 Puan'
        ],
        sampleHighAnswer: 'a₁₀ - a₄ = 6d = 38 - 14 = 24 => d = 4\na₁ = a₄ - 3d = 14 - 12 = 2\nS₁₀ = (10 / 2) × (a₁ + a₁₀) = 5 × (2 + 38) = 200.',
        commonMistakes: 'S₁₀ formülünde n/2 çarpanını unutmak.'
      },
      {
        id: 3,
        question: 'f(x) = log_(x-2)(9 - x²) fonksiyonunun en geniş tanım kümesindeki tam sayı değerlerinin toplamını bulunuz.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'x-2 > 0 (x>2), x-2 ≠ 1 (x≠3), 9-x² > 0 (-3<x<3). Bu şartları sağlayan tam sayı yoktur; toplam = 0 (Boş küme).',
        rubricCriteria: [
          'Üç logaritma tanım koşulunun eksiksiz yazılması: 9 Puan',
          'Kesişimin boş küme olduğunun gösterilmesi: 6 Puan'
        ],
        sampleHighAnswer: '1) Taban > 0 => x - 2 > 0 => x > 2\n2) Taban ≠ 1 => x - 2 ≠ 1 => x ≠ 3\n3) Üst > 0 => 9 - x² > 0 => -3 < x < 3\n2 < x < 3 aralığında tam sayı olmadığından ÇK = ∅ (Tam sayı yoktur).',
        commonMistakes: 'Tabanın 1 olamayacağı şartını gözden kaçırmak.'
      },
      {
        id: 4,
        question: 'İlk terimi a₁ = 3 ve ortak çarpanı r = 2 olan bir (bₙ) geometrik dizisinin 6. terimini (b₆) ve ilk 6 teriminin toplamını bulunuz.',
        points: 15,
        type: 'open_ended',
        correctAnswer: 'b₆ = 3 × 2⁵ = 96. S₆ = 3 × (2⁶ - 1) / (2 - 1) = 3 × 63 = 189.',
        rubricCriteria: [
          'b₆ = 96 bulunması: 7 Puan',
          'Geometrik dizi toplamı S₆ = 189 bulunması: 8 Puan'
        ],
        sampleHighAnswer: 'b₆ = a₁ · r⁵ = 3 · 2⁵ = 3 · 32 = 96\nS₆ = a₁ · (r⁶ - 1) / (r - 1) = 3 · (64 - 1) / 1 = 189.',
        commonMistakes: 'Geometrik dizide genel terim formülünde rⁿ yerine rⁿ⁻¹ kullanmayı karıştırmak.'
      },
      {
        id: 5,
        question: 'log₃(81) + log₅(1) işleminin sonucunu hesaplayınız.',
        points: 10,
        type: 'short_answer',
        correctAnswer: 'log₃(3⁴) + 0 = 4 + 0 = 4.',
        rubricCriteria: ['log₃(81) = 4 (5 Puan) ve log₅(1) = 0 (5 Puan)'],
        sampleHighAnswer: 'log₃(81) = 4 ve log₅(1) = 0 olduğundan toplam = 4.',
        commonMistakes: 'log₅(1) değerini 1 sanmak.'
      },
      {
        id: 6,
        question: 'log₂(x - 1) = 3 denklemini sağlayan x değeri kaçtır?',
        points: 10,
        type: 'multiple_choice',
        options: ['7', '8', '9', '10'],
        correctAnswer: '9',
        rubricCriteria: ['Doğru seçenek (9): 10 Puan'],
        sampleHighAnswer: 'x - 1 = 2³ = 8 => x = 9',
        commonMistakes: '2³ yerine 2×3 = 6 almak.'
      },
      {
        id: 7,
        question: 'Genel terimi aₙ = 3n + 2 olan sayı dizisinin 5. terimi (a₅) kaçtır?',
        points: 10,
        type: 'multiple_choice',
        options: ['14', '15', '17', '20'],
        correctAnswer: '17',
        rubricCriteria: ['Doğru seçenek (17): 10 Puan'],
        sampleHighAnswer: 'a₅ = 3(5) + 2 = 17',
        commonMistakes: 'n yerine 4 koymak veya toplamayı unutmak.'
      },
      {
        id: 8,
        question: 'İlk terimi b₁ = 2 ve ortak çarpanı r = 3 olan bir geometrik dizinin 4. terimi (b₄) kaçtır?',
        points: 10,
        type: 'multiple_choice',
        options: ['18', '24', '54', '162'],
        correctAnswer: '54',
        rubricCriteria: ['Doğru seçenek (54): 10 Puan'],
        sampleHighAnswer: 'b₄ = b₁ · r³ = 2 · 3³ = 2 · 27 = 54',
        commonMistakes: 'r⁴ alıp 162 bulmak.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Logaritma fonksiyonu hangi fonksiyon türünün tersidir ve tabanı neden 1 olamaz?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Üstel fonksiyonun (aˣ) tersidir.',
          'a = 1 olursa 1ˣ = 1 sabit fonksiyon olur ve bire bir olmadığından tersi tanımlanamaz.'
        ],
        teacherFeedbackTip: 'Üniversite düzeyi matematik kavrayışı sergiledin!',
        difficulty: 'Orta',
        voicePrompt: 'Logaritma hangi fonksiyonun tersidir ve tabanı neden 1 olamaz?'
      },
      {
        id: 2,
        question: 'Bir dizinin hem aritmetik hem de geometrik dizi olması hangi özel durumda mümkündür?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Tüm terimleri birbirine eşit olan sabit diziler (d = 0 ve r = 1) hem aritmetik hem geometrik dizidir.'
        ],
        teacherFeedbackTip: 'AYT sınavlarında çok sorulan bir inceliği hemen yakaladın!',
        difficulty: 'Zor',
        voicePrompt: 'Bir dizi ne zaman hem aritmetik hem geometrik olur?'
      },
      {
        id: 3,
        question: 'Doğal logaritma (ln x) ve onluk logaritma (log x) ifadelerinin tabanları sırasıyla nelerdir?',
        category: 'bilgi',
        expectedKeyPoints: [
          'ln x ifadesinin tabanı Euler sayısı e (~2.718) dir.',
          'Tabanı yazılmayan log x ifadesinin tabanı 10\'dur.'
        ],
        teacherFeedbackTip: 'Temel gösterimleri eksiksiz biliyorsun!',
        difficulty: 'Kolay',
        voicePrompt: 'ln x ve log x ifadelerinin tabanları nelerdir?'
      }
    ]
  },
  ...MEB_5TH_GRADE_TERM2_PACKS,
];
