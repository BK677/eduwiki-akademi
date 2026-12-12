import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MEB_OFFICIAL_EXAM_PACKS, MebExamPack } from '../../data/mebExamsData';
import { MathRichText } from '../MathRichText';
import {
  FileText,
  Mic,
  Award,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Volume2,
  Printer,
  ArrowRight,
  ShieldCheck,
  Layers,
  GraduationCap,
  History,
  BookOpen,
  X
} from 'lucide-react';

type GradeFilter = '5. Sınıf' | '8. Sınıf (LGS)' | '12. Sınıf (YKS)' | 'Tümü';
type TermFilter = 'Tümü' | '1. Dönem 1. Yazılı' | '1. Dönem 2. Yazılı' | '2. Dönem 1. Yazılı' | '2. Dönem 2. Yazılı';

export const MebExamPrepCenter: React.FC = () => {
  const { user, addXP, showToast, examResults, recordExamResult, addMistakeNote, globalSearchIntent } = useApp();

  const [gradeFilter, setGradeFilter] = useState<GradeFilter>('5. Sınıf');
  const [termFilter, setTermFilter] = useState<TermFilter>('Tümü');
  const [activeExamPackId, setActiveExamPackId] = useState<string>(MEB_OFFICIAL_EXAM_PACKS[0].id);
  const [activeTab, setActiveTab] = useState<'written' | 'oral' | 'rubric'>('written');

  // Written exam state
  const [studentAnswers, setStudentAnswers] = useState<Record<number, string>>({});
  const [evaluatedScore, setEvaluatedScore] = useState<number | null>(null);
  const [isExamSubmitted, setIsExamSubmitted] = useState<boolean>(false);
  const [expandedSolutions, setExpandedSolutions] = useState<Set<number>>(new Set());
  const [showPrintSheet, setShowPrintSheet] = useState<boolean>(false);
  const [includeAnswerKeyInPrint, setIncludeAnswerKeyInPrint] = useState<boolean>(false);

  // Oral exam state
  const [activeOralIndex, setActiveOralIndex] = useState<number>(0);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [oralTranscript, setOralTranscript] = useState<string>('');
  const [oralFeedback, setOralFeedback] = useState<{ score: number; tip: string } | null>(null);

  useEffect(() => {
    if (!globalSearchIntent?.examPackId) return;
    const pack = MEB_OFFICIAL_EXAM_PACKS.find((p) => p.id === globalSearchIntent.examPackId);
    if (!pack) return;
    setGradeFilter(
      pack.gradeLevel === '5. Sınıf' || pack.gradeLevel === '8. Sınıf (LGS)' || pack.gradeLevel === '12. Sınıf (YKS)'
        ? pack.gradeLevel
        : 'Tümü'
    );
    setTermFilter('Tümü');
    setActiveExamPackId(pack.id);
    setStudentAnswers({});
    setEvaluatedScore(null);
    setIsExamSubmitted(false);
    setExpandedSolutions(new Set());
  }, [globalSearchIntent]);

  const filteredPacks = useMemo(() => {
    return MEB_OFFICIAL_EXAM_PACKS.filter((pack) => {
      const matchGrade = gradeFilter === 'Tümü' || pack.gradeLevel === gradeFilter;
      const matchTerm = termFilter === 'Tümü' || pack.examTerm === termFilter;
      return matchGrade && matchTerm;
    });
  }, [gradeFilter, termFilter]);

  const activePack: MebExamPack = useMemo(() => {
    const exact = filteredPacks.find((p) => p.id === activeExamPackId);
    if (exact) return exact;
    return filteredPacks[0] || MEB_OFFICIAL_EXAM_PACKS[0];
  }, [filteredPacks, activeExamPackId]);

  const packHistory = useMemo(
    () => examResults.filter((r) => r.examPackId === activePack.id),
    [examResults, activePack.id]
  );

  const bestPackScore = useMemo(() => {
    if (packHistory.length === 0) return null;
    return Math.max(...packHistory.map((h) => h.score));
  }, [packHistory]);

  const handleSelectGradeFilter = (g: GradeFilter) => {
    setGradeFilter(g);
    const nextList = MEB_OFFICIAL_EXAM_PACKS.filter((pack) => {
      const matchGrade = g === 'Tümü' || pack.gradeLevel === g;
      const matchTerm = termFilter === 'Tümü' || pack.examTerm === termFilter;
      return matchGrade && matchTerm;
    });
    if (nextList.length > 0 && !nextList.some((p) => p.id === activeExamPackId)) {
      setActiveExamPackId(nextList[0].id);
      resetExam();
    }
  };

  const handleSelectTermFilter = (t: TermFilter) => {
    setTermFilter(t);
    const nextList = MEB_OFFICIAL_EXAM_PACKS.filter((pack) => {
      const matchGrade = gradeFilter === 'Tümü' || pack.gradeLevel === gradeFilter;
      const matchTerm = t === 'Tümü' || pack.examTerm === t;
      return matchGrade && matchTerm;
    });
    if (nextList.length > 0 && !nextList.some((p) => p.id === activeExamPackId)) {
      setActiveExamPackId(nextList[0].id);
      resetExam();
    }
  };

  const handleAnswerChange = (questionId: number, text: string) => {
    setStudentAnswers((prev) => ({ ...prev, [questionId]: text }));
  };

  const toggleSolution = (qId: number) => {
    setExpandedSolutions((prev) => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  const handleEvaluateWrittenExam = () => {
    let totalScore = 0;
    let answeredCount = 0;
    const missedQuestions: { q: typeof activePack.writtenQuestions[number]; ans: string }[] = [];

    activePack.writtenQuestions.forEach((q) => {
      const ans = (studentAnswers[q.id] || '').trim();
      if (ans.length > 0) answeredCount++;

      let qScore = 0;

      if (q.type === 'multiple_choice' && q.options && q.options.length > 0) {
        const normalizedAns = ans.toLowerCase();
        const normalizedCorrect = q.correctAnswer.trim().toLowerCase();
        if (
          normalizedAns &&
          (normalizedAns === normalizedCorrect ||
            normalizedAns.startsWith(`${normalizedCorrect})`) ||
            normalizedCorrect.startsWith(normalizedAns))
        ) {
          qScore = q.points;
        }
      } else {
        const expectedTokens = q.correctAnswer
          .toLowerCase()
          .replace(/[^\p{L}\p{N}\s]/gu, ' ')
          .split(/\s+/)
          .filter((w) => w.length > 2);
        const ansLower = ans.toLowerCase();
        const matchedTokens = expectedTokens.filter((tok) => ansLower.includes(tok)).length;

        if (ans.length >= 20 && (matchedTokens >= 2 || (expectedTokens.length === 1 && matchedTokens === 1) || expectedTokens.length === 0)) {
          qScore = q.points;
        } else if (ans.length >= 8 && matchedTokens >= 1) {
          qScore = Math.round(q.points * 0.85);
        } else if (ans.length >= 12) {
          qScore = Math.round(q.points * 0.6);
        } else if (ans.length >= 3 && matchedTokens >= 1) {
          qScore = Math.round(q.points * 0.65);
        } else if (ans.length >= 3) {
          qScore = Math.round(q.points * 0.35);
        }
      }

      totalScore += qScore;
      if (qScore < q.points) {
        missedQuestions.push({ q, ans });
      }
    });

    if (answeredCount === 0) {
      showToast('Değerlendirme için en az bir soruya yanıt yazmalı veya şık seçmelisin. Örnek çözümleri inceleyebilirsin.', 'info');
      return;
    }

    totalScore = Math.min(100, Math.max(0, totalScore));
    setEvaluatedScore(totalScore);
    setIsExamSubmitted(true);

    missedQuestions.forEach(({ q, ans }) => {
      addMistakeNote({
        source: 'meb_written',
        subject: activePack.subject,
        topic: `${activePack.examTerm} — ${activePack.mebScenario}`,
        question: q.question,
        correctAnswerText: q.sampleHighAnswer,
        explanation: `Sık Yapılan Hata: ${q.commonMistakes}`,
        studentAnswer: ans || '(Boş bırakıldı)',
      });
    });

    recordExamResult({
      examPackId: activePack.id,
      subject: activePack.subject,
      examTerm: activePack.examTerm,
      gradeLevel: activePack.gradeLevel,
      score: totalScore,
      totalPoints: activePack.totalPoints,
      mode: 'written',
    });

    addXP(120, `MEB Yazılı Sınavı Kaydedildi (${totalScore} Puan)`);
    showToast(
      missedQuestions.length > 0
        ? `${activePack.subject} notun ${totalScore}/100 kaydedildi! Eksik ${missedQuestions.length} soru Hata Defterine eklendi (+120 XP)`
        : `Harika! ${activePack.subject} ${activePack.examTerm} notun ${totalScore}/100 olarak kaydedildi (+120 XP)`,
      'reward'
    );
  };

  const resetExam = () => {
    setStudentAnswers({});
    setEvaluatedScore(null);
    setIsExamSubmitted(false);
    setExpandedSolutions(new Set());
    setActiveOralIndex(0);
    setOralTranscript('');
    setOralFeedback(null);
  };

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

  const toggleOralRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast('Tarayıcınız ses tanımayı desteklemiyor. Yanıtınızı aşağıdaki metin alanından gönderebilirsiniz.', 'info');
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
    const currentQ = activePack.oralQuestions[activeOralIndex] || activePack.oralQuestions[0];
    if (!currentQ) return;

    let matchedCount = 0;
    currentQ.expectedKeyPoints.forEach((kp) => {
      const words = kp.toLowerCase().split(' ');
      if (words.some((w) => w.length > 4 && transcript.toLowerCase().includes(w))) {
        matchedCount++;
      }
    });

    const calculatedScore = Math.min(100, Math.max(70, matchedCount * 35 + 50));
    setOralFeedback({
      score: calculatedScore,
      tip: currentQ.teacherFeedbackTip,
    });

    recordExamResult({
      examPackId: activePack.id,
      subject: activePack.subject,
      examTerm: activePack.examTerm,
      gradeLevel: activePack.gradeLevel,
      score: calculatedScore,
      totalPoints: 100,
      mode: 'oral',
    });

    addXP(50, `MEB Sözlü Mülakat Başarısı (+50 XP)`);
    showToast(`Sözlü Sınav Notun: ${calculatedScore} / 100 (Kaydedildi)`, 'reward');
  };

  const printablePaperBody = (
    <div className="bg-white text-slate-900 p-6 sm:p-8 rounded-2xl border border-slate-300 space-y-5 print:border-0 print:p-0 print:rounded-none">
      {/* Official A4 Exam Header */}
      <div className="border-b-2 border-slate-900 pb-4 text-center space-y-1">
        <div className="text-xs font-bold uppercase tracking-widest text-slate-600">
          2026 - 2027 EĞİTİM ÖĞRETİM YILI • TÜRKİYE YÜZYILI MAARİF MODELİ
        </div>
        <h2 className="text-lg font-black uppercase text-slate-950">
          {(user?.schoolName || 'CUMHURİYET ORTAOKULU').toUpperCase()} MÜDÜRLÜĞÜ
        </h2>
        <div className="text-sm font-extrabold text-slate-800">
          {activePack.gradeLevel} {activePack.subject.toUpperCase()} DERSİ — {activePack.examTerm.toUpperCase()}
        </div>
        <div className="text-[11px] font-semibold text-slate-500">
          {activePack.mebScenario} • Süre: {activePack.durationMinutes} Dakika • Toplam: {activePack.totalPoints} Puan
        </div>
      </div>

      {/* Student Metadata Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border border-slate-300 rounded-xl p-3 text-xs bg-slate-50/70">
        <div>
          <span className="text-[10px] font-bold text-slate-500 block">ADI SOYADI</span>
          <span className="font-bold text-slate-900">{user?.name || '................................'}</span>
        </div>
        <div>
          <span className="text-[10px] font-bold text-slate-500 block">SINIF / ŞUBE</span>
          <span className="font-bold text-slate-900">{user?.classGrade || activePack.gradeLevel}</span>
        </div>
        <div>
          <span className="text-[10px] font-bold text-slate-500 block">TARİH</span>
          <span className="font-bold text-slate-900">{new Date().toLocaleDateString('tr-TR')}</span>
        </div>
        <div>
          <span className="text-[10px] font-bold text-slate-500 block">ALDIĞI PUAN</span>
          <span className="font-black text-slate-900">
            {evaluatedScore !== null ? `${evaluatedScore} / ${activePack.totalPoints}` : `....... / ${activePack.totalPoints}`}
          </span>
        </div>
      </div>

      {/* Numbered Questions with Lined Writing Areas or Multiple Choice Options */}
      <div className="space-y-5">
        {activePack.writtenQuestions.map((q, idx) => (
          <div key={q.id} className="break-inside-avoid space-y-2 border-b border-slate-200 pb-4 last:border-b-0">
            <div className="flex items-start justify-between gap-3">
              <div className="text-xs sm:text-sm font-bold text-slate-900 leading-relaxed flex-1">
                <span className="mr-1.5 font-black">Soru {idx + 1}.</span>
                <MathRichText text={q.question} inline />
              </div>
              <span className="shrink-0 rounded-md border border-slate-300 px-2 py-0.5 text-[11px] font-black tabular-nums">
                ({q.points} Puan)
              </span>
            </div>

            {q.type === 'multiple_choice' && q.options && q.options.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-xs text-slate-800">
                {q.options.map((opt, optIdx) => {
                  const isPicked = studentAnswers[q.id] === opt;
                  return (
                    <div
                      key={optIdx}
                      className={`rounded-md border px-2.5 py-1.5 ${
                        isPicked ? 'border-slate-800 bg-slate-100 font-bold' : 'border-slate-300'
                      }`}
                    >
                      <span className="font-black mr-1.5">{String.fromCharCode(65 + optIdx)})</span>
                      <MathRichText text={opt} inline />
                    </div>
                  );
                })}
              </div>
            ) : studentAnswers[q.id]?.trim() ? (
              <div className="rounded-lg border border-slate-300 bg-slate-50 p-2.5 text-xs text-slate-800 whitespace-pre-wrap">
                {studentAnswers[q.id]}
              </div>
            ) : (
              <div className="space-y-4 pt-2">
                <div className="border-b border-dashed border-slate-300 h-4" />
                <div className="border-b border-dashed border-slate-300 h-4" />
                <div className="border-b border-dashed border-slate-300 h-4" />
              </div>
            )}

            {includeAnswerKeyInPrint && (
              <div className="mt-2 rounded-lg border border-emerald-300 bg-emerald-50/50 p-2.5 text-[11px] text-emerald-900">
                <strong>Cevap Anahtarı:</strong> <MathRichText text={q.sampleHighAnswer} inline />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Hidden Direct Print Canvas */}
      <div className="hidden print:block">{printablePaperBody}</div>

      <div className="space-y-6 print:hidden">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-r from-red-600 via-rose-700 to-pink-700 p-6 sm:p-8 text-white shadow-xl dark:border-slate-800">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3.5 py-1 text-xs font-black backdrop-blur-md">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              <span>2026-2027 TÜRKİYE YÜZYILI MAARİF MODELİ • MEB YAZILI MERKEZİ</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
              MEB 1. & 2. Dönem Yazılı & Sözlü Hazırlık
            </h1>
            <p className="text-xs sm:text-sm text-pink-100 max-w-2xl leading-relaxed">
              5. Sınıf Maarif Modeli’ndeki tüm 7 ders için <strong>1. ve 2. Dönem (1. & 2. Yazılı)</strong> açık uçlu sınav senaryoları, 100 puanlık rubrikler ve eksik soruların otomatik işlendiği hata defteri entegrasyonu.
            </p>
          </div>

          {/* Quick Stats */}
          <div className="flex items-center gap-3 shrink-0 tabular-nums">
            <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-md border border-white/20 text-center min-w-[110px]">
              <div className="text-2xl font-black text-amber-300">{MEB_OFFICIAL_EXAM_PACKS.length}</div>
              <div className="text-[10px] text-pink-100 font-bold uppercase tracking-wider">SINAV PAKETİ</div>
            </div>
            <div className="rounded-2xl bg-white/15 p-4 backdrop-blur-md border border-white/20 text-center min-w-[110px]">
              <div className="text-2xl font-black text-emerald-300">{examResults.length}</div>
              <div className="text-[10px] text-pink-100 font-bold uppercase tracking-wider">KAYITLI NOT</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Row: Grade Level + Exam Term */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900 space-y-4 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Grade Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mr-1 flex items-center gap-1">
              <GraduationCap className="h-3.5 w-3.5 text-[#e11d48]" /> Sınıf:
            </span>
            {(['5. Sınıf', '8. Sınıf (LGS)', '12. Sınıf (YKS)', 'Tümü'] as GradeFilter[]).map((g) => (
              <button
                key={g}
                onClick={() => handleSelectGradeFilter(g)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  gradeFilter === g
                    ? 'bg-[#e11d48] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {g === '5. Sınıf' ? '5. Sınıf (Maarif)' : g}
              </button>
            ))}
          </div>

          {/* Term Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mr-1">
              Dönem Sınavı:
            </span>
            {(['Tümü', '1. Dönem 1. Yazılı', '1. Dönem 2. Yazılı', '2. Dönem 1. Yazılı', '2. Dönem 2. Yazılı'] as TermFilter[]).map((t) => (
              <button
                key={t}
                onClick={() => handleSelectTermFilter(t)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  termFilter === t
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Exam Pack Selection Cards */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs font-bold text-slate-500 mr-1 flex items-center gap-1">
            <Layers className="h-3.5 w-3.5" /> Ders & Yazılı:
          </span>
          {filteredPacks.map((pack) => {
            const packBest = examResults
              .filter((r) => r.examPackId === pack.id)
              .reduce<number | null>((max, r) => (max === null || r.score > max ? r.score : max), null);

            return (
              <button
                key={pack.id}
                onClick={() => {
                  setActiveExamPackId(pack.id);
                  resetExam();
                }}
                className={`rounded-2xl px-3.5 py-2 text-xs font-bold transition flex items-center gap-2 border ${
                  activePack.id === pack.id
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-slate-800/70 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <span>{pack.subject}</span>
                <span className="opacity-75 text-[10px]">• {pack.examTerm}</span>
                {packBest !== null && (
                  <span className="rounded-md bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5 text-[10px] font-black tabular-nums">
                    {packBest}p
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation Sub-Tabs: Yazılı Sınav | Sözlü Sınav | MEB Rubrik (Puanlama) */}
      <div className="flex overflow-x-auto border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('written')}
          className={`pb-3 px-4 text-xs font-black transition border-b-2 flex items-center gap-2 whitespace-nowrap ${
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
          className={`pb-3 px-4 text-xs font-black transition border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'oral'
              ? 'border-[#e11d48] text-[#e11d48]'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Mic className="h-4 w-4" />
          <span>2. Sözlü Mülakat Simülatörü</span>
        </button>

        <button
          onClick={() => setActiveTab('rubric')}
          className={`pb-3 px-4 text-xs font-black transition border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'rubric'
              ? 'border-[#e11d48] text-[#e11d48]'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          <span>3. Kazanımlar & Puanlama Rubriği</span>
        </button>
      </div>

      {/* TAB 1: MEB OPEN ENDED WRITTEN EXAM */}
      {activeTab === 'written' && (
        <div className="space-y-6">
          {/* Exam Info Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#e11d48] uppercase tracking-wider">
                  {activePack.mebScenario}
                </div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  {activePack.gradeLevel} {activePack.subject} Dersi — {activePack.examTerm}
                </h3>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1 tabular-nums">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> Süre: {activePack.durationMinutes} Dakika
                  </span>
                  <span>•</span>
                  <span>Toplam: {activePack.totalPoints} Puan</span>
                  {bestPackScore !== null && (
                    <>
                      <span>•</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        En Yüksek Kayıtlı Notun: {bestPackScore} / 100
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setShowPrintSheet(true)}
                  className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 px-3.5 py-2 text-xs font-bold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300 transition"
                  title="Resmi A4 Yazılı Kağıdını Önizle ve PDF Olarak Yazdır"
                >
                  <Printer className="h-4 w-4" />
                  <span>Sınav Kâğıdı & PDF</span>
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

            {/* Outcomes Strip */}
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 border border-slate-200/80 dark:border-slate-700/60 space-y-1.5">
              <div className="text-[11px] font-black text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Bu Sınavda Ölçülen Maarif Modeli Kazanımları:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activePack.learningOutcomes.map((ko, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  >
                    {ko}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Questions Container */}
          <div className="space-y-5">
            {activePack.writtenQuestions.map((q, idx) => {
              const isSolutionOpen = expandedSolutions.has(q.id);

              return (
                <div
                  key={q.id}
                  className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-black tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        {q.type === 'multiple_choice'
                          ? 'Çoktan Seçmeli Soru'
                          : q.type === 'short_answer'
                          ? 'Kısa Cevaplı Soru'
                          : 'Açık Uçlu Soru'}
                      </span>
                    </div>
                    <span className="rounded-full bg-rose-100 text-[#e11d48] dark:bg-rose-950/60 dark:text-rose-300 text-xs font-black px-3 py-1 tabular-nums">
                      {q.points} Puan
                    </span>
                  </div>

                  <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                    <MathRichText text={q.question} />
                  </div>

                  {/* Student Answer: Radio Buttons for Multiple Choice, Textarea for Open-Ended */}
                  {q.type === 'multiple_choice' && q.options && q.options.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      {q.options.map((opt, optIdx) => {
                        const letter = String.fromCharCode(65 + optIdx);
                        const isSelected = studentAnswers[q.id] === opt;
                        const isCorrectOpt =
                          opt.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();

                        let optClass =
                          'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';
                        if (isExamSubmitted) {
                          if (isCorrectOpt) {
                            optClass =
                              'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-200';
                          } else if (isSelected && !isCorrectOpt) {
                            optClass =
                              'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-500 dark:bg-rose-950/40 dark:text-rose-200';
                          }
                        } else if (isSelected) {
                          optClass =
                            'border-[#e11d48] bg-rose-50/70 text-rose-900 ring-2 ring-rose-500/20 dark:border-rose-500 dark:bg-rose-950/40 dark:text-rose-100';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleAnswerChange(q.id, opt)}
                            className={`flex items-center gap-2.5 rounded-2xl border p-3 text-left text-xs sm:text-sm font-semibold transition ${optClass}`}
                          >
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/80 dark:bg-slate-900/80 border border-current/20 text-xs font-black">
                              {letter}
                            </span>
                            <span className="flex-1">
                              <MathRichText text={opt} inline />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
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
                  )}

                  {/* Solution & Teacher Rubric Toggle */}
                  <div className="pt-1 flex items-center justify-between">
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
                        <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-mono">
                          <MathRichText text={q.sampleHighAnswer} />
                        </div>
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
                {isExamSubmitted ? 'Sınav Puanın Hesabına Kaydedildi' : 'Sınavı Tamamladınız mı?'}
              </h4>
              <p className="text-xs text-slate-500">
                Butona bastığınızda yanıtlarınız MEB kriterlerine göre puanlanır ve hesabınıza kalıcı olarak kaydedilir.
              </p>
            </div>

            <button
              onClick={handleEvaluateWrittenExam}
              className="rounded-2xl bg-gradient-to-r from-[#e11d48] to-pink-600 hover:from-rose-700 hover:to-pink-700 px-7 py-3.5 text-sm font-black text-white shadow-lg hover:shadow-xl transition shrink-0"
            >
              Yazılı Sınavı Değerlendir & Kaydet
            </button>
          </div>

          {/* Evaluation Result Banner */}
          {evaluatedScore !== null && (
            <div className="rounded-3xl border-2 border-emerald-500 bg-emerald-50/80 p-6 dark:border-emerald-700 dark:bg-emerald-950/40 text-center space-y-2 animate-in zoom-in-95 duration-200">
              <h3 className="text-xl font-black text-emerald-900 dark:text-emerald-200 tabular-nums">
                MEB Ortak Yazılı Sınav Notunuz: {evaluatedScore} / 100
              </h3>
              <p className="text-xs text-emerald-700 dark:text-emerald-300 max-w-md mx-auto">
                Sonucunuz veritabanına işlendi. Eksik kalan adımları yukarıdaki &quot;Örnek Tam Çözümü Gör&quot; alanından inceleyebilirsiniz.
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
              Sözlü Notu Simülasyon Odası — {activePack.subject}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              Soruyu sesli dinleyin, mikrofona basarak veya aşağıdaki kutuya yazarak kendi cümlelerinizle açıklayın. Sonucunuz doğrudan hesabınıza kaydedilir.
            </p>
          </div>

          {(() => {
            const currentOral = activePack.oralQuestions[activeOralIndex] || activePack.oralQuestions[0];
            if (!currentOral) return null;

            return (
              <div className="space-y-6">
                <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 to-pink-50/30 p-6 sm:p-8 dark:border-slate-700 dark:from-slate-800/80 dark:to-pink-950/20 space-y-4 text-center">
                  <div className="flex items-center justify-between text-xs text-slate-400 font-bold tabular-nums">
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

                {/* Microphone Button */}
                <div className="text-center space-y-3">
                  <div className="flex justify-center">
                    <button
                      onClick={toggleOralRecording}
                      className={`flex h-20 w-20 items-center justify-center rounded-3xl text-white shadow-xl transition ${
                        isRecording
                          ? 'bg-rose-600 ring-8 ring-rose-400/50'
                          : 'bg-gradient-to-tr from-[#e11d48] to-pink-600 hover:opacity-95'
                      }`}
                    >
                      <Mic className="h-9 w-9" />
                    </button>
                  </div>
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {isRecording ? 'Dinliyorum... Şimdi konuşun!' : 'Mikrofona Bas ve Yanıtını Sesli Olarak Ver'}
                  </div>
                </div>

                {/* Keyboard fallback for oral answer */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50 space-y-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Mikrofon yoksa veya yazılı pratik için cevabınızı yazıp değerlendirebilirsiniz:
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={oralTranscript}
                      onChange={(e) => setOralTranscript(e.target.value)}
                      placeholder="Sözlü yanıtınızı buraya yazın..."
                      className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white focus:outline-hidden focus:border-[#e11d48]"
                    />
                    <button
                      onClick={() => {
                        if (!oralTranscript.trim()) {
                          showToast('Lütfen değerlendirme için bir yanıt yazın veya mikrofonla konuşun.', 'info');
                          return;
                        }
                        evaluateOralSpeech(oralTranscript);
                      }}
                      className="rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2 text-xs font-bold hover:opacity-90 transition shrink-0"
                    >
                      Yanıtı Değerlendir
                    </button>
                  </div>
                </div>

                {/* Oral Feedback & Grade Display */}
                {oralFeedback && (
                  <div className="rounded-3xl border-2 border-emerald-500 bg-emerald-50/70 p-5 dark:border-emerald-800 dark:bg-emerald-950/30 space-y-3 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold">
                        <Award className="h-5 w-5" />
                        <span>Sözlü Değerlendirmesi:</span>
                      </div>
                      <span className="text-xl font-black text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {oralFeedback.score} / 100 Puan
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      <strong>Öğretmen Notu:</strong> {oralFeedback.tip}
                    </p>
                  </div>
                )}

                {/* Next Oral Question Button */}
                {activePack.oralQuestions.length > 1 && (
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => {
                        setActiveOralIndex((prev) => (prev + 1) % activePack.oralQuestions.length);
                        setOralTranscript('');
                        setOralFeedback(null);
                      }}
                      className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-5 py-2.5 text-xs font-bold hover:opacity-90 transition"
                    >
                      <span>Sonraki Sözlü Sorusu</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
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
              {activePack.gradeLevel} {activePack.subject} ({activePack.examTerm}) sınavında öğretmenlerin tam puan verirken esas aldığı ölçütler:
            </p>
          </div>

          <div className="space-y-4">
            {activePack.writtenQuestions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-850 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-900 dark:text-white tabular-nums">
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

      {/* Recent Saved Exam Results History */}
      {examResults.length > 0 && (
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#e11d48]" />
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                Kayıtlı Sınav Sonuç Geçmişin
              </h3>
            </div>
            <span className="text-[11px] font-bold text-slate-400 tabular-nums">
              Son {Math.min(6, examResults.length)} Sınav
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {examResults.slice(0, 6).map((res) => (
              <div
                key={res.id}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {res.subject} • {res.examTerm}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {res.gradeLevel || '5. Sınıf'} • {res.mode === 'oral' ? 'Sözlü' : 'Yazılı'}
                  </div>
                </div>
                <span className="rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 px-2.5 py-1 text-xs font-black tabular-nums shrink-0">
                  {res.score}/{res.totalPoints}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      </div>

      {/* Printable Exam Sheet Preview Modal */}
      {showPrintSheet && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-3 sm:p-5 backdrop-blur-xs print:hidden">
          <div className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white">
                <Printer className="h-4 w-4 text-[#e11d48]" />
                <span>MEB Yazdırılabilir A4 Sınav Kâğıdı Önizlemesi</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={includeAnswerKeyInPrint}
                    onChange={(e) => setIncludeAnswerKeyInPrint(e.target.checked)}
                    className="rounded text-rose-600"
                  />
                  <span>Cevap Anahtarını Dahil Et</span>
                </label>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#e11d48] hover:bg-rose-700 px-4 py-1.5 text-xs font-black text-white shadow-xs transition"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Yazdır / PDF Kaydet</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPrintSheet(false)}
                  aria-label="Önizlemeyi Kapat"
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-800 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100 dark:bg-slate-950">
              {printablePaperBody}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
