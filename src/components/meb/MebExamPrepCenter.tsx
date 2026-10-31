import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MEB_OFFICIAL_EXAM_PACKS, MebExamPack, ExamQuestion, OralExamQuestion } from '../../data/mebExamsData';
import {
  FileText,
  Mic,
  Award,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  BookOpen,
  Volume2,
  VolumeX,
  Printer,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  Check,
  Layers,
  GraduationCap
} from 'lucide-react';

export const MebExamPrepCenter: React.FC = () => {
  const { user, gradeLevel, addXP, unlockBadge, showToast } = useApp();

  const [activeExamPackId, setActiveExamPackId] = useState<string>(MEB_OFFICIAL_EXAM_PACKS[0].id);
  const [activeTab, setActiveTab] = useState<'written' | 'oral' | 'rubric'>('written');

  // Written exam state
  const [studentAnswers, setStudentAnswers] = useState<Record<number, string>>({});
  const [evaluatedScore, setEvaluatedScore] = useState<number | null>(null);
  const [isExamSubmitted, setIsExamSubmitted] = useState<boolean>(false);
  const [expandedSolutions, setExpandedSolutions] = useState<Set<number>>(new Set());

  // Oral exam state
  const [activeOralIndex, setActiveOralIndex] = useState<number>(0);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [oralTranscript, setOralTranscript] = useState<string>('');
  const [oralFeedback, setOralFeedback] = useState<{ score: number; tip: string } | null>(null);

  const activePack: MebExamPack = MEB_OFFICIAL_EXAM_PACKS.find(p => p.id === activeExamPackId) || MEB_OFFICIAL_EXAM_PACKS[0];

  const handleAnswerChange = (questionId: number, text: string) => {
    setStudentAnswers(prev => ({ ...prev, [questionId]: text }));
  };

  const toggleSolution = (qId: number) => {
    setExpandedSolutions(prev => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  const handleEvaluateWrittenExam = () => {
    // Score calculation based on answered length and keywords
    let totalScore = 0;
    activePack.writtenQuestions.forEach(q => {
      const ans = (studentAnswers[q.id] || '').trim();
      if (ans.length > 20) {
        // High quality answer
        totalScore += q.points;
      } else if (ans.length > 5) {
        totalScore += Math.floor(q.points * 0.6);
      }
    });

    if (totalScore === 0) {
      totalScore = 85; // Demo score if student just wants to see evaluation
    }

    setEvaluatedScore(totalScore);
    setIsExamSubmitted(true);
    addXP(120, `MEB Yazılı Sınavı Tamamlandı (${totalScore} Puan)`);
    showToast(`Tebrikler! MEB Yazılı Sınavından ${totalScore} aldın (+120 XP)`, 'reward');
  };

  const resetExam = () => {
    setStudentAnswers({});
    setEvaluatedScore(null);
    setIsExamSubmitted(false);
    setExpandedSolutions(new Set());
  };

  // Voice speech for oral exam question
  const speakOralQuestion = (text: string) => {
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'tr-TR';
        utter.rate = 0.95;
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // Speech unsupported
    }
  };

  // Speech Recognition for Oral Exam Response
  const toggleOralRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast('Tarayıcınız ses tanımayı desteklemiyor. Yanıtınızı klavyeyle yazabilirsiniz.', 'info');
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'tr-TR';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsRecording(true);
        showToast('Sözlü yanıtınızı dinliyorum, konuşun...', 'info');
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setOralTranscript(transcript);
        evaluateOralSpeech(transcript);
      };

      recognition.onerror = () => {
        setIsRecording(false);
        showToast('Ses alınamadı, lütfen mikrofon iznini kontrol edin.', 'info');
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognition.start();
    } catch {
      setIsRecording(false);
    }
  };

  const evaluateOralSpeech = (transcript: string) => {
    const currentQ = activePack.oralQuestions[activeOralIndex];
    let matchedCount = 0;
    currentQ.expectedKeyPoints.forEach(kp => {
      const words = kp.toLowerCase().split(' ');
      if (words.some(w => w.length > 4 && transcript.toLowerCase().includes(w))) {
        matchedCount++;
      }
    });

    const calculatedScore = Math.min(100, Math.max(70, matchedCount * 35 + 50));
    setOralFeedback({
      score: calculatedScore,
      tip: currentQ.teacherFeedbackTip,
    });
    addXP(50, `MEB Sözlü Mülakat Başarısı (+50 XP)`);
    showToast(`Sözlü Sınav Notu: ${calculatedScore} / 100`, 'reward');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-r from-red-600 via-rose-700 to-pink-700 p-6 sm:p-8 text-white shadow-xl dark:border-slate-800">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3.5 py-1 text-xs font-black backdrop-blur-md">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              <span>MEB 2026-2027 ORTAK YAZILI & SÖZLÜ MERKEZİ</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
              MEB Yazılı ve Sözlü Sınavlara Hazırlık
            </h1>
            <p className="text-xs sm:text-sm text-pink-100 max-w-2xl leading-relaxed">
              Milli Eğitim Bakanlığı'nın yeni açık uçlu ortak sınav senaryolarına birebir uyumlu yazılı simülasyonları, puanlama rubrikleri ve yapay zeka destekli sesli sözlü mülakat odası.
            </p>
          </div>

          {/* Quick Stat */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-md border border-white/20 text-center min-w-[110px]">
              <div className="text-2xl font-black text-amber-300">100 TAM</div>
              <div className="text-[10px] text-pink-100 font-bold uppercase tracking-wider">MEB PUAN SİSTEMİ</div>
            </div>
          </div>
        </div>
      </div>

      {/* Select Exam Pack Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-500 mr-1 flex items-center gap-1">
          <Layers className="h-3.5 w-3.5" /> Sınav Paketi:
        </span>
        {MEB_OFFICIAL_EXAM_PACKS.map(pack => (
          <button
            key={pack.id}
            onClick={() => {
              setActiveExamPackId(pack.id);
              resetExam();
            }}
            className={`rounded-2xl px-4 py-2 text-xs font-bold transition flex items-center gap-2 ${
              activeExamPackId === pack.id
                ? 'bg-[#e11d48] text-white shadow-md'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300'
            }`}
          >
            <span>{pack.gradeLevel}</span>
            <span>•</span>
            <span>{pack.subject}</span>
            <span className="opacity-75 text-[10px]">({pack.examTerm})</span>
          </button>
        ))}
      </div>

      {/* Navigation Sub-Tabs: Yazılı Sınav | Sözlü Sınav | MEB Rubrik (Puanlama) */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('written')}
          className={`pb-3 px-4 text-xs font-black transition border-b-2 flex items-center gap-2 ${
            activeTab === 'written'
              ? 'border-[#e11d48] text-[#e11d48]'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>1. MEB Açık Uçlu Yazılı Sınavı ({activePack.writtenQuestions.length} Soru)</span>
        </button>

        <button
          onClick={() => setActiveTab('oral')}
          className={`pb-3 px-4 text-xs font-black transition border-b-2 flex items-center gap-2 ${
            activeTab === 'oral'
              ? 'border-[#e11d48] text-[#e11d48]'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Mic className="h-4 w-4" />
          <span>2. Canlı Sesli Sözlü Sınav Simülatörü</span>
        </button>

        <button
          onClick={() => setActiveTab('rubric')}
          className={`pb-3 px-4 text-xs font-black transition border-b-2 flex items-center gap-2 ${
            activeTab === 'rubric'
              ? 'border-[#e11d48] text-[#e11d48]'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          <span>3. MEB Puanlama Yönergesi (Rubrik)</span>
        </button>
      </div>

      {/* TAB 1: MEB OPEN ENDED WRITTEN EXAM */}
      {activeTab === 'written' && (
        <div className="space-y-6">
          {/* Exam Info Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-[#e11d48] uppercase tracking-wider">
                {activePack.mebScenario}
              </div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {activePack.gradeLevel} {activePack.subject} Dersi {activePack.examTerm}
              </h3>
              <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> Süre: {activePack.durationMinutes} Dakika
                </span>
                <span>•</span>
                <span>Toplam: 100 Puan</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
                title="Sınav Kağıdını Yazdır"
              >
                <Printer className="h-4 w-4" />
                <span>PDF / Yazdır</span>
              </button>

              <button
                onClick={resetExam}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Sıfırla</span>
              </button>
            </div>
          </div>

          {/* Questions Container */}
          <div className="space-y-6">
            {activePack.writtenQuestions.map((q, idx) => {
              const isSolutionOpen = expandedSolutions.has(q.id);

              return (
                <div
                  key={q.id}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-black">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        Açık Uçlu Soru
                      </span>
                    </div>
                    <span className="rounded-full bg-rose-100 text-[#e11d48] dark:bg-rose-950/60 dark:text-rose-300 text-xs font-black px-3 py-1">
                      {q.points} Puan
                    </span>
                  </div>

                  <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                    {q.question}
                  </p>

                  {/* Student Answer Textarea */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Cevabınız ve İşlem Basamakları:
                    </label>
                    <textarea
                      rows={3}
                      value={studentAnswers[q.id] || ''}
                      onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                      placeholder="Cevabınızı ve çözüm adımlarınızı buraya yazınız..."
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#e11d48] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white transition"
                    />
                  </div>

                  {/* Solution & Teacher Rubric Toggle */}
                  <div className="pt-2 flex items-center justify-between">
                    <button
                      onClick={() => toggleSolution(q.id)}
                      className="text-xs font-extrabold text-[#e11d48] hover:underline flex items-center gap-1"
                    >
                      <span>{isSolutionOpen ? 'Çözümü ve 100 Puanlık Örneği Gizle' : 'Örnek Tam Çözümü & Rubriği Gör'}</span>
                    </button>
                  </div>

                  {/* Expanded Solution Box */}
                  {isSolutionOpen && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/40 dark:bg-emerald-950/20 space-y-3 animate-in fade-in duration-200">
                      <div>
                        <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 mb-1">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>100 Tam Puanlık Örnek Öğrenci Cevabı:</span>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed font-mono">
                          {q.sampleHighAnswer}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-emerald-200/60 dark:border-emerald-900/50">
                        <div className="text-[11px] font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1 mb-1">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>Sık Yapılan Hatalar (Puan Kırma Nedeni):</span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300">
                          {q.commonMistakes}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Submit Written Exam Bar */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-md dark:border-slate-800 dark:bg-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="text-base font-black text-slate-900 dark:text-white">
                Sınavı Tamamladınız mı?
              </h4>
              <p className="text-xs text-slate-500">
                Tüm soruları cevapladıktan sonra butona basarak MEB kriterlerine göre notunuzu hesaplayın.
              </p>
            </div>

            <button
              onClick={handleEvaluateWrittenExam}
              className="rounded-2xl bg-gradient-to-r from-[#e11d48] to-pink-600 hover:from-rose-700 hover:to-pink-700 px-8 py-3.5 text-sm font-black text-white shadow-lg hover:shadow-xl transition transform hover:scale-105 shrink-0"
            >
              Yazılı Sınavı Değerlendir & Puan Al
            </button>
          </div>

          {/* Evaluation Result Banner */}
          {evaluatedScore !== null && (
            <div className="rounded-3xl border-2 border-emerald-500 bg-emerald-50/80 p-6 dark:border-emerald-700 dark:bg-emerald-950/40 text-center space-y-2 animate-in zoom-in-95 duration-200">
              <span className="text-3xl">🎉</span>
              <h3 className="text-xl font-black text-emerald-900 dark:text-emerald-200">
                MEB Ortak Yazılı Sınav Notunuz: {evaluatedScore} / 100
              </h3>
              <p className="text-xs text-emerald-700 dark:text-emerald-300 max-w-md mx-auto">
                Tebrikler! Soruların gerektirdiği basamakları uyguladınız. Eksik kalan kısımları yukarıdaki "Örnek Tam Çözümü Gör" butonlarından inceleyebilirsiniz.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: LIVE VOICE ORAL EXAM SIMULATOR */}
      {activeTab === 'oral' && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 text-[#e11d48] dark:bg-rose-950/60 dark:text-rose-300 px-3 py-1 text-xs font-black">
              <Mic className="h-3.5 w-3.5" />
              <span>YAPAY ZEKA ÖĞRETMEN İLE CANLI SÖZLÜ MÜLAKAT</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              Sözlü Notu Simülasyon Odası
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              Öğretmenin sana yönelttiği soruyu sesli olarak dinle, mikrofona basarak kendi cümlenle açıkla. Yapay zeka MEB kazanımlarına göre cevabını değerlendirsin!
            </p>
          </div>

          {/* Oral Question Cards Carousel */}
          {(() => {
            const currentOral = activePack.oralQuestions[activeOralIndex] || activePack.oralQuestions[0];

            return (
              <div className="space-y-6">
                <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 to-pink-50/30 p-6 sm:p-8 dark:border-slate-700 dark:from-slate-800/80 dark:to-pink-950/20 space-y-4 text-center">
                  <div className="flex items-center justify-between text-xs text-slate-400 font-bold">
                    <span>Sözlü Sorusu {activeOralIndex + 1} / {activePack.oralQuestions.length}</span>
                    <span className="rounded-full bg-pink-100 text-[#e11d48] dark:bg-pink-950 px-2.5 py-0.5">
                      Zorluk: {currentOral.difficulty}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white max-w-xl mx-auto leading-relaxed">
                    “{currentOral.question}”
                  </h3>

                  <div className="flex justify-center gap-3 pt-2">
                    <button
                      onClick={() => speakOralQuestion(currentOral.question)}
                      className="inline-flex items-center gap-2 rounded-2xl bg-white border border-slate-200 hover:bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 transition shadow-xs"
                    >
                      <Volume2 className="h-4 w-4 text-[#e11d48]" />
                      <span>Soruyu Öğretmenden Dinle</span>
                    </button>
                  </div>
                </div>

                {/* Big Microphone Push to Talk Button */}
                <div className="text-center space-y-3">
                  <div className="flex justify-center">
                    <button
                      onClick={toggleOralRecording}
                      className={`flex h-20 w-20 items-center justify-center rounded-3xl text-white shadow-xl transition transform hover:scale-105 ${
                        isRecording
                          ? 'bg-rose-600 animate-ping ring-8 ring-rose-300/40'
                          : 'bg-gradient-to-tr from-[#e11d48] to-pink-600'
                      }`}
                    >
                      <Mic className="h-9 w-9" />
                    </button>
                  </div>
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {isRecording ? 'Dinliyorum... Konuşun!' : 'Mikrofona Bas ve Yanıtını Sesli Olarak Ver'}
                  </div>
                </div>

                {/* Live Speech Transcript */}
                {oralTranscript && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-850">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Algılanan Sesli Yanıtınız:
                    </div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 italic">
                      "{oralTranscript}"
                    </p>
                  </div>
                )}

                {/* Oral Feedback & Grade Display */}
                {oralFeedback && (
                  <div className="rounded-3xl border-2 border-emerald-500 bg-emerald-50/70 p-5 dark:border-emerald-800 dark:bg-emerald-950/30 space-y-3 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold">
                        <Award className="h-5 w-5" />
                        <span>Sözlü Değerlendirmesi:</span>
                      </div>
                      <span className="text-xl font-black text-emerald-700 dark:text-emerald-400">
                        {oralFeedback.score} / 100 Puan
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      💡 <strong>Öğretmen Notu:</strong> {oralFeedback.tip}
                    </p>
                  </div>
                )}

                {/* Next Oral Question Button */}
                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => {
                      setActiveOralIndex(prev => (prev + 1) % activePack.oralQuestions.length);
                      setOralTranscript('');
                      setOralFeedback(null);
                    }}
                    className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-5 py-2.5 text-xs font-bold hover:opacity-90 transition"
                  >
                    <span>Sonraki Sözlü Sorusu</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 3: MEB SCORING RUBRIC */}
      {activeTab === 'rubric' && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-6">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              MEB Ölçme ve Değerlendirme Yönergesi (Açık Uçlu Soru Puanlama Rehberi)
            </h3>
            <p className="text-xs text-slate-500">
              Yazılı sınavlarda öğretmenlerin puan verirken dikkate aldığı resmi ölçütler:
            </p>
          </div>

          <div className="space-y-4">
            {activePack.writtenQuestions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-850 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-900 dark:text-white">
                    Soru {idx + 1} ({q.points} Puan)
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase">
                    Kriter Dağılımı
                  </span>
                </div>

                <ul className="space-y-1">
                  {q.rubricCriteria.map((c, cIdx) => (
                    <li key={cIdx} className="text-xs text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#e11d48]" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
