import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { MAARIF_5_SUBJECTS, Maarif5Subject, Maarif5ExamQuestion } from '../../data/maarif5Data';
import {
  GraduationCap,
  Clock,
  Award,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
  Sparkles,
  FileText,
  HelpCircle,
  BookOpen
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../../utils/soundEffects';

interface ActiveExamState {
  subject: Maarif5Subject;
  exam: Maarif5Subject['termExams'][0];
  currentQuestionIndex: number;
  answers: Record<number, string | number>;
  awardedPoints: Record<number, number>;
  isCompleted: boolean;
  timeLeftSeconds: number;
}

export const MEBExamCenter: React.FC = () => {
  const { addXP, showToast, searchTarget, clearSearchTarget } = useApp();

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('matematik');
  const [activeExam, setActiveExam] = useState<ActiveExamState | null>(null);
  const [openSolutionForId, setOpenSolutionForId] = useState<number | null>(null);

  const currentSubject = MAARIF_5_SUBJECTS.find(s => s.id === selectedSubjectId) || MAARIF_5_SUBJECTS[0];

  useEffect(() => {
    if (!searchTarget || searchTarget.tab !== 'meb-exams') return;
    const subj = MAARIF_5_SUBJECTS.find((s) => s.id === searchTarget.subjectId);
    if (subj) {
      setSelectedSubjectId(subj.id);
      if (searchTarget.examId) {
        const exam = subj.termExams.find((e) => e.id === searchTarget.examId);
        if (exam) {
          setActiveExam({
            subject: subj,
            exam,
            currentQuestionIndex: 0,
            answers: {},
            awardedPoints: {},
            isCompleted: false,
            timeLeftSeconds: exam.durationMinutes * 60,
          });
          setOpenSolutionForId(null);
        }
      }
    }
    clearSearchTarget();
  }, [searchTarget, clearSearchTarget]);

  // Exam timer
  useEffect(() => {
    if (!activeExam || activeExam.isCompleted) return;

    const timer = setInterval(() => {
      setActiveExam(prev => {
        if (!prev) return null;
        if (prev.timeLeftSeconds <= 1) {
          clearInterval(timer);
          sounds.playTimerBell();
          showToast('Süreniz doldu! Sınavınız tamamlandı.', 'info');
          return { ...prev, timeLeftSeconds: 0, isCompleted: true };
        }
        return { ...prev, timeLeftSeconds: prev.timeLeftSeconds - 1 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeExam?.isCompleted]);

  // Start Exam
  const handleStartExam = (subject: Maarif5Subject, exam: Maarif5Subject['termExams'][0]) => {
    sounds.playClick();
    setActiveExam({
      subject,
      exam,
      currentQuestionIndex: 0,
      answers: {},
      awardedPoints: {},
      isCompleted: false,
      timeLeftSeconds: exam.durationMinutes * 60
    });
    setOpenSolutionForId(null);
  };

  // Format MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Finish and Grade Exam
  const handleFinishExam = () => {
    if (!activeExam) return;

    sounds.playLevelUp();
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 }
    });

    // Calculate total score
    let totalScore = 0;
    activeExam.exam.questions.forEach(q => {
      if (q.type === 'coktan_secmeli') {
        if (activeExam.answers[q.id] === q.correctAnswer) {
          totalScore += q.points;
        }
      } else {
        totalScore += activeExam.awardedPoints[q.id] || q.points; // default to full or awarded
      }
    });

    const earnedXp = Math.round(totalScore * 1.5);
    addXP(earnedXp, `${activeExam.exam.title} Tamamlandı`);
    showToast(`Tebrikler! Sınavdan ${totalScore}/100 aldın ve +${earnedXp} XP kazandın! 🎓`, 'reward');

    setActiveExam(prev => prev ? { ...prev, isCompleted: true } : null);
  };

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* 1. HERO BANNER */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            MEB Ortak Sınav Provası · 5. Sınıf Maarif Modeli
          </p>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Resmi Yazılı Sınav Merkezi
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Milli Eğitim Bakanlığı'nın Türkiye genelinde uyguladığı <strong>1. ve 2. Senaryo</strong> yazılı sınav formatları. Açık uçlu sorular, analitik çözüm basamakları ve 100 üzerinden karne notuyla gerçek sınav provası yap!
          </p>
        </div>

        {/* Floating badge */}
        <div className="hidden lg:flex absolute right-8 top-1/2 -translate-y-1/2 w-32 h-32 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md items-center justify-center text-6xl shadow-2xl">
          🎓
        </div>
      </div>

      {/* 2. IF EXAM IS NOT ACTIVE: SUBJECT SELECTOR & EXAM CARDS */}
      {!activeExam && (
        <div className="space-y-6">
          {/* Subject Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {MAARIF_5_SUBJECTS.map(subject => {
              const isSelected = subject.id === selectedSubjectId;
              return (
                <button
                  key={subject.id}
                  onClick={() => {
                    sounds.playClick();
                    setSelectedSubjectId(subject.id);
                  }}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-xs sm:text-sm whitespace-nowrap transition-all border ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-600 shadow-md scale-102'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <span>{subject.icon}</span>
                  <span>{subject.name}</span>
                </button>
              );
            })}
          </div>

          {/* Exam Cards for Selected Subject */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentSubject.termExams?.length ? (
              currentSubject.termExams.map(exam => (
                <div
                  key={exam.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm hover:border-blue-400 dark:hover:border-blue-500 transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                        {exam.term}
                      </span>
                      <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {exam.durationMinutes} Dakika
                      </span>
                    </div>

                    <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">
                      {exam.title}
                    </h3>

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {exam.scenario} • Toplam {exam.questions.length} Soru • {exam.totalPoints} Puanlık Resmi Değerlendirme
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {exam.questions.map((q, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-semibold text-slate-600 dark:text-slate-300"
                        >
                          Soru {idx + 1}: {q.points} Puan ({q.kazanimKodu})
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => handleStartExam(currentSubject, exam)}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black text-xs sm:text-sm shadow-md hover:opacity-95 transition-all"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>Yazılı Sınavı Başlat (Sayaçlı)</span>
                  </button>
                </div>
              ))
            ) : (
              <div className="col-span-2 text-center py-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 text-slate-500">
                <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm font-bold">Bu derse ait resmi MEB yazılı senaryosu hazırlanıyor.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. ACTIVE EXAM VIEW (REALISTIC EXAM ROOM) */}
      {activeExam && (
        <div className="space-y-6">
          {/* Exam Header Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400">
                <span>{activeExam.subject.name}</span>
                <span>•</span>
                <span>{activeExam.exam.term}</span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-slate-100">
                {activeExam.exam.title}
              </h2>
            </div>

            {/* Timer & Controls */}
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-mono font-black text-base border shadow-sm ${
                activeExam.timeLeftSeconds < 300
                  ? 'bg-rose-50 text-rose-600 border-rose-300 animate-pulse'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
              }`}>
                <Clock className="w-4 h-4 text-blue-600" />
                <span>{formatTime(activeExam.timeLeftSeconds)}</span>
              </div>

              <button
                onClick={() => {
                  sounds.playClick();
                  setActiveExam(null);
                }}
                className="px-3 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors"
              >
                Sınavdan Çık
              </button>
            </div>
          </div>

          {/* Question Navigator */}
          <div className="flex items-center gap-2 overflow-x-auto p-2 bg-slate-100 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800">
            {activeExam.exam.questions.map((q, idx) => {
              const isCurrent = idx === activeExam.currentQuestionIndex;
              const isAnswered = activeExam.answers[q.id] !== undefined;
              return (
                <button
                  key={q.id}
                  onClick={() => {
                    sounds.playClick();
                    setActiveExam(prev => prev ? { ...prev, currentQuestionIndex: idx } : null);
                  }}
                  className={`w-10 h-10 rounded-xl font-black text-xs flex items-center justify-center transition-all ${
                    isCurrent
                      ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-400'
                      : isAnswered
                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300'
                      : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Current Question View */}
          {(() => {
            const currentQ: Maarif5ExamQuestion = activeExam.exam.questions[activeExam.currentQuestionIndex];
            const isSolutionOpen = openSolutionForId === currentQ.id;

            return (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <span className="text-xs font-black uppercase text-blue-600 dark:text-blue-400 tracking-wider">
                    Soru {activeExam.currentQuestionIndex + 1} / {activeExam.exam.questions.length} • Kazanım: {currentQ.kazanimKodu}
                  </span>
                  <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                    {currentQ.points} Puan
                  </span>
                </div>

                {/* Question Text */}
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-line">
                  {currentQ.question}
                </h3>

                {/* Answer Area: Open-Ended or Multi-Choice */}
                {currentQ.type === 'coktan_secmeli' && currentQ.options ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {currentQ.options.map((opt, optIdx) => {
                      const isSelected = activeExam.answers[currentQ.id] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          disabled={activeExam.isCompleted}
                          onClick={() => {
                            sounds.playClick();
                            setActiveExam(prev => prev ? {
                              ...prev,
                              answers: { ...prev.answers, [currentQ.id]: optIdx }
                            } : null);
                          }}
                          className={`flex items-center gap-3 p-4 rounded-2xl border text-xs sm:text-sm font-semibold text-left transition-all ${
                            isSelected
                              ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-blue-400'
                          }`}
                        >
                          <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs uppercase flex-shrink-0 ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                          }`}>
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  /* Open-Ended Written Textbox */
                  <div className="space-y-3 pt-2">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-400">
                      Öğrenci Çözüm ve Cevap Alanı:
                    </label>
                    <textarea
                      rows={4}
                      value={(activeExam.answers[currentQ.id] as string) || ''}
                      disabled={activeExam.isCompleted}
                      onChange={e => {
                        const val = e.target.value;
                        setActiveExam(prev => prev ? {
                          ...prev,
                          answers: { ...prev.answers, [currentQ.id]: val }
                        } : null);
                      }}
                      placeholder="Çözüm basamaklarını ve cevabınızı buraya açıklayınız..."
                      className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    />

                    {/* Button to show model solution and self-grading */}
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => setOpenSolutionForId(isSolutionOpen ? null : currentQ.id)}
                        className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1.5"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>{isSolutionOpen ? 'Öğretmen Model Çözümünü Gizle' : 'Öğretmen Model Çözümü & Puanlama Baremini Gör'}</span>
                      </button>
                    </div>

                    {isSolutionOpen && (
                      <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 text-xs sm:text-sm space-y-2 animate-fadeIn">
                        <div className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>MEB Resmi Cevap Anahtarı:</span>
                        </div>
                        <p className="font-mono text-emerald-950 dark:text-emerald-100">
                          {currentQ.correctAnswer}
                        </p>
                        <div className="font-bold text-emerald-900 dark:text-emerald-200 pt-1">
                          Ayrıntılı Çözüm ve Puanlama Kriteri:
                        </div>
                        <p className="text-emerald-950/80 dark:text-emerald-200/80 leading-relaxed font-mono">
                          {currentQ.solution}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Question Navigation Footer */}
                <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
                  <button
                    disabled={activeExam.currentQuestionIndex <= 0}
                    onClick={() => {
                      sounds.playClick();
                      setActiveExam(prev => prev ? { ...prev, currentQuestionIndex: prev.currentQuestionIndex - 1 } : null);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 disabled:opacity-30 text-xs font-bold transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Önceki Soru</span>
                  </button>

                  {activeExam.currentQuestionIndex < activeExam.exam.questions.length - 1 ? (
                    <button
                      onClick={() => {
                        sounds.playClick();
                        setActiveExam(prev => prev ? { ...prev, currentQuestionIndex: prev.currentQuestionIndex + 1 } : null);
                      }}
                      className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition-colors"
                    >
                      <span>Sonraki Soru</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      onClick={handleFinishExam}
                      className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs sm:text-sm font-black shadow-lg hover:opacity-95 transition-all"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Sınavı Bitir ve Karne Al</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
