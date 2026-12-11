import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MistakeNote } from '../../types';
import {
  BookMarked,
  Clock,
  CheckCircle2,
  XCircle,
  Sparkles,
  Trash2,
  Plus,
  Filter,
  RotateCcw,
  Award,
  AlertCircle,
  Brain,
  CalendarClock,
} from 'lucide-react';

type FilterMode = 'due' | 'active' | 'mastered' | 'all';

function formatRelativeReview(iso: string): { label: string; isDue: boolean } {
  const target = new Date(iso).getTime();
  const now = Date.now();
  const diffHours = Math.round((target - now) / (1000 * 60 * 60));
  if (diffHours <= 0) {
    return { label: 'Tekrar Zamanı Geldi', isDue: true };
  }
  if (diffHours < 24) {
    return { label: `${diffHours} saat sonra`, isDue: false };
  }
  const days = Math.ceil(diffHours / 24);
  return { label: `${days} gün sonra`, isDue: false };
}

export const MistakeNotebookView: React.FC = () => {
  const { mistakeNotes, dueMistakeCount, reviewMistakeNote, deleteMistakeNote, addMistakeNote, showToast } = useApp();

  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [activeReviewItem, setActiveReviewItem] = useState<MistakeNote | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showAnswerReveal, setShowAnswerReveal] = useState<boolean>(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Manual quick-add form
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [manualSubject, setManualSubject] = useState<string>('Matematik');
  const [manualTopic, setManualTopic] = useState<string>('');
  const [manualQuestion, setManualQuestion] = useState<string>('');
  const [manualAnswer, setManualAnswer] = useState<string>('');
  const [manualExplanation, setManualExplanation] = useState<string>('');

  const subjects = useMemo(() => {
    const set = new Set<string>(mistakeNotes.map((m) => m.subject));
    return ['all', ...Array.from(set)];
  }, [mistakeNotes]);

  const filteredNotes = useMemo(() => {
    const now = Date.now();
    return mistakeNotes.filter((m) => {
      const matchSubj = subjectFilter === 'all' || m.subject === subjectFilter;
      if (!matchSubj) return false;

      if (filterMode === 'due') {
        return !m.mastered && new Date(m.nextReviewAt).getTime() <= now;
      }
      if (filterMode === 'active') {
        return !m.mastered;
      }
      if (filterMode === 'mastered') {
        return m.mastered;
      }
      return true;
    });
  }, [mistakeNotes, filterMode, subjectFilter]);

  const stats = useMemo(() => {
    const activeCount = mistakeNotes.filter((m) => !m.mastered).length;
    const masteredCount = mistakeNotes.filter((m) => m.mastered).length;
    return {
      total: mistakeNotes.length,
      due: dueMistakeCount,
      active: activeCount,
      mastered: masteredCount,
    };
  }, [mistakeNotes, dueMistakeCount]);

  const startReview = (note: MistakeNote) => {
    setActiveReviewItem(note);
    setSelectedOption(null);
    setShowAnswerReveal(false);
  };

  const handleMcqAttempt = (optIdx: number) => {
    if (!activeReviewItem || selectedOption !== null) return;
    setSelectedOption(optIdx);
    const isCorrect = optIdx === activeReviewItem.correctAnswerIndex;
    reviewMistakeNote(activeReviewItem.id, isCorrect);
  };

  const handleSelfCheck = (knewIt: boolean) => {
    if (!activeReviewItem) return;
    reviewMistakeNote(activeReviewItem.id, knewIt);
    setActiveReviewItem(null);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualQuestion.trim() || !manualAnswer.trim()) {
      showToast('Lütfen soru ve doğru çözüm bilgisini giriniz.', 'info');
      return;
    }
    addMistakeNote({
      source: 'manual',
      subject: manualSubject,
      topic: manualTopic.trim() || 'Kişisel Tekrar Notu',
      question: manualQuestion.trim(),
      correctAnswerText: manualAnswer.trim(),
      explanation: manualExplanation.trim() || 'Öğrenci tarafından eklenen hata notu.',
    });
    setManualTopic('');
    setManualQuestion('');
    setManualAnswer('');
    setManualExplanation('');
    setShowAddForm(false);
    showToast('Soru Hata Defterine eklendi! 2 gün sonra tekrar hatırlatılacak.', 'success');
  };

  const sourceLabels: Record<MistakeNote['source'], string> = {
    quiz: '5 Soruluk Test',
    meb_written: 'MEB Yazılı Provası',
    file_quiz: 'Dosya AI Testi',
    manual: 'Kişisel Kayıt',
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white">
              <BookMarked className="h-6 w-6" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-md bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 mb-1">
                <Brain className="h-3.5 w-3.5" />
                <span>ARALIKLI TEKRAR SİSTEMİ (SPACED REPETITION)</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Akıllı Hata Defterim
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                Testlerde ve MEB yazılı provalarında yanlış veya eksik yaptığın sorular burada otomatik birikir; 2, 4 ve 7 günlük aralıklarla tekrar karşına çıkar. 3 kez doğru çözdüğün sorular kalıcı öğrenilmiş sayılır!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0 tabular-nums">
            <div className="rounded-2xl border border-rose-200 bg-rose-50/80 px-4 py-2.5 text-center dark:border-rose-900/50 dark:bg-rose-950/30">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                Tekrar Zamanı
              </div>
              <div className="text-xl font-black text-rose-700 dark:text-rose-300">{stats.due}</div>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-center dark:border-amber-900/50 dark:bg-amber-950/30">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Aktif Kayıt
              </div>
              <div className="text-xl font-black text-amber-800 dark:text-amber-300">{stats.active}</div>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-center dark:border-emerald-900/50 dark:bg-emerald-950/30">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Ustalaşılan
              </div>
              <div className="text-xl font-black text-emerald-800 dark:text-emerald-300">{stats.mastered}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls & Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="h-4 w-4 text-slate-400 mr-1" />
          {(
            [
              { id: 'all', label: `Tümü (${stats.total})` },
              { id: 'due', label: `Zamanı Gelenler (${stats.due})` },
              { id: 'active', label: `Çalışılıyor (${stats.active})` },
              { id: 'mastered', label: `Öğrenildi (${stats.mastered})` },
            ] as { id: FilterMode; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterMode(tab.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold tabular-nums transition ${
                filterMode === tab.id
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">Tüm Dersler</option>
            {subjects
              .filter((s) => s !== 'all')
              .map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
          </select>

          <button
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white transition"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Manuel Soru Ekle</span>
          </button>
        </div>
      </div>

      {/* Manual Add Form */}
      {showAddForm && (
        <form
          onSubmit={handleManualSubmit}
          className="rounded-3xl border border-amber-200 bg-amber-50/50 p-5 dark:border-amber-900/50 dark:bg-amber-950/20 space-y-3"
        >
          <div className="text-sm font-extrabold text-slate-900 dark:text-white">
            Deftere Kendin Soru Ekle
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">Ders</label>
              <select
                value={manualSubject}
                onChange={(e) => setManualSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {['Matematik', 'Fen Bilimleri', 'Türkçe', 'Sosyal Bilgiler', 'İngilizce', 'Din Kültürü ve Ahlak Bilgisi', 'Bilişim Teknolojileri'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">Konu / Ünite</label>
              <input
                type="text"
                value={manualTopic}
                onChange={(e) => setManualTopic(e.target.value)}
                placeholder="Örn: Kesirlerde Payda Eşitleme"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">Takıldığın Soru</label>
            <textarea
              rows={2}
              value={manualQuestion}
              onChange={(e) => setManualQuestion(e.target.value)}
              placeholder="Soruyu buraya yaz..."
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">Doğru Cevap</label>
              <input
                type="text"
                value={manualAnswer}
                onChange={(e) => setManualAnswer(e.target.value)}
                placeholder="Örn: 7/10"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">Çözüm Notu / İpucu</label>
              <input
                type="text"
                value={manualExplanation}
                onChange={(e) => setManualExplanation(e.target.value)}
                placeholder="Nasıl çözüldüğünü kısaca not et..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              İptal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-amber-600 hover:bg-amber-700 px-4 py-2 text-xs font-bold text-white"
            >
              Hata Defterine Kaydet
            </button>
          </div>
        </form>
      )}

      {/* Active Review Modal / Card */}
      {activeReviewItem && (
        <div className="rounded-3xl border-2 border-indigo-500 bg-white p-6 shadow-xl dark:bg-slate-900 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-black text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                {activeReviewItem.subject}
              </span>
              <span className="text-xs font-bold text-slate-500">{activeReviewItem.topic}</span>
            </div>
            <button
              onClick={() => setActiveReviewItem(null)}
              className="text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              Kapat ✕
            </button>
          </div>

          <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white whitespace-pre-line leading-relaxed">
            {activeReviewItem.question}
          </div>

          {/* MCQ Review Mode */}
          {activeReviewItem.options && activeReviewItem.options.length > 0 && activeReviewItem.correctAnswerIndex !== undefined ? (
            <div className="space-y-2.5">
              {activeReviewItem.options.map((opt, idx) => {
                const letters = ['A', 'B', 'C', 'D'];
                const isAnswered = selectedOption !== null;
                const isSelected = selectedOption === idx;
                const isCorrect = idx === activeReviewItem.correctAnswerIndex;

                let style = 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';
                if (isAnswered) {
                  if (isCorrect) style = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold dark:bg-emerald-950/60 dark:text-emerald-200';
                  else if (isSelected) style = 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200';
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleMcqAttempt(idx)}
                    disabled={isAnswered}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left text-xs sm:text-sm transition ${style}`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white dark:bg-slate-700 font-bold text-xs">
                      {letters[idx]}
                    </span>
                    <span className="flex-1">{opt}</span>
                    {isAnswered && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                    {isAnswered && isSelected && !isCorrect && <XCircle className="h-4 w-4 text-rose-600" />}
                  </button>
                );
              })}

              {selectedOption !== null && (
                <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 dark:border-blue-900/50 dark:bg-blue-950/30 space-y-2">
                  <div className="text-xs font-extrabold text-blue-900 dark:text-blue-200">
                    Doğru Cevap & Açıklama:
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeReviewItem.explanation || activeReviewItem.correctAnswerText}
                  </p>
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => setActiveReviewItem(null)}
                      className="rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2 text-xs font-bold"
                    >
                      Tekrarı Tamamla
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Open-ended / Manual Self-Check Mode */
            <div className="space-y-3">
              {!showAnswerReveal ? (
                <button
                  onClick={() => setShowAnswerReveal(true)}
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 text-xs font-bold text-white"
                >
                  Doğru Çözümü Göster & Kendimi Değerlendir
                </button>
              ) : (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/40 dark:bg-emerald-950/20 space-y-3">
                  <div>
                    <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 mb-1">
                      Doğru Cevap / Örnek Tam Çözüm:
                    </div>
                    <p className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                      {activeReviewItem.correctAnswerText}
                    </p>
                  </div>
                  {activeReviewItem.explanation && (
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 border-t border-emerald-200/60 dark:border-emerald-900/40 pt-2">
                      <strong>Not:</strong> {activeReviewItem.explanation}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      onClick={() => handleSelfCheck(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-bold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Doğru Hatırladım (+20 XP)</span>
                    </button>
                    <button
                      onClick={() => handleSelfCheck(false)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white hover:bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 dark:border-rose-800 dark:bg-slate-800 dark:text-rose-300"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Yarın Tekrar Hatırlat</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* List of Mistake Notes */}
      {filteredNotes.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900 space-y-2">
          <Sparkles className="h-8 w-8 text-amber-500 mx-auto" />
          <div className="text-base font-bold text-slate-900 dark:text-white">
            {mistakeNotes.length === 0
              ? 'Hata Defterin Şu An Tertemiz!'
              : 'Bu filtreye uygun soru kaydı bulunamadı'}
          </div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            5 Soruluk Testlerde, Dosya Testlerinde veya MEB Yazılı Provasında yanlış ya da eksik yaptığın sorular otomatik olarak buraya eklenecektir. Dilersen sağ üstten kendin de soru ekleyebilirsin.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNotes.map((note) => {
            const schedule = formatRelativeReview(note.nextReviewAt);
            return (
              <div
                key={note.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {note.subject}
                      </span>
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
                        {sourceLabels[note.source]}
                      </span>
                    </div>

                    {note.mastered ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <Award className="h-3 w-3" />
                        <span>Ustalaşıldı (3/3)</span>
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                          schedule.isDue
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                        }`}
                      >
                        <CalendarClock className="h-3 w-3" />
                        <span>{schedule.label}</span>
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Konu: {note.topic}
                  </div>

                  <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white line-clamp-3 leading-relaxed">
                    {note.question}
                  </p>

                  {note.studentAnswer && (
                    <div className="flex items-start gap-1.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 px-3 py-2 text-[11px] text-rose-800 dark:text-rose-300">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">
                        <strong>Önceki Yanıtın:</strong> {note.studentAnswer}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500 tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>Tekrar: {note.reviewCount}/3</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => startReview(note)}
                      className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-3.5 py-1.5 text-xs font-bold text-white transition"
                    >
                      {note.mastered ? 'Tekrar Gözden Geçir' : 'Şimdi Tekrar Et'}
                    </button>

                    {confirmDeleteId === note.id ? (
                      <button
                        onClick={() => {
                          deleteMistakeNote(note.id);
                          setConfirmDeleteId(null);
                        }}
                        className="rounded-xl bg-rose-600 px-2.5 py-1.5 text-[11px] font-bold text-white"
                      >
                        Sil
                      </button>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteId(note.id)}
                        className="rounded-xl border border-slate-200 p-1.5 text-slate-400 hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 transition"
                        title="Defterden Kaldır"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
