import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  CYD_PREP_TIME_ITEMS,
  CYD_SENTENCE_BUILDERS,
  GERMAN_A1_UNITS,
  GermanA1Unit,
} from '../../data/cydEnglish5Data';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Globe,
  Headphones,
  HelpCircle,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';

function speakWithLang(text: string, lang: 'en-US' | 'de-DE', rate = 0.95) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  utter.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const prefix = lang.slice(0, 2);
  const found = voices.find((v) => v.lang === lang) || voices.find((v) => v.lang.startsWith(prefix));
  if (found) utter.voice = found;
  window.speechSynthesis.speak(utter);
}

// ============================================================================
// FEATURE #3: CÜMLE KURUCU, DİKTE (LISTENING) ATÖLYESİ & IN/ON/AT SIRALAYICI
// ============================================================================
export const EnglishSentenceDictationLab: React.FC = () => {
  const { addXP, showToast } = useApp();
  const [tab, setTab] = useState<'builder' | 'dictation' | 'preps'>('builder');

  // --- TAB 1: Sentence Builder ---
  const [sbIdx, setSbIdx] = useState(0);
  const activeBuilder = CYD_SENTENCE_BUILDERS[sbIdx];
  const shuffledTokens = useMemo(() => {
    return activeBuilder.tokens
      .map((word, idx) => ({ id: `${activeBuilder.id}-${idx}`, word }))
      .sort((a, b) => a.word.localeCompare(b.word) * (sbIdx % 2 === 0 ? 1 : -1));
  }, [activeBuilder, sbIdx]);

  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [sbResult, setSbResult] = useState<'ok' | 'err' | null>(null);

  const builtSentence = pickedIds
    .map((id) => shuffledTokens.find((t) => t.id === id)?.word || '')
    .join(' ');

  const selectBuilderIndex = (idx: number) => {
    setSbIdx(idx);
    setPickedIds([]);
    setSbResult(null);
  };

  const checkSentenceBuilder = () => {
    if (builtSentence.trim() === activeBuilder.correctSentence.trim()) {
      setSbResult('ok');
      speakWithLang(activeBuilder.correctSentence, 'en-US', 0.95);
      addXP(15, 'İngilizce Cümle Kurucu');
      showToast('Harika! Cümleyi eksiksiz kurdun (+15 XP)', 'reward');
    } else {
      setSbResult('err');
      showToast('Kelime sırasını tekrar kontrol et.', 'info');
    }
  };

  // --- TAB 2: Dictation Lab ---
  const [dictIdx, setDictIdx] = useState(0);
  const [dictInput, setDictInput] = useState('');
  const [dictStatus, setDictStatus] = useState<'ok' | 'err' | null>(null);
  const [showDictAnswer, setShowDictAnswer] = useState(false);

  const activeDict = CYD_SENTENCE_BUILDERS[dictIdx];

  const checkDictation = () => {
    const normalize = (s: string) =>
      s
        .toLowerCase()
        .replace(/[.,!?’']/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    if (normalize(dictInput) === normalize(activeDict.correctSentence)) {
      setDictStatus('ok');
      addXP(20, 'İngilizce Dikte & Dinleme');
      showToast('Kusursuz dinleme ve yazım (+20 XP)!', 'reward');
    } else {
      setDictStatus('err');
    }
  };

  // --- TAB 3: in / on / at Sorter ---
  const [prepIdx, setPrepIdx] = useState(0);
  const [prepScore, setPrepScore] = useState(0);
  const [prepFeedback, setPrepFeedback] = useState<{ ok: boolean; rule: string } | null>(null);
  const activePrep = CYD_PREP_TIME_ITEMS[prepIdx];

  const answerPrep = (choice: 'in' | 'on' | 'at') => {
    const ok = choice === activePrep.prep;
    setPrepFeedback({ ok, rule: activePrep.rule });
    if (ok) {
      setPrepScore((s) => s + 10);
      addXP(10, 'in/on/at Zaman Edatı');
    }
  };

  const nextPrep = () => {
    setPrepIdx((i) => (i + 1) % CYD_PREP_TIME_ITEMS.length);
    setPrepFeedback(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-950/50 dark:border-amber-900/50 dark:text-amber-400 shrink-0">
          <Headphones className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Cümle Kurucu, Dikte & Zaman Edatı Atölyesi
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Karışık kelimelerle doğru İngilizce cümleler kur, sesli cümleleri yazarak dikte pratiği yap ve in/on/at hız testini çöz.
          </p>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="inline-flex flex-wrap gap-1 rounded-xl bg-white border border-slate-200 p-1 dark:bg-slate-900 dark:border-slate-800">
        {(
          [
            { id: 'builder', label: '1. Cümle Kurucu' },
            { id: 'dictation', label: '2. Sesli Dikte (Listening)' },
            { id: 'preps', label: '3. in / on / at Sınıflandırıcı' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              tab === item.id
                ? 'bg-amber-500 text-white'
                : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: SENTENCE BUILDER */}
      {tab === 'builder' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
              {activeBuilder.themeRef} · Soru {sbIdx + 1}/{CYD_SENTENCE_BUILDERS.length}
            </div>
            <div className="flex gap-1.5">
              {CYD_SENTENCE_BUILDERS.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectBuilderIndex(i)}
                  className={`h-7 w-7 rounded-lg text-xs font-bold tabular-nums ${
                    i === sbIdx
                      ? 'bg-amber-500 text-white'
                      : 'border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-4 dark:bg-amber-950/20 dark:border-amber-900/50">
            <div className="text-[11px] font-bold uppercase text-amber-700 dark:text-amber-300">Türkçe İpucu</div>
            <div className="mt-1 text-base font-black text-slate-900 dark:text-white">
              “{activeBuilder.turkishHint}”
            </div>
          </div>

          {/* Constructed Sentence Drop Zone */}
          <div className="min-h-[64px] rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-3 flex flex-wrap items-center gap-2 dark:border-slate-700 dark:bg-slate-800/50">
            {pickedIds.length === 0 ? (
              <span className="text-xs text-slate-400">
                Aşağıdaki kelimelere sırayla tıklayarak cümleyi burada oluştur...
              </span>
            ) : (
              pickedIds.map((id) => {
                const tok = shuffledTokens.find((t) => t.id === id);
                if (!tok) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setPickedIds((prev) => prev.filter((p) => p !== id));
                      setSbResult(null);
                    }}
                    className="rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-black text-white shadow-xs"
                  >
                    {tok.word}
                  </button>
                );
              })
            )}
          </div>

          {/* Available Tokens */}
          <div className="flex flex-wrap gap-2">
            {shuffledTokens.map((tok) => {
              const used = pickedIds.includes(tok.id);
              return (
                <button
                  key={tok.id}
                  type="button"
                  disabled={used}
                  onClick={() => {
                    setPickedIds((prev) => [...prev, tok.id]);
                    setSbResult(null);
                  }}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                    used
                      ? 'opacity-30 border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800'
                      : 'border-slate-200 bg-white hover:border-amber-400 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                  }`}
                >
                  {tok.word}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={checkSentenceBuilder}
                disabled={pickedIds.length === 0}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 px-4 py-2 text-xs font-black text-white"
              >
                Cümleyi Kontrol Et
              </button>
              <button
                type="button"
                onClick={() => {
                  setPickedIds([]);
                  setSbResult(null);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Temizle</span>
              </button>
            </div>

            {sbResult === 'ok' && (
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-600">
                <CheckCircle2 className="h-4 w-4" /> Doğru Cümle!
              </span>
            )}
            {sbResult === 'err' && (
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-rose-600">
                <XCircle className="h-4 w-4" /> Sıralamayı tekrar dene.
              </span>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: DICTATION LAB */}
      {tab === 'dictation' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5 max-w-2xl">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
              Dikte #{dictIdx + 1} · {activeDict.themeRef}
            </div>
            <button
              type="button"
              onClick={() => {
                setDictIdx((i) => (i + 1) % CYD_SENTENCE_BUILDERS.length);
                setDictInput('');
                setDictStatus(null);
                setShowDictAnswer(false);
              }}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Sonraki Cümle →
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => speakWithLang(activeDict.correctSentence, 'en-US', 0.95)}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 px-4 py-2.5 text-xs font-black text-white"
            >
              <Volume2 className="h-4 w-4" />
              <span>Normal Hızda Dinle (1.0x)</span>
            </button>

            <button
              type="button"
              onClick={() => speakWithLang(activeDict.correctSentence, 'en-US', 0.68)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Volume2 className="h-4 w-4 text-amber-500" />
              <span>Yavaş Dinle (0.68x)</span>
            </button>
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400">
            Anlam İpucu: <strong>{activeDict.turkishHint}</strong>
          </div>

          <input
            type="text"
            value={dictInput}
            onChange={(e) => {
              setDictInput(e.target.value);
              setDictStatus(null);
            }}
            placeholder="Duyduğun İngilizce cümleyi buraya yaz..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={checkDictation}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-black text-white"
              >
                Yazımı Kontrol Et
              </button>
              <button
                type="button"
                onClick={() => setShowDictAnswer((v) => !v)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                {showDictAnswer ? 'Cevabı Gizle' : 'Doğru Yazımı Göster'}
              </button>
            </div>

            {dictStatus === 'ok' && (
              <span className="text-xs font-black text-emerald-600">Mükemmel! Doğru yazdın.</span>
            )}
            {dictStatus === 'err' && (
              <span className="text-xs font-black text-rose-600">Küçük bir yazım farkı var, yavaş dinle!</span>
            )}
          </div>

          {showDictAnswer && (
            <div className="rounded-xl bg-slate-100 p-3 text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
              {activeDict.correctSentence}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: IN / ON / AT SORTER */}
      {tab === 'preps' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5 max-w-xl">
          <div className="flex items-center justify-between text-xs font-bold tabular-nums">
            <span className="text-amber-600 dark:text-amber-400">
              Soru {prepIdx + 1} / {CYD_PREP_TIME_ITEMS.length}
            </span>
            <span className="text-slate-700 dark:text-slate-200">Puan: {prepScore}</span>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-6 text-center dark:bg-slate-800/60 dark:border-slate-700">
            <div className="text-2xl font-black text-slate-900 dark:text-white">{activePrep.phrase}</div>
            <div className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              ({activePrep.turkish})
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {(['in', 'on', 'at'] as const).map((prep) => (
              <button
                key={prep}
                type="button"
                disabled={prepFeedback !== null}
                onClick={() => answerPrep(prep)}
                className="rounded-2xl border border-slate-200 bg-white hover:border-amber-500 py-4 text-lg font-black uppercase text-slate-900 transition disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {prep}
              </button>
            ))}
          </div>

          {prepFeedback && (
            <div
              className={`rounded-xl border p-4 text-xs space-y-2 ${
                prepFeedback.ok
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200'
                  : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200'
              }`}
            >
              <div className="font-black">
                {prepFeedback.ok ? 'Doğru Edat!' : `Doğrusu: "${activePrep.prep}"`}
              </div>
              <div>{prepFeedback.rule}</div>
              <button
                type="button"
                onClick={nextPrep}
                className="rounded-lg bg-slate-900 text-white px-3 py-1.5 text-xs font-bold dark:bg-amber-500 dark:text-slate-950"
              >
                Sıradaki İfade →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// FEATURE #6: ALMANCA A1.1 (2. YABANCI DİL KÖŞESİ)
// ============================================================================
export const GermanA1CornerView: React.FC = () => {
  const { addXP, showToast } = useApp();
  const [selectedUnit, setSelectedUnit] = useState<GermanA1Unit | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  if (!selectedUnit) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 dark:bg-indigo-950/50 dark:border-indigo-900/50 dark:text-indigo-400 shrink-0">
            <Globe className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              2. Yabancı Dil Köşesi — Almanca A1.1 (Deutsch)
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Çoklu Yabancı Dil öğrencileri için de-DE sesli kelime kartları, diyaloglar ve mini testler.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {GERMAN_A1_UNITS.map((unit) => (
            <button
              key={unit.id}
              type="button"
              onClick={() => {
                setSelectedUnit(unit);
                setQuizAnswers({});
                setQuizSubmitted(false);
              }}
              className="group rounded-2xl border border-slate-200 bg-white p-4 text-left hover:border-indigo-400 transition dark:border-slate-800 dark:bg-slate-900 space-y-3"
            >
              <div className="rounded-xl bg-slate-900 p-5 text-white min-h-[130px] flex flex-col justify-between dark:bg-indigo-950">
                <div className="flex items-center justify-between text-xs font-extrabold text-amber-400 tabular-nums">
                  <span>LEKTION {unit.unitNumber} · DEUTSCH</span>
                  <span>{unit.cefrLevel}</span>
                </div>
                <div>
                  <div className="text-xl font-black">{unit.title}</div>
                  <div className="text-xs text-slate-300">{unit.turkishTitle}</div>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{unit.summary}</p>
              <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                {unit.vocab.length} Almanca Kart · {unit.dialogue.length} Diyalog Satırı · {unit.quiz.length} Quiz
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const score = selectedUnit.quiz.filter((q) => quizAnswers[q.id] === q.correctAnswer).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setSelectedUnit(null)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Tüm Almanca Ünitelere Dön</span>
        </button>

        <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">
          Lektion {selectedUnit.unitNumber} · {selectedUnit.cefrLevel}
        </span>
      </div>

      {/* Vocabulary Flashcards */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex items-center gap-2 text-base font-black text-slate-900 dark:text-white">
          <BookOpen className="h-5 w-5 text-indigo-600" />
          <span>{selectedUnit.title} — Almanca Sesli Kelime Kartları</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {selectedUnit.vocab.map((v) => (
            <div
              key={v.de}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-black text-slate-900 dark:text-white">{v.de}</div>
                  <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{v.tr}</div>
                  <div className="text-[11px] text-slate-400">Okunuşu: [{v.phonetic}]</div>
                </div>
                <button
                  type="button"
                  onClick={() => speakWithLang(v.de, 'de-DE', 0.9)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
                  title="Almanca Dinle"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 border-t border-slate-200/70 pt-2 dark:border-slate-700">
                <div>{v.exampleDe}</div>
                <div className="text-[11px] text-slate-400">{v.exampleTr}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dialogue */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-base font-black text-slate-900 dark:text-white">
            <MessageSquare className="h-5 w-5 text-amber-500" />
            <span>Örnek Almanca Diyalog</span>
          </div>
          <button
            type="button"
            onClick={() =>
              speakWithLang(selectedUnit.dialogue.map((l) => l.de).join(' '), 'de-DE', 0.9)
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-black text-white"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>Tümünü Dinle</span>
          </button>
        </div>

        <div className="space-y-2">
          {selectedUnit.dialogue.map((line, i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40 flex items-start justify-between gap-3"
            >
              <div>
                <div className="text-xs font-black text-indigo-600 dark:text-indigo-400">{line.speaker}</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{line.de}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{line.tr}</div>
              </div>
              <button
                type="button"
                onClick={() => speakWithLang(line.de, 'de-DE', 0.92)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Mini Quiz */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex items-center gap-2 text-base font-black text-slate-900 dark:text-white">
          <HelpCircle className="h-5 w-5 text-emerald-600" />
          <span>Ünite Mini Kontrol Testi</span>
        </div>

        <div className="space-y-4">
          {selectedUnit.quiz.map((q, qi) => (
            <div key={q.id} className="space-y-2">
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {qi + 1}. {q.question}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, oi) => {
                  const chosen = quizAnswers[q.id] === oi;
                  const isCorrect = q.correctAnswer === oi;
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={quizSubmitted}
                      onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: oi }))}
                      className={`rounded-xl border p-3 text-left text-xs font-bold transition ${
                        quizSubmitted
                          ? isCorrect
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                            : chosen
                            ? 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                            : 'border-slate-200 dark:border-slate-800 opacity-60'
                          : chosen
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200'
                          : 'border-slate-200 hover:border-indigo-300 dark:border-slate-800'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {quizSubmitted && (
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  <Sparkles className="h-3.5 w-3.5 inline mr-1 text-amber-500" />
                  {q.explanation}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          {!quizSubmitted ? (
            <button
              type="button"
              onClick={() => {
                setQuizSubmitted(true);
                const xp = Math.max(10, score * 15);
                addXP(xp, 'Almanca A1.1 Ünite Testi');
                showToast(`Almanca test skoru: ${score}/${selectedUnit.quiz.length} (+${xp} XP)`, 'reward');
              }}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-black text-white"
            >
              Testi Bitir
            </button>
          ) : (
            <div className="text-xs font-black text-emerald-600 tabular-nums">
              Sonuç: {score} / {selectedUnit.quiz.length} Doğru
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
