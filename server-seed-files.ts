import fs from 'fs';
import path from 'path';
import {
  UPLOADS_DIR,
  subjectToSlug,
  upsertSeededPublicFile,
} from './server-db';
import { buildMinimalDocxBuffer } from './server-docx';

interface SeedDocSpec {
  id: string;
  fileName: string;
  subject: string;
  fileSlug: string;
  unitTitle: string;
  description: string;
  createdAt: string;
  content: string;
}

const DOCX_MIME =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const SEEDED_DOCUMENTS: SeedDocSpec[] = [
  // =========================================================================
  // TÜRKÇE (5 Belge)
  // =========================================================================
  {
    id: 'seed_turkce_konusma_sinavi',
    fileName: 'Konuşma Sınavı İçin Örnek Metin.docx',
    subject: 'Türkçe',
    fileSlug: 'konusma-sinavi-icin-ornek-metin',
    unitTitle: '5. Sınıf Dinleme & Konuşma Becerisi Sınavı',
    description:
      '5. Sınıf Türkçe 1. ve 2. Dönem konuşma sınavları için 5 özgün örnek metin, diksiyon-vurgu ipuçları ve 100 puanlık MEB rubrik değerlendirme tablosu.',
    createdAt: '2026-10-02T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — 5. SINIF TÜRKÇE KONUŞMA SINAVI ÖRNEK METİNLERİ VE REHBERİ
Türkiye Yüzyılı Maarif Modeli • Dinleme/İzleme ve Konuşma Becerisi Hazırlık Dosyası

==========================================================================
1. KONUŞMA SINAVINDA DİKKAT EDİLECEK TEMEL KURALLAR
==========================================================================
• Süre Yönetimi: Konuşmanızı 2 ile 3 dakika arasında planlayın (Giriş: 30 sn, Gelişme: 90 sn, Sonuç: 30 sn).
• Selamlama ve Bitiş: "Değerli öğretmenim ve sevgili arkadaşlarım, bugün sizlere ... konusundan söz edeceğim." diyerek başlayın; "Beni dinlediğiniz için teşekkür ederim." cümlesiyle tamamlayın.
• Göz Teması ve Beden Dili: Sadece kâğıda bakmayın; sınıfın sağ, orta ve sol tarafıyla doğal göz teması kurun.
• Vurgu, Tonlama ve Duraklama: Nokta ve virgül işaretlerinde kısa nefes molaları verin; önemli kavramları biraz daha net ve tok bir sesle vurgulayın.
• Gereksiz Dolgu Sözcüklerden Kaçınma: "Şey, yani, hani, ııı" gibi duraksama seslerini kullanmamaya özen gösterin.

==========================================================================
2. ÖRNEK KONUŞMA METNİ 1 — "KİTAPLARLA BÜYÜYEN DÜNYAMIZ" (TEMA 1)
==========================================================================
Değerli öğretmenim ve sevgili arkadaşlarım,

Bugün sizlere hayatımızın en sessiz ama en güçlü yol arkadaşları olan kitaplardan söz etmek istiyorum. Hiç düşündünüz mü, oturduğunuz sıradan kalkmadan binlerce yıl öncesine yolculuk yapabilir misiniz? Ya da bir astronotla birlikte Ay yüzeyinde yürüyebilir misiniz? İşte kitaplar bize tam olarak bu kapıyı aralar.

Bir kitabı açtığımızda sadece kelimeler okumayız; yeni duygular tanır, farklı insanların yerine kendimizi koyarız. Araştırmalar, günde yalnızca yirmi dakika kitap okuyan bir öğrencinin kelime hazinesinin bir yıl içinde binlerce yeni sözcükle zenginleştiğini gösteriyor. Üstelik düzenli okuma alışkanlığı, Matematik ve Fen Bilimleri sorularını daha hızlı ve doğru anlamamıza da yardımcı oluyor.

Elbette teknoloji çağında tablet ve bilgisayarlar da bilgiye ulaşmamızı kolaylaştırıyor. Ancak kâğıdın kokusuyla sayfa çevirmenin verdiği odaklanma duygusu bambaşkadır. Gelin bu dönem her ay en az bir kitap bitirip sınıfta arkadaşlarımızla en beğendiğimiz cümleyi paylaşalım.

Beni dinlediğiniz için teşekkür ederim.

==========================================================================
3. ÖRNEK KONUŞMA METNİ 2 — "ATATÜRK VE ÇOCUK SEVGİSİ" (TEMA 2)
==========================================================================
Saygıdeğer öğretmenim, sevgili arkadaşlarım,

Tarih boyunca pek çok lider yaşamıştır; ancak çocuklara bir bayram armağan eden ve geleceği gençlere emanet eden liderlerin başında Gazi Mustafa Kemal Atatürk gelir. 23 Nisan 1920’de Türkiye Büyük Millet Meclisinin açıldığı günü çocuklara bayram olarak ilan etmesi, bizlere duyduğu büyük güvenin en açık göstergesidir.

Atatürk’ün yaşam öyküsünü okuduğumuzda onun sık sık okulları ziyaret ettiğini, sıralara oturup öğrencilerin defterlerini incelediğini ve sorduğu sorularla onları düşünmeye teşvik ettiğini görürüz. Sabiha Gökçen, Afet İnan ve Ülkü Adatepe ile kurduğu sıcak iletişim, onun yalnızca cephede değil eğitimde de ne kadar şefkatli bir rehber olduğunu kanıtlar.

Biz 5. sınıf öğrencilerine düşen en önemli görev; çok çalışmak, bilimi ve aklı rehber edinmek, dürüst ve sorumluluk sahibi bireyler olarak ülkemize faydalı olmaktır. Çünkü Atatürk’ün dediği gibi, "Küçük hanımlar, küçük beyler! Sizler hepiniz geleceğin bir gülü, yıldızı ve ikbal ışığısınız."

Dinlediğiniz için teşekkür ederim.

==========================================================================
4. ÖRNEK KONUŞMA METNİ 3 — "DİJİTAL DÜNYADA DENGELİ YAŞAM" (TEMA 5)
==========================================================================
Sevgili arkadaşlarım ve öğretmenim,

Teknoloji hayatımızı kolaylaştıran harika bir araçtır. Uzaktaki akrabalarımızla görüntülü konuşabilir, EduWiki gibi eğitim platformlarından ders tekrarı yapabilir ve merak ettiğimiz bilgileri saniyeler içinde araştırabiliriz. Ancak her güçlü aracın bir kullanım kılavuzu ve sınırı olmalıdır.

Ekran başında kontrolsüz geçirilen uzun saatler; göz yorgunluğuna, duruş bozukluklarına, uyku düzensizliğine ve yüz yüze iletişim becerilerimizin zayıflamasına yol açabilir. Oysa dışarıda arkadaşlarımızla oynadığımız bir saklambaç, birlikte kurduğumuz bir futbol oyunu veya ailemizle ettiğimiz akşam sohbeti ekranların veremeyeceği bir mutluluk sunar.

Bu nedenle kendimize "Teknoloji Saati" belirlemeliyiz. Ödevlerimizi ve araştırmalarımızı tamamladıktan sonra ekranı kapatıp doğaya, spora ve kitaplara zaman ayırmalıyız. Unutmayalım: Teknoloji bizim yöneticimiz değil, yardımcımız olmalıdır.

Teşekkür ederim.

==========================================================================
5. ÖRNEK KONUŞMA METNİ 4 — "KÜLTÜREL MİRASIMIZ VE GELENEKLERİMİZ" (TEMA 4)
==========================================================================
Değerli öğretmenim ve arkadaşlarım,

Bir toplumu millet yapan en değerli hazine ortak geçmişi, dili ve gelenekleridir. Bayram sabahları büyüklerimizin ellerini öpüp hal hatır sormamız, komşumuz hasta olduğunda bir tas sıcak çorba götürmemiz ve misafirimize güler yüzle ikramda bulunmamız kültürümüzün zarif parçalarıdır.

Anadolu’nun dört bir yanında yüzyıllardır yaşatılan el sanatları, türküler, Karagöz-Hacivat gölge oyunları ve Nasreddin Hoca fıkraları bize hem gülümsemeyi hem de derin düşünmeyi öğretir. Bu değerleri korumazsak yarınlarımız köksüz bir ağaca benzer.

Bizler büyüklerimizden öğrendiğimiz güzel adetleri, saygı ve nezaket kurallarını yaşatarak gelecek nesillere aktarmalıyız. Katılımınız ve dinlediğiniz için teşekkürler.

==========================================================================
6. ÖRNEK KONUŞMA METNİ 5 — "DOĞAYI KORUMAK GELECEĞİ KORUMAKTIR" (TEMA 6)
==========================================================================
Merhaba sevgili arkadaşlarım,

Sabah uyandığımızda içtiğimiz temiz su, nefes aldığımız oksijen ve üzerinde yürüdüğümüz bereketli toprak doğanın bize sunduğu en büyük armağandır. Ne yazık ki tek kullanımlık plastik atıklar, boşa akıtılan sular ve çevreye atılan çöpler bu dengeyi her geçen gün zorluyor.

Peki 10-11 yaşındaki bir öğrenci dünyayı nasıl koruyabilir? Çok basit adımlarla! Diş fırçalarken musluğu kapatarak yılda binlerce litre suyu kurtarabiliriz. Kâğıt, cam ve plastik atıkları ayrı kutulara atarak geri dönüşüme destek olabiliriz. Sınıfımızda kullanmadığımız ışıkları söndürmek bile büyük bir fark yaratır.

Doğaya iyi bakarsak, doğa da bize cömertçe gülümser. Beni dinlediğiniz için teşekkür ederim.

==========================================================================
7. MEB KONUŞMA SINAVI DEĞERLENDİRME RUBRİĞİ (100 PUAN)
==========================================================================
1. Konuya Uygun Giriş, Selamlama ve Hazırlık ......................... 15 Puan
2. Akıcı Konuşma, Doğru Telaffuz ve Türkçeyi Kurallı Kullanma ........ 25 Puan
3. Vurgu, Tonlama ve Ses Düzeyini Ortama Göre Ayarlama ............... 20 Puan
4. Beden Dili, Jest-Mimik ve Dinleyicilerle Göz Teması ............... 15 Puan
5. Düşünceleri Mantıklı Sırayla Sunma ve Konudan Sapmama ............. 15 Puan
6. Süreyi Etkili Kullanma ve Uygun Kapanış ........................... 10 Puan
TOPLAM .............................................................. 100 Puan`,
  },
  {
    id: 'seed_turkce_1_yazili',
    fileName: 'Türkçe 1. Dönem 1. Yazılı Çalışma Föyü ve Çözümleri.docx',
    subject: 'Türkçe',
    fileSlug: 'turkce-1-donem-1-yazili-calisma-foyu-ve-cozumleri',
    unitTitle: '1. Dönem 1. Yazılı • Oyun Dünyası & Sözcükte Anlam',
    description:
      '5. Sınıf Türkçe 1. Dönem 1. Yazılı için gerçek-mecaz-terim anlam, eş-zıt anlam, kök-ek ayrımı, metin anlama soruları ve eksiksiz çözüm anahtarı.',
    createdAt: '2026-10-03T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — 5. SINIF TÜRKÇE 1. DÖNEM 1. YAZILI ÇALIŞMA FÖYÜ
Türkiye Yüzyılı Maarif Modeli • Ortak Sınav Senaryosuna Tam Uyumlu

==========================================================================
BÖLÜM A: TEMEL KAVRAM ÖZETİ
==========================================================================
1. Gerçek (Temel) Anlam: Sözcüğün akla gelen ilk anlamıdır.
   Örnek: "Sıcak çay elimi yaktı." (Sıcak = ısısı yüksek)
2. Mecaz Anlam: Sözcüğün gerçek anlamından tamamen uzaklaşarak kazandığı yeni anlamdır.
   Örnek: "Öğretmenimizin sıcak karşılaması bizi mutlu etti." (Sıcak = samimi, içten)
3. Terim Anlam: Bilim, sanat, spor veya meslek dalına özgü özel anlamdır.
   Örnek: "Hakem penaltı noktasını gösterdi." (Futbol terimi)
   Örnek: "Üçgenin iç açıları toplamı 180 derecedir." (Geometri terimi)
4. Sözcükte Yapı (Kök ve Ek):
   • Kök: Sözcüğün anlamlı en küçük parçasıdır. Kök ile ekli sözcük arasında anlam bağı olmalıdır. ("Balık" sözcüğünün kökü "bal" değildir, çünkü anlam ilgisi yoktur; kökü "balık"tır.)
   • Yapım Eki: Eklendiği sözcüğün anlamını ve bazen türünü değiştiren ektir (-lık, -ci, -li, -siz). Örnek: kitap -> kitaplık, tuz -> tuzluk, ev -> evli.
   • Çekim Eki: Sözcüğün anlamını değiştirmeyen; hal, çoğul, iyelik veya zaman bildiren ektir (-ler, -de, -i, -den). Örnek: kitaplar, okulda.

==========================================================================
BÖLÜM B: ÇALIŞMA SORULARI (100 PUANLIK PROVA)
==========================================================================
OKUMA METNİ:
"Küçük Arda, dedesinin bahçesindeki eski ahşap kulübenin kapısını araladı. İçeride tozlu rafların arasında yıllardır kullanılmamış rengârenk tahta oyuncaklar duruyordu. Dedesi gülümseyerek yanına geldi: 'Bu topaç ve bilyeler benim çocukluğumun en tatlı hazineleriydi. Ekranlar yokken biz sokağımızda arkadaşlarımızla oyunlar kurar, paylaşmayı o oyunların içinde öğrenirdik.' Arda eline aldığı tahta topacı döndürmeyi denedi; başarısız olunca pes etmedi, dedesinden ipi nasıl saracağını öğrendi."

Soru 1 (15 Puan): Metindeki "en tatlı hazineleriydi" ifadesinde "tatlı" ve "hazine" sözcükleri hangi anlamda kullanılmıştır? Açıklayınız.
Soru 2 (15 Puan): Metinden 2 tane gerçek anlamlı, 2 tane mecaz anlamlı cümle/ifade bularak yazınız.
Soru 3 (15 Puan): Dedesinin çocukluğundaki oyunlar ile bugünkü oyunlar arasında nasıl bir fark vardır? Metne göre yazınız.
Soru 4 (15 Puan): Aşağıdaki sözcüklerin köklerini ve aldıkları eklerin türünü (yapım eki / çekim eki) belirleyiniz:
   a) oyuncaklar   b) bahçesindeki   c) arkadaşlık   d) tozlu   e) kitaplarımız
Soru 5 (10 Puan): "Yüz" ve "Gül" sözcüklerini sesteş (eş sesli) olacak şekilde ikişer farklı cümlede kullanınız.
Soru 6 (15 Puan): Aşağıdaki cümlelerde altı çizili sözcüklerin eş ve zıt anlamlılarını yazınız:
   a) "Eski" kulübenin kapısı gıcırdıyordu. (Zıt anlamı / Eş anlamı)
   b) "Cevap" vermek için parmak kaldırdı. (Eş anlamı)
   c) Zorlu yollardan sonra "geniş" bir ovaya ulaştık. (Zıt anlamı)
Soru 7 (15 Puan): Aşağıdaki terim anlamlı sözcüklerin hangi alana ait olduğunu yazınız:
   a) Nota, sol anahtarı, akor   b) Sahne, perde, dekor   c) Üçgen, doğru parçası, açı

==========================================================================
BÖLÜM C: ÇÖZÜM ANAHTARI
==========================================================================
Cevap 1: "Tatlı" sözcüğü yiyeceğin tadı değil, "hoş, güzel, mutluluk verici" anlamında MECAZ; "hazine" sözcüğü ise değerli altın/mücevher değil, "çok kıymetli anı/eşya" anlamında MECAZ anlamda kullanılmıştır.
Cevap 2: Gerçek anlam örnekleri: "eski ahşap kulübenin kapısını araladı", "rengârenk tahta oyuncaklar duruyordu". Mecaz anlam örnekleri: "en tatlı hazineleriydi", "oyunlar kurar".
Cevap 3: Dedesinin çocukluğunda ekranlı cihazlar yoktu; çocuklar sokakta buluşup tahta topaç ve bilyelerle yüz yüze oyunlar oynuyor ve paylaşmayı doğrudan deneyimleyerek öğreniyordu.
Cevap 4:
   a) oyun (isim kökü) + -cak (yapım eki) + -lar (çekim eki - çoğul)
   b) bahçe (kök) + -si (çekim eki) + -nde (çekim eki) + -ki (yapım eki)
   c) arka (kök) + -daş (yapım eki) + -lık (yapım eki)
   d) toz (kök) + -lu (yapım eki)
   e) kitap (kök) + -lar (çekim eki) + -ımız (çekim eki)
Cevap 5: "Yüz": Yazın denizde yüzdük. / Sınavdan yüz puan aldım. "Gül": Anneme kırmızı gül aldım. / Komik fıkrayı duyunca hepimiz güldük.
Cevap 6:
   a) Eski -> Zıt: Yeni | Eş anlamı: Kadim / Köhne (bağlama göre)
   b) Cevap -> Eş anlamı: Yanıt
   c) Geniş -> Zıt: Dar
Cevap 7:
   a) Müzik   b) Tiyatro   c) Matematik / Geometri`,
  },
  {
    id: 'seed_turkce_2_yazili',
    fileName: 'Türkçe 1. Dönem 2. Yazılı Hazırlık ve Soru Bankası.docx',
    subject: 'Türkçe',
    fileSlug: 'turkce-1-donem-2-yazili-hazirlik-ve-soru-bankasi',
    unitTitle: '1. Dönem 2. Yazılı • Cümlede Anlam, Noktalama ve Paragraf',
    description:
      'Öznel-nesnel yargılar, neden-amaç-koşul cümleleri, noktalama işaretleri, yazım kuralları ve paragrafta ana düşünce soru bankası (cevap anahtarlı).',
    createdAt: '2026-10-04T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — 5. SINIF TÜRKÇE 1. DÖNEM 2. YAZILI HAZIRLIK DOSYASI
Cümlede Anlam • Paragrafta Yapı • Noktalama ve Yazım Kuralları

==========================================================================
1. CÜMLEDE ANLAM İLİŞKİLERİ HIZLI ÖZET
==========================================================================
• Neden-Sonuç: Eylem de nedeni de gerçekleşmiştir. ("Yağmur yağdığı için maç iptal oldu.")
• Amaç-Sonuç: Eylemin hangi hedefle yapıldığını bildirir; "-mek için / -mek üzere" alır. ("Sınavda başarılı olmak için düzenli çalıştı.")
• Koşul-Sonuç (Şart): Bir olayın gerçekleşmesi başka bir duruma bağlıdır ("-se/-sa"). ("Ödevini bitirirsen parka gidebilirsin.")
• Öznel Yargı: Kişiden kişiye değişir, kanıtlanamaz. ("En güzel mevsim sonbahardır.")
• Nesnel Yargı: Herkesçe kabul edilir, kanıtlanabilir. ("Türkiye’nin başkenti Ankara’dır.")

==========================================================================
2. NOKTALAMA İŞARETLERİ ALTIN KURALLARI
==========================================================================
• Virgül (,): Eş görevli sözcükleri ayırır; sıralı cümleleri ayırır; hitaplardan sonra konur.
• İki Nokta (:): Kendisinden sonra örnek verilecek veya açıklama yapılacak cümlenin sonuna konur.
• Kesme İşareti (’): Özel adlara getirilen çekim eklerini ayırır (Ankara’ya, Atatürk’ü). DİKKAT: Özel adlara gelen yapım ekleri (-li, -lik, -ci) ve yapım ekinden sonra gelen çekim ekleri kesmeyle AYRILMAZ! (Doğru: İzmirliler, Türkçenin | Yanlış: İzmir'liler, Türkçe'nin)

==========================================================================
3. YAZILI SINAV SORULARI
==========================================================================
1. Aşağıdaki cümlelerin başına "Öznel (Ö)" veya "Nesnel (N)" yazınız:
   ( ) Kitap 192 sayfadan oluşmaktadır.
   ( ) Yazarın akıcı ve sürükleyici anlatımı okuru hemen içine çekiyor.
   ( ) Güneş sistemindeki en büyük gezegen Jüpiter’dir.
   ( ) Mavi renk insana her zaman huzur verir.

2. Aşağıdaki cümleleri anlam ilişkisine göre eşleştiriniz (Neden-Sonuç / Amaç-Sonuç / Koşul-Sonuç):
   a) Spor yapmak üzere erken kalktı.
   b) Dikkatli dinlemediği için konuyu karıştırdı.
   c) Kitabı zamanında teslim edersen yenisini alabilirsin.

3. Paragrafta Ana Düşünce Sorusu:
"Bir ressam, tek bir fırça darbesiyle şaheser çıkaramaz. Günlerce eskiz çizer, renkleri dener, bazen beğenmeyip yeniden başlar. Başarı da böyledir; sabırsız olanlar ilk hatada vazgeçer, emek verenler ise zamanla ustalaşır."
Bu parçanın konusu ve ana düşüncesi nedir?

4. Aşağıdaki cümlede yapılan 4 yazım/noktalama hatasını bularak doğru biçimini yazınız:
"15 mayıs 2026 da Ankaradan İzmire gelen Teyzem'le Türkçe'nin güzelliğini konuştuk."

5. Çoktan Seçmeli Soru: Aşağıdakilerden hangisinde "de/da" bağlacı YANLIŞ yazılmıştır?
   A) Okulda düzenlenen törene herkes katıldı.
   B) Sen de bizimle kütüphaneye gelmelisin.
   C) Akşam ki toplantıya müdür de katılacakmış.
   D) Çantamda iki defter ve bir silgi var.

6. Aşağıdaki cümlelerde geçen söz sanatlarını belirleyiniz (Benzetme / Kişileştirme):
   a) Kış gelince ulu çınar yapraklarını döküp derin bir uykuya daldı.
   b) Küçük dere, gümüş bir kurdele gibi vadinin içinden kıvrılıyordu.

==========================================================================
4. CEVAP ANAHTARI
==========================================================================
1. (N), (Ö), (N), (Ö)
2. a) Amaç-Sonuç, b) Neden-Sonuç, c) Koşul-Sonuç
3. Konu: Başarıda sabır ve emeğin önemi. Ana Düşünce: Başarı tek seferde elde edilmez; sabır, deneme ve sürekli emek gerektirir.
4. Düzeltilmiş Cümle: "15 Mayıs 2026’da Ankara’dan İzmir’e gelen teyzemle Türkçenin güzelliğini konuştuk."
   (Mayıs büyük yazılır, 2026’da kesme ile ayrılır, Ankara’dan ve İzmir’e kesme ile ayrılır, teyzem küçük harfle ve kesmesiz yazılır, Türkçenin kesmesiz yazılır.)
5. Doğru Cevap: C ("Akşamki" bitişik yazılmalıdır, "-ki" burada sıfat yapan ektir.)
6. a) Kişileştirme (Ağacın uykuya dalması), b) Benzetme (Derenin gümüş kurdeleye benzetilmesi).`,
  },
  {
    id: 'seed_turkce_sozcuk_kok_yazim',
    fileName: 'Sözcük Anlamı, Kök-Ek ve Yazım Kuralları Özeti.docx',
    subject: 'Türkçe',
    fileSlug: 'sozcuk-anlami-kok-ek-ve-yazim-kurallari-ozeti',
    unitTitle: 'Tema 1-2-6 • Dil Bilgisi Cep Rehberi',
    description:
      'TDK yazım kuralları (de/da, ki, mi, büyük harfler, sayılar), sözcükte yapı (isim-fiil kökü, yapım-çekim eki) ve en çok karıştırılan kelimeler tablosu.',
    createdAt: '2026-10-05T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — TÜRKÇE DİL BİLGİSİ VE TDK YAZIM REHBERİ

1. EN ÇOK KARIŞTIRILAN YAZIM KURALLARI (TDK GÜNCEL)
• Bağlaç olan "de/da" HER ZAMAN ayrı yazılır ve asla "-te/-ta" şekline dönüşmez. (Doğru: Ahmet de geldi. Yanlış: Ahmet te geldi.)
• Ek olan "-de/-da/-te/-ta" bitişik yazılır ve bulunma bildirir. (Doğru: Kitap masada.)
• Soru eki "mi / mı / mu / mü" her zaman ayrı yazılır, kendisinden sonraki ekler bitişir. (Doğru: Okuyor musun? Yanlış: Okuyormusun?)
• Bağlaç olan "ki" ayrı yazılır (Duydum ki unutmuşsun), sıfat/ilgi eki olan "-ki" bitişik yazılır (Masadaki kalem, benimki).
  Kalıplaşmış İstisnalar (SİMBOHÇaM / SOMBaHÇeM): Sanki, Oysaki, Mademki, Belki, Halbuki, Çünkü, Meğerki, İllaki -> BİTİŞİK YAZILIR!

2. TDK'YA GÖRE DOĞRU YAZILAN SÖZCÜKLER LİSTESİ
• Yanlış: herkez  -> Doğru: herkes
• Yanlış: yalnızlık / yanlız -> Doğru: yalnız (yalın'dan gelir)
• Yanlış: yanlış / yalnış -> Doğru: yanlış (yanıl'dan gelir)
• Yanlış: bir çok / birşey -> Doğru: birçok / bir şey ("şey" her zaman ayrı!)
• Yanlış: kirbit / eşortman -> Doğru: kibrit / eşofman
• Yanlış: traş / şöför -> Doğru: tıraş / şoför
• Yanlış: makina / meyva -> Doğru: makine / meyve
• Yanlış: süpriz / orjinal -> Doğru: sürpriz / orijinal

3. KÖK VE EK AYIRMA PRATİKLERİ
• İsim Kökü: Sonuna "-mak/-mek" getirilemeyen köklerdir (su, taş, göz, yol, sevgi değil sev!).
• Fiil Kökü: Sonuna "-mak/-mek" getirilebilen köklerdir (gel-mek, oku-mak, yaz-mak).
• Örnek Çözümlemeler:
  - gözlükçü -> göz (isim kökü) + -lük (yapım eki) + -çü (yapım eki) = Türemiş Sözcük
  - silgiler -> sil (fiil kökü) + -gi (yapım eki) + -ler (çoğul çekim eki) = Türemiş Sözcük
  - evimizden -> ev (isim kökü) + -imiz (iyelik çekim eki) + -den (ayrılma çekim eki) = Basit Sözcük`,
  },
  {
    id: 'seed_turkce_atasozleri_paragraf',
    fileName: 'Atasözleri, Deyimler ve Paragraf Yorumlama Rehberi.docx',
    subject: 'Türkçe',
    fileSlug: 'atasozleri-deyimler-ve-paragraf-yorumlama-rehberi',
    unitTitle: 'Tema 3-4-5 • Söz Varlığı ve Anlam Becerileri',
    description:
      'TDK ile uyumlu en sık sorulan 25 atasözü ve deyim açıklaması, atasözü-deyim farkı ve paragraf sorusu çözme teknikleri.',
    createdAt: '2026-10-06T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — ATASÖZLERİ, DEYİMLER VE PARAGRAF REHBERİ

1. ATASÖZÜ VE DEYİM ARASINDAKİ TEMEL FARKLAR
• Atasözü: Uzun gözlem ve deneyim sonucu söylenmiş, yol gösteren, öğüt veren cümlelerdir. ("Damlaya damlaya göl olur.")
• Deyim: Genellikle bir durumu çekici bir biçimde anlatan kalıplaşmış söz öbekleridir; öğüt vermezler ve çoğunlukla mastar (-mak/-mek) alırlar. ("Etekleri zil çalmak", "Kulak kesilmek".)

2. SINAVLARDA EN ÇOK ÇIKAN DEYİM VE ATASÖZLERİ (TDK)
1) Etekleri zil çalmak: Çok sevinmek, coşmak.
2) Gözden düşmek: Değerini ve güvenilirliğini yitirmek.
3) Burnu büyümek: Kibirlenmek, böbürlenmek.
4) Küplere binmek: Çok öfkelenmek, sinirlenmek.
5) İğne atsan yere düşmez: Çok kalabalık olmak.
6) Kulak kesilmek: Bütün dikkatiyle dinlemek.
7) Sütten ağzı yanan yoğurdu üfleyerek yer: Bir işten zarar gören kimse, ona benzer durumlarda aşırı ihtiyatlı davranır.
8) Bir elin nesi var, iki elin sesi var: Başarıya ulaşmak için dayanışma ve iş birliği şarttır.
9) Sakla samanı, gelir zamanı: Önemsiz görünen şeyler bile günü geldiğinde işe yarayabilir; tutumlu olunmalıdır.
10) Bakarsan bağ, bakmazsan dağ olur: Emek verilen her iş gelişip verimli olur; ihmal edilen yer bozulur.

3. PARAGRAF SORULARINDA 4 ADIMLI ÇÖZÜM TAKTİĞİ
Adım 1: Önce soru kökünü oku ("değinilmemiştir", "çıkarılamaz", "asıl anlatılmak istenen").
Adım 2: Olumsuz köklerde anahtar kelimeleri altını çizerek şıklardan metne eleme yap.
Adım 3: Ana düşünce sorularında parçanın ilk ve özellikle son cümlelerindeki "çünkü, kısacası, bu nedenle, sonuç olarak" bağlaçlarına dikkat et.
Adım 4: Metnin dışına çıkma; kendi bildiğin doğruyu değil, yazarın metinde yazdığını işaretle!`,
  },

  // =========================================================================
  // MATEMATİK (5 Belge)
  // =========================================================================
  {
    id: 'seed_mat_1_yazili',
    fileName: 'Matematik 1. Dönem 1. Yazılı Örnek Sınav ve Çözümler.docx',
    subject: 'Matematik',
    fileSlug: 'matematik-1-donem-1-yazili-ornek-sinav-ve-cozumler',
    unitTitle: '1. Dönem 1. Yazılı • Geometri ve Milyonlu Sayılar',
    description:
      '5. Sınıf Matematik 1. Dönem 1. Yazılı açık uçlu ve çoktan seçmeli 10 soruluk tam sınav provası (doğru, ışın, açı, çokgenler, milyonlu sayılar ve çözüm adımları).',
    createdAt: '2026-10-07T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — 5. SINIF MATEMATİK 1. DÖNEM 1. YAZILI PROVA SINAVI
Türkiye Yüzyılı Maarif Modeli • Toplam 100 Puan • Süre: 40 Dakika

==========================================================================
SORULAR
==========================================================================
Soru 1 (10 Puan): İki ucu sınırlı olan, başlangıcı ve bitişi belirli geometrik şeklin adı nedir? Sembolle örnek vererek gösteriniz.

Soru 2 (10 Puan): Ölçüleri 38°, 90°, 125°, 180° olan dört açının çeşitlerini (dar, dik, geniş, doğru açı) sırasıyla yazınız.

Soru 3 (10 Puan): Bir paralelkenar ile bir eşkenar dörtgenin ortak olan 2 özelliğini ve farklı olan 1 özelliğini yazınız.

Soru 4 (10 Puan): Okunuşu "Üç yüz dört milyon yetmiş beş bin dokuz" olan doğal sayıyı rakamla yazınız ve milyonlar bölüğündeki rakamların toplamını bulunuz.

Soru 5 (10 Puan): 680 425 913 doğal sayısının:
   a) Binler bölüğündeki sayıyı yazınız.
   b) Yüz milyonlar basamağındaki rakamın basamak değerini yazınız.

Soru 6 (10 Puan): 0, 2, 4, 5, 7, 8, 9 rakamlarını birer kez kullanarak yazılabilecek 7 basamaklı en küçük çift doğal sayı kaçtır?

Soru 7 (10 Puan): Bir kenar uzunluğu 14 cm olan kare ile kısa kenarı 8 cm olan dikdörtgenin çevre uzunlukları eşittir. Bu dikdörtgenin uzun kenarı kaç cm’dir?

Soru 8 (10 Puan): Bir saatte akrep ile yelkovan saat tam 03:00’ü gösterirken aralarındaki küçük açı kaç derecedir ve hangi açı çeşididir?

Soru 9 (10 Puan): Düzlemde birbirini hiç kesmeyen iki doğrunun konumu nasıldır? Günlük hayattan 2 örnek veriniz.

Soru 10 (10 Puan): Rakamları farklı altı basamaklı en büyük doğal sayı ile beş basamaklı en küçük doğal sayının toplamı kaçtır?

==========================================================================
ADIM ADIM ÇÖZÜM ANAHTARI
==========================================================================
Çözüm 1: Doğru parçasıdır. Örneğin uç noktaları A ve B ise [AB] veya |AB| şeklinde gösterilir.
Çözüm 2: 38° = Dar açı (<90°), 90° = Dik açı, 125° = Geniş açı (90°<x<180°), 180° = Doğru açı.
Çözüm 3:
  • Ortak özellikler: İkisi de 4 kenarlıdır; karşılıklı kenarları paralel ve eşit uzunluktadır; karşılıklı açıları eşittir.
  • Farklı özellik: Eşkenar dörtgende tüm 4 kenar birbirine eşittir; paralelkenarda yalnızca karşılıklı kenarların eşit olması yeterlidir.
Çözüm 4: 304 075 009. Milyonlar bölüğü = 304. Rakamları toplamı = 3 + 0 + 4 = 7.
Çözüm 5: a) Binler bölüğü = 425   b) 6 × 100 000 000 = 600 000 000.
Çözüm 6: En başa 0 gelemeyeceği için 2 ile başlarız, sona en büyük çiftlerden uygun olanı koyarak küçüğü ortada tutarız -> 2 045 798. (Kontrol: Tüm rakamlar {0,2,4,5,7,8,9} kullanıldı, çift ve en küçük.)
Çözüm 7: Karenin çevresi = 4 × 14 = 56 cm. Dikdörtgenin çevresi de 56 cm ise 1 kısa + 1 uzun kenar = 56 ÷ 2 = 28 cm. Uzun kenar = 28 - 8 = 20 cm.
Çözüm 8: Saat 03:00’te akrep 3’te, yelkovan 12’dedir. 12 saat dilimi 360° olduğundan her saat aralığı 30°’dir. 3 × 30° = 90° -> Dik açı.
Çözüm 9: Paralel doğrulardır. Örnek: Tren rayları, defterdeki yatay çizgiler, kapının karşılıklı dikey kenarları.
Çözüm 10: Rakamları farklı altı basamaklı en büyük sayı = 987 654. Beş basamaklı en küçük doğal sayı = 10 000. Toplam = 987 654 + 10 000 = 997 654.`,
  },
  {
    id: 'seed_mat_2_yazili',
    fileName: 'Matematik 1. Dönem 2. Yazılı Hazırlık ve Çözüm Anahtarı.docx',
    subject: 'Matematik',
    fileSlug: 'matematik-1-donem-2-yazili-hazirlik-ve-cozum-anahtari',
    unitTitle: '1. Dönem 2. Yazılı • Dört İşlem, Çevre-Alan ve Kesirler',
    description:
      'Çok adımlı doğal sayı problemleri, dikdörtgende alan-çevre ilişkisi, bir doğal sayının karesi/küpü ve kesir sıralama çözümlü soruları.',
    createdAt: '2026-10-08T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — 5. SINIF MATEMATİK 1. DÖNEM 2. YAZILI HAZIRLIK DOSYASI

1. KARE, KÜP VE İŞLEM ÖNCELİĞİ HATIRLATMASI
• a² (a’nın karesi) = a × a   |   Örnek: 6² = 6 × 6 = 36
• a³ (a’nın küpü) = a × a × a  |   Örnek: 4³ = 4 × 4 × 4 = 64
• İşlem Önceliği Sırası: (1) Üslü ifadeler -> (2) Parantez içi -> (3) Çarpma/Bölme -> (4) Toplama/Çıkarma.

2. ÖRNEK SINAV SORULARI (HER BİRİ ÇÖZÜMLÜ)
Soru 1: 4³ - (18 + 2 × 5) ÷ 7 işleminin sonucu kaçtır?
Çözüm: Önce üslü ifade: 4³ = 64. Parantez içinde çarpma önce: 2 × 5 = 10; 18 + 10 = 28. Sonra bölme: 28 ÷ 7 = 4. En son çıkarma: 64 - 4 = 60.

Soru 2: Kısa kenarı 12 m, uzun kenarı 18 m olan dikdörtgen şeklindeki bir okul bahçesinin etrafına 3 sıra tel çekilecektir. Kaç metre tel gerekir? Bahçenin alanı kaç metrekaredir?
Çözüm: Çevre = 2 × (12 + 18) = 2 × 30 = 60 m. 3 sıra tel = 3 × 60 = 180 m.
Alan = 12 × 18 = 216 m².

Soru 3: Bir kırtasiyeci tanesi 145 TL olan okul çantalarından 24 adet alıp tamamını 4.200 TL’ye satmıştır. Bu satıştan toplam kaç TL kâr etmiştir?
Çözüm: Alış tutarı = 145 × 24 = 3.480 TL. Kâr = 4.200 - 3.480 = 720 TL.

Soru 4: Bir bölme işleminde bölen 18, bölüm 25 ve kalan en büyük değerini almıştır. Bölünen sayı kaçtır?
Çözüm: Kalan her zaman bölenden küçüktür -> En büyük kalan = 18 - 1 = 17.
Bölünen = (Bölen × Bölüm) + Kalan = (18 × 25) + 17 = 450 + 17 = 467.

Soru 5: Alanı 48 cm² olan bir dikdörtgenin kenar uzunlukları doğal sayıdır. Bu dikdörtgenin çevresi en az kaç cm olabilir?
Çözüm: Çarpımları 48 olan çiftler: (1,48)->Ç=98, (2,24)->Ç=52, (3,16)->Ç=38, (4,12)->Ç=32, (6,8)->Ç=28.
Kenarlar birbirine en yakın seçildiğinde çevre en az 28 cm olur.

Soru 6: 240 sayfalık bir kitabın ilk gün 3/8’ini, ikinci gün ise 1/5’ini okuyan Elif’in geriye kaç sayfası kalmıştır?
Çözüm: İlk gün = (240 ÷ 8) × 3 = 30 × 3 = 90 sayfa. İkinci gün = 240 ÷ 5 = 48 sayfa. Toplam okunan = 90 + 48 = 138 sayfa. Kalan = 240 - 138 = 102 sayfa.`,
  },
  {
    id: 'seed_mat_geometri_aci',
    fileName: 'Temel Geometrik Şekiller ve Açı Ölçme Föyü.docx',
    subject: 'Matematik',
    fileSlug: 'temel-geometrik-sekiller-ve-aci-olcme-foyu',
    unitTitle: '1. Tema: Geometrik Şekiller ve Açı Ölçme',
    description:
      'Nokta, doğru, ışın, doğru parçası gösterimleri, açıölçer (iletki) ile açı ölçme, üçgen ve dörtgen sınıflandırma çalışma föyü.',
    createdAt: '2026-10-09T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — TEMEL GEOMETRİK ŞEKİLLER VE AÇI ÖLÇME FÖYÜ

1. TEMEL KAVRAMLAR TABLOSU
• Doğru: İki yönden de sonsuza kadar uzar. Gösterim: AB doğrusu veya d doğrusu.
• Işın: Bir noktadan başlar, diğer yönde sonsuza kadar uzar. Gösterim: [AB (A kapalı başlangıç, B sonsuza gider).
• Doğru Parçası: İki ucu da sınırlıdır, uzunluğu cetvelle ölçülebilir. Gösterim: [AB], uzunluğu |AB|.

2. AÇI ÇEŞİTLERİ
• Dar Açı: Ölçüsü 0° ile 90° arasında (1° – 89°).
• Dik Açı: Ölçüsü tam 90° olan açı.
• Geniş Açı: Ölçüsü 90° ile 180° arasında (91° – 179°).
• Doğru Açı: Ölçüsü tam 180° (iki dik açının birleşimi).

3. ÜÇGENLER VE DÖRTGENLER
• Üçgenin iç açıları toplamı DAİMA 180°’dir.
  Örnek: İki açısı 55° ve 65° olan üçgenin üçüncü açısı = 180 - (55 + 65) = 60° (Dar açılı üçgen).
• Dörtgenin (kare, dikdörtgen, paralelkenar, eşkenar dörtgen, yamuk) iç açıları toplamı DAİMA 360°’dir.
• Eşkenar Üçgen: 3 kenarı eşit, her açısı tam 60°’dir.
• İkizkenar Üçgen: En az 2 kenarı ve bunların karşısındaki 2 açısı eşittir.
• Çeşitkenar Üçgen: Üç kenar uzunluğu da birbirinden farklıdır.`,
  },
  {
    id: 'seed_mat_dogal_sayilar_cevre',
    fileName: 'Doğal Sayılar, Bölükler ve Çevre-Alan Çalışma Kâğıdı.docx',
    subject: 'Matematik',
    fileSlug: 'dogal-sayilar-bolukler-ve-cevre-alan-calisma-kagidi',
    unitTitle: '2. ve 3. Tema: Sayılar, Nicelikler ve Alan Hesaplama',
    description:
      '7-9 basamaklı sayılarda bölük analizi, basamak değeri bulma, tahmin-yuvarlama ve bileşik şekillerde çevre/alan hesaplama çalışma kâğıdı.',
    createdAt: '2026-10-10T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — DOĞAL SAYILAR VE ÇEVRE-ALAN ÇALIŞMA KÂĞIDI

BÖLÜM 1: BÖLÜKLER VE BASAMAK DEĞERİ
Örnek Sayı: 472 805 619
• Milyonlar Bölüğü: 472 (Yüz milyonlar: 4, On milyonlar: 7, Milyonlar: 2)
• Binler Bölüğü: 805 (Yüz binler: 8, On binler: 0, Binler: 5)
• Birler Bölüğü: 619 (Yüzler: 6, Onlar: 1, Birler: 9)
• Sayı Değeri Toplamı = 4+7+2+8+0+5+6+1+9 = 42.

BÖLÜM 2: ÖRÜNTÜLER VE TAHMİN
Alıştırma: 5, 11, 17, 23, ___, 35, ___ sayı örüntüsünün kuralı nedir?
Çözüm: Her adımda +6 artmaktadır. Boşluklar 29 ve 41 olur. 10. terim = 5 + 9 × 6 = 59.

BÖLÜM 3: ÇEVRE VE ALAN FARKINI KAVRAYALIM
• Çevre: Şeklin yalnızca dış sınır uzunluğudur (birim: cm, m).
• Alan: Şeklin kapladığı yüzey büyüklüğüdür (birim: cm², m²).
• Çevresi 32 cm olan karenin bir kenarı = 32 ÷ 4 = 8 cm. Alanı = 8 × 8 = 64 cm².`,
  },
  {
    id: 'seed_mat_kesirler_ondalik_yuzde',
    fileName: 'Kesirler, Ondalık Gösterim ve Yüzdeler Etkinlik Seti.docx',
    subject: 'Matematik',
    fileSlug: 'kesirler-ondalik-gosterim-ve-yuzdeler-etkinlik-seti',
    unitTitle: '4. Tema: Kesir, Ondalık Gösterim ve Yüzde İlişkisi',
    description:
      'Denk kesirler, tam sayılı-bileşik kesir dönüşümleri, paydası 10/100/1000 yapılan ondalık gösterimler ve % yüzde hesaplama problemleri.',
    createdAt: '2026-10-11T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — KESİRLER, ONDALIK GÖSTERİM VE YÜZDELER ETKİNLİK SETİ

1. ALTIN DÖNÜŞÜM TABLOSU (EZBERLEME, MANTIĞINI KAVRA!)
• 1/2  = 50/100 = 0,5  = %50  (Yarım)
• 1/4  = 25/100 = 0,25 = %25  (Çeyrek)
• 3/4  = 75/100 = 0,75 = %75  (Üç çeyrek)
• 1/5  = 20/100 = 0,2  = %20
• 2/5  = 40/100 = 0,4  = %40
• 1/10 = 10/100 = 0,1  = %10
• 3/20 = 15/100 = 0,15 = %15
• 7/25 = 28/100 = 0,28 = %28

2. ÖRNEK PROBLEMLER VE ÇÖZÜMLERİ
Soru A: Etiket fiyatı 600 TL olan bir monta %20 indirim yapılmıştır. İndirimli satış fiyatı kaç TL’dir?
Çözüm: İndirim = 600 × (20/100) = 120 TL. Yeni fiyat = 600 - 120 = 480 TL.

Soru B: 3 tam 2/5 kesrini bileşik kesre ve ondalık gösterime çeviriniz.
Çözüm: Bileşik kesir = (3 × 5 + 2) / 5 = 17/5. Paydayı 10 yapmak için 2 ile genişlet: 34/10 = 3,4.

Soru C: 0,45 - 0,8 - 0,409 ondalık gösterimlerini küçükten büyüğe sıralayınız.
Çözüm: Basamak sayısını eşitle: 0,450 | 0,800 | 0,409 -> 0,409 < 0,45 < 0,8.`,
  },

  // =========================================================================
  // FEN BİLİMLERİ (4 Belge)
  // =========================================================================
  {
    id: 'seed_fen_1_yazili',
    fileName: 'Fen Bilimleri 1. Dönem 1. Yazılı Hazırlık Föyü.docx',
    subject: 'Fen Bilimleri',
    fileSlug: 'fen-bilimleri-1-donem-1-yazili-hazirlik-foyu',
    unitTitle: '1. Dönem 1. Yazılı • Güneş, Dünya, Ay ve Kuvvet',
    description:
      'Güneş-Dünya-Ay büyüklük ve hareket ilişkileri, Ay’ın evreleri, dinamometre hesaplamaları ve sürtünme kuvveti yazılı hazırlık soruları.',
    createdAt: '2026-10-12T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — 5. SINIF FEN BİLİMLERİ 1. DÖNEM 1. YAZILI HAZIRLIK FÖYÜ

BÖLÜM 1: GÖKYÜZÜNDEKİ KOMŞULARIMIZ (ÜNİTE 1)
• Büyüklük Sıralaması: Güneş > Dünya > Ay
  (Güneş’in çapı Dünya’nın yaklaşık 109 katıdır. Güneş’in küçücük görünme sebebi Dünya’ya çok uzak olmasıdır.)
• Güneş’in Katmanları: İçten dışa Çekirdek, Işık Küre, Renk Küre, Taç Küre.
• Güneş’in Dönme Hareketi: Kendi ekseni etrafında saat yönünün TERSİNE (batıdan doğuya) döner (~25 gün). Güneş lekelerinin kayması bunu kanıtlar.
• Ay’ın Atmosferi yok denecek kadar incedir -> Hava olayları görülmez, kraterler oluşur, gök taşları parçalanmadan çarpar, ayak izleri bozulmaz!
• Ay’ın Ana Evreleri (~7 günde bir değişir, toplam döngü 29,5 gün):
  1) Yeni Ay (Karanlık)  2) İlk Dördün (D harfi)  3) Dolunay (Tam daire)  4) Son Dördün (Ters D harfi)
• Ay’ın kendi ekseni etrafında dönme süresi ile Dünya etrafında dolanma süresi (~27,3 gün) eşit olduğu için Dünya’dan hep AYNI YÜZÜNÜ görürüz.

BÖLÜM 2: ÖRNEK SINAV SORULARI VE CEVAPLARI
Soru 1: Ay’da neden yağmur ve rüzgâr gibi hava olayları gerçekleşmez?
Cevap: Ay’da yok denecek kadar ince bir atmosfer (hava tabakası) olduğu için hava olayları oluşmaz.

Soru 2: 20 bölmeli bir dinamometrede her bölme 5 N göstermektedir. Bu dinamometre en fazla kaç Newton ağırlık ölçebilir? 35 N’luk cisim asıldığında yay kaç bölme uzar?
Cevap: Maksimum ölçüm = 20 × 5 = 100 N. 35 N için uzama = 35 ÷ 5 = 7 bölme.

Soru 3: Sürtünme kuvvetinin günlük hayatta ARTIRILMAK istendiği 2 durum ve AZALTILMAK istendiği 2 durum yazınız.
Cevap: Artırma: Kışın lastiklere zincir takmak, kaleci eldiveninin pütürlü olması. Azaltma: Kapı menteşelerini yağlamak, valizlere tekerlek takmak, gemilerin ön kısmının V şeklinde yapılması.`,
  },
  {
    id: 'seed_fen_2_yazili',
    fileName: 'Fen Bilimleri 1. Dönem 2. Yazılı Soru Bankası.docx',
    subject: 'Fen Bilimleri',
    fileSlug: 'fen-bilimleri-1-donem-2-yazili-soru-bankasi',
    unitTitle: '1. Dönem 2. Yazılı • Kuvvet, Hücre ve Canlılar',
    description:
      'Bitki ve hayvan hücresi farkları, hücre-doku-organ-sistem-organizma hiyerarşisi, mikroskobik canlılar, kütle-ağırlık ve sürtünme soru bankası.',
    createdAt: '2026-10-13T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — 5. SINIF FEN BİLİMLERİ 1. DÖNEM 2. YAZILI SORU BANKASI

1. BİTKİ VE HAYVAN HÜCRESİ KARŞILAŞTIRMA TABLOSU
• Şekil: Bitki hücresi KÖŞELİ, Hayvan hücresi YUVARLAKTIR.
• Hücre Duvarı (Çeperi): Bitkide VAR, Hayvanda YOK.
• Kloroplast (Fotosentez): Bitkide VAR, Hayvanda YOK.
• Koful: Bitkide BÜYÜK ve AZ SAYIDA; Hayvanda KÜÇÜK ve ÇOK SAYIDA.
• Sentrozom (Sentriyol): Hayvanda VAR, gelişmiş bitkide YOK.
• Ortak Kısımlar: Hücre Zarı, Sitoplazma, Çekirdek, Mitokondri, Ribozom.

2. ORGANİZASYON BASAMAKLARI (KÜÇÜKTEN BÜYÜĞE)
Hücre -> Doku -> Organ -> Sistem -> Organizma (Canlı)

3. SINAV SORULARI VE ÇÖZÜMLERİ
Soru 1: Kütle ile Ağırlık arasındaki 3 temel farkı yazınız.
Cevap:
  1) Kütle değişmeyen madde miktarıdır, ağırlık cisme etki eden yer çekimi kuvvetidir.
  2) Kütle eşit kollu terazi ile ölçülür (kg/g); ağırlık dinamometre ile ölçülür (Newton, N).
  3) Kütle Dünya’da ve Ay’da aynıdır; ağırlık Ay’da Dünya’dakinin yaklaşık 1/6’sına düşer.

Soru 2: Işık mikroskobu ile incelenen bir hücrede hücre duvarı ve kloroplast görülmüştür. Bu hücre hangi canlıya ait olabilir?
Cevap: Bitki hücresidir (örneğin soğan zarı veya elodea yaprak hücresi).

Soru 3: İki aynı oyuncak araba eşit yükseklikteki eğik düzlemden aynı anda bırakılıyor. Biri cam yüzeyde 120 cm, diğeri zımpara kâğıdında 35 cm ilerliyor. Bu deneyde bağımsız değişken, bağımlı değişken ve kontrol edilen değişken nedir?
Cevap: Bağımsız Değişken: Yüzeyin cinsi (pürüzlülüğü). Bağımlı Değişken: Arabanın aldığı yol. Kontrol Edilen Değişken: Eğik düzlemin yüksekliği ve kullanılan oyuncak araba.`,
  },
  {
    id: 'seed_fen_gunes_dunya_ay',
    fileName: 'Güneş, Dünya, Ay ve Evren Modelleri Konu Özeti.docx',
    subject: 'Fen Bilimleri',
    fileSlug: 'gunes-dunya-ay-ve-evren-modelleri-konu-ozeti',
    unitTitle: '1. Ünite: Gökyüzündeki Komşularımız ve Biz',
    description:
      'Güneş, Dünya ve Ay’ın yapısal özellikleri, 3 boyutlu modelleme ipuçları ve Ay’ın evreleri zaman çizelgesi.',
    createdAt: '2026-10-14T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — GÜNEŞ, DÜNYA VE AY DETAYLI KONU ÖZETİ

1. GÜNEŞ’İN ÖZELLİKLERİ
• Orta büyüklükte bir yıldızdır ve Dünya’mıza en yakın yıldızdır.
• Katmanlı ve sıcak gazlardan (başlıca hidrojen ve helyum) oluşur.
• Yüzey sıcaklığı yaklaşık 6000 °C, merkez sıcaklığı yaklaşık 15 milyon °C’dir.
• Kendi etrafında batıdan doğuya doğru (saat yönünün tersi) döner.

2. AY’IN ÖZELLİKLERİ VE EVRELERİ
• Dünya’nın tek doğal uydusudur ve kendi ışık kaynağı değildir; Güneş’ten aldığı ışığı yansıtır.
• Yüzeyinde krater adı verilen çukurlar, kayalık dağlar ve toz tabakası bulunur.
• Evrelerin Sıralanışı (Toplam ~29,5 gün):
  Yeni Ay -> Hilal -> İlk Dördün -> Şişkin Ay -> Dolunay -> Şişkin Ay -> Son Dördün -> Hilal.
• İlk Dördün ile Dolunay arasında yaklaşık 1 hafta (7 gün), Yeni Ay ile Dolunay arasında yaklaşık 2 hafta (14 gün) geçer.

3. MODELLEME ETKİNLİĞİ ÖNERİSİ
Basketbol topu = Güneş, Mercimek/Karabiber tanesi = Dünya, Toplu iğne başı = Ay.`,
  },
  {
    id: 'seed_fen_kuvvet_deney',
    fileName: 'Kuvvetin Ölçülmesi, Dinamometre ve Sürtünme Deney Föyü.docx',
    subject: 'Fen Bilimleri',
    fileSlug: 'kuvvetin-olculmesi-dinamometre-ve-surtunme-deney-foyu',
    unitTitle: '2. Ünite: Kuvveti Tanıyalım',
    description:
      'Esnek cisimler, dinamometre kalibrasyonu, Hooke Yasası mantığı ve su/hava direncini azaltan tasarım örnekleri.',
    createdAt: '2026-10-15T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — KUVVETİN ÖLÇÜLMESİ VE SÜRTÜNME DENEY FÖYÜ

1. DİNAMOMETRE NASIL ÇALIŞIR?
• İçinde esnek bir sarmal yay bulunur. Asılan cismin ağırlığı arttıkça yay orantılı olarak uzar.
• Birimi Newton (N)’dır. (İngiliz bilim insanı Isaac Newton anısına)
• Dikkat: Her yayın bir esneklik sınırı vardır! Kapasitesinin üzerinde yük asılırsa yay kalıcı olarak bozulur ve bir daha doğru ölçüm yapmaz.
• İnce yaylar daha hassastır (küçük kuvvetleri ölçer), kalın yaylar daha büyük kuvvetleri ölçer.

2. HAVA VE SU DİRENCİ
• Havada hareket eden cisimlere etki eden sürtünme kuvvetine HAVA DİRENCİ denir. Paraşütlerin geniş yüzeyli yapılması hava direncini artırarak güvenli iniş sağlar.
• Suda hareket eden cisimlere etki eden sürtünme kuvvetine SU DİRENCİ denir. Balıkların ve hızlı teknelerin ön kısmının sivri tasarlanması su direncini azaltır.`,
  },

  // =========================================================================
  // SOSYAL BİLGİLER (4 Belge)
  // =========================================================================
  {
    id: 'seed_sos_1_yazili',
    fileName: 'Sosyal Bilgiler 1. Dönem 1. Yazılı Hazırlık ve Çözümleri.docx',
    subject: 'Sosyal Bilgiler',
    fileSlug: 'sosyal-bilgiler-1-donem-1-yazili-hazirlik-ve-cozumleri',
    unitTitle: '1. Dönem 1. Yazılı • Birlikte Yaşamak & Evimiz Dünya',
    description:
      'Gruplar-roller, hak ve sorumluluklar, kültürel öğeler, göreceli konum ve yaşadığımız ilin doğal/beşeri özellikleri çözümlü sınavı.',
    createdAt: '2026-10-16T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — 5. SINIF SOSYAL BİLGİLER 1. DÖNEM 1. YAZILI HAZIRLIK DOSYASI

BÖLÜM 1: ÖZET KAVRAMLAR
• Grup: Ortak bir amaç için bir araya gelen en az iki kişilik topluluk (Sınıf, basketbol takımı, izci kulübü).
• Rol: Üyesi olduğumuz grupta bize düşen görev ve davranışlar (Evde çocuk/kardeş, okulda öğrenci/sınıf başkanı).
• Hak: Hukukun ve kuralların bize tanıdığı yetkiler (Eğitim hakkı, oyun hakkı, sağlık hakkı).
• Sorumluluk: Kendi davranışlarımızın sonuçlarını üstlenmek (Odamızı toplamak, ödev yapmak, çevreye çöp atmamak).
• Göreceli Konum: Bir yerin kıtalara, denizlere, boğazlara, komşu ülkelere ve yer şekillerine göre konumu.

BÖLÜM 2: YAZILI SORULARI VE CEVAPLARI
Soru 1: Aynı gün içinde üstlendiğiniz 3 farklı role ve her birine ait 1 sorumluluğa örnek veriniz.
Cevap: 1) Evde "Çocuk/Evlat" rolü -> Odamı düzenli tutmak. 2) Okulda "Öğrenci" rolü -> Dersi dikkatle dinlemek ve ödev yapmak. 3) Okul futbol takımında "Kaptan" rolü -> Takım arkadaşlarıma adil ve teşvik edici davranmak.

Soru 2: Türkiye’nin göreceli konumunun sağladığı 3 önemli avantajı yazınız.
Cevap: Asya ile Avrupa kıtaları arasında köprü olması; İstanbul ve Çanakkale boğazlarına sahip olması; üç tarafının denizlerle çevrili olması sayesinde deniz ticareti ve turizm imkânları sunması.

Soru 3: Birleşmiş Milletler Çocuk Hakları Sözleşmesi’ne göre 18 yaşın altındaki herkes çocuktur. Çocuk haklarından 4 tanesini yazınız.
Cevap: Yaşama hakkı, eğitim hakkı, oyun ve dinlenme hakkı, düşüncesini özgürce ifade etme hakkı, sağlık hizmetlerinden yararlanma hakkı.

Soru 4: Kültürel çeşitlilik neden bir zenginliktir? Kendi çevrenizden örnek vererek açıklayınız.
Cevap: Farklı yörelerin yemekleri, halk oyunları ve gelenekleri birbirimizi tanımamızı sağlar ve toplumsal dayanışmayı güçlendirir (örneğin bir arkadaşımızın yöresine ait halk oyununu öğrenmek).`,
  },
  {
    id: 'seed_sos_2_yazili',
    fileName: 'Sosyal Bilgiler 1. Dönem 2. Yazılı Örnek Senaryolar.docx',
    subject: 'Sosyal Bilgiler',
    fileSlug: 'sosyal-bilgiler-1-donem-2-yazili-ornek-senaryolar',
    unitTitle: '1. Dönem 2. Yazılı • Doğal Afetler ve Ortak Mirasımız',
    description:
      'Deprem/sel/erozyon hazırlık planları, Mezopotamya (Sümer, Babil, Asur) ve Anadolu (Hitit, Frig, Lidya, İyon, Urartu) uygarlıkları sınav provası.',
    createdAt: '2026-10-17T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — 5. SINIF SOSYAL BİLGİLER 1. DÖNEM 2. YAZILI PROVA SINAVI

1. DOĞAL AFETLER VE KORUNMA YOLLARI
• Deprem Öncesi: Dolapları duvara sabitlemek, afet ve acil durum çantası hazırlamak, toplanma alanını öğrenmek.
• Deprem Anı: ÇÖK – KAPAN – TUTUN hareketini uygulamak; asansör ve merdiven kullanmamak.
• Erozyon (Toprak Aşınması): Bitki örtüsünü korumak, ağaçlandırma yapmak ve tarlaları eğime dik sürmek erozyonu önler.
• Heyelan (Toprak Kayması): Eğimli yamaçlarda toprağın yağışla kaymasıdır; en çok Karadeniz Bölgesi’nde görülür.

2. ÖRNEK SINAV SORULARI VE CEVAPLARI
Soru 1: Tarihte ilk kez çivi yazısını bularak Tarih Çağlarını başlatan uygarlık hangisidir? Kurulduğu bölge neresidir?
Cevap: Sümerler. Mezopotamya’da (Fırat ve Dicle nehirleri arasında) kurulmuştur.

Soru 2: Parayı bularak takas usulünü sona erdiren ve Kral Yolu’nu yapan Anadolu uygarlığı hangisidir?
Cevap: Lidyalılar (Başkentleri Sardes/Manisa).

Soru 3: İyonların bilim ve özgür düşüncede bu kadar ileri gitmesinin iki sebebini yazınız.
Cevap: Deniz ticareti ile farklı kültürlerle etkileşim kurmaları ve şehir devletleri halinde özgür düşünce ortamına sahip olmaları (Thales, Pisagor, Hipokrat gibi bilginler yetişmiştir).

Soru 4: Somut kültürel miras ile somut olmayan kültürel mirasa ikişer örnek veriniz.
Cevap: Somut: Göbeklitepe, Efes Antik Kenti, Topkapı Sarayı. Somut Olmayan: Karagöz-Hacivat, Ebru sanatı, Türk kahvesi geleneği, Âşıklık geleneği.`,
  },
  {
    id: 'seed_sos_birlikte_yasamak',
    fileName: 'Birlikte Yaşamak, Haklar ve Sorumluluklar Özeti.docx',
    subject: 'Sosyal Bilgiler',
    fileSlug: 'birlikte-yasamak-haklar-ve-sorumluluklar-ozeti',
    unitTitle: '1. Öğrenme Alanı: Birlikte Yaşamak',
    description:
      'Toplumsal yardımlaşma, imece kültürü, STK’lar (Kızılay, Yeşilay, TEMA, LÖSEV) ve hak ihlallerinde başvuru yolları konu özeti.',
    createdAt: '2026-10-18T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — BİRLİKTE YAŞAMAK VE TOPLUMSAL DAYANIŞMA ÖZETİ

1. TOPLUMSAL DAYANIŞMA VE YARDIMLAŞMA
• İmece: Köy veya mahalle halkının bir işi (köprü yapımı, hasat, temizlik) el birliğiyle ücretsiz yapmasıdır.
• Vakıf Kültürü: Tarihimizde cami, medrese, şifahane (hastane), aşevi ve kervansaraylar vakıflar sayesinde yapılmıştır.
• Başlıca Sivil Toplum Kuruluşları (STK):
  - Türk Kızılayı: Afet yardımı, kan bağışı ve insani yardım.
  - TEMA Vakfı: Erozyonla mücadele ve ağaçlandırma.
  - Yeşilay: Bağımlılıklarla (tütün, teknoloji vb.) mücadele.
  - LÖSEV: Lösemili çocuklar ve ailelerine destek.
  - AKUT: Arama kurtarma çalışmaları.

2. ÖĞRENCİ OLARAK KATILABİLECEĞİMİZ GÖNÜLLÜ ÇALIŞMALAR
Okul kütüphanesine kitap bağış kampanyası, atık pil toplama yarışması, fidan dikim etkinliği.`,
  },
  {
    id: 'seed_sos_anadolu_uygarliklari',
    fileName: 'Anadolu ve Mezopotamya Uygarlıkları Ortak Miras Föyü.docx',
    subject: 'Sosyal Bilgiler',
    fileSlug: 'anadolu-ve-mezopotamya-uygarliklari-ortak-miras-foyu',
    unitTitle: '3. Öğrenme Alanı: Ortak Mirasımız',
    description:
      'Anadolu ve Mezopotamya medeniyetlerinin başkentleri, ilkleri ve insanlığa kazandırdığı ortak kültürel miras karşılaştırma tablosu.',
    createdAt: '2026-10-19T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — ANADOLU VE MEZOPOTAMYA UYGARLIKLARI KARŞILAŞTIRMA FÖYÜ

A. MEZOPOTAMYA UYGARLIKLARI (Fırat - Dicle Havzası)
1. Sümerler: Çivi yazısı, Ziggurat (tapınak + gözlemevi + okul + depo), tekerlek, ay yılı takvimi.
2. Babiller: Hammurabi Kanunları (dünyanın ilk kapsamlı yazılı kanunları), Babil Asma Bahçeleri.
3. Asurlular: Başkent Ninova, dünyada bilinen ilk büyük kütüphane, Anadolu’ya yazıyı getiren ticaret kolonileri (Kayseri Kültepe).

B. ANADOLU UYGARLIKLARI
1. Hititler (Başkent Hattuşaş / Çorum): Kadeş Antlaşması (tarihin bilinen ilk yazılı barış antlaşması), Pankuş Meclisi, Anal (yıllık) adı verilen tarafsız tarih yazıcılığı.
2. Frigler (Başkent Gordion / Ankara): Tarım ve hayvancılık (öküz kesen/saban kırana ağır cezalar), Fibula (çengelli iğne), Tapates (kilim).
3. Lidyalılar (Başkent Sardes / Manisa): Parayı (madeni sikke) icat ettiler, Kral Yolu ile ticareti geliştirdiler.
4. İyonlar (İzmir - Aydın kıyıları): Şehir devletleri (Efes, Milet, Foça, İzmir), özgür düşünce, deniz ticareti, bilim insanları.
5. Urartular (Başkent Tuşpa / Van): Taş işçiliği, kaleler, Şamram Su Kanalı (tarım sulaması).`,
  },

  // =========================================================================
  // İNGİLİZCE (4 Belge)
  // =========================================================================
  {
    id: 'seed_eng_1_yazili',
    fileName: 'İngilizce 1. Dönem 1. Yazılı Hazırlık ve Dinleme-Konuşma.docx',
    subject: 'İngilizce',
    fileSlug: 'ingilizce-1-donem-1-yazili-hazirlik-ve-dinleme-konusma',
    unitTitle: '1. Dönem 1. Yazılı • School Life & Classroom Life',
    description:
      '5th Grade Maarif Modeli Theme 1 & 2 (School Life, Countries/Nationalities, Classroom Objects, Modal Must/Can, Telling Time) tam çözümlü çalışma paketi.',
    createdAt: '2026-10-20T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — 5th GRADE ENGLISH 1st TERM 1st EXAM PREP SHEET
Maarif Modeli Theme 1 (School Life) & Theme 2 (Classroom Life)

==========================================================================
PART A: KEY GRAMMAR & USEFUL EXPRESSIONS
==========================================================================
1. GREETINGS & INTRODUCING YOURSELF
• What is your name? -> My name is Zeynep.
• Where are you from? -> I am from Türkiye.
• What nationality are you? -> I am Turkish.
• Which languages do you speak? -> I speak Turkish and English.
• What is your favourite school subject? -> My favourite subject is Science / Maths.

2. SCHOOL SUBJECTS (DERSLER)
Maths (Matematik), Science (Fen Bilimleri), Social Studies (Sosyal Bilgiler), P.E. / Physical Education (Beden Eğitimi), Art (Görsel Sanatlar), Music (Müzik), I.T. (Bilişim Teknolojileri), English (İngilizce), Turkish (Türkçe).

3. CLASSROOM RULES (SINIF KURALLARI)
• Raise your hand before you speak. (Konuşmadan önce elini kaldır.)
• Listen to your teacher carefully. (Öğretmenini dikkatle dinle.)
• Keep the classroom clean. (Sınıfı temiz tut.)
• Don’t run in the corridors. (Koridorlarda koşma.)

==========================================================================
PART B: SAMPLE EXAM QUESTIONS & ANSWER KEY
==========================================================================
Q1. Match the questions with the correct answers (20 pts):
   1) Where is Yuki from?                 a) Yes, of course. Here you are.
   2) Can I borrow your ruler, please?    b) I have Maths and Art on Monday.
   3) What time does the Maths class start? c) She is from Japan. She is Japanese.
   4) What classes do you have on Monday? d) It starts at half past nine (09:30).

Q2. Complete the dialogue (20 pts):
   Teacher: Good morning, class! ________________?
   Students: We are fine, thank you. And you?
   Teacher: I am great! Open your books to page 14, please.

Q3. Read and answer True (T) or False (F) (30 pts):
   "Hello! I’m Kerem. I am 11 years old and I study at Atatürk Secondary School. My favourite day is Wednesday because we have Science and P.E. I don’t like rainy days because we can’t play basketball in the garden."
   a) Kerem is ten years old. (   )
   b) Kerem likes Science and P.E. (   )
   c) His favourite day is Friday. (   )

Q4. Write 3 classroom rules in English (30 pts).

==========================================================================
ANSWER KEY
==========================================================================
Q1: 1-c, 2-a, 3-d, 4-b
Q2: How are you today?
Q3: a) False (He is 11), b) True, c) False (It is Wednesday).
Q4: 1) Be quiet in the classroom. 2) Raise your hand to speak. 3) Keep your desk tidy.`,
  },
  {
    id: 'seed_eng_2_yazili',
    fileName: 'İngilizce 1. Dönem 2. Yazılı Kelime ve Diyalog Föyü.docx',
    subject: 'İngilizce',
    fileSlug: 'ingilizce-1-donem-2-yazili-kelime-ve-diyalog-foyu',
    unitTitle: '1. Dönem 2. Yazılı • Personal Life, Family & Routines',
    description:
      '5th Grade Theme 3 & 4 (Daily Routines, Simple Present Tense, Telling the Time, Physical Appearance & Family Members) çalışma föyü.',
    createdAt: '2026-10-21T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — 5th GRADE ENGLISH 1st TERM 2nd EXAM STUDY SHEET
Theme 3 (Personal Life) & Theme 4 (Family Life)

1. SIMPLE PRESENT TENSE (GENİŞ ZAMAN) ALTIN KURALI
• I / You / We / They -> Fiil yalın kalır: "I wake up at 7 o’clock."
• He / She / It -> Fiil -s / -es / -ies alır: "She wakes up at 7:30. He watches TV. Ayşe studies English."
• Olumsuz: I don’t like... / She doesn’t play...
• Soru: Do you play chess? / Does Ali get up early?

2. SAATLERİ SÖYLEME (TELLING THE TIME)
• 08:00 -> It is eight o’clock.
• 08:15 -> It is quarter past eight.
• 08:30 -> It is half past eight.
• 08:45 -> It is quarter to nine.

3. ÖRNEK DİYALOG TAMAMLAMA VE ÇEVİRİ
A: What does your brother do after school?
B: He does his homework and walks our dog in the park.
A: What time does he go to bed?
B: He goes to bed at half past nine (21:30).

4. PRACTICE QUESTIONS (WITH ANSWERS)
1) My father _________ (work) at a hospital. -> works
2) We _________ (not/go) to school on Sundays. -> don’t go
3) _________ your sister have curly hair? -> Does`,
  },
  {
    id: 'seed_eng_kelime_sozlugu',
    fileName: '5. Sınıf İngilizce Tüm Üniteler Kelime ve Kalıp Sözlüğü.docx',
    subject: 'İngilizce',
    fileSlug: '5-sinif-ingilizce-tum-uniteler-kelime-ve-kalip-sozlugu',
    unitTitle: 'Theme 1-8 • Maarif Modeli Tematik Kelime Sözlüğü',
    description:
      '5. Sınıf İngilizce tüm temalarındaki en önemli 80 kelime, telaffuz ipuçları ve örnek İngilizce-Türkçe cümleler.',
    createdAt: '2026-10-22T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — 5. SINIF İNGİLİZCE TEMATİK KELİME SÖZLÜĞÜ

THEME 1: SCHOOL LIFE
• library (kütüphane) | canteen (kantin) | science lab (fen laboratuvarı)
• timetable (ders programı) | break time (teneffüs) | principal (okul müdürü)

THEME 2: CLASSROOM LIFE
• dictionary (sözlük) | sharpener (kalemtıraş) | ruler (cetvel) | scissors (makas)
• blackboard (yazı tahtası) | board marker (tahta kalemi) | glue (yapıştırıcı)

THEME 3: PERSONAL LIFE & ROUTINES
• wake up (uyanmak) | brush teeth (diş fırçalamak) | have breakfast (kahvaltı yapmak)
• arrive at school (okula varmak) | take a nap (kestirmek) | comb hair (saç taramak)

THEME 4: FAMILY & APPEARANCE
• wavy hair (dalgalı saç) | freckles (çil) | glasses (gözlük) | tall (uzun) | slim (ince)
• honest (dürüst) | helpful (yardımsever) | polite (kibar) | cheerful (neşeli)

THEME 5-8: HEALTH, TOWN, MOVIES & FESTIVALS
• headache (baş ağrısı) | fever (ateş) | pharmacy (eczane) | bakery (fırın)
• animation (animasyon) | exciting (heyecan verici) | celebrate (kutlamak) | lantern (fener)`,
  },
  {
    id: 'seed_eng_school_routines',
    fileName: 'School Life, Classroom Rules ve Daily Routines Çalışma Kâğıdı.docx',
    subject: 'İngilizce',
    fileSlug: 'school-life-classroom-rules-ve-daily-routines-calisma-kagidi',
    unitTitle: 'Theme 1-3 • Alıştırma ve Okuma Parçası',
    description:
      'İngilizce okuma parçası, boşluk doldurma, yer yön tarifleri (turn left, turn right, opposite, between) ve cevap anahtarı.',
    createdAt: '2026-10-23T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — SCHOOL LIFE & DAILY ROUTINES WORKSHEET

1. GIVING DIRECTIONS (YER YÖN TARİFİ)
• Go straight ahead. (Dümdüz git.)
• Turn left / Turn right. (Sola dön / Sağa dön.)
• It is opposite the bank. (Bankanın karşısında.)
• It is between the library and the post office. (Kütüphane ile postanenin arasında.)

2. READING PARAGRAPH
"Hi! I am Defne. On weekdays, I get up at 07:15. I wash my face and have a healthy breakfast with my parents. My school starts at 08:30. After school, I join the chess club on Tuesdays and Thursdays. In the evening, I read a book before sleeping at 21:30."

Questions & Answers:
1) What time does Defne get up? -> She gets up at quarter past seven (07:15).
2) Which club does she join? -> She joins the chess club on Tuesdays and Thursdays.
3) What does she do before sleeping? -> She reads a book.`,
  },

  // =========================================================================
  // DİN KÜLTÜRÜ VE AHLAK BİLGİSİ (3 Belge)
  // =========================================================================
  {
    id: 'seed_din_1_yazili',
    fileName: 'Din Kültürü 1. Dönem 1. Yazılı Hazırlık ve İhlas Suresi.docx',
    subject: 'Din Kültürü ve Ahlak Bilgisi',
    fileSlug: 'din-kulturu-1-donem-1-yazili-hazirlik-ve-ihlas-suresi',
    unitTitle: '1. Dönem 1. Yazılı • Allah İnancı ve İhlas Suresi',
    description:
      'Tevhid inancı, evrendeki düzen (gaye ve nizam), Esma-i Hüsna (Rahman, Rahim, Halık, Alim, Kadir) ve İhlas Suresi Türkçe anlamlı yazılı çalışma dosyası.',
    createdAt: '2026-10-24T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — 5. SINIF DİN KÜLTÜRÜ 1. DÖNEM 1. YAZILI HAZIRLIK DOSYASI

1. EVRENDEKİ MÜKEMMEL DÜZEN VE TEVHİD İNANCI
• Evrendeki gece-gündüz döngüsü, mevsimlerin sırası, su döngüsü ve canlıların uyumu her şeyin bir plan ve ölçü içinde yaratıldığını gösterir.
• Tevhid: Allah’ın (c.c.) bir ve tek olması, eşinin ve benzerinin bulunmaması inancıdır.

2. İHLAS SURESİ OKUNUŞU VE ANLAMI
Okunuşu:
Bismillâhirrahmânirrahîm.
1. Kul hüvellâhü ehad.
2. Allâhüssamed.
3. Lem yelid ve lem yûled.
4. Ve lem yekün lehû küfüven ehad.

Anlamı:
1. De ki: O, Allah’tır, bir tektir.
2. Allah Samed’dir (Her şey O’na muhtaçtır, O hiçbir şeye muhtaç değildir).
3. O doğurmamış ve doğmamıştır.
4. O’nun hiçbir dengi (benzeri) yoktur.

3. YAZILI SORULARI VE CEVAPLARI
Soru 1: "Samed" ve "Tevhid" kavramlarının anlamlarını kısaca yazınız.
Cevap: Samed, hiçbir şeye ihtiyacı olmayan ancak her varlığın kendisine muhtaç olduğu Allah’ın güzel isimlerindendir. Tevhid ise Allah’ın tek ve eşsiz olduğuna inanmaktır.

Soru 2: İhlas Suresi kaç ayettir ve ana konusu nedir?
Cevap: 4 ayettir. Ana konusu Allah’ın birliği (tevhid) ve yüce sıfatlarıdır.

Soru 3: İnsanın Allah’a sevgisini ve teşekkürü ifade ettiği ibadete ne denir?
Cevap: Dua ve Şükür.`,
  },
  {
    id: 'seed_din_2_yazili',
    fileName: 'Din Kültürü 1. Dönem 2. Yazılı Ramazan, Oruç ve Adap Föyü.docx',
    subject: 'Din Kültürü ve Ahlak Bilgisi',
    fileSlug: 'din-kulturu-1-donem-2-yazili-ramazan-oruc-ve-adap-foyu',
    unitTitle: '1. Dönem 2. Yazılı • Ramazan, Oruç, Adap ve Nezaket',
    description:
      'Sahur, imsak, iftar, teravih, fitre (fıtır sadakası), mukabele kavramları ile sofra, konuşma ve selamlaşma adabı sınav çalışma föyü.',
    createdAt: '2026-10-25T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — 5. SINIF DİN KÜLTÜRÜ 1. DÖNEM 2. YAZILI HAZIRLIK FÖYÜ

1. RAMAZAN VE ORUÇ KAVRAMLARI SÖZLÜĞÜ
• Sahur: Oruç tutmak amacıyla tan yeri ağarmadan önce yenilen yemek ve o vakit.
• İmsak: Orucun başladığı vakit (sabah ezanı / tan yerinin ağarması).
• İftar: Akşam ezanıyla orucun açıldığı vakit.
• Teravih: Ramazan ayına özgü, yatsı namazından sonra kılınan sünnet namaz (20 rekât).
• Mukabele: Bir kişinin Kur’an-ı Kerim’i okuması, diğerlerinin takip etmesi geleneği.
• Fitre (Fıtır Sadakası): Ramazan ayında bayram namazına kadar ihtiyaç sahiplerine verilen mali yardım.
• Kadir Gecesi: Kur’an-ı Kerim’in indirilmeye başlandığı, "bin aydan daha hayırlı" gece.

2. ADAP VE NEZAKET KURALLARI
• Sofra Adabı: Yemeğe besmele ile başlamak, tabağımıza yiyebileceğimiz kadar almak, israftan kaçınmak ve yemek sonunda "Elhamdülillah" diyerek şükretmek.
• Konuşma ve Dinleme Adabı: Konuşanın sözünü kesmemek, kırıcı ve alaycı söz söylememek, doğru ve nazik konuşmak.
• Selamlaşma: Karşılaşılan kişilere "Selamün aleyküm / Merhaba / Günaydın" diyerek güler yüz göstermek.`,
  },
  {
    id: 'seed_din_esma_subhaneke',
    fileName: 'Esma-i Hüsna ve Sübhaneke Duası Anlamlı Çalışma Kâğıdı.docx',
    subject: 'Din Kültürü ve Ahlak Bilgisi',
    fileSlug: 'esma-i-husna-ve-subhaneke-duasi-anlamli-calisma-kagidi',
    unitTitle: '1. ve 3. Ünite: Esma-i Hüsna & Dua Öğrenimi',
    description:
      'Allah’ın güzel isimleri (Esma-i Hüsna) eşleştirme tablosu, Tahiyyat ve Sübhaneke dualarının okunuşu ve Türkçe anlamları.',
    createdAt: '2026-10-26T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — ESMA-İ HÜSNA VE DUALAR ÇALIŞMA KÂĞIDI

1. ALLAH’IN GÜZEL İSİMLERİ (ESMA-İ HÜSNA)
• Rahman: Dünyadaki bütün canlılara şefkat ve merhamet eden.
• Rahim: İnananlara ahirette özel merhamet edecek olan.
• Halık: Her şeyi yoktan var eden, yaratan.
• Alim: Gizli-açık her şeyi en ince ayrıntısına kadar bilen.
• Basir: Her şeyi gören.
• Semi: Her şeyi işiten.
• Kadir: Her şeye gücü yeten.
• Rezzak: Bütün canlıların rızkını veren.

2. SÜBHANEKE DUASI OKUNUŞU VE ANLAMI
"Sübhânekellâhümme ve bi hamdik ve tebârakesmük ve teâlâ ceddük (ve celle senâük*) ve lâ ilâhe gayrük."
(*Cenaze namazında okunur.)
Anlamı: "Allah’ım! Sen eksik sıfatlardan uzaksın ve her zaman sana hamdederim. Senin adın mübarektir, şanın yücedir. Senden başka ilah yoktur."`,
  },

  // =========================================================================
  // BİLİŞİM TEKNOLOJİLERİ VE YAZILIM (2 Belge)
  // =========================================================================
  {
    id: 'seed_bilisim_1_yazili',
    fileName: 'Bilişim Teknolojileri 1. Dönem Yazılı ve Algoritma Föyü.docx',
    subject: 'Bilişim Teknolojileri ve Yazılım',
    fileSlug: 'bilisim-teknolojileri-1-donem-yazili-ve-algoritma-foyu',
    unitTitle: '1. Dönem Yazılı • Donanım, Yazılım, Etik ve Algoritma',
    description:
      'İç-dış donanım birimleri, sistem ve uygulama yazılımları, telif hakları, güçlü parola oluşturma ve adım adım algoritma soruları.',
    createdAt: '2026-10-27T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — 5. SINIF BİLİŞİM TEKNOLOJİLERİ VE YAZILIM 1. DÖNEM FÖYÜ

1. DONANIM VE YAZILIM KARŞILAŞTIRMASI
• Donanım (Hardware): Bilgisayarın gözle görülen, elle dokunulan fiziksel parçalarıdır.
  - İç Donanım: Anakart, İşlemci (CPU - bilgisayarın beyni), RAM (geçici bellek), Sabit Disk/SSD, Ekran Kartı, Güç Kaynağı.
  - Dış Donanım: Klavye, Fare (Giriş), Monitör, Yazıcı, Hoparlör (Çıkış).
• Yazılım (Software): Donanımların çalışmasını sağlayan program ve komutlardır.
  - İşletim Sistemi (Sistem Yazılımı): Windows, Linux, Pardus, macOS, Android.
  - Uygulama Yazılımı: Kelime işlemci, hesap tablosu, web tarayıcı, Scratch.

2. ÖRNEK ALGORİTMA SORUSU VE ÇÖZÜMÜ
Soru: Girilen iki sayıdan büyük olanı ekrana yazan algoritmayı adım adım yazınız.
Çözüm:
  Adım 1: Başla.
  Adım 2: Birinci sayıyı (A) oku.
  Adım 3: İkinci sayıyı (B) oku.
  Adım 4: Eğer A > B ise "Büyük olan A" yaz ve Adım 6’ya git.
  Adım 5: Değilse ve B > A ise "Büyük olan B" yaz; eşitse "İki sayı eşittir" yaz.
  Adım 6: Bitir.

3. GÜÇLÜ PAROLA VE BİLİŞİM ETİĞİ
• Güçlü parola en az 8-12 karakterden oluşmalı; büyük harf, küçük harf, rakam ve özel sembol (!, ?, #, *) içermelidir. Doğum tarihi ve "123456" kullanılmamalıdır.
• Kaynak göstermeden başkalarının metin/görsellerini kopyalamak dijital intihal (etik ihlali) sayılır.`,
  },
  {
    id: 'seed_bilisim_akis_guvenlik',
    fileName: 'Akış Şemaları, Etik ve Güvenli İnternet Çalışma Notu.docx',
    subject: 'Bilişim Teknolojileri ve Yazılım',
    fileSlug: 'akis-semalari-etik-ve-guvenli-internet-calisma-notu',
    unitTitle: '2. ve 4. Ünite: Akış Şeması Sembolleri ve Dijital Vatandaşlık',
    description:
      'Elips, paralelkenar, dikdörtgen ve eşkenar dörtgen akış şeması sembolleri, Scratch blok kategorileri ve siber zorbalıktan korunma rehberi.',
    createdAt: '2026-10-28T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — AKIŞ ŞEMALARI VE GÜVENLİ İNTERNET REHBERİ

1. AKIŞ ŞEMASI SEMBOLLERİ (STANDART)
• Elips (Oval): Başla ve Bitir adımlarını gösterir.
• Paralelkenar: Kullanıcıdan veri girişi (oku) ve ekrana çıkış (yaz) işlemleri içindir.
• Dikdörtgen: Matematiksel hesaplama ve işlem kutusudur (Toplam = A + B).
• Eşkenar Dörtgen (Baklava Dilimi): Karar / Koşul kutusudur (Evet / Hayır dallanması yapar: Sayı > 50 mi?).
• Akış Okları: Adımların hangi yönde ilerlediğini gösterir.

2. SCRATCH BLOK KATEGORİLERİ
• Olaylar (Sarı): "Yeşil bayrağa tıklandığında", "Boşluk tuşuna basıldığında".
• Hareket (Mavi): "10 adım git", "15 derece dön".
• Kontrol (Turuncu): "10 defa tekrarla", "Sürekli tekrarla", "Eğer ... ise".
• Görünüm (Mor): "Merhaba de!", "Sonraki kostüme geç".

3. SİBER GÜVENLİK VE ZORBALIĞA KARŞI 3 ALTIN KURAL
1) Kişisel bilgilerini (adres, okul, telefon, T.C. kimlik) herkese açık ortamda paylaşma.
2) Rahatsız edici bir mesajla karşılaştığında yanıt verme, kanıtı sakla ve mutlaka anne-babana veya öğretmenine bildir.
3) Tanımadığın kişilerden gelen dosya veya bağlantılara tıklama.`,
  },

  // =========================================================================
  // GENEL (1 Belge)
  // =========================================================================
  {
    id: 'seed_genel_bursluluk_yazili_paketi',
    fileName: '5. Sınıf Bursluluk (IOKBS) ve Yazılı Başarı Strateji Paketi.docx',
    subject: 'Genel',
    fileSlug: '5-sinif-bursluluk-iokbs-ve-yazili-basari-strateji-paketi',
    unitTitle: 'IOKBS Bursluluk & Tüm Dersler Çalışma Planı',
    description:
      '5. Sınıf İOKBS soru dağılımı (Türkçe-Matematik-Fen-Sosyal/Din), haftalık tekrar çizelgesi ve açık uçlu yazılı sınav teknikleri.',
    createdAt: '2026-10-29T09:00:00.000Z',
    content: `EDUWİKİ AKADEMİ — 5. SINIF İOKBS BURSLULUK VE YAZILI BAŞARI STRATEJİ PAKETİ

1. 5. SINIF İOKBS (BURSLULUK SINAVI) YAPISI
• Toplam Soru Sayısı: 80 Çoktan Seçmeli Soru (4 seçenekli)
• Sınav Süresi: 100 Dakika (Soru başına ortalama 1,25 dakika)
• Ders Dağılımı:
  - Türkçe: 20 Soru
  - Matematik: 20 Soru
  - Fen Bilimleri: 20 Soru
  - Sosyal Bilgiler (Din Kültürü soruları dâhil): 20 Soru
• ÖNEMLİ: 3 yanlış 1 doğru cevabı götürür! Emin olmadığınız soruları boş bırakmak netinizi korur.

2. HAFTALIK VERİMLİ ÇALIŞMA PLANI ÖRNEĞİ
• Pazartesi: Matematik konu tekrarı + 20 soru + Türkçe paragraf (10 soru)
• Salı: Fen Bilimleri özet + deney videosu + İngilizce kelime tekrarı
• Çarşamba: Sosyal Bilgiler + Din Kültürü kavram haritası
• Perşembe: Türkçe dil bilgisi + Bilişim algoritmalar + 25 dk kitap okuma
• Cuma: Haftalık yanlış soru defteri tekrarı
• Cumartesi: 1 adet genel deneme veya yazılı provası (Süreli!)
• Pazar: Dinlenme, spor ve serbest kitap okuma günü

3. AÇIK UÇLU YAZILI SINAVLARDA TAM PUAN ALMANIN 4 SIRRI
1) Yalnızca sonucu değil, çözüm adımlarını (formül ve birimiyle) açıkça yazın.
2) Açıklama sorularında tam ve kurallı Türkçe cümleler kurun.
3) "Örnek veriniz" denilen sorularda istenen sayıda örnek verdiğinizden emin olun.
4) Sınav bitmeden tüm soruları puan kontrolü yaparak tekrar gözden geçirin.`,
  },
];

export function seedCuratedPublicFiles(): { seededCount: number } {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  let count = 0;

  for (const spec of SEEDED_DOCUMENTS) {
    const subjectSlug = subjectToSlug(spec.subject);
    const storedName = `curated-${spec.id}.docx`;
    const filePath = path.join(UPLOADS_DIR, storedName);
    const docxBuffer = buildMinimalDocxBuffer(spec.content);

    fs.writeFileSync(filePath, docxBuffer);

    upsertSeededPublicFile({
      id: spec.id,
      fileName: spec.fileName,
      storedName,
      mimeType: DOCX_MIME,
      sizeBytes: docxBuffer.length,
      subject: spec.subject,
      unitTitle: spec.unitTitle,
      description: spec.description,
      subjectSlug,
      fileSlug: spec.fileSlug,
      createdAt: spec.createdAt,
    });

    count += 1;
  }

  return { seededCount: count };
}
