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
  // 1. 5. SINIF MATEMATİK 1. DÖNEM 1. YAZILI (YENİ MAARİF MODELİ)
  {
    id: 'meb-5-mat-1',
    gradeLevel: '5. Sınıf',
    subject: 'Matematik',
    examTerm: '1. Dönem 1. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 1. Senaryo (Açık Uçlu ve Süreç Odaklı Sorular)',
    learningOutcomes: [
      'M.5.1.1.1. En çok dokuz basamaklı doğal sayıları okur ve yazar.',
      'M.5.1.1.2. En çok dokuz basamaklı doğal sayıların bölüklerini, basamaklarını ve basamak değerlerini belirtir.',
      'M.5.1.2.1. En çok beş basamaklı doğal sayılarla toplama ve çıkarma işlemi yapar.',
      'M.5.1.2.5. Doğal sayılarla dört işlem yapmayı gerektiren problemleri çözer.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: 'Türkiye genelinde bir kitap okuma kampanyasında "Üç yüz kırk iki milyon seksen beş bin altı yüz on dört" adet kitap dağıtılmıştır. Bu sayıyı rakamlarla yazıp milyonlar, binler ve birler bölüklerindeki sayıları ayrı ayrı gösteriniz.',
        points: 20,
        type: 'open_ended',
        correctAnswer: 'Sayı: 342.085.614 | Milyonlar Bölüğü: 342 | Binler Bölüğü: 085 (veya 85) | Birler Bölüğü: 614',
        rubricCriteria: [
          'Sayının rakamla doğru yazılması (342.085.614): 10 Puan',
          'Bölüklerin doğru adlandırılıp ayrılması: 10 Puan'
        ],
        sampleHighAnswer: 'Sayının rakamla yazılışı: 342.085.614\nMilyonlar bölüğü: 342\nBinler bölüğü: 085\nBirler bölüğü: 614',
        commonMistakes: 'Binler bölüğünde "seksen beş bin" ifadesi için sıfırı unutarak 342.85.614 yazmak basamak kaybına yol açar.'
      },
      {
        id: 2,
        question: 'Bir okul kütüphanesinde 1. dönem 14.850 kitap vardı. Yıl içinde 3.425 yeni kitap bağışlandı ve 1.180 eskiyen kitap geri dönüşüme gönderildi. Kütüphanede son durumda kaç kitap kaldığını işlem basamaklarını göstererek bulunuz.',
        points: 20,
        type: 'open_ended',
        correctAnswer: '14.850 + 3.425 = 18.275; 18.275 - 1.180 = 17.095 kitap kalmıştır.',
        rubricCriteria: [
          'Bağışlanan kitapların toplamaya eklenmesi: 10 Puan',
          'Çıkarılan kitapların doğru çıkarılması ve sonuç (17.095): 10 Puan'
        ],
        sampleHighAnswer: 'Adım 1: Toplam kitap sayısı = 14.850 + 3.425 = 18.275\nAdım 2: Kalan kitap sayısı = 18.275 - 1.180 = 17.095 kitap kalmıştır.',
        commonMistakes: 'Elden toplamada eldeleri unutmak ve çıkarma işleminde onluk bozmayı atlamak.'
      },
      {
        id: 3,
        question: '7, 0, 4, 9, 2 rakamlarının her biri birer kez kullanılarak yazılabilecek; beş basamaklı en büyük çift sayı ile beş basamaklı en küçük tek sayıyı yazınız.',
        points: 20,
        type: 'open_ended',
        correctAnswer: 'En büyük çift sayı: 97.402 (veya 97.204) | En küçük tek sayı: 20.479',
        rubricCriteria: [
          'En büyük çift sayının doğru yazımı: 10 Puan',
          'En küçük tek sayının doğru yazımı (sıfırın başa gelmemesi): 10 Puan'
        ],
        sampleHighAnswer: 'En büyük çift sayı: 97.402 (Son basamak 2 veya 4 veya 0 olmalı; 97.420 daha büyüktür: 97.420)\nEn küçük tek sayı: 20.479 (Sıfır başa gelemeyeceğinden 2 ile başlar, tek olması için son basamak 7 veya 9 olur).',
        commonMistakes: 'En küçük sayıyı yazarken 0 ile başlamak (dört basamaklıya düşer) veya son basamağın tek/çift kuralına dikkat etmemek.'
      },
      {
        id: 4,
        question: 'Bir manav toptancıdan kilogramı 18 TL olan elmalardan 65 kg satın almıştır. Nakliye için 120 TL ödeyen manav, tüm elmaların kilosunu 26 TL\'den sattığına göre bu satıştan kaç TL kâr etmiştir? Adım adım hesaplayınız.',
        points: 20,
        type: 'open_ended',
        correctAnswer: 'Maliyet: (65 × 18) + 120 = 1.170 + 120 = 1.290 TL. Gelir: 65 × 26 = 1.690 TL. Kâr: 1.690 - 1.290 = 400 TL.',
        rubricCriteria: [
          'Alış maliyetinin ve nakliyenin hesaplanması: 8 Puan',
          'Toplam satış gelirinin hesaplanması: 6 Puan',
          'Kârın doğru bulunması (400 TL): 6 Puan'
        ],
        sampleHighAnswer: '1) Elma maliyeti: 65 × 18 = 1.170 TL\n2) Toplam gider: 1.170 + 120 = 1.290 TL\n3) Satış geliri: 65 × 26 = 1.690 TL\n4) Kâr = Gelir - Gider = 1.690 - 1.290 = 400 TL kâr elde etmiştir.',
        commonMistakes: 'Nakliye masrafını kâr hesabına dahil etmeyi unutmak.'
      },
      {
        id: 5,
        question: 'Bir örüntüde 1. terim 7 olup sonraki her terim bir önceki terime 6 eklenerek oluşturulmaktadır. Bu örüntünün 6. terimini ve 8. terimini bularak aralarındaki farkı gösteriniz.',
        points: 20,
        type: 'open_ended',
        correctAnswer: 'Örüntü: 7, 13, 19, 25, 31, 37, 43, 49. 6. terim = 37, 8. terim = 49. Fark: 49 - 37 = 12.',
        rubricCriteria: [
          'Örüntü kuralının doğru uygulanıp terimlerin bulunması: 12 Puan',
          'Farkın doğru hesaplanması (12): 8 Puan'
        ],
        sampleHighAnswer: '1. terim: 7\n2. terim: 13\n3. terim: 19\n4. terim: 25\n5. terim: 31\n6. terim: 37\n7. terim: 43\n8. terim: 49\nFark: 49 - 37 = 12',
        commonMistakes: 'İlk terimi saymayıp 1. adıma 6 ekleyerek 13 ile başlamak.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Bize bir sayının basamak değeri ile sayı değeri arasındaki farkı günlük hayattan bir örnekle açıklar mısın?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Sayı değeri rakamın kendi değeridir (0-9 arası).',
          'Basamak değeri ise o rakamın sayıda bulunduğu yere (onlar, yüzler, binler vb.) göre kazandığı değerdir.',
          'Örnek: 5 sayısı cebindeki 5 TL iken, 500 sayısındaki 5 yüzlük banknot gibidir.'
        ],
        teacherFeedbackTip: 'Harika bir açıklama! Basamağın rakama kattığı gücü çok net ifade ettin.',
        difficulty: 'Kolay',
        voicePrompt: 'Bize bir sayının basamak değeri ile sayı değeri arasındaki farkı açıklar mısın?'
      },
      {
        id: 2,
        question: 'Bir problem çözerken Polya\'nın 4 adımından bahset: Problemi çözmeye başlamadan önce ilk ne yapmalısın?',
        category: 'yorum',
        expectedKeyPoints: [
          '1. Problemi Anlama (Verilenleri ve istenenleri belirleme)',
          '2. Plan Yapma (Hangi işlemlerin yapılacağını tasarlama)',
          '3. Planı Uygulama (İşlemleri dikkatle yapma)',
          '4. Kontrol Etme (Sağlama yapma)'
        ],
        teacherFeedbackTip: 'Tam bir matematikçi gibi sistematik düşündün. Özellikle kontrol etme aşaması sınavda sıfır hata yaptırır.',
        difficulty: 'Orta',
        voicePrompt: 'Bir matematik problemini çözmeye başlamadan önce ilk ne yapmalısın?'
      }
    ]
  },

  // 2. 5. SINIF FEN BİLİMLERİ 1. DÖNEM 1. YAZILI
  {
    id: 'meb-5-fen-1',
    gradeLevel: '5. Sınıf',
    subject: 'Fen Bilimleri',
    examTerm: '1. Dönem 1. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB 1. Senaryo (Güneş, Dünya ve Ay Ünitesi Açık Uçlu Sınav)',
    learningOutcomes: [
      'F.5.1.1.1. Güneş’in yapısı ve dönme hareketini açıklar.',
      'F.5.1.2.1. Ay’ın yapısı ve özelliklerini açıklar.',
      'F.5.1.3.1. Ay’ın dönme ve dolanma hareketlerini açıklar.',
      'F.5.1.4.1. Ay’ın evrelerini ve bu evrelerin oluşma sebeplerini model üzerinde gösterir.'
    ],
    writtenQuestions: [
      {
        id: 1,
        question: 'Güneş\'in şekli, katmanları ve yaydığı enerji türleri hakkında bilgi veriniz. Güneş olmasaydı Dünya\'daki yaşam nasıl etkilenirdi? İki somut gerekçe belirtiniz.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Güneş küre şeklindedir, gazlardan oluşur. Isı ve ışık enerjisi yayar. Güneş olmasaydı fotosentez durur, besin zinciri çöker ve Dünya donarak yaşam sona ererdi.',
        rubricCriteria: [
          'Güneşin yapısı ve şekli (Küre, gaz, katmanlar): 10 Puan',
          'Isı ve ışık kaynağı oluşunun belirtilmesi: 5 Puan',
          'Yaşam için önemi ve 2 gerekçe (Fotosentez, sıcaklık): 10 Puan'
        ],
        sampleHighAnswer: 'Güneş orta büyüklükte bir yıldızdır ve küre biçimindedir. Çekirdek, ışık küre, renk küre ve taç küre katmanlarından oluşur. Güneş olmasaydı bitkiler fotosentez yapamaz ve Dünya sıfırın altında yüzlerce derece soğuyarak tüm canlılar donardı.',
        commonMistakes: 'Güneş\'i katı bir kayaç olarak düşünmek veya katmanlarını Dünya\'nın katmanlarıyla karıştırmak.'
      },
      {
        id: 2,
        question: 'Ay\'da atmosferin yok denecek kadar az olmasının sonuçlarından 3 tanesini maddeler halinde yazınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: '1. Gece ile gündüz arasındaki sıcaklık farkı çok yüksektir. 2. Hava olayları (rüzgar, yağmur) görülmez. 3. Gök taşları sürtünmeyle yanmadan doğrudan çarparak kraterleri oluşturur.',
        rubricCriteria: [
          'Sıcaklık farkının yüksek olduğunun belirtilmesi: 9 Puan',
          'Hava olaylarının görülmediğinin belirtilmesi: 8 Puan',
          'Krater oluşumu veya sesin iletilmemesinin belirtilmesi: 8 Puan'
        ],
        sampleHighAnswer: '1) Gece ile gündüz arasında 200°C\'yi aşan aşırı sıcaklık farkı vardır.\n2) Rüzgar ve yağış olmadığı için astronotların ayak izleri bozulmadan kalır.\n3) Atmosfer koruması olmadığı için meteorlar yüzeye çarparak derin kraterler oluşturur.',
        commonMistakes: 'Ay\'da yerçekimi olmadığını söylemek (Yerçekimi vardır, ancak Dünya\'nın yaklaşık altıda biridir).'
      },
      {
        id: 3,
        question: 'Ay\'ın ana evrelerini sırasıyla yazarak "Dolunay" evresinin hangi iki ana evre arasında yer aldığını belirtiniz.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Ana evreler: Yeni Ay, İlk Dördün, Dolunay, Son Dördün. Dolunay evresi İlk Dördün ile Son Dördün arasındadır.',
        rubricCriteria: [
          'Dört ana evrenin sırasıyla doğru yazılması: 15 Puan',
          'Dolunay\'ın konumunun doğru tespiti: 10 Puan'
        ],
        sampleHighAnswer: 'Ay\'ın ana evreleri:\n1. Yeni Ay\n2. İlk Dördün\n3. Dolunay\n4. Son Dördün\nDolunay evresi, İlk Dördün evresinden yaklaşık bir hafta sonra, Son Dördün evresinden ise yaklaşık bir hafta önce gerçekleşir.',
        commonMistakes: 'Ara evreler olan Hilal ve Şişkin Ay\'ı ana evrelerle karıştırmak.'
      },
      {
        id: 4,
        question: 'Dünya\'dan gökyüzüne baktığımızda Güneş ile Ay\'ı gökyüzünde hemen hemen aynı büyüklükte görmemizin bilimsel sebebini açıklayınız.',
        points: 25,
        type: 'open_ended',
        correctAnswer: 'Perspektif etkisi: Güneş, Ay\'dan yaklaşık 400 kat daha büyüktür ancak Dünya\'ya Ay\'dan yaklaşık 400 kat daha uzaktadır. Uzaktaki cisimler daha küçük göründüğünden boyutları eşitmiş gibi algılanır.',
        rubricCriteria: [
          'Güneşin Ay\'dan çok daha büyük olduğunun belirtilmesi: 10 Puan',
          'Uzaklık farkı ve perspektif etkisinin doğru açıklanması: 15 Puan'
        ],
        sampleHighAnswer: 'Bunun sebebi optik perspektiftir. Güneş gerçekte Ay\'dan yüzlerce kat daha büyüktür. Ancak Güneş Dünya\'ya 150 milyon km uzaktayken, Ay sadece yaklaşık 384 bin km uzaktadır. Uzaktaki nesneler küçük göründüğü için ikisi de gökyüzünde benzer büyüklükte algılanır.',
        commonMistakes: 'Güneş ile Ay\'ın gerçekte aynı büyüklükte olduğunu sanmak.'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Neden Dünya\'dan baktığımızda Ay\'ın hep aynı yüzünü görürüz? Bize açıklar mısın?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Ay kendi etrafında yaklaşık 27.3 günde döner.',
          'Ay\'ın Dünya etrafındaki dolanma süresi de aynıdır (yaklaşık 27.3 gün).',
          'Bu iki sürenin birbirine eşit olması (kütleçekim kilidi) sebebiyle Dünya\'dan hep aynı yüzü görünür.'
        ],
        teacherFeedbackTip: 'Mükemmel bir fiziksel çıkarım! Dönme ve dolanma sürelerinin eşitliğini çok güzel yakaladın.',
        difficulty: 'Orta',
        voicePrompt: 'Neden Dünya\'dan baktığımızda Ay\'ın hep aynı yüzünü görürüz?'
      },
      {
        id: 2,
        question: 'Astronot Neil Armstrong\'un 1969 yılında Ay\'a bastığı ayak izinin bugün bile hiç bozulmadan durmasının sebebi nedir?',
        category: 'bilgi',
        expectedKeyPoints: [
          'Ay\'da atmosfer (hava küre) yoktur.',
          'Rüzgar, yağmur, kar gibi aşındırıcı hava olayları gerçekleşmez.',
          'Toprak erozyona uğramadığı için izler milyonlarca yıl korunur.'
        ],
        teacherFeedbackTip: 'Harika bir bilimsel tespit! Hava olaylarının yokluğunu kanıtıyla sundun.',
        difficulty: 'Kolay',
        voicePrompt: 'Astronotun Ay\'daki ayak izinin hiç bozulmamasının sebebi nedir?'
      }
    ]
  },

  // 3. 8. SINIF TÜRKÇE LGS 1. DÖNEM 1. YAZILI
  {
    id: 'meb-8-turkce-1',
    gradeLevel: '8. Sınıf (LGS)',
    subject: 'Türkçe',
    examTerm: '1. Dönem 1. Yazılı',
    durationMinutes: 40,
    totalPoints: 100,
    mebScenario: 'MEB Ortak Yazılı Senaryosu (Metin Tahlili & Fiilimsiler)',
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
        commonMistakes: 'Fıkrayı Nasreddin Hoca fıkraları (mizahi hikayeler) ile karıştırmak; gazete köşe yazısı olduğunu unutmak.'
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
        sampleHighAnswer: 'Gerçek bir sanatçı, içinde yaşadığı toplumun sevinçlerini ve acılarını yüreğinde hisseden kişidir. Fildişi kule olarak nitelendirilen soyut ve izole dünyalarda üretilen eserler, halkın ruhuna dokunamaz. Sanat, insanla buluştuğu ve toplumsal meselelere ışık tuttuğu ölçüde ölümsüzleşir. Bu yüzden yazar ve şairler daima halkın nefesini eserlerine üflemelidir.',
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
          'Türkçenin kelimesinde yapım ekinden sonra gelen çekim ekinin kesmeyle ayrılmaması: 13 Puan'
        ],
        sampleHighAnswer: 'Doğru Hali: "24 Kasım 1928\'de TBMM\'nin başöğretmenlik unvanını kabul eden Mustafa Kemal Atatürk, Türkçenin gelişimine büyük önem vermiştir."\nYanlışlar: "kasım" -> "Kasım" (Belirli tarih), "1928 de" -> "1928\'de" (Kesme işareti), "türkçe\'nin" -> "Türkçenin" (Yapım eki almış özel isimlere gelen çekim ekleri kesmeyle ayrılmaz).',
        commonMistakes: 'Türkçenin sözcüğünde kesme işareti kullanmak (TDK kuralı: -ce yapım eki aldığından kesme işareti konmaz).'
      }
    ],
    oralQuestions: [
      {
        id: 1,
        question: 'Bize bir paragrafta "ana düşünce" ile "konu" arasındaki farkı tek bir cümleyle özetleyebilir misin?',
        category: 'muhakeme',
        expectedKeyPoints: [
          'Konu metinde "neyin anlatıldığıdır" (hakkında yazılan şey).',
          'Ana fikir ise yazarın okuyucuya "vermek istediği temel mesaj veya derstir".'
        ],
        teacherFeedbackTip: 'Harika bir ayrım yaptın! Konu metnin başlığı gibi iken, ana düşünce yazarın savunduğu cümledir.',
        difficulty: 'Kolay',
        voicePrompt: 'Bir paragrafta ana düşünce ile konu arasındaki farkı nasıl açıklarsın?'
      }
    ]
  }
];
