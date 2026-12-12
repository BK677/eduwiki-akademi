import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MAARIF_5_SUBJECTS } from '../../data/maarif5Data';
import { generateABExamWithGemini, ABExamPayload } from '../../services/geminiService';
import { MathRichText } from '../MathRichText';
import {
  BarChart3,
  FileSpreadsheet,
  Printer,
  Download,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Award,
  TrendingUp,
  Layers,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from 'lucide-react';

type PanelTab = 'analytics' | 'ab_exam';
type ExamSheetTab = 'group_a' | 'group_b' | 'answer_key';

const TERM_OPTIONS = [
  '1. Dönem 1. Yazılı',
  '1. Dönem 2. Yazılı',
  '2. Dönem 1. Yazılı',
  '2. Dönem 2. Yazılı',
];

function matchSubjectKey(raw: string, targetName: string): boolean {
  const a = (raw || '').toLocaleLowerCase('tr-TR');
  const b = targetName.toLocaleLowerCase('tr-TR');
  if (a === b) return true;
  if (b.includes('türkçe') && a.includes('türkçe')) return true;
  if (b.includes('sosyal') && a.includes('sosyal')) return true;
  if (b.includes('din') && a.includes('din')) return true;
  if (b.includes('bilişim') && (a.includes('bilişim') || a.includes('kodlama'))) return true;
  return a.includes(b) || b.includes(a);
}

export const ParentTeacherPanelView: React.FC = () => {
  const {
    user,
    gradeLevel,
    selectedModel,
    examResults,
    mistakeNotes,
    dueMistakeCount,
    weeklyTasks,
    readArticleIds,
    addXP,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<PanelTab>('analytics');

  // --- A/B Exam Generator State ---
  const [selectedSubject, setSelectedSubject] = useState<string>(MAARIF_5_SUBJECTS[0]?.name || 'Matematik');
  const [selectedTerm, setSelectedTerm] = useState<string>(TERM_OPTIONS[0]);
  const [questionCount, setQuestionCount] = useState<number>(6);
  const [schoolName, setSchoolName] = useState<string>(user?.schoolName || 'Atatürk Ortaokulu');
  const [teacherName, setTeacherName] = useState<string>(
    user?.role === 'ogretmen' ? user.name : 'Zümre Öğretmenleri'
  );
  const [examDuration, setExamDuration] = useState<number>(40);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [abExam, setAbExam] = useState<ABExamPayload | null>(null);
  const [sheetTab, setSheetTab] = useState<ExamSheetTab>('group_a');
  const [showKazanimTags, setShowKazanimTags] = useState<boolean>(true);

  // --- Real Student Analytics Computations ---
  const analytics = useMemo(() => {
    const totalTasks = weeklyTasks.length;
    const completedTasks = weeklyTasks.filter((t) => t.isCompleted).length;
    const taskRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const totalExams = examResults.length;
    const examAvg =
      totalExams > 0
        ? Math.round(
            examResults.reduce((acc, item) => {
              const pct = item.totalPoints > 0 ? (item.score / item.totalPoints) * 100 : item.score;
              return acc + pct;
            }, 0) / totalExams
          )
        : 0;

    const totalMistakes = mistakeNotes.length;
    const masteredMistakes = mistakeNotes.filter((m) => m.mastered).length;
    const pendingMistakes = totalMistakes - masteredMistakes;
    const mistakeMasteryRate =
      totalMistakes > 0 ? Math.round((masteredMistakes / totalMistakes) * 100) : 100;

    const subjectStats = MAARIF_5_SUBJECTS.map((subj) => {
      const subjExams = examResults.filter((e) => matchSubjectKey(e.subject, subj.name));
      const subjAvg =
        subjExams.length > 0
          ? Math.round(
              subjExams.reduce(
                (acc, e) => acc + (e.totalPoints > 0 ? (e.score / e.totalPoints) * 100 : e.score),
                0
              ) / subjExams.length
            )
          : null;

      const subjMistakes = mistakeNotes.filter((m) => matchSubjectKey(m.subject, subj.name));
      const subjPending = subjMistakes.filter((m) => !m.mastered).length;
      const subjMastered = subjMistakes.filter((m) => m.mastered).length;

      const subjTasks = weeklyTasks.filter((t) => matchSubjectKey(t.subject, subj.name));
      const subjCompletedTasks = subjTasks.filter((t) => t.isCompleted).length;

      const totalUnitQuizCount = subj.units.length;
      const completedLessonMatches = (user?.completedLessons || []).filter((id) =>
        id.toLowerCase().includes(subj.id.toLowerCase())
      ).length;

      // Readiness heuristic combining real exams, tasks, lessons & mastered mistakes
      let masteryScore = 40;
      if (subjAvg !== null) {
        masteryScore = Math.round(subjAvg * 0.7 + (subjCompletedTasks > 0 ? 20 : 10) - subjPending * 4);
      } else {
        masteryScore = Math.min(
          95,
          35 + subjCompletedTasks * 15 + completedLessonMatches * 10 + subjMastered * 8 - subjPending * 6
        );
      }
      masteryScore = Math.max(15, Math.min(100, masteryScore));

      return {
        id: subj.id,
        name: subj.name,
        unitCount: totalUnitQuizCount,
        examCount: subjExams.length,
        examAvg: subjAvg,
        pendingMistakes: subjPending,
        masteredMistakes: subjMastered,
        totalTasks: subjTasks.length,
        completedTasks: subjCompletedTasks,
        masteryScore,
      };
    });

    const strongestSubject = [...subjectStats].sort((a, b) => b.masteryScore - a.masteryScore)[0];
    const focusSubject = [...subjectStats].sort(
      (a, b) => b.pendingMistakes - a.pendingMistakes || a.masteryScore - b.masteryScore
    )[0];

    const recommendations: string[] = [];
    if (dueMistakeCount > 0) {
      recommendations.push(
        `Bugün tekrar zamanı gelmiş ${dueMistakeCount} adet yanlış soru bulunuyor. Akıllı Hata Defterim modülünde 10 dakikalık tekrar kalıcılığı %60 artırır.`
      );
    }
    if (focusSubject && focusSubject.pendingMistakes > 0) {
      recommendations.push(
        `${focusSubject.name} dersinde ${focusSubject.pendingMistakes} bekleyen hata kaydı var; haftalık plana 1 ek çalışma saati eklenmesi önerilir.`
      );
    }
    if (taskRate < 60 && totalTasks > 0) {
      recommendations.push(
        `Haftalık çalışma planı tamamlama oranı %${taskRate}. Günlük 25 dakikalık Pomodoro bloklarıyla görevleri parçalara bölmek motivasyonu yükseltir.`
      );
    }
    if (totalExams === 0) {
      recommendations.push(
        'Henüz tamamlanmış yazılı/deneme sınavı kaydı görünmüyor. 1. & 2. Dönem Yazılılar merkezinden bir prova çözerek gerçek puan grafiğini başlatabilirsiniz.'
      );
    }
    if (recommendations.length === 0) {
      recommendations.push(
        `${user?.name || 'Öğrenci'} tüm derslerde dengeli bir ilerleme sergiliyor. A/B Grubu Yazılı Oluşturucu ile yeni nesil açık uçlu sorular çözerek pekiştirebilir.`
      );
    }

    return {
      totalTasks,
      completedTasks,
      taskRate,
      totalExams,
      examAvg,
      totalMistakes,
      masteredMistakes,
      pendingMistakes,
      mistakeMasteryRate,
      subjectStats,
      strongestSubject,
      focusSubject,
      recommendations,
    };
  }, [examResults, mistakeNotes, dueMistakeCount, weeklyTasks, user]);

  const handleDownloadSummaryReport = () => {
    const today = new Date().toLocaleDateString('tr-TR');
    const lines = [
      'EDUWIKI AKADEMİ — VELİ & ÖĞRETMEN GELİŞİM RAPORU',
      `Tarih: ${today}`,
      `Öğrenci: ${user?.name || 'Öğrenci'} (${user?.classGrade || '5. Sınıf'} - ${schoolName})`,
      `Toplam XP: ${user?.xp ?? 0} XP | Seviye: ${user?.level ?? 1} | Çalışma Serisi: ${user?.streakDays ?? 0} gün`,
      `Çözülen Sınav / Yazılı Sayısı: ${analytics.totalExams} | Sınav Ortalaması: %${analytics.examAvg}`,
      `Haftalık Görev Tamamlama: ${analytics.completedTasks}/${analytics.totalTasks} (%${analytics.taskRate})`,
      `Hata Defteri: ${analytics.masteredMistakes} pekiştirildi, ${analytics.pendingMistakes} tekrar bekliyor`,
      `Okunan Kütüphane Makalesi: ${readArticleIds.length}`,
      '',
      'DERS BAZLI KAZANIM VE HATA DURUMU:',
      ...analytics.subjectStats.map(
        (s) =>
          `- ${s.name}: Hazırbulunuşluk %${s.masteryScore} | Sınav: ${
            s.examAvg !== null ? `%${s.examAvg}` : 'Yok'
          } | Bekleyen Hata: ${s.pendingMistakes} | Pekiştirilen: ${s.masteredMistakes}`
      ),
      '',
      'ÖNERİLEN SONRAKİ ADIMLAR:',
      ...analytics.recommendations.map((r, i) => `${i + 1}. ${r}`),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eduwiki-gelisim-raporu-${today.replace(/\./g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Veli & Öğretmen gelişim raporu indirildi.', 'success');
  };

  const handleGenerateABExam = async () => {
    setIsGenerating(true);
    try {
      const payload = await generateABExamWithGemini({
        subject: selectedSubject,
        term: selectedTerm,
        questionCount,
        gradeLevel,
        model: selectedModel,
      });
      setAbExam(payload);
      setSheetTab('group_a');
      addXP(20, 'A/B Grubu Yazılı Kâğıdı Oluşturma');
      showToast('A & B Grubu yazılı kâğıtları ve cevap anahtarı hazırlandı (+20 XP).', 'reward');
    } catch (err: any) {
      showToast(err?.message || 'A/B yazılı oluşturulurken bir hata oluştu.', 'info');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const activeQuestions =
    abExam && sheetTab === 'group_a'
      ? abExam.groupA
      : abExam && sheetTab === 'group_b'
      ? abExam.groupB
      : [];

  return (
    <div className="space-y-6 pb-10">
      {/* Header & Top Navigation (Hidden when printing clean exam sheet) */}
      <div className="print:hidden flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-indigo-600 shrink-0">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-900 dark:text-white">
                Veli & Öğretmen Özel Paneli
              </h1>
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                Maarif Analitik + A/B Yazılı
              </span>
            </div>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Gerçek öğrenci sınav, görev ve hata defteri verilerini takip edin; kopyayı önleyen A/B grubu yazılı kâğıtları üretin.
            </p>
          </div>
        </div>

        {/* Clean Tab Switcher */}
        <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'analytics'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Gelişim & Kazanım Analitiği</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ab_exam')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'ab_exam'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>A/B Grubu Yazılı Oluşturucu</span>
          </button>
        </div>
      </div>

      {/* TAB 1: ANALYTICS & PARENT REPORT */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {/* Top Action Bar */}
          <div className="print:hidden flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Öğrenci Profili:{' '}
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {user?.name || 'Öğrenci'} · {user?.classGrade || '5. Sınıf'}
              </span>
              {' · '}Okunan Makale:{' '}
              <span className="font-mono font-bold tabular-nums text-slate-800 dark:text-slate-200">
                {readArticleIds.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadSummaryReport}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Veli Özeti İndir (.txt)</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 transition"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Raporu Yazdır / PDF</span>
              </button>
            </div>
          </div>

          {/* 4-Column Single-Row KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>Toplam XP & Seviye</span>
                <Award className="h-4 w-4 text-amber-500" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
                  {user?.xp ?? 0}
                </span>
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                  XP · {user?.level ?? 1}. Seviye
                </span>
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                Günlük çalışma serisi: {user?.streakDays ?? 0} gün · {user?.badges.length ?? 0} rozet
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>Yazılı & Sınav Ortalaması</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
                  %{analytics.examAvg}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  ({analytics.totalExams} sınav kaydı)
                </span>
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                Toplam doğru cevap: {user?.correctAnswersCount ?? 0} · {user?.quizzesTaken ?? 0} test
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>Tamamlanan Görev Oranı</span>
                <Layers className="h-4 w-4 text-blue-600" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
                  %{analytics.taskRate}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  ({analytics.completedTasks}/{analytics.totalTasks} görev)
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all"
                  style={{ width: `${analytics.taskRate}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>Hata Defteri Hakimiyeti</span>
                <ShieldCheck className="h-4 w-4 text-rose-600" />
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
                  %{analytics.mistakeMasteryRate}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  ({analytics.masteredMistakes}/{analytics.totalMistakes} pekişti)
                </span>
              </div>
              <div className="mt-1 text-[11px] text-rose-600 dark:text-rose-400 font-semibold tabular-nums">
                {dueMistakeCount > 0
                  ? `${dueMistakeCount} soru bugün tekrar bekliyor`
                  : 'Bugün bekleyen tekrar yok'}
              </div>
            </div>
          </div>

          {/* Main Grid: Subject Breakdown & Mistake/Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Subject Readiness Bars */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-black text-slate-900 dark:text-white">
                    Ders Bazlı Kazanım & Performans Dağılımı
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Sınav ortalaması, tamamlanan plan görevleri ve hata defteri verilerine göre hesaplanır.
                  </p>
                </div>
                {analytics.strongestSubject && (
                  <span className="hidden sm:inline-block rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                    En Güçlü: {analytics.strongestSubject.name}
                  </span>
                )}
              </div>

              <div className="space-y-3.5">
                {analytics.subjectStats.map((subj) => (
                  <div key={subj.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {subj.name}
                      </span>
                      <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        <span>
                          Sınav: {subj.examAvg !== null ? `%${subj.examAvg}` : '—'}
                        </span>
                        <span>
                          Görev: {subj.completedTasks}/{subj.totalTasks}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          %{subj.masteryScore}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          subj.masteryScore >= 75
                            ? 'bg-emerald-600'
                            : subj.masteryScore >= 50
                            ? 'bg-indigo-600'
                            : 'bg-amber-500'
                        }`}
                        style={{ width: `${subj.masteryScore}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mistake Discipline Table & Recommendations */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="text-sm font-black text-slate-900 dark:text-white mb-3">
                  Hata Defteri Disiplin Tablosu
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-2">Ders</th>
                        <th className="py-2 px-2 text-right">Tekrar Bekleyen</th>
                        <th className="py-2 pl-2 text-right">Pekiştirilen</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      {analytics.subjectStats.map((subj) => (
                        <tr key={subj.id}>
                          <td className="py-2 pr-2 font-semibold text-slate-700 dark:text-slate-300">
                            {subj.name}
                          </td>
                          <td className="py-2 px-2 text-right font-mono tabular-nums">
                            <span
                              className={
                                subj.pendingMistakes > 0
                                  ? 'font-bold text-rose-600 dark:text-rose-400'
                                  : 'text-slate-400'
                              }
                            >
                              {subj.pendingMistakes}
                            </span>
                          </td>
                          <td className="py-2 pl-2 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-bold">
                            {subj.masteredMistakes}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                  <h2 className="text-sm font-black text-slate-900 dark:text-white">
                    Ebeveyn & Öğretmen İçin Öneriler
                  </h2>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {analytics.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-indigo-600 shrink-0" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Recent Exam Records */}
          {examResults.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-sm font-black text-slate-900 dark:text-white mb-3">
                Son Yazılı ve Sınav Kayıtları
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-3">Ders</th>
                      <th className="py-2 px-3">Dönem / Sınav</th>
                      <th className="py-2 px-3">Tür</th>
                      <th className="py-2 px-3 text-right">Puan</th>
                      <th className="py-2 pl-3 text-right">Tarih</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {examResults.slice(0, 8).map((rec) => (
                      <tr key={rec.id}>
                        <td className="py-2.5 pr-3 font-bold text-slate-800 dark:text-slate-200">
                          {rec.subject}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                          {rec.examTerm}
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">
                          {rec.mode === 'oral' ? 'Sözlü' : 'Yazılı'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                          {rec.score} / {rec.totalPoints}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono text-[11px] text-slate-400">
                          {new Date(rec.createdAt).toLocaleDateString('tr-TR')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: A/B GROUP EXAM GENERATOR */}
      {activeTab === 'ab_exam' && (
        <div className="space-y-6">
          {/* Configuration Form (Hidden on Print) */}
          <div className="print:hidden rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-black text-slate-900 dark:text-white">
                  Eşdeğer Zorlukta A & B Grubu Yazılı Kâğıdı Üretici
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sınıfta yan yana oturan öğrenciler için aynı kazanımları farklı sayılar ve soru sırasıyla ölçen 100 puanlık yazılılar oluşturur.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateABExam}
                disabled={isGenerating}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition"
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                <span>{isGenerating ? 'Yazılılar Hazırlanıyor...' : 'A & B Grubu Kâğıdı Oluştur (+20 XP)'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                  Ders Seçimi
                </label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {MAARIF_5_SUBJECTS.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                  Yazılı Dönemi
                </label>
                <select
                  value={selectedTerm}
                  onChange={(e) => setSelectedTerm(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {TERM_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                  Soru Sayısı (Toplam 100 Puan)
                </label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {[4, 5, 6, 8, 10].map((cnt) => (
                    <option key={cnt} value={cnt}>
                      {cnt} Açık Uçlu Soru
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                  Okul Başlığı
                </label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                  Öğretmen / Zümre
                </label>
                <input
                  type="text"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                  Sınav Süresi (Dakika)
                </label>
                <input
                  type="number"
                  min={20}
                  max={90}
                  value={examDuration}
                  onChange={(e) => setExamDuration(Math.max(20, Math.min(90, Number(e.target.value) || 40)))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono font-semibold text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          {/* Empty State */}
          {!abExam && !isGenerating && (
            <div className="print:hidden rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900/60">
              <BookOpen className="h-8 w-8 text-indigo-500 mx-auto mb-3" />
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                Yazdırmaya Hazır A4 A/B Grubu Sınav Kâğıdı
              </h3>
              <p className="mt-1 max-w-lg mx-auto text-xs text-slate-500 dark:text-slate-400">
                Yukarıdan ders, dönem ve soru sayısını seçip &ldquo;A &amp; B Grubu Kâğıdı Oluştur&rdquo; butonuna tıklayın. Oluşan kâğıtları doğrudan yazdırabilir veya PDF olarak kaydedebilirsiniz.
              </p>
            </div>
          )}

          {/* Exam Output & Controls */}
          {abExam && (
            <div className="space-y-4">
              {/* Sheet Switcher & Print Toolbar */}
              <div className="print:hidden flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setSheetTab('group_a')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      sheetTab === 'group_a'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                    }`}
                  >
                    A Grubu Kâğıdı
                  </button>
                  <button
                    type="button"
                    onClick={() => setSheetTab('group_b')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      sheetTab === 'group_b'
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                    }`}
                  >
                    B Grubu Kâğıdı
                  </button>
                  <button
                    type="button"
                    onClick={() => setSheetTab('answer_key')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      sheetTab === 'answer_key'
                        ? 'bg-slate-900 text-white dark:bg-amber-600'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                    }`}
                  >
                    Öğretmen Cevap Anahtarı (A + B)
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowKazanimTags((v) => !v)}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {showKazanimTags ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    <span>Kazanım Kodları</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Aktif Kâğıdı Yazdır / PDF</span>
                  </button>
                </div>
              </div>

              {/* A4 Printable Exam Sheet */}
              {sheetTab !== 'answer_key' ? (
                <div className="rounded-2xl border border-slate-300 bg-white p-6 sm:p-8 text-slate-900 shadow-xs print:border-none print:shadow-none print:p-2">
                  {/* Formal School Header */}
                  <div className="border-b-2 border-slate-900 pb-4 mb-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          T.C. MİLLÎ EĞİTİM BAKANLIĞI · TÜRKİYE YÜZYILI MAARİF MODELİ
                        </div>
                        <h2 className="mt-1 text-base sm:text-lg font-black text-slate-900">
                          {schoolName} — {abExam.title}
                        </h2>
                        <div className="mt-1 text-xs font-medium text-slate-600">
                          Öğretmen: {teacherName} · Süre: {examDuration} Dakika · Toplam: 100 Puan
                        </div>
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-slate-900 font-black text-xl shrink-0">
                        {sheetTab === 'group_a' ? 'A' : 'B'}
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs border-t border-slate-200 pt-3">
                      <div className="font-semibold">
                        Adı Soyadı: <span className="text-slate-400">........................................</span>
                      </div>
                      <div className="font-semibold">
                        Sınıf / No: <span className="text-slate-400">5 / ...... — .........</span>
                      </div>
                      <div className="font-semibold text-right">
                        Aldığı Puan: <span className="text-slate-400">........... / 100</span>
                      </div>
                    </div>
                  </div>

                  {/* Questions List */}
                  <div className="space-y-6">
                    {activeQuestions.map((q) => (
                      <div key={q.number} className="space-y-2 break-inside-avoid">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-black text-sm text-slate-900">
                              Soru {q.number}.
                            </span>
                            {showKazanimTags && q.kazanim && (
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                                {q.kazanim}
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-xs font-bold tabular-nums text-slate-700">
                            ({q.points} Puan)
                          </span>
                        </div>

                        <div className="text-xs sm:text-sm text-slate-800">
                          <MathRichText text={q.question} />
                        </div>

                        {/* Blank Answer Space for Printed Sheet */}
                        <div className="mt-2 h-16 rounded-lg border border-dashed border-slate-300 bg-slate-50/40 print:bg-transparent" />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* Answer Key Sheet (A + B Side by Side) */
                <div className="rounded-2xl border border-slate-300 bg-white p-6 sm:p-8 text-slate-900 shadow-xs print:border-none print:shadow-none print:p-2 space-y-6">
                  <div className="border-b-2 border-slate-900 pb-3 flex items-center justify-between">
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-slate-900">
                        Öğretmen Cevap Anahtarı ve Puanlama Rubriği — {abExam.title}
                      </h2>
                      <p className="text-xs text-slate-600">
                        {schoolName} · {teacherName} · {abExam.modelUsed || 'EduWiki Ölçme Motoru'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <h3 className="text-xs font-black uppercase tracking-wider text-indigo-700 border-b border-indigo-200 pb-1.5">
                        A Grubu Cevapları
                      </h3>
                      {abExam.groupA.map((q) => (
                        <div key={`a_${q.number}`} className="rounded-xl bg-slate-50 p-3 text-xs space-y-1">
                          <div className="flex items-center justify-between font-bold text-slate-900">
                            <span>
                              Soru {q.number} ({q.kazanim})
                            </span>
                            <span className="font-mono tabular-nums">{q.points} Puan</span>
                          </div>
                          <MathRichText text={q.answer} className="text-slate-700" />
                        </div>
                      ))}
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-xs font-black uppercase tracking-wider text-emerald-700 border-b border-emerald-200 pb-1.5">
                        B Grubu Cevapları
                      </h3>
                      {abExam.groupB.map((q) => (
                        <div key={`b_${q.number}`} className="rounded-xl bg-slate-50 p-3 text-xs space-y-1">
                          <div className="flex items-center justify-between font-bold text-slate-900">
                            <span>
                              Soru {q.number} ({q.kazanim})
                            </span>
                            <span className="font-mono tabular-nums">{q.points} Puan</span>
                          </div>
                          <MathRichText text={q.answer} className="text-slate-700" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
