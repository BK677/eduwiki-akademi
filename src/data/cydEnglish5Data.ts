export interface CydVocabItem {
  word: string;
  phonetic: string;
  turkish: string;
  partOfSpeech: 'noun' | 'verb' | 'adjective' | 'phrase' | 'preposition';
  example: string;
  exampleTr: string;
}

export interface CydGrammarNote {
  title: string;
  ruleTurkish: string;
  formula: string;
  examples: { en: string; tr: string }[];
  watchOut: string;
}

export interface CydDialogueLine {
  speaker: string;
  en: string;
  tr: string;
}

export interface CydQuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  hint: string;
}

export interface CydWorksheetExercise {
  partTitle: string;
  instruction: string;
  items: { prompt: string; answer: string }[];
}

export interface CydEnglishTheme {
  id: string;
  themeNumber: number;
  title: string;
  turkishTitle: string;
  semester: 1 | 2;
  cefrLevel: string;
  recommendedHours: string;
  overview: string;
  kazanimlar: { code: string; text: string }[];
  vocabulary: CydVocabItem[];
  grammarNotes: CydGrammarNote[];
  dialogue: {
    title: string;
    setting: string;
    lines: CydDialogueLine[];
  };
  video: {
    title: string;
    youtubeId: string;
    duration: string;
    instructor: string;
    smartBoardSlides: { heading: string; bullets: string[]; spokenSample: string }[];
  };
  quiz: CydQuizQuestion[];
  worksheet: {
    readingTitle: string;
    readingPassage: string;
    exercises: CydWorksheetExercise[];
    writingPrompt: string;
    writingModel: string;
  };
}

export const CYD_ENGLISH_5_THEMES: CydEnglishTheme[] = [
  {
    id: 'cyd-theme-1',
    themeNumber: 1,
    title: 'Theme 1: School Life',
    turkishTitle: 'Okul Hayatı, Kulüpler, Ülkeler ve Millî Bayramlar',
    semester: 1,
    cefrLevel: 'A1.1',
    recommendedHours: '18 Ders Saati (ÇYD)',
    overview:
      'Türkiye Yüzyılı Maarif Modeli 5. Sınıf Çoklu Yabancı Dil 1. Teması: Okul çalışanları, okul bölümleri, okul kuralları, kulüpler, ülkeler-milletler ve millî bayramlar.',
    kazanimlar: [
      { code: 'E.5.ÇYD.1.1', text: 'Okul ortamındaki kişileri, mekânları ve temel okul kurallarını İngilizce tanır ve ifade eder.' },
      { code: 'E.5.ÇYD.1.2', text: 'Kendini ve arkadaşlarını tanıtır; ülke, millet ve bayrak adlarını doğru telaffuz eder.' },
      { code: 'E.5.ÇYD.1.3', text: 'Okul kulüplerine katılma isteklerini ve millî bayram kutlamalarını basit cümlelerle anlatır.' },
      { code: 'E.5.ÇYD.1.4', text: 'Dinlediği kısa okul tanıtım diyaloglarında anahtar kelimeleri ayırt eder.' },
    ],
    vocabulary: [
      { word: 'headmaster', phonetic: '/ˈhed.mɑː.stər/', turkish: 'okul müdürü', partOfSpeech: 'noun', example: 'Our headmaster greets students at the gate.', exampleTr: 'Okul müdürümüz öğrencileri kapıda karşılar.' },
      { word: 'counselor', phonetic: '/ˈkaʊn.səl.ər/', turkish: 'rehber öğretmen', partOfSpeech: 'noun', example: 'You can talk to the school counselor.', exampleTr: 'Okul rehber öğretmeniyle konuşabilirsin.' },
      { word: 'canteen', phonetic: '/kænˈtiːn/', turkish: 'kantin', partOfSpeech: 'noun', example: 'We buy sandwiches at the canteen.', exampleTr: 'Kantinden sandviç alırız.' },
      { word: 'science lab', phonetic: '/ˈsaɪ.əns læb/', turkish: 'fen laboratuvarı', partOfSpeech: 'noun', example: 'We do safe experiments in the science lab.', exampleTr: 'Fen laboratuvarında güvenli deneyler yaparız.' },
      { word: 'sports hall', phonetic: '/spɔːts hɔːl/', turkish: 'spor salonu', partOfSpeech: 'noun', example: 'The basketball match is in the sports hall.', exampleTr: 'Basketbol maçı spor salonunda.' },
      { word: 'drama club', phonetic: '/ˈdrɑː.mə klʌb/', turkish: 'tiyatro kulübü', partOfSpeech: 'noun', example: 'Selin wants to join the drama club.', exampleTr: 'Selin tiyatro kulübüne katılmak istiyor.' },
      { word: 'robotics club', phonetic: '/rəʊˈbɒt.ɪks klʌb/', turkish: 'robotik kulübü', partOfSpeech: 'noun', example: 'We build small robots in the robotics club.', exampleTr: 'Robotik kulübünde küçük robotlar yaparız.' },
      { word: 'nationality', phonetic: '/ˌnæʃ.əˈnæl.ə.ti/', turkish: 'milliyet / uyruk', partOfSpeech: 'noun', example: 'My nationality is Turkish.', exampleTr: 'Milliyetim Türk.' },
      { word: 'flag', phonetic: '/flæɡ/', turkish: 'bayrak', partOfSpeech: 'noun', example: 'Our flag is red and white.', exampleTr: 'Bayrağımız kırmızı ve beyazdır.' },
      { word: 'celebration', phonetic: '/ˌsel.ɪˈbreɪ.ʃən/', turkish: 'kutlama', partOfSpeech: 'noun', example: 'Republic Day is a great celebration.', exampleTr: 'Cumhuriyet Bayramı büyük bir kutlamadır.' },
      { word: 'obey the rules', phonetic: '/əˈbeɪ ðə ruːlz/', turkish: 'kurallara uymak', partOfSpeech: 'phrase', example: 'All students obey the school rules.', exampleTr: 'Tüm öğrenciler okul kurallarına uyar.' },
      { word: 'line up', phonetic: '/laɪn ʌp/', turkish: 'sıraya girmek', partOfSpeech: 'verb', example: 'Please line up quietly in the garden.', exampleTr: 'Lütfen bahçede sessizce sıraya girin.' },
    ],
    grammarNotes: [
      {
        title: 'Verb "To Be" (am / is / are) — Tanışma & Ülke/Milliyet',
        ruleTurkish: 'Kendimizi tanıtırken, meslek/görev veya ülke-milliyet söylerken "am, is, are" yardımcı fiilleri kullanılır.',
        formula: 'I am (I’m) | He / She / It is | You / We / They are',
        examples: [
          { en: 'I am from Türkiye. I am Turkish.', tr: 'Türkiyeliyim. Türküm.' },
          { en: 'Where is Clara from? She is from Spain.', tr: 'Clara nereli? İspanyalı.' },
          { en: 'Mr. Kaya is our English teacher.', tr: 'Kaya Bey bizim İngilizce öğretmenimizdir.' },
        ],
        watchOut: '"From" varsa ÜLKE adı (Germany), "from" yoksa MİLLİYET adı (German) kullanılır!',
      },
      {
        title: 'Imperatives (Emir / Yönerge Cümleleri) — Okul Kuralları',
        ruleTurkish: 'Okul kurallarını söylerken cümle doğrudan fiille başlar. Yasaklarda başa "Don’t" getirilir.',
        formula: 'Olumlu: Verb₁ + ... | Olumsuz: Don’t + Verb₁ + ...',
        examples: [
          { en: 'Keep your school clean!', tr: 'Okulunu temiz tut!' },
          { en: 'Don’t run in the corridors!', tr: 'Koridorlarda koşma!' },
        ],
        watchOut: 'Emir cümlelerinde fiile -s veya -ing eki getirilmez.',
      },
    ],
    dialogue: {
      title: 'First Day at the New Club',
      setting: 'School Corridor & Robotics Club Noticeboard',
      lines: [
        { speaker: 'Arda', en: 'Hello! I am Arda. Are you new at this school?', tr: 'Merhaba! Ben Arda. Bu okulda yeni misin?' },
        { speaker: 'Sofia', en: 'Hi Arda! Yes, I am. My name is Sofia and I am from Italy.', tr: 'Selam Arda! Evet, yeniyim. Adım Sofia ve İtalya’dan geliyorum.' },
        { speaker: 'Arda', en: 'Welcome to our school, Sofia! Which club do you want to join?', tr: 'Okulumuza hoş geldin Sofia! Hangi kulübe katılmak istersin?' },
        { speaker: 'Sofia', en: 'I love coding, so I want to join the robotics club. Where is the computer lab?', tr: 'Kodlamayı seviyorum, bu yüzden robotik kulübüne katılmak istiyorum. Bilgisayar laboratuvarı nerede?' },
        { speaker: 'Arda', en: 'It is on the second floor, next to the library. Follow me!', tr: 'İkinci katta, kütüphanenin yanında. Beni takip et!' },
      ],
    },
    video: {
      title: '5. Sınıf ÇYD İngilizce — Theme 1: School Life & Nationalities',
      youtubeId: 'RijxD-K4MD8',
      duration: '14:20',
      instructor: 'EduWiki ÇYD ELT Ekibi',
      smartBoardSlides: [
        {
          heading: '1. Okuldaki Yerler ve Görevliler',
          bullets: ['Headmaster (Okul Müdürü), Teacher (Öğretmen), Counselor (Rehber Öğretmen)', 'Library (Kütüphane), Science Lab (Fen Laboratuvarı), Sports Hall (Spor Salonu)'],
          spokenSample: 'Welcome to our school! The science lab is on the first floor, and the library is very quiet.',
        },
        {
          heading: '2. Country vs. Nationality Farkı',
          bullets: ['Türkiye -> Turkish | Japan -> Japanese | Italy -> Italian | Spain -> Spanish', 'I am from Türkiye. I am Turkish.'],
          spokenSample: 'Where are you from? I am from Türkiye, and I am Turkish. I speak Turkish and English.',
        },
        {
          heading: '3. Okul Kuralları & Kulüpler',
          bullets: ['Obey the school rules. Don’t litter!', 'Join the drama club, music club or robotics club!'],
          spokenSample: 'Please keep the classroom clean and line up quietly in the school yard.',
        },
      ],
    },
    quiz: [
      {
        id: 1,
        question: 'Complete the dialogue:\nA: "Where is Kenji from?"\nB: "He is from Japan. He is ______."',
        options: ['Japan', 'Japanese', 'Spain', 'Turkish'],
        correctAnswer: 1,
        explanation: 'Ülke "Japan" olduğunda milliyet "Japanese" olarak kullanılır.',
        hint: '"from" kelimesi olmadığı için milliyet seçilmelidir.',
      },
      {
        id: 2,
        question: 'Which place at school do students use to read and borrow books silently?',
        options: ['Canteen', 'Sports hall', 'Library', 'Principal office'],
        correctAnswer: 2,
        explanation: 'Kitap okunan ve ödünç alınan okul bölümü kütüphanedir (Library).',
        hint: 'Sessizce kitap okuduğumuz yer.',
      },
      {
        id: 3,
        question: 'Which school rule is written as a negative imperative?',
        options: ['Line up quietly.', 'Keep your desk tidy.', 'Don’t run in the corridors.', 'Listen to your teacher.'],
        correctAnswer: 2,
        explanation: '"Don’t + fiil" yapısı olumsuz kural/yasak bildirir.',
        hint: 'Başında "Don’t" olan cümleyi bul.',
      },
      {
        id: 4,
        question: 'When do we celebrate Republic Day in Türkiye?',
        options: ['23rd April', '19th May', '30th August', '29th October'],
        correctAnswer: 3,
        explanation: 'Cumhuriyet Bayramı (Republic Day) 29 Ekim (29th October) tarihinde kutlanır.',
        hint: '29 Ekim bayramımız.',
      },
      {
        id: 5,
        question: 'Ece loves acting on stage and wearing costumes. Which club is best for her?',
        options: ['Chess club', 'Drama club', 'Robotics club', 'Gardening club'],
        correctAnswer: 1,
        explanation: 'Sahnede rol yapmak (acting on stage) tiyatro kulübü (Drama club) ile ilgilidir.',
        hint: 'Tiyatro ve sahne sanatı.',
      },
    ],
    worksheet: {
      readingTitle: 'My International School',
      readingPassage:
        'Hello! My name is Defne and I am a 5th-grade student at Cumhuriyet Secondary School. My school has a big library, a modern science lab, and a sunny garden. In my class, there are friends from different countries. Leo is from France, so he is French. Aiko is from Japan. Our favorite celebration is Children’s Day on the 23rd of April. After lessons, I join the robotics club!',
      exercises: [
        {
          partTitle: 'Bölüm A: Doğru / Yanlış (True / False)',
          instruction: 'Okuma parçasına göre cümlelerin karşısına True veya False yazın.',
          items: [
            { prompt: '1. Defne is in the 6th grade.', answer: 'False (She is a 5th-grade student.)' },
            { prompt: '2. Leo is French because he is from France.', answer: 'True' },
            { prompt: '3. Defne joins the drama club after lessons.', answer: 'False (She joins the robotics club.)' },
          ],
        },
        {
          partTitle: 'Bölüm B: Ülke ve Milliyet Eşleştirme',
          instruction: 'Boşlukları uygun ülke veya milliyetle tamamlayın.',
          items: [
            { prompt: '1. Türkiye -> ________', answer: 'Turkish' },
            { prompt: '2. ________ -> Spanish', answer: 'Spain' },
            { prompt: '3. Germany -> ________', answer: 'German' },
          ],
        },
      ],
      writingPrompt: 'Okulunu, müdürünü/öğretmenini ve katılmak istediğin kulübü anlatan 4 İngilizce cümle yaz.',
      writingModel:
        'My school name is Atatürk Secondary School. It has a big library and a sports hall. My favorite teacher is Ms. Elif. I want to join the English and drama club.',
    },
  },
  {
    id: 'cyd-theme-2',
    themeNumber: 2,
    title: 'Theme 2: Classroom Life',
    turkishTitle: 'Sınıf Kuralları, Dersler, Ders Programı ve Saatler',
    semester: 1,
    cefrLevel: 'A1.1',
    recommendedHours: '18 Ders Saati (ÇYD)',
    overview:
      'Sınıf içi yönergeler, sınıf eşyaları, okul dersleri, haftanın günleri, ders programı okuma ve İngilizce saat sorma/söyleme kalıpları.',
    kazanimlar: [
      { code: 'E.5.ÇYD.2.1', text: 'Sınıf içi yönergeleri ("Raise your hand", "Open your notebook") anlar ve uygular.' },
      { code: 'E.5.ÇYD.2.2', text: 'Haftalık ders programındaki günleri, dersleri ve ders saatlerini ifade eder.' },
      { code: 'E.5.ÇYD.2.3', text: 'Sınıf eşyalarına sahip olma durumunu "have got / has got" ile açıklar.' },
    ],
    vocabulary: [
      { word: 'timetable', phonetic: '/ˈtaɪmˌteɪ.bəl/', turkish: 'ders programı', partOfSpeech: 'noun', example: 'We have double English on Tuesday in our timetable.', exampleTr: 'Ders programımızda salı günü iki saat İngilizce var.' },
      { word: 'smart board', phonetic: '/smɑːt bɔːd/', turkish: 'akıllı tahta', partOfSpeech: 'noun', example: 'The teacher writes the words on the smart board.', exampleTr: 'Öğretmen kelimeleri akıllı tahtaya yazar.' },
      { word: 'dictionary', phonetic: '/ˈdɪk.ʃən.ər.i/', turkish: 'sözlük', partOfSpeech: 'noun', example: 'Look up new words in your dictionary.', exampleTr: 'Yeni kelimelere sözlüğünden bak.' },
      { word: 'pencil sharpener', phonetic: '/ˈpen.səl ˈʃɑː.pən.ər/', turkish: 'kalemtıraş', partOfSpeech: 'noun', example: 'Can I borrow your pencil sharpener?', exampleTr: 'Kalemtıraşını ödünç alabilir miyim?' },
      { word: 'raise your hand', phonetic: '/reɪz jɔː hænd/', turkish: 'el kaldırmak', partOfSpeech: 'phrase', example: 'Always raise your hand before speaking.', exampleTr: 'Konuşmadan önce her zaman elini kaldır.' },
      { word: 'borrow', phonetic: '/ˈbɒr.əʊ/', turkish: 'ödünç almak', partOfSpeech: 'verb', example: 'May I borrow your ruler, please?', exampleTr: 'Cetvelini ödünç alabilir miyim lütfen?' },
      { word: 'Social Studies', phonetic: '/ˈsəʊ.ʃəl ˈstʌd.iz/', turkish: 'Sosyal Bilgiler', partOfSpeech: 'noun', example: 'We learn history and maps in Social Studies.', exampleTr: 'Sosyal Bilgiler dersinde tarih ve harita öğreniriz.' },
      { word: 'Physical Education', phonetic: '/ˈfɪz.ɪ.kəl ˌedʒ.ʊˈkeɪ.ʃən/', turkish: 'Beden Eğitimi', partOfSpeech: 'noun', example: 'P.E. is my favorite lesson on Friday.', exampleTr: 'Beden Eğitimi cuma günkü en sevdiğim derstir.' },
      { word: 'half past', phonetic: '/hɑːf pɑːst/', turkish: 'buçuk', partOfSpeech: 'phrase', example: 'Our first lesson starts at half past eight.', exampleTr: 'İlk dersimiz sekiz buçukta başlar.' },
      { word: 'quarter past', phonetic: '/ˈkwɔː.tər pɑːst/', turkish: 'çeyrek geçe', partOfSpeech: 'phrase', example: 'It is a quarter past ten (10:15).', exampleTr: 'Saat onu çeyrek geçiyor.' },
      { word: 'quarter to', phonetic: '/ˈkwɔː.tər tuː/', turkish: 'çeyrek kala', partOfSpeech: 'phrase', example: 'The break finishes at a quarter to eleven (10:45).', exampleTr: 'Teneffüs on bire çeyrek kala biter.' },
      { word: 'break time', phonetic: '/breɪk taɪm/', turkish: 'teneffüs', partOfSpeech: 'noun', example: 'Let’s play chess during break time!', exampleTr: 'Teneffüste hadi satranç oynayalım!' },
    ],
    grammarNotes: [
      {
        title: 'Have got / Has got (Sahip Olma)',
        ruleTurkish: 'Çantamızda veya sınıfımızda bulunan eşyaları ya da o gün hangi dersimizin olduğunu anlatırken kullanılır.',
        formula: 'I / You / We / They + have got | He / She / It + has got',
        examples: [
          { en: 'I have got two notebooks and a blue ruler.', tr: 'İki defterim ve mavi bir cetvelim var.' },
          { en: 'Has Emre got a dictionary? Yes, he has.', tr: 'Emre’nin sözlüğü var mı? Evet, var.' },
        ],
        watchOut: 'Günlerden önce "on" (on Monday), saatlerden önce "at" (at nine o’clock) edatı kullanılır.',
      },
      {
        title: 'Telling the Time (Saatleri Söyleme)',
        ruleTurkish: 'Tam saatlerde "o’clock", buçukta "half past", çeyrek geçede "a quarter past", çeyrek kalada "a quarter to" kullanılır.',
        formula: 'It is + [minutes] past/to + [hour]',
        examples: [
          { en: '09:00 -> It is nine o’clock.', tr: 'Saat dokuz.' },
          { en: '08:30 -> It is half past eight.', tr: 'Saat sekiz buçuk.' },
          { en: '10:45 -> It is a quarter to eleven.', tr: 'Saat on bire çeyrek var.' },
        ],
        watchOut: '"quarter to" kullanırken bir SONRAKİ saati söylemeyi unutma (10:45 = quarter to ELEVEN)!',
      },
    ],
    dialogue: {
      title: 'Checking Tuesday Timetable',
      setting: 'Classroom 5-A before the morning bell',
      lines: [
        { speaker: 'Mert', en: 'Good morning, Zeynep! What time is it right now?', tr: 'Günaydın Zeynep! Şu an saat kaç?' },
        { speaker: 'Zeynep', en: 'It is twenty past eight. Our first class starts at half past eight.', tr: 'Sekizi yirmi geçiyor. İlk dersimiz sekiz buçukta başlıyor.' },
        { speaker: 'Mert', en: 'What classes have we got on Tuesday?', tr: 'Salı günü hangi derslerimiz var?' },
        { speaker: 'Zeynep', en: 'We have got Double English, Maths, and Science in the afternoon.', tr: 'Çift saat İngilizce, Matematik ve öğleden sonra Fen Bilimleri var.' },
        { speaker: 'Mert', en: 'Awesome! May I borrow your English dictionary for the first lesson?', tr: 'Harika! İlk ders için İngilizce sözlüğünü ödünç alabilir miyim?' },
        { speaker: 'Zeynep', en: 'Sure, here you are! Let’s sit at our desks.', tr: 'Elbette, buyur! Hadi sıralarımıza oturalım.' },
      ],
    },
    video: {
      title: '5. Sınıf ÇYD İngilizce — Theme 2: Classroom Life, Subjects & Time',
      youtubeId: 'xkWmyVFKLBw',
      duration: '15:30',
      instructor: 'EduWiki ÇYD ELT Ekibi',
      smartBoardSlides: [
        {
          heading: '1. Classroom Language (Sınıf Dili)',
          bullets: ['Raise your hand! (Elini kaldır)', 'May I come in? (İçeri girebilir miyim?)', 'Turn on the smart board. (Akıllı tahtayı aç.)'],
          spokenSample: 'Excuse me teacher, may I open the window? Yes, of course you may.',
        },
        {
          heading: '2. Dersler & Haftanın Günleri',
          bullets: ['Maths, Science, Turkish, Social Studies, Information Technology, Art, Music, P.E.', 'On Monday, On Wednesday, On Friday'],
          spokenSample: 'We have Information Technology on Thursday at a quarter past ten.',
        },
        {
          heading: '3. Saatleri Doğru Okuma',
          bullets: ['07:00 seven o’clock | 07:15 a quarter past seven | 07:30 half past seven | 07:45 a quarter to eight'],
          spokenSample: 'What time does your school start? It starts at half past eight.',
        },
      ],
    },
    quiz: [
      {
        id: 1,
        question: 'Look at the clock: **11:45**. How do you say this time in English?',
        options: ['It is a quarter past eleven', 'It is a quarter to twelve', 'It is half past eleven', 'It is twelve o’clock'],
        correctAnswer: 1,
        explanation: '11:45, on ikiye çeyrek var demektir: "It is a quarter to twelve."',
        hint: '"to" (kala) bir sonraki saate göre söylenir.',
      },
      {
        id: 2,
        question: 'Which preposition completes the sentence?\n"We have double Maths ______ Wednesday ______ nine o’clock."',
        options: ['at / on', 'in / at', 'on / at', 'on / in'],
        correctAnswer: 2,
        explanation: 'Günlerden önce "on", saatlerden önce "at" kullanılır.',
        hint: 'Gün -> on, Saat -> at.',
      },
      {
        id: 3,
        question: 'You forgot your eraser at home. What do you say politely to your deskmate?',
        options: ['Give me your eraser!', 'May I borrow your eraser?', 'Where is the canteen?', 'Raise your hand!'],
        correctAnswer: 1,
        explanation: 'Birinden nazikçe eşya ödünç isterken "May I borrow your ...?" kullanılır.',
        hint: 'Ödünç isteme kalıbı.',
      },
      {
        id: 4,
        question: '"My sister ______ got a colorful dictionary, and I ______ got two notebooks."',
        options: ['have / has', 'has / have', 'is / are', 'has / has'],
        correctAnswer: 1,
        explanation: '"My sister (she)" için "has got", "I" için "have got" kullanılır.',
        hint: 'Tekil 3. şahıs için has got.',
      },
      {
        id: 5,
        question: 'Which school subject involves coding, computers, and digital safety?',
        options: ['Art', 'Social Studies', 'Information Technology', 'Physical Education'],
        correctAnswer: 2,
        explanation: 'Kodlama ve bilgisayar dersinin adı "Information Technology (IT)"dir.',
        hint: 'Bilişim Teknolojileri dersinin İngilizcesi.',
      },
    ],
    worksheet: {
      readingTitle: 'Emir’s Wednesday Timetable',
      readingPassage:
        'Emir wakes up at 7:15 and arrives at school at 8:15. On Wednesday, his first lesson is English at 8:30. He loves learning new words with his dictionary. At 10:15, he has Science in the lab. After lunch break at 12:30, Emir has Art and Information Technology.',
      exercises: [
        {
          partTitle: 'Bölüm A: Saatleri Yazıyla Yazma',
          instruction: 'Verilen dijital saatleri İngilizce cümle olarak yazın.',
          items: [
            { prompt: '1. 07:15 ->', answer: 'It is a quarter past seven.' },
            { prompt: '2. 08:30 ->', answer: 'It is half past eight.' },
            { prompt: '3. 10:45 ->', answer: 'It is a quarter to eleven.' },
          ],
        },
      ],
      writingPrompt: 'En sevdiğin okul gününü, o günkü 3 dersini ve çantandaki eşyaları anlatan 4 cümle yaz.',
      writingModel:
        'My favorite school day is Friday. On Friday, I have English, Maths, and P.E. In my bag, I have got a dictionary, three notebooks, and a pencil case.',
    },
  },
  {
    id: 'cyd-theme-3',
    themeNumber: 3,
    title: 'Theme 3: Personal Life',
    turkishTitle: 'Fiziksel Özellikler, Kıyafetler ve Günlük Rutinler',
    semester: 1,
    cefrLevel: 'A1.1',
    recommendedHours: '18 Ders Saati (ÇYD)',
    overview:
      'Vücut bölümleri, dış görünüşü tarif etme, mevsimlere göre kıyafetler, günlük rutinler ve sıklık zarfları (always, usually, sometimes, never).',
    kazanimlar: [
      { code: 'E.5.ÇYD.3.1', text: 'İnsanların saç, göz, boy gibi fiziksel özelliklerini ve giydikleri kıyafetleri betimler.' },
      { code: 'E.5.ÇYD.3.2', text: 'Günlük rutinlerini ve alışkanlıklarını Geniş Zaman (Simple Present) ile sırasıyla anlatır.' },
      { code: 'E.5.ÇYD.3.3', text: 'Yeteneklerini "can / can’t" ve sıklık zarflarını kullanarak ifade eder.' },
    ],
    vocabulary: [
      { word: 'curly hair', phonetic: '/ˈkɜː.li heər/', turkish: 'kıvırcık saç', partOfSpeech: 'noun', example: 'Defne has got long curly hair.', exampleTr: 'Defne’nin uzun kıvırcık saçları var.' },
      { word: 'straight hair', phonetic: '/streɪt heər/', turkish: 'düz saç', partOfSpeech: 'noun', example: 'My brother has short straight hair.', exampleTr: 'Kardeşimin kısa düz saçları var.' },
      { word: 'hazel eyes', phonetic: '/ˈheɪ.zəl aɪz/', turkish: 'ela gözler', partOfSpeech: 'noun', example: 'She has got bright hazel eyes.', exampleTr: 'Parlak ela gözleri var.' },
      { word: 'wear glasses', phonetic: '/weər ˈɡlɑː.sɪz/', turkish: 'gözlük takmak', partOfSpeech: 'phrase', example: 'Ali wears glasses when he reads.', exampleTr: 'Ali kitap okurken gözlük takar.' },
      { word: 'hoodie', phonetic: '/ˈhʊd.i/', turkish: 'kapüşonlu sweatshirt', partOfSpeech: 'noun', example: 'I wear a warm hoodie in autumn.', exampleTr: 'Sonbaharda sıcak tutan bir kapüşonlu giyerim.' },
      { word: 'trainers', phonetic: '/ˈtreɪ.nərz/', turkish: 'spor ayakkabı', partOfSpeech: 'noun', example: 'Put on your trainers for the sports lesson.', exampleTr: 'Spor dersi için spor ayakkabılarını giy.' },
      { word: 'raincoat', phonetic: '/ˈreɪn.kəʊt/', turkish: 'yağmurluk', partOfSpeech: 'noun', example: 'Take your raincoat because it is rainy.', exampleTr: 'Yağmurlu olduğu için yağmurluğunu al.' },
      { word: 'brush teeth', phonetic: '/brʌʃ tiːθ/', turkish: 'diş fırçalamak', partOfSpeech: 'verb', example: 'I always brush my teeth before bed.', exampleTr: 'Uyumadan önce her zaman dişlerimi fırçalarım.' },
      { word: 'get dressed', phonetic: '/ɡet drest/', turkish: 'giyinmek', partOfSpeech: 'verb', example: 'He gets dressed at half past seven.', exampleTr: 'Saat yedi buçukta giyinir.' },
      { word: 'usually', phonetic: '/ˈjuː.ʒu.ə.li/', turkish: 'genellikle', partOfSpeech: 'phrase', example: 'We usually walk to school together.', exampleTr: 'Okula genellikle birlikte yürürüz.' },
      { word: 'sometimes', phonetic: '/ˈsʌm.taɪmz/', turkish: 'bazen', partOfSpeech: 'phrase', example: 'Sometimes I ride my bike in the park.', exampleTr: 'Bazen parkta bisiklet sürerim.' },
      { word: 'arrive home', phonetic: '/əˈraɪv həʊm/', turkish: 'eve varmak', partOfSpeech: 'verb', example: 'I arrive home at four o’clock.', exampleTr: 'Saat dörtte eve varırım.' },
    ],
    grammarNotes: [
      {
        title: 'Describing Appearance (Fiziksel Görünüş)',
        ruleTurkish: 'Boy ve genel yapı için "to be (am/is/are)", saç ve göz rengi için "have got / has got" kullanılır.',
        formula: 'He is tall and slim. | He has got short brown hair and green eyes.',
        examples: [
          { en: 'What does she look like? She is medium-height with wavy hair.', tr: 'Dış görünüşü nasıl? Orta boylu ve dalgalı saçlı.' },
          { en: 'He wears a blue jacket and white trainers.', tr: 'Mavi bir ceket ve beyaz spor ayakkabı giyer.' },
        ],
        watchOut: '"What does he look like?" dış görünüşü sorar; "What is he like?" karakter/kişilik sorar!',
      },
      {
        title: 'Adverbs of Frequency (Sıklık Zarfları)',
        ruleTurkish: 'Bir işi ne sıklıkta yaptığımızı gösterir: always (%100), usually (%80), often (%60), sometimes (%40), never (%0).',
        formula: 'Özne + [Sıklık Zarfı] + Fiil',
        examples: [
          { en: 'I always wash my hands before meals.', tr: 'Yemeklerden önce her zaman ellerimi yıkarım.' },
          { en: 'She never goes to bed late on school days.', tr: 'Okul günleri asla geç yatmaz.' },
        ],
        watchOut: '"never" zaten olumsuz anlam taşır; bu yüzden cümlede ayrıca "don’t / doesn’t" kullanılmaz!',
      },
    ],
    dialogue: {
      title: 'Getting Ready for a Rainy Morning',
      setting: 'At Home before School',
      lines: [
        { speaker: 'Mother', en: 'Good morning, Kerem! Did you brush your teeth and get dressed?', tr: 'Günaydın Kerem! Dişlerini fırçalayıp giyindin mi?' },
        { speaker: 'Kerem', en: 'Yes, Mum! I am wearing my school sweatshirt and black trainers.', tr: 'Evet anne! Okul sweatshirtümü ve siyah spor ayakkabılarımı giydim.' },
        { speaker: 'Mother', en: 'Don’t forget your yellow raincoat! Look outside, it is raining.', tr: 'Sarı yağmurluğunu unutma! Dışarı bak, yağmur yağıyor.' },
        { speaker: 'Kerem', en: 'Thanks, Mum! What time do you usually leave for work?', tr: 'Teşekkürler anne! İşe genellikle saat kaçta çıkıyorsun?' },
        { speaker: 'Mother', en: 'I usually leave at eight o’clock. Let’s have a quick breakfast first!', tr: 'Genellikle saat sekizde çıkıyorum. Önce hızlıca bir kahvaltı yapalım!' },
      ],
    },
    video: {
      title: '5. Sınıf ÇYD İngilizce — Theme 3: Personal Life & Daily Routines',
      youtubeId: 'laOK6rPzd0g',
      duration: '14:05',
      instructor: 'EduWiki ÇYD ELT Ekibi',
      smartBoardSlides: [
        {
          heading: '1. Describing People (Dış Görünüş)',
          bullets: ['Tall / Short / Medium-height', 'Curly / Wavy / Straight hair | Blue / Brown / Hazel eyes'],
          spokenSample: 'What does your best friend look like? She is tall and she has got long wavy hair.',
        },
        {
          heading: '2. Clothes for Different Seasons',
          bullets: ['Summer: T-shirt, shorts, sunglasses, cap', 'Winter / Rainy: Coat, scarf, gloves, boots, raincoat'],
          spokenSample: 'In winter, I always wear my warm coat, scarf, and boots.',
        },
        {
          heading: '3. Daily Routine Sequencing',
          bullets: ['First, I wake up. Then, I have breakfast. After school, I do homework.'],
          spokenSample: 'I always wake up at seven o’clock and never skip breakfast.',
        },
      ],
    },
    quiz: [
      {
        id: 1,
        question: 'A: "What does your English teacher look like?"\nB: "______"',
        options: ['She likes reading books.', 'She is tall with curly brown hair.', 'She is from Ankara.', 'She teaches at 9 o’clock.'],
        correctAnswer: 1,
        explanation: '"What does she look like?" dış görünüşü sorar.',
        hint: 'Fiziksel özellik anlatan cevabı seç.',
      },
      {
        id: 2,
        question: 'It is snowing heavily outside. Which clothes should you wear?',
        options: ['Shorts and sandals', 'T-shirt and sunglasses', 'Coat, scarf, and boots', 'Swimsuit and flip-flops'],
        correctAnswer: 2,
        explanation: 'Karlı havada mont (coat), atkı (scarf) ve bot (boots) giyilir.',
        hint: 'Kışlık sıcak tutan kıyafetler.',
      },
      {
        id: 3,
        question: 'Choose the grammatically correct sentence:',
        options: ['He never doesn’t eat fast food.', 'He never eats fast food.', 'He always eat fast food.', 'He don’t brush his teeth.'],
        correctAnswer: 1,
        explanation: '"never" olumlu fiille kullanılır ve 3. tekil şahısta fiile -s gelir ("eats").',
        hint: '"never" ile birlikte "doesn’t" kullanılmaz.',
      },
      {
        id: 4,
        question: '"First, I wake up. ______ I wash my face and brush my teeth."',
        options: ['Never', 'Then', 'But', 'Because'],
        correctAnswer: 1,
        explanation: 'Olayları sıralarken "First"ten sonra "Then" (sonra) kullanılır.',
        hint: 'Sıralama bağlacı.',
      },
      {
        id: 5,
        question: 'Which item do you wear on your feet during P.E. (Sports) class?',
        options: ['Glasses', 'Raincoat', 'Trainers', 'Scarf'],
        correctAnswer: 2,
        explanation: 'Beden eğitimi dersinde spor ayakkabı (trainers / sneakers) giyilir.',
        hint: 'Ayakkabı türü.',
      },
    ],
    worksheet: {
      readingTitle: 'Asya’s Healthy Routine',
      readingPassage:
        'Asya is ten years old. She is medium-height and has got straight black hair and brown eyes. She always wakes up at 7:00 a.m. After brushing her teeth, she puts on her blue hoodie and white trainers. She usually walks to school with her best friend. In the evenings, she sometimes plays chess with her brother and always sleeps at 9:30 p.m.',
      exercises: [
        {
          partTitle: 'Bölüm A: Soruları Cevaplayın',
          instruction: 'Metne göre kısa tam cümlelerle cevap verin.',
          items: [
            { prompt: '1. What does Asya look like?', answer: 'She is medium-height with straight black hair and brown eyes.' },
            { prompt: '2. What time does she wake up?', answer: 'She wakes up at 7:00 a.m.' },
            { prompt: '3. What does she wear to school?', answer: 'She wears a blue hoodie and white trainers.' },
          ],
        },
      ],
      writingPrompt: 'Kendi fiziksel görünüşünü ve sabah rutinini anlatan 4 cümle yaz.',
      writingModel:
        'I am short with wavy brown hair and hazel eyes. I always wake up at half past seven. Then, I brush my teeth and wear my school uniform. I usually go to school by bus.',
    },
  },
  {
    id: 'cyd-theme-4',
    themeNumber: 4,
    title: 'Theme 4: Family Life',
    turkishTitle: 'Aile Bireyleri, Aile Rutinleri ve Ortak Hobiler',
    semester: 1,
    cefrLevel: 'A1.1',
    recommendedHours: '18 Ders Saati (ÇYD)',
    overview:
      'Geniş aile üyeleri, meslekler, aile bireylerinin günlük ve hafta sonu rutinleri, 3. tekil şahısta Geniş Zaman ve iyelik sıfatları.',
    kazanimlar: [
      { code: 'E.5.ÇYD.4.1', text: 'Aile bireylerini, akrabalarını ve mesleklerini tanıtır.' },
      { code: 'E.5.ÇYD.4.2', text: 'Aile üyelerinin günlük rutinlerini ve hobilerini "he / she" öznesiyle (-s/-es) doğru kurar.' },
      { code: 'E.5.ÇYD.4.3', text: 'Aile içi görev paylaşımını ve hafta sonu etkinliklerini sözlü olarak anlatır.' },
    ],
    vocabulary: [
      { word: 'cousin', phonetic: '/ˈkʌz.ən/', turkish: 'kuzen', partOfSpeech: 'noun', example: 'My cousin Efe visits us every Sunday.', exampleTr: 'Kuzenim Efe her pazar bizi ziyaret eder.' },
      { word: 'aunt', phonetic: '/ɑːnt/', turkish: 'teyze / hala', partOfSpeech: 'noun', example: 'My aunt is a helpful vet.', exampleTr: 'Teyzem yardımsever bir veterinerdir.' },
      { word: 'uncle', phonetic: '/ˈʌŋ.kəl/', turkish: 'amca / dayı', partOfSpeech: 'noun', example: 'My uncle lives in İzmir.', exampleTr: 'Amcam İzmir’de yaşar.' },
      { word: 'grandparents', phonetic: '/ˈɡræn.peə.rənts/', turkish: 'büyükanne ve büyükbaba', partOfSpeech: 'noun', example: 'We have dinner with our grandparents on Saturdays.', exampleTr: 'Cumartesi günleri büyükannem ve büyükbabamla akşam yemeği yeriz.' },
      { word: 'prepare breakfast', phonetic: '/prɪˈpeər ˈbrek.fəst/', turkish: 'kahvaltı hazırlamak', partOfSpeech: 'phrase', example: 'My dad prepares breakfast on weekends.', exampleTr: 'Hafta sonları babam kahvaltı hazırlar.' },
      { word: 'water the plants', phonetic: '/ˈwɔː.tər ðə plɑːnts/', turkish: 'bitkileri sulamak', partOfSpeech: 'phrase', example: 'My grandmother waters the plants every morning.', exampleTr: 'Büyükannem her sabah bitkileri sular.' },
      { word: 'set the table', phonetic: '/set ðə ˈteɪ.bəl/', turkish: 'sofrayı kurmak', partOfSpeech: 'phrase', example: 'I help my parents set the table.', exampleTr: 'Anne babama sofrayı kurmakta yardım ederim.' },
      { word: 'board game', phonetic: '/bɔːd ɡeɪm/', turkish: 'kutu / masa oyunu', partOfSpeech: 'noun', example: 'Our family loves playing board games together.', exampleTr: 'Ailemiz birlikte kutu oyunları oynamayı çok sever.' },
      { word: 'tidy up', phonetic: '/ˈtaɪ.di ʌp/', turkish: 'ortalığı toplamak', partOfSpeech: 'verb', example: 'We tidy up our living room together.', exampleTr: 'Oturma odamızı birlikte toplarız.' },
      { word: 'picnic', phonetic: '/ˈpɪk.nɪk/', turkish: 'piknik', partOfSpeech: 'noun', example: 'They go on a picnic in spring.', exampleTr: 'İlkbaharda pikniğe giderler.' },
      { word: 'engineer', phonetic: '/ˌen.dʒɪˈnɪər/', turkish: 'mühendis', partOfSpeech: 'noun', example: 'Her mother works as a software engineer.', exampleTr: 'Annesi yazılım mühendisi olarak çalışır.' },
      { word: 'helpful', phonetic: '/ˈhelp.fəl/', turkish: 'yardımsever', partOfSpeech: 'adjective', example: 'Everyone in my family is kind and helpful.', exampleTr: 'Ailemdeki herkes nazik ve yardımseverdir.' },
    ],
    grammarNotes: [
      {
        title: 'Simple Present Tense with He / She / It (-s, -es, -ies)',
        ruleTurkish: 'Ailemizdeki tek bir kişiden (my mother, my dad, my sister) bahsederken fiilin sonuna -s / -es / -ies eklenir.',
        formula: 'He / She + Verb(-s/-es) | Olumsuz: doesn’t + Verb₁ | Soru: Does he/she + Verb₁?',
        examples: [
          { en: 'My father cooks delicious soup.', tr: 'Babam lezzetli çorba pişirir.' },
          { en: 'My sister watches documentaries, but she doesn’t watch horror movies.', tr: 'Kız kardeşim belgesel izler ama korku filmi izlemez.' },
        ],
        watchOut: 'Cümlede "doesn’t" veya "Does" varsa fiildeki "-s" takısı DÜŞER!',
      },
      {
        title: 'Possessive ’s (Aitlik Eki)',
        ruleTurkish: 'İsimlerin sonuna getirilen (’s) "-ın / -in" anlamı katar.',
        formula: 'İsim + ’s + Eşya / Kişi',
        examples: [
          { en: 'This is Elif’s bicycle.', tr: 'Bu Elif’in bisikletidir.' },
          { en: 'My uncle’s hobby is photography.', tr: 'Amcamın hobisi fotoğrafçılıktır.' },
        ],
        watchOut: 'Kelime "he’s (he is)" ile karışmasın; burada bir eşya veya aile bağı anlatılır.',
      },
    ],
    dialogue: {
      title: 'Weekend Chores & Family Fun',
      setting: 'Weekend Morning in the Living Room',
      lines: [
        { speaker: 'Teacher', en: 'Kerem, what does your family usually do on Sunday mornings?', tr: 'Kerem, ailen pazar sabahları genellikle ne yapar?' },
        { speaker: 'Kerem', en: 'My dad prepares a big Turkish breakfast and my mum makes tea.', tr: 'Babam büyük bir Türk kahvaltısı hazırlar ve annem çay demler.' },
        { speaker: 'Teacher', en: 'Do you help them at home?', tr: 'Evde onlara yardım eder misin?' },
        { speaker: 'Kerem', en: 'Yes, I always set the table and water the plants on the balcony.', tr: 'Evet, her zaman sofrayı kurarım ve balkondaki bitkileri sularım.' },
        { speaker: 'Teacher', en: 'That is wonderful! What do you do in the afternoon?', tr: 'Bu harika! Öğleden sonra ne yaparsınız?' },
        { speaker: 'Kerem', en: 'My aunt and cousin visit us, and we play board games together!', tr: 'Teyzem ve kuzenim bizi ziyaret eder, birlikte kutu oyunları oynarız!' },
      ],
    },
    video: {
      title: '5. Sınıf ÇYD İngilizce — Theme 4: Family Life & Third Person -s',
      youtubeId: 'H6g_TGkfyhM',
      duration: '13:50',
      instructor: 'EduWiki ÇYD ELT Ekibi',
      smartBoardSlides: [
        {
          heading: '1. Family Tree & Relatives',
          bullets: ['Parents (Anne-Baba), Grandparents (Büyükanne-Büyükbaba)', 'Aunt (Teyze/Hala), Uncle (Amca/Dayı), Cousin (Kuzen)'],
          spokenSample: 'My aunt is a doctor and my cousin is in the fifth grade just like me.',
        },
        {
          heading: '2. He / She / It Kuralı (-s / -es / -ies)',
          bullets: ['cook -> cooks | watch -> watches | study -> studies | go -> goes', 'Does your brother play chess? No, he doesn’t.'],
          spokenSample: 'My sister studies English every evening and helps me with my homework.',
        },
      ],
    },
    quiz: [
      {
        id: 1,
        question: 'My mother’s brother is my ______.',
        options: ['aunt', 'cousin', 'uncle', 'grandfather'],
        correctAnswer: 2,
        explanation: 'Annenin erkek kardeşi (dayı) veya babanın erkek kardeşi (amca) "uncle"dır.',
        hint: 'Amca / Dayı kelimesi.',
      },
      {
        id: 2,
        question: '"My little brother ______ cartoons after dinner, but he ______ watch the news."',
        options: ['watch / don’t', 'watches / doesn’t', 'watches / don’t', 'watch / doesn’t'],
        correctAnswer: 1,
        explanation: '"My little brother (he)" olumlu cümlede -es alır (watches), olumsuzda "doesn’t" kullanılır.',
        hint: 'Tekil 3. şahıs kuralı.',
      },
      {
        id: 3,
        question: 'Which chore is about putting plates, forks, and glasses before eating?',
        options: ['Water the plants', 'Set the table', 'Brush teeth', 'Do origami'],
        correctAnswer: 1,
        explanation: 'Yemekten önce tabak ve çatal koymak sofrayı kurmaktır (Set the table).',
        hint: 'Sofra hazırlığı.',
      },
      {
        id: 4,
        question: '"______ your father go jogging on Sunday mornings?" — "Yes, he ______."',
        options: ['Do / do', 'Is / is', 'Does / does', 'Has / has'],
        correctAnswer: 2,
        explanation: 'Fiil içeren Geniş Zaman sorusunda "your father (he)" için "Does" kullanılır.',
        hint: 'Fiil "go" olduğu için Does ile sorulur.',
      },
      {
        id: 5,
        question: 'Choose the correct possessive sentence:',
        options: ['This is my cousins room.', 'This is my cousin’s room.', 'This is my cousin room.', 'This is room my cousin.'],
        correctAnswer: 1,
        explanation: 'Aitlik bildirmek için isimden sonra kesme ve s (’s) konur: cousin’s room.',
        hint: 'Kesme işaretli aitlik eki.',
      },
    ],
    worksheet: {
      readingTitle: 'Sunday at the Yılmaz Family',
      readingPassage:
        'Every Sunday, the Yılmaz family spends time together. Mr. Yılmaz gets up early and buys fresh bread from the bakery. Mrs. Yılmaz waters the flowers in the garden. Their daughter Elif sets the breakfast table. In the evening, Elif’s grandparents come over, and everyone drinks tea and plays a fun word board game.',
      exercises: [
        {
          partTitle: 'Bölüm A: Fiilleri Doğru Biçimde Tamamlayın',
          instruction: 'Parantez içindeki fiilleri Geniş Zamana göre (-s/-es) yazın.',
          items: [
            { prompt: '1. My aunt ________ (teach) Music at a secondary school.', answer: 'teaches' },
            { prompt: '2. Does your uncle ________ (live) in Ankara?', answer: 'live' },
            { prompt: '3. My cousin ________ (study) hard for her exams.', answer: 'studies' },
          ],
        },
      ],
      writingPrompt: 'Ailenden iki kişiyi (ör. annen ve baban/kardeşin), mesleklerini ve hafta sonu rutinlerini 4 cümleyle yaz.',
      writingModel:
        'My mother is an engineer and she loves reading novels. My father is a teacher and he prepares breakfast on Sundays. My sister plays the guitar in her free time. We often go on a picnic together.',
    },
  },
  {
    id: 'cyd-theme-5',
    themeNumber: 5,
    title: 'Theme 5: Life in the Neighbourhood & City',
    turkishTitle: 'Mahalle ve Şehir Yaşamı, Yerler, Ev Tipleri ve Yön Tarifi',
    semester: 2,
    cefrLevel: 'A1.2',
    recommendedHours: '18 Ders Saati (ÇYD)',
    overview:
      'Mahalledeki ve şehirdeki mekânlar, eğlence alanları, farklı ev tipleri (detached house, apartment flat, cottage), yer edatları ve yol tarifi verme.',
    kazanimlar: [
      { code: 'E.5.ÇYD.5.1', text: 'Mahalle ve şehirdeki kamu binalarını, parkları ve yaşam alanlarını İngilizce tanımlar.' },
      { code: 'E.5.ÇYD.5.2', text: 'Harita üzerinde yer edatlarını (between, opposite, next to) kullanarak konum bildirir.' },
      { code: 'E.5.ÇYD.5.3', text: 'Bir yerin adresini/yolunu kibarca sorar ve adım adım yön tarifi yapar.' },
    ],
    vocabulary: [
      { word: 'neighbourhood', phonetic: '/ˈneɪ.bə.hʊd/', turkish: 'mahalle / semt', partOfSpeech: 'noun', example: 'Our neighbourhood is quiet and green.', exampleTr: 'Mahallemiz sakin ve yeşildir.' },
      { word: 'amusement park', phonetic: '/əˈmjuːz.mənt pɑːk/', turkish: 'lunapark', partOfSpeech: 'noun', example: 'Children love riding the Ferris wheel at the amusement park.', exampleTr: 'Çocuklar lunaparkta dönme dolaba binmeyi sever.' },
      { word: 'museum', phonetic: '/mjuːˈziː.əm/', turkish: 'müze', partOfSpeech: 'noun', example: 'We visited the Anatolian Civilizations Museum.', exampleTr: 'Anadolu Medeniyetleri Müzesini ziyaret ettik.' },
      { word: 'pharmacy', phonetic: '/ˈfɑː.mə.si/', turkish: 'eczane', partOfSpeech: 'noun', example: 'The pharmacy is opposite the hospital.', exampleTr: 'Eczane hastanenin karşısındadır.' },
      { word: 'detached house', phonetic: '/dɪˈtætʃt haʊs/', turkish: 'müstakil ev', partOfSpeech: 'noun', example: 'My grandparents live in a detached house with a garden.', exampleTr: 'Büyükannemler bahçeli müstakil bir evde yaşar.' },
      { word: 'apartment flat', phonetic: '/əˈpɑːt.mənt flæt/', turkish: 'apartman dairesi', partOfSpeech: 'noun', example: 'We live in an apartment flat on the fifth floor.', exampleTr: 'Beşinci kattaki bir apartman dairesinde yaşıyoruz.' },
      { word: 'opposite', phonetic: '/ˈɒp.ə.zɪt/', turkish: 'karşısında', partOfSpeech: 'preposition', example: 'The bakery is opposite the bus stop.', exampleTr: 'Fırın otobüs durağının karşısındadır.' },
      { word: 'between', phonetic: '/bɪˈtwiːn/', turkish: 'arasında', partOfSpeech: 'preposition', example: 'The bookshop is between the cafe and the bank.', exampleTr: 'Kitapçı kafe ile bankanın arasındadır.' },
      { word: 'next to', phonetic: '/nekst tuː/', turkish: 'bitişiğinde / yanında', partOfSpeech: 'preposition', example: 'The post office is next to the police station.', exampleTr: 'Postane karakolun yanındadır.' },
      { word: 'go straight ahead', phonetic: '/ɡəʊ streɪt əˈhed/', turkish: 'dümdüz gitmek', partOfSpeech: 'phrase', example: 'Go straight ahead and cross the street.', exampleTr: 'Dümdüz git ve karşıdan karşıya geç.' },
      { word: 'turn left', phonetic: '/tɜːn left/', turkish: 'sola dönmek', partOfSpeech: 'phrase', example: 'Turn left into Atatürk Street.', exampleTr: 'Atatürk Caddesine sola dön.' },
      { word: 'on the corner', phonetic: '/ɒn ðə ˈkɔː.nər/', turkish: 'köşede', partOfSpeech: 'phrase', example: 'The florist is on the corner of the street.', exampleTr: 'Çiçekçi sokağın köşesinde.' },
    ],
    grammarNotes: [
      {
        title: 'There is / There are (Mahallemizde Neler Var?)',
        ruleTurkish: 'Tek bir yerden bahsederken "There is", birden fazla yerden bahsederken "There are" kullanılır.',
        formula: 'There is a museum. | There are two parks. | Is there a library nearby?',
        examples: [
          { en: 'There is a big playground near my apartment.', tr: 'Apartmanımın yakınında büyük bir oyun parkı var.' },
          { en: 'Are there any bookshops in this street? Yes, there are two.', tr: 'Bu sokakta hiç kitapçı var mı? Evet, iki tane var.' },
        ],
        watchOut: 'Sayılabilen tekil isimlerden önce "a / an" unutulmamalıdır.',
      },
      {
        title: 'Asking for & Giving Directions (Yol Tarifi)',
        ruleTurkish: '"Excuse me, how can I get to the...?" veya "Where is the...?" ile yol sorulur; emir kipleriyle yön verilir.',
        formula: 'Go straight ahead -> Turn left / Turn right -> Take the second right -> It is on your left.',
        examples: [
          { en: 'Excuse me, how can I get to the train station?', tr: 'Affedersiniz, tren istasyonuna nasıl gidebilirim?' },
          { en: 'Go straight ahead, turn right at the traffic lights. It is opposite the bank.', tr: 'Dümdüz gidin, trafik ışıklarından sağa dönün. Bankanın karşısında.' },
        ],
        watchOut: '"between" mutlaka İKİ yer arasında kullanılır ("between A and B").',
      },
    ],
    dialogue: {
      title: 'Finding the City Library',
      setting: 'At the Town Square Map Board',
      lines: [
        { speaker: 'Tourist', en: 'Excuse me! Is there a public library in this neighbourhood?', tr: 'Affedersiniz! Bu mahallede halk kütüphanesi var mı?' },
        { speaker: 'Defne', en: 'Yes, there is! It is very close to here.', tr: 'Evet, var! Buraya çok yakın.' },
        { speaker: 'Tourist', en: 'How can I get there?', tr: 'Oraya nasıl gidebilirim?' },
        { speaker: 'Defne', en: 'Go straight ahead along Cumhuriyet Street. Take the first turning on the left.', tr: 'Cumhuriyet Caddesi boyunca dümdüz gidin. İlk soldan dönün.' },
        { speaker: 'Defne', en: 'The library is between the museum and the post office, opposite the park.', tr: 'Kütüphane müze ile postanenin arasında, parkın karşısındadır.' },
        { speaker: 'Tourist', en: 'Thank you so much! Have a nice day.', tr: 'Çok teşekkür ederim! İyi günler.' },
      ],
    },
    video: {
      title: '5. Sınıf ÇYD İngilizce — Theme 5: City, Houses & Directions',
      youtubeId: 'EMBeSItnO08',
      duration: '15:10',
      instructor: 'EduWiki ÇYD ELT Ekibi',
      smartBoardSlides: [
        {
          heading: '1. Places in Our City & Neighbourhood',
          bullets: ['Bakery (Fırın), Pharmacy (Eczane), Museum (Müze), Amusement Park (Lunapark)', 'Detached house (Müstakil ev), Apartment flat (Apartman dairesi), Cottage (Kulübe/Köy evi)'],
          spokenSample: 'In my neighbourhood, there is a cozy bakery and a green park opposite our apartment.',
        },
        {
          heading: '2. Prepositions of Place',
          bullets: ['In front of (önünde), Behind (arkasında), Between (arasında), Opposite (karşısında), Next to (yanında)'],
          spokenSample: 'The pharmacy is between the supermarket and the bank.',
        },
      ],
    },
    quiz: [
      {
        id: 1,
        question: '"The hospital is ______ the pharmacy ______ the fire station."',
        options: ['next / to', 'between / and', 'opposite / to', 'behind / and'],
        correctAnswer: 1,
        explanation: 'İki yerin arasında demek için "between ... and ..." kalıbı kullanılır.',
        hint: 'İki nokta arasında bağlantı.',
      },
      {
        id: 2,
        question: 'Where do people go to see old historical objects and statues?',
        options: ['Bakery', 'Museum', 'Toy shop', 'Greengrocer'],
        correctAnswer: 1,
        explanation: 'Tarihi eserler müzede (Museum) sergilenir.',
        hint: 'Tarihi sergilerin yapıldığı yer.',
      },
      {
        id: 3,
        question: 'Which house type stands alone with its own garden and has no shared walls with neighbours?',
        options: ['Skyscraper', 'Detached house', 'Classroom', 'Bus stop'],
        correctAnswer: 1,
        explanation: 'Kendi bahçesi olan tek başına bağımsız eve müstakil ev (Detached house) denir.',
        hint: 'Müstakil ev.',
      },
      {
        id: 4,
        question: 'Complete the direction:\n"Go straight ______, and ______ right at the corner."',
        options: ['left / go', 'ahead / turn', 'opposite / turn', 'next / look'],
        correctAnswer: 1,
        explanation: 'Doğru kalıplar "Go straight ahead" ve "turn right" şeklindedir.',
        hint: 'Dümdüz git ve sağa dön.',
      },
      {
        id: 5,
        question: '"______ there any parks near your house?" — "Yes, there ______ one big park."',
        options: ['Is / are', 'Are / is', 'Do / does', 'Have / has'],
        correctAnswer: 1,
        explanation: 'Çoğul soruda "Are there any parks?", tekil cevapta "there is one big park" kullanılır.',
        hint: '"parks" çoğul, "one park" tekil.',
      },
    ],
    worksheet: {
      readingTitle: 'Green Valley Neighbourhood',
      readingPassage:
        'Welcome to Green Valley! It is a peaceful neighbourhood. There are many trees and a big playground in the center. Opposite the playground, there is a small bookshop and a bakery. Most families live in colourful detached houses, while some live in modern apartment flats near the train station.',
      exercises: [
        {
          partTitle: 'Bölüm A: Yer Tanımlama',
          instruction: 'Açıklamaya uygun mekân adını yazın.',
          items: [
            { prompt: '1. You buy medicine here: ________', answer: 'Pharmacy / Chemist' },
            { prompt: '2. You send letters and parcels here: ________', answer: 'Post office' },
            { prompt: '3. You buy fresh bread and bagels here: ________', answer: 'Bakery' },
          ],
        },
      ],
      writingPrompt: 'Kendi mahalleni ve evinin çevresindeki 3 yeri yer edatları kullanarak tarif et.',
      writingModel:
        'I live in an apartment flat in Yıldız Neighbourhood. Opposite our building, there is a primary school. The grocery is next to the pharmacy, and the park is behind the library.',
    },
  },
  {
    id: 'cyd-theme-6',
    themeNumber: 6,
    title: 'Theme 6: Life in the World',
    turkishTitle: 'Dünya Mutfakları, Gıdalar, Restoranda Sipariş ve Kültürler',
    semester: 2,
    cefrLevel: 'A1.2',
    recommendedHours: '18 Ders Saati (ÇYD)',
    overview:
      'Dünya ülkelerinden yiyecek ve içecekler, sağlıklı beslenme, restoran menüsü okuma ve restoranda kibarca sipariş verme diyalogları.',
    kazanimlar: [
      { code: 'E.5.ÇYD.6.1', text: 'Temel yiyecek, içecek ve dünya mutfağı yemeklerini tanır.' },
      { code: 'E.5.ÇYD.6.2', text: 'Sayılabilen ve sayılamayan yiyeceklerde "some, any, a/an" yapılarını doğru kullanır.' },
      { code: 'E.5.ÇYD.6.3', text: 'Restoran veya kafede "Would you like...?" / "I’d like..." kalıplarıyla sipariş verir.' },
    ],
    vocabulary: [
      { word: 'traditional dish', phonetic: '/trəˈdɪʃ.ən.əl dɪʃ/', turkish: 'geleneksel yemek', partOfSpeech: 'noun', example: 'Mantı is a famous traditional dish in Türkiye.', exampleTr: 'Mantı Türkiye’de ünlü bir geleneksel yemektir.' },
      { word: 'appetizer', phonetic: '/ˈæp.ɪ.taɪ.zər/', turkish: 'başlangıç / meze', partOfSpeech: 'noun', example: 'Would you like lentil soup as an appetizer?', exampleTr: 'Başlangıç olarak mercimek çorbası ister misiniz?' },
      { word: 'main course', phonetic: '/meɪn kɔːs/', turkish: 'ana yemek', partOfSpeech: 'noun', example: 'For the main course, I would like grilled chicken.', exampleTr: 'Ana yemek olarak ızgara tavuk istiyorum.' },
      { word: 'dessert', phonetic: '/dɪˈzɜːt/', turkish: 'tatlı', partOfSpeech: 'noun', example: 'Baklava is my favorite dessert.', exampleTr: 'Baklava en sevdiğim tatlıdır.' },
      { word: 'beverage', phonetic: '/ˈbev.ər.ɪdʒ/', turkish: 'içecek', partOfSpeech: 'noun', example: 'Fresh lemonade is a healthy beverage.', exampleTr: 'Taze limonata sağlıklı bir içecektir.' },
      { word: 'waiter', phonetic: '/ˈweɪ.tər/', turkish: 'garson', partOfSpeech: 'noun', example: 'The waiter brings the menu politely.', exampleTr: 'Garson menüyü kibarca getirir.' },
      { word: 'delicious', phonetic: '/dɪˈlɪʃ.əs/', turkish: 'lezzetli', partOfSpeech: 'adjective', example: 'This homemade pizza tastes delicious!', exampleTr: 'Bu ev yapımı pizzanın tadı çok lezzetli!' },
      { word: 'nutritious', phonetic: '/njuːˈtrɪʃ.əs/', turkish: 'besleyici', partOfSpeech: 'adjective', example: 'Olive oil, yogurt, and walnuts are nutritious.', exampleTr: 'Zeytinyağı, yoğurt ve ceviz besleyicidir.' },
      { word: 'olive oil', phonetic: '/ˈɒl.ɪv ɔɪl/', turkish: 'zeytinyağı', partOfSpeech: 'noun', example: 'Mediterranean food uses healthy olive oil.', exampleTr: 'Akdeniz yemekleri sağlıklı zeytinyağı kullanır.' },
      { word: 'bill', phonetic: '/bɪl/', turkish: 'hesap (restoran)', partOfSpeech: 'noun', example: 'Excuse me, can we have the bill, please?', exampleTr: 'Affedersiniz, hesabı alabilir miyiz lütfen?' },
      { word: 'order', phonetic: '/ˈɔː.dər/', turkish: 'sipariş vermek', partOfSpeech: 'verb', example: 'Are you ready to order now?', exampleTr: 'Şimdi sipariş vermeye hazır mısınız?' },
      { word: 'spicy', phonetic: '/ˈspaɪ.si/', turkish: 'baharatlı / acılı', partOfSpeech: 'adjective', example: 'Indian curry can be very spicy.', exampleTr: 'Hint körisi çok baharatlı olabilir.' },
    ],
    grammarNotes: [
      {
        title: 'Some / Any / A / An (Miktar Belirteçleri)',
        ruleTurkish: 'Olumlu cümlelerde "some" (biraz/birkaç), olumsuz ve soru cümlelerinde "any" (hiç) kullanılır. Tekil sayılabilenlerde "a/an" gelir.',
        formula: 'There is some cheese. | Is there any juice? | I have an apple.',
        examples: [
          { en: 'We have got some olives and tomatoes for breakfast.', tr: 'Kahvaltı için biraz zeytin ve domatesimiz var.' },
          { en: 'There isn’t any butter left in the fridge.', tr: 'Buzdolabında hiç tereyağı kalmadı.' },
        ],
        watchOut: 'Kibar teklif ve ricalarda soru cümlesi olsa bile "some" kullanılır: "Would you like some tea?"',
      },
      {
        title: 'Ordering Food Politely (Restoranda Sipariş)',
        ruleTurkish: 'İstek bildirirken "I would like... (I’d like...)" veya "Can I have...?" kullanılır.',
        formula: 'Waiter: What would you like? -> Customer: I’d like..., please.',
        examples: [
          { en: 'Waiter: Would you like anything to drink?', tr: 'Garson: İçecek bir şey ister misiniz?' },
          { en: 'Guest: Yes, I’d like a glass of fresh orange juice, please.', tr: 'Misafir: Evet, bir bardak taze portakal suyu istiyorum lütfen.' },
        ],
        watchOut: 'Tatlı "dessert" (iki s ile), çöl ise "desert" (tek s ile) yazılır; karıştırmayalım!',
      },
    ],
    dialogue: {
      title: 'At the World Kitchen Restaurant',
      setting: 'Family Dinner at a Restaurant',
      lines: [
        { speaker: 'Waiter', en: 'Good evening! Welcome to World Kitchen. Are you ready to order?', tr: 'İyi akşamlar! Dünya Mutfağına hoş geldiniz. Sipariş vermeye hazır mısınız?' },
        { speaker: 'Elif', en: 'Yes, please. I’d like a bowl of tomato soup as an appetizer.', tr: 'Evet lütfen. Başlangıç olarak bir kâse domates çorbası istiyorum.' },
        { speaker: 'Waiter', en: 'Sure! What would you like for the main course?', tr: 'Elbette! Ana yemek olarak ne istersiniz?' },
        { speaker: 'Elif', en: 'I’d like grilled fish with some green salad, please.', tr: 'Biraz yeşil salata ile ızgara balık istiyorum lütfen.' },
        { speaker: 'Waiter', en: 'Would you like any dessert or beverage?', tr: 'Tatlı veya içecek ister misiniz?' },
        { speaker: 'Elif', en: 'Just a bottle of water, thank you!', tr: 'Sadece bir şişe su, teşekkürler!' },
      ],
    },
    video: {
      title: '5. Sınıf ÇYD İngilizce — Theme 6: Life in the World & Ordering Food',
      youtubeId: '66Q5MopruEo',
      duration: '14:40',
      instructor: 'EduWiki ÇYD ELT Ekibi',
      smartBoardSlides: [
        {
          heading: '1. World Cuisines (Dünya Mutfakları)',
          bullets: ['Türkiye: Kebap, Mantı, Baklava | Italy: Pizza, Pasta', 'Japan: Sushi | Mexico: Taco | France: Croissant'],
          spokenSample: 'Every country has delicious traditional dishes. Turkish breakfast is rich and nutritious.',
        },
        {
          heading: '2. Menu Parts & Restaurant Phrases',
          bullets: ['Appetizers -> Main Courses -> Desserts -> Beverages', 'Are you ready to order? / I’d like... / Can I have the bill?'],
          spokenSample: 'Would you like some apple juice? Yes, please. That sounds refreshing!',
        },
      ],
    },
    quiz: [
      {
        id: 1,
        question: 'Waiter: "______?"\nCustomer: "Yes, I’d like grilled meatballs and ayran, please."',
        options: ['Where are you from', 'What would you like to eat', 'What time is it', 'How old are you'],
        correctAnswer: 1,
        explanation: 'Restoranda ne yemek istediğini kibarca sormak için "What would you like to eat?" kullanılır.',
        hint: 'Sipariş sorusu.',
      },
      {
        id: 2,
        question: '"Would you like ______ lemonade?" — "Yes, please. Just a little."',
        options: ['any', 'some', 'many', 'a'],
        correctAnswer: 1,
        explanation: 'Kibar teklif sorularında "some" kullanılır ("Would you like some...?").',
        hint: 'Teklif cümlesinde istisna kuralı.',
      },
      {
        id: 3,
        question: 'Which item belongs to the "Desserts" section of a menu?',
        options: ['Lentil soup', 'Grilled chicken', 'Rice pudding (Sütlaç)', 'Mineral water'],
        correctAnswer: 2,
        explanation: 'Sütlaç (Rice pudding) bir tatlıdır (Dessert).',
        hint: 'Menünün tatlı bölümü.',
      },
      {
        id: 4,
        question: '"There isn’t ______ honey in the jar, so let’s buy ______ at the market."',
        options: ['some / any', 'any / some', 'a / an', 'any / any'],
        correctAnswer: 1,
        explanation: 'Olumsuzda "any", olumluda "some" kullanılır.',
        hint: 'İlk boşluk olumsuz, ikinci boşluk olumlu.',
      },
      {
        id: 5,
        question: 'Waiter: "Enjoy your meal!" What does "nutritious food" mean?',
        options: ['Very salty junk food', 'Healthy food full of vitamins', 'Empty plates', 'Cold drinks only'],
        correctAnswer: 1,
        explanation: 'Nutritious "besleyici, vitamin açısından zengin sağlıklı gıda" anlamına gelir.',
        hint: 'Sağlıklı ve besleyici.',
      },
    ],
    worksheet: {
      readingTitle: 'A Taste Around the World',
      readingPassage:
        'Food brings cultures together! In Türkiye, people love starting the day with a healthy breakfast of cheese, olives, honey, and tomatoes. In Italy, families enjoy fresh pasta and pizza with basil. In Japan, people eat rice, fish, and green tea. At a restaurant, polite customers always say "please" and "thank you" when ordering.',
      exercises: [
        {
          partTitle: 'Bölüm A: Menü Sınıflandırması',
          instruction: 'Yiyecekleri doğru kategoriyle eşleştirin (Appetizer / Main Course / Dessert / Beverage).',
          items: [
            { prompt: '1. Tomato soup ->', answer: 'Appetizer' },
            { prompt: '2. Fresh orange juice ->', answer: 'Beverage' },
            { prompt: '3. Chocolate cake ->', answer: 'Dessert' },
          ],
        },
      ],
      writingPrompt: 'Restoranda garson ile müşteri arasında 4 satırlık kısa bir sipariş diyaloğu yaz.',
      writingModel:
        'Waiter: Welcome! What would you like to order?\nMe: I would like lentil soup and grilled chicken, please.\nWaiter: Would you like anything to drink?\nMe: Yes, I’d like a glass of ayran, please.',
    },
  },
  {
    id: 'cyd-theme-7',
    themeNumber: 7,
    title: 'Theme 7: Life in Nature',
    turkishTitle: 'Doğadaki Hayvanlar, Yaşam Alanları ve Çevre Koruma',
    semester: 2,
    cefrLevel: 'A1.2',
    recommendedHours: '18 Ders Saati (ÇYD)',
    overview:
      'Vahşi ve evcil hayvan türleri, hayvanların yaşam alanları (forest, ocean, desert, polar region), şu an yapılan eylemler (Present Continuous) ve doğayı koruma kuralları.',
    kazanimlar: [
      { code: 'E.5.ÇYD.7.1', text: 'Hayvanların fiziksel özelliklerini, yeteneklerini (can/can’t) ve yaşam alanlarını anlatır.' },
      { code: 'E.5.ÇYD.7.2', text: 'Doğada veya barınakta şu anda gerçekleşen olayları Şimdiki Zaman (Present Continuous) ile betimler.' },
      { code: 'E.5.ÇYD.7.3', text: 'Doğayı ve nesli tükenmekte olan hayvanları korumak için "must / mustn’t" veya "should" ile öneriler sunar.' },
    ],
    vocabulary: [
      { word: 'habitat', phonetic: '/ˈhæb.ɪ.tæt/', turkish: 'yaşam alanı (doğal ortam)', partOfSpeech: 'noun', example: 'The rainforest is the natural habitat of many parrots.', exampleTr: 'Yağmur ormanı birçok papağanın doğal yaşam alanıdır.' },
      { word: 'wildlife', phonetic: '/ˈwaɪld.laɪf/', turkish: 'yaban hayatı', partOfSpeech: 'noun', example: 'We must protect wildlife and clean rivers.', exampleTr: 'Yaban hayatını ve temiz nehirleri korumalıyız.' },
      { word: 'polar bear', phonetic: '/ˈpəʊ.lər beər/', turkish: 'kutup ayısı', partOfSpeech: 'noun', example: 'Polar bears live in icy Arctic habitats.', exampleTr: 'Kutup ayıları buzlu Arktik bölgelerinde yaşar.' },
      { word: 'dolphin', phonetic: '/ˈdɒl.fɪn/', turkish: 'yunus', partOfSpeech: 'noun', example: 'Dolphins are clever mammals that live in oceans.', exampleTr: 'Yunuslar okyanuslarda yaşayan zeki memelilerdir.' },
      { word: 'eagle', phonetic: '/ˈiː.ɡəl/', turkish: 'kartal', partOfSpeech: 'noun', example: 'An eagle can fly high and see from far away.', exampleTr: 'Bir kartal yükseğe uçabilir ve uzaktan görebilir.' },
      { word: 'camel', phonetic: '/ˈkæm.əl/', turkish: 'deve', partOfSpeech: 'noun', example: 'Camels can survive in hot deserts.', exampleTr: 'Develer sıcak çöllerde hayatta kalabilir.' },
      { word: 'wings', phonetic: '/wɪŋz/', turkish: 'kanatlar', partOfSpeech: 'noun', example: 'Penguins have wings, but they cannot fly.', exampleTr: 'Penguenlerin kanatları vardır ama uçamazlar.' },
      { word: 'endangered', phonetic: '/ɪnˈdeɪn.dʒəd/', turkish: 'nesli tükenmekte olan', partOfSpeech: 'adjective', example: 'Caretta caretta turtles are endangered animals.', exampleTr: 'Caretta caretta kaplumbağaları nesli tükenmekte olan hayvanlardır.' },
      { word: 'recycle', phonetic: '/ˌriːˈsaɪ.kəl/', turkish: 'geri dönüştürmek', partOfSpeech: 'verb', example: 'We should recycle paper, glass, and plastic.', exampleTr: 'Kağıt, cam ve plastiği geri dönüştürmeliyiz.' },
      { word: 'save water', phonetic: '/seɪv ˈwɔː.tər/', turkish: 'su tasarrufu yapmak', partOfSpeech: 'phrase', example: 'Turn off the tap to save water.', exampleTr: 'Su tasarrufu için musluğu kapat.' },
      { word: 'feed', phonetic: '/fiːd/', turkish: 'beslemek', partOfSpeech: 'verb', example: 'The ranger is feeding the baby deer right now.', exampleTr: 'Korucu şu anda yavru geyiği besliyor.' },
      { word: 'forest', phonetic: '/ˈfɒr.ɪst/', turkish: 'orman', partOfSpeech: 'noun', example: 'Planting trees keeps the forest alive.', exampleTr: 'Ağaç dikmek ormanı canlı tutar.' },
    ],
    grammarNotes: [
      {
        title: 'Present Continuous Tense (Şu Anda Olanlar: am / is / are + V-ing)',
        ruleTurkish: 'Fotoğrafa bakarak veya doğada o an gerçekleşen eylemleri anlatırken kullanılır (now, right now, at the moment).',
        formula: 'I am + V-ing | He/She/It is + V-ing | You/We/They are + V-ing',
        examples: [
          { en: 'Look! Two dolphins are jumping out of the sea.', tr: 'Bak! İki yunus denizden zıplıyor.' },
          { en: 'The vet is examining the injured owl right now.', tr: 'Veteriner şu anda yaralı baykuşu muayene ediyor.' },
        ],
        watchOut: 'Sonu -e ile biten fiillerde "-e" düşer: "make -> making", "save -> saving"!',
      },
      {
        title: 'Must / Mustn’t & Should (Doğa Koruma Kuralları)',
        ruleTurkish: 'Kesin zorunluluk ve doğayı koruma kurallarında "must / mustn’t" kullanılır.',
        formula: 'We must protect forests. | People mustn’t pollute the oceans.',
        examples: [
          { en: 'We mustn’t throw plastic rubbish into the sea.', tr: 'Denize plastik çöp atmamalıyız.' },
          { en: 'We must plant more trees every spring.', tr: 'Her ilkbahar daha fazla ağaç dikmeliyiz.' },
        ],
        watchOut: '"must" ve "mustn’t"tan sonra gelen fiil her zaman yalın (ek almadan) kullanılır.',
      },
    ],
    dialogue: {
      title: 'Visiting the Wildlife Sanctuary',
      setting: 'Nature Reserve Observation Deck',
      lines: [
        { speaker: 'Guide', en: 'Welcome to the Nature Reserve! Please keep quiet so we don’t scare the birds.', tr: 'Doğa Koruma Alanına hoş geldiniz! Kuşları korkutmamak için lütfen sessiz olun.' },
        { speaker: 'Emir', en: 'Look at the lake! What are those white birds doing?', tr: 'Göle bakın! Şu beyaz kuşlar ne yapıyor?' },
        { speaker: 'Guide', en: 'They are swimming and catching small fish for breakfast.', tr: 'Yüzüyorlar ve kahvaltı için küçük balık yakalıyorlar.' },
        { speaker: 'Zeynep', en: 'Can visitors feed the wild animals here?', tr: 'Ziyaretçiler buradaki yaban hayvanlarını besleyebilir mi?' },
        { speaker: 'Guide', en: 'No, you mustn’t feed wild animals with human food, and we mustn’t leave any rubbish behind.', tr: 'Hayır, yaban hayvanlarını insan yiyecekleriyle beslememelisiniz ve arkamızda çöp bırakmamalıyız.' },
      ],
    },
    video: {
      title: '5. Sınıf ÇYD İngilizce — Theme 7: Life in Nature & Present Continuous',
      youtubeId: 'EzmMyJv40BY',
      duration: '15:10',
      instructor: 'EduWiki ÇYD ELT Ekibi',
      smartBoardSlides: [
        {
          heading: '1. Habitats & Animals',
          bullets: ['Desert: Camel, Scorpion | Ocean: Whale, Dolphin, Sea Turtle', 'Forest: Deer, Squirrel, Owl | Polar Region: Polar Bear, Penguin'],
          spokenSample: 'Camels live in hot deserts, while polar bears live in freezing icy habitats.',
        },
        {
          heading: '2. Protecting Our Planet',
          bullets: ['Must: Plant trees, recycle plastic, save water', 'Mustn’t: Cut down trees, drop litter, hunt endangered animals'],
          spokenSample: 'Caretta caretta turtles are endangered, so we must keep our beaches clean.',
        },
      ],
    },
    quiz: [
      {
        id: 1,
        question: 'Look at the photo! The vet ______ the injured eagle right now.',
        options: ['examines', 'is examining', 'are examining', 'examine'],
        correctAnswer: 1,
        explanation: '"right now" ve tekil özne (the vet) olduğu için "is examining" seçilir.',
        hint: 'Şu anda olan eylem (Present Continuous).',
      },
      {
        id: 2,
        question: 'Which animal lives in icy polar habitats and cannot fly even though it has wings?',
        options: ['Eagle', 'Camel', 'Penguin', 'Parrot'],
        correctAnswer: 2,
        explanation: 'Kanatları olup uçamayan kutup hayvanı penguendir (Penguin).',
        hint: 'Kutuplarda yaşayan yüzücü kuş.',
      },
      {
        id: 3,
        question: 'To protect forests and wildlife, people ______ cut down healthy trees.',
        options: ['must', 'mustn’t', 'can', 'are'],
        correctAnswer: 1,
        explanation: 'Sağlıklı ağaçları kesmemeliyiz: "mustn’t".',
        hint: 'Yasak / olumsuz zorunluluk.',
      },
      {
        id: 4,
        question: 'What is the natural home or environment where an animal lives called?',
        options: ['Timetable', 'Habitat', 'Appetizer', 'Dictionary'],
        correctAnswer: 1,
        explanation: 'Canlıların doğal yaşam alanına "habitat" denir.',
        hint: 'Doğal yaşam ortamı.',
      },
      {
        id: 5,
        question: 'Which action helps reduce waste and protect nature?',
        options: ['Dropping plastic bottles', 'Wasting tap water', 'Recycling paper and glass', 'Making loud noise in forests'],
        correctAnswer: 2,
        explanation: 'Kağıt ve camı geri dönüştürmek (Recycling) doğayı korur.',
        hint: 'Geri dönüşüm eylemi.',
      },
    ],
    worksheet: {
      readingTitle: 'Save the Sea Turtles!',
      readingPassage:
        'Every summer, Caretta caretta sea turtles come to Turkish beaches like Dalyan and Patara to lay their eggs. They are endangered animals. Volunteers are cleaning the sand and putting warning signs around the nests right now. Visitors mustn’t leave plastic bags on the beach because turtles think plastic is food.',
      exercises: [
        {
          partTitle: 'Bölüm A: Yaşam Alanı Eşleştirme',
          instruction: 'Hayvanların doğal habitatlarını yazın (Ocean / Desert / Forest / Polar Region).',
          items: [
            { prompt: '1. Camel ->', answer: 'Desert' },
            { prompt: '2. Dolphin ->', answer: 'Ocean' },
            { prompt: '3. Polar bear ->', answer: 'Polar Region' },
          ],
        },
      ],
      writingPrompt: 'Doğayı ve hayvanları korumak için yapmamız ve yapmamamız gereken 3 kuralı "must / mustn’t" ile yaz.',
      writingModel:
        'We must recycle paper and plastic bottles. We must save water and plant more trees. We mustn’t pollute rivers or disturb wild animals.',
    },
  },
  {
    id: 'cyd-theme-8',
    themeNumber: 8,
    title: 'Theme 8: Life in the Universe & Future',
    turkishTitle: 'Gezegenimiz Dünya, Uzay, Tatiller ve Gelecek Planları',
    semester: 2,
    cefrLevel: 'A1.2',
    recommendedHours: '18 Ders Saati (ÇYD)',
    overview:
      'Güneş sistemi ve Dünya gezegeni, tatil yerleri (seaside, mountains, historical sites), yaz tatili aktiviteleri ve "be going to" ile gelecek planları.',
    kazanimlar: [
      { code: 'E.5.ÇYD.8.1', text: 'Dünya gezegeni, uzay ve temel gök cisimleri hakkında basit gerçekleri ifade eder.' },
      { code: 'E.5.ÇYD.8.2', text: 'Tatil türlerini, tatil mekânlarını ve bavul hazırlıklarını anlatır.' },
      { code: 'E.5.ÇYD.8.3', text: 'Gelecek planlarını "be going to" kalıbını kullanarak sözlü ve yazılı olarak paylaşır.' },
    ],
    vocabulary: [
      { word: 'solar system', phonetic: '/ˈsəʊ.lər ˈsɪs.təm/', turkish: 'Güneş sistemi', partOfSpeech: 'noun', example: 'There are eight planets in our solar system.', exampleTr: 'Güneş sistemimizde sekiz gezegen vardır.' },
      { word: 'planet', phonetic: '/ˈplæn.ɪt/', turkish: 'gezegen', partOfSpeech: 'noun', example: 'Earth is our home planet.', exampleTr: 'Dünya bizim yuva gezegenimizdir.' },
      { word: 'astronaut', phonetic: '/ˈæs.trə.nɔːt/', turkish: 'astronot', partOfSpeech: 'noun', example: 'Astronauts travel into space in spacecraft.', exampleTr: 'Astronotlar uzaya uzay aracıyla seyahat eder.' },
      { word: 'telescope', phonetic: '/ˈtel.ɪ.skəʊp/', turkish: 'teleskop', partOfSpeech: 'noun', example: 'We can observe the Moon with a telescope.', exampleTr: 'Teleskopla Ay’ı gözlemleyebiliriz.' },
      { word: 'satellite', phonetic: '/ˈsæt.əl.aɪt/', turkish: 'uydu', partOfSpeech: 'noun', example: 'The Moon is Earth’s natural satellite.', exampleTr: 'Ay, Dünya’nın doğal uydusudur.' },
      { word: 'seaside', phonetic: '/ˈsiː.saɪd/', turkish: 'deniz kıyısı / sahil', partOfSpeech: 'noun', example: 'We are going to spend a week at the seaside.', exampleTr: 'Deniz kıyısında bir hafta geçireceğiz.' },
      { word: 'camping', phonetic: '/ˈkæm.pɪŋ/', turkish: 'kamp yapma', partOfSpeech: 'noun', example: 'Camping in the mountains is exciting.', exampleTr: 'Dağlarda kamp yapmak heyecan vericidir.' },
      { word: 'sightseeing', phonetic: '/ˈsaɪtˌsiː.ɪŋ/', turkish: 'turistik gezi / şehir turu', partOfSpeech: 'noun', example: 'Let’s go sightseeing in Cappadocia!', exampleTr: 'Hadi Kapadokya’da turistik gezi yapalım!' },
      { word: 'suitcase', phonetic: '/ˈsuːt.keɪs/', turkish: 'bavul / valiz', partOfSpeech: 'noun', example: 'Pack your suitcase before the holiday.', exampleTr: 'Tatilden önce bavulunu hazırla.' },
      { word: 'sunscreen', phonetic: '/ˈsʌn.skriːn/', turkish: 'güneş kremi', partOfSpeech: 'noun', example: 'Always wear sunscreen on sunny beaches.', exampleTr: 'Güneşli plajlarda her zaman güneş kremi sür.' },
      { word: 'explore', phonetic: '/ɪkˈsplɔːr/', turkish: 'keşfetmek', partOfSpeech: 'verb', example: 'Scientists want to explore Mars in the future.', exampleTr: 'Bilim insanları gelecekte Mars’ı keşfetmek istiyor.' },
      { word: 'summer holiday', phonetic: '/ˈsʌm.ər ˈhɒl.ɪ.deɪ/', turkish: 'yaz tatili', partOfSpeech: 'noun', example: 'What are you going to do on your summer holiday?', exampleTr: 'Yaz tatilinde ne yapacaksın?' },
    ],
    grammarNotes: [
      {
        title: 'Be Going To (Planlanmış Gelecek Zaman)',
        ruleTurkish: 'Yakın gelecekteki kesin niyet ve tatil planlarımızı anlatırken "am / is / are + going to + fiil" kullanılır.',
        formula: 'I am going to visit... | She is going to swim... | We are going to camp...',
        examples: [
          { en: 'We are going to visit Ephesus during the summer holiday.', tr: 'Yaz tatilinde Efes’i ziyaret edeceğiz.' },
          { en: 'Are you going to take your telescope to the camp?', tr: 'Kampa teleskobunu götürecek misin?' },
        ],
        watchOut: '"going to" kalıbından sonra fiil her zaman yalın hâlde gelir ("going to visiting" YANLIŞTIR!).',
      },
      {
        title: 'Future Time Expressions (Gelecek Zaman Zarfları)',
        ruleTurkish: 'Planların zamanını belirtmek için cümle sonuna eklenir.',
        formula: 'tomorrow, next week, next month, next summer, in the future',
        examples: [
          { en: 'Next summer, my cousins are going to stay with us.', tr: 'Gelecek yaz kuzenlerim bizimle kalacak.' },
          { en: 'In the future, students are going to learn even more about space.', tr: 'Gelecekte öğrenciler uzay hakkında daha da çok şey öğrenecek.' },
        ],
        watchOut: '"next" kelimesinden önce "in / on / at" edatları konmaz ("next week" doğrudur).',
      },
    ],
    dialogue: {
      title: 'Summer Holiday & Space Camp Plans',
      setting: 'Last Week of the School Year',
      lines: [
        { speaker: 'Arda', en: 'School finishes next Friday! What are you going to do this summer, Defne?', tr: 'Okul gelecek cuma bitiyor! Bu yaz ne yapacaksın Defne?' },
        { speaker: 'Defne', en: 'First, I am going to attend a Space Camp in İzmir! We are going to look through giant telescopes.', tr: 'İlk olarak İzmir’de bir Uzay Kampına katılacağım! Dev teleskoplardan bakacağız.' },
        { speaker: 'Arda', en: 'Wow, that sounds amazing! Are you going to meet real astronauts?', tr: 'Vay canına, kulağa harika geliyor! Gerçek astronotlarla tanışacak mısın?' },
        { speaker: 'Defne', en: 'Yes, an astronaut is going to give a talk about our solar system! How about you?', tr: 'Evet, bir astronot güneş sistemimiz hakkında konuşma yapacak! Peki ya sen?' },
        { speaker: 'Arda', en: 'My family is going to go camping in the mountains and go sightseeing in Antalya.', tr: 'Ailemle dağlarda kamp yapacağız ve Antalya’da tarihi yerleri gezeceğiz.' },
      ],
    },
    video: {
      title: '5. Sınıf ÇYD İngilizce — Theme 8: Universe, Future & Holidays',
      youtubeId: 'i5XonshjCWo',
      duration: '16:00',
      instructor: 'EduWiki ÇYD ELT Ekibi',
      smartBoardSlides: [
        {
          heading: '1. Planet Earth & Solar System',
          bullets: ['Sun (Star), Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune', 'Moon is Earth’s natural satellite. Telescopes help us explore space.'],
          spokenSample: 'Earth orbits the Sun, and the Moon orbits Earth. We must keep planet Earth green!',
        },
        {
          heading: '2. Holiday Plans with "be going to"',
          bullets: ['I am going to pack my suitcase.', 'We are going to swim at the seaside.', 'She is going to visit historical places.'],
          spokenSample: 'Next July, we are going to go camping near the lake and watch the stars at night.',
        },
      ],
    },
    quiz: [
      {
        id: 1,
        question: 'Which tool do scientists and students use at night to observe planets and stars?',
        options: ['Suitcase', 'Telescope', 'Sunscreen', 'Dictionary'],
        correctAnswer: 1,
        explanation: 'Gezegenleri ve yıldızları gözlemlemek için teleskop (Telescope) kullanılır.',
        hint: 'Gökyüzü gözlem aracı.',
      },
      {
        id: 2,
        question: '"Next summer, my family and I ______ travel to Trabzon by plane."',
        options: ['is going to', 'are going to', 'am going to', 'going to'],
        correctAnswer: 1,
        explanation: '"my family and I" = "we" (çoğul) olduğu için "are going to" kullanılır.',
        hint: 'Özne "biz (we)" yerine geçiyor.',
      },
      {
        id: 3,
        question: 'The Moon moves around Earth. What is the Moon?',
        options: ['A star', 'Earth’s natural satellite', 'A space station', 'A holiday camp'],
        correctAnswer: 1,
        explanation: 'Ay, Dünya’nın doğal uydusudur (natural satellite).',
        hint: 'Doğal uydu.',
      },
      {
        id: 4,
        question: 'Which item do you pack in your suitcase for a sunny seaside holiday?',
        options: ['Snow boots and thick scarf', 'Swimsuit, sunglasses, and sunscreen', 'Heavy winter coat', 'School timetable'],
        correctAnswer: 1,
        explanation: 'Güneşli deniz tatilinde mayo, güneş gözlüğü ve güneş kremi (sunscreen) alınır.',
        hint: 'Yazlık sahil eşyaları.',
      },
      {
        id: 5,
        question: 'Choose the correct future question:\n"______ Elif ______ visit the science museum tomorrow?"',
        options: ['Does / going to', 'Is / going to', 'Are / going to', 'Will / going to'],
        correctAnswer: 1,
        explanation: '"be going to" soru cümlesi tekil özne (Elif) ile "Is Elif going to...?" şeklinde kurulur.',
        hint: 'Elif (she) için yardımcı fiil "Is"dir.',
      },
    ],
    worksheet: {
      readingTitle: 'Future Explorers Space Camp',
      readingPassage:
        'Next month, twenty 5th-grade students are going to visit the Space Science Center. First, they are going to watch a 3D film about the solar system and Mars. Then, an engineer is going to show them a real satellite model. In the evening, everyone is going to look at Saturn’s rings through a big telescope!',
      exercises: [
        {
          partTitle: 'Bölüm A: Gelecek Planı Cümleleri',
          instruction: 'Verilen kelimelerle "be going to" cümlesi kurun.',
          items: [
            { prompt: '1. We / go sightseeing / next weekend ->', answer: 'We are going to go sightseeing next weekend.' },
            { prompt: '2. Yusuf / pack / his suitcase / tonight ->', answer: 'Yusuf is going to pack his suitcase tonight.' },
            { prompt: '3. They / explore / the forest / tomorrow ->', answer: 'They are going to explore the forest tomorrow.' },
          ],
        },
      ],
      writingPrompt: 'Önümüzdeki yaz tatili veya uzayla ilgili gelecek hayallerin hakkında 4 İngilizce cümle yaz.',
      writingModel:
        'Next summer, I am going to visit my grandparents by the seaside. I am going to swim every morning and read two English books. At night, I am going to watch the stars with my cousin. In the future, I want to be an astronaut!',
    },
  },
];

export interface CydStoryBook {
  id: string;
  title: string;
  turkishTitle: string;
  level: string;
  themeRef: string;
  pages: {
    pageNumber: number;
    en: string;
    tr: string;
    keyWords: string[];
  }[];
  quiz: {
    id: number;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
  }[];
}

export const CYD_STORY_BOOKS: CydStoryBook[] = [
  {
    id: 'story-1',
    title: 'The Mystery in the Science Lab',
    turkishTitle: 'Fen Laboratuvarındaki Gizem',
    level: 'A1.1 · Theme 1 & 2',
    themeRef: 'School & Classroom Life',
    pages: [
      {
        pageNumber: 1,
        en: 'It is Tuesday morning at Atatürk Secondary School. Arda and his Spanish friend Mateo walk into the science lab at half past eight.',
        tr: 'Atatürk Ortaokulunda salı sabahı. Arda ve İspanyol arkadaşı Mateo saat sekiz buçukta fen laboratuvarına girerler.',
        keyWords: ['science lab', 'half past eight', 'Spanish'],
      },
      {
        pageNumber: 2,
        en: 'On the smart board, there is a riddle from Mrs. Kaya: "I have no voice, yet I teach you words from every country. What am I?"',
        tr: 'Akıllı tahtada Kaya Öğretmen’den bir bilmece vardır: "Sesim yok ama sana her ülkeden kelimeler öğretirim. Ben neyim?"',
        keyWords: ['smart board', 'riddle', 'country'],
      },
      {
        pageNumber: 3,
        en: 'Mateo looks around the classroom. He checks the globe and the bookshelf, then smiles and holds up a thick English dictionary!',
        tr: 'Mateo sınıfa göz gezdirir. Küreye ve kitaplığa bakar, ardından gülümseyip kalın bir İngilizce sözlük kaldırır!',
        keyWords: ['dictionary', 'bookshelf', 'classroom'],
      },
    ],
    quiz: [
      {
        id: 1,
        question: 'Where are Arda and Mateo on Tuesday morning?',
        options: ['In the canteen', 'In the science lab', 'In the sports hall', 'At the bus stop'],
        correctAnswer: 1,
        explanation: 'Hikâyenin ilk sayfasında saat 08:30’da fen laboratuvarına (science lab) girdikleri anlatılıyor.',
      },
      {
        id: 2,
        question: 'What is the answer to Mrs. Kaya’s riddle?',
        options: ['A microscope', 'A football', 'An English dictionary', 'A raincoat'],
        correctAnswer: 2,
        explanation: 'Mateo bilmecenin cevabı olarak bir İngilizce sözlük (English dictionary) buluyor.',
      },
    ],
  },
  {
    id: 'story-2',
    title: 'Lost Map in Green Neighbourhood',
    turkishTitle: 'Yeşil Mahallede Kayıp Harita',
    level: 'A1.2 · Theme 5 & 6',
    themeRef: 'Neighbourhood & World Food',
    pages: [
      {
        pageNumber: 1,
        en: 'Defne finds a tiny folded map in front of the bakery. It shows a hidden festival tent serving traditional dishes from around the world.',
        tr: 'Defne fırının önünde katlanmış küçük bir harita bulur. Harita, dünya mutfaklarından geleneksel yemekler sunan gizli bir şenlik çadırını gösterir.',
        keyWords: ['bakery', 'in front of', 'traditional dishes'],
      },
      {
        pageNumber: 2,
        en: 'She reads the directions aloud: "Go straight ahead, turn left at the pharmacy, and walk between the museum and the library."',
        tr: 'Yön tarifini sesli okur: "Dümdüz git, eczaneden sola dön ve müze ile kütüphanenin arasından yürü."',
        keyWords: ['go straight ahead', 'pharmacy', 'between'],
      },
      {
        pageNumber: 3,
        en: 'Soon Defne arrives at a colourful garden! She politely orders a bowl of warm lentil soup and shares fresh fruit with her friends.',
        tr: 'Çok geçmeden Defne rengârenk bir bahçeye ulaşır! Kibarca bir kâse sıcak mercimek çorbası ister ve arkadaşlarıyla taze meyve paylaşır.',
        keyWords: ['order', 'politely', 'garden'],
      },
    ],
    quiz: [
      {
        id: 1,
        question: 'Where does Defne find the folded map?',
        options: ['Inside the hospital', 'In front of the bakery', 'Behind the cinema', 'At the train station'],
        correctAnswer: 1,
        explanation: 'Defne haritayı fırının önünde (in front of the bakery) bulur.',
      },
      {
        id: 2,
        question: 'Which places is the path between?',
        options: ['The bank and post office', 'The museum and library', 'The school and park', 'The hotel and cafe'],
        correctAnswer: 1,
        explanation: 'Tarifte müze ile kütüphane arasından yürümesi yazıyor ("between the museum and the library").',
      },
    ],
  },
  {
    id: 'story-3',
    title: 'Stargazing at Dalyan Beach',
    turkishTitle: 'Dalyan Sahilinde Yıldız Gözlemi',
    level: 'A1.2 · Theme 7 & 8',
    themeRef: 'Nature & Universe',
    pages: [
      {
        pageNumber: 1,
        en: 'In July, Kerem and his family are going to camp near Dalyan. They want to protect Caretta caretta sea turtles and observe the night sky.',
        tr: 'Temmuz ayında Kerem ve ailesi Dalyan yakınlarında kamp yapacak. Caretta caretta deniz kaplumbağalarını korumak ve gece gökyüzünü gözlemlemek istiyorlar.',
        keyWords: ['camp', 'sea turtles', 'protect'],
      },
      {
        pageNumber: 2,
        en: 'During the day, Kerem helps volunteers pick up plastic bottles. "We must keep animal habitats clean," he reminds his cousin.',
        tr: 'Gündüzleri Kerem gönüllülerin plastik şişeleri toplamasına yardım eder. Kuzenine "Hayvanların yaşam alanlarını temiz tutmalıyız" diye hatırlatır.',
        keyWords: ['habitats', 'plastic', 'must'],
      },
      {
        pageNumber: 3,
        en: 'At night, Kerem sets up his telescope by the seaside and sees the bright rings of Saturn while the waves gently whisper.',
        tr: 'Gece Kerem sahil kenarına teleskobunu kurar ve dalgalar usulca fısıldarken Satürn’ün parlak halkalarını görür.',
        keyWords: ['telescope', 'seaside', 'Saturn'],
      },
    ],
    quiz: [
      {
        id: 1,
        question: 'Why does Kerem collect plastic bottles on the beach?',
        options: ['To sell toys', 'To protect sea turtle habitats', 'To build a boat', 'To find a suitcase'],
        correctAnswer: 1,
        explanation: 'Caretta caretta deniz kaplumbağalarının yaşam alanlarını korumak için sahili temizliyor.',
      },
      {
        id: 2,
        question: 'Which planet does Kerem observe through his telescope?',
        options: ['Mars', 'Venus', 'Saturn', 'Mercury'],
        correctAnswer: 2,
        explanation: 'Teleskopla Satürn’ün halkalarını (Saturn’s rings) izliyor.',
      },
    ],
  },
];

export interface CydGeneralDoc {
  id: string;
  title: string;
  category: string;
  description: string;
  bullets: string[];
}

export const CYD_GENERAL_DOCS: CydGeneralDoc[] = [
  {
    id: 'doc-cyd-plan',
    title: '5. Sınıf Çoklu Yabancı Dil (ÇYD) Yıllık Tema Çerçevesi',
    category: 'Genel Evrak · Yıllık Plan',
    description: 'MEB Türkiye Yüzyılı Maarif Modeli kapsamında 1. ve 2. dönem işlenen 8 ana temanın hafta ve saat dağılım özeti.',
    bullets: [
      '1. Dönem (Eylül–Ocak): Theme 1 School Life · Theme 2 Classroom Life · Theme 3 Personal Life · Theme 4 Family Life',
      '2. Dönem (Şubat–Haziran): Theme 5 Neighbourhood & City · Theme 6 Life in the World · Theme 7 Life in Nature · Theme 8 Universe & Future',
      'Dört Beceri Dengesi: Dinleme (Listening), Konuşma (Speaking), Okuma (Reading), Yazma (Writing) ve Arabuluculuk (Mediation)',
    ],
  },
  {
    id: 'doc-cyd-rubric',
    title: 'ÇYD Konuşma & Dinleme Sınav Değerlendirme Ölçeği',
    category: 'Genel Evrak · Zümre & Ölçme',
    description: '5. sınıf Çoklu Yabancı Dil sınıflarında uygulanan dönemlik dinleme-konuşma uygulamaları puanlama anahtarı.',
    bullets: [
      'Telaffuz ve Akıcılık (25 Puan): Hedef kelimelerin anlaşılır ve doğal ritimde seslendirilmesi.',
      'Kelime ve Kalıp Çeşitliliği (25 Puan): Temaya ait anahtar sözcüklerin ve dil bilgisi yapılarının doğru kullanımı.',
      'İletişim ve Anlama (25 Puan): Sorulan soruya uygun yanıt verme ve diyalog sürdürme.',
      'Özgün İfade / Örnek Cümle (25 Puan): Günlük yaşamdan kendi cümlesini kurabilme.',
    ],
  },
  {
    id: 'doc-cyd-notebook',
    title: 'Akıllı İngilizce Defteri Tutma Kılavuzu',
    category: 'Genel Evrak · Öğrenci Rehberi',
    description: '"Defter Doldur" modülüyle paralel çalışarak kalıcı kelime ve kural özeti çıkarma adımları.',
    bullets: [
      'Her tema başında sayfayı üçe böl: Word Bank (Kelimeler) · Grammar Box (Kural) · My Example (Kendi Cümlem).',
      'Yeni öğrendiğin kelimenin yanına Türkçe anlamını ve 1 kısa örnek cümlesini mutlaka yaz.',
      'Haftada 1 kez Story Books bölümünden sesli bir hikâye dinleyip yeni 3 kelime işaretle.',
    ],
  },
];

export const MAARIF_UNIT_VOCAB: Record<string, { word: string; turkish: string }[]> = {
  'ing-theme1': [
    { word: 'country', turkish: 'ülke' },
    { word: 'nationality', turkish: 'milliyet' },
    { word: 'timetable', turkish: 'ders programı' },
    { word: 'Science', turkish: 'Fen Bilimleri' },
    { word: 'Social Studies', turkish: 'Sosyal Bilgiler' },
    { word: 'greeting', turkish: 'selamlaşma' },
    { word: 'language', turkish: 'dil' },
    { word: 'favorite', turkish: 'en sevilen' },
  ],
  'ing-theme2': [
    { word: 'bakery', turkish: 'fırın' },
    { word: 'pharmacy', turkish: 'eczane' },
    { word: 'opposite', turkish: 'karşısında' },
    { word: 'between', turkish: 'arasında' },
    { word: 'behind', turkish: 'arkasında' },
    { word: 'library', turkish: 'kütüphane' },
    { word: 'museum', turkish: 'müze' },
    { word: 'direction', turkish: 'yön tarifi' },
  ],
  'ing-theme3': [
    { word: 'hopscotch', turkish: 'seksek' },
    { word: 'origami', turkish: 'kâğıt katlama' },
    { word: 'hide and seek', turkish: 'saklambaç' },
    { word: 'chess', turkish: 'satranç' },
    { word: 'blind man’s buff', turkish: 'körebe' },
    { word: 'ability', turkish: 'yetenek' },
    { word: 'hobby', turkish: 'hobi' },
    { word: 'dodgeball', turkish: 'yakartop' },
  ],
  'ing-theme4': [
    { word: 'wake up', turkish: 'uyanmak' },
    { word: 'breakfast', turkish: 'kahvaltı' },
    { word: 'homework', turkish: 'ev ödevi' },
    { word: 'half past', turkish: 'buçuk' },
    { word: 'quarter past', turkish: 'çeyrek geçe' },
    { word: 'quarter to', turkish: 'çeyrek kala' },
    { word: 'brush teeth', turkish: 'diş fırçalamak' },
    { word: 'arrive home', turkish: 'eve varmak' },
  ],
  'ing-theme5': [
    { word: 'headache', turkish: 'baş ağrısı' },
    { word: 'toothache', turkish: 'diş ağrısı' },
    { word: 'sore throat', turkish: 'boğaz ağrısı' },
    { word: 'fever', turkish: 'ateş' },
    { word: 'cough', turkish: 'öksürük' },
    { word: 'dentist', turkish: 'diş hekimi' },
    { word: 'medicine', turkish: 'ilaç' },
    { word: 'rest', turkish: 'dinlenmek' },
  ],
  'ing-theme6': [
    { word: 'comedy', turkish: 'komedi' },
    { word: 'animation', turkish: 'animasyon' },
    { word: 'documentary', turkish: 'belgesel' },
    { word: 'exciting', turkish: 'heyecan verici' },
    { word: 'boring', turkish: 'sıkıcı' },
    { word: 'brave', turkish: 'cesur' },
    { word: 'frightening', turkish: 'korkutucu' },
    { word: 'adventure', turkish: 'macera' },
  ],
  'ing-theme7': [
    { word: 'birthday cake', turkish: 'doğum günü pastası' },
    { word: 'candle', turkish: 'mum' },
    { word: 'balloon', turkish: 'balon' },
    { word: 'present', turkish: 'hediye' },
    { word: 'invitation', turkish: 'davetiye' },
    { word: 'permission', turkish: 'izin' },
    { word: 'clown', turkish: 'palyaço' },
    { word: 'party hat', turkish: 'parti şapkası' },
  ],
  'ing-theme8': [
    { word: 'swimming', turkish: 'yüzme' },
    { word: 'cycling', turkish: 'bisiklet sürme' },
    { word: 'jogging', turkish: 'tempolu koşu' },
    { word: 'ice-skating', turkish: 'buz pateni' },
    { word: 'suggestion', turkish: 'öneri' },
    { word: 'gymnastics', turkish: 'jimnastik' },
    { word: 'karate', turkish: 'karate' },
    { word: 'basketball', turkish: 'basketbol' },
  ],
  'ing-theme9': [
    { word: 'shelter', turkish: 'hayvan barınağı' },
    { word: 'puppy', turkish: 'köpek yavrusu' },
    { word: 'kitten', turkish: 'kedi yavrusu' },
    { word: 'parrot', turkish: 'papağan' },
    { word: 'rabbit', turkish: 'tavşan' },
    { word: 'veterinary', turkish: 'veteriner' },
    { word: 'feed', turkish: 'beslemek' },
    { word: 'barking', turkish: 'havlamak' },
  ],
  'ing-theme10': [
    { word: 'festival', turkish: 'bayram / şenlik' },
    { word: 'flag', turkish: 'bayrak' },
    { word: 'costume', turkish: 'kostüm' },
    { word: 'poem', turkish: 'şiir' },
    { word: 'decorate', turkish: 'süslemek' },
    { word: 'fireworks', turkish: 'havai fişek' },
    { word: 'traditional', turkish: 'geleneksel' },
    { word: 'thousand', turkish: 'bin (1000)' },
  ],
};

export interface CydSentenceBuilderItem {
  id: string;
  themeRef: string;
  turkishHint: string;
  correctSentence: string;
  tokens: string[];
}

export const CYD_SENTENCE_BUILDERS: CydSentenceBuilderItem[] = [
  {
    id: 'sb-1',
    themeRef: 'Theme 1 · School Life',
    turkishHint: 'Ben Türkiye’denim ve iki dil konuşurum.',
    correctSentence: 'I am from Türkiye and I speak two languages.',
    tokens: ['I', 'am', 'from', 'Türkiye', 'and', 'I', 'speak', 'two', 'languages.'],
  },
  {
    id: 'sb-2',
    themeRef: 'Theme 2 · Classroom Life',
    turkishHint: 'Lütfen ders sırasında kurallara uyun.',
    correctSentence: 'Please obey the rules during the lesson.',
    tokens: ['Please', 'obey', 'the', 'rules', 'during', 'the', 'lesson.'],
  },
  {
    id: 'sb-3',
    themeRef: 'Theme 3 · Personal Life',
    turkishHint: 'O hafta sonları satranç oynayabilir.',
    correctSentence: 'She can play chess at the weekend.',
    tokens: ['She', 'can', 'play', 'chess', 'at', 'the', 'weekend.'],
  },
  {
    id: 'sb-4',
    themeRef: 'Theme 4 · Family Life',
    turkishHint: 'Babam her sabah saat yedide uyanır.',
    correctSentence: 'My father wakes up at seven every morning.',
    tokens: ['My', 'father', 'wakes', 'up', 'at', 'seven', 'every', 'morning.'],
  },
  {
    id: 'sb-5',
    themeRef: 'Theme 5 · Neighbourhood',
    turkishHint: 'Müze fırın ile eczanenin arasındadır.',
    correctSentence: 'The museum is between the bakery and the pharmacy.',
    tokens: ['The', 'museum', 'is', 'between', 'the', 'bakery', 'and', 'the', 'pharmacy.'],
  },
  {
    id: 'sb-6',
    themeRef: 'Theme 6 · Life in the World',
    turkishHint: 'Bir bardak taze portakal suyu istiyorum lütfen.',
    correctSentence: 'I would like a glass of orange juice, please.',
    tokens: ['I', 'would', 'like', 'a', 'glass', 'of', 'orange', 'juice,', 'please.'],
  },
  {
    id: 'sb-7',
    themeRef: 'Theme 7 · Life in Nature',
    turkishHint: 'Vahşi hayvanların yaşam alanlarını korumalıyız.',
    correctSentence: 'We must protect the habitats of wild animals.',
    tokens: ['We', 'must', 'protect', 'the', 'habitats', 'of', 'wild', 'animals.'],
  },
  {
    id: 'sb-8',
    themeRef: 'Theme 8 · Universe & Future',
    turkishHint: 'Gelecek yaz deniz kıyısında kamp yapacağız.',
    correctSentence: 'We are going to camp at the seaside next summer.',
    tokens: ['We', 'are', 'going', 'to', 'camp', 'at', 'the', 'seaside', 'next', 'summer.'],
  },
];

export interface PrepTimeItem {
  id: string;
  phrase: string;
  prep: 'in' | 'on' | 'at';
  turkish: string;
  rule: string;
}

export const CYD_PREP_TIME_ITEMS: PrepTimeItem[] = [
  { id: 'pt-1', phrase: '___ half past eight (08:30)', prep: 'at', turkish: 'saat sekiz buçukta', rule: 'Saatlerden önce daima "at" gelir.' },
  { id: 'pt-2', phrase: '___ Mondays', prep: 'on', turkish: 'pazartesi günleri', rule: 'Gün adlarından önce "on" kullanılır.' },
  { id: 'pt-3', phrase: '___ July', prep: 'in', turkish: 'temmuz ayında', rule: 'Aylardan önce "in" kullanılır.' },
  { id: 'pt-4', phrase: '___ the morning', prep: 'in', turkish: 'sabahleyin', rule: '"the morning / afternoon / evening" ile "in" kullanılır.' },
  { id: 'pt-5', phrase: '___ night', prep: 'at', turkish: 'geceleyin', rule: '"night" ve "noon" ile "at" kullanılır.' },
  { id: 'pt-6', phrase: '___ the 23rd of April', prep: 'on', turkish: '23 Nisan günü', rule: 'Belirli tarihlerde (gün + ay) "on" kullanılır.' },
  { id: 'pt-7', phrase: '___ summer', prep: 'in', turkish: 'yaz mevsiminde', rule: 'Mevsimlerden önce "in" kullanılır.' },
  { id: 'pt-8', phrase: '___ noon (12:00)', prep: 'at', turkish: 'öğlen vaktinde', rule: '"at noon / at midnight" kalıplaşmıştır.' },
  { id: 'pt-9', phrase: '___ Friday afternoon', prep: 'on', turkish: 'cuma öğleden sonra', rule: 'İçinde gün adı geçen vakitlerde "on" kullanılır.' },
  { id: 'pt-10', phrase: '___ 2026', prep: 'in', turkish: '2026 yılında', rule: 'Yıllardan önce "in" kullanılır.' },
];

export interface GermanA1Unit {
  id: string;
  unitNumber: number;
  title: string;
  turkishTitle: string;
  cefrLevel: string;
  summary: string;
  vocab: { de: string; tr: string; phonetic: string; exampleDe: string; exampleTr: string }[];
  dialogue: { speaker: string; de: string; tr: string }[];
  quiz: { id: number; question: string; options: string[]; correctAnswer: number; explanation: string }[];
}

export const GERMAN_A1_UNITS: GermanA1Unit[] = [
  {
    id: 'de-unit-1',
    unitNumber: 1,
    title: 'Hallo! Ich heiße...',
    turkishTitle: 'Selamlaşma, Tanışma ve Hal Hatır Sorma',
    cefrLevel: 'A1.1',
    summary: 'Almancada günün saatlerine göre selamlaşma, adını söyleme ve arkadaşlarına nasıl olduğunu sorma kalıpları.',
    vocab: [
      { de: 'Hallo!', tr: 'Merhaba!', phonetic: 'ha-lo', exampleDe: 'Hallo! Ich bin Arda.', exampleTr: 'Merhaba! Ben Arda.' },
      { de: 'Guten Morgen', tr: 'Günaydın', phonetic: 'gu-tın mor-gın', exampleDe: 'Guten Morgen, Frau Kaya!', exampleTr: 'Günaydın Kaya Hanım!' },
      { de: 'Guten Tag', tr: 'İyi günler', phonetic: 'gu-tın tak', exampleDe: 'Guten Tag! Wie geht es dir?', exampleTr: 'İyi günler! Nasılsın?' },
      { de: 'Wie heißt du?', tr: 'Adın ne?', phonetic: 'vi hayst du', exampleDe: 'Wie heißt du? — Ich heiße Elif.', exampleTr: 'Adın ne? — Benim adım Elif.' },
      { de: 'Mir geht es gut, danke.', tr: 'İyiyim, teşekkürler.', phonetic: 'mir geyt es gut danke', exampleDe: 'Mir geht es sehr gut, danke!', exampleTr: 'Çok iyiyim, teşekkürler!' },
      { de: 'Tschüss!', tr: 'Hoşça kal! (Samimi)', phonetic: 'çüs', exampleDe: 'Tschüss, bis morgen!', exampleTr: 'Hoşça kal, yarına kadar görüşürüz!' },
    ],
    dialogue: [
      { speaker: 'Lukas', de: 'Hallo! Ich heiße Lukas. Wie heißt du?', tr: 'Merhaba! Benim adım Lukas. Senin adın ne?' },
      { speaker: 'Zeynep', de: 'Hallo Lukas! Ich bin Zeynep. Wie geht es dir?', tr: 'Merhaba Lukas! Ben Zeynep. Nasılsın?' },
      { speaker: 'Lukas', de: 'Mir geht es super, danke! Und dir?', tr: 'Harikayım, teşekkürler! Ya sen?' },
      { speaker: 'Zeynep', de: 'Auch gut! Tschüss, bis bald!', tr: 'Ben de iyiyim! Hoşça kal, yakında görüşürüz!' },
    ],
    quiz: [
      {
        id: 1,
        question: 'Sabah okula girdiğinde öğretmenine Almanca nasıl günaydın dersin?',
        options: ['Gute Nacht', 'Guten Morgen', 'Auf Wiedersehen', 'Danke schön'],
        correctAnswer: 1,
        explanation: '"Guten Morgen" Almancada günaydın demektir.',
      },
      {
        id: 2,
        question: '"Wie heißt du?" sorusuna verilecek doğru yanıt hangisidir?',
        options: ['Ich heiße Kerem.', 'Mir geht es gut.', 'Guten Tag!', 'Ich komme aus Schule.'],
        correctAnswer: 0,
        explanation: '"Wie heißt du?" (Adın ne?) sorusuna "Ich heiße ..." diye cevap verilir.',
      },
    ],
  },
  {
    id: 'de-unit-2',
    unitNumber: 2,
    title: 'Zahlen & Schulsachen',
    turkishTitle: '1–20 Sayılar, Okul Eşyaları ve Renkler',
    cefrLevel: 'A1.1',
    summary: 'Almancada temel sayılar (eins bis zwanzig), okul çantası eşyaları ve renk sıfatları.',
    vocab: [
      { de: 'eins, zwei, drei, vier, fünf', tr: 'bir, iki, üç, dört, beş', phonetic: 'ayns, tsvay, dray, fiya, fünf', exampleDe: 'Ich habe drei Hefte.', exampleTr: 'Üç defterim var.' },
      { de: 'der Bleistift', tr: 'kurşun kalem', phonetic: 'der blay-ştift', exampleDe: 'Der Bleistift ist gelb.', exampleTr: 'Kurşun kalem sarıdır.' },
      { de: 'das Buch', tr: 'kitap', phonetic: 'das buh', exampleDe: 'Das Buch ist sehr interessant.', exampleTr: 'Kitap çok ilginç.' },
      { de: 'die Schultasche', tr: 'okul çantası', phonetic: 'di şul-taşe', exampleDe: 'Meine Schultasche ist blau.', exampleTr: 'Okul çantam mavidir.' },
      { de: 'rot / blau / grün / gelb', tr: 'kırmızı / mavi / yeşil / sarı', phonetic: 'rot / blau / grün / gelp', exampleDe: 'Mein Lieblingsfarbe ist grün.', exampleTr: 'En sevdiğim renk yeşildir.' },
      { de: 'der Radiergummi', tr: 'silgi', phonetic: 'der ra-diya-gumi', exampleDe: 'Hast du einen Radiergummi?', exampleTr: 'Silgin var mı?' },
    ],
    dialogue: [
      { speaker: 'Mia', de: 'Welche Farbe hat deine Schultasche?', tr: 'Okul çantan hangi renkte?' },
      { speaker: 'Emir', de: 'Sie ist blau und weiß. Und was ist in deiner Tasche?', tr: 'Mavi ve beyaz. Peki senin çantanda ne var?' },
      { speaker: 'Mia', de: 'Zwei Bücher, ein Heft und ein roter Bleistift.', tr: 'İki kitap, bir defter ve kırmızı bir kurşun kalem.' },
    ],
    quiz: [
      {
        id: 1,
        question: 'Almancada "kitap" anlamına gelen kelime hangisidir?',
        options: ['der Bleistift', 'das Buch', 'die Tafel', 'der Stuhl'],
        correctAnswer: 1,
        explanation: '"das Buch" kitap anlamına gelir.',
      },
      {
        id: 2,
        question: '"drei + vier" işleminin Almanca sonucu hangisidir?',
        options: ['fünf', 'sechs', 'sieben', 'acht'],
        correctAnswer: 2,
        explanation: 'drei (3) + vier (4) = sieben (7).',
      },
    ],
  },
  {
    id: 'de-unit-3',
    unitNumber: 3,
    title: 'Meine Familie & Freunde',
    turkishTitle: 'Aile Üyeleri ve Evcil Hayvanlar',
    cefrLevel: 'A1.1',
    summary: 'Aile bireylerini (Mutter, Vater, Bruder, Schwester) tanıtma ve sahip olunan hayvanları anlatma.',
    vocab: [
      { de: 'die Mutter / der Vater', tr: 'anne / baba', phonetic: 'di muter / der fater', exampleDe: 'Meine Mutter ist Lehrerin.', exampleTr: 'Annem öğretmendir.' },
      { de: 'die Schwester / der Bruder', tr: 'kız kardeş / erkek kardeş', phonetic: 'di şvester / der bruder', exampleDe: 'Ich habe eine kleine Schwester.', exampleTr: 'Küçük bir kız kardeşim var.' },
      { de: 'die Großeltern', tr: 'büyükanne ve büyükbaba', phonetic: 'di gros-eltern', exampleDe: 'Wir besuchen unsere Großeltern.', exampleTr: 'Büyükannemizi ve dedemizi ziyaret ediyoruz.' },
      { de: 'der Hund / die Katze', tr: 'köpek / kedi', phonetic: 'der hunt / di katse', exampleDe: 'Die Katze spielt im Garten.', exampleTr: 'Kedi bahçede oynuyor.' },
      { de: 'Ich komme aus der Türkei.', tr: 'Türkiye’den geliyorum.', phonetic: 'ih kome aus der türkay', exampleDe: 'Ich wohne in Ankara.', exampleTr: 'Ankara’da yaşıyorum.' },
    ],
    dialogue: [
      { speaker: 'Lena', de: 'Hast du Geschwister, Yusuf?', tr: 'Kardeşin var mı Yusuf?' },
      { speaker: 'Yusuf', de: 'Ja, ich habe einen Bruder. Er heißt Deniz und ist acht Jahre alt.', tr: 'Evet, bir erkek kardeşim var. Adı Deniz ve sekiz yaşında.' },
      { speaker: 'Lena', de: 'Schön! Habt ihr auch ein Haustier?', tr: 'Ne güzel! Evcil hayvanınız da var mı?' },
      { speaker: 'Yusuf', de: 'Ja, wir haben eine weiße Katze!', tr: 'Evet, beyaz bir kedimiz var!' },
    ],
    quiz: [
      {
        id: 1,
        question: '"die Katze" ve "der Hund" sırasıyla hangi hayvanlardır?',
        options: ['Kuş ve Balık', 'Kedi ve Köpek', 'At ve Tavşan', 'Aslan ve Fil'],
        correctAnswer: 1,
        explanation: 'die Katze = kedi, der Hund = köpek.',
      },
      {
        id: 2,
        question: 'Almancada "erkek kardeş" ne demektir?',
        options: ['der Vater', 'der Bruder', 'die Mutter', 'die Oma'],
        correctAnswer: 1,
        explanation: '"der Bruder" erkek kardeş anlamındadır.',
      },
    ],
  },
  {
    id: 'de-unit-4',
    unitNumber: 4,
    title: 'Hobbys & Wochentage',
    turkishTitle: 'Hobiler, Haftanın Günleri ve Sevilen Aktiviteler',
    cefrLevel: 'A1.1',
    summary: 'Haftanın günlerini sıralama, "Ich spiele gern..." kalıbıyla sevilen sporları ve hobileri anlatma.',
    vocab: [
      { de: 'Montag, Dienstag, Mittwoch', tr: 'Pazartesi, Salı, Çarşamba', phonetic: 'montak, dinstak, mitvoh', exampleDe: 'Am Montag habe ich Deutsch.', exampleTr: 'Pazartesi günü Almanca dersim var.' },
      { de: 'Donnerstag, Freitag, Wochenende', tr: 'Perşembe, Cuma, Hafta sonu', phonetic: 'donerstak, fraytak, vohen-ende', exampleDe: 'Am Wochenende spiele ich Fußball.', exampleTr: 'Hafta sonu futbol oynarım.' },
      { de: 'Ich lese gern Bücher.', tr: 'Kitap okumayı severim.', phonetic: 'ih leze gern büher', exampleDe: 'Am Abend lese ich gern.', exampleTr: 'Akşamları okumayı severim.' },
      { de: 'Schwimmen / Rad fahren', tr: 'yüzmek / bisiklet sürmek', phonetic: 'şvimen / rat faren', exampleDe: 'Im Sommer schwimme ich sehr gern.', exampleTr: 'Yazın yüzmeyi çok severim.' },
      { de: 'Musik hören', tr: 'müzik dinlemek', phonetic: 'muzik hören', exampleDe: 'Ich höre gern Musik.', exampleTr: 'Müzik dinlemeyi severim.' },
    ],
    dialogue: [
      { speaker: 'Jonas', de: 'Was sind deine Hobbys, Defne?', tr: 'Hobilerin neler Defne?' },
      { speaker: 'Defne', de: 'Ich schwimme gern und spiele Schach am Samstag.', tr: 'Yüzmeyi severim ve cumartesi günleri satranç oynarım.' },
      { speaker: 'Jonas', de: 'Cool! Ich fahre am Sonntag gern Rad im Park.', tr: 'Harika! Ben de pazar günü parkta bisiklet sürmeyi severim.' },
    ],
    quiz: [
      {
        id: 1,
        question: 'Haftanın günlerinden "Çarşamba" Almanca nasıl yazılır?',
        options: ['Montag', 'Mittwoch', 'Freitag', 'Sonntag'],
        correctAnswer: 1,
        explanation: 'Mittwoch = Çarşamba (haftanın ortası).',
      },
      {
        id: 2,
        question: '"Ich höre gern Musik." cümlesinin Türkçe anlamı nedir?',
        options: ['Müzik aleti çalıyorum.', 'Müzik dinlemeyi severim.', 'Şarkı yazıyorum.', 'Dans etmeye gidiyorum.'],
        correctAnswer: 1,
        explanation: '"gern" kelimesi eylemi severek yapmayı ifade eder: Müzik dinlemeyi severim.',
      },
    ],
  },
];



