import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { ALL_BADGES, LEADERBOARD } from '../../data/mockData';
import {
  fetchLeaderboardFromFirestore,
  isFirebaseSessionActive,
  LeaderboardEntryRecord,
} from '../../services/firebase';
import {
  Award,
  Flame,
  Zap,
  Star,
  Trophy,
  CheckCircle2,
  Lock,
  Calendar,
  BookOpen,
  Terminal,
  HelpCircle,
  Languages,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Target,
  Gift,
  FileText
} from 'lucide-react';
import { StudentReportCardModal } from './StudentReportCardModal';

export const BadgeSystem: React.FC = () => {
  const { user, gradeLevel, addXP, unlockBadge, showToast, setActiveTab } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'quiz' | 'lesson' | 'coding' | 'streak'>('all');
  const [claimedMissions, setClaimedMissions] = useState<Set<string>>(new Set());
  const [reportCardOpen, setReportCardOpen] = useState(false);
  const [cloudBoard, setCloudBoard] = useState<LeaderboardEntryRecord[]>([]);

  useEffect(() => {
    if (!isFirebaseSessionActive()) return;
    fetchLeaderboardFromFirestore()
      .then((rows) => {
        if (rows.length > 0) setCloudBoard(rows);
      })
      .catch(() => {});
  }, [user?.xp]);

  const rankedBoard = useMemo(() => {
    const map = new Map<string, { id: string; name: string; xp: number; grade: string; avatar: string; streak: number; isMe?: boolean }>();
    for (const c of cloudBoard) {
      map.set(c.uid, {
        id: c.uid,
        name: c.name,
        xp: c.xp,
        grade: c.classGrade || '5. Sınıf',
        avatar: c.avatar || '🎓',
        streak: c.streakDays || 1,
      });
    }
    if (user) {
      const existing = Array.from(map.values()).find((e) => e.name === user.name);
      const selfId = existing?.id || user.id || 'self';
      map.set(selfId, {
        id: selfId,
        name: user.name,
        xp: user.xp,
        grade: user.classGrade || '5. Sınıf (Maarif Modeli)',
        avatar: user.avatar || '🎓',
        streak: user.streakDays || 1,
        isMe: true,
      });
    }
    if (map.size < 6) {
      for (const m of LEADERBOARD) {
        const key = `mock_${m.id}`;
        if (!map.has(key)) {
          map.set(key, { ...m, id: key });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => b.xp - a.xp);
  }, [cloudBoard, user]);

  const userRank = useMemo(() => {
    if (!user) return 1;
    const idx = rankedBoard.findIndex((r) => r.isMe || (r.name === user.name && Math.abs(r.xp - user.xp) < 5));
    return idx >= 0 ? idx + 1 : rankedBoard.length;
  }, [rankedBoard, user]);

  if (!user) return null;

  const currentLevelXpStart = (user.level - 1) * 200;
  const currentLevelXpEnd = user.level * 200;
  const levelProgress = Math.min(
    100,
    Math.max(0, ((user.xp - currentLevelXpStart) / (currentLevelXpEnd - currentLevelXpStart)) * 100)
  );

  const unlockedBadgeIds = new Set(user.badges);

  // Dynamic Learning Missions with progress
  const DYNAMIC_MISSIONS = [
    {
      id: 'mission_oxford',
      title: 'Oxford 3000™ Kelime Avcısı',
      desc: 'Oxford İngilizce yarışmasında kelime sorularını çözerek seriyi yakala.',
      target: 5,
      current: Math.min(5, user.correctAnswersCount >= 5 ? 5 : 3),
      rewardXP: 60,
      badgeReward: 'oxford_master',
      icon: '🇬🇧',
      actionTab: 'games',
      actionLabel: 'Oxford Yarışmasına Git',
    },
    {
      id: 'mission_quiz',
      title: '5/5 Test Şampiyonluğu',
      desc: 'Herhangi bir dersten 5 soruluk yeni nesil testi tam puanla tamamla.',
      target: 5,
      current: Math.min(5, user.correctAnswersCount),
      rewardXP: 75,
      badgeReward: 'quiz_master',
      icon: '🎯',
      actionTab: 'quiz',
      actionLabel: 'Test Çöz',
    },
    {
      id: 'mission_code',
      title: 'Algoritma Mimarı',
      desc: 'Python veya JavaScript editöründe ilk kodunu çalıştır ve çıktısını al.',
      target: 1,
      current: unlockedBadgeIds.has('code_explorer') ? 1 : 0,
      rewardXP: 50,
      badgeReward: 'code_explorer',
      icon: '💻',
      actionTab: 'coding',
      actionLabel: 'Laboratuvara Git',
    },
    {
      id: 'mission_streak',
      title: 'Kararlılık Serisi',
      desc: '3 gün üst üste dersliğe giriş yaparak çalışma alevini yak.',
      target: 3,
      current: Math.min(3, user.streakDays),
      rewardXP: 100,
      badgeReward: 'streak_fire',
      icon: '🔥',
      actionTab: 'schedule',
      actionLabel: 'Plana Bak',
    },
  ];

  const handleClaimMission = (missionId: string, rewardXP: number, badgeReward: string) => {
    if (claimedMissions.has(missionId)) return;
    setClaimedMissions(prev => new Set(prev).add(missionId));
    addXP(rewardXP, `Başarı Görevi Tamamlandı!`);
    unlockBadge(badgeReward);
    showToast(`🎉 Görev Tamamlandı! +${rewardXP} XP ve Yeni Rozet Kazanıldı!`, 'reward');
  };

  const filteredBadges = ALL_BADGES.filter(b => {
    if (selectedCategory === 'all') return true;
    return b.category === selectedCategory;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner: Student Hero Profile Card */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Avatar & Name */}
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/20 text-4xl shadow-inner border border-white/30 backdrop-blur-md">
              {user.avatar || '🎓'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black">{user.name}</h1>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                  {gradeLevel.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-blue-100 mt-1">
                EduWiki Akademi Dinamik Başarı Paneli • {user.streakDays} Günlük Aktif Seri 🔥
              </p>
              <button
                type="button"
                onClick={() => setReportCardOpen(true)}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-white text-indigo-700 hover:bg-blue-50 px-3.5 py-1.5 text-xs font-black shadow-xs transition"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Başarı Karnem & Sertifika Oluştur</span>
              </button>
            </div>
          </div>

          {/* XP & Level Status */}
          <div className="w-full md:w-80 rounded-2xl bg-white/10 p-4 backdrop-blur-md border border-white/20">
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span className="flex items-center gap-1 text-amber-300">
                <Zap className="h-4 w-4 fill-amber-300" />
                Seviye {user.level} (Akademi Yıldızı)
              </span>
              <span>{user.xp} / {currentLevelXpEnd} XP</span>
            </div>
            {/* Progress bar */}
            <div className="h-3 w-full rounded-full bg-black/20 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-amber-400 shadow-sm transition-all duration-500"
                style={{ width: `${levelProgress}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-blue-100">
              <span>Seviye İlerlemesi: %{Math.round(levelProgress)}</span>
              <span>Sonraki seviyeye {currentLevelXpEnd - user.xp} XP</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Quick Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400 text-xl">
            🏆
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {user.badges.length} / {ALL_BADGES.length}
            </div>
            <div className="text-[11px] text-slate-500">Kazanılan Rozet</div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400 text-xl">
            🎬
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {user.completedLessons.length}
            </div>
            <div className="text-[11px] text-slate-500">Tamamlanan Video Ders</div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 text-xl">
            🎯
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {user.correctAnswersCount}
            </div>
            <div className="text-[11px] text-slate-500">Doğru Yanıtlanan Soru</div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-400 text-xl">
            🔥
          </div>
          <div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">
              {user.streakDays} Gün
            </div>
            <div className="text-[11px] text-slate-500">Çalışma Serisi</div>
          </div>
        </div>
      </div>

      {/* DİNAMİK ÖĞRENME İLERLEMESİ VE GÖREVLER (DYNAMIC MISSIONS PANEL) */}
      <div className="rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/70 p-6 dark:border-indigo-900/50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/20 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">
              <Sparkles className="h-4 w-4" />
              <span>DİNAMİK ÖĞRENME GÖREVLERİ & PUAN KAZANIMI</span>
            </div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              Hedefleri Tamamla, Puan ve Rozetleri Kap!
            </h2>
          </div>
          <span className="text-xs text-slate-500 font-semibold">
            Tüm derslerdeki ilerlemenize göre anında güncellenir
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DYNAMIC_MISSIONS.map((mission) => {
            const isCompleted = mission.current >= mission.target;
            const isClaimed = claimedMissions.has(mission.id) || unlockedBadgeIds.has(mission.badgeReward);

            return (
              <div
                key={mission.id}
                className={`rounded-2xl border p-4.5 transition-all ${
                  isClaimed
                    ? 'border-emerald-200 bg-white/90 dark:border-emerald-900/50 dark:bg-slate-850'
                    : isCompleted
                    ? 'border-amber-400 bg-amber-50/80 dark:border-amber-700/60 dark:bg-amber-950/20 ring-2 ring-amber-400/30'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-850'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2.5">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{mission.icon}</span>
                    <div>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white">
                        {mission.title}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {mission.desc}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 text-[10px] font-black px-2.5 py-1">
                    +{mission.rewardXP} XP
                  </span>
                </div>

                {/* Progress bar */}
                <div className="space-y-1 mb-3">
                  <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-400">
                    <span>İlerleme: {mission.current} / {mission.target}</span>
                    <span>%{Math.round((mission.current / mission.target) * 100)}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isCompleted ? 'bg-emerald-500' : 'bg-indigo-600'
                      }`}
                      style={{ width: `${Math.min(100, (mission.current / mission.target) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <button
                    onClick={() => setActiveTab(mission.actionTab)}
                    className="font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 flex items-center gap-1"
                  >
                    <span>{mission.actionLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>

                  {isClaimed ? (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      Ödül Alındı
                    </span>
                  ) : isCompleted ? (
                    <button
                      onClick={() => handleClaimMission(mission.id, mission.rewardXP, mission.badgeReward)}
                      className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 px-3.5 py-1 text-xs font-black text-white shadow-sm animate-pulse"
                    >
                      🎁 Ödülü Al (+{mission.rewardXP} XP)
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400 font-medium">Devam Ediyor</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Badges Showcase & Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Badges Grid (8 cols) */}
        <div className="lg:col-span-8 rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-500" />
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Başarı Rozetleri Galerisi
              </h3>
            </div>
            {/* Category tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {(['all', 'quiz', 'lesson', 'coding', 'streak'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                    selectedCategory === cat
                      ? 'bg-[#e11d48] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {cat === 'all' ? 'Tümü' : cat === 'quiz' ? 'Test & Oxford' : cat === 'lesson' ? 'Dersler' : cat === 'coding' ? 'Kodlama' : 'Seri'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredBadges.map((badge) => {
              const isUnlocked = unlockedBadgeIds.has(badge.id);

              return (
                <div
                  key={badge.id}
                  className={`flex items-start gap-3.5 p-4 rounded-2xl border transition-all duration-200 ${
                    isUnlocked
                      ? 'border-amber-200 bg-gradient-to-r from-amber-50/60 to-white dark:border-amber-900/40 dark:from-amber-950/20 dark:to-slate-900 shadow-2xs hover:shadow-xs'
                      : 'border-slate-200 bg-slate-50/60 opacity-60 dark:border-slate-800 dark:bg-slate-800/40'
                  }`}
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-xs ${
                      isUnlocked
                        ? 'bg-amber-400 text-white shadow-amber-500/20 ring-2 ring-amber-300/40'
                        : 'bg-slate-200 text-slate-400 dark:bg-slate-700'
                    }`}
                  >
                    {isUnlocked ? badge.icon : <Lock className="h-5 w-5" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {badge.name}
                      </h4>
                      {isUnlocked && (
                        <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5 shrink-0 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="h-3 w-3" />
                          Açıldı
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {badge.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Weekly Leaderboard (4 cols) */}
        <div className="lg:col-span-4 rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-500" />
                <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                  Haftalık Liderlik Tablosu
                </h3>
              </div>
              <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                Canlı Sıralama
              </span>
            </div>

            <div className="space-y-2.5">
              {rankedBoard.slice(0, 6).map((item, idx) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between p-3 rounded-2xl text-xs transition ${
                    item.isMe
                      ? 'bg-indigo-50/90 border border-indigo-300 dark:bg-indigo-950/40 dark:border-indigo-700'
                      : idx === 0
                      ? 'bg-amber-50/80 border border-amber-200 dark:bg-amber-950/30 dark:border-amber-900/40'
                      : 'bg-slate-50 border border-slate-100 dark:bg-slate-800/60 dark:border-slate-700/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                        idx === 0
                          ? 'bg-amber-500 text-white shadow-xs'
                          : idx === 1
                          ? 'bg-slate-400 text-white'
                          : idx === 2
                          ? 'bg-amber-700 text-white'
                          : 'text-slate-500'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-base shrink-0">{item.avatar}</span>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 dark:text-white truncate">
                        {item.name} {item.isMe ? '(Sen)' : ''}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">{item.grade}</div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-extrabold text-blue-600 dark:text-blue-400">
                      {item.xp} XP
                    </div>
                    <div className="text-[10px] text-orange-500 font-semibold">
                      {item.streak} Gün 🔥
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Current user rank indicator & link to full league */}
          <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-medium">Senin Sıralaman:</span>
              <span className="font-black text-[#e11d48]">
                #{userRank} • {user.xp} XP • {user.level}. Seviye
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('classrooms')}
              className="w-full rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-950/70 py-1.5 text-[11px] font-black text-indigo-700 dark:text-indigo-300 transition"
            >
              Sınıf Ligi & 5 Soruluk Düelloya Git →
            </button>
          </div>
        </div>
      </div>

      <StudentReportCardModal
        isOpen={reportCardOpen}
        onClose={() => setReportCardOpen(false)}
      />
    </div>
  );
};

