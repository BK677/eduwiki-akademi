import React from 'react';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../BrandLogo';
import {
  X,
  Printer,
  Download,
  Award,
  CheckCircle2,
  BookOpen,
  Flame,
  Target,
  FileCheck,
  BookMarked,
  Users,
} from 'lucide-react';

interface StudentReportCardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StudentReportCardModal: React.FC<StudentReportCardModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { user, gradeLevel, weeklyTasks, examResults, mistakeNotes, dueMistakeCount, showToast } = useApp();

  if (!isOpen || !user) return null;

  const masteredMistakes = mistakeNotes.filter((m) => m.mastered).length;
  const activeMistakes = mistakeNotes.length - masteredMistakes;

  const totalTasks = weeklyTasks.length;
  const completedTasks = weeklyTasks.filter((t) => t.isCompleted).length;
  const taskCompletionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const avgExamScore =
    examResults.length > 0
      ? Math.round(
          examResults.reduce((acc, r) => acc + (r.score / Math.max(1, r.totalPoints)) * 100, 0) /
            examResults.length
        )
      : null;

  const levelTitle =
    user.level >= 10
      ? 'Maarif Onur Öğrencisi'
      : user.level >= 5
      ? 'Akademi Yıldızı'
      : user.level >= 2
      ? 'Gelişen Araştırmacı'
      : 'Başlangıç Kaşifi';

  const evaluationNote =
    avgExamScore !== null && avgExamScore >= 85
      ? 'Kayıtlı yazılı sınav performansı ve haftalık disiplinli çalışmasıyla üstün kavramsal hakimiyet sergilemektedir.'
      : taskCompletionPct >= 50 || user.correctAnswersCount >= 10
      ? 'Düzenli soru çözümü ve aktif çalışma serisiyle Türkiye Yüzyılı Maarif Modeli kazanımlarında istikrarlı gelişim göstermektedir.'
      : 'Konu anlatımı ve 1. Dönem yazılı provalarına devam ederek haftalık hedeflerini daha da yukarı taşıması önerilir.';

  const issueDate = new Date().toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadTxt = () => {
    const lines = [
      '================================================================',
      'EDUWIKI AKADEMI - TURKIYE YUZYILI MAARIF MODELI GELISIM KARNESI',
      '================================================================',
      `Düzenleme Tarihi : ${issueDate}`,
      `Öğrenci          : ${user.name} (${user.email})`,
      `Okul             : ${user.schoolName || 'Cumhuriyet Ortaokulu'}`,
      `Sınıf / Kademe   : ${user.classGrade || (gradeLevel === 'ortaokul' ? '5. Sınıf (Maarif Modeli)' : gradeLevel)}`,
      `Hedef            : ${user.targetExam || '5. Sınıf Maarif Modeli & Yazılılar'}`,
      '----------------------------------------------------------------',
      `Seviye & Puan    : ${user.level}. Seviye (${levelTitle}) - ${user.xp} XP`,
      `Çalışma Serisi   : ${user.streakDays} Gün`,
      `Kazanılan Rozet  : ${user.badges.length} Rozet`,
      `Çözülen Test     : ${user.quizzesTaken} Test (${user.correctAnswersCount} Doğru Yanıt)`,
      `Haftalık Görev   : ${completedTasks} / ${totalTasks} (%${taskCompletionPct})`,
      `Yazılı Ortalaması: ${avgExamScore !== null ? `%${avgExamScore}` : 'Henüz yazılı puanı kaydedilmedi'}`,
      `Hata Defteri     : ${mistakeNotes.length} Kayıt (${masteredMistakes} Ustalaşılan, ${dueMistakeCount} Tekrar Bekleyen)`,
      '----------------------------------------------------------------',
      'KAYITLI 1. DONEM YAZILI & SOZLU SONUCLARI:',
      ...(examResults.length > 0
        ? examResults.map(
            (r, idx) =>
              `  ${idx + 1}. ${r.subject} (${r.examTerm} - ${r.mode === 'oral' ? 'Sözlü' : 'Yazılı'}): ${r.score} / ${r.totalPoints}`
          )
        : ['  Henüz kaydedilmiş sınav sonucu bulunmuyor.']),
      '----------------------------------------------------------------',
      `Veli Bilgilendirme Özeti: ${evaluationNote}`,
      '================================================================',
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eduwiki-gelisim-karnesi-${user.name.toLowerCase().replace(/\s+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Gelişim karneniz metin belgesi olarak indirildi.', 'success');
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
        {/* Top Modal Action Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 shrink-0 print:hidden">
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-slate-100">
            <Award className="h-4 w-4 text-[#e11d48]" />
            <span>Öğrenci Başarı Karnesi & Sertifika</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Özeti İndir</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#e11d48] hover:bg-rose-700 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Yazdır / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-800 dark:hover:bg-slate-800 transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Certificate Canvas */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-8 bg-slate-50/70 dark:bg-slate-950">
          <div className="rounded-2xl border-2 border-slate-300/90 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900 space-y-6">
            {/* Certificate Top */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
              <BrandLogo variant="card" showTagline />
              <div className="sm:text-right">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#e11d48]">
                  Dönem Başarı Karnesi
                </div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  Tarih: {issueDate}
                </div>
              </div>
            </div>

            {/* Student Identity */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <div>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Öğrenci Adı Soyadı
                </div>
                <div className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                  {user.name}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{user.email}</div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Okul:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {user.schoolName || 'Cumhuriyet Ortaokulu'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Sınıf / Müfredat:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {user.classGrade || '5. Sınıf (Maarif Modeli)'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Akademik Unvan:</span>
                  <span className="font-bold text-[#e11d48]">
                    {user.level}. Seviye · {levelTitle}
                  </span>
                </div>
              </div>
            </div>

            {/* Tabular Academic Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <Award className="h-3.5 w-3.5 text-[#e11d48]" />
                  <span>Toplam Puan</span>
                </div>
                <div className="text-lg font-black text-slate-900 dark:text-white mt-1">
                  {user.xp} XP
                </div>
                <div className="text-[11px] text-slate-500">{user.badges.length} rozet açık</div>
              </div>

              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <Flame className="h-3.5 w-3.5 text-orange-500" />
                  <span>Çalışma Serisi</span>
                </div>
                <div className="text-lg font-black text-slate-900 dark:text-white mt-1">
                  {user.streakDays} Gün
                </div>
                <div className="text-[11px] text-slate-500">
                  Hedef: {user.dailyGoalMinutes || 45} dk/gün
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <Target className="h-3.5 w-3.5 text-indigo-600" />
                  <span>Haftalık Görev</span>
                </div>
                <div className="text-lg font-black text-slate-900 dark:text-white mt-1">
                  %{taskCompletionPct}
                </div>
                <div className="text-[11px] text-slate-500">
                  {completedTasks} / {totalTasks} görev tamam
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <BookOpen className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Test Doğru</span>
                </div>
                <div className="text-lg font-black text-slate-900 dark:text-white mt-1">
                  {user.correctAnswersCount}
                </div>
                <div className="text-[11px] text-slate-500">{user.quizzesTaken} test tamamlandı</div>
              </div>
            </div>

            {/* Veli Özeti & Hata Defteri Analizi */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900 dark:text-amber-200">
                  <Users className="h-4 w-4 text-amber-600" />
                  <span>Veli Gelişim Özeti</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  Öğrencimiz bu hafta toplam <strong>{completedTasks}</strong> çalışma görevini bitirdi,{' '}
                  <strong>{user.quizzesTaken}</strong> testte <strong>{user.correctAnswersCount}</strong> doğruya ulaştı.
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-900 dark:text-indigo-200">
                  <BookMarked className="h-4 w-4 text-indigo-600" />
                  <span>Akıllı Hata Defteri Durumu</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums pt-0.5">
                  <span className="rounded-lg bg-white dark:bg-slate-800 px-2.5 py-1 font-bold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                    Toplam: {mistakeNotes.length}
                  </span>
                  <span className="rounded-lg bg-emerald-100 dark:bg-emerald-950/50 px-2.5 py-1 font-bold text-emerald-800 dark:text-emerald-300">
                    Ustalaşılan: {masteredMistakes}
                  </span>
                  <span className="rounded-lg bg-rose-100 dark:bg-rose-950/50 px-2.5 py-1 font-bold text-rose-800 dark:text-rose-300">
                    Tekrar Bekleyen: {dueMistakeCount} ({activeMistakes} aktif)
                  </span>
                </div>
              </div>
            </div>

            {/* Recorded MEB Exam Results Table */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <FileCheck className="h-4 w-4 text-[#e11d48]" />
                  <span>Kayıtlı 1. Dönem Yazılı & Sözlü Sonuçları</span>
                </h4>
                {avgExamScore !== null && (
                  <span className="text-xs font-black text-emerald-700 dark:text-emerald-400 tabular-nums">
                    Ortalama: %{avgExamScore}
                  </span>
                )}
              </div>

              {examResults.length > 0 ? (
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                        <th className="py-2 px-3 font-bold">Ders</th>
                        <th className="py-2 px-3 font-bold">Dönem / Sınav</th>
                        <th className="py-2 px-3 font-bold">Tür</th>
                        <th className="py-2 px-3 font-bold text-right">Puan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {examResults.slice(0, 8).map((r) => (
                        <tr key={r.id}>
                          <td className="py-2 px-3 font-bold text-slate-900 dark:text-white">
                            {r.subject}
                          </td>
                          <td className="py-2 px-3 text-slate-600 dark:text-slate-300">
                            {r.examTerm}
                          </td>
                          <td className="py-2 px-3 text-slate-500">
                            {r.mode === 'oral' ? 'Sözlü' : 'Yazılı'}
                          </td>
                          <td className="py-2 px-3 text-right font-black text-slate-900 dark:text-white tabular-nums">
                            {r.score} / {r.totalPoints}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 p-4 text-xs text-slate-500 dark:border-slate-800 text-center">
                  Henüz MEB 1. Dönem 1. & 2. Yazılı Merkezi'nden kaydedilmiş yazılı puanı yok. Sınav provasını
                  tamamladığınızda sonuçlarınız burada listelenir.
                </div>
              )}
            </div>

            {/* Pedagogical Evaluation & Stamp */}
            <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  Akademik Değerlendirme Notu
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {evaluationNote}
                </p>
              </div>
              <div className="shrink-0 flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                <span>Onaylı Dijital Karne</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
