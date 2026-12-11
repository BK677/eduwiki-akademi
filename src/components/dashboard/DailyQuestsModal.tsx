import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Flame,
  Award,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Gift,
  X,
  Star,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../../utils/soundEffects';

interface DailyQuestsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DailyQuestsModal: React.FC<DailyQuestsModalProps> = ({ isOpen, onClose }) => {
  const { user, addXP, showToast } = useApp();

  if (!isOpen) return null;

  const streakDays = user?.streakDays || 5;

  const quests = [
    {
      id: 'quest_1',
      title: '5. Sınıf Video Dersi Tamamla',
      desc: 'Herhangi bir dersten 1 konu anlatımı izle',
      xp: 30,
      completed: true,
      icon: '🎬'
    },
    {
      id: 'quest_2',
      title: 'Kavrama Testinde Başarı',
      desc: 'Bir pekiştirme testini en az 3 doğruyla bitir',
      xp: 40,
      completed: (user?.quizzesTaken || 0) > 0,
      icon: '📝'
    },
    {
      id: 'quest_3',
      title: 'Kavram Kartı Keşfi',
      desc: '5 yeni kavram kartını hafızana kaydet',
      xp: 25,
      completed: true,
      icon: '💡'
    }
  ];

  const allCompleted = quests.every(q => q.completed);

  const handleClaimBonus = () => {
    sounds.playLevelUp();
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
    addXP(100, 'Günün 3 Maarif Görevi Tamamlandı!');
    showToast('Tebrikler! Günün 3 görevini tamamlayıp +100 Süper Bonus XP kazandın! 🌟', 'reward');
    onClose();
  };

  const daysOfWeek = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/75 backdrop-blur-md animate-fadeIn"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-scaleUp"
      >
        {/* Header Hero */}
        <div className="p-6 bg-gradient-to-br from-amber-500 via-orange-600 to-rose-600 text-white relative overflow-hidden">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-xl bg-black/20 hover:bg-black/30 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl shadow-inner animate-bounce">
              🔥
            </div>
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-amber-200">
                GÜNLÜK SERİ & GÖREV MERKEZİ
              </span>
              <h2 className="text-2xl font-black">
                {streakDays} Gün Kesintisiz Çalışma!
              </h2>
            </div>
          </div>

          <p className="text-xs text-amber-100 mt-3 leading-relaxed">
            "Düzenli çalışan öğrenci daima zirveye ulaşır." Her gün sisteme giriş yaparak serini koru, ekstra çarpan puanları kazan!
          </p>

          {/* 7-Day Flame Track */}
          <div className="grid grid-cols-7 gap-2 mt-4 pt-4 border-t border-white/20 text-center">
            {daysOfWeek.map((day, idx) => {
              const isPastOrToday = idx < (streakDays % 7 || 5);
              return (
                <div key={day} className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-bold text-amber-200">{day}</span>
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold shadow-sm transition-all ${
                    isPastOrToday
                      ? 'bg-white text-orange-600 scale-105 shadow-md ring-2 ring-white/50'
                      : 'bg-black/20 text-white/50'
                  }`}>
                    {isPastOrToday ? '🔥' : '○'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quests List */}
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase text-slate-700 dark:text-slate-300 tracking-wide">
              Günün 3 Maarif Görevi
            </h3>
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
              {quests.filter(q => q.completed).length} / 3 Tamamlandı
            </span>
          </div>

          <div className="space-y-2.5">
            {quests.map(quest => (
              <div
                key={quest.id}
                className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                  quest.completed
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800'
                    : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{quest.icon}</span>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <span>{quest.title}</span>
                      {quest.completed && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {quest.desc}
                    </p>
                  </div>
                </div>

                <span className="text-xs font-black px-2.5 py-1 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 whitespace-nowrap">
                  +{quest.xp} XP
                </span>
              </div>
            ))}
          </div>

          {/* Reward Box */}
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <div className="text-xs">
                <div className="font-bold text-slate-800 dark:text-slate-200">Günün Süper Sandığı</div>
                <div className="text-slate-400">Tüm görevleri tamamla, +100 XP kap!</div>
              </div>
            </div>

            <button
              onClick={handleClaimBonus}
              disabled={!allCompleted}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs shadow-md hover:opacity-95 disabled:opacity-40 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ödülü Al</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
