import blogStudyImg from '../assets/images/blog_study_strategy_1796660301030.jpg';
import blogScienceImg from '../assets/images/blog_science_lab_1796660299732.jpg';
import blogCodingImg from '../assets/images/blog_digital_coding_1796660299985.jpg';
import blogCalmImg from '../assets/images/blog_exam_calm_1796660300780.jpg';
import blogLiteratureImg from '../assets/images/blog_literature_reading_1796662110685.jpg';
import blogGeographyImg from '../assets/images/blog_geography_history_1796662111031.jpg';
import { BLOG_POSTS_METADATA, BlogCoverKey, BlogPostMeta } from './blogMetadata';

export interface BlogSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  tip?: string;
}

export interface BlogPost extends BlogPostMeta {
  coverImage: string;
  sections: BlogSection[];
  keyTakeaways: string[];
  actionChecklist: string[];
  relatedSlugs: string[];
  practiceLink: {
    label: string;
    tab: string;
    href: string;
  };
}

const COVER_MAP: Record<BlogCoverKey, string> = {
  study: blogStudyImg,
  science: blogScienceImg,
  coding: blogCodingImg,
  calm: blogCalmImg,
  literature: blogLiteratureImg,
  geography: blogGeographyImg,
};

const BLOG_CONTENT_BY_SLUG: Record<
  string,
  Omit<BlogPost, keyof BlogPostMeta | 'coverImage'>
> = {
  'turkiye-yuzyili-maarif-modeli-5-sinif-rehberi': {
    sections: [
      {
        id: 'maarif-nedir',
        heading: 'Türkiye Yüzyılı Maarif Modeli Neyi Değiştiriyor?',
        paragraphs: [
          'Türkiye Yüzyılı Maarif Modeli, öğrencilerin yalnızca kısa süreli sınavlar için tanım ve formül ezberlemesini değil; öğrendiği kavramları günlük hayat problemleriyle ilişkilendirmesini hedefler. Ortaokulun ilk basamağı olan 5. sınıfta dersler artık tema ve öğrenme alanı bütünü içinde işlenir.',
          'Bu yaklaşımda bilgi tek başına amaç değildir. Örneğin Türkçe dersinde bir sözcüğün yalnızca sözlük tanımını bilmek yerine bağlam içindeki anlamını yorumlamak; Matematik dersinde sadece çarpma işlemi yapmak yerine gerçek bir alışveriş ya da tasarım senaryosunda doğru modeli kurmak ön plana çıkar.',
        ],
        bullets: [
          'Ezber yerine kavramsal anlama, neden-sonuç ilişkisi kurma ve kanıta dayalı yorum yapma beklenir.',
          'Türkçe, Matematik, Fen Bilimleri, Sosyal Bilgiler, İngilizce, Din Kültürü ve Bilişim dersleri birbiriyle bağlantılı beceriler kazandırır.',
          'Değerler eğitimi, sorumluluk bilinci ve dijital okuryazarlık ünite etkinliklerinin doğal parçası hâline gelir.',
        ],
      },
      {
        id: 'acik-uclu-yazililar',
        heading: 'Açık Uçlu Yazılı Sınavlarda Tam Puan Alma Stratejisi',
        paragraphs: [
          'Yeni yazılı sisteminde sadece şık işaretlemek yerine öğrencinin düşüncesini yazılı olarak ifade ettiği açık uçlu ve kısa cevaplı sorular ağırlık kazanmıştır. Öğrencilerin en sık puan kaybettiği nokta, doğru sonucu bulsalar bile çözüm yolunu veya gerekçesini yazmamalarıdır.',
          'Bir yazılı sorusunu yanıtlarken önce sorunun ne istediğini kendi cümlenizle çerçeveleyin, ardından kullandığınız bilgiyi veya işlem basamaklarını alt alta okunaklı biçimde yazın. Tek kelimelik cevaplar yerine tam cümle kurmak öğretmen değerlendirmesinde büyük fark yaratır.',
        ],
        tip: 'Matematik ve Fen yazılılarında birim yazmayı (cm, kg, Newton, dakika) ve son cümlede bulduğunuz sonucu açıkça belirtmeyi alışkanlık hâline getirin.',
      },
      {
        id: 'haftalik-duzen',
        heading: '5. Sınıfta Sürdürülebilir Haftalık Çalışma Düzeni',
        paragraphs: [
          'Ortaokula geçiş yılında öğrencinin ders yükünü tek güne yığmak yerine haftaya dengeli biçimde yaymak gerekir. Günde 45 ile 60 dakikalık iki odaklı blok, hafta sonu yapılan 4 saatlik yorucu tekrardan her zaman daha etkilidir.',
          'Her akşam okulda işlenen derslerin defter notlarına 10 dakika göz gezdirmek ve haftada en az bir kez kısa kazanım testi çözmek, yazılı haftasında yaşanan sıkışmayı tamamen ortadan kaldırır.',
        ],
      },
    ],
    keyTakeaways: [
      'Yeni müfredatta önemli olan formülü ezberlemek değil, sorudaki gerçek yaşam bağlamını anlamaktır.',
      'Açık uçlu yazılılarda işlem basamaklarını ve gerekçeyi yazmak tam puan almanın anahtarıdır.',
      'Günlük 15–20 sayfa nitelikli okuma tüm derslerin soru anlama hızını doğrudan yükseltir.',
    ],
    actionChecklist: [
      'Bugün işlenen her dersin kısa özetini kendi cümlelerinle defterine çıkar.',
      'Açık uçlu çalışma sorularında cevabın yanına mutlaka "Neden?" sorusunun yanıtını ekle.',
      '1. ve 2. Dönem yazılı provalarından en az bir tam deneme çöz.',
      'Anlamını tam bilmediğin Türkçe kavramları TDK sözlükten kontrol et.',
    ],
    relatedSlugs: [
      'lgs-ve-iokbs-bursluluk-sinavinda-net-artiran-turlama-taktigi',
      'yeni-nesil-matematik-sorulari-nasil-cozulur',
    ],
    practiceLink: {
      label: '5. Sınıf Maarif Ünitelerini İncele',
      tab: 'unit-explorer',
      href: '/dersler',
    },
  },

  'lgs-ve-iokbs-bursluluk-sinavinda-net-artiran-turlama-taktigi': {
    sections: [
      {
        id: 'neden-zaman-yetmez',
        heading: 'Sınavda Süre Neden Yetmez?',
        paragraphs: [
          'Deneme sınavlarından veya İOKBS Bursluluk sınavından çıkan pek çok öğrenci aynı cümleyi kurar: "Aslında son sayfadaki soruları biliyordum ama vaktim kalmadı." Bu durum bilgi eksikliğinden çok kitapçık içinde yanlış soruda inatlaşmaktan kaynaklanır.',
          'Testteki en kolay sorunun puanı ile en karmaşık, uzun paragraflı sorunun puanı aynıdır. İlk 15 sorunun içinde karşınıza çıkan zor bir soruya 5 dakika harcadığınızda, kitabın sonundaki 3 kolay sorunun süresini kaybetmiş olursunuz.',
        ],
      },
      {
        id: 'uc-turlu-cozum',
        heading: '3 Turlu Çözüm Sistemi Nasıl Uygulanır?',
        paragraphs: [
          'Kitapçığı 1. sorudan başlayıp hiç durmadan sona kadar çözmeye çalışmak yerine üç bilinçli turda taramak hız ve güven kazandırır.',
        ],
        bullets: [
          '1. Tur (Hızlı ve Garanti Sorular): Okuduğunuzda çözüm yolu hemen netleşen soruları çözün ve optiğe işaretleyin. 60–75 saniyeyi aşacağını anladığınız sorunun yanına (?) işareti koyup bekletmeden geçin.',
          '2. Tur (İşlem ve Analiz Gerektirenler): İlk tur bittiğinde sınavın büyük bölümünü güvenceye almış olursunuz. Şimdi (?) işaretli sorulara dönün; zihniniz arka planda rahatladığı için bu soruların çoğunu çok daha çabuk çözdüğünüzü göreceksiniz.',
          '3. Tur (Zorlayıcı Sorular ve Son Kontrol): Kalan süreyi en zorlayıcı birkaç soruya ve yanlışlıkla boş bıraktığınız optik satırların kontrolüne ayırın.',
        ],
        tip: 'İOKBS ve LGS gibi 3 yanlışın 1 doğruyu götürdüğü sınavlarda hiçbir fikriniz olmayan soruyu rastgele işaretlemek yerine yalnızca iki şıkka indirebildiğiniz sorularda mantıksal eleme yapın.',
      },
      {
        id: 'optik-kodlama-disiplini',
        heading: 'Optik Form Kodlamasında Dikkat Edilmesi Gerekenler',
        paragraphs: [
          'Tüm soruları önce kitapçıkta bitirip son 3 dakikada optik forma geçirmek hem kaydırma riskini büyütür hem de panik yaratır. En güvenli yöntem her sayfa ya da her 5 soruluk blok bittikten sonra kodlama yapmaktır.',
          'Sayfa sonu kodlama size 3 saniyelik mikro zihin molası da verir; bir sonraki sayfaya daha taze bir dikkatle geçmenizi sağlar.',
        ],
      },
    ],
    keyTakeaways: [
      'Bir soruya 1,5 dakikadan fazla takılıp kalmak sınavın geri kalanındaki netleri düşürür.',
      'Sayfa sonlarında optik kodlama yapmak kaydırma hatalarını önler ve dikkat tazeler.',
      'Yanlış olduğundan emin olduğunuz seçeneklerin üzerini net bir çizgiyle eleyin.',
    ],
    actionChecklist: [
      'Soru numaralarının yanına koyacağın standart işaretleri belirle (?, -).',
      'Evde çözdüğün bir denemede süre tutarak 3 turlu tekniği uygula.',
      'Her 5 sorudan sonra optik forma düzenli kodlama yapmayı dene.',
      'Sınav bitiminde doğru-yanlış ve 3Y 1D net hesabını kontrol et.',
    ],
    relatedSlugs: [
      'sinav-kaygisi-ve-heyecan-kontrolu-nefes-egzersizleri',
      'hizli-okuma-ve-paragraf-anlama-teknikleri',
    ],
    practiceLink: {
      label: 'İOKBS Bursluluk Denemesini Çöz',
      tab: 'bursluluk',
      href: '/bursluluk',
    },
  },

  'pomodoro-ve-aktif-hatirlama-ile-kalici-ogrenme': {
    sections: [
      {
        id: 'asinlik-yanilgisi',
        heading: 'Sadece Okumak Neden Öğrenme Sağlamaz?',
        paragraphs: [
          'Bir ders sayfasını art arda üç kez okumak ve önemli yerlerin altını fosforlu kalemle çizmek zihinde "Ben bu konuyu biliyorum" hissi uyandırır. Bilim insanları buna aşinalık yanılgısı adını verir; gözünüz metne alışmıştır ama bilgiyi sınav anında kendi başınıza çağıramazsınız.',
          'Beynimiz kendisine sunulan bilgiyi kolayca okuduğunda az çaba harcar ve derin hafıza bağlantıları kurmaz. Bilgiyi kalıcı kılan şey, onu hatırlamaya çalışırken zihnin harcadığı aktif çabadır.',
        ],
      },
      {
        id: 'pomodoro-dongusu',
        heading: '25 Dakika Odak, 5 Dakika Gerçek Mola: Pomodoro',
        paragraphs: [
          'Uzun saatler aralıksız masada oturmak verimi artırıyor gibi görünse de 35. dakikadan sonra dikkat hızla düşer. Pomodoro tekniği dikkati kısa, net ve sürdürülebilir çalışma bloklarına böler.',
        ],
        bullets: [
          '25 dakika boyunca yalnızca tek bir derse veya konuya odaklanın; telefon ve bildirimleri görüş alanınızdan çıkarın.',
          '5 dakikalık molada ekrana bakmayın; ayağa kalkın, su için, pencereden uzağa bakarak göz kaslarınızı dinlendirin.',
          'Dört çalışma bloğunun ardından 20–25 dakikalık daha uzun bir dinlenme verin.',
        ],
        tip: 'Mola sırasında video izlemek ya da kısa içeriklere bakmak zihni dinlendirmez; aksine yeni uyaranlarla doldurup ikinci çalışma bloğunu zorlaştırır.',
      },
      {
        id: 'aktif-hatirlama-yontemleri',
        heading: 'Aktif Hatırlama (Active Recall) Nasıl Uygulanır?',
        paragraphs: [
          'Bir konuyu çalıştıktan hemen sonra kitabı kapatın ve boş bir kağıda aklınızda kalan ana başlıkları, formülleri ve kavramları yazın. Ardından kitabı açıp eksik bıraktığınız veya karıştırdığınız noktaları farklı renk bir kalemle tamamlayın.',
          'Çalıştığınız günün akşamında 10 dakikalık hızlı tekrar ve 3 gün sonra kısa bir soru çözümü yapmak Ebbinghaus Unutma Eğrisini kırarak bilgiyi uzun süreli belleğe taşır.',
        ],
      },
    ],
    keyTakeaways: [
      'Altını çizerek pasif okuma yerine kitabı kapatıp öğrendiklerinizi kağıda dökün.',
      '25 dakikalık odaklı bloklar dikkati yüksek tutar ve erteleme alışkanlığını azaltır.',
      'Aynı gün akşamı, 3. gün ve 7. gün yapılan kısa tekrarlar bilgiyi kalıcı hâle getirir.',
    ],
    actionChecklist: [
      'Çalışmaya başlamadan önce masandaki dikkat dağıtıcı cihazları kaldır.',
      '25 dakikalık bir Pomodoro sayacı başlat ve bitiminde 5 dakika ekransız dinlen.',
      'Konu bitiminde kitabı kapatarak 3 dakikalık boş kağıt özet testi yap.',
      'Yanlış yaptığın soruları aralıklı tekrar için Hata Defterine kaydet.',
    ],
    relatedSlugs: [
      'turkiye-yuzyili-maarif-modeli-5-sinif-rehberi',
      'yeni-nesil-matematik-sorulari-nasil-cozulur',
    ],
    practiceLink: {
      label: 'Yazılı Provalarıyla Kendini Test Et',
      tab: 'meb-exams',
      href: '/yazililar',
    },
  },

  'yeni-nesil-matematik-sorulari-nasil-cozulur': {
    sections: [
      {
        id: 'soru-uzunlugu-korkusu',
        heading: 'Uzun Matematik Soruları Aslında Neden Daha Kolaydır?',
        paragraphs: [
          'Yeni nesil matematik soruları ilk bakışta yarım sayfayı kaplayan metinleri ve şekilleriyle göz korkutabilir. Oysa soru metni uzadıkça içinde verilen ipucu ve açıklama miktarı da artar.',
          'Bu soruların amacı zor hesaplamalar yaptırmak değil; günlük yaşamdan alınmış bir durumu matematiksel ifadeye dönüştürme becerinizi ölçmektir.',
        ],
      },
      {
        id: 'dort-adim-protokolu',
        heading: 'Yeni Nesil Sorularda 4 Adımlı Çözüm Protokolü',
        paragraphs: [
          'Karmaşık sorularda rastgele işlem yapmaya başlamak yerine her soruda aynı sistemli sırayı izleyin:',
        ],
        bullets: [
          '1. Adım — Önce Soru Kökünü Oku: Metnin en üstünden başlamak yerine en alttaki koyu yazılmış soru cümlesini okuyun. Zihniniz metni okurken tam olarak neyi aradığını bilsin.',
          '2. Adım — Hikayeyi Veriye Dönüştür: Metindeki gereksiz süslemeleri ayıklayın. Verilen sayıları ve birimleri (cm, metre, TL, dakika, kişi sayısı) soru kenarına kısa notlar hâlinde yazın.',
          '3. Adım — Şekil ve Tabloyu İncele: Görseller süs değildir; verilerin önemli bölümü şekil kenarlarında veya tablo başlıklarında gizlidir.',
          '4. Adım — Mantık ve Birim Kontrolü Yap: Bulduğunuz sonucun sorunun gerçekliğine uyup uymadığını kontrol edin (örneğin bir yol süresi negatif çıkamaz ya da metre istenen soruda santimetre işaretlenmez).',
        ],
        tip: 'Soru metnindeki her sayının altını çizmek yerine yalnızca sayıların yanındaki birimleri ve "en az", "en fazla", "artan", "kalan" gibi yönlendirici kelimeleri daire içine alın.',
      },
      {
        id: 'temel-beceri-hizi',
        heading: 'İşlem Hızı ve Kesir-Oran Kavrayışı',
        paragraphs: [
          'Modeli doğru kursanız bile basit çarpma, bölme veya kesir sadeleştirme işlemlerinde hata yapmak puan kaybettirir. Günde 10 dakikalık zihinden işlem ve kesir karşılaştırma pratiği, yeni nesil sorularda işlem yükünü ortadan kaldırır.',
        ],
      },
    ],
    keyTakeaways: [
      'Önce soru kökünü okumak üstteki paragrafta ne arayacağınızı netleştirir.',
      'Görseller ve tablolar metin kadar önemli matematiksel veriler taşır.',
      'Birim dönüşümlerini (m–cm, saat–dakika, kg–g) işlem öncesinde eşitleyin.',
    ],
    actionChecklist: [
      'Soruda önce koyu yazılmış son cümleyi okuyarak hedefi belirle.',
      'Metindeki sayıların yanındaki birimleri daire içine al.',
      'Bulduğun sonucu soru kökündeki birimle yeniden karşılaştır.',
      'Çözemediğin soruların çözüm mantığını kendi cümlelerinle not al.',
    ],
    relatedSlugs: [
      'fen-bilimlerinde-deney-ve-gozlemle-ogrenme',
      'lgs-ve-iokbs-bursluluk-sinavinda-net-artiran-turlama-taktigi',
    ],
    practiceLink: {
      label: '3D Matematik Laboratuvarını Aç',
      tab: 'simulations',
      href: '/laboratuvar',
    },
  },

  'hizli-okuma-ve-paragraf-anlama-teknikleri': {
    sections: [
      {
        id: 'okuma-ve-tum-dersler',
        heading: 'Paragraf Anlama Neden Tüm Derslerin Anahtarıdır?',
        paragraphs: [
          'Türkçe paragraf soruları yalnızca Türkçe dersinin konusu değildir; Sosyal Bilgiler, Fen Bilimleri ve Matematik yeni nesil sorularının tamamı okuduğunu hızlı ve eksiksiz anlama becerisine dayanır.',
          'İki şık arasında kalmanın en yaygın sebebi, metinde geçmeyen kendi yorumumuzu veya günlük hayattaki genel bilgimizi metnin söylediğiymiş gibi kabul etmektir.',
        ],
      },
      {
        id: 'dogru-analiz-yontemi',
        heading: 'Paragraf Sorularında Net Artıran 4 Kural',
        paragraphs: [
          'Bir paragraf sorusuna yaklaşırken metinle aranıza nesnel bir sınır koymanız gerekir:',
        ],
        bullets: [
          'Soru kökündeki "değinilmemiştir, çıkarılamaz, söylenemez" gibi olumsuz ifadeleri mutlaka işaretleyin.',
          'Parçayı okurken "Yazar bu metni neden yazdı, okuyucuya hangi temel mesajı vermek istiyor?" sorusunu zihninizde canlı tutun.',
          'Doğru cevabın mutlaka paragraf içindeki bir cümlede karşılığı bulunur; "Bence böyledir" diyerek yorum katmayın.',
          'Anahtar kelimeleri ve "ancak, fakat, oysa, bu nedenle" gibi düşünce yönünü değiştiren bağlaçlara özellikle dikkat edin.',
        ],
        tip: 'Özellikle "ancak, oysa, buna karşın" bağlaçlarından sonra gelen cümleler genellikle yazarın asıl vurgulamak istediği ana düşünceyi taşır.',
      },
      {
        id: 'yazim-ve-sozcuk-dagarcigi',
        heading: 'Sözcük Dağarcığı ve TDK Yazım Alışkanlığı',
        paragraphs: [
          'Paragraflarda geçen deyimleri, atasözlerini ve az kullanılan sözcükleri doğru yorumlayabilmek için bilmediğiniz kelimeleri geçiştirmeyin. Düzenli sözlük kullanmak hem kelime hazinenizi genişletir hem de yazım yanlışı sorularında tam isabet sağlar.',
        ],
      },
    ],
    keyTakeaways: [
      'Sorulara kendi bilginize göre değil, yalnızca paragrafta verilenlere göre yanıt verin.',
      'Olumsuz soru köklerini ve yön değiştiren bağlaçları mutlaka işaretleyin.',
      'Her gün 20 dakikalık düzenli kitap okuma okuma hızını ve odak süresini artırır.',
    ],
    actionChecklist: [
      'Günlük en az 20 sayfa nitelikli hikaye veya bilim kitabı oku.',
      'Karşılaştığın yeni deyim ve kelimeleri EduWiki Sözlük (TDK) üzerinden araştır.',
      'Paragraf çözerken "ancak, oysa, çünkü" bağlaçlarının altını çiz.',
      'İki şık arasında kaldığın sorularda metindeki kanıt cümlesini bul.',
    ],
    relatedSlugs: [
      'turkiye-yuzyili-maarif-modeli-5-sinif-rehberi',
      'lgs-ve-iokbs-bursluluk-sinavinda-net-artiran-turlama-taktigi',
    ],
    practiceLink: {
      label: 'EduWiki Sözlük (TDK) Portalına Git',
      tab: 'dictionary',
      href: '/sozluk',
    },
  },

  'sinav-kaygisi-ve-heyecan-kontrolu-nefes-egzersizleri': {
    sections: [
      {
        id: 'kaygi-dogaldir',
        heading: 'Ölçülü Heyecan Başarıyı Destekler',
        paragraphs: [
          'Bir yazılı veya deneme sınavı öncesinde hafif bir heyecan duymanız tamamen doğaldır. Bu durum vücudun "Önemli bir görev var, dikkatini topla" mesajıdır ve zihni uyanık tutar.',
          'Sorun yalnızca heyecan panik seviyesine çıktığında, kalp hızlandığında ve bildiğiniz en basit bilgileri bile hatırlayamadığınızı düşündüğünüzde başlar. Neyse ki nefes ritmini değiştirerek sinir sistemini doğrudan sakinleştirmek mümkündür.',
        ],
      },
      {
        id: 'dort-yedi-sekiz',
        heading: '90 Saniyede Zihni Sakinleştiren 4-7-8 Nefes Egzersizi',
        paragraphs: [
          'Sınav kağıdı dağıtılırken veya zor bir soruyla karşılaşıp gerildiğinizde kalemi masaya bırakıp 4 döngü boyunca şu adımları uygulayın:',
        ],
        bullets: [
          '4 Saniye: Burnunuzdan yavaşça ve derin bir nefes alın.',
          '7 Saniye: Aldığınız nefesi zorlanmadan göğsünüzde tutun.',
          '8 Saniye: Dudaklarınızı hafifçe büzerek nefesi yavaş ve kontrollü biçimde tamamen dışarı verin.',
        ],
        tip: 'Nefes verme süresini alma süresinin iki katına çıkarmak kalp atış hızını fizyolojik olarak yavaşlatır ve beynin odaklanma merkezini yeniden devreye alır.',
      },
      {
        id: 'sinav-oncesi-rituel',
        heading: 'Sınav Akşamı ve Sabahı İçin Sağlıklı Rutin',
        paragraphs: [
          'Sınavdan bir önceki gece son dakikaya kadar yeni konu öğrenmeye çalışmak zihni yorar. Bunun yerine çantanızı akşamdan hazırlayın, hafif bir akşam yemeği yiyin ve düzenli uyku saatinizde uyuyun.',
          'Sınav sırasında sonucun ne olacağını değil, yalnızca önünüzdeki tek bir soruyu okuyup anlamayı düşünün. Büyük görevler her seferinde bir küçük adımla tamamlanır.',
        ],
      },
    ],
    keyTakeaways: [
      'Hafif heyecan normaldir; asıl amaç paniği yönetip dikkati önünüzdeki soruya çekmektir.',
      '4-7-8 nefes egzersizi 90 saniye içinde ellerdeki gerginliği ve kalp çarpıntısını azaltır.',
      'Sınavdan önceki gece yeni konu yüklemesi yerine düzenli uyku en yüksek performansı sağlar.',
    ],
    actionChecklist: [
      'Çalışma molalarında 4-7-8 nefes tekniğini 4 kez tekrar ederek alışkanlık kazan.',
      'Sınav araç gereçlerini (kalem, silgi, kimlik) bir akşam önceden hazırla.',
      'Sınav anında olumsuz iç konuşmaları "Şu an sadece bu soruya bakıyorum" cümlesiyle değiştir.',
      'Uyku saatinden 45 dakika önce ekran ışığından uzaklaş.',
    ],
    relatedSlugs: [
      'verimli-ders-calisma-programi-ve-veli-destegi',
      'lgs-ve-iokbs-bursluluk-sinavinda-net-artiran-turlama-taktigi',
    ],
    practiceLink: {
      label: 'Destek ve Rehberlik Merkezini Gör',
      tab: 'support',
      href: '/destek',
    },
  },

  'fen-bilimlerinde-deney-ve-gozlemle-ogrenme': {
    sections: [
      {
        id: 'ezberden-gozleme',
        heading: 'Fen Bilimlerinde Neden "Nasıl" Yerine "Neden" Sorulmalı?',
        paragraphs: [
          'Fen Bilimleri yalnızca tanım listelerinden oluşmaz; çevremizdeki doğa olaylarının işleyişini açıklar. Ay’ın neden her gece aynı görünmediğini ya da bir cismin Dünya’daki ve Ay’daki ağırlığının neden değiştiğini hayal edebilen bir öğrenci o konuyu asla unutmaz.',
          'Üç boyutlu deney simülasyonları ve evdeki basit gözlemler, soyut kavramları gözle görülür hâle getirerek yorum sorularındaki başarıyı büyük ölçüde artırır.',
        ],
      },
      {
        id: 'degisken-analizi',
        heading: 'Deney Sorularında 3 Değişkeni Doğru Ayırt Etme',
        paragraphs: [
          'MEB fen sınavlarının vazgeçilmez soru tipi kontrollü deney düzenekleridir. İki düzeneği karşılaştırırken şu üç değişkeni doğru belirlemek soruyu çözer:',
        ],
        bullets: [
          'Bağımsız Değişken (Farklı Olan): Deneyi yapan kişinin bilerek değiştirdiği, iki düzenekte farklı tutulan tek unsurdur.',
          'Bağımlı Değişken (Sonuç): Bağımsız değişkene bağlı olarak değişen, gözlemlediğimiz ya da ölçtüğümüz sonuçtur.',
          'Kontrol Edilen (Sabit Tutulan) Değişken: Deneyin adil olması için her iki düzenekte de aynı bırakılan tüm diğer şartlardır.',
        ],
        tip: 'İki deney düzeneğini karşılaştırırken önce iki görsel arasında "farklı olan tek şey ne?" sorusunu sorun; bulduğunuz fark doğrudan bağımsız değişkendir.',
      },
      {
        id: 'gunluk-hayat-baglantisi',
        heading: 'Kuvvet, Elektrik ve Gökyüzü Konularında Somut Örnekler',
        paragraphs: [
          'Dinamometre içindeki yayın esnekliğini, elektrik devresinde ampul parlaklığını etkileyen pil ve ampul sayısını ya da Güneş-Dünya-Ay modelinin gölge oluşumunu 3D simülasyonlarla adım adım test etmek bilgileri kalıcı hâle getirir.',
        ],
      },
    ],
    keyTakeaways: [
      'Kontrollü deneylerde düzenekler arasındaki tek fark bağımsız değişkendir.',
      'Bilimsel kavramları günlük yaşam örnekleriyle ve 3D modellerle canlandırmak ezberi önler.',
      'Kütle–ağırlık farkı ve Ay’ın evreleri sıralaması en sık sorulan temel konulardandır.',
    ],
    actionChecklist: [
      'Her fen ünitesindeki deney düzeneklerinde 3 değişkeni ayrı ayrı belirle.',
      '3D Fen Laboratuvarındaki Güneş–Dünya–Ay ve Dinamometre deneylerini incele.',
      'Kütle (kg, eşit kollu terazi) ve ağırlık (Newton, dinamometre) kavramlarını karşılaştır.',
      'Paylaşılan ders dosyalarından Fen Bilimleri çalışma kağıtlarını indir.',
    ],
    relatedSlugs: [
      'yeni-nesil-matematik-sorulari-nasil-cozulur',
      'turkiye-yuzyili-maarif-modeli-5-sinif-rehberi',
    ],
    practiceLink: {
      label: '3D Fen Laboratuvarına Git',
      tab: 'simulations',
      href: '/laboratuvar',
    },
  },

  'cocuklar-icin-guvenli-dijital-yasam-ve-algoritmik-dusunme': {
    sections: [
      {
        id: 'dijital-guvenlik-temelleri',
        heading: 'Öğrenciler İçin 4 Temel Dijital Güvenlik Kuralı',
        paragraphs: [
          'Eğitim ve iletişim süreçlerinin büyük bölümü artık çevrim içi ortamlarda yürütülüyor. Öğrencilerin interneti verimli kullanabilmesi için ilk adım kişisel verileri ve hesap güvenliğini korumaktır.',
          'Ad, doğum tarihi veya ardışık sayılar yerine en az 8 karakterli, harf ve rakam içeren güçlü şifreler kullanmak; paylaşılan cihazlarda işiniz bitince mutlaka çıkış yapmak temel alışkanlık olmalıdır.',
        ],
        bullets: [
          'Güçlü ve benzersiz şifreler oluşturun, şifrenizi arkadaşlarınızla paylaşmayın.',
          'Tanımadığınız kaynaklardan gelen bağlantılara veya dosya indirme isteklerine tıklamayın.',
          'İnternette gördüğünüz her bilginin doğruluğunu resmi veya güvenilir eğitim kaynaklarından teyit edin.',
          'Telif haklarına ve dijital nezaket kurallarına uyun; kaynak göstermeden alıntı yapmayın.',
        ],
      },
      {
        id: 'algoritmik-dusunme',
        heading: 'Algoritmik Düşünme Tüm Derslerde Nasıl İşe Yarar?',
        paragraphs: [
          'Algoritma, bir işi başından sonuna kadar belirsizliğe yer bırakmadan adım adım planlama sanatıdır. Sabah okula hazırlanırken yaptığınız adımlar bile aslında bir algoritmadır.',
          'Karmaşık bir problemi küçük parçalara ayırmak (ayrıştırma), örüntüleri görmek ve "eğer ... ise ... yap" koşullarıyla karar vermek hem Python gibi programlama dillerinde hem de matematik problemlerinde büyük kolaylık sağlar.',
        ],
        tip: 'Kod yazmaya başlamadan önce çözmek istediğiniz adımları kağıt üzerinde "Başla → Girdi Al → Koşulu Kontrol Et → Sonucu Yaz → Bitir" şeklinde akış şeması olarak çizin.',
      },
    ],
    keyTakeaways: [
      'Güçlü şifre ve kaynak doğrulama alışkanlığı güvenli dijital yaşamın temelidir.',
      'Algoritmik düşünme büyük problemleri yönetilebilir küçük adımlara böler.',
      'Akış şemaları ve koşul yapıları (Eğer/Değilse) analitik düşünme becerisini geliştirir.',
    ],
    actionChecklist: [
      'Kullandığın hesapların şifrelerinin en az 6–8 karakter ve tahmin edilemez olduğundan emin ol.',
      'Günlük bir işin (örneğin ödev planlama) 5 adımlı algoritmasını defterine yaz.',
      'Paylaşılan Bilişim Teknolojileri ders dokümanlarını incele.',
      'Çevrim içi bilgi ararken en az iki güvenilir kaynağı karşılaştır.',
    ],
    relatedSlugs: [
      'pomodoro-ve-aktif-hatirlama-ile-kalici-ogrenme',
      'fen-bilimlerinde-deney-ve-gozlemle-ogrenme',
    ],
    practiceLink: {
      label: 'Ders Dosyaları Arşivini İncele',
      tab: 'files',
      href: '/dosyalar',
    },
  },

  'verimli-ders-calisma-programi-ve-veli-destegi': {
    sections: [
      {
        id: 'evde-calisma-ortami',
        heading: 'Dikkat Dağıtıcılardan Uzak Çalışma Ortamı Kurmak',
        paragraphs: [
          'Çocukların evde verimli ders çalışabilmesi için pahalı araçlara değil, sade ve düzenli bir masaya ihtiyacı vardır. Masanın üzerinde yalnızca o an çalışılan dersin kitabı, defteri ve kalemleri bulunmalıdır.',
          'Yeterli aydınlatma, rahat ama dik oturuşu destekleyen bir sandalye ve telefon/televizyon sesinden uzak bir alan, öğrencinin çalışma süresini kısaltırken anlama kalitesini yükseltir.',
        ],
      },
      {
        id: 'baski-yerine-sorumluluk',
        heading: 'Baskı Kurmadan İçsel Motivasyon Nasıl Desteklenir?',
        paragraphs: [
          'Sürekli "Ders çalış, ödevini yap!" uyarısı almak öğrencilerde sorumluluk bilinci yerine kaçınma tepkisi oluşturabilir. Bunun yerine haftalık planı öğrenciyle birlikte hazırlamak ve çocuğun kendi seçimlerine alan tanımak çok daha etkilidir.',
        ],
        bullets: [
          'Sonucu değil çabayı takdir edin: "Bu konuya düzenli emek verdiğin için ilerleme kaydettin" cümlesi özgüveni besler.',
          'Başka öğrencilerle kıyaslamaktan kaçının; her öğrencinin öğrenme hızı ve güçlü olduğu alan farklıdır.',
          'Uyku düzeni, sağlıklı beslenme ve haftalık açık hava/oyun zamanı akademik başarının ayrılmaz parçasıdır.',
        ],
        tip: 'Hafta başında çocukla birlikte 10 dakika oturup o haftanın okul yazılılarını, ödevlerini ve dinlenme saatlerini ortak bir tabloya yazmak gereksiz tartışmaları tamamen önler.',
      },
    ],
    keyTakeaways: [
      'Çalışma masasının sade olması dikkatin dağılmasını büyük ölçüde azaltır.',
      'Haftalık planı öğrenciyle ortak belirlemek özdenetim ve sorumluluk duygusunu güçlendirir.',
      'Kıyaslamadan uzak, çabayı gören bir aile iletişimi kalıcı başarı getirir.',
    ],
    actionChecklist: [
      'Çalışma masasının üzerindeki gereksiz eşyaları kaldırıp sade bir alan oluştur.',
      'Hafta içi her gün sabit bir çalışma başlangıç saati belirle.',
      'Haftalık çalışma planına dinlenme, kitap okuma ve hobiler için de zaman ayır.',
      'Sorularınız veya teknik destek ihtiyacınız için EduWiki Destek sayfasını kullan.',
    ],
    relatedSlugs: [
      'sinav-kaygisi-ve-heyecan-kontrolu-nefes-egzersizleri',
      'pomodoro-ve-aktif-hatirlama-ile-kalici-ogrenme',
    ],
    practiceLink: {
      label: 'Eğitim Derslerine Göz At',
      tab: 'unit-explorer',
      href: '/dersler',
    },
  },

  'yabanci-dil-ve-ingilizce-kelime-ogrenme-teknikleri': {
    sections: [
      {
        id: 'baglam-icinde-kelime',
        heading: 'Tek Kelime Yerine Kalıp ve Cümle İçinde Öğrenme',
        paragraphs: [
          'Bir deftere alt alta yirmi İngilizce kelime ve Türkçe anlamını yazıp tekrar etmek çoğu zaman birkaç gün içinde unutulmaya yol açar. Bunun yerine yeni gördüğünüz her kelimeyi kısa, günlük bir cümle içinde öğrenmek beynin o kelimeyi gerçek kullanıma bağlamasını sağlar.',
          'Örneğin yalnızca "library = kütüphane" yazmak yerine "I borrow books from the school library on Fridays" cümlesini sesli okumak hem edat kullanımını hem zaman ifadesini aynı anda kazandırır.',
        ],
        bullets: [
          'Her yeni kelime için kendi hayatınızdan bir örnek cümle kurun.',
          'Kelimeleri eş anlamlıları, zıt anlamlıları ve ilgili tema görselleriyle eşleştirin.',
          'Günde 50 kelime ezberlemeye çalışmak yerine günde 6–8 kelimeyi farklı günlerde tekrar edin.',
        ],
      },
      {
        id: 'golgeleme-ve-dinleme',
        heading: 'Gölgeleme (Shadowing) ve Kısa Dinleme Rutini',
        paragraphs: [
          'İngilizce kelimelerin yazılışı ile okunuşu her zaman aynı değildir. Bu yüzden bir diyaloğu yalnızca gözle okumak yerine önce dinlemek, ardından konuşmacının hemen arkasından aynı vurgu ve ritimle sesli tekrar etmek telaffuzu hızla geliştirir.',
        ],
        tip: 'Kısa bir ses kaydını önce metne bakmadan bir kez dinleyin, ikinci dinlemede metni takip edin, üçüncüde cümleleri durdurup sesli tekrarlayın.',
      },
    ],
    keyTakeaways: [
      'Kelimeleri tek başına değil kısa kalıplar ve günlük cümleler içinde öğrenin.',
      'Günde 10 dakikalık sesli dinleme ve tekrar, haftada bir yapılan uzun ezberden etkilidir.',
      'Kendi sesinizi kaydedip örnek telaffuzla karşılaştırmak özgüveni artırır.',
    ],
    actionChecklist: [
      'Bugünkü temadan 6 kelime seçip her biriyle kendinle ilgili bir cümle yaz.',
      'İngilizce Portalından bir ünitenin dinleme diyaloğunu sesli olarak tekrar et.',
      'Yeni kelimeleri 2 gün sonra yeniden hatırlama testiyle gözden geçir.',
      'Bilmediğin Türkçe karşılıklar için sözlük kontrolü yap.',
    ],
    relatedSlugs: [
      'turkiye-yuzyili-maarif-modeli-5-sinif-rehberi',
      'pomodoro-ve-aktif-hatirlama-ile-kalici-ogrenme',
    ],
    practiceLink: {
      label: 'İngilizce Portalını Aç',
      tab: 'english-portal',
      href: '/ingilizce',
    },
  },

  'sosyal-bilgiler-harita-okuma-ve-tarihsel-empati': {
    sections: [
      {
        id: 'fiziki-harita-renkleri',
        heading: 'Fiziki Harita Renkleri ve Ölçek Mantığını Doğru Anlamak',
        paragraphs: [
          'Sosyal Bilgiler sorularında en sık yapılan kavram yanılgılarından biri fiziki haritalardaki yeşil rengin ormanları, sarı rengin ise çölleri gösterdiğini düşünmektir. Oysa fiziki haritalarda renkler yalnızca deniz seviyesine göre yükselti basamaklarını ifade eder.',
          'Haritanın sağ veya sol alt köşesindeki lejant (harita anahtarı) ve ölçek çizgisi, o haritanın nasıl okunacağını gösteren sözlüktür. Harita incelemeye daima başlıktan ve lejanttan başlamak gerekir.',
        ],
        bullets: [
          'Yeşil tonları 0–500 metre arasındaki alçak alanları ve ovaları gösterir.',
          'Sarı ve turuncu tonları 500–1500 metre arasındaki orta yükseltili alanları ve platoları temsil eder.',
          'Kahverengi tonları 1500 metre üzerindeki yüksek dağlık bölgeleri belirtir; mavi renk ise derinliğe göre koyulaşan su kütleleridir.',
        ],
      },
      {
        id: 'tarihsel-empati',
        heading: 'Tarihsel Empati ve Kronoloji Becerisi',
        paragraphs: [
          'Geçmiş uygarlıkları ve Anadolu tarihini incelerken olayları bugünün teknolojisiyle değil, yaşandığı dönemin ulaşım, iletişim ve coğrafi koşullarıyla değerlendirmek gerekir. Buna tarihsel empati denir.',
          'Örneğin ilk yerleşimlerin neden akarsu kenarlarında ve verimli ovalarda kurulduğunu harita üzerinden yorumladığınızda, tarih ve coğrafyanın birbiriyle nasıl bütünleştiğini kolayca görürsünüz.',
        ],
        tip: 'Çalıştığınız her medeniyeti veya olayı kağıt üzerinde soldan sağa bir zaman şeridine yerleştirin; olaylar arasındaki sebep-sonuç bağını kendiliğinden göreceksiniz.',
      },
    ],
    keyTakeaways: [
      'Fiziki haritalarda renkler bitki örtüsünü değil yükselti basamaklarını gösterir.',
      'Her haritada ilk bakılacak iki yer harita başlığı ve lejant kutusudur.',
      'Tarihî olayları kendi döneminin imkânlarıyla yorumlamak yorum sorularını kolaylaştırır.',
    ],
    actionChecklist: [
      'Türkiye’nin 7 coğrafi bölgesinin konumunu interaktif harita üzerinde bul.',
      'Fiziki haritadaki yeşil, sarı ve kahverengi yükselti aralıklarını defterine not et.',
      'Çalıştığın ünite için 5 maddelik kronolojik zaman çizelgesi çiz.',
      'Bölge-şehir eşleştirme oyununda en az bir tur tamamla.',
    ],
    relatedSlugs: [
      'turkiye-yuzyili-maarif-modeli-5-sinif-rehberi',
      'hizli-okuma-ve-paragraf-anlama-teknikleri',
    ],
    practiceLink: {
      label: 'Türkiye Haritası & Yazım Dedektifini Aç',
      tab: 'turkey-spelling',
      href: '/harita-yazim',
    },
  },

  'yazili-haftasi-hazirlik-ve-hata-defteri-yontemi': {
    sections: [
      {
        id: 'on-gunluk-plan',
        heading: 'Son Gece Sabahlama Yerine 10 Günlük Yazılı Geri Sayımı',
        paragraphs: [
          'Yazılı sınavlara yalnızca sınavdan bir gece önce çalışmak hem uyku düzenini bozar hem de bilgilerin birbirine karışmasına yol açar. Bunun yerine sınavlardan 10 gün önce hangi dersten hangi ünitelerin çıkacağını listelemek stresi ortadan kaldırır.',
          'İlk beş günde eksik kalan konu özetlerini tamamlayın; son beş günde ise doğrudan açık uçlu örnek sorular ve önceki sınav senaryoları üzerinden yazılı provası yapın.',
        ],
      },
      {
        id: 'akilli-hata-defteri',
        heading: 'Akıllı Hata Defteri ile Aynı Yanlışı İkinci Kez Yapmamak',
        paragraphs: [
          'Çoğu öğrenci yanlış yaptığı sorunun doğru cevabına bakıp "Tamam, dikkat hatasıymış" diyerek sayfayı çevirir. Oysa işaretlenmeyen veya doğru mantığı yazılmayan her hata, gerçek yazılıda yeniden karşınıza çıkma eğilimindedir.',
        ],
        bullets: [
          'Yanlış yaptığınız sorunun konusunu, kendi seçtiğiniz yanlış cevabı ve doğru çözümün nedenini tek bir karta not edin.',
          'Bu soruları 2 gün sonra, ardından 4 ve 7 gün sonra hiçbir yere bakmadan yeniden çözün.',
          'Üst üste iki kez doğru çözebildiğiniz soruyu artık "öğrenilmiş" olarak işaretleyin.',
        ],
        tip: 'Yazılıya çalışırken en çok bildiğiniz kolay testleri tekrar çözmek yerine, Hata Defterinizde bekleyen zor sorularla başlamak puanınızı en hızlı artıran stratejidir.',
      },
    ],
    keyTakeaways: [
      'Yazılı hazırlığını 10 güne yaymak son gece panik ve unutmalarını önler.',
      'Yanlış yapılan soruların gerekçesini yazıp aralıklı tekrar etmek netleri kalıcı artırır.',
      'Açık uçlu sınav provalarında zaman tutarak tam cümleyle yanıt yazma pratiği yapın.',
    ],
    actionChecklist: [
      'Yaklaşan yazılıların tarih ve kapsam listesini haftalık planına işle.',
      'Yanlış yaptığın en az 3 soruyu Hata Defterine kaydet ve sebebini yaz.',
      'MEB Yazılı Merkezinden ilgili dersin açık uçlu provasını çöz.',
      'Sınav öncesi son akşam yalnızca kendi çıkardığın kısa özetlere göz at.',
    ],
    relatedSlugs: [
      'lgs-ve-iokbs-bursluluk-sinavinda-net-artiran-turlama-taktigi',
      'sinav-kaygisi-ve-heyecan-kontrolu-nefes-egzersizleri',
    ],
    practiceLink: {
      label: '1. & 2. Dönem Yazılı Provalarına Git',
      tab: 'meb-exams',
      href: '/yazililar',
    },
  },

  'feynman-teknigi-ile-zor-konulari-basitce-ogrenme': {
    sections: [
      {
        id: 'feynman-mantigi',
        heading: 'Ağır Terimlerin Arkasına Saklanmadan Gerçek Öğrenme',
        paragraphs: [
          'Nobel Fizik Ödülü sahibi Richard Feynman, karmaşık konuları bile herkesin anlayabileceği berrak örneklerle anlatabilmesiyle tanınırdı. Feynman’a göre bir kavramı basit sözcüklerle açıklayamamak, o konuyu henüz tam anlamamış olmanın en net işaretidir.',
          'Birçok öğrenci kitap cümlelerini kelimesi kelimesine ezberlediği için sorunun soruluş biçimi değiştiğinde zorlanır. Feynman tekniği, bilgiyi kendi dilinize tercüme ederek kalıcı kavrama sağlar.',
        ],
      },
      {
        id: 'dort-adimda-feynman',
        heading: '4 Adımda Feynman Tekniği Uygulaması',
        paragraphs: [
          'Zorlandığınız herhangi bir Fen, Matematik, Sosyal ya da Türkçe dil bilgisi konusunu seçin ve şu dört basamağı sırayla uygulayın:',
        ],
        bullets: [
          '1. Adım — Konu Başlığını Yaz: Boş bir sayfanın en üstüne çalışacağın konunun adını yaz.',
          '2. Adım — İlkokul 4. Sınıf Diliyle Anlat: Konuyu karşında bu konuyu hiç bilmeyen 10 yaşındaki bir kardeşin varmış gibi yalın cümleler ve günlük benzetmelerle kağıda dök.',
          '3. Adım — Tıkandığın Noktaları İşaretle: Anlatırken duraksadığın, örnek bulamadığın veya "işte böyle oluyor" diye geçiştirdiğin yerleri belirle; gerçek bilgi eksiğin tam olarak orasıdır.',
          '4. Adım — Kaynağa Dön ve Sadeleştir: Ders kitabından yalnızca tıkandığın o bölümü tekrar incele ve ardından anlatımını daha da akıcı hâle getir.',
        ],
        tip: 'Çalıştığınız konuyu odada kendi kendinize 2 dakika boyunca sesli olarak özetlemek, nerede takıldığınızı saniyeler içinde ortaya çıkarır.',
      },
    ],
    keyTakeaways: [
      'Karmaşık kelimeler yerine günlük hayat benzetmeleri kurmak derin öğrenmeyi gösterir.',
      'Anlatırken tıkandığınız noktalar tam olarak tekrar etmeniz gereken başlıklardır.',
      'Sesli anlatım ve sadeleştirme aktif hatırlama gücünü en üst düzeye çıkarır.',
    ],
    actionChecklist: [
      'Bu hafta en çok zorlandığın tek bir ünite başlığını seç.',
      'Boş bir kağıda konuyu hiç teknik terim kullanmadan 6–8 cümleyle anlat.',
      'Eksik kaldığın bölümleri kitaptan kontrol edip örnek ekle.',
      'Özetini 2 dakika boyunca sesli biçimde tekrar anlat.',
    ],
    relatedSlugs: [
      'pomodoro-ve-aktif-hatirlama-ile-kalici-ogrenme',
      'etkili-ders-notu-tutma-cornell-ve-zihin-haritasi',
    ],
    practiceLink: {
      label: 'Ünite & Konu Anlatımlarını İncele',
      tab: 'unit-explorer',
      href: '/dersler',
    },
  },

  'etkili-ders-notu-tutma-cornell-ve-zihin-haritasi': {
    sections: [
      {
        id: 'cornell-sayfa-duzeni',
        heading: 'Cornell Yöntemi ile Defteri Sınav Aracına Dönüştürmek',
        paragraphs: [
          'Derste öğretmenin söylediği her kelimeyi düz metin gibi yazmaya çalışmak hem yorucudur hem de tekrar sırasında aradığınızı bulmanızı zorlaştırır. Cornell not alma tekniği defter sayfasını üç işlevsel alana böler.',
        ],
        bullets: [
          'Sağ Geniş Sütun (Not Alanı): Ders sırasında ana fikirleri, formülleri ve kısa maddeleri yazdığınız bölüm.',
          'Sol Dar Sütun (İpucu ve Soru Alanı): Ders bittikten sonra sağdaki notlara bakarak çıkardığınız anahtar kelimeler ve "Bu neden olur?" soruları.',
          'Alt Bölüm (Özet Kutusu): Sayfanın en altına yazdığınız, tüm konuyu özetleyen 2–3 özgün cümle.',
        ],
        tip: 'Sınava hazırlanırken sağ sütunu bir kağıtla kapatıp yalnızca soldaki soru sütununa bakarak konuyu anlatmaya çalışmak hazır bir test pratiği sağlar.',
      },
      {
        id: 'zihin-haritasi',
        heading: 'Zihin Haritaları (Mind Map) ile Kavram İlişkilerini Görmek',
        paragraphs: [
          'Özellikle ünite sonlarında ana başlığı sayfanın tam ortasına yazıp alt dallara ayırmak, bilgilerin beyinde görsel bir harita olarak yerleşmesini sağlar. Renkli alt dallar ve küçük simgeler hatırlama hızını artırır.',
        ],
      },
    ],
    keyTakeaways: [
      'Cornell düzeni defterinizi hem not arşivi hem de kendi kendini test etme aracına dönüştürür.',
      'Her ders notunun altına 2–3 cümlelik kendi özetinizi yazmak anlamayı pekiştirir.',
      'Ünite sonu zihin haritaları kavramlar arasındaki bağlantıları tek bakışta görmenizi sağlar.',
    ],
    actionChecklist: [
      'Bugünkü ders sayfanda sol tarafa soru/anahtar kelime sütunu ayır.',
      'Sayfanın en altına konuyu özetleyen 2 özgün cümle yaz.',
      'Bitirdiğin bir ünitenin ana kavramlarını dallara ayırarak zihin haritası çiz.',
      'Sağ sütunu kapatıp sol sütundaki soruları sesli yanıtlamayı dene.',
    ],
    relatedSlugs: [
      'feynman-teknigi-ile-zor-konulari-basitce-ogrenme',
      'pomodoro-ve-aktif-hatirlama-ile-kalici-ogrenme',
    ],
    practiceLink: {
      label: 'Ders Notu & Dosyaları İncele',
      tab: 'files',
      href: '/dosyalar',
    },
  },

  'kesirler-ondalik-gosterim-ve-yuzdeler-gunluk-hayat': {
    sections: [
      {
        id: 'uc-farkli-dil',
        heading: 'Aynı Bütünü İfade Etmenin Üç Yolu: Kesir, Ondalık ve Yüzde',
        paragraphs: [
          'Öğrencilerin Matematikte ayrı başlıklar sandığı kesirler, ondalık gösterimler ve yüzdeler aslında aynı parçayı tarif etmenin üç farklı biçimidir. Örneğin bir pizzanın dörtte birini yediğinizde bunu 1/4 kesriyle, 0,25 ondalık gösterimiyle ya da %25 yüzdesiyle ifade edebilirsiniz.',
          'Bu üç gösterim arasındaki temel eşdeğerleri ezberlemek yerine paydayı 10, 100 veya 1000 yapma mantığını kavradığınızda tüm soruları çok daha hızlı çözersiniz.',
        ],
        bullets: [
          '1/2 = 5/10 = 0,5 = %50 (Yarım)',
          '1/4 = 25/100 = 0,25 = %25 (Çeyrek)',
          '3/4 = 75/100 = 0,75 = %75 (Üç Çeyrek)',
          '1/5 = 2/10 = 0,2 = %20 · 1/10 = 0,1 = %10',
        ],
      },
      {
        id: 'gunluk-hayat-uygulamalari',
        heading: 'İndirim, Pil Yüzdesi ve Grafik Sorularında Hızlı Hesap',
        paragraphs: [
          'Bir ürüne %20 indirim yapıldığında önce %10’unu bulup ikiyle çarpmak zihinden hesaplamayı saniyelere indirir. Örneğin 400 TL’lik bir çantanın %10’u 40 TL, %20’si 80 TL’dir; kalan fiyat 320 TL olur.',
        ],
        tip: 'Kesir karşılaştırma sorularında mutlaka payda eşitlemek zorunda değilsiniz; bazen "yarımı geçiyor mu?" (örneğin 5/8 yarımdan büyük, 3/7 yarımdan küçük) kontrolüyle saniyeler içinde doğru sıralamayı bulabilirsiniz.',
      },
    ],
    keyTakeaways: [
      'Kesir, ondalık gösterim ve yüzde aynı değerin farklı gösterimleridir.',
      'Paydayı 10 veya 100’e genişletmek ondalık ve yüzde dönüşümlerini doğrudan verir.',
      'Yarım (1/2) referansı ile zihinden karşılaştırma yapmak işlem süresini kısaltır.',
    ],
    actionChecklist: [
      'Temel kesir-ondalık-yüzde eşdeğer tablosunu kendi el yazınla çıkar.',
      'Market veya alışveriş fişlerindeki ondalık sayıları toplayıp zihinden kontrol et.',
      'Beş soruda payda eşitlemeden "yarıma yakınlık" ile kesir sıralaması yap.',
      '3D Matematik Laboratuvarında kesir ve geometri görselleştirmelerini incele.',
    ],
    relatedSlugs: [
      'yeni-nesil-matematik-sorulari-nasil-cozulur',
      'turkiye-yuzyili-maarif-modeli-5-sinif-rehberi',
    ],
    practiceLink: {
      label: 'Matematik Ders Notlarına Göz At',
      tab: 'files',
      href: '/dosyalar',
    },
  },

  'python-ve-blok-kodlamaya-ilk-adim-degiskenler-donguler': {
    sections: [
      {
        id: 'degisken-kutulari',
        heading: 'Değişkenler: Bilgisayar Hafızasındaki Etiketli Kutular',
        paragraphs: [
          'Blok kodlamadan Python gibi metin tabanlı bir dile geçerken öğrencilerin en çok heyecanlandığı adım ilk değişkeni tanımlamaktır. Değişkeni, üzerine etiket yapıştırılmış ve içine puan, isim ya da sayı koyduğunuz bir kutu gibi düşünebilirsiniz.',
          'Python’da "puan = 100" yazdığınızda bilgisayar puan adlı kutuya 100 sayısını yerleştirir. Oyun sırasında doğru cevap geldikçe "puan = puan + 10" komutuyla kutudaki değeri güncelleyebilirsiniz.',
        ],
      },
      {
        id: 'kosul-ve-dongu',
        heading: 'Koşullar (if/else) ve Döngüler (for/while) Ne İşe Yarar?',
        paragraphs: [
          'Programlara akıllı karar verme yeteneğini koşullu ifadeler kazandırır; tekrarlayan işleri tek satırda yapma gücünü ise döngüler verir:',
        ],
        bullets: [
          'Koşul Yapısı (if / else): "Eğer hava yağmurlu ise şemsiye al, değilse güneş gözlüğü tak" mantığıyla çalışır. Sınav notu 50 ve üzeriyse "Geçti" yazdırmak buna örnektir.',
          'Döngü Yapısı (for): Aynı satırı 10 kez alt alta yazmak yerine "for i in range(10):" diyerek bilgisayara işlemi 10 kere otomatik tekrarlatırsınız.',
          'Hata Ayıklama (Debugging): Kodda girinti veya yazım hatası çıktığında hata mesajının gösterdiği satır numarasını sakinlikle okumak çözümün yarısıdır.',
        ],
        tip: 'Python’da "if" ve "for" satırlarının sonuna iki nokta üst üste (:) koymayı ve alt satırı bir tab (4 boşluk) içeriden yazmayı unutmayın.',
      },
    ],
    keyTakeaways: [
      'Değişkenler program boyunca verileri saklayan etiketli hafıza alanlarıdır.',
      'Koşullar (if/else) karar mekanizmasını, döngüler ise tekrar eden işlemleri yönetir.',
      'Hata mesajlarını okumaktan çekinmemek iyi bir programcı olmanın ilk kuralıdır.',
    ],
    actionChecklist: [
      'Kendi adını ve puanını tutan iki Python değişkeni yazıp ekrana yazdır.',
      'Not ortalamasına göre "Başarılı" veya "Tekrar Çalış" yazan bir if/else örneği kur.',
      '1’den 10’a kadar sayıları yazdıran kısa bir for döngüsü dene.',
      'Yazdığın koddaki girinti ve iki nokta (:) işaretlerini kontrol et.',
    ],
    relatedSlugs: [
      'cocuklar-icin-guvenli-dijital-yasam-ve-algoritmik-dusunme',
      'yapay-zekayi-kopya-araci-degil-ogrenme-ortagi-olarak-kullanma',
    ],
    practiceLink: {
      label: 'Bilişim & Kodlama Kaynaklarını Gör',
      tab: 'unit-explorer',
      href: '/dersler',
    },
  },

  'yapay-zekayi-kopya-araci-degil-ogrenme-ortagi-olarak-kullanma': {
    sections: [
      {
        id: 'cevap-yerine-ipucu',
        heading: 'Doğrudan Cevap İstemek Neden Öğrenmeyi Durdurur?',
        paragraphs: [
          'Ödev sorusunu kopyalayıp yapay zekadan yalnızca sonucu istemek işi o an bitirmiş gibi görünmenizi sağlar ama zihninizdeki problem çözme kasını çalıştırmaz. Gerçek yazılıda veya denemede tek başınıza kaldığınızda benzer soruda takılmanıza neden olur.',
          'Yapay zekayı gerçek bir özel ders öğretmenine dönüştürmenin sırrı, ondan cevabı değil düşünme adımlarını ve ipucunu talep etmektir.',
        ],
      },
      {
        id: 'uc-akilli-komut',
        heading: 'Gerçek Öğrenme Sağlayan 3 Akıllı Kullanım Yöntemi',
        paragraphs: [
          'Bir konu veya soru üzerinde çalışırken şu yaklaşımı uyguladığınızda bilgideki açıklarınızı hızla kapatırsınız:',
        ],
        bullets: [
          'Adım Adım İpucu İsteme: "Bu sorunun cevabını doğrudan yazma; yalnızca ilk adımda hangi bilgiyi kullanmam gerektiğini sorarak beni yönlendir."',
          'Kendi Çözümünü Kontrol Ettirme: Önce soruyu kağıtta kendiniz çözün, ardından çözüm adımlarınızı paylaşıp "Hangi basamakta mantık ya da işlem hatası yaptım?" diye sorun.',
          'Farklı Örnek ve Benzetme İsteme: Anlamadığınız bir kavramı günlük hayattan bir benzetmeyle ve seviyenize uygun örneklerle açıklamasını isteyin.',
        ],
        tip: 'Aldığınız açıklamaları mutlaka kendi defterinize el yazısıyla kısa maddeler hâlinde özetleyin; el yazısı zihinsel kalıcılığı güçlendirir.',
      },
    ],
    keyTakeaways: [
      'Cevabı kopyalamak yerine ipucu istemek gerçek öğrenme sağlar.',
      'Önce kendi çözümünüzü üretip ardından hata kontrolü yaptırmak en verimli yöntemdir.',
      'Karmaşık konuları günlük yaşam benzetmeleriyle sadeleştirmek kavramayı hızlandırır.',
    ],
    actionChecklist: [
      'Çözemediğin bir soruda önce kendi denemeni deftere yaz.',
      'Doğrudan sonuç yerine adım adım ipucu isteyerek cevabı kendin bul.',
      'Yanlış yaptığın adımın nedenini bir cümleyle not al.',
      'Konu bitiminde 5 soruluk kısa bir kontrol testi çöz.',
    ],
    relatedSlugs: [
      'cocuklar-icin-guvenli-dijital-yasam-ve-algoritmik-dusunme',
      'feynman-teknigi-ile-zor-konulari-basitce-ogrenme',
    ],
    practiceLink: {
      label: 'TDK Sözlük ile Kavram Kontrolü Yap',
      tab: 'dictionary',
      href: '/sozluk',
    },
  },

  'uyku-beslenme-ve-ekran-dengesiyle-okul-basarisi': {
    sections: [
      {
        id: 'uyku-ve-hafiza',
        heading: 'Derin Uyku Sırasında Beyin Öğrendiklerini Nasıl Kaydeder?',
        paragraphs: [
          'Gün içinde derste dinlediğimiz veya çalışırken okuduğumuz bilgiler önce geçici bellekte tutulur. Bu bilgilerin kalıcı uzun süreli hafızaya aktarılması ve gereksiz detayların ayıklanması büyük ölçüde gece uykusu sırasında gerçekleşir.',
          'Okul çağındaki çocuk ve gençler için düzenli 8–9 saatlik uyku yalnızca dinlenmek değil, gün içinde harcanan emeğin kalıcı başarıya dönüşmesi anlamına gelir.',
        ],
      },
      {
        id: 'ekran-dengesi-ve-hareket',
        heading: 'Ekran Dengesi, Su Tüketimi ve Dikkat Ekonomisi',
        paragraphs: [
          'Özellikle hızlı akışlı kısa videolar zihni sürekli yeni uyaran beklemeye alıştırır; bu da kitap okurken veya uzun matematik sorusu çözerken sabrın çabuk tükenmesine neden olabilir.',
        ],
        bullets: [
          'Yatmadan en az 45 dakika önce telefon ve tablet ekranlarını kapatıp kitap okumaya veya sakin sohbete geçin.',
          'Ders çalışma aralarında mutlaka su için; hafif susuzluk bile odaklanma süresini düşürür.',
          'Her gün açık havada kısa bir yürüyüş veya fiziksel hareket yapmak stres hormonlarını dengeler.',
        ],
        tip: 'Çalışma bittikten sonra eğlence amaçlı ekran süresini günün erken ve belirli bir dilimine sabitlemek hem uykuyu korur hem de aile içi tartışmaları azaltır.',
      },
    ],
    keyTakeaways: [
      'Gece uykusu gün içinde öğrenilen bilgilerin kalıcı hafızaya işlendiği ana süreçtir.',
      'Yatmadan 45 dakika önce ekranı bırakmak uyku kalitesini ve sabah dikkatini yükseltir.',
      'Düzenli su tüketimi, dengeli kahvaltı ve kısa hareket molaları odaklanmayı destekler.',
    ],
    actionChecklist: [
      'Hafta içi her akşam için sabit bir uyku ve ekran kapatma saati belirle.',
      'Çalışma masanın yanında su şişesi bulundur.',
      'Mola aralarında ekran yerine 5 dakikalık esneme veya yürüyüş yap.',
      'Destek ve rehberlik soruların için EduWiki Destek Merkezini incele.',
    ],
    relatedSlugs: [
      'verimli-ders-calisma-programi-ve-veli-destegi',
      'sinav-kaygisi-ve-heyecan-kontrolu-nefes-egzersizleri',
    ],
    practiceLink: {
      label: 'Destek & Rehberlik Sayfasını Gör',
      tab: 'support',
      href: '/destek',
    },
  },
};

export const BLOG_POSTS: BlogPost[] = BLOG_POSTS_METADATA.map((meta) => {
  const details = BLOG_CONTENT_BY_SLUG[meta.slug];
  return {
    ...meta,
    coverImage: COVER_MAP[meta.coverKey],
    ...details,
  };
});

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  const clean = (slug || '').trim().toLowerCase();
  return BLOG_POSTS.find((post) => post.slug === clean);
}
