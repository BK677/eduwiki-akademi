import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SchoolProfileModal } from '../profile/SchoolProfileModal';
import { Subject, StudyTask, DayOfWeek } from '../../types';
import { generateWeeklySchedule } from '../../services/geminiService';
import {
  Video,
  Terminal,
  HelpCircle,
  ArrowRight,
  BookOpen,
  Mic,
  Calendar,
  Gamepad2,
  Edit3,
  CalendarPlus,
  GraduationCap,
  PlayCircle,
  Loader2,
  AlertCircle,
} from 'lucide-react';

interface SubjectMasteryData {
  subject: Subject;
  progressPercent: number;
  accuracy: number;
  weakTopic: string;
  completedTopics: number;
  totalTopics: number;
}

export const DashboardOverview: React.FC = () => {
  const {
    user,
    gradeLevel,
    setActiveTab,
    selectedModel,
    setAllWeeklyTasks,
    showToast,
    simplicityMode,
    toggleSimplicityMode,
  } = useApp();

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [isGeneratingWeakPlan, setIsGeneratingWeakPlan] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [generatedPlan, setGeneratedPlan] = useState<{
    summary: string;
    focusDays: {
      day: DayOfWeek;
      subject: Subject;
      topic: string;
      duration: number;
    }[];
  } | null>(null);

  const getSubjectProgressList = (): SubjectMasteryData[] => {
    if (gradeLevel === 'ilkokul') {
      return [
        { subject: 'Matematik', progressPercent: 78, accuracy: 85, weakTopic: 'Çarpım Tablosu ve Dört İşlem', completedTopics: 14, totalTopics: 18 },
        { subject: 'Fen Bilimleri', progressPercent: 88, accuracy: 92, weakTopic: 'Gezegenlerin Sıralaması', completedTopics: 11, totalTopics: 12 },
        { subject: 'Türkçe & Edebiyat', progressPercent: 65, accuracy: 72, weakTopic: 'Eş ve Zıt Anlamlı Kelimeler', completedTopics: 10, totalTopics: 15 },
        { subject: 'Kodlama & Robotik', progressPercent: 90, accuracy: 96, weakTopic: 'Temel Döngü Mantığı', completedTopics: 9, totalTopics: 10 },
      ];
    }
    if (gradeLevel === 'lise') {
      return [
        { subject: 'Matematik', progressPercent: 58, accuracy: 62, weakTopic: 'Türevin Geometrik Yorumu', completedTopics: 22, totalTopics: 38 },
        { subject: 'Fizik', progressPercent: 62, accuracy: 66, weakTopic: 'Newton Hareket Yasaları', completedTopics: 15, totalTopics: 24 },
        { subject: 'Kimya', progressPercent: 80, accuracy: 84, weakTopic: 'Gaz Yasaları ve Kısmi Basınç', completedTopics: 16, totalTopics: 20 },
        { subject: 'Biyoloji', progressPercent: 85, accuracy: 89, weakTopic: 'Hücresel Solunum ve ATP', completedTopics: 17, totalTopics: 20 },
        { subject: 'Türkçe & Edebiyat', progressPercent: 82, accuracy: 86, weakTopic: 'Divan Edebiyatı Nazım Şekilleri', completedTopics: 23, totalTopics: 28 },
      ];
    }
    return [
      { subject: 'Matematik', progressPercent: 64, accuracy: 68, weakTopic: 'Cebirsel İfadeler ve Modelleme', completedTopics: 16, totalTopics: 25 },
      { subject: 'Fen Bilimleri', progressPercent: 82, accuracy: 86, weakTopic: 'Katı ve Sıvı Basıncı', completedTopics: 18, totalTopics: 22 },
      { subject: 'Türkçe & Edebiyat', progressPercent: 74, accuracy: 79, weakTopic: 'Paragrafta Ana Düşünce', completedTopics: 14, totalTopics: 19 },
      { subject: 'Sosyal Bilgiler & Tarih', progressPercent: 88, accuracy: 91, weakTopic: 'Anadolu Uygarlıkları', completedTopics: 15, totalTopics: 17 },
      { subject: 'İngilizce', progressPercent: 70, accuracy: 75, weakTopic: 'Kelime ve Okuma Parçaları', completedTopics: 12, totalTopics: 17 },
    ];
  };

  const subjectProgressList = getSubjectProgressList();

  const dailyRecommendation =
    gradeLevel === 'ilkokul'
      ? {
          subject: 'Fen Bilimleri · 35 dk',
          topic: 'Güneş Sistemi ve Dört İşlem Tekrarı',
          advice:
            'Kısa bir konu anlatımının ardından 5 soruluk kazanım testini çözmek bilgilerin kalıcılığını artırır.',
          primaryTab: 'live-classroom',
          primaryLabel: 'Canlı dersliği aç',
          secondaryTab: 'games',
          secondaryLabel: 'Oyunlarla pekiştir',
        }
      : gradeLevel === 'lise'
      ? {
          subject: 'Matematik & Fizik · 60 dk',
          topic: 'Türevde Teğet Eğimi ve Hareket Yasaları',
          advice:
            'Önce temel bağıntıları gözden geçirip ardından kısa bir ölçme testiyle hızını kontrol etmen önerilir.',
          primaryTab: 'live-classroom',
          primaryLabel: 'Derse başla',
          secondaryTab: 'quiz',
          secondaryLabel: 'Testi aç',
        }
      : {
          subject: 'Matematik & Fen Bilimleri · 45 dk',
          topic: '5. Sınıf Üniteleri ve Yazılı Provası',
          advice:
            'En düşük tamamlama oranına sahip ünitenin özet notlarını inceleyip ardından bir yazılı senaryosu çözebilirsin.',
          primaryTab: 'unit-explorer',
          primaryLabel: 'Dersleri aç',
          secondaryTab: 'meb-exams',
          secondaryLabel: 'Yazılı provası yap',
        };

  const handleGenerateWeakTopicPlan = async () => {
    setIsGeneratingWeakPlan(true);
    setPlanError(null);

    try {
      const promptGrade =
        gradeLevel === 'ilkokul'
          ? 'İlkokul'
          : gradeLevel === 'lise'
          ? 'Lise YKS'
          : 'Ortaokul';
      const weakSummary = subjectProgressList
        .map((s) => `${s.subject}: ${s.weakTopic} (%${s.progressPercent})`)
        .join(', ');

      const res = await generateWeeklySchedule(
        gradeLevel,
        `Eksik konular: ${weakSummary}. Bu konuları 7 güne dengeli dağıtan bir telafi çalışma planı hazırla.`,
        selectedModel
      );

      if (!res || !Array.isArray(res.tasks) || res.tasks.length === 0) {
        throw new Error('Plan verisi oluşturulamadı.');
      }

      const days: DayOfWeek[] = [
        'Pazartesi',
        'Salı',
        'Çarşamba',
        'Perşembe',
        'Cuma',
        'Cumartesi',
        'Pazar',
      ];

      setGeneratedPlan({
        summary:
          res.weeklyGoal ||
          `${promptGrade} seviyen için 7 günlük odak çalışma planı hazırlandı.`,
        focusDays: res.tasks.slice(0, 7).map((t: any, idx: number) => ({
          day: (t.day || days[idx % 7]) as DayOfWeek,
          subject: (t.subject || 'Matematik') as Subject,
          topic: t.topic || 'Konu tekrarı ve soru çözümü',
          duration: Number(t.durationMinutes) || 45,
        })),
      });
      showToast('Haftalık çalışma planın oluşturuldu.', 'success');
    } catch (err: any) {
      setPlanError(
        err?.message || 'Çalışma planı şu an oluşturulamadı. Lütfen tekrar deneyin.'
      );
    } finally {
      setIsGeneratingWeakPlan(false);
    }
  };

  const handleApplyPlanToSchedule = () => {
    if (!generatedPlan) return;
    const mappedTasks: StudyTask[] = generatedPlan.focusDays.map((f, i) => ({
      id: `weak_plan_task_${Date.now()}_${i}`,
      day: f.day,
      subject: f.subject,
      topic: f.topic,
      timeSlot: '17:30 - 18:15',
      durationMinutes: f.duration,
      isCompleted: false,
    }));
    setAllWeeklyTasks(mappedTasks);
    showToast('Plan haftalık ders programına aktarıldı.', 'success');
    setActiveTab('schedule');
  };

  const quickLaunchModules = [
    {
      id: 'unit-explorer',
      title: 'Dersler ve Üniteler',
      desc: 'Dönemlere ayrılmış üniteler, alt konular, özetler ve kavram kartları.',
      icon: BookOpen,
    },
    {
      id: 'meb-exams',
      title: 'Yazılı Sınav Merkezi',
      desc: 'MEB senaryolarına göre süreli ve çözümlü yazılı provaları.',
      icon: GraduationCap,
    },
    {
      id: 'videos',
      title: 'Video Kütüphanesi',
      desc: 'Ders videoları, kişisel not alma ve soru-cevap alanı.',
      icon: PlayCircle,
    },
    {
      id: 'live-classroom',
      title: 'Canlı Derslik',
      desc: 'Birebir konu anlatımı ve adım adım soru çözümü.',
      icon: Video,
    },
    {
      id: 'voice-mode',
      title: 'Sesli Çalışma Odası',
      desc: 'Mikrofonla soru sorup yanıtları sesli olarak dinle.',
      icon: Mic,
    },
    {
      id: 'quiz',
      title: 'Kazanım Testleri',
      desc: '5 soruluk hızlı konu ölçme testleri ve çözümleri.',
      icon: HelpCircle,
    },
    {
      id: 'schedule',
      title: 'Ders Programı',
      desc: '7 günlük etkileşimli haftalık çalışma takvimi.',
      icon: Calendar,
    },
    {
      id: 'coding',
      title: 'Kodlama Laboratuvarı',
      desc: 'Python, JavaScript ve HTML düzenleyici ile uygulama.',
      icon: Terminal,
    },
    {
      id: 'games',
      title: 'Eğitici Oyunlar',
      desc: 'Matematik hız düellosu, anagram ve kavram hafıza kartları.',
      icon: Gamepad2,
    },
  ];

  const defaultClassLabel =
    gradeLevel === 'ilkokul'
      ? 'İlkokul'
      : gradeLevel === 'lise'
      ? 'Lise'
      : 'Ortaokul';

  return (
    <div className="space-y-8 pb-8">
      {/* Focus mode notice */}
      {simplicityMode && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-slate-600 dark:text-slate-300">
            Odak görünümü açık. Yalnızca ilerleme özeti ve çalışma planı gösteriliyor.
          </p>
          <button
            type="button"
            onClick={toggleSimplicityMode}
            className="text-xs font-semibold text-rose-700 hover:underline dark:text-rose-400"
          >
            Standart görünüme dön
          </button>
        </div>
      )}

      {/* 1. Student Header */}
      <section className="flex flex-col justify-between gap-5 border-b border-slate-200/80 pb-6 sm:flex-row sm:items-end dark:border-slate-800">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {user?.classGrade || defaultClassLabel} · {user?.schoolName || 'EduWiki Akademi'}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
            Merhaba, {user?.name || 'Öğrenci'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Hedef: <span className="font-medium text-slate-700 dark:text-slate-200">{user?.targetExam || 'Düzenli dönem başarısı'}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-6 text-sm">
            <div>
              <p className="text-[11px] text-slate-400 uppercase tracking-wider">Seviye</p>
              <p className="font-semibold tabular-nums text-slate-900 dark:text-white">
                {user?.level || 1} · {user?.xp || 0} XP
              </p>
            </div>
            <div className="h-7 w-px bg-slate-200 dark:bg-slate-800" />
            <div>
              <p className="text-[11px] text-slate-400 uppercase tracking-wider">Seri</p>
              <p className="font-semibold tabular-nums text-slate-900 dark:text-white">
                {user?.streakDays || 0} gün
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setProfileModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <Edit3 className="h-3.5 w-3.5 text-slate-400" />
            <span>Okul ve profil</span>
          </button>
        </div>
      </section>

      {/* 2. Subject Mastery */}
      <section>
        <div className="mb-4 flex items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold tracking-tight text-slate-950 dark:text-white">
            Ders bazlı ilerleme
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Konu tamamlama ve doğruluk oranları
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {subjectProgressList.map((item) => (
            <div
              key={item.subject}
              className="rounded-xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {item.subject}
                </h3>
                <span className="font-mono text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                  %{item.progressPercent}
                </span>
              </div>

              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-slate-900 dark:bg-rose-500 transition-all duration-500"
                  style={{ width: `${item.progressPercent}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {item.completedTopics}/{item.totalTopics} konu · %{item.accuracy} doğruluk
              </p>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800">
                <span className="truncate text-slate-500 dark:text-slate-400" title={item.weakTopic}>
                  Tekrar: {item.weakTopic}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('live-classroom')}
                  className="shrink-0 font-semibold text-rose-700 hover:underline dark:text-rose-400"
                >
                  Çalış
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Weekly Focus Plan Generator */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-lg font-semibold tracking-tight text-slate-950 dark:text-white">
              Kişisel haftalık telafi planı
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Öncelikli tekrar konularını yedi güne dengeli şekilde bölüp ders programına aktarır.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerateWeakTopicPlan}
            disabled={isGeneratingWeakPlan}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 whitespace-nowrap shrink-0 transition-colors"
          >
            {isGeneratingWeakPlan && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{isGeneratingWeakPlan ? 'Plan hazırlanıyor...' : 'Haftalık plan oluştur'}</span>
          </button>
        </div>

        {planError && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{planError}</span>
          </div>
        )}

        {generatedPlan && (
          <div className="mt-5 space-y-4 border-t border-slate-100 pt-5 dark:border-slate-800">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <p className="text-sm text-slate-700 dark:text-slate-200">{generatedPlan.summary}</p>
              <button
                type="button"
                onClick={handleApplyPlanToSchedule}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 whitespace-nowrap shrink-0 transition-colors"
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                <span>Takvime aktar</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-7">
              {generatedPlan.focusDays.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">{item.day}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">{item.subject}</p>
                    <p className="mt-1.5 text-xs leading-snug text-slate-700 line-clamp-3 dark:text-slate-200">
                      {item.topic}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[11px] text-slate-500 tabular-nums dark:border-slate-700/70">
                    <span>{item.duration} dk</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('live-classroom')}
                      className="font-medium text-rose-700 hover:underline dark:text-rose-400"
                    >
                      Başla
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 4. Daily Recommendation */}
      {!simplicityMode && (
        <section className="flex flex-col justify-between gap-5 rounded-xl border border-slate-200/90 bg-white p-5 sm:flex-row sm:items-center sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
              Günün önerisi · {dailyRecommendation.subject}
            </p>
            <h3 className="mt-1 font-display text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
              {dailyRecommendation.topic}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {dailyRecommendation.advice}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab(dailyRecommendation.primaryTab)}
              className="inline-flex items-center gap-2 rounded-lg bg-rose-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-800 transition-colors"
            >
              <span>{dailyRecommendation.primaryLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab(dailyRecommendation.secondaryTab)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              {dailyRecommendation.secondaryLabel}
            </button>
          </div>
        </section>
      )}

      {/* 5. Quick Launch Modules */}
      {!simplicityMode && (
        <section>
          <h2 className="mb-4 font-display text-lg font-semibold tracking-tight text-slate-950 dark:text-white">
            Çalışma modülleri
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {quickLaunchModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveTab(mod.id)}
                  className="group flex items-start gap-3.5 rounded-xl border border-slate-200/90 bg-white p-4 text-left hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 transition-colors"
                >
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-slate-400 group-hover:text-rose-700 dark:group-hover:text-rose-400 transition-colors" />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-slate-900 group-hover:text-rose-700 dark:text-white dark:group-hover:text-rose-400 transition-colors">
                      {mod.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {mod.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <SchoolProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />
    </div>
  );
};
