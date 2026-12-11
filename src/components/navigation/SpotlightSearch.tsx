import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { MAARIF_5_SUBJECTS } from '../../data/maarif5Data';
import {
  Search,
  BookOpen,
  Play,
  FileQuestion,
  Layers,
  Sparkles,
  Clock,
  Code2,
  Gamepad2,
  Calendar,
  PenTool,
  ArrowRight,
  X,
  GraduationCap
} from 'lucide-react';
import { sounds } from '../../utils/soundEffects';

interface SpotlightResult {
  id: string;
  title: string;
  category: 'Ders' | 'Ünite' | 'Konu' | 'Sınav' | 'Araç';
  subtitle: string;
  icon: React.ReactNode;
  action: () => void;
}

interface SpotlightSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SpotlightSearch: React.FC<SpotlightSearchProps> = ({ isOpen, onClose }) => {
  const { setActiveTab } = useApp();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
      sounds.playClick();
    }
  }, [isOpen]);

  // Build searchable database
  const allItems: SpotlightResult[] = [];

  // 1. Subjects
  MAARIF_5_SUBJECTS.forEach(subject => {
    allItems.push({
      id: `subj_${subject.id}`,
      title: `5. Sınıf ${subject.name}`,
      category: 'Ders',
      subtitle: `${subject.units.length} Ünite · Haftalık ${subject.mebWeeklyHours} Saat MEB`,
      icon: <span className="text-lg">{subject.icon}</span>,
      action: () => {
        setActiveTab('unit-explorer');
        onClose();
      }
    });

    // 2. Units
    subject.units.forEach(unit => {
      allItems.push({
        id: `unit_${unit.id}`,
        title: `${subject.name}: ${unit.title}`,
        category: 'Ünite',
        subtitle: `${unit.semester}. Dönem · ${unit.topics.length} Alt Konu · ${unit.kazanimlar.length} Kazanım`,
        icon: <BookOpen className="w-4 h-4 text-blue-500" />,
        action: () => {
          setActiveTab('unit-explorer');
          onClose();
        }
      });

      // 3. Topics
      unit.topics.forEach((topic, tIdx) => {
        allItems.push({
          id: `topic_${unit.id}_${tIdx}`,
          title: topic.title,
          category: 'Konu',
          subtitle: `${subject.name} > ${unit.title} > ${topic.subtopics.slice(0, 2).join(', ')}`,
          icon: <Play className="w-4 h-4 text-emerald-500 fill-emerald-500" />,
          action: () => {
            setActiveTab('unit-explorer');
            onClose();
          }
        });
      });
    });

    // 4. Term Exams
    if (subject.termExams) {
      subject.termExams.forEach(exam => {
        allItems.push({
          id: `exam_${exam.id}`,
          title: exam.title,
          category: 'Sınav',
          subtitle: `${exam.scenario} · ${exam.durationMinutes} Dk · ${exam.totalPoints} Puan`,
          icon: <GraduationCap className="w-4 h-4 text-amber-500" />,
          action: () => {
            setActiveTab('unit-explorer');
            onClose();
          }
        });
      });
    }
  });

  // 5. System Tools
  allItems.push(
    {
      id: 'tool_pomodoro',
      title: 'Pomodoro & Çalışma Ambiyansı',
      category: 'Araç',
      subtitle: '25 dk odaklanma, yağmur ve lofi arka plan sesleri',
      icon: <Clock className="w-4 h-4 text-rose-500" />,
      action: () => { setActiveTab('study-tools'); onClose(); }
    },
    {
      id: 'tool_coding',
      title: 'Kodlama Laboratuvarı (Scratch & Python)',
      category: 'Araç',
      subtitle: 'Blok tabanlı algoritma ve kod editörü',
      icon: <Code2 className="w-4 h-4 text-indigo-500" />,
      action: () => { setActiveTab('coding'); onClose(); }
    },
    {
      id: 'tool_whiteboard',
      title: 'Sanal Çizim ve Formül Tahtası',
      category: 'Araç',
      subtitle: 'Serbest çizim, geometri şekilleri ve karalama defteri',
      icon: <PenTool className="w-4 h-4 text-purple-500" />,
      action: () => { setActiveTab('whiteboard'); onClose(); }
    },
    {
      id: 'tool_games',
      title: 'Eğitici Zekâ Oyunları',
      category: 'Araç',
      subtitle: 'Matematik düellosu, kelime bulmaca ve hafıza kartları',
      icon: <Gamepad2 className="w-4 h-4 text-teal-500" />,
      action: () => { setActiveTab('games'); onClose(); }
    },
    {
      id: 'tool_schedule',
      title: 'Haftalık Ders Takvimi & Planlayıcı',
      category: 'Araç',
      subtitle: 'MEB haftalık ders çalışma programı',
      icon: <Calendar className="w-4 h-4 text-amber-500" />,
      action: () => { setActiveTab('schedule'); onClose(); }
    }
  );

  // Filter items
  const filtered = query.trim() === ''
    ? allItems.slice(0, 8)
    : allItems.filter(item =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.subtitle.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 12);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filtered.length) % Math.max(1, filtered.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        sounds.playClick();
        filtered[selectedIndex].action();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-3 bg-slate-950/70 backdrop-blur-md animate-fadeIn"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
      >
        {/* Search Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Ders, ünite, konu, sınav veya araç ara... (Örn: Kesirler, Theme 1, Pomodoro)"
            className="flex-1 bg-transparent text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results List */}
        <div className="overflow-y-auto p-2 divide-y divide-slate-100 dark:divide-slate-800/60">
          {filtered.length === 0 ? (
            <div className="text-center py-12 px-4 text-slate-500">
              <Search className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm font-bold">"{query}" ile eşleşen içerik bulunamadı.</p>
              <p className="text-xs text-slate-400 mt-1">Farklı bir konu adı veya ders aramayı deneyin.</p>
            </div>
          ) : (
            filtered.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    sounds.playClick();
                    item.action();
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center flex-shrink-0 shadow-sm">
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs sm:text-sm truncate">
                          {item.title}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          item.category === 'Ders' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' :
                          item.category === 'Ünite' ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300' :
                          item.category === 'Konu' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
                          item.category === 'Sınav' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
                          'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                        }`}>
                          {item.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <ArrowRight className={`w-4 h-4 flex-shrink-0 transition-transform ${
                    isSelected ? 'translate-x-1 text-blue-600' : 'opacity-20'
                  }`} />
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="p-3 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span>↑↓ Gezin</span>
            <span>↵ Seç</span>
            <span>ESC Çık</span>
          </div>
          <span className="font-bold text-blue-600 dark:text-blue-400">
            EduWiki Spotlight
          </span>
        </div>
      </div>
    </div>
  );
};
