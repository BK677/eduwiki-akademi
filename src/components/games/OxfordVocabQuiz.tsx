import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { OXFORD_3000_CORE_VOCABULARY, OxfordWord } from '../../data/oxfordVocabData';
import {
  Volume2,
  Trophy,
  Flame,
  Sparkles,
  ArrowRight,
  RotateCcw,
  BookOpen,
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Search,
  ExternalLink,
  Layers,
  GraduationCap
} from 'lucide-react';

interface OxfordVocabQuizProps {
  onEarnXP?: (xp: number) => void;
}

export const OxfordVocabQuiz: React.FC<OxfordVocabQuizProps> = ({ onEarnXP }) => {
  const { addXP, unlockBadge, showToast } = useApp();

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1'>('ALL');
  const [isDictionaryOpen, setIsDictionaryOpen] = useState<boolean>(false);
  const [searchWord, setSearchWord] = useState<string>('');

  // Audio pronounce function via Web Speech
  const pronounceWord = (text: string) => {
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-GB'; // British Oxford pronunciation
        utterance.rate = 0.9;
        window.speechSynthesis.speak(utterance);
      }
    } catch {
      // SpeechSynthesis unavailable
    }
  };

  // Filtered pool
  const wordPool = React.useMemo(() => {
    if (levelFilter === 'ALL') return OXFORD_3000_CORE_VOCABULARY;
    return OXFORD_3000_CORE_VOCABULARY.filter(w => w.level === levelFilter);
  }, [levelFilter]);

  const currentWord: OxfordWord = wordPool[currentIndex % wordPool.length] || wordPool[0];

  const handleSelectOption = (option: string) => {
    if (isAnswered) return;
    setSelectedOption(option);
    setIsAnswered(true);

    const isCorrect = option === currentWord.turkishMeaning;

    if (isCorrect) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak > bestStreak) setBestStreak(newStreak);
      setScore(s => s + 20);

      addXP(20, `Oxford Kelime Başarısı: "${currentWord.word}"`);

      if (newStreak >= 5) {
        unlockBadge('oxford_master');
      }
      showToast(`Harika! +20 XP Doğru Cevap: ${currentWord.word}`, 'reward');
    } else {
      setStreak(0);
      showToast(`Doğru cevap: ${currentWord.turkishMeaning}`, 'info');
    }
  };

  const handleNextWord = () => {
    setSelectedOption(null);
    setIsAnswered(false);
    setCurrentIndex(prev => (prev + 1) % wordPool.length);
  };

  const handleLevelChange = (lvl: 'ALL' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1') => {
    setLevelFilter(lvl);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
  };

  // Auto pronounce word when loaded
  useEffect(() => {
    if (currentWord) {
      pronounceWord(currentWord.word);
    }
  }, [currentIndex, levelFilter]);

  const searchedWords = OXFORD_3000_CORE_VOCABULARY.filter(w =>
    w.word.toLowerCase().includes(searchWord.toLowerCase()) ||
    w.turkishMeaning.toLowerCase().includes(searchWord.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-r from-blue-700 via-indigo-700 to-sky-700 p-6 text-white shadow-xl dark:border-slate-800">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-black backdrop-blur-md">
              <span>🇬🇧 OXFORD 3000™ KELİME ARENASI</span>
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-ping" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Oxford Sözlük İngilizce Kelime Yarışması
            </h2>
            <p className="text-xs sm:text-sm text-sky-100 max-w-xl">
              İngiltere Oxford sözlük standardındaki kelimeleri telaffuzlarıyla dinle, doğru Türkçe karşılıklarını bul ve dinamik XP kazanarak Oxford Şampiyonu rozetini aç!
            </p>
          </div>

          {/* Stats Badges */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="rounded-2xl bg-white/15 p-3 backdrop-blur-md border border-white/20 text-center min-w-[90px]">
              <div className="flex items-center justify-center gap-1 text-amber-300 mb-0.5">
                <Trophy className="h-4 w-4" />
                <span className="text-lg font-black">{score}</span>
              </div>
              <div className="text-[10px] text-sky-100 font-bold uppercase tracking-wider">PUAN (XP)</div>
            </div>

            <div className="rounded-2xl bg-white/15 p-3 backdrop-blur-md border border-white/20 text-center min-w-[90px]">
              <div className="flex items-center justify-center gap-1 text-orange-400 mb-0.5">
                <Flame className="h-4 w-4 fill-orange-400 animate-pulse" />
                <span className="text-lg font-black">{streak}</span>
              </div>
              <div className="text-[10px] text-sky-100 font-bold uppercase tracking-wider">SERİ DOĞRU</div>
            </div>
          </div>
        </div>
      </div>

      {/* Level Filters & Dictionary Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-bold text-slate-500 mr-1 flex items-center gap-1">
            <Layers className="h-3.5 w-3.5" /> Seviye:
          </span>
          {(['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => handleLevelChange(lvl)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                levelFilter === lvl
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              {lvl === 'ALL' ? 'Tüm Seviyeler' : `${lvl} Oxford`}
            </button>
          ))}
        </div>

        <button
          onClick={() => setIsDictionaryOpen(!isDictionaryOpen)}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 transition"
        >
          <BookOpen className="h-3.5 w-3.5 text-blue-600" />
          <span>{isDictionaryOpen ? 'Yarışmaya Dön' : 'Oxford Kelime Kütüphanesi'}</span>
        </button>
      </div>

      {/* MAIN VIEW: DICTIONARY EXPLORER OR QUIZ ARENA */}
      {isDictionaryOpen ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-blue-600" />
                <span>Oxford 3000™ Çekirdek Kelime Rehberi</span>
              </h3>
              <p className="text-xs text-slate-500">
                Toplam {OXFORD_3000_CORE_VOCABULARY.length} akademik kelime telaffuz ve örnek cümleleriyle listelenmiştir.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Kelime veya anlam ara..."
                value={searchWord}
                onChange={(e) => setSearchWord(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:outline-hidden focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[500px] overflow-y-auto pr-1">
            {searchedWords.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/40 hover:border-blue-300 transition"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-slate-900 dark:text-white">{item.word}</span>
                    <button
                      onClick={() => pronounceWord(item.word)}
                      className="p-1 rounded-lg text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-950 transition"
                      title="Dinle"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    {item.level}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 italic mb-2">
                  {item.phonetic} • {item.partOfSpeech}
                </div>
                <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-1.5">
                  🇹🇷 {item.turkishMeaning}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 italic border-t border-slate-200/60 dark:border-slate-700 pt-1.5">
                  "{item.exampleSentence}"
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* QUIZ CARD */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Question Card (8 cols) */}
          <div className="lg:col-span-8 rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between space-y-6">
            {/* Word Banner */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-black text-blue-700 dark:bg-blue-950/60 dark:border-blue-900 dark:text-blue-300">
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>Oxford CEFR Level: {currentWord.level}</span>
                </span>
                <span className="text-xs text-slate-400 font-semibold">
                  Kelime {currentIndex + 1} / {wordPool.length}
                </span>
              </div>

              {/* Big Word Display with Speaker */}
              <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/50 p-6 sm:p-8 text-center border border-slate-200/80 dark:from-slate-800/80 dark:to-blue-950/20 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-center gap-3">
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
                    {currentWord.word}
                  </h1>
                  <button
                    onClick={() => pronounceWord(currentWord.word)}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md hover:bg-blue-700 hover:scale-105 transition"
                    title="İngiliz İngilizcesi Telaffuzu Dinle"
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                </div>

                <div className="flex items-center justify-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <span>{currentWord.phonetic}</span>
                  <span>•</span>
                  <span className="capitalize">{currentWord.partOfSpeech}</span>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto italic font-serif">
                  "{currentWord.definition}"
                </p>
              </div>
            </div>

            {/* Multiple Choice Options */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                Bu kelimenin doğru Türkçe karşılığı nedir?
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentWord.options.map((opt, i) => {
                  const isSelected = selectedOption === opt;
                  const isCorrect = opt === currentWord.turkishMeaning;

                  let btnStyle = 'border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200';

                  if (isAnswered) {
                    if (isCorrect) {
                      btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold ring-2 ring-emerald-500/30';
                    } else if (isSelected && !isCorrect) {
                      btnStyle = 'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 font-bold';
                    } else {
                      btnStyle = 'opacity-40 border-slate-200 dark:border-slate-800';
                    }
                  }

                  return (
                    <button
                      key={i}
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(opt)}
                      className={`flex items-center justify-between rounded-2xl border p-4 text-xs sm:text-sm font-semibold text-left transition transform duration-150 ${btnStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/80 dark:bg-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span>{opt}</span>
                      </div>
                      {isAnswered && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                      {isAnswered && isSelected && !isCorrect && <XCircle className="h-4 w-4 text-rose-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Answer Explanation & Next Button */}
            {isAnswered && (
              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 dark:border-indigo-950 dark:bg-indigo-950/30 flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in duration-200">
                <div className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  <div className="font-bold flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400">
                    <Sparkles className="h-4 w-4" />
                    <span>Örnek Cümle İçinde Kullanımı:</span>
                  </div>
                  <p className="italic">"{currentWord.exampleSentence}"</p>
                </div>

                <button
                  onClick={handleNextWord}
                  className="rounded-2xl bg-blue-600 hover:bg-blue-700 px-6 py-2.5 text-xs font-black text-white shadow-md transition flex items-center gap-2 shrink-0 transform hover:scale-105"
                >
                  <span>Sonraki Kelime</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Right Sidebar: Mini Achievement & Word Card (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            {/* Oxford Master Trophy Card */}
            <div className="rounded-3xl border border-amber-200 bg-gradient-to-b from-amber-50 to-white p-5 dark:border-amber-900/50 dark:from-slate-900 dark:to-slate-950 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                <Award className="h-5 w-5" />
                <h3 className="text-xs font-black uppercase tracking-wider">
                  Oxford Yarışma Görevi
                </h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Yanlış yapmadan üst üste <strong>5 kelime</strong> bilerek <strong>"Oxford Kelime Şampiyonu"</strong> rozetini kap!
              </p>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                  <span>İlerleme ({streak}/5 Seri)</span>
                  <span>{Math.min(100, (streak / 5) * 100)}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all duration-300"
                    style={{ width: `${Math.min(100, (streak / 5) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <span>Oxford 3000™ Nedir?</span>
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                İngilizce yazılmış metinlerin %85'ini oluşturan, Oxford dil uzmanları tarafından en sık kullanılan ve akademik sınavlarda (LGS, YKS-DİL, TOEFL) en çok çıkan temel kelimeler grubudur.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
