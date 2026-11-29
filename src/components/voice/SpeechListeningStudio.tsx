import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { evaluateSpeechWithGemini, SpeechEvalResult } from '../../services/geminiService';
import {
  Mic,
  MicOff,
  Volume2,
  Square,
  Play,
  Sparkles,
  Headphones,
  MessageSquare,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Award,
  RotateCcw,
} from 'lucide-react';

type StudioTab = 'turkish_speaking' | 'listening_exam' | 'english_pronunciation';

const TURKISH_TOPICS = [
  {
    id: 'tr_tech',
    title: 'Teknolojinin Doğru ve Bilinçli Kullanımı',
    hints: ['Giriş: Teknoloji hayatımızı nasıl kolaylaştırır?', 'Gelişme: Ekran süresi ve siber güvenlik neden önemlidir?', 'Sonuç: Dengeli kullanım için bir önerin nedir?'],
  },
  {
    id: 'tr_books',
    title: 'Kitap Okumanın Hayal Dünyamıza Katkıları',
    hints: ['Giriş: En sevdiğin kitap türünden bahset.', 'Gelişme: Okumak kelime hazinemizi nasıl geliştirir?', 'Sonuç: Arkadaşlarına hangi kitabı önerirsin?'],
  },
  {
    id: 'tr_nature',
    title: 'Doğayı Korumak ve Geri Dönüşüm Bilinci',
    hints: ['Giriş: Çevre kirliliği neden önemli bir sorundur?', 'Gelişme: Okulda ve evde neler yapabiliriz?', 'Sonuç: Gelecek nesiller için bir mesaj ver.'],
  },
  {
    id: 'tr_team',
    title: 'Yardımlaşma ve Takım Çalışmasının Gücü',
    hints: ['Giriş: Birlikte başardığın bir olayı düşün.', 'Gelişme: Yardımlaşma arkadaşlık bağlarını nasıl güçlendirir?', 'Sonuç: Atasözü veya özlü bir cümleyle bitir.'],
  },
];

const LISTENING_EXAMS = [
  {
    id: 'list_u1',
    title: 'Unit 1: Hello! & School Hobbies',
    level: '5. Sınıf İngilizce · 1. Ünite',
    script:
      'Hello! My name is Deniz and I am ten years old. I am from Ankara, Turkey. I speak Turkish and English. My favorite class is Science because I love doing experiments. I dislike Art, but I enjoy playing chess with my friends after school.',
    questions: [
      {
        q: 'Where is Deniz from?',
        options: ['London, England', 'Ankara, Turkey', 'İzmir, Turkey', 'Berlin, Germany'],
        correct: 1,
        note: 'Deniz says: "I am from Ankara, Turkey."',
      },
      {
        q: 'Why does Deniz like Science class?',
        options: ['Because she likes drawing pictures', 'Because she loves doing experiments', 'Because it is very easy', 'Because her friend teaches it'],
        correct: 1,
        note: 'Deniz says: "My favorite class is Science because I love doing experiments."',
      },
      {
        q: 'What does Deniz enjoy doing after school?',
        options: ['Playing chess', 'Swimming in the pool', 'Painting landscapes', 'Watching cartoons'],
        correct: 0,
        note: 'Deniz says: "I enjoy playing chess with my friends after school."',
      },
    ],
  },
  {
    id: 'list_u2',
    title: 'Unit 2: My Town & Giving Directions',
    level: '5. Sınıf İngilizce · 2. Ünite',
    script:
      'Welcome to our neighborhood! The library is next to the bakery on Atatürk Street. To go to the cinema from school, go straight ahead and turn right at the post office. The pharmacy is opposite the park, and there is a big toy shop behind the supermarket.',
    questions: [
      {
        q: 'Where is the library located?',
        options: ['Opposite the park', 'Behind the supermarket', 'Next to the bakery', 'Inside the post office'],
        correct: 2,
        note: 'Transcript: "The library is next to the bakery on Atatürk Street."',
      },
      {
        q: 'How do you go to the cinema from school?',
        options: ['Turn left at the hospital', 'Go straight ahead and turn right at the post office', 'Cross the bridge and turn back', 'Walk behind the bakery'],
        correct: 1,
        note: 'Transcript: "go straight ahead and turn right at the post office."',
      },
      {
        q: 'What is opposite the park?',
        options: ['The pharmacy', 'The school', 'The library', 'The cinema'],
        correct: 0,
        note: 'Transcript: "The pharmacy is opposite the park."',
      },
    ],
  },
  {
    id: 'list_u5',
    title: 'Unit 5: Health & Feeling Well',
    level: '5. Sınıf İngilizce · 5. Ünite',
    script:
      'Today Kerem is at home because he has a sore throat and a mild fever. His mother prepares warm herbal tea with lemon and honey. The doctor says Kerem should stay in bed, drink plenty of water, and take his medicine after breakfast.',
    questions: [
      {
        q: 'What is the matter with Kerem today?',
        options: ['He has a toothache', 'He has a broken leg', 'He has a sore throat and a mild fever', 'He has an earache'],
        correct: 2,
        note: 'Transcript: "he has a sore throat and a mild fever."',
      },
      {
        q: 'What does Kerem’s mother prepare for him?',
        options: ['Cold lemonade', 'Warm herbal tea with lemon and honey', 'Chocolate cake', 'Orange juice'],
        correct: 1,
        note: 'Transcript: "His mother prepares warm herbal tea with lemon and honey."',
      },
      {
        q: 'When should Kerem take his medicine?',
        options: ['Before sleeping', 'After breakfast', 'During gym class', 'At midnight'],
        correct: 1,
        note: 'Transcript: "take his medicine after breakfast."',
      },
    ],
  },
];

const PRONUNCIATION_DRILLS = [
  { id: 'p1', sentence: 'My favorite subject is Science because I love experiments.', tr: 'En sevdiğim ders Fen Bilimleri çünkü deneyleri seviyorum.' },
  { id: 'p2', sentence: 'Go straight ahead and turn left at the library.', tr: 'Dümdüz git ve kütüphaneden sola dön.' },
  { id: 'p3', sentence: 'I brush my teeth twice a day and drink plenty of water.', tr: 'Günde iki kez dişlerimi fırçalarım ve bol su içerim.' },
  { id: 'p4', sentence: 'We celebrate Republic Day with flags and joyful songs.', tr: 'Cumhuriyet Bayramı’nı bayraklar ve neşeli şarkılarla kutlarız.' },
];

export const SpeechListeningStudio: React.FC = () => {
  const { gradeLevel, selectedModel, addXP, showToast, addMistakeNote } = useApp();

  const [tab, setTab] = useState<StudioTab>('turkish_speaking');

  // Turkish Speaking state
  const [selectedTopicIdx, setSelectedTopicIdx] = useState(0);
  const [customTopic, setCustomTopic] = useState('');
  const [trTranscript, setTrTranscript] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [timerSec, setTimerSec] = useState(0);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<SpeechEvalResult | null>(null);
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<number | null>(null);

  // Listening Exam state
  const [examIdx, setExamIdx] = useState(0);
  const [isSpeakingTTS, setIsSpeakingTTS] = useState(false);
  const [showScript, setShowScript] = useState(false);
  const [listeningAnswers, setListeningAnswers] = useState<Record<number, number>>({});
  const [listeningSubmitted, setListeningSubmitted] = useState(false);

  // English Pronunciation state
  const [drillIdx, setDrillIdx] = useState(0);
  const [enTranscript, setEnTranscript] = useState('');
  const [enEval, setEnEval] = useState<SpeechEvalResult | null>(null);

  const speechApiSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopRecording = () => {
    setIsRecording(false);
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
  };

  const startRecording = (lang: 'tr-TR' | 'en-US') => {
    if (!speechApiSupported) {
      showToast('Tarayıcın canlı mikrofon dökümünü desteklemiyor; metni doğrudan yazarak puanlatabilirsin.', 'info');
      return;
    }
    stopRecording();
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;

    const initialText = lang === 'tr-TR' ? trTranscript : '';
    let finalChunk = initialText ? initialText + ' ' : '';

    rec.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalChunk += chunk + ' ';
        } else {
          interim += chunk;
        }
      }
      const combined = (finalChunk + interim).trim();
      if (lang === 'tr-TR') {
        setTrTranscript(combined);
      } else {
        setEnTranscript(combined);
      }
    };

    rec.onerror = () => {
      stopRecording();
      showToast('Mikrofon erişimi alınamadı veya durduruldu. Metni elle de yazabilirsin.', 'info');
    };

    rec.onend = () => {
      setIsRecording(false);
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };

    try {
      rec.start();
      recognitionRef.current = rec;
      setIsRecording(true);
      setTimerSec(0);
      timerRef.current = window.setInterval(() => {
        setTimerSec((s) => s + 1);
      }, 1000);
    } catch {
      showToast('Mikrofon başlatılamadı.', 'info');
    }
  };

  const handleEvaluateTurkish = async () => {
    if (!trTranscript.trim()) {
      showToast('Önce konuşmanı kaydet veya konuşma metnini kutuya yaz.', 'info');
      return;
    }
    stopRecording();
    setIsEvaluating(true);
    setEvalResult(null);
    const topicTitle = customTopic.trim() || TURKISH_TOPICS[selectedTopicIdx].title;
    try {
      const res = await evaluateSpeechWithGemini({
        mode: 'turkish_speaking',
        promptTopic: topicTitle,
        userTranscript: trTranscript,
        gradeLevel,
        model: selectedModel,
      });
      setEvalResult(res);
      addXP(30, 'Türkçe Konuşma Sınavı Provası');
    } catch (err: any) {
      showToast(err?.message || 'Değerlendirme yapılamadı.', 'info');
    } finally {
      setIsEvaluating(false);
    }
  };

  const speakEnglishText = (text: string, rate: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      showToast('Tarayıcın ses sentezlemeyi desteklemiyor; metni açıp okuyabilirsin.', 'info');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = rate;
    utter.onstart = () => setIsSpeakingTTS(true);
    utter.onend = () => setIsSpeakingTTS(false);
    utter.onerror = () => setIsSpeakingTTS(false);
    window.speechSynthesis.speak(utter);
  };

  const stopTTS = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeakingTTS(false);
  };

  const activeExam = LISTENING_EXAMS[examIdx];

  const handleSubmitListening = () => {
    if (Object.keys(listeningAnswers).length < activeExam.questions.length) {
      showToast('Lütfen tüm dinleme sorularını yanıtla.', 'info');
      return;
    }
    setListeningSubmitted(true);
    let correctCount = 0;
    activeExam.questions.forEach((q, idx) => {
      if (listeningAnswers[idx] === q.correct) {
        correctCount++;
      } else {
        addMistakeNote({
          source: 'quiz',
          subject: 'İngilizce',
          topic: activeExam.title,
          question: q.q,
          correctAnswerText: q.options[q.correct],
          explanation: q.note,
        });
      }
    });
    const xp = correctCount === activeExam.questions.length ? 35 : 20;
    addXP(xp, `İngilizce Dinleme Sınavı (${correctCount}/${activeExam.questions.length})`);
    showToast(`Dinleme sınavı tamamlandı: ${correctCount}/${activeExam.questions.length} doğru (+${xp} XP)`, 'reward');
  };

  const activeDrill = PRONUNCIATION_DRILLS[drillIdx];

  const handleEvaluatePronunciation = async () => {
    if (!enTranscript.trim()) {
      showToast('Önce mikrofona İngilizce cümleyi oku veya metni kutuya gir.', 'info');
      return;
    }
    stopRecording();
    setIsEvaluating(true);
    setEnEval(null);
    try {
      const res = await evaluateSpeechWithGemini({
        mode: 'english_pronunciation',
        expectedText: activeDrill.sentence,
        userTranscript: enTranscript,
        gradeLevel,
        model: selectedModel,
      });
      setEnEval(res);
      addXP(25, 'İngilizce Telaffuz Pratiği');
    } catch (err: any) {
      showToast(err?.message || 'Telaffuz analizi yapılamadı.', 'info');
    } finally {
      setIsEvaluating(false);
    }
  };

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              MEB 5. Sınıf Sınav Hazırlığı · Konuşma &amp; Dinleme Stüdyosu
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Türkçe Konuşma &amp; İngilizce Dinleme/Telaffuz Sınavı
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              Mikrofonunla konuşma provası yapıp yapay zekâ puanı al, İngilizce dinleme sınavlarını farklı hızlarda dinleyerek çöz ve telaffuzunu geliştir.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => {
                stopRecording();
                stopTTS();
                setTab('turkish_speaking');
              }}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg whitespace-nowrap transition ${
                tab === 'turkish_speaking'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5 text-rose-600" />
              <span>Türkçe Konuşma</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopRecording();
                stopTTS();
                setTab('listening_exam');
              }}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg whitespace-nowrap transition ${
                tab === 'listening_exam'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              <Headphones className="h-3.5 w-3.5 text-indigo-600" />
              <span>İngilizce Dinleme</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopRecording();
                stopTTS();
                setTab('english_pronunciation');
              }}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg whitespace-nowrap transition ${
                tab === 'english_pronunciation'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              <Mic className="h-3.5 w-3.5 text-emerald-600" />
              <span>Telaffuz Koçu</span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: TURKISH SPEAKING EXAM */}
      {tab === 'turkish_speaking' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              01. Konuşma Sınavı Konusu Seç
            </h2>
            <div className="space-y-2">
              {TURKISH_TOPICS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedTopicIdx(idx);
                    setCustomTopic('');
                    setEvalResult(null);
                  }}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    selectedTopicIdx === idx && !customTopic.trim()
                      ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-500 dark:bg-indigo-950/30'
                      : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{item.title}</div>
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Veya Kendi Sınav Konunu Yaz
              </label>
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Örn: Spor yapmanın sağlığımıza faydaları..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            {!customTopic.trim() && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-1.5">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Konuşma Planı İpuçları
                </div>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4">
                  {TURKISH_TOPICS[selectedTopicIdx].hints.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  02. Mikrofonla Konuş veya Metni Düzenle
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Konu: {customTopic.trim() || TURKISH_TOPICS[selectedTopicIdx].title}
                </p>
              </div>
              <div className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                Süre: {formatDuration(timerSec)}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {!isRecording ? (
                <button
                  type="button"
                  onClick={() => startRecording('tr-TR')}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2.5 text-xs font-bold text-white transition"
                >
                  <Mic className="h-4 w-4" />
                  <span>Mikrofonu Başlat (Türkçe)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-bold text-white transition"
                >
                  <MicOff className="h-4 w-4 text-rose-400" />
                  <span>Kaydı Durdur</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setTrTranscript('');
                  setEvalResult(null);
                  setTimerSec(0);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Temizle</span>
              </button>
            </div>

            <textarea
              value={trTranscript}
              onChange={(e) => setTrTranscript(e.target.value)}
              rows={6}
              placeholder="Mikrofonu başlattığında söylediklerin buraya anında dökülür. İstersen doğrudan klavyeden örnek konuşma metnini de yazabilirsin..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500 tabular-nums">
                {trTranscript.trim() ? trTranscript.trim().split(/\s+/).length : 0} kelime
              </span>
              <button
                type="button"
                disabled={isEvaluating || !trTranscript.trim()}
                onClick={handleEvaluateTurkish}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-5 py-2.5 text-xs font-bold text-white transition"
              >
                <Sparkles className="h-4 w-4" />
                <span>{isEvaluating ? 'Değerlendiriliyor...' : 'Yapay Zekâ ile Puanla (+30 XP)'}</span>
              </button>
            </div>

            {evalResult && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20 space-y-3">
                <div className="flex items-center justify-between border-b border-emerald-200/70 dark:border-emerald-900/50 pb-2.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-900 dark:text-emerald-200">
                    <Award className="h-4 w-4 text-emerald-600" />
                    <span>Konuşma Sınavı Değerlendirmesi</span>
                  </div>
                  <span className="text-lg font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
                    {evalResult.score} / 100
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  <strong>Akıcılık &amp; İçerik:</strong> {evalResult.fluencyNote}
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  <strong>Güçlü Yönün:</strong> {evalResult.strength}
                </p>
                <div className="space-y-1">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Gelişim Önerileri:</div>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                    {evalResult.tips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
                <p className="text-xs text-indigo-700 dark:text-indigo-300 font-semibold">
                  Sıradaki Hedef: {evalResult.nextChallenge}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ENGLISH LISTENING EXAM */}
      {tab === 'listening_exam' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {LISTENING_EXAMS.map((ex, i) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => {
                  stopTTS();
                  setExamIdx(i);
                  setListeningAnswers({});
                  setListeningSubmitted(false);
                  setShowScript(false);
                }}
                className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                  examIdx === i
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {ex.title}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{activeExam.level}</div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{activeExam.title}</h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakEnglishText(activeExam.script, 1.0)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-3.5 py-2 text-xs font-bold text-white transition"
                >
                  <Play className="h-3.5 w-3.5 fill-white" />
                  <span>Dinle (Normal 1.0x)</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakEnglishText(activeExam.script, 0.75)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 px-3.5 py-2 text-xs font-bold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300 transition"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Yavaş Dinle (0.75x)</span>
                </button>
                {isSpeakingTTS && (
                  <button
                    type="button"
                    onClick={stopTTS}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white"
                  >
                    <Square className="h-3 w-3 fill-white" />
                    <span>Durdur</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowScript(!showScript)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {showScript ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{showScript ? 'Metni Gizle' : 'Metni Göster'}</span>
                </button>
              </div>
            </div>

            {showScript && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 leading-relaxed">
                {activeExam.script}
              </div>
            )}

            <div className="space-y-4">
              {activeExam.questions.map((q, qIdx) => {
                const chosen = listeningAnswers[qIdx];
                return (
                  <div
                    key={qIdx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                  >
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {qIdx + 1}. {q.q}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = chosen === optIdx;
                        const isCorrect = optIdx === q.correct;
                        let style =
                          'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200';
                        if (listeningSubmitted) {
                          if (isCorrect) {
                            style = 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200';
                          } else if (isSelected) {
                            style = 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200';
                          }
                        } else if (isSelected) {
                          style = 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200';
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={listeningSubmitted}
                            onClick={() =>
                              setListeningAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                            }
                            className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${style}`}
                          >
                            <span>
                              {String.fromCharCode(65 + optIdx)}) {opt}
                            </span>
                            {listeningSubmitted && isCorrect && (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                            )}
                            {listeningSubmitted && !isCorrect && isSelected && (
                              <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {listeningSubmitted && (
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        {q.note}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-2">
              {listeningSubmitted ? (
                <button
                  type="button"
                  onClick={() => {
                    setListeningAnswers({});
                    setListeningSubmitted(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-bold text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Tekrar Çöz</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitListening}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Cevapları Kontrol Et (+35 XP)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ENGLISH PRONUNCIATION COACH */}
      {tab === 'english_pronunciation' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              İngilizce Telaffuz Koçu
            </h2>
            <div className="flex gap-1.5">
              {PRONUNCIATION_DRILLS.map((d, i) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    stopRecording();
                    setDrillIdx(i);
                    setEnTranscript('');
                    setEnEval(null);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    drillIdx === i
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  Cümle {i + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-5 dark:border-indigo-900/50 dark:bg-indigo-950/20 space-y-3">
            <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              Hedef Cümle (Önce dinle, sonra mikrofondan oku)
            </div>
            <div className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {activeDrill.sentence}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              Türkçe Anlamı: {activeDrill.tr}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => speakEnglishText(activeDrill.sentence, 0.95)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-3.5 py-2 text-xs font-bold text-white"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Örnek Telaffuzu Dinle</span>
              </button>
              <button
                type="button"
                onClick={() => speakEnglishText(activeDrill.sentence, 0.7)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300"
              >
                <span>Yavaş Dinle (0.7x)</span>
              </button>
              {!isRecording ? (
                <button
                  type="button"
                  onClick={() => {
                    setEnTranscript('');
                    startRecording('en-US');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-3.5 py-2 text-xs font-bold text-white"
                >
                  <Mic className="h-3.5 w-3.5" />
                  <span>İngilizce Oku (Mikrofon)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white"
                >
                  <MicOff className="h-3.5 w-3.5 text-rose-400" />
                  <span>Durdur</span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Algılanan Okunuşun (İstersen elle de yazabilirsin)
            </label>
            <input
              type="text"
              value={enTranscript}
              onChange={(e) => setEnTranscript(e.target.value)}
              placeholder="Mikrofona okuduğunda burada görünecek..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={isEvaluating || !enTranscript.trim()}
              onClick={handleEvaluatePronunciation}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-5 py-2.5 text-xs font-bold text-white transition"
            >
              <Sparkles className="h-4 w-4" />
              <span>{isEvaluating ? 'Analiz Ediliyor...' : 'Telaffuzumu Puanla (+25 XP)'}</span>
            </button>
          </div>

          {enEval && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                  Telaffuz Puanın
                </span>
                <span className="text-lg font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
                  %{enEval.score}
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">{enEval.fluencyNote}</p>
              <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                {enEval.tips.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
