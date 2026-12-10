import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Minimize2,
  Maximize2,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  BookOpen,
  CheckCircle2,
  Flame,
  Brain,
  Lightbulb,
  Clock,
  Layers,
  ChevronRight,
  ShieldCheck,
  Send,
  Loader2,
  HelpCircle,
  FileText
} from 'lucide-react';
import { askGeminiTeacher, generateSummaryWithFlashcards } from '../../services/geminiService';
import { Subject } from '../../types';

export const FocusModeOverlay: React.FC = () => {
  const {
    focusMode,
    exitFocusMode,
    gradeLevel,
    selectedModel,
    addXP,
    showToast,
  } = useApp();

  // Focus Timer state (Pomodoro style)
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);

  // Subject and Topic
  const [subject, setSubject] = useState<Subject>('Matematik');
  const [topic, setTopic] = useState('Cebirsel İfadeler ve Denklem Çözme');
  const [summaryData, setSummaryData] = useState<{
    summary: string;
    keyPoints: string[];
    memoryTip: string;
  } | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);

  // Ambient sound / White noise
  const [ambientSound, setAmbientSound] = useState<'none' | 'rain' | 'library' | 'waves'>('none');
  const [audioCtx, setAudioCtx] = useState<AudioContext | null>(null);
  const [audioOsc, setAudioOsc] = useState<any>(null);

  // Focus Notes
  const [focusNotes, setFocusNotes] = useState('');
  const [notesSaved, setNotesSaved] = useState(false);

  // AI Quick Mentor in Focus Mode
  const [quickQuestion, setQuickQuestion] = useState('');
  const [quickAnswer, setQuickAnswer] = useState<string | null>(null);
  const [isAskingAi, setIsAskingAi] = useState(false);

  // Timer countdown effect
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prevSec) => {
          if (prevSec > 0) {
            return prevSec - 1;
          } else {
            setTimerMinutes((prevMin) => {
              if (prevMin > 0) {
                return prevMin - 1;
              } else {
                // Timer finished!
                setIsTimerRunning(false);
                setCompletedSessions((s) => s + 1);
                addXP(50, 'Odaklanma seansını tamamlama');
                showToast('Tebrikler! 25 dakikalık odak seansını tamamladın! (+50 XP) 🏆', 'reward');
                return 25;
              }
            });
            return 59;
          }
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  // Load summary on open or topic change
  useEffect(() => {
    if (!focusMode) return;
    let isMounted = true;
    setLoadingSummary(true);

    generateSummaryWithFlashcards(subject, topic, gradeLevel, selectedModel)
      .then((res: any) => {
        if (isMounted && res) {
          setSummaryData({
            summary: res.summary,
            keyPoints: res.keyPoints || [],
            memoryTip: res.memoryTip || '',
          });
        }
      })
      .catch(() => {
        if (isMounted) {
          setSummaryData({
            summary: `${topic} konusunda MEB sınavlarında başarılı olmak için kavramsal temelleri kavramak, modelleme yapmak ve işlem adımlarını sırayla uygulamak gerekir.`,
            keyPoints: [
              'Soruyu dikkatle oku ve verilenleri listele.',
              'Adım adım işlem yaparak sağlama yap.',
              'Önemli kuralları ve formülleri göz önünde tut.',
            ],
            memoryTip: 'Kavram haritası çıkarmak derin odaklanmanı kolaylaştırır!',
          });
        }
      })
      .finally(() => {
        if (isMounted) setLoadingSummary(false);
      });

    return () => {
      isMounted = false;
    };
  }, [focusMode, subject, topic, gradeLevel]);

  // Ambient sound synthesizer using Web Audio API (real procedural audio, no external assets needed!)
  useEffect(() => {
    if (ambientSound === 'none') {
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        setAudioCtx(null);
      }
      return;
    }

    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      // Generate soothing noise
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        // Brown noise / pink noise generator
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 0.15; // gentle volume
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      // Filter
      const filter = ctx.createBiquadFilter();
      if (ambientSound === 'rain') {
        filter.type = 'lowpass';
        filter.frequency.value = 800;
      } else if (ambientSound === 'waves') {
        filter.type = 'bandpass';
        filter.frequency.value = 400;
      } else {
        // library
        filter.type = 'lowpass';
        filter.frequency.value = 350;
      }

      const gain = ctx.createGain();
      gain.gain.value = 0.12;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();

      setAudioCtx(ctx);
      setAudioOsc(noise);

      return () => {
        try {
          noise.stop();
          ctx.close();
        } catch {}
      };
    } catch {
      // Audio not permitted or error
    }
  }, [ambientSound]);

  if (!focusMode) return null;

  // Handle Quick Question to Gemini
  const handleAskQuickAi = async () => {
    if (!quickQuestion.trim() || isAskingAi) return;
    setIsAskingAi(true);
    setQuickAnswer(null);

    try {
      const prompt = `[ODAK MODU DERSLİK SORUSU]\nKonu: ${subject} - ${topic}\nÖğrenci Sorusu: "${quickQuestion}"\nLütfen dikkat dağıtmadan doğrudan, net, en fazla 2-3 cümlelik nokta atışı bir yanıt ver.`;
      const res = await askGeminiTeacher(prompt, [], gradeLevel, subject, selectedModel);
      setQuickAnswer(res.text);
      addXP(10, 'Odak modunda soru sorma');
    } catch {
      setQuickAnswer(
        'Bu soruda dikkat edilmesi gereken ana unsur, temel işlem adımlarını sırayla uygulamak ve işlem önceliğini gözetmektir.'
      );
    } finally {
      setIsAskingAi(false);
    }
  };

  const handleSaveNotes = () => {
    localStorage.setItem(`eduwiki_focus_notes_${subject}`, focusNotes);
    setNotesSaved(true);
    showToast('Odak notları kaydedildi! ✍️', 'success');
    setTimeout(() => setNotesSaved(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-slate-100 backdrop-blur-xl animate-in fade-in duration-200 overflow-y-auto">
      {/* TOP HEADER: Focus Bar */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-800/80 bg-slate-950/90 px-4 sm:px-8 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-[#e11d48] to-purple-600 text-white shadow-md">
            <Brain className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-white">EduWiki Odak Modu</span>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-black text-emerald-400 border border-emerald-500/30">
                Tam Ekran • Sıfır Dikkat Dağınıklığı
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {subject} • {topic}
            </p>
          </div>
        </div>

        {/* Focus Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Ambient Sound Selector */}
          <div className="hidden sm:flex items-center gap-1 rounded-xl bg-slate-900 border border-slate-800 p-1 text-xs font-semibold">
            <span className="px-2 text-slate-400 text-[11px]">Ambiyans:</span>
            <button
              onClick={() => setAmbientSound('none')}
              className={`px-2 py-1 rounded-lg transition ${
                ambientSound === 'none' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Kapalı
            </button>
            <button
              onClick={() => setAmbientSound('rain')}
              className={`px-2 py-1 rounded-lg transition ${
                ambientSound === 'rain' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              🌧️ Yağmur
            </button>
            <button
              onClick={() => setAmbientSound('library')}
              className={`px-2 py-1 rounded-lg transition ${
                ambientSound === 'library' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              📖 Kütüphane
            </button>
          </div>

          {/* Exit Focus Mode Button */}
          <button
            onClick={exitFocusMode}
            className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-950/40 px-3.5 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-900/60 transition shadow-xs"
            title="Odak Modundan Çık (ESC veya Tıkla)"
          >
            <Minimize2 className="h-4 w-4" />
            <span>Odak Modundan Çık</span>
          </button>
        </div>
      </header>

      {/* MAIN FOCUS CONTENT CONTAINER */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4 sm:p-8 space-y-6">
        {/* TOP STATUS: Pomodoro Timer & Quick Subject Switch */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          {/* A) Pomodoro Focus Timer (5 cols) */}
          <div className="md:col-span-5 rounded-3xl border border-slate-800 bg-slate-900/80 p-6 flex flex-col justify-between items-center text-center shadow-lg relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 via-rose-500 to-purple-500" />
            <div className="flex items-center justify-between w-full mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-indigo-400" />
                Odak Seansı Sayacı
              </span>
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-indigo-300">
                {completedSessions} Seans Tamamlandı
              </span>
            </div>

            {/* Huge Digital Clock */}
            <div className="my-2 select-none">
              <div className="text-5xl sm:text-6xl font-black font-mono tracking-tight text-white drop-shadow-md">
                {String(timerMinutes).padStart(2, '0')}:{String(timerSeconds).padStart(2, '0')}
              </div>
              <span className="text-[11px] font-medium text-slate-400 mt-1 block">
                {isTimerRunning ? '🔥 Derin odaklanma devam ediyor...' : 'Moladasın veya başlamaya hazır'}
              </span>
            </div>

            {/* Timer Buttons */}
            <div className="flex items-center gap-2 mt-4 w-full justify-center">
              <button
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                className={`flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-extrabold shadow-md transition ${
                  isTimerRunning
                    ? 'bg-amber-500 hover:bg-amber-600 text-slate-950'
                    : 'bg-[#e11d48] hover:bg-rose-700 text-white'
                }`}
              >
                {isTimerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-white" />}
                <span>{isTimerRunning ? 'Duraklat' : 'Odaklanmayı Başlat'}</span>
              </button>

              <button
                onClick={() => {
                  setIsTimerRunning(false);
                  setTimerMinutes(25);
                  setTimerSeconds(0);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-800 bg-slate-800/80 text-slate-300 hover:bg-slate-700 transition"
                title="Sayacı Sıfırla (25 dk)"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* B) Active Lesson Focus Topic & Quick Switch (7 cols) */}
          <div className="md:col-span-7 rounded-3xl border border-slate-800 bg-slate-900/80 p-6 flex flex-col justify-between shadow-lg">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  O Anki Odak Konusu
                </span>
                <span className="rounded-full bg-indigo-950 px-2.5 py-0.5 text-[10px] font-bold text-indigo-300 border border-indigo-800/50">
                  MEB Maarif Uyumlu
                </span>
              </div>

              {/* Subject selector pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
                {(['Matematik', 'Fen Bilimleri', 'Türkçe & Edebiyat', 'Sosyal Bilgiler & Tarih', 'İngilizce', 'Kodlama & Robotik'] as Subject[]).map(
                  (s) => (
                    <button
                      key={s}
                      onClick={() => setSubject(s)}
                      className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
                        subject === s
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {s}
                    </button>
                  )
                )}
              </div>

              <div className="mt-3">
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Çalıştığın konuyu gir..."
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm font-bold text-white placeholder-slate-500 outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Memory Tip inside header */}
            {summaryData?.memoryTip && (
              <div className="mt-3 flex items-start gap-2.5 rounded-2xl bg-amber-950/30 border border-amber-900/50 p-3 text-amber-200">
                <Lightbulb className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <p className="text-xs font-medium">
                  <strong>Püf Noktası:</strong> {summaryData.memoryTip}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* CORE LEARNING SUMMARY & KEY TAKEAWAYS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Main Summary Section (7 cols) */}
          <div className="lg:col-span-7 rounded-3xl border border-slate-800 bg-slate-900/80 p-6 space-y-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <BookOpen className="h-4.5 w-4.5 text-indigo-400" />
                <span>Akıllı Ders Özeti ({topic})</span>
              </h3>
              <span className="text-[10px] font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-md">
                Gemini AI
              </span>
            </div>

            {loadingSummary ? (
              <div className="py-8 flex flex-col items-center justify-center space-y-2">
                <Loader2 className="h-6 w-6 text-indigo-400 animate-spin" />
                <span className="text-xs text-slate-400">Özet hazırlanıyor...</span>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-950/50 p-4 rounded-2xl border border-slate-800/60">
                  {summaryData?.summary ||
                    `${topic} konusunda derinlemesine bilgi edinmek için kavram haritası ve problem çözme adımlarını uygulayın.`}
                </p>

                <div className="space-y-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
                    Kritik Kazanımlar & Formüller
                  </span>
                  <div className="space-y-1.5">
                    {summaryData?.keyPoints?.map((kp, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 rounded-xl bg-slate-950/40 p-2.5 border border-slate-800/60"
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="text-xs text-slate-300 leading-relaxed">{kp}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Study Notepad & Gemini Instant Mentor (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Quick Notepad */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 space-y-3 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-indigo-400" />
                  Hızlı Çalışma Notları
                </span>
                <button
                  onClick={handleSaveNotes}
                  className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-indigo-500 transition"
                >
                  {notesSaved ? 'Kaydedildi ✓' : 'Kaydet'}
                </button>
              </div>
              <textarea
                value={focusNotes}
                onChange={(e) => setFocusNotes(e.target.value)}
                placeholder="Önemli formüller, aklına takılanlar ve karalamaların buraya yaz..."
                rows={4}
                className="w-full rounded-2xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            {/* Gemini Quick Q&A (No distraction) */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 space-y-3 shadow-lg">
              <span className="text-xs font-black uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <HelpCircle className="h-3.5 w-3.5" />
                Hızlı Soru Sor (Dikkat Dağıtmadan)
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={quickQuestion}
                  onChange={(e) => setQuickQuestion(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAskQuickAi()}
                  placeholder="Bu konudaki takıldığın bir noktayı sor..."
                  className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-indigo-500"
                />
                <button
                  onClick={handleAskQuickAi}
                  disabled={isAskingAi || !quickQuestion.trim()}
                  className="rounded-xl bg-[#e11d48] px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700 transition disabled:opacity-50"
                >
                  {isAskingAi ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                </button>
              </div>

              {quickAnswer && (
                <div className="rounded-xl bg-slate-950 p-3 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                  <div className="text-[10px] font-bold text-[#e11d48] mb-1">ÖĞRETMEN YANITI:</div>
                  <p>{quickAnswer}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
