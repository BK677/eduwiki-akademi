import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Award,
  BookmarkCheck,
  BookMarked,
  CheckCircle2,
  Clock,
  FileCheck,
  Flag,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';

type BurslulukSubject = 'Türkçe' | 'Matematik' | 'Fen Bilimleri' | 'Sosyal, Din & İngilizce';

interface IokbsQuestion {
  id: number;
  subject: BurslulukSubject;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctAnswer: number;
  explanation: string;
}

const IOKBS_QUESTION_BANK: IokbsQuestion[] = [
  // TÜRKÇE (1-6)
  {
    id: 1,
    subject: 'Türkçe',
    topic: 'Sözcükte Anlam (Mecaz & Gerçek)',
    question:
      'Aşağıdaki cümlelerin hangisinde "sıcak" sözcüğü gerçek anlamının dışında (mecaz anlamda) kullanılmıştır?',
    options: [
      'Fırından yeni çıkan sıcak ekmeği masaya koyduk.',
      'Yaz öğlenleri Antalya sokakları oldukça sıcak olur.',
      'Yeni sınıf arkadaşımız bizi çok sıcak karşıladı.',
      'Termostaki sıcak çay hâlâ buhar çıkarıyordu.',
    ],
    correctAnswer: 2,
    explanation: '"Sıcak karşılamak" ısı yüksekliği değil, samimi ve içten davranmak anlamında mecazdır.',
  },
  {
    id: 2,
    subject: 'Türkçe',
    topic: 'Paragrafta Ana Düşünce',
    question:
      '"Bir ağacı büyütmek için ona bir gün kova dolusu su dökmek değil, her hafta düzenli ilgi göstermek gerekir. Bilgi birikimi de tıpkı böyledir." Bu parçada vurgulanmak istenen ana düşünce hangisidir?',
    options: [
      'Ağaçlar sadece yaz aylarında sulanmalıdır.',
      'Başarı, bir seferlik büyük çabadan çok düzenli çalışmayla gelir.',
      'Tek günde bütün konuları ezberlemek mümkündür.',
      'Doğa yürüyüşleri öğrenme hızını doğrudan artırır.',
    ],
    correctAnswer: 1,
    explanation: 'Metin, ağaç bakımı üzerinden bilgi ve başarının düzenli ve sürekli çalışma gerektirdiğini vurgular.',
  },
  {
    id: 3,
    subject: 'Türkçe',
    topic: 'Ekler ve Sözcük Yapısı',
    question:
      'Aşağıdaki sözcüklerden hangisi aldığı ek sayesinde yeni bir anlam kazanmış (türemiş) sözcüktür?',
    options: ['kitaplar', 'evimiz', 'gözlük', 'okulda'],
    correctAnswer: 2,
    explanation: '"Göz" köküne gelen "-lük" yapım ekidir ve yeni bir nesne adı ("gözlük") türetmiştir; diğerleri çekim ekidir.',
  },
  {
    id: 4,
    subject: 'Türkçe',
    topic: 'Cümlede Anlam İlişkileri',
    question: 'Hangi cümlede amaç–sonuç ilişkisi vardır?',
    options: [
      'Yağmur yağdığı için pikniği erteledik.',
      'Bilim fuarına proje yetiştirmek üzere kütüphaneye gitti.',
      'Çok koştuğundan dolayı nefes nefese kalmıştı.',
      'Alarm çalmayınca servise biraz geç kaldı.',
    ],
    correctAnswer: 1,
    explanation: '"Proje yetiştirmek üzere" ifadesi gerçekleşmesi hedeflenen amacı bildirir.',
  },
  {
    id: 5,
    subject: 'Türkçe',
    topic: 'Yazım Kuralları',
    question: 'Aşağıdaki cümlelerin hangisinde "de/da"nın yazımıyla ilgili bir yanlışlık vardır?',
    options: [
      'Bu hafta sonu müze gezisine senin de gelmeni istiyoruz.',
      'Çantamda iki adet yedek kurşun kalem taşıyorum.',
      'Okul bahçesindeki törende şiir de okundu.',
      'Dün akşamki maçta bizim takımda çok iyi oynadı.',
    ],
    correctAnswer: 3,
    explanation: '"Bizim takım da çok iyi oynadı" cümlesinde "da" bağlaçtır ve ayrı yazılmalıdır.',
  },
  {
    id: 6,
    subject: 'Türkçe',
    topic: 'Noktalama İşaretleri',
    question:
      'Öğretmen sınıfa dönüp( ) "Yarınki deney için büyüteç getirmeyi unutmayın( )" dedi( ) cümlesinde ayraçlara sırasıyla hangi işaretler gelmelidir?',
    options: [
      '(,) (!) (.)',
      '(:) (.) (.)',
      '(;) (.) (!)',
      '(,) (?) (.)',
    ],
    correctAnswer: 0,
    explanation: 'Aktarma sözden önce virgül, alıntı uyarısının sonunda ünlem veya nokta, cümle sonunda nokta kullanılır.',
  },
  {
    id: 7,
    subject: 'Türkçe',
    topic: 'Söz Sanatları ve Benzetme',
    question:
      '"Kış güneşinin altında bembeyaz kar taneleri pamuk tarlası gibi uzanıyordu." cümlesinde aşağıdaki söz sanatlarından hangisi vardır?',
    options: [
      'Kişileştirme (İnsana özgü özellik verme)',
      'Benzetme (Teşbih)',
      'Abartma (Mübalağa)',
      'Konuşturma (İntak)',
    ],
    correctAnswer: 1,
    explanation: '"Pamuk tarlası gibi" ifadesiyle karla kaplı alan pamuk tarlasına benzetilmiştir.',
  },
  {
    id: 8,
    subject: 'Türkçe',
    topic: 'Öznel ve Nesnel Yargılar',
    question: 'Aşağıdaki cümlelerin hangisinde kişiden kişiye değişmeyen "nesnel" bir yargı vardır?',
    options: [
      'Türkiye’nin en büyüleyici şehri kesinlikle İzmir’dir.',
      'Bu macera romanı şimdiye kadar okuduğum en sürükleyici kitaptı.',
      'Cumhuriyet 29 Ekim 1923 tarihinde ilan edilmiştir.',
      'Sonbahar mevsimi insana her zaman tarifsiz bir huzur verir.',
    ],
    correctAnswer: 2,
    explanation: 'Cumhuriyetin ilan tarihi herkesçe kanıtlanabilir, kişisel görüş içermeyen nesnel bir bilgidir.',
  },

  // MATEMATİK (9-16)
  {
    id: 9,
    subject: 'Matematik',
    topic: 'Doğal Sayılar ve Bölükler',
    question:
      '407 852 190 sayısının binler bölüğündeki rakamların sayı değerleri toplamı kaçtır?',
    options: ['11', '15', '17', '19'],
    correctAnswer: 1,
    explanation: 'Binler bölüğü 852’dir. Rakamların sayı değerleri toplamı 8 + 5 + 2 = 15 olur.',
  },
  {
    id: 10,
    subject: 'Matematik',
    topic: 'Kesirlerle İşlemler',
    question:
      'Bir kütüphanedeki 120 kitabın 2/5’i roman, 1/4’ü bilim kitabı ve geriye kalanı şiir kitabıdır. Şiir kitaplarının sayısı kaçtır?',
    options: ['36', '42', '48', '78'],
    correctAnswer: 1,
    explanation: 'Roman: 120 × 2/5 = 48. Bilim: 120 × 1/4 = 30. Şiir: 120 − (48 + 30) = 42.',
  },
  {
    id: 11,
    subject: 'Matematik',
    topic: 'Ondalık Gösterim ve Yüzdeler',
    question:
      'Etiket fiyatı 250 TL olan bir okul çantasına %20 indirim yapılıyor. Çantanın indirimli satış fiyatı kaç TL olur?',
    options: ['180 TL', '200 TL', '210 TL', '230 TL'],
    correctAnswer: 1,
    explanation: '250 × 20/100 = 50 TL indirim yapılır. İndirimli fiyat = 250 − 50 = 200 TL.',
  },
  {
    id: 12,
    subject: 'Matematik',
    topic: 'Geometrik Kavramlar & Açılar',
    question:
      'İki iç açısının ölçüsü 48° ve 67° olan bir üçgenin üçüncü iç açısının ölçüsü kaç derecedir ve türü nedir?',
    options: [
      '55° · Dar Açılı',
      '65° · Dar Açılı',
      '75° · Dik Açılı',
      '95° · Geniş Açılı',
    ],
    correctAnswer: 1,
    explanation: 'Üçgenin iç açıları toplamı 180°dir: 180 − (48 + 67) = 65°. Tüm açılar 90°den küçük olduğu için dar açılıdır.',
  },
  {
    id: 13,
    subject: 'Matematik',
    topic: 'Alan ve Çevre Ölçme',
    question:
      'Çevresi 44 cm olan bir dikdörtgenin uzun kenarı, kısa kenarından 6 cm daha uzundur. Bu dikdörtgenin alanı kaç cm²dir?',
    options: ['88 cm²', '104 cm²', '112 cm²', '128 cm²'],
    correctAnswer: 2,
    explanation: 'Kısa + Uzun = 44 ÷ 2 = 22 cm. (22 − 6) ÷ 2 = 8 cm kısa, 14 cm uzun kenar. Alan = 8 × 14 = 112 cm².',
  },
  {
    id: 14,
    subject: 'Matematik',
    topic: 'Veri Toplama ve Aritmetik Ortalama',
    question:
      'Zeynep ilk üç matematik denemesinden 82, 88 ve 94 puan almıştır. Dört denemenin ortalamasının 90 olması için 4. denemeden kaç puan almalıdır?',
    options: ['92', '94', '96', '98'],
    correctAnswer: 2,
    explanation: 'Toplam puan 4 × 90 = 360 olmalı. İlk üç toplam: 82 + 88 + 94 = 264. 360 − 264 = 96.',
  },
  {
    id: 15,
    subject: 'Matematik',
    topic: 'Üslü İfadeler ve İşlem Önceliği',
    question:
      '4² + 3³ × 2 işleminin sonucu kaçtır?',
    options: ['43', '70', '86', '98'],
    correctAnswer: 1,
    explanation: 'Önce üslü ifadeler hesaplanır: 4² = 16, 3³ = 27. Çarpma önceliklidir: 27 × 2 = 54. Son olarak 16 + 54 = 70.',
  },
  {
    id: 16,
    subject: 'Matematik',
    topic: 'Zaman Ölçme ve Süre Hesabı',
    question:
      'Saat 09:45’te başlayan bir bilim atölyesi 2 saat 35 dakika sürmüştür. Atölye saat kaçta sona ermiştir?',
    options: ['11:20', '12:10', '12:20', '12:30'],
    correctAnswer: 2,
    explanation: '09:45 + 2 saat = 11:45. 11:45 üzerine 35 dakika eklenirse (15 dk -> 12:00, kalan 20 dk -> 12:20) sonuç 12:20 olur.',
  },

  // FEN BİLİMLERİ (17-24)
  {
    id: 17,
    subject: 'Fen Bilimleri',
    topic: 'Güneş, Dünya ve Ay',
    question:
      'Ay’ın Dünya’dan bakıldığında farklı şekillerde (evrelere ayrılmış) görünmesinin temel nedeni aşağıdakilerden hangisidir?',
    options: [
      'Ay’ın kendi ışığını farklı renklerde üretmesi',
      'Ay’ın Dünya etrafında dolanması ve Güneş ışığını farklı açılardan yansıtması',
      'Dünya’nın kendi etrafındaki dönüşünün kışın yavaşlaması',
      'Ay atmosferindeki bulutların ışığı kapatması',
    ],
    correctAnswer: 1,
    explanation: 'Ay ışık kaynağı değildir; Dünya etrafında dolanırken Güneş’ten aldığı ışığı farklı açılarla yansıttığı için evreler oluşur.',
  },
  {
    id: 18,
    subject: 'Fen Bilimleri',
    topic: 'Canlılar Dünyası',
    question:
      'Bir öğrenci incelediği canlı için "Vücudu tüylerle kaplıdır, yumurta ile çoğalır ve akciğer solunumu yapar" notunu almıştır. Bu canlı grubu hangisidir?',
    options: ['Memeliler', 'Sürüngenler', 'Kuşlar', 'Kurbağalar'],
    correctAnswer: 2,
    explanation: 'Vücudu tüylerle kaplı olan, yumurtayla çoğalan ve akciğer solunumu yapan omurgalı sınıfı kuşlardır.',
  },
  {
    id: 19,
    subject: 'Fen Bilimleri',
    topic: 'Kuvvetin Ölçülmesi ve Sürtünme',
    question:
      'Özdeş oyuncak arabalar aynı eğik düzlemden bırakılıyor. Arabanın en uzak mesafeye gitmesi için yatay zemin hangisi seçilmelidir?',
    options: ['Zımpara kâğıdı', 'Halı yüzeyi', 'Buz pisti', 'Çakıl taşlı yol'],
    correctAnswer: 2,
    explanation: 'Buz pisti en az pürüzlü yüzeydir; sürtünme kuvveti en küçük olduğu için araba en uzağa gider.',
  },
  {
    id: 20,
    subject: 'Fen Bilimleri',
    topic: 'Maddenin Değişimi ve Hal Değişimi',
    question:
      'Soğuk bir kış günü pencere camlarının iç yüzeyinde su damlacıkları birikmesi hangi hal değişimine örnektir?',
    options: ['Buharlaşma', 'Yoğuşma', 'Erime', 'Süblimleşme'],
    correctAnswer: 1,
    explanation: 'Odadaki su buharının (gaz) soğuk cama çarparak ısı verip sıvı hâle geçmesi yoğuşmadır.',
  },
  {
    id: 21,
    subject: 'Fen Bilimleri',
    topic: 'Işığın Yayılması',
    question:
      'Bir noktasal ışık kaynağının önüne konulan opak (saydam olmayan) bir topun perde üzerinde tam gölgesini büyütmek için hangisi yapılmalıdır?',
    options: [
      'Topu ışık kaynağına yaklaştırmak',
      'Perdeyi topa yaklaştırmak',
      'Işık kaynağını toptan uzaklaştırmak',
      'Topun yerine daha küçük bir top koymak',
    ],
    correctAnswer: 0,
    explanation: 'Opak cisim ışık kaynağına yaklaştırıldığında perde üzerindeki tam gölgenin boyu büyür.',
  },
  {
    id: 22,
    subject: 'Fen Bilimleri',
    topic: 'Basit Elektrik Devreleri',
    question:
      'Pil sayısı sabit tutulan basit bir elektrik devresine seri olarak bir ampul daha eklenirse parlaklık nasıl değişir?',
    options: [
      'Ampuller daha parlak yanar.',
      'Her bir ampulün parlaklığı azalır.',
      'Ampuller hiç ışık vermez.',
      'Devredeki pil sayısı kendiliğinden artar.',
    ],
    correctAnswer: 1,
    explanation: 'Pil sayısı sabitken ampul sayısı artırılırsa enerji paylaşılır ve her ampulün parlaklığı azalır.',
  },
  {
    id: 23,
    subject: 'Fen Bilimleri',
    topic: 'Isı ve Sıcaklık',
    question:
      'Sıcaklığı 80 °C olan bir miktar su ile sıcaklığı 20 °C olan bir miktar su birbirine karıştırılırsa son denge sıcaklığı aşağıdakilerden hangisi OLABİLİR?',
    options: ['15 °C', '20 °C', '48 °C', '85 °C'],
    correctAnswer: 2,
    explanation: 'Isı alışverişi sonunda denge sıcaklığı daima iki başlangıç sıcaklığının (20 °C ile 80 °C) arasında bir değer olur.',
  },
  {
    id: 24,
    subject: 'Fen Bilimleri',
    topic: 'İnsan ve Çevre · Biyoçeşitlilik',
    question:
      'Aşağıdakilerden hangisi ülkemizde nesli tükenme tehlikesiyle karşı karşıya olan canlı türlerinden biridir?',
    options: ['Kelaynak kuşu', 'Ev serçesi', 'Karasinek', 'Kültür mantarı'],
    correctAnswer: 0,
    explanation: 'Şanlıurfa Birecik bölgesinde koruma altında tutulan Kelaynak kuşları ülkemizde nesli tehlike altındaki türlerdendir.',
  },

  // SOSYAL, DİN & İNGİLİZCE (25-32)
  {
    id: 25,
    subject: 'Sosyal, Din & İngilizce',
    topic: 'Sosyal Bilgiler · Evimiz Dünya',
    question:
      'Türkiye haritasında yer şekilleri gösterilirken yeşil, sarı ve kahverengi tonlarının kullanılma nedeni aşağıdakilerden hangisidir?',
    options: [
      'İllerin nüfus yoğunluğunu göstermek',
      'Yükselti basamaklarını ve yer şekillerini belirtmek',
      'Yıllık yağış miktarını ayırt etmek',
      'Tarım ürünlerinin renklerini göstermek',
    ],
    correctAnswer: 1,
    explanation: 'Fiziki haritalarda renkler deniz seviyesinden yüksekliği (yükselti basamaklarını) gösterir.',
  },
  {
    id: 26,
    subject: 'Sosyal, Din & İngilizce',
    topic: 'Sosyal Bilgiler · Ortak Mirasımız',
    question:
      'Şanlıurfa’da yer alan ve insanlık tarihinin bilinen en eski tapınak yerleşkesi olarak UNESCO Dünya Mirası Listesi’ne alınan ören yeri hangisidir?',
    options: ['Efes Antik Kenti', 'Göbeklitepe', 'Çatalhöyük', 'Hattuşaş'],
    correctAnswer: 1,
    explanation: 'Göbeklitepe (Şanlıurfa), yaklaşık 12.000 yıllık geçmişiyle bilinen en eski anıtsal yapı topluluğudur.',
  },
  {
    id: 27,
    subject: 'Sosyal, Din & İngilizce',
    topic: 'Sosyal Bilgiler · Haklarım ve Sorumluluklarım',
    question:
      'Satın aldığı defterin sayfalarının eksik olduğunu gören 5. sınıf öğrencisi Elif’in bilinçli bir tüketici olarak ilk yapması gereken nedir?',
    options: [
      'Defteri çöpe atıp yenisini almak',
      'Fiş veya faturasıyla mağazaya başvurarak değişim/iade istemek',
      'Arkadaşlarına hediye etmek',
      'Eksik sayfaları kendisi çizmek',
    ],
    correctAnswer: 1,
    explanation: 'Bilinçli tüketici ayıplı mal durumunda fiş/fatura ile değişim veya iade hakkını kullanır.',
  },
  {
    id: 28,
    subject: 'Sosyal, Din & İngilizce',
    topic: 'Din Kültürü · Ramazan ve Oruç',
    question:
      'Ramazan ayında oruç tutmak için imsak vaktinden önce kalkılıp yenilen yemeğe ne ad verilir?',
    options: ['İftar', 'Sahur', 'Teravih', 'Mukabele'],
    correctAnswer: 1,
    explanation: 'Oruca başlamadan önce imsak vaktinden evvel yenilen yemeğe sahur denir.',
  },
  {
    id: 29,
    subject: 'Sosyal, Din & İngilizce',
    topic: 'Din Kültürü · Allah İnancı',
    question:
      'Allah’ın gizli veya açık söylenen her sesi eksiksiz duyması ve işitmesi anlamına gelen güzel ismi hangisidir?',
    options: ['Basir', 'Semi', 'Alim', 'Kadir'],
    correctAnswer: 1,
    explanation: 'Semi ismi Allah’ın her şeyi işitmesi anlamına gelir.',
  },
  {
    id: 30,
    subject: 'Sosyal, Din & İngilizce',
    topic: 'Din Kültürü · Çevremizde Dinin İzleri',
    question:
      'Camilerde cuma ve bayram günleri imamın hutbe okumak için çıktığı yüksek merdivenli bölüme ne ad verilir?',
    options: ['Mihrap', 'Minber', 'Şadırvan', 'Kubbe'],
    correctAnswer: 1,
    explanation: 'Hatibin hutbe okumak üzere çıktığı merdivenli yapıya minber denir.',
  },
  {
    id: 31,
    subject: 'Sosyal, Din & İngilizce',
    topic: 'İngilizce · Neighbourhood & Directions',
    question:
      'Tourist: "Excuse me, how can I get to the museum?"\nArda: "Go straight ahead and turn left. It is ______ the bakery and the library."',
    options: ['opposite', 'between', 'behind', 'under'],
    correctAnswer: 1,
    explanation: 'İki yerin ("the bakery and the library") arasında olduğunu ifade etmek için "between" kullanılır.',
  },
  {
    id: 32,
    subject: 'Sosyal, Din & İngilizce',
    topic: 'İngilizce · Life in Nature',
    question:
      'Look at the sign in the forest: "We ______ throw plastic rubbish here. We ______ protect animal habitats."',
    options: [
      'must / mustn’t',
      'mustn’t / must',
      'can / mustn’t',
      'are / aren’t',
    ],
    correctAnswer: 1,
    explanation: 'Doğaya çöp atmamalıyız ("mustn’t"), hayvan yaşam alanlarını korumalıyız ("must").',
  },
];

const SUBJECT_ORDER: BurslulukSubject[] = [
  'Türkçe',
  'Matematik',
  'Fen Bilimleri',
  'Sosyal, Din & İngilizce',
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const BurslulukMockExamView: React.FC = () => {
  const { addXP, unlockBadge, recordExamResult, addMistakeNote, showToast } = useApp();

  const [mode, setMode] = useState<'full32' | 'quick12'>('full32');
  const [stage, setStage] = useState<'intro' | 'active' | 'results'>('intro');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<number[]>([]);
  const [timeLeftSec, setTimeLeftSec] = useState(48 * 60);
  const [filterSubject, setFilterSubject] = useState<BurslulukSubject | 'all'>('all');
  const [mistakesExported, setMistakesExported] = useState(false);

  const examQuestions = useMemo(() => {
    if (mode === 'full32') return IOKBS_QUESTION_BANK;
    // Balanced 12-question mock: 3 per subject
    return SUBJECT_ORDER.flatMap((subj) =>
      IOKBS_QUESTION_BANK.filter((q) => q.subject === subj).slice(0, 3)
    );
  }, [mode]);

  const currentQuestion = examQuestions[currentIdx] || examQuestions[0];

  const startExam = (chosenMode: 'full32' | 'quick12') => {
    setMode(chosenMode);
    setAnswers({});
    setFlaggedIds([]);
    setCurrentIdx(0);
    setFilterSubject('all');
    setMistakesExported(false);
    setTimeLeftSec(chosenMode === 'full32' ? 48 * 60 : 18 * 60);
    setStage('active');
  };

  const finishExam = () => {
    setStage('results');

    // Calculate net & score
    let correct = 0;
    let wrong = 0;
    examQuestions.forEach((q) => {
      const sel = answers[q.id];
      if (sel === undefined) return;
      if (sel === q.correctAnswer) correct += 1;
      else wrong += 1;
    });
    const totalNet = Math.max(0, correct - wrong / 3);
    const estimatedScore = Math.round(100 + (totalNet / examQuestions.length) * 400);

    recordExamResult({
      examPackId: mode === 'full32' ? 'iokbs-5-full-32' : 'iokbs-5-quick-12',
      subject: 'Bursluluk (İOKBS) Genel Deneme',
      examTerm: mode === 'full32' ? '32 Soruluk Tam Deneme' : '12 Soruluk Hızlı Deneme',
      gradeLevel: '5. Sınıf',
      mode: 'written',
      score: estimatedScore,
      totalPoints: 500,
    });

    const xpEarned = Math.max(20, Math.round(totalNet * 5));
    addXP(xpEarned, `İOKBS Bursluluk Denemesi (${estimatedScore} / 500 Puan)`);
    if (estimatedScore >= 400) {
      unlockBadge('quiz_master');
    }
  };

  useEffect(() => {
    if (stage !== 'active') return;
    if (timeLeftSec <= 0) {
      showToast('Süre doldu! Optik formun otomatik olarak değerlendirildi.', 'info');
      finishExam();
      return;
    }
    const timer = setTimeout(() => setTimeLeftSec((s) => s - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, timeLeftSec]);

  const handleSelectOption = (questionId: number, optionIndex: number) => {
    setAnswers((prev) => {
      // Clicking the already-selected bubble clears it (leaving blank avoids 3-wrong penalty!)
      if (prev[questionId] === optionIndex) {
        const copy = { ...prev };
        delete copy[questionId];
        return copy;
      }
      return { ...prev, [questionId]: optionIndex };
    });
  };

  const toggleFlag = (questionId: number) => {
    setFlaggedIds((prev) =>
      prev.includes(questionId) ? prev.filter((id) => id !== questionId) : [...prev, questionId]
    );
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const summary = useMemo(() => {
    const bySubject = SUBJECT_ORDER.map((subj) => {
      const qs = examQuestions.filter((q) => q.subject === subj);
      let correct = 0;
      let wrong = 0;
      let blank = 0;
      qs.forEach((q) => {
        const a = answers[q.id];
        if (a === undefined) blank += 1;
        else if (a === q.correctAnswer) correct += 1;
        else wrong += 1;
      });
      const net = Math.max(0, Number((correct - wrong / 3).toFixed(2)));
      return { subject: subj, total: qs.length, correct, wrong, blank, net };
    });

    const totalCorrect = bySubject.reduce((acc, s) => acc + s.correct, 0);
    const totalWrong = bySubject.reduce((acc, s) => acc + s.wrong, 0);
    const totalBlank = bySubject.reduce((acc, s) => acc + s.blank, 0);
    const totalNet = Math.max(0, Number((totalCorrect - totalWrong / 3).toFixed(2)));
    const estimatedScore = Math.round(100 + (totalNet / examQuestions.length) * 400);
    const wrongQuestions = examQuestions.filter(
      (q) => answers[q.id] !== undefined && answers[q.id] !== q.correctAnswer
    );

    return {
      bySubject,
      totalCorrect,
      totalWrong,
      totalBlank,
      totalNet,
      estimatedScore,
      wrongQuestions,
    };
  }, [examQuestions, answers]);

  const exportWrongToNotebook = () => {
    if (mistakesExported || summary.wrongQuestions.length === 0) return;
    summary.wrongQuestions.forEach((q) => {
      const studentIdx = answers[q.id];
      addMistakeNote({
        source: 'quiz',
        subject: `İOKBS · ${q.subject}`,
        topic: q.topic,
        question: q.question,
        options: q.options,
        correctAnswerIndex: q.correctAnswer,
        correctAnswerText: `${OPTION_LETTERS[q.correctAnswer]}) ${q.options[q.correctAnswer]}`,
        explanation: q.explanation,
        studentAnswer:
          studentIdx !== undefined
            ? `${OPTION_LETTERS[studentIdx]}) ${q.options[studentIdx]}`
            : 'Boş',
      });
    });
    setMistakesExported(true);
    showToast(`${summary.wrongQuestions.length} yanlış soru Hata Defterine aktarıldı!`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="print:hidden rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white">
              <FileCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                5. Sınıf İOKBS Simülatörü · 3 Yanlış 1 Doğruyu Götürür
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Bursluluk (İOKBS) Süreli Deneme Sınavı & Optik Form
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                Gerçek zamanlı geri sayım, sağ panelde etkileşimli A/B/C/D optik form, net hesabı ve 500 puan üzerinden tahmini bursluluk skoru.
              </p>
            </div>
          </div>

          {stage === 'active' && (
            <div className="flex items-center gap-3 shrink-0">
              <div
                className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-black tabular-nums ${
                  timeLeftSec < 120
                    ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
                    : 'border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
                }`}
              >
                <Clock className="h-4 w-4" />
                <span>{formatTimer(timeLeftSec)}</span>
              </div>

              <button
                type="button"
                onClick={finishExam}
                className="rounded-2xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-black text-white transition"
              >
                Sınavı Bitir
              </button>
            </div>
          )}
        </div>
      </div>

      {/* INTRO SCREEN */}
      {stage === 'intro' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Tam Kapsamlı Sınav
              </div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                5. Sınıf İOKBS Genel Deneme (32 Soru)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Türkçe (8) · Matematik (8) · Fen Bilimleri (8) · Sosyal, Din & İngilizce (8) branşlarından 32 özgün soru. Süre: 48 dakika.
              </p>
            </div>
            <button
              type="button"
              onClick={() => startExam('full32')}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 px-5 py-3 text-xs font-black text-white transition"
            >
              <Play className="h-4 w-4" />
              <span>32 Soruluk Denemeyi Başlat</span>
            </button>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Hızlı Karma Tekrar
              </div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                Mini İOKBS Sprint Denemesi (12 Soru)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Her branştan 3 seçkin soru ile hızlı tempo ve optik kodlama pratiği. Süre: 18 dakika. Yanlış cevap 3’te 1 net düşürür; emin olmadığın soruyu boş bırakabilirsin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => startExam('quick12')}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-500 hover:bg-amber-600 px-5 py-3 text-xs font-black text-slate-950 transition"
            >
              <Target className="h-4 w-4" />
              <span>12 Soruluk Hızlı Denemeyi Başlat</span>
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE EXAM + RIGHT OPTICAL FORM */}
      {stage === 'active' && currentQuestion && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Question Booklet */}
          <div className="lg:col-span-8 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
            {/* Subject Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap gap-1.5">
                {(['all', ...SUBJECT_ORDER] as const).map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => {
                      setFilterSubject(subj);
                      if (subj !== 'all') {
                        const firstMatch = examQuestions.findIndex((q) => q.subject === subj);
                        if (firstMatch >= 0) setCurrentIdx(firstMatch);
                      }
                    }}
                    className={`rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
                      filterSubject === subj
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {subj === 'all' ? 'Tümü' : subj}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => toggleFlag(currentQuestion.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  flaggedIds.includes(currentQuestion.id)
                    ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-600 dark:bg-amber-950/50 dark:text-amber-300'
                    : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{flaggedIds.includes(currentQuestion.id) ? 'İşaretli' : 'Kontrol İçin İşaretle'}</span>
              </button>
            </div>

            {/* Current Question Header */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                Soru {currentIdx + 1} / {examQuestions.length} · {currentQuestion.subject} · {currentQuestion.topic}
              </div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-snug whitespace-pre-line">
                {currentQuestion.question}
              </h2>
            </div>

            {/* 4 Options */}
            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const selected = answers[currentQuestion.id] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(currentQuestion.id, idx)}
                    className={`w-full flex items-center gap-3 rounded-2xl border p-4 text-left text-sm font-semibold transition ${
                      selected
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-950 dark:border-indigo-500 dark:bg-indigo-950/40 dark:text-indigo-100'
                        : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black ${
                        selected
                          ? 'bg-indigo-600 text-white'
                          : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Navigation Footer */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
              >
                ← Önceki Soru
              </button>

              <span className="text-xs text-slate-500 dark:text-slate-400">
                Seçili şıkka tekrar basarak boş bırakabilirsin
              </span>

              {currentIdx < examQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(examQuestions.length - 1, i + 1))}
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-black text-white"
                >
                  Sonraki Soru →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={finishExam}
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-black text-white"
                >
                  Optik Formu Teslim Et
                </button>
              )}
            </div>
          </div>

          {/* RIGHT: Interactive Optical Sheet */}
          <div className="lg:col-span-4 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  Optik Cevap Kâğıdı
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  İşaretli: {Object.keys(answers).length} / {examQuestions.length}
                </div>
              </div>
              <BookmarkCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            </div>

            <div className="max-h-[460px] overflow-y-auto space-y-1.5 pr-1">
              {examQuestions.map((q, idx) => {
                const chosen = answers[q.id];
                const isCurrent = idx === currentIdx;
                const isFlagged = flaggedIds.includes(q.id);
                return (
                  <div
                    key={q.id}
                    className={`flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs transition ${
                      isCurrent
                        ? 'bg-indigo-50 ring-1 ring-indigo-300 dark:bg-indigo-950/50 dark:ring-indigo-700'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-200 tabular-nums"
                    >
                      <span className="w-6 text-left">{idx + 1}.</span>
                      {isFlagged && <Flag className="h-3 w-3 text-amber-500" />}
                    </button>

                    <div className="flex items-center gap-1.5">
                      {OPTION_LETTERS.map((letter, optIdx) => {
                        const filled = chosen === optIdx;
                        return (
                          <button
                            key={letter}
                            type="button"
                            onClick={() => {
                              handleSelectOption(q.id, optIdx);
                              setCurrentIdx(idx);
                            }}
                            className={`h-6 w-6 rounded-full text-[11px] font-black transition ${
                              filled
                                ? 'bg-slate-900 text-white dark:bg-indigo-500 dark:text-white'
                                : 'border border-slate-300 text-slate-500 hover:border-indigo-400 dark:border-slate-700 dark:text-slate-400'
                            }`}
                          >
                            {letter}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* RESULTS & SCORECARD */}
      {stage === 'results' && (
        <div className="space-y-6">
          {/* Scoreboard Summary */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                  <Award className="h-7 w-7" />
                </div>
                <div>
                  <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    İOKBS Sonuç Karnesi · 3 Yanlış 1 Doğru Kuralı Uygulandı
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                    Tahmini Puanın: {summary.estimatedScore} / 500
                  </h2>
                </div>
              </div>

              <div className="print:hidden flex flex-wrap items-center gap-2">
                {summary.wrongQuestions.length > 0 && (
                  <button
                    type="button"
                    disabled={mistakesExported}
                    onClick={exportWrongToNotebook}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 px-3.5 py-2 text-xs font-black text-slate-950 transition"
                  >
                    <BookMarked className="h-4 w-4" />
                    <span>
                      {mistakesExported
                        ? 'Hata Defterine Aktarıldı'
                        : `Yanlışları Deftere Aktar (${summary.wrongQuestions.length})`}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Printer className="h-4 w-4" />
                  <span>Karneyi Yazdır</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStage('intro')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-3.5 py-2 text-xs font-black text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Yeni Deneme</span>
                </button>
              </div>
            </div>

            {/* Key KPI Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">Doğru</div>
                <div className="text-2xl font-black text-emerald-800 dark:text-emerald-200">{summary.totalCorrect}</div>
              </div>
              <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 dark:border-rose-900/50 dark:bg-rose-950/30">
                <div className="text-[11px] font-bold text-rose-700 dark:text-rose-300">Yanlış</div>
                <div className="text-2xl font-black text-rose-800 dark:text-rose-200">{summary.totalWrong}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                <div className="text-[11px] font-bold text-slate-500">Boş</div>
                <div className="text-2xl font-black text-slate-800 dark:text-white">{summary.totalBlank}</div>
              </div>
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/30">
                <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">Toplam Net</div>
                <div className="text-2xl font-black text-indigo-800 dark:text-indigo-200">{summary.totalNet}</div>
              </div>
            </div>

            {/* Subject Breakdown Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <th className="py-2.5 font-extrabold">Ders / Alan</th>
                    <th className="py-2.5 font-extrabold">Soru</th>
                    <th className="py-2.5 font-extrabold text-emerald-600">Doğru</th>
                    <th className="py-2.5 font-extrabold text-rose-600">Yanlış</th>
                    <th className="py-2.5 font-extrabold">Boş</th>
                    <th className="py-2.5 font-extrabold text-indigo-600">Net</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.bySubject.map((row) => (
                    <tr key={row.subject} className="border-b border-slate-100 dark:border-slate-800/70">
                      <td className="py-2.5 font-bold text-slate-900 dark:text-white">{row.subject}</td>
                      <td className="py-2.5">{row.total}</td>
                      <td className="py-2.5 font-bold text-emerald-600">{row.correct}</td>
                      <td className="py-2.5 font-bold text-rose-600">{row.wrong}</td>
                      <td className="py-2.5 text-slate-500">{row.blank}</td>
                      <td className="py-2.5 font-black text-indigo-600 dark:text-indigo-400">{row.net}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Solution Review */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <span>Soru Çözüm İncelemesi</span>
            </div>

            <div className="space-y-3">
              {examQuestions.map((q, idx) => {
                const chosen = answers[q.id];
                const isCorrect = chosen === q.correctAnswer;
                const isBlank = chosen === undefined;
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-4 space-y-2 ${
                      isCorrect
                        ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/40 dark:bg-emerald-950/20'
                        : isBlank
                        ? 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/30'
                        : 'border-rose-200 bg-rose-50/40 dark:border-rose-900/40 dark:bg-rose-950/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="text-slate-700 dark:text-slate-300">
                        Soru {idx + 1} · {q.subject} · {q.topic}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        {isCorrect ? (
                          <span className="text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Doğru
                          </span>
                        ) : isBlank ? (
                          <span className="text-slate-500">Boş Bırakıldı</span>
                        ) : (
                          <span className="text-rose-700 dark:text-rose-300 flex items-center gap-1">
                            <XCircle className="h-3.5 w-3.5" /> Yanlış (İşaretlenen: {OPTION_LETTERS[chosen]})
                          </span>
                        )}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{q.question}</p>
                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      <strong>Doğru Cevap:</strong> {OPTION_LETTERS[q.correctAnswer]}) {q.options[q.correctAnswer]} —{' '}
                      {q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
