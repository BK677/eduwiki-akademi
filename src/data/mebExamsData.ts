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
        points: 25,
        type: 'open_ended',
        correctAnswer: '[AB] doğru parçasıdır (iki ucu sınırlı), [CD ışındır (C ucu sabit, D ucu sonsuz), EF doğrudur (iki ucu sonsuz).',
        rubricCriteria: [
          'Her üç gösterimin doğru adlandırılması: 15 Puan (5+5+5)',
          'Sınırlı/sonsuz uç farkının doğru açıklanması: 10 Puan'
        ],
        sampleHighAnswer: '[AB] -> Doğru parçasıdır; her iki ucu kapalı ve ölçülebilir uzunluktadır.\n[CD -> Işındır; C noktasından başlar, D yönünde sonsuza kadar uzar.\nEF -> Doğrudur; her iki yönde de sınırsızca uzar.',
        commonMistakes: 'Köşeli parantezlerin yerini karıştırmak ve ışının başlangıç noktasını yanlış belirlemek.'
      },
      {
        id: 2,
        question: 'Ölçüleri 45°, 90°, 132° ve 180° olan dört açının türlerini (dar, dik, geniş, doğru açı) sırasıyla yazınız. 132°\'lik açıyı bir doğru açıya tamamlamak için kaç derecelik açı eklenmelidir?',
        points: 25,
        type: 'open_ended',
        correctAnswer: '45° dar açı, 90° dik açı, 132° geniş açı, 180° doğru açı. Tamamlamak için 180 - 132 = 48° eklenmelidir.',
        rubricCriteria: [
          'Dört açının türünün doğru sınıflandırılması: 15 Puan',
          'Doğru açıya tamamlama işlemi (180 - 132 = 48°): 10 Puan'
        ],
        sampleHighAnswer: '• 45° -> Dar açı (90°\'den küçük)\n• 90° -> Dik açı\n• 132° -> Geniş açı (90° ile 180° arası)\n• 180° -> Doğru açı\nDoğru açı 180° olduğu için 180° - 132° = 48° eklenmelidir.',
        commonMistakes: '180° açıyı tam açı (360°) ile karıştırmak.'
      },
      {
        id: 3,
        question: 'Bir okul kütüphanesi projesinde "Dört yüz sekiz milyon yetmiş iki bin beş yüz dokuz" TL bağış toplanmıştır. Bu sayıyı rakamlarla yazıp milyonlar, binler ve birler bölüğündeki sayıları ayrı ayrı gösteriniz.',
        points: 25,
        type: 'open_ended',
        correctAnswer: '408.072.509 | Milyonlar: 408 | Binler: 072 | Birler: 509',
        rubricCriteria: [
          'Sayının sıfırları atlamadan rakamla yazılması (408.072.509): 15 Puan',
          'Üç bölüğün doğru ayrılması: 10 Puan'
        ],
        sampleHighAnswer: 'Rakamla yazılışı: 408.072.509\nMilyonlar Bölüğü: 408\nBinler Bölüğü: 072\nBirler Bölüğü: 509',
        commonMistakes: 'Binler bölüğündeki "yetmiş iki bin" ifadesinde yüz binler basamağındaki sıfırı unutarak 408.72.509 yazmak.'
      },
      {
        id: 4,
        question: 'Yarıçapı 6 cm olan bir çemberin merkezinden geçen en uzun kirişinin (çapının) uzunluğu kaç cm\'dir? Bu çemberin dış bölgesinde alınan bir K noktasının merkeze uzaklığı hangi tam sayı değerlerinden büyük olmalıdır?',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Çap = 2 × 6 = 12 cm. Dış bölgedeki K noktasının merkeze uzaklığı 6 cm\'den büyük olmalıdır.',
        rubricCriteria: [
          'Çap uzunluğunun R = 2r ile bulunması (12 cm): 12 Puan',
          'Dış bölge koşulunun (uzaklık > 6 cm) doğru yazılması: 13 Puan'
        ],
        sampleHighAnswer: 'Çap, yarıçapın iki katıdır: 2 × 6 = 12 cm.\nÇemberin dış bölgesindeki her noktanın merkeze olan uzaklığı yarıçaptan büyüktür; yani K noktasının merkeze uzaklığı 6 cm\'den büyük olmalıdır (örneğin 7 cm, 8 cm...).',
        commonMistakes: 'Çap ile yarıçapı karıştırmak ya da 6 cm\'nin çemberin üzerinde kaldığını unutmak.'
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
        points: 25,
        type: 'open_ended',
        correctAnswer: '3² = 9; 15 - 7 = 8; 9 × 8 = 72; 24 + 72 = 96.',
        rubricCriteria: [
          'Üslü ifade (3² = 9) ve parantez içinin (8) doğru bulunması: 10 Puan',
          'Çarpmanın toplamadan önce yapılması (9 × 8 = 72): 10 Puan',
          'Sonucun doğru hesaplanması (96): 5 Puan'
        ],
        sampleHighAnswer: '1. Adım (Üs ve Parantez): 3² = 9 ve (15 - 7) = 8\n2. Adım (Çarpma): 9 × 8 = 72\n3. Adım (Toplama): 24 + 72 = 96',
        commonMistakes: 'Önce 24 + 9 işlemini yapıp çıkan sonucu 8 ile çarpmak (işlem önceliği hatası).'
      },
      {
        id: 2,
        question: 'Kısa kenarı 14 metre, uzun kenarı kısa kenarının 2 katından 5 metre fazla olan dikdörtgen şeklindeki bir okul bahçesinin çevresine 2 sıra tel çekilecektir. Kaç metre tel gerekir?',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Uzun kenar = 14×2+5 = 33 m. Çevre = 2×(14+33) = 94 m. 2 sıra tel = 94 × 2 = 188 metre.',
        rubricCriteria: [
          'Uzun kenarın doğru hesaplanması (33 m): 8 Puan',
          'Bahçe çevresinin bulunması (94 m): 9 Puan',
          '2 sıra tel uzunluğunun bulunması (188 m): 8 Puan'
        ],
        sampleHighAnswer: 'Uzun kenar = (14 × 2) + 5 = 28 + 5 = 33 m\nÇevre = 2 × (14 + 33) = 2 × 47 = 94 m\n2 sıra tel için = 94 × 2 = 188 metre tel gerekir.',
        commonMistakes: 'Yalnızca bir kısa ve bir uzun kenarı toplayıp 2 ile çarpmayı unutmak veya 2 sıra tel koşulunu atlamak.'
      },
      {
        id: 3,
        question: 'Alanı 36 cm² olan ve kenar uzunlukları santimetre cinsinden doğal sayı olan tüm farklı dikdörtgenlerin kenar uzunluklarını yazınız. Hangisinin çevresi en kısadır?',
        points: 25,
        type: 'open_ended',
        correctAnswer: '(1,36), (2,18), (3,12), (4,9), (6,6 - kare). En kısa çevre 6×6 karesindedir (24 cm).',
        rubricCriteria: [
          '36\'nın çarpan çiftlerinin eksiksiz yazılması: 15 Puan',
          'Kenarları birbirine en yakın olan (6×6) şeklin en kısa çevreye (24 cm) sahip olduğunun bulunması: 10 Puan'
        ],
        sampleHighAnswer: 'Kenar çiftleri (cm):\n• 1 × 36 -> Çevre = 74 cm\n• 2 × 18 -> Çevre = 40 cm\n• 3 × 12 -> Çevre = 30 cm\n• 4 × 9 -> Çevre = 26 cm\n• 6 × 6 (Kare de özel dikdörtgendir) -> Çevre = 24 cm\nEn kısa çevre 6 cm × 6 cm olandır.',
        commonMistakes: 'Karenin özel bir dikdörtgen olduğunu unutup 6×6 seçeneğini atlamak.'
      },
      {
        id: 4,
        question: 'Bir kütüphane 1.350 adet kitabı her biri 24 kitap alan kolilere yerleştirecektir. Tüm kitapları sığdırmak için en az kaç koli gerekir ve son kolide kaç kitap bulunur?',
        points: 25,
        type: 'open_ended',
        correctAnswer: '1350 ÷ 24 = 56 bölüm, kalan 6. En az 57 koli gerekir, son kolide 6 kitap bulunur.',
        rubricCriteria: [
          'Bölme işleminin doğru yapılması (56 bölüm, 6 kalan): 13 Puan',
          'Kalanı yorumlayıp en az 57 koli gerektiğinin belirtilmesi: 12 Puan'
        ],
        sampleHighAnswer: '1.350 ÷ 24 = 56 tam koli dolar ve 6 kitap artar.\nArtan 6 kitap için 1 koli daha gerektiğinden en az 56 + 1 = 57 koli gerekir. Son kolide 6 kitap bulunur.',
        commonMistakes: 'Kalan 6 kitabı yok sayıp cevaba sadece 56 koli yazmak.'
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
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Güneş orta büyüklükte sıcak gazlardan oluşan küresel bir yıldızdır ve kendi ekseni etrafında saat yönünün tersine döner. Galileo Galilei lekelerin yer değiştirmesini izleyerek Güneş\'in döndüğünü kanıtlamıştır.',
        rubricCriteria: [
          'Güneş\'in yapısı (gaz, yıldız, katmanlar) hakkında 2 doğru bilgi: 12 Puan',
          'Galileo ve lekelerin dönme hareketini kanıtlaması: 13 Puan'
        ],
        sampleHighAnswer: 'Güneş sıcak gazlardan (hidrojen ve helyum) oluşan orta büyüklükte bir yıldızdır ve küresel şekildedir. Güneş lekelerini inceleyen Galileo Galilei, lekelerin zamanla yer değiştirmesinden yola çıkarak Güneş\'in kendi ekseni etrafında saat yönünün tersine döndüğünü kanıtlamıştır.',
        commonMistakes: 'Güneş lekelerini soğuk değil sıcak delikler sanmak veya dönme yönünü saat yönü yazmak.'
      },
      {
        id: 2,
        question: 'Ay\'da atmosferin yok denecek kadar az olmasının üç farklı bilimsel sonucunu maddeler halinde yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: '1. Gece-gündüz sıcaklık farkı aşırı yüksektir. 2. Yağmur, rüzgar gibi hava olayları yaşanmaz. 3. Göktaşları yanmadan çarparak krater oluşturur.',
        rubricCriteria: [
          'Her doğru bilimsel sonuç maddesi: 8+8+9 = 25 Puan'
        ],
        sampleHighAnswer: '1. Gece ve gündüz arasındaki sıcaklık farkı çok yüksektir.\n2. Rüzgar ve yağış gibi hava olayları oluşmaz, astronot izleri bozulmaz.\n3. Meteorlar sürtünmeyle yanmadığı için yüzeye çarpıp kraterler oluşturur.',
        commonMistakes: 'Ay\'da kütleçekiminin tamamen sıfır olduğunu yazmak.'
      },
      {
        id: 3,
        question: 'Ay\'ın ana evrelerini sırasıyla yazarak Yeni Ay evresinden yaklaşık 14 gün sonra hangi ana evrenin gözlemleneceğini belirtiniz.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Ana evreler: Yeni Ay, İlk Dördün, Dolunay, Son Dördün. Yeni Ay\'dan yaklaşık 14 gün sonra Dolunay gözlemlenir.',
        rubricCriteria: [
          '4 ana evrenin doğru sırayla yazılması: 15 Puan',
          '14 gün sonraki evrenin Dolunay olarak bulunması: 10 Puan'
        ],
        sampleHighAnswer: 'Ana evreler sırasıyla:\n1. Yeni Ay\n2. İlk Dördün\n3. Dolunay\n4. Son Dördün\nHer ana evre arasında yaklaşık 7 gün (1 hafta) vardır. Yeni Ay\'dan 14 gün (2 hafta) sonra Dolunay evresi görülür.',
        commonMistakes: 'Ara evreleri (Hilal, Şişkin Ay) ana evre olarak yazmak.'
      },
      {
        id: 4,
        question: 'Kuvvetin birimi nedir ve hangi aletle ölçülür? Kuvvet ölçen aletin yapısında hangi temel fiziksel özellikten (esneklik) yararlanılır?',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Kuvvetin birimi Newton (N)\'dır, dinamometre (kuvvetölçer) ile ölçülür. Yayların esneklik özelliğinden yararlanılır.',
        rubricCriteria: [
          'Birim (Newton - N) ve alet (Dinamometre): 15 Puan',
          'Esnek yayların uzama özelliğiyle ilişkilendirme: 10 Puan'
        ],
        sampleHighAnswer: 'Kuvvetin birimi Newton (N) olup dinamometre ile ölçülür. Dinamometrenin içinde sarmal bir yay bulunur; cisim asıldıkça yayın esneklik sınırları içinde uzama miktarı kuvvetin büyüklüğünü gösterir.',
        commonMistakes: 'Kuvvet birimini kilogram (kg) ile veya dinamometreyi eşit kollu terazi ile karıştırmak.'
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
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Kütle eşit kollu teraziyle ölçülür, birimi kg/g\'dır ve evrenin her yerinde sabit kalır. Ağırlık dinamometre ile ölçülür, birimi Newton\'dır ve yer çekimine göre değişir.',
        rubricCriteria: [
          'Ölçüm araçlarının doğru karşılaştırılması: 8 Puan',
          'Birimlerin (kg vs Newton) doğru yazılması: 8 Puan',
          'Değişmezlik vs yerçekimine bağlı değişim açıklaması: 9 Puan'
        ],
        sampleHighAnswer: '1. Ölçüm Aracı: Kütle eşit kollu teraziyle, ağırlık dinamometre ile ölçülür.\n2. Birim: Kütle birimi kg/g iken, ağırlık birimi Newton (N)\'dur.\n3. Konum Etkisi: Kütle evrenin her yerinde sabittir; ağırlık ise Ay\'da veya kutup/ekvatorda yerçekimine bağlı olarak değişir.',
        commonMistakes: 'Ağırlığın her yerde aynı kaldığını sanmak.'
      },
      {
        id: 2,
        question: 'Sürtünme kuvvetini azaltmanın yararlı olduğu iki durum ile artırmanın gerekli olduğu iki durumu örneklerle yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Azaltma: Kapı menteşelerini yağlamak, gemilerin önünü sivri (V şeklinde) yapmak. Artırma: Kış lastiklerinin dişli olması, spor ayakkabı tabanlarının tırtıklı olması.',
        rubricCriteria: [
          'Azaltmaya yönelik 2 geçerli örnek: 12 Puan',
          'Artırmaya yönelik 2 geçerli örnek: 13 Puan'
        ],
        sampleHighAnswer: 'Sürtünmeyi Azaltma:\n1. Bisiklet zincirlerinin ve kapı menteşelerinin yağlanması.\n2. Uçak ve hızlı trenlerin burunlarının sivri tasarlanması.\nSürtünmeyi Artırma:\n1. Kışın araba tekerleklerine zincir takılması.\n2. Kışlık botların altının derin tırtıklı üretilmesi.',
        commonMistakes: 'Hava direnci ve su direncini sürtünme kuvveti saymamak.'
      },
      {
        id: 3,
        question: 'Bitki hücresi ile hayvan hücresinin 3 temel ortak kısmını yazınız. Yalnızca bitki hücresinde bulunup ona köşeli şekil ve fotosentez özelliği kazandıran iki yapıyı belirtiniz.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Ortak kısımlar: Hücre zarı, sitoplazma, çekirdek. Bitkiye özgü yapılar: Hücre duvarı (çeperi) ve kloroplast.',
        rubricCriteria: [
          '3 temel ortak kısmın yazılması: 12 Puan',
          'Hücre duvarı ve kloroplastın görevleriyle doğru belirtilmesi: 13 Puan'
        ],
        sampleHighAnswer: 'Ortak kısımlar: Hücre zarı, sitoplazma ve çekirdek.\nYalnızca bitki hücresinde bulunanlar:\n• Hücre Duvarı (Çeperi): Bitki hücresine köşeli şekil ve dayanıklılık kazandırır.\n• Kloroplast: Bitkiye yeşil renk verir ve fotosentez yapılmasını sağlar.',
        commonMistakes: 'Kofulları tamamen bitkiye özgü sanmak (hayvan hücresinde de küçük ve çok sayıda vardır).'
      },
      {
        id: 4,
        question: 'İnsan vücudundaki kemik çeşitlerini (uzun, kısa, yassı) birer örnekle yazınız ve kalp kasının çalışma özelliğini açıklayınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Uzun kemik: Uyluk/kaval kemiği; Kısa kemik: El/ayak bilek kemikleri; Yassı kemik: Kafatası/kaburga. Kalp kası çizgili yapıdadır fakat isteğimiz dışında, düzenli ve yorulmadan çalışır.',
        rubricCriteria: [
          '3 kemik çeşidi ve doğru örnekleri: 15 Puan',
          'Kalp kasının yapısı ve istemsiz düzenli çalışması: 10 Puan'
        ],
        sampleHighAnswer: '• Uzun kemik: Uyluk veya ön kol kemiği.\n• Kısa kemik: El ve ayak bilek kemikleri.\n• Yassı kemik: Kafatası veya kürek kemiği.\nKalp Kası: Yapısı çizgili kasa benzer ama düz kas gibi isteğimiz dışında, ritmik ve ömür boyu yorulmadan çalışır.',
        commonMistakes: 'Omur kemiklerini uzun kemik saymak (düzensiz şekilli/kısa yapılıdır).'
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
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Konu: Eski sokak oyunları ile günümüz dijital oyunlarının arkadaşlık ilişkilerine etkisi. Ana Fikir: Birlikte oynanan geleneksel oyunlar paylaşmayı ve sıcak dostlukları güçlendirir.',
        rubricCriteria: [
          'Metnin konusunun kısaca ifade edilmesi: 12 Puan',
          'Ana fikrin yargı bildiren cümleyle verilmesi: 13 Puan'
        ],
        sampleHighAnswer: 'Konu: Geleneksel sokak oyunları ile ekran oyunlarının arkadaşlığa etkisi.\nAna Fikir: Arkadaşlarla yüz yüze oynanan oyunlar paylaşma duygusunu ve gerçek dostlukları pekiştirir.',
        commonMistakes: 'Konuyu tek bir kelimeyle geçiştirmek veya ana fikri soru cümlesi olarak yazmak.'
      },
      {
        id: 2,
        question: '"Kırmak" sözcüğünü birer cümle içinde hem GERÇEK anlamda hem de MECAZ anlamda kullanınız. Ayrıca "nota" sözcüğünü TERİM anlamda bir cümlede kullanınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Gerçek: Masadaki cam bardağı yanlışlıkla kırdı. Mecaz: Arkadaşının kalbini kıracak sözler söyledi. Terim: Müzik dersinde yeni şarkının notalarını öğrendik.',
        rubricCriteria: [
          'Gerçek anlam cümlesi: 8 Puan',
          'Mecaz anlam cümlesi: 9 Puan',
          'Terim anlam cümlesi: 8 Puan'
        ],
        sampleHighAnswer: 'Gerçek Anlam: Bahçedeki kuru dalı elindeki değnekle kırdı.\nMecaz Anlam: Yanlış anlaşılan sözleri arkadaşının kalbini çok kırdı.\nTerim Anlam: Flüt çalmadan önce müzik defterindeki notaları tek tek okuduk.',
        commonMistakes: 'Gerçek anlam yerine mecaz anlamlı bir deyim yazmak.'
      },
      {
        id: 3,
        question: 'Aşağıdaki sözcüklerin kökünü ve aldığı eklerin türünü (yapım eki / çekim eki) yazınız:\n1) Simitçi   2) Kitaplar   3) Gözlük',
        points: 25,
        type: 'open_ended',
        correctAnswer: '1) Simit (kök) + -çi (yapım eki). 2) Kitap (kök) + -lar (çekim eki). 3) Göz (kök) + -lük (yapım eki).',
        rubricCriteria: [
          'Simitçi kelimesi (yapım eki - yeni kelime türetir): 8 Puan',
          'Kitaplar kelimesi (çoğul eki = çekim eki): 8 Puan',
          'Gözlük kelimesi (yapım eki): 9 Puan'
        ],
        sampleHighAnswer: '1) Simit + -çi -> Yapım eki almıştır (simit satan kişi anlamı türetmiştir).\n2) Kitap + -lar -> Çekim eki (çoğul eki; anlamı değiştirmez).\n3) Göz + -lük -> Yapım eki almıştır (yeni anlamda türemiş sözcüktür).',
        commonMistakes: 'Çoğul ekini (-lar/-ler) yapım eki sanmak.'
      },
      {
        id: 4,
        question: '"Mustafa Kemal Atatürk\'ün 19 Mayıs 1919\'da Samsun\'a çıkmasıyla ulusal bağımsızlık meşalesi yanmıştır." cümlesinde neden üç kelimede kesme işareti kullanılmıştır? Yazım kuralını açıklayınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Özel adlara (Atatürk, Samsun) ve belirli tarih sayılarına (1919) getirilen çekim ekleri kesme işaretiyle ayrılır.',
        rubricCriteria: [
          'Özel isimlere gelen çekim eklerinin ayrılması kuralı: 15 Puan',
          'Belirli tarih yılına gelen ekin ayrılması kuralı: 10 Puan'
        ],
        sampleHighAnswer: 'Özel adlara (Atatürk, Samsun) ve belirli bir tarihi bildiren rakamlara (1919) getirilen çekim ekleri TDK yazım kurallarına göre kesme işareti (\') ile ayrılır.',
        commonMistakes: 'Samsun kelimesinin özel ad olduğunu belirtmeyi unutmak.'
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
        points: 25,
        type: 'open_ended',
        correctAnswer: '1) Kişileştirme: Güneş\'in uyanması, gülümsemesi ve selamlaması. 2) Benzetme: Bulutların pamuğa benzetilmesi.',
        rubricCriteria: [
          'Kişileştirmenin (güneşin gülümsemesi) tespiti: 13 Puan',
          'Benzetmenin (bulut - pamuk) tespiti: 12 Puan'
        ],
        sampleHighAnswer: '1. Kişileştirme (Teşhis): İnsana özgü "uyanmak, gülümsemek, selamlamak" özellikleri güneşe verilmiştir.\n2. Benzetme (Teşbih): Bulutlar yumuşaklığı ve beyazlığı yönünden pamuğa benzetilmiştir.',
        commonMistakes: 'Kişileştirmeyi benzetme ile karıştırmak.'
      },
      {
        id: 2,
        question: 'Aşağıdaki cümlelerin anlam ilişkisini (Neden-Sonuç / Amaç-Sonuç / Koşul-Sonuç) karşılarına yazınız:\n1) Yağmur şiddetli yağdığı için pikniğe gidemedik.\n2) Yarışmada birinci olmak amacıyla her gün antrenman yaptı.\n3) Ödevini bitirirsen parkta oynayabilirsin.',
        points: 25,
        type: 'open_ended',
        correctAnswer: '1) Neden-Sonuç | 2) Amaç-Sonuç | 3) Koşul-Sonuç',
        rubricCriteria: [
          '1. cümle Neden-Sonuç: 8 Puan',
          '2. cümle Amaç-Sonuç: 9 Puan',
          '3. cümle Koşul-Sonuç: 8 Puan'
        ],
        sampleHighAnswer: '1) Neden-Sonuç (Yağmurun yağması gerçekleşmiş bir sebeptir).\n2) Amaç-Sonuç (Birinci olmak hedefiyle yapılmıştır).\n3) Koşul-Sonuç (Parka gitmek ödevin bitmesi şartına bağlıdır).',
        commonMistakes: 'Amaç-sonuç ile neden-sonuç cümlelerini karıştırmak ("-mak için / amacıyla" amaç bildirir).'
      },
      {
        id: 3,
        question: 'Öznel yargı ile nesnel yargı arasındaki farkı belirtip "İstanbul" ile ilgili birer adet öznel ve nesnel cümle yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Nesnel yargı kanıtlanabilir, öznel yargı kişisel beğeni içerir. Nesnel: İstanbul iki kıtayı birbirine bağlayan bir şehirdir. Öznel: İstanbul dünyanın en büyüleyici şehridir.',
        rubricCriteria: [
          'Tanım farkının doğru yazılması: 9 Puan',
          'Geçerli nesnel cümle: 8 Puan',
          'Geçerli öznel cümle: 8 Puan'
        ],
        sampleHighAnswer: 'Nesnel yargılar herkesçe kanıtlanabilen gerçeklerdir; öznel yargılar kişisel duygu ve beğeni içerir.\nNesnel Cümle: İstanbul, Marmara Bölgesi\'nde yer alır.\nÖznel Cümle: İstanbul Boğazı\'nın manzarası insana huzur verir.',
        commonMistakes: 'Öznel cümleye kişisel duygu/sıfat katmayı unutmak.'
      },
      {
        id: 4,
        question: '"Empati kurmanın arkadaşlık ilişkilerindeki önemi" konusunda duygu ve düşüncelerinizi anlatan en az 4 cümlelik anlamlı bir paragraf yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Kendini arkadaşının yerine koymanın kırgınlıkları azalttığı, anlayış ve sevgiyi artırdığı yazım kurallarına uygun anlatılmalıdır.',
        rubricCriteria: [
          'Tema ve düşünce bütünlüğü: 15 Puan',
          'Yazım ve noktalama doğruluğu: 10 Puan'
        ],
        sampleHighAnswer: 'Empati, kendimizi karşımızdaki insanın yerine koyarak onun duygularını anlamaya çalışmaktır. Okulda bir arkadaşımız üzüldüğünde onu yargılamak yerine nasıl hissettiğini düşünürsek aramızdaki bağ güçlenir. Böylece küçük tartışmalar yerini hoşgörüye ve dayanışmaya bırakır. Empati kurabilen öğrenciler daha mutlu bir sınıf ortamı oluşturur.',
        commonMistakes: 'Cümle sonlarında nokta kullanmamak veya bağlaç olan de/da yazımını bozmak.'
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
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Aile grubunda evlat rolü (odasını toplama), Okul grubunda öğrenci/sınıf başkanı rolü (dersleri dinleme).',
        rubricCriteria: [
          'İki farklı grup ve rolün doğru yazılması: 12 Puan',
          'Her role ait somut sorumluluğun belirtilmesi: 13 Puan'
        ],
        sampleHighAnswer: '1. Aile Grubu: Rolüm "Evlat / Abla-Ağabey". Sorumluluğum odamı düzenli tutmak ve aile büyüklerine yardımcı olmaktır.\n2. Okul / Sınıf Grubu: Rolüm "Öğrenci". Sorumluluğum derslere zamanında katılmak, arkadaşlarıma saygılı olmak ve ödevlerimi yapmaktır.',
        commonMistakes: 'Hak ile sorumluluk kavramlarını birbiriyle karıştırmak.'
      },
      {
        id: 2,
        question: 'Toplumda birlik ve beraberliği güçlendiren geleneksel yardımlaşma örneklerimizden 2 tanesini (örneğin imece, askıda ekmek, Kızılay vb.) kısaca açıklayınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'İmece: Köy halkının tarla veya yol işlerini el birliğiyle yapması. Askıda ekmek: İhtiyaç sahiplerinin faydalanması için fırında fazladan ekmek ücreti bırakılması.',
        rubricCriteria: [
          'İlk yardımlaşma örneğinin doğru açıklanması: 12 Puan',
          'İkinci yardımlaşma örneğinin doğru açıklanması: 13 Puan'
        ],
        sampleHighAnswer: '1) İmece: Bir toplulukta bireylerin kendi güçleriyle bitiremeyeceği işleri (hasat, okul yapımı vb.) gönüllü el birliğiyle tamamlamasıdır.\n2) Askıda Ekmek: İmkanı olan vatandaşların fırına fazladan ödeme yaparak ihtiyaç sahiplerinin ücretsiz ekmek almasını sağlayan dayanışma geleneğidir.',
        commonMistakes: 'Yardımlaşma örneği yerine ticari alışveriş örnekleri vermek.'
      },
      {
        id: 3,
        question: 'Bir yerin göreceli konumunu tanımlarken hangi unsurlar dikkate alınır? Yaşadığınız ilin göreceli konumuna dair iki özellik yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Komşu iller, denizlere/boğazlara yakınlık, yer şekilleri, ulaşım yolları ve iklim özellikleri dikkate alınır.',
        rubricCriteria: [
          'Göreceli konum ölçütlerinin belirtilmesi: 13 Puan',
          'Yaşanan ile ait iki somut özelliğin yazılması: 12 Puan'
        ],
        sampleHighAnswer: 'Göreceli konum; bir yerin denizlere, dağlara, akarsulara, komşu illere ve önemli ticaret yollarına göre sahip olduğu konumdur.\nÖrneğin yaşadığım ilin kara ve demir yolu kavşağında bulunması ve deniz kıyısına komşu olması göreceli konum özelliğidir.',
        commonMistakes: 'Göreceli konumu enlem-boylam (mutlak konum) ile karıştırmak.'
      },
      {
        id: 4,
        question: 'Doğal unsur ve beşerî unsur kavramlarını tanımlayarak her birine ikişer örnek veriniz.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Doğal unsur doğada kendiliğinden vardır (dağ, akarsu, göl). Beşerî unsur insan eliyle yapılır (köprü, baraj, bina).',
        rubricCriteria: [
          'Doğal unsur tanımı ve 2 örnek: 12 Puan',
          'Beşerî unsur tanımı ve 2 örnek: 13 Puan'
        ],
        sampleHighAnswer: 'Doğal Unsur: İnsan müdahalesi olmadan doğada kendiliğinden oluşan varlıklardır. Örnek: Van Gölü, Ağrı Dağı.\nBeşerî Unsur: İnsanlar tarafından doğadan yararlanılarak inşa edilen yapılardır. Örnek: Osmangazi Köprüsü, Atatürk Barajı.',
        commonMistakes: 'Baraj göllerini doğal göl sanarak doğal unsur grubuna yazmak.'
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
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Öncesi: Eşyaları sabitlemek ve deprem çantası hazırlamak. Sırası: Sağlam bir eşya yanında Çök-Kapan-Tutun yapmak. Sonrası: Asansör kullanmadan toplanma alanına çıkmak.',
        rubricCriteria: [
          'Deprem öncesi önlem: 8 Puan',
          'Deprem sırası davranış: 9 Puan',
          'Deprem sonrası davranış: 8 Puan'
        ],
        sampleHighAnswer: '1. Deprem Öncesi: Dolapları duvara sabitlemeli ve acil durum çantası hazırlamalıyız.\n2. Deprem Sırası: Sağlam bir masa/koltuk yanında "Çök-Kapan-Tutun" pozisyonu almalıyız.\n3. Deprem Sonrası: Paniğe kapılmadan merdivenleri (asansörsüz) kullanarak güvenli toplanma alanına çıkmalıyız.',
        commonMistakes: 'Deprem anında balkona çıkmak veya merdivenlere koşmak (çok tehlikelidir).'
      },
      {
        id: 2,
        question: 'Anadolu uygarlıklarından Lidyalılar, Hititler ve Urartuların tarihe ve günümüze en önemli birer katkısını yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Lidyalılar: Parayı icat ederek takas dönemini bitirdiler. Hititler: Kadeş Antlaşması\'nı ve Anal adı verilen yıllıkları yazdılar. Urartular: Şamran Su Kanalı ve taş işçiliğinde ileri gittiler.',
        rubricCriteria: [
          'Lidyalılar (Para ve Kral Yolu): 9 Puan',
          'Hititler (Kadeş / Anal Yıllıkları / Pankuş): 8 Puan',
          'Urartular (Su kanalları / Kaya mezarları): 8 Puan'
        ],
        sampleHighAnswer: '• Lidyalılar: Tarihte ilk kez madeni parayı basarak ticareti kolaylaştırdılar.\n• Hititler: Tarihin bilinen ilk yazılı antlaşması olan Kadeş Antlaşması\'nı imzaladılar ve Anal yıllıklarını tuttular.\n• Urartular: Van çevresinde taş işçiliği ve bugün bile kullanılan Şamran Su Kanalı\'nı inşa ettiler.',
        commonMistakes: 'Parayı Sümerlerin icat ettiğini yazmak (Sümerler yazıyı, Lidyalılar parayı bulmuştur).'
      },
      {
        id: 3,
        question: 'Mezopotamya uygarlığı olan Sümerlerin insanlık tarihine en büyük buluşu nedir? Bu buluşun tarih çağları üzerindeki etkisini açıklayınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Sümerler çivi yazısını bulmuştur. Yazının icadıyla Tarih Öncesi Devirler sona erip Tarihi Çağlar başlamış, bilgiler gelecek nesillere aktarılmıştır.',
        rubricCriteria: [
          'Çivi yazısının belirtilmesi: 12 Puan',
          'Tarihi çağların başlaması ve bilginin kalıcılığı etkisi: 13 Puan'
        ],
        sampleHighAnswer: 'Sümerler kil tabletler üzerine "çivi yazısını" icat etmiştir. Yazının bulunmasıyla Tarih Öncesi Devirler kapanıp Tarihi Çağlar başlamış; yasalar, edebi eserler ve bilimsel bilgiler kalıcı olarak sonraki nesillere aktarılmıştır.',
        commonMistakes: 'Yazıyı bulan uygarlığı Mısırlılar sanmak (Mısırlılar hiyeroglifi, Sümerler ilk yazıyı buldu).'
      },
      {
        id: 4,
        question: 'UNESCO Dünya Mirası Listesi\'nde yer alan ülkemizdeki ortak miras değerlerimizden 2 tanesini (örneğin Göbeklitepe, Kapadokya, Efes, Pamukkale) yazarak bunları neden korumamız gerektiğini belirtiniz.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Göbeklitepe (Şanlıurfa) ve Kapadokya (Nevşehir). Bu eserler tüm insanlığın geçmişine ışık tutan eşsiz kültürel/doğal miraslardır ve gelecek kuşaklara aktarılmalıdır.',
        rubricCriteria: [
          '2 doğru miras örneği: 12 Puan',
          'Koruma gerekçesi: 13 Puan'
        ],
        sampleHighAnswer: 'Örnekler: Göbeklitepe (Şanlıurfa) ve Kapadokya - Göreme (Nevşehir).\nKoruma Gerekçesi: Bu eserler binlerce yıllık insanlık tarihinin canlı tanıklarıdır; yalnızca bize değil gelecek tüm nesillere ait ortak mirastır.',
        commonMistakes: 'Sadece yerel bir belediye binasını dünya mirası olarak göstermek.'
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
        points: 25,
        type: 'open_ended',
        correctAnswer: 'a) She is 11 years old. b) She is from Türkiye. c) Her favorite subject is Science because she loves doing experiments.',
        rubricCriteria: [
          'a) Yaş bilgisinin tam cümleyle yazılması: 8 Puan',
          'b) Ülke bilgisinin doğru verilmesi: 8 Puan',
          'c) Favori ders ve nedeninin yazılması: 9 Puan'
        ],
        sampleHighAnswer: 'a) She is 11 (eleven) years old.\nb) She is from Türkiye.\nc) Her favorite school subject is Science because she loves doing experiments.',
        commonMistakes: 'Sorulara sadece "11" veya "Science" yazıp özneyi (She) kullanmamak.'
      },
      {
        id: 2,
        question: 'Complete the dialogue with the correct words (countries / nationalities / languages):\nA: Where are you from, Hans?\nB: I am from __________ (Germany / German). So I am __________.\nA: How many languages do you speak?\nB: I __________ German and English.',
        points: 25,
        type: 'open_ended',
        correctAnswer: '1) Germany  2) German  3) speak',
        rubricCriteria: [
          'Ülke adı (Germany): 8 Puan',
          'Milliyet (German): 9 Puan',
          'Fiil (speak): 8 Puan'
        ],
        sampleHighAnswer: '1) Germany\n2) German\n3) speak',
        commonMistakes: '"I am from German" yazarak ülke ile milliyeti karıştırmak.'
      },
      {
        id: 3,
        question: 'Write 3 classroom rules in English (e.g., Raise your hand, Keep the classroom clean) and ask one polite permission question to open the window.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Rules: Raise your hand, Be quiet, Listen to your teacher. Permission: May I open the window, please?',
        rubricCriteria: [
          '3 doğru İngilizce sınıf kuralı (3 × 5 = 15 Puan)',
          'Kibar izin isteme sorusu ("May I..." / "Can I..."): 10 Puan'
        ],
        sampleHighAnswer: 'Classroom Rules:\n1. Raise your hand before speaking.\n2. Keep your desk and classroom clean.\n3. Listen to your teacher carefully.\nPermission: May I open the window, please?',
        commonMistakes: 'İzin cümlesinde soru işareti koymamak veya lütfen (please) nezaket kelimesini unutmak.'
      },
      {
        id: 4,
        question: 'Write 4 sentences about your own school timetable and school subjects using "like", "love", "dislike" and "on Monday / on Friday".',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'I have Maths on Monday. I love English. I like Art, but I dislike P.E. I have Science on Friday.',
        rubricCriteria: [
          'Doğru gün ve ders kullanımı: 12 Puan',
          'like/love/dislike yapılarının doğru kurgulanması: 13 Puan'
        ],
        sampleHighAnswer: '1. I have Maths and Turkish on Monday.\n2. I love English and Information Technology.\n3. I like Art very much.\n4. I have Science on Friday.',
        commonMistakes: 'Günlerden önce "on" edatı yerine "in" kullanmak.'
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
        points: 25,
        type: 'open_ended',
        correctAnswer: 'a) It is seven o\'clock. b) It is half past eight. c) It is a quarter past twelve. d) It is a quarter to four.',
        rubricCriteria: [
          'Her doğru saat yazılışı: 6+6+6+7 = 25 Puan'
        ],
        sampleHighAnswer: 'a) It is seven o\'clock.\nb) It is half past eight.\nc) It is a quarter past twelve.\nd) It is a quarter to four.',
        commonMistakes: '15:45 için "a quarter to three" yazmak (doğrusu bir sonraki saat olan four\'dur).'
      },
      {
        id: 2,
        question: 'Write a short paragraph (4 sentences) about your daily routine in the morning and after school using time expressions (at 7:30, in the afternoon, etc.).',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'I wake up at half past seven. I have breakfast with my family. I go to school at eight o\'clock. In the afternoon, I do my homework.',
        rubricCriteria: [
          'En az 4 doğru Simple Present Tense cümlesi: 15 Puan',
          'Saat ve zaman zarflarının ("at", "in the afternoon") doğru kullanımı: 10 Puan'
        ],
        sampleHighAnswer: 'I get up at seven o\'clock every weekday. I wash my face and have breakfast at half past seven. I go to school at eight o\'clock. In the afternoon, I do my homework and read a book.',
        commonMistakes: 'Saatlerden önce "at" edatını unutmak.'
      },
      {
        id: 3,
        question: 'Fill in the blanks with "can" or "can\'t" and answer the question:\n1. A bird _______ fly, but a turtle _______ fly.\n2. Fish _______ swim in the sea.\n3. Question: Can you play chess? (Write a full short answer).',
        points: 25,
        type: 'open_ended',
        correctAnswer: '1) can / can\'t  2) can  3) Yes, I can. / No, I can\'t.',
        rubricCriteria: [
          '1. ve 2. boşluklar: 15 Puan',
          'Kısa cevap kalıbı ("Yes, I can." / "No, I can\'t."): 10 Puan'
        ],
        sampleHighAnswer: '1. A bird can fly, but a turtle can\'t fly.\n2. Fish can swim in the sea.\n3. Yes, I can. (veya No, I can\'t.)',
        commonMistakes: '"Yes, I can play" yerine sadece "Yes" yazıp kalıbı eksik bırakmak.'
      },
      {
        id: 4,
        question: 'Write 4 sentences introducing two members of your family (their relationship to you, their age or appearance, and what they do).',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'My mother\'s name is Ayşe and she is a teacher. She has brown eyes. My brother is 8 years old and he likes playing football.',
        rubricCriteria: [
          'İki aile bireyinin doğru tanıtılması: 15 Puan',
          '3. tekil şahıs (-s / has / is) dilbilgisi uyumu: 10 Puan'
        ],
        sampleHighAnswer: 'My father\'s name is Ahmet and he is an engineer. He is tall and has short black hair. My sister is seven years old. She likes drawing pictures.',
        commonMistakes: '"He/She" öznesinde "have" yerine "has" ve fiilde "-s" takısını unutmak.'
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
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Evrendeki bu kusursuz uyum, ölçü ve düzen tesadüfen oluşamaz; her şeyi yaratan ve yöneten tek bir Yaratıcı (Allah) vardır.',
        rubricCriteria: [
          'Evrendeki düzenden somut örnek verilmesi: 10 Puan',
          'Bu düzenin tek bir yaratıcıya (Tevhid inancına) işaret ettiğinin açıklanması: 15 Puan'
        ],
        sampleHighAnswer: 'Güneş ve Dünya arasındaki mesafenin tam yaşamaya uygun olması, mevsimlerin aksamadan dönmesi ve canlıların birbirine uyumu evrende kusursuz bir ölçü olduğunu gösterir. Bu muhteşem düzen kendi kendine oluşamayacağından, her şeyi yaratan ve yöneten tek bir Allah\'ın (c.c.) varlığı ve birliği sonucuna ulaşırız.',
        commonMistakes: 'Soruyu sadece örnek sayıp Tevhid/Yaratıcı bağlantısını yazmamak.'
      },
      {
        id: 2,
        question: 'Esma-i Hüsna\'dan "Rahman", "Rahim", "Alim" ve "Kadir" isimlerinin anlamlarını kısaca yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Rahman: Dünyada tüm canlılara merhamet eden. Rahim: Ahirette inananlara merhamet eden. Alim: Her şeyi en ince ayrıntısına kadar bilen. Kadir: Her şeye gücü yeten.',
        rubricCriteria: [
          '4 güzel ismin doğru anlamları: 6+6+6+7 = 25 Puan'
        ],
        sampleHighAnswer: '• Rahman: Dünyada ayrım yapmaksızın bütün canlılara nimet veren, merhamet eden.\n• Rahim: Ahirette müminlere özel merhamet ve şefkat gösteren.\n• Alim: Gizli ve açık her şeyi hakkıyla bilen.\n• Kadir: Sonsuz güç ve kudret sahibi olan, dilediğini yapabilen.',
        commonMistakes: 'Semi (işiten) ve Basir (gören) isimlerini Alim (bilen) ile karıştırmak.'
      },
      {
        id: 3,
        question: 'İhlas suresinin temel mesajı nedir? Sureden öğrendiğimiz Allah inancına dair iki ilkeyi yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Temel mesaj Tevhid inancıdır. 1) Allah birdir (Ehad) ve her şey O\'na muhtaçtır (Samed). 2) Allah doğmamıştır, doğurmamıştır ve hiçbir şey O\'nun dengi değildir.',
        rubricCriteria: [
          'Tevhid ana temasının belirtilmesi: 9 Puan',
          'Sureden 2 temel ilkenin doğru yazılması: 16 Puan'
        ],
        sampleHighAnswer: 'İhlas suresinin ana mesajı Tevhid (Allah\'ın tekliği) inancıdır.\n1. Allah birdir ve eşi benzeri yoktur; bütün varlıklar O\'na muhtaçtır (Samed), O hiçbir şeye muhtaç değildir.\n2. Allah doğmamış ve doğurmamıştır; hiçbir varlık O\'na denk değildir.',
        commonMistakes: 'Samed kavramının anlamını yanlış yazmak.'
      },
      {
        id: 4,
        question: 'Dua nedir ve sadece istekte bulunmak için mi dua edilir? Günlük yaşamda nasıl dua edilmelidir?',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Dua insanın Allah ile iletişim kurmasıdır. Sadece istekte bulunmak için değil, şükretmek, hamdetmek ve af dilemek için de dua edilir. Samimi ve içtenlikle edilmelidir.',
        rubricCriteria: [
          'Duanın iletişim ve şükür yönünün vurgulanması: 15 Puan',
          'Dua adabının (samimiyet, gayretle birlikte dua) belirtilmesi: 10 Puan'
        ],
        sampleHighAnswer: 'Dua, kulun yüce Allah\'a (c.c.) içtenlikle yönelmesi, O\'nunla kurduğu manevi iletişimdir. Sadece bir şey isterken değil; sahip olduğumuz nimetlere şükretmek, sevinçlerimizi paylaşmak ve hatalarımızdan af dilemek için de dua ederiz. Önce üzerimize düşen gayreti gösterip sonra samimi bir kalple dua etmeliyiz.',
        commonMistakes: 'Duayı yalnızca zor durumda başvurulan bir eylem gibi tanımlamak.'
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
        points: 25,
        type: 'open_ended',
        correctAnswer: '1. Hadesten Taharet (Abdest/boy abdesti almak), 2. Necasetten Taharet (Beden, elbise ve yerin temizliği), 3. Setr-i Avret (Örtünme), 4. İstikbal-i Kıble (Kabe\'ye yönelme), 5. Vakit, 6. Niyet.',
        rubricCriteria: [
          '4 şartın doğru adlandırılması ve açıklanması: 25 Puan'
        ],
        sampleHighAnswer: '1. Hadesten Taharet: Abdest veya gerektiğinde boy abdesti almak.\n2. Necasetten Taharet: Namaz kılınacak yerin, elbisenin ve bedenin maddi kirlerden temiz olması.\n3. İstikbal-i Kıble: Yüzünü Kabe yönüne dönmek.\n4. Vakit ve Niyet: Namazı vaktinde kılmak ve kalben niyet etmek.',
        commonMistakes: 'İçindeki şartları (Kıyam, Rükü, Secde) dışındaki şartlar bölümüne yazmak.'
      },
      {
        id: 2,
        question: 'Namazın içindeki (rükün) şartlardan "Kıyam", "Kıraat", "Rükû" ve "Secde" kavramlarını sırasıyla tanımlayınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Kıyam: Ayakta durmak. Kıraat: Kur\'an okumak. Rükû: Elleri dizlere koyarak eğilmek. Secde: Alnı, burnu, elleri, dizleri ve ayak uçlarını yere koymak.',
        rubricCriteria: [
          'Her 4 rüknün doğru tanımlanması: 6+6+6+7 = 25 Puan'
        ],
        sampleHighAnswer: '• Kıyam: Namazda ayakta durmaktır.\n• Kıraat: Ayaktayken Kur\'an-ı Kerim\'den ayet veya sure okumaktır.\n• Rükû: Elleri dizlere koyup sırtı düz tutarak eğilmektir.\n• Secde: Alın, burun, eller, dizler ve ayak parmaklarını yere koyarak Allah\'a en yakın olunan duruşu yapmaktır.',
        commonMistakes: 'Kıyam ile Kade-i Ahire (son oturuş) kavramlarını karıştırmak.'
      },
      {
        id: 3,
        question: 'Abdestin farzları kaç tanedir ve nelerdir? Sırasıyla yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Abdestin 4 farzı vardır: 1) Yüzü yıkamak, 2) Elleri dirseklerle beraber yıkamak, 3) Başın dörtte birini meshetmek, 4) Ayakları topuklarla beraber yıkamak.',
        rubricCriteria: [
          '4 farzın eksiksiz ve doğru sınırlarla (dirsekler, topuklar) yazılması: 25 Puan'
        ],
        sampleHighAnswer: 'Abdestin 4 farzı şunlardır:\n1. Yüzü yıkamak.\n2. Elleri ve kolları dirseklerle beraber yıkamak.\n3. Başın en az dörtte birini ıslak elle meshetmek.\n4. Ayakları topuk kemikleriyle beraber yıkamak.',
        commonMistakes: 'Ağza ve burna su vermeyi (sünnettir) abdestin farzları arasında saymak.'
      },
      {
        id: 4,
        question: 'Cuma namazı ile bayram namazları neden topluca kılınır? Toplu ibadetlerin sosyal dayanışmaya iki katkısını yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'İnsanları bir araya getirir, kardeşlik duygularını pekiştirir, birbirinin halini hatırını sormayı ve yardımlaşmayı sağlar.',
        rubricCriteria: [
          'Birinci sosyal katkı (kardeşlik/tanışma): 12 Puan',
          'İkinci sosyal katkı (yardımlaşma/birlik duygusu): 13 Puan'
        ],
        sampleHighAnswer: '1. Aynı safta omuz omuza durmak insanlar arasında eşitlik ve kardeşlik bağını güçlendirir.\n2. Mahalle sakinleri birbirinin halini hatırını sorar; ihtiyaç sahiplerine yardım etme ve bayramlaşma fırsatı doğar.',
        commonMistakes: 'Sadece vakit bilgisini yazıp sosyal faydaya değinmemek.'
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
        points: 25,
        type: 'open_ended',
        correctAnswer: 'En az 8 karakter olmalı; büyük harf, küçük harf, rakam ve özel sembol içermeli; kişisel bilgiler (doğum tarihi/ad) kullanılmamalıdır. Örnek: Egitim#2026!',
        rubricCriteria: [
          '4 güvenlik kuralının doğru yazılması: 16 Puan',
          'Geçerli örnek parola yazımı: 9 Puan'
        ],
        sampleHighAnswer: '1. En az 8-12 karakter uzunluğunda olmalıdır.\n2. Büyük harf, küçük harf, rakam ve özel sembol (!, #, @) içermelidir.\n3. Doğum tarihi, ad-soyad veya 123456 gibi tahmin edilebilir bilgiler olmamalıdır.\n4. Farklı hesaplarda aynı parola kullanılmamalıdır.\nÖrnek: Kitap*58Okul!',
        commonMistakes: 'Örnek olarak "Adim1234" gibi kişisel bilgi içeren zayıf şifre yazmak.'
      },
      {
        id: 2,
        question: 'Siber zorbalık nedir? Bir arkadaşınız internette siber zorbalığa maruz kalırsa izlemesi gereken iki doğru adımı yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Siber zorbalık dijital ortamlarda başkalarına kasıtlı zarar verme/hakaret etme davranışıdır. Adımlar: Karşılık vermeyip kanıt (ekran görüntüsü) almak, kullanıcıyı engellemek ve durumu güvendiği bir yetişkin/öğretmenle paylaşmak.',
        rubricCriteria: [
          'Siber zorbalığın doğru tanımı: 10 Puan',
          'İki doğru korunma adımının yazılması: 15 Puan'
        ],
        sampleHighAnswer: 'Siber zorbalık; internet, sosyal medya veya oyunlar üzerinden bir kişiye kasıtlı olarak rahatsızlık vermek, hakaret etmek veya tehdit etmektir.\nYapılması Gerekenler:\n1. Zorbalık yapan kişiyle tartışmaya girmeden mesajların ekran görüntüsünü alıp kişiyi engellemek/şikayet etmek.\n2. Durumu hemen anne-baba, okul rehber öğretmeni veya güvendiği bir yetişkinle paylaşmak.',
        commonMistakes: 'Zorbaya aynı sertlikte küfür veya hakaretle karşılık vermeyi önermek.'
      },
      {
        id: 3,
        question: 'Bilgisayardaki donanım birimlerini "Giriş Birimleri" ve "Çıkış Birimleri" olarak ayırıp her gruba üçer örnek yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Giriş: Klavye, fare, mikrofon (veya kamera/tarayıcı). Çıkış: Monitör (ekran), yazıcı, hoparlör.',
        rubricCriteria: [
          '3 doğru giriş birimi: 12 Puan',
          '3 doğru çıkış birimi: 13 Puan'
        ],
        sampleHighAnswer: 'Giriş Birimleri (Veri girer): Klavye, Fare, Mikrofon (veya Web Kamerası).\nÇıkış Birimleri (Sonuç verir): Monitör, Yazıcı, Hoparlör (veya Projeksiyon).',
        commonMistakes: 'Yazıcıyı giriş birimi ya da mikrofonu çıkış birimi grubuna yazmak.'
      },
      {
        id: 4,
        question: 'Sistem yazılımı (işletim sistemi) ile uygulama yazılımı arasındaki farkı birer örnekle açıklayınız. Dosya uzantısı ne işe yarar? (.pdf ve .png uzantılarının türünü yazınız).',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Sistem yazılımı donanımı yönetir (Windows, Linux, macOS); uygulama yazılımı kullanıcıya özel iş yaptırır (Word, Paint, Scratch). Uzantı dosyanın türünü belirler (.pdf belge, .png görsel).',
        rubricCriteria: [
          'Yazılım türlerinin farkı ve örnekleri: 13 Puan',
          'Dosya uzantısı tanımı ile .pdf / .png açıklaması: 12 Puan'
        ],
        sampleHighAnswer: 'Sistem Yazılımı (İşletim Sistemi): Bilgisayar donanımlarını yöneten temel yazılımdır (Örn: Windows, Pardus).\nUygulama Yazılımı: Belirli bir görevi yapmak için kurulan programlardır (Örn: Scratch, Word).\nDosya Uzantısı: Dosyanın hangi tür veri içerdiğini ve hangi programla açılacağını belirler. ".pdf" taşınabilir belge dosyasıdır, ".png" resim/görsel dosyasıdır.',
        commonMistakes: 'RAM veya işlemciyi yazılım sanmak.'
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
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Algoritma bir problemi çözmek için izlenen mantıklı, net ve sıralı adımlar bütünüdür. 1. Başla, 2. Uyan, 3. Yüzünü yıka, 4. Kahvaltı yap, 5. Okul kıyafetlerini giy ve çantanı al, 6. Evden çık, 7. Bitir.',
        rubricCriteria: [
          'Algoritmanın doğru tanımı: 9 Puan',
          'Başla-Bitir adımlarının ve mantıklı sıranın kurulması: 16 Puan'
        ],
        sampleHighAnswer: 'Algoritma: Bir işi tamamlamak veya bir sorunu çözmek için tasarlanan, başı ve sonu belli, sıralı işlem adımlarıdır.\n1. Başla\n2. Saatin alarmıyla uyan\n3. Elini yüzünü yıka\n4. Kahvaltını yap\n5. Okul kıyafetini giy ve çantanı kontrol et\n6. Okula gitmek üzere evden çık\n7. Bitir',
        commonMistakes: 'Algoritmada "Başla" ve "Bitir" adımlarını yazmayı unutmak.'
      },
      {
        id: 2,
        question: 'Akış şemalarında kullanılan Elips (Oval), Dikdörtgen, Baklava (Eşkenar Dörtgen) ve Paralelkenar şekillerinin görevlerini yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Elips: Başla/Bitir. Dikdörtgen: İşlem. Baklava: Karar/Koşul (Evet-Hayır). Paralelkenar: Veri Giriş-Çıkış.',
        rubricCriteria: [
          'Her 4 sembolün doğru görevi: 6+6+7+6 = 25 Puan'
        ],
        sampleHighAnswer: '• Elips (Oval): Algoritmanın Başla ve Bitir noktalarını gösterir.\n• Dikdörtgen: Hesaplama, atama gibi işlem adımlarını gösterir.\n• Baklava (Eşkenar Dörtgen): Koşul ve karar (Evet/Hayır) kontrolü yapar.\n• Paralelkenar: Kullanıcıdan veri girişi veya ekrana çıktı vermeyi gösterir.',
        commonMistakes: 'Karar sembolünü dikdörtgenle karıştırmak.'
      },
      {
        id: 3,
        question: 'Klavyeden girilen iki sayının ortalamasını hesaplayıp sonucu ekranda gösteren algoritmayı adım adım yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: '1. Başla 2. Birinci sayıyı (A) oku 3. İkinci sayıyı (B) oku 4. Toplam = A + B 5. Ortalama = Toplam / 2 6. Ortalamayı ekrana yaz 7. Bitir.',
        rubricCriteria: [
          'Girdi adımları (A ve B sayılarının okunması): 8 Puan',
          'Toplama ve 2\'ye bölme formülü: 10 Puan',
          'Çıktı yazdırma ve Başla/Bitir uyumu: 7 Puan'
        ],
        sampleHighAnswer: '1. Başla\n2. 1. sayıyı gir (Sayi1)\n3. 2. sayıyı gir (Sayi2)\n4. Toplam = Sayi1 + Sayi2\n5. Ortalama = Toplam / 2\n6. Ortalama değerini ekrana yazdır\n7. Bitir',
        commonMistakes: 'Parantezsiz şekilde Sayi1 + Sayi2 / 2 yazarak işlem önceliği hatası yapmak.'
      },
      {
        id: 4,
        question: 'Programlamada "Sabit" ve "Değişken" kavramlarını tanımlayıp bir oyun projesi için iki değişken (örneğin puan, can) ve bir sabit (örneğin pi sayısı) örneği veriniz.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Değişken program çalışırken değeri değişebilen veri alanıdır (skor, kalan süre). Sabit ise program boyunca aynı kalan değerdir (pi=3.14, başlangıç hızı sınırı).',
        rubricCriteria: [
          'Sabit ve değişken tanımlarının doğruluğu: 13 Puan',
          'Oyun projesi üzerinden geçerli örnekler: 12 Puan'
        ],
        sampleHighAnswer: 'Değişken: Program çalışırken içeriğindeki değer artabilen veya azalabilen hafıza alanıdır. Örnek: Oyun skoru (puan), kalan can sayısı.\nSabit: Programın başından sonuna kadar değeri hiç değişmeyen veridir. Örnek: Pi sayısı (3.14) veya yerçekimi katsayısı.',
        commonMistakes: 'Oyundaki sürekli değişen skoru sabit sanmak.'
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
        points: 25,
        type: 'open_ended',
        correctAnswer: 'dindiğinde (zarf-fiil), yürümek (isim-fiil), anımsayan (sıfat-fiil)',
        rubricCriteria: [
          '"dindiğinde" zarf-fiil (zarf fiil eki: -dığında/-diğinde): 8 Puan',
          '"yürümek" isim-fiil (ek: -mak/-mek): 8 Puan',
          '"anımsayan" sıfat-fiil (ek: -an/-en): 9 Puan'
        ],
        sampleHighAnswer: '1. dindiğinde -> Zarf-fiil (-diğinde ekiyle zaman bildirir)\n2. yürümek -> İsim-fiil (-mek eki almıştır)\n3. anımsayan -> Sıfat-fiil (-an ekiyle şair ismini nitelemiştir)',
        commonMistakes: '"verir" çekimli fiilini fiilimsiyle karıştırmak veya eklerin türlerini birbirine karıştırmak.'
      },
      {
        id: 2,
        question: 'Bir köşe yazısı (fıkra) ile makale arasındaki en belirgin iki farkı dil, anlatım ve kanıtlama ihtiyacı bakımından yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Makale nesneldir, bilimsel verilerle kanıtlama amacı taşır, ciddi bir üslubu vardır. Fıkra (köşe yazısı) ise özneldir, kanıtlama amacı yoktur, yazar samimi ve akıcı bir dille güncel konuları işler.',
        rubricCriteria: [
          'Makalede kanıtlama ve nesnellik vurgusu: 13 Puan',
          'Fıkrada öznellik, güncellik ve samimi dil vurgusu: 12 Puan'
        ],
        sampleHighAnswer: '1. Kanıtlama Zorunluluğu: Makalede yazar öne sürdüğü iddiayı istatistik veya deneylerle kanıtlamak zorundadır; fıkrada ise kanıtlama kaygısı yoktur.\n2. Dil ve Üslup: Makale nesnel ve akademik bir dille yazılırken, fıkra samimi, konuşma havasında ve öznel bir dille kaleme alınır.',
        commonMistakes: 'Fıkrayı Nasreddin Hoca fıkraları (mizahi hikayeler) ile karıştırmak.'
      },
      {
        id: 3,
        question: '"Sanatçı, fildişi kulesine çekilip topluma sırtını dönemez; aksi halde ürettiği eserler soğuk bir taş parçasından farksız olur." sözünden hareketle sanatçının toplumsal sorumluluğu üzerine 4-5 cümlelik düşünce paragrafı yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Sanatçının toplumdan kopmaması, halkın duygularına ve sorunlarına ayna tutması gerektiği ifade edilmelidir.',
        rubricCriteria: [
          'Düşüncenin tutarlılığı ve temaya uygunluk: 10 Puan',
          'Cümle yapıları ve kelime zenginliği: 8 Puan',
          'Yazım ve noktalama kurallarına uyum: 7 Puan'
        ],
        sampleHighAnswer: 'Gerçek bir sanatçı, içinde yaşadığı toplumun sevinçlerini ve acılarını yüreğinde hisseden kişidir. Fildişi kule olarak nitelendirilen soyut ve izole dünyalarda üretilen eserler, halkın ruhuna dokunamaz. Sanat, insanla buluştuğu ve toplumsal meselelere ışık tuttuğu ölçüde ölümsüzleşir.',
        commonMistakes: 'Tekrar eden sığ cümleler kurmak ve paragraf bütünlüğünü sağlayamamak.'
      },
      {
        id: 4,
        question: 'Aşağıdaki cümlede geçen yazım yanlışlarını bularak cümlenin doğru halini yeniden yazınız:\n"24 kasım 1928 de TBMM\'nin başöğretmenlik unvanını kabul eden Mustafa Kemal Atatürk, türkçe\'nin gelişimine büyük önem vermiştir."',
        points: 25,
        type: 'open_ended',
        correctAnswer: '"24 Kasım 1928\'de TBMM\'nin başöğretmenlik unvanını kabul eden Mustafa Kemal Atatürk, Türkçenin gelişimine büyük önem vermiştir."',
        rubricCriteria: [
          'Kasım kelimesinin büyük yazılması: 6 Puan',
          '1928\'de kesme işareti ve sertleşme kuralı: 6 Puan',
          'Türkçenin kelimesinde kesme işaretinin kaldırılması: 13 Puan'
        ],
        sampleHighAnswer: 'Doğru Hali: "24 Kasım 1928\'de TBMM\'nin başöğretmenlik unvanını kabul eden Mustafa Kemal Atatürk, Türkçenin gelişimine büyük önem vermiştir."',
        commonMistakes: 'Türkçenin sözcüğünde kesme işareti kullanmak.'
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
        points: 25,
        type: 'open_ended',
        correctAnswer: 'EBOB(48,60) = 12 m. Çevre = 2×(48+60) = 216 m. Ağaç sayısı = 216 ÷ 12 = 18 ağaç.',
        rubricCriteria: [
          'EBOB(48,60) = 12 bulunması: 12 Puan',
          'Çevre / EBOB = 18 ağaç sonucunun bulunması: 13 Puan'
        ],
        sampleHighAnswer: 'Aralıkların en büyük olması için EBOB(48, 60) = 12 m bulunur.\nTarlanın çevresi = 2 × (48 + 60) = 216 m.\nGerekli ağaç sayısı = 216 ÷ 12 = 18 ağaç.',
        commonMistakes: 'EBOB yerine EKOK almak veya dikdörtgen çevresinde 2 ile çarpmayı unutmak.'
      },
      {
        id: 2,
        question: '(8⁴ × 4⁻²) / 2⁵ işleminin sonucunu 2\'nin kuvveti biçiminde yazarak bulunuz.',
        points: 25,
        type: 'open_ended',
        correctAnswer: '8⁴ = 2¹², 4⁻² = 2⁻⁴. Pay = 2⁸. 2⁸ / 2⁵ = 2³ = 8.',
        rubricCriteria: [
          'Tabanların 2\'ye çevrilmesi: 13 Puan',
          'Üs toplama/çıkarma ile 2³ = 8 bulunması: 12 Puan'
        ],
        sampleHighAnswer: '8⁴ = (2³)⁴ = 2¹²\n4⁻² = (2²)⁻² = 2⁻⁴\nPay = 2¹² × 2⁻⁴ = 2⁸\nSonuç = 2⁸ / 2⁵ = 2³ = 8.',
        commonMistakes: 'Bölme işleminde paydadaki üssü çıkarırken işaret hatası yapmak.'
      },
      {
        id: 3,
        question: '√75 + √48 - √12 işleminin sonucunu a√b biçiminde hesaplayınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: '5√3 + 4√3 - 2√3 = 7√3.',
        rubricCriteria: [
          'Karekök dışına çıkarma (5√3, 4√3, 2√3): 15 Puan',
          'Katsayı toplama/çıkarma (7√3): 10 Puan'
        ],
        sampleHighAnswer: '√75 = 5√3\n√48 = 4√3\n√12 = 2√3\n5√3 + 4√3 - 2√3 = (5 + 4 - 2)√3 = 7√3.',
        commonMistakes: 'Kök içindeki sayıları doğrudan toplayıp √111 yazmak.'
      },
      {
        id: 4,
        question: 'Alanı 180 cm² olan bir karenin bir kenar uzunluğu hangi iki ardışık doğal sayı arasındadır? Hangisine daha yakındır?',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Kenar = √180. 13²=169 ve 14²=196 olduğundan 13 ile 14 arasındadır ve 13\'e (180-169=11) 14\'ten (196-180=16) daha yakındır.',
        rubricCriteria: [
          'Tam kare sınırların (169 ve 196) tespiti: 15 Puan',
          '13\'e daha yakın olduğunun kanıtlanması: 10 Puan'
        ],
        sampleHighAnswer: 'Bir kenar = √180 cm.\n13² = 169 < 180 < 196 = 14² olduğundan 13 ile 14 arasındadır.\n180 - 169 = 11 birim, 196 - 180 = 16 birim olduğu için 13 sayısına daha yakındır.',
        commonMistakes: '180\'i tam kare gibi düşünmek veya sadece aralığı yazıp yakınlığı belirtmemek.'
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
        points: 25,
        type: 'open_ended',
        correctAnswer: '(x-3)(x+1) = 32 -> x² - 2x - 35 = 0 -> (x-7)(x+5) = 0. Tanım aralığı x > 3 olduğundan x = 7.',
        rubricCriteria: [
          'Logaritma toplamının çarpıma dönüştürülmesi ve 2⁵ = 32 yazımı: 12 Puan',
          'Köklerin bulunması (7 ve -5) ve tanım aralığı (x > 3) ile elenmesi: 13 Puan'
        ],
        sampleHighAnswer: 'log₂[(x - 3)(x + 1)] = 5 => (x - 3)(x + 1) = 2⁵ = 32\nx² - 2x - 35 = 0 => (x - 7)(x + 5) = 0 => x = 7 veya x = -5.\nLogaritma içi pozitif olmalı (x - 3 > 0 => x > 3) olduğundan x = -5 elenir. ÇK = {7}.',
        commonMistakes: 'Tanım kümesini kontrol etmeyip -5 kökünü de çözüm kümesine dahil etmek.'
      },
      {
        id: 2,
        question: 'Bir (aₙ) aritmetik dizisinde a₄ = 14 ve a₁₀ = 38 olduğuna göre bu dizinin ortak farkını (d) ve ilk 10 teriminin toplamını (S₁₀) hesaplayınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'a₁₀ - a₄ = 6d = 24 -> d = 4. a₁ = 14 - 3(4) = 2. S₁₀ = (10/2)×(2 + 38) = 200.',
        rubricCriteria: [
          'Ortak fark d = 4 bulunması: 10 Puan',
          'İlk terim a₁ = 2 bulunması: 5 Puan',
          'S₁₀ = 200 toplamının hesaplanması: 10 Puan'
        ],
        sampleHighAnswer: 'a₁₀ - a₄ = 6d = 38 - 14 = 24 => d = 4\na₁ = a₄ - 3d = 14 - 12 = 2\nS₁₀ = (10 / 2) × (a₁ + a₁₀) = 5 × (2 + 38) = 200.',
        commonMistakes: 'S₁₀ formülünde n/2 çarpanını unutmak.'
      },
      {
        id: 3,
        question: 'f(x) = log_(x-2)(9 - x²) fonksiyonunun en geniş tanım kümesindeki tam sayı değerlerinin toplamını bulunuz.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'x-2 > 0 (x>2), x-2 ≠ 1 (x≠3), 9-x² > 0 (-3<x<3). Bu şartları sağlayan tam sayı yoktur; toplam = 0 (Boş küme).',
        rubricCriteria: [
          'Üç logaritma tanım koşulunun eksiksiz yazılması: 15 Puan',
          'Kesişimin boş küme olduğunun gösterilmesi: 10 Puan'
        ],
        sampleHighAnswer: '1) Taban > 0 => x - 2 > 0 => x > 2\n2) Taban ≠ 1 => x - 2 ≠ 1 => x ≠ 3\n3) Üst > 0 => 9 - x² > 0 => -3 < x < 3\n2 < x < 3 aralığında tam sayı olmadığından ÇK = ∅ (Tam sayı yoktur).',
        commonMistakes: 'Tabanın 1 olamayacağı şartını gözden kaçırmak.'
      },
      {
        id: 4,
        question: 'İlk terimi a₁ = 3 ve ortak çarpanı r = 2 olan bir (bₙ) geometrik dizisinin 6. terimini (b₆) ve ilk 6 teriminin toplamını bulunuz.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'b₆ = 3 × 2⁵ = 96. S₆ = 3 × (2⁶ - 1) / (2 - 1) = 3 × 63 = 189.',
        rubricCriteria: [
          'b₆ = 96 bulunması: 12 Puan',
          'Geometrik dizi toplamı S₆ = 189 bulunması: 13 Puan'
        ],
        sampleHighAnswer: 'b₆ = a₁ · r⁵ = 3 · 2⁵ = 3 · 32 = 96\nS₆ = a₁ · (r⁶ - 1) / (r - 1) = 3 · (64 - 1) / 1 = 189.',
        commonMistakes: 'Geometrik dizide genel terim formülünde rⁿ yerine rⁿ⁻¹ kullanmayı karıştırmak.'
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
      }
    ]
  },
  ...MEB_5TH_GRADE_TERM2_PACKS,
];
