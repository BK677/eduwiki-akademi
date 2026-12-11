import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Flame,
  Plus,
  Printer,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';

interface JournalEntry {
  id: string;
  dateLabel: string;
  subject: string;
  note: string;
  minutes: number;
}

interface GoalsStorageState {
  dailyTargetMinutes: number;
  weeklyMinutesByDay: number[]; // Mon..Sun
  journal: JournalEntry[];
}

const STORAGE_KEY = 'eduwiki_study_goals_journal_v1';
const DAY_LABELS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const SUBJECTS = [
  'Matematik',
  'Fen Bilimleri',
  'Türkçe',
  'Sosyal Bilgiler',
  'İngilizce (ÇYD)',
  'Din Kültürü',
  'Kodlama & Bilişim',
];

export const StudyGoalsCertificateView: React.FC = () => {
  const { user, addXP, showToast } = useApp();

  const [data, setData] = useState<GoalsStorageState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.weeklyMinutesByDay)) return parsed;
      }
    } catch {
      // Fallback
    }
    return {
      dailyTargetMinutes: user?.dailyGoalMinutes || 45,
      weeklyMinutesByDay: [35, 45, 50, 30, 60, 40, 25],
      journal: [
        {
          id: 'j-init-1',
          dateLabel: 'Bugün',
          subject: 'Fen Bilimleri',
          note: 'Dinamometre ile kütle ve ağırlık farkını deneyerek öğrendim.',
          minutes: 25,
        },
      ],
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota issues
    }
  }, [data]);

  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [note, setNote] = useState('');
  const [minutesInput, setMinutesInput] = useState(25);
  const [certTrack, setCertTrack] = useState('5. Sınıf Türkiye Yüzyılı Maarif Modeli Üstün Başarı Belgesi');

  // Today's index (0 = Mon ... 6 = Sun)
  const todayIdx = useMemo(() => {
    const jsDay = new Date().getDay(); // 0=Sun..6=Sat
    return jsDay === 0 ? 6 : jsDay - 1;
  }, []);

  const totalWeeklyMinutes = data.weeklyMinutesByDay.reduce((a, b) => a + b, 0);
  const goalMetDays = data.weeklyMinutesByDay.filter((m) => m >= data.dailyTargetMinutes).length;
  const studentXp = user?.xp || 150;
  const studentLevel = user?.level || 1;
  const badgeCount = user?.badges?.length || 1;
  const certificateUnlocked = studentXp >= 150;

  const logMinutesToday = (mins: number) => {
    setData((prev) => {
      const nextDays = [...prev.weeklyMinutesByDay];
      nextDays[todayIdx] = Math.min(240, (nextDays[todayIdx] || 0) + mins);
      return { ...prev, weeklyMinutesByDay: nextDays };
    });
    addXP(10, `Bugün +${mins} dk çalışma kaydı`);
    showToast(`+${mins} dakika çalışma günlüğüne işlendi!`, 'success');
  };

  const handleAddJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    const entry: JournalEntry = {
      id: 'j_' + Date.now(),
      dateLabel: new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
      subject,
      note: note.trim(),
      minutes: minutesInput,
    };
    setData((prev) => {
      const nextDays = [...prev.weeklyMinutesByDay];
      nextDays[todayIdx] = Math.min(240, (nextDays[todayIdx] || 0) + minutesInput);
      return {
        ...prev,
        weeklyMinutesByDay: nextDays,
        journal: [entry, ...prev.journal].slice(0, 30),
      };
    });
    setNote('');
    addXP(15, 'Öğrenci Çalışma Günlüğü Notu');
    showToast('Günlük notun kaydedildi (+15 XP)!', 'reward');
  };

  const deleteJournal = (id: string) => {
    setData((prev) => ({
      ...prev,
      journal: prev.journal.filter((j) => j.id !== id),
    }));
  };

  const maxChartVal = Math.max(data.dailyTargetMinutes + 15, ...data.weeklyMinutesByDay, 60);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="print:hidden rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-slate-950">
              <Target className="h-6 w-6" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Kişisel Gelişim · Günlük Hedef & Başarı Sertifikası
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Öğrenci Günlüğü, Hedef Takibi & Dijital Sertifika
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                Günlük çalışma hedefini belirle, 7 günlük çalışma grafiğini takip et, öğrendiklerini not al ve yazdırılabilir A4 başarı sertifikanı oluştur.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-xs font-black text-white dark:bg-amber-500 dark:text-slate-950 shrink-0"
          >
            <Printer className="h-4 w-4" />
            <span>Sertifikayı Yazdır / PDF</span>
          </button>
        </div>
      </div>

      {/* TOP STATS + 7-DAY SVG BAR CHART */}
      <div className="print:hidden grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Target & 7-Day Bar Chart */}
        <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                Haftalık Çalışma Süresi Grafiği (Dakika)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Bu hafta toplam {totalWeeklyMinutes} dk · Hedefi tutturan gün: {goalMetDays}/7
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => logMinutesToday(15)}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-black text-white"
              >
                +15 dk Ekle
              </button>
              <button
                type="button"
                onClick={() => logMinutesToday(30)}
                className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 text-xs font-black text-white"
              >
                +30 dk Ekle
              </button>
            </div>
          </div>

          {/* Target Slider */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50 space-y-2 tabular-nums">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-700 dark:text-slate-300">Günlük Çalışma Hedefin</span>
              <span className="text-amber-600 dark:text-amber-400 font-black">{data.dailyTargetMinutes} dakika / gün</span>
            </div>
            <input
              type="range"
              min={15}
              max={120}
              step={5}
              value={data.dailyTargetMinutes}
              onChange={(e) =>
                setData((prev) => ({ ...prev, dailyTargetMinutes: Number(e.target.value) }))
              }
              className="w-full accent-amber-500"
            />
          </div>

          {/* 7-Day SVG Bar Chart */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <svg viewBox="0 0 420 175" className="w-full h-44">
              {/* Target dashed line */}
              {(() => {
                const targetY = 140 - (data.dailyTargetMinutes / maxChartVal) * 115;
                return (
                  <g>
                    <line
                      x1="15"
                      y1={targetY}
                      x2="405"
                      y2={targetY}
                      stroke="#f59e0b"
                      strokeDasharray="5 4"
                      strokeWidth="1.5"
                    />
                    <text x="405" y={targetY - 4} textAnchor="end" className="fill-amber-600 text-[9px] font-bold">
                      Hedef: {data.dailyTargetMinutes} dk
                    </text>
                  </g>
                );
              })()}

              {data.weeklyMinutesByDay.map((mins, idx) => {
                const barH = Math.max(4, (mins / maxChartVal) * 115);
                const x = 28 + idx * 54;
                const y = 140 - barH;
                const hit = mins >= data.dailyTargetMinutes;
                const isToday = idx === todayIdx;
                return (
                  <g key={DAY_LABELS[idx]}>
                    <rect
                      x={x}
                      y={y}
                      width="30"
                      height={barH}
                      rx="6"
                      fill={hit ? '#10b981' : isToday ? '#6366f1' : '#94a3b8'}
                    />
                    <text
                      x={x + 15}
                      y={y - 5}
                      textAnchor="middle"
                      className="fill-slate-700 dark:fill-slate-300 text-[9px] font-bold"
                    >
                      {mins}
                    </text>
                    <text
                      x={x + 15}
                      y="158"
                      textAnchor="middle"
                      className={`text-[10px] font-bold ${
                        isToday ? 'fill-indigo-600 dark:fill-indigo-400' : 'fill-slate-500'
                      }`}
                    >
                      {DAY_LABELS[idx]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right: Study Journal ("Bugün Ne Öğrendim?") */}
        <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex items-center gap-2 text-base font-black text-slate-900 dark:text-white">
            <BookOpen className="h-5 w-5 text-indigo-600" />
            <span>Öğrenci Günlüğü: Bugün Ne Öğrendim?</span>
          </div>

          <form onSubmit={handleAddJournal} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <select
                value={minutesInput}
                onChange={(e) => setMinutesInput(Number(e.target.value))}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white tabular-nums"
              >
                {[15, 25, 35, 45, 60].map((m) => (
                  <option key={m} value={m}>
                    {m} dakika çalıştım
                  </option>
                ))}
              </select>
            </div>

            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Bugün öğrendiğin önemli bir bilgiyi veya çözdüğün denemeyi yaz..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 py-2.5 text-xs font-black text-white"
            >
              <Plus className="h-4 w-4" />
              <span>Günlüğe Kaydet (+15 XP)</span>
            </button>
          </form>

          <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
            {data.journal.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40 flex items-start justify-between gap-2"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {item.subject} · {item.dateLabel} · {item.minutes} dk
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300">{item.note}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteJournal(item.id)}
                  className="text-slate-400 hover:text-rose-500 p-1 shrink-0"
                  title="Notu Sil"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PRINTABLE A4 DIGITAL ACHIEVEMENT CERTIFICATE */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-base font-black text-slate-900 dark:text-white">
            <Award className="h-5 w-5 text-amber-500" />
            <span>Dijital Başarı Sertifikası (Yazdırmaya Hazır A4)</span>
          </div>

          <select
            value={certTrack}
            onChange={(e) => setCertTrack(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="5. Sınıf Türkiye Yüzyılı Maarif Modeli Üstün Başarı Belgesi">
              Maarif Modeli Üstün Başarı Belgesi
            </option>
            <option value="5. Sınıf Çoklu Yabancı Dil (ÇYD) İngilizce Başarı Sertifikası">
              5. Sınıf ÇYD İngilizce Sertifikası
            </option>
            <option value="STEM & 3D Laboratuvar Kaşifi Sertifikası">
              STEM & 3D Laboratuvar Kaşifi Sertifikası
            </option>
          </select>
        </div>

        {/* Certificate Frame */}
        <div className="relative rounded-2xl border-4 border-double border-amber-500 bg-gradient-to-br from-amber-50/60 via-white to-indigo-50/50 p-8 sm:p-12 text-center dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/30">
          <div className="text-xs font-black uppercase tracking-[0.25em] text-amber-600 dark:text-amber-400">
            EDUWİKİ AKADEMİ · RESMİ BAŞARI SERTİFİKASI
          </div>

          <h2 className="mt-4 text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {certTrack}
          </h2>

          <p className="mt-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Bu başarı belgesi, gösterdiği düzenli çalışma disiplini ve tamamladığı kazanımlar dolayısıyla
          </p>

          <div className="my-5 text-3xl sm:text-4xl font-black text-indigo-700 dark:text-indigo-300">
            {user?.name || 'Değerli Öğrencimiz'}
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
            {user?.schoolName || 'Cumhuriyet Ortaokulu'} · {user?.classGrade || '5. Sınıf'} öğrencisi olarak toplam{' '}
            <strong className="tabular-nums">{studentXp} XP</strong>,{' '}
            <strong className="tabular-nums">Seviye {studentLevel}</strong> ve{' '}
            <strong className="tabular-nums">{badgeCount} Rozet</strong> başarısına ulaştığı için verilmiştir.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-4 max-w-lg mx-auto pt-6 border-t border-amber-200/70 dark:border-slate-700 text-xs tabular-nums">
            <div>
              <div className="text-slate-400 font-bold">Tarih</div>
              <div className="font-black text-slate-800 dark:text-slate-200">
                {new Date().toLocaleDateString('tr-TR')}
              </div>
            </div>
            <div className="flex flex-col items-center justify-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500 text-slate-950">
                {certificateUnlocked ? <CheckCircle2 className="h-5 w-5" /> : <Flame className="h-5 w-5" />}
              </div>
              <span className="mt-1 text-[10px] font-black text-amber-700 dark:text-amber-300">
                {certificateUnlocked ? 'ONAYLI BELGE' : '150 XP HEDEFİ'}
              </span>
            </div>
            <div>
              <div className="text-slate-400 font-bold">Haftalık Süre</div>
              <div className="font-black text-slate-800 dark:text-slate-200">{totalWeeklyMinutes} dk</div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <Calendar className="h-3.5 w-3.5" />
            <span>EduWiki Akademi Dijital Başarı Arşivi</span>
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          </div>
        </div>
      </div>
    </div>
  );
};
