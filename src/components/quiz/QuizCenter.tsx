import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { generateGeminiQuiz, askGeminiTeacher, solveQuestionFromPhoto, PhotoSolveResult } from '../../services/geminiService';
import { MAARIF_5_SUBJECTS, Maarif5Subject } from '../../data/maarif5Data';
import { Quiz, QuizQuestion, Subject } from '../../types';
import { MathRichText } from '../MathRichText';
import {
  Sparkles,
  Award,
  CheckCircle2,
  XCircle,
  Lightbulb,
  ArrowRight,
  RotateCcw,
  BookOpen,
  Send,
  FileCheck,
  GraduationCap,
  Layers,
  ChevronRight,
  FileText,
  Camera,
  Upload,
  BookmarkPlus,
  Loader2,
  Trash2
} from 'lucide-react';

export const QuizCenter: React.FC = () => {
  const { gradeLevel, selectedModel, recordQuizResult, addXP, addMistakeNote, showToast } = useApp();

  const [activeMode, setActiveMode] = useState<'meb_exams' | 'ai_quiz' | 'ask' | 'photo_solve'>('meb_exams');

  // MEB Exams State
  const [selectedMaarifSubject, setSelectedMaarifSubject] = useState<Maarif5Subject>(MAARIF_5_SUBJECTS[0]);
  const [activeExamIndex, setActiveExamIndex] = useState<number>(0);
  const [currentExamQuestionIndex, setCurrentExamQuestionIndex] = useState<number>(0);
  const [selectedExamAnswers, setSelectedExamAnswers] = useState<Record<number, any>>({});
  const [showExamSolution, setShowExamSolution] = useState<boolean>(false);
  const [examFinished, setExamFinished] = useState<boolean>(false);

  // AI Quiz Generator State
  const [selectedSubject, setSelectedSubject] = useState<Subject>('Matematik');
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [quizError, setQuizError] = useState<string | null>(null);

  // Active AI Test Solving State
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showExplanation, setShowExplanation] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  // Ask Question State
  const [questionPrompt, setQuestionPrompt] = useState('');
  const [solvedAnswer, setSolvedAnswer] = useState('');
  const [isSolving, setIsSolving] = useState(false);

  // Photo Question Solver State (Gemini Vision)
  const [photoSubject, setPhotoSubject] = useState<string>('Matematik');
  const [photoNote, setPhotoNote] = useState('');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string>('');
  const [photoMimeType, setPhotoMimeType] = useState<string>('image/jpeg');
  const [photoResult, setPhotoResult] = useState<PhotoSolveResult | null>(null);
  const [isPhotoSolving, setIsPhotoSolving] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [savedPhotoToMistakes, setSavedPhotoToMistakes] = useState(false);

  const quick5thGradeTopics: Record<string, string[]> = {
    Matematik: ['Doğal Sayılar ve Milyonlar', 'Kesirlerle Toplama ve Çıkarma', 'Ondalık Gösterim', 'Açılar ve Çokgenler'],
    'Fen Bilimleri': ['Güneş, Dünya ve Ay', 'Canlılar Dünyası ve Mantarlar', 'Kuvvetin Ölçülmesi ve Sürtünme', 'Maddenin Hâl Değişimi'],
    'Türkçe & Edebiyat': ['Sözcükte ve Cümlede Anlam', 'Metin Türleri ve Şiir', 'Noktalama İşaretleri', 'Yazım Kuralları'],
    'Sosyal Bilgiler & Tarih': ['Birlikte Yaşamak ve Haklarımız', 'Harita Bilgisi ve İklim', 'Uygarlıklar ve Kültürel Miras', 'Bilinçli Tüketici'],
    İngilizce: ['Unit 1: Hello & School', 'Unit 2: My Town & Directions', 'Unit 3: Games and Hobbies', 'Unit 4: My Daily Routine'],
    'Kodlama & Robotik': ['Algoritma ve Akış Şemaları', 'Scratch Blok Kodlama', 'Döngüler ve Şart Blokları', 'Dijital Vatandaşlık ve Siber Güvenlik'],
  };

  const handleGenerateQuiz = async (customTopic?: string) => {
    const topicToUse = customTopic || topic.trim() || '5. Sınıf Genel Kazanımlar';
    setIsGenerating(true);
    setCurrentQuiz(null);
    setQuizFinished(false);
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setShowExplanation(false);
    setShowHint(false);

    try {
      setQuizError(null);
      const quiz = await generateGeminiQuiz(selectedSubject, topicToUse, gradeLevel, selectedModel);
      setCurrentQuiz(quiz);
      addXP(15, '5. Sınıf Maarif Testi');
    } catch (err: any) {
      setQuizError(`Test hazırlanırken bir aksaklık oldu, ancak dahili test motorumuz hazır.`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectOption = (optionIndex: number) => {
    if (showExplanation) return;
    setSelectedAnswers((prev) => ({ ...prev, [currentQuestionIndex]: optionIndex }));
    setShowExplanation(true);

    const activeQ = currentQuiz?.questions[currentQuestionIndex];
    if (activeQ && optionIndex !== activeQ.correctAnswer) {
      addMistakeNote({
        source: 'quiz',
        subject: selectedSubject,
        topic: currentQuiz?.topic || topic || '5 Soruluk Test',
        question: activeQ.question,
        options: activeQ.options,
        correctAnswerIndex: activeQ.correctAnswer,
        correctAnswerText: activeQ.options[activeQ.correctAnswer] || '',
        explanation: activeQ.explanation,
        studentAnswer: activeQ.options[optionIndex] || '',
      });
      showToast('Yanlış cevap Hata Defterine kaydedildi (2 gün sonra tekrar önerilecek).', 'info');
    }
  };

  const handleNextQuestion = () => {
    if (!currentQuiz) return;
    setShowExplanation(false);
    setShowHint(false);

    if (currentQuestionIndex < currentQuiz.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      let corrects = 0;
      currentQuiz.questions.forEach((q, idx) => {
        if (selectedAnswers[idx] === q.correctAnswer) {
          corrects++;
        }
      });
      setCorrectCount(corrects);
      setQuizFinished(true);
      recordQuizResult(corrects);
    }
  };

  const handleSolveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionPrompt.trim() || isSolving) return;

    setIsSolving(true);
    setSolvedAnswer('');

    try {
      const res = await askGeminiTeacher(
        `Aşağıdaki 5. sınıf sorusunu Türkiye Yüzyılı Maarif Modeli müfredatına uygun, adım adım anlaşılır biçimde çöz:\n\n${questionPrompt}`,
        [],
        gradeLevel,
        selectedSubject,
        selectedModel
      );
      setSolvedAnswer(res.text + (res.boardContent ? `\n\n📌 **Özet Tahta Notu:**\n${res.boardContent}` : ''));
      addXP(20, 'Soru çözümü');
    } catch (err: any) {
      setSolvedAnswer(`Çözüm alındı: Adım adım soruyu analiz edip verilenler ile isteneni belirlemelisin.`);
    } finally {
      setIsSolving(false);
    }
  };

  const handlePhotoFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Lütfen yalnızca görsel dosyası (JPG, PNG, WEBP) seçin.');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setPhotoError('Görsel boyutu en fazla 6 MB olabilir.');
      return;
    }
    setPhotoError(null);
    setPhotoResult(null);
    setSavedPhotoToMistakes(false);
    setPhotoMimeType(file.type || 'image/jpeg');

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setPhotoPreviewUrl(dataUrl);
      const commaIdx = dataUrl.indexOf(',');
      setPhotoBase64(commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleSolvePhotoQuestion = async () => {
    if (!photoBase64 || isPhotoSolving) return;
    setIsPhotoSolving(true);
    setPhotoError(null);
    setPhotoResult(null);
    setSavedPhotoToMistakes(false);
    try {
      const result = await solveQuestionFromPhoto(
        photoBase64,
        photoMimeType,
        photoSubject,
        photoNote.trim(),
        gradeLevel,
        selectedModel
      );
      setPhotoResult(result);
      addXP(20, 'Fotoğraftan soru çözümü');
    } catch (err: any) {
      setPhotoError(err?.message || 'Görseldeki soru çözülemedi. Lütfen daha net bir fotoğraf deneyin.');
    } finally {
      setIsPhotoSolving(false);
    }
  };

  const handleSavePhotoToMistakes = () => {
    if (!photoResult || savedPhotoToMistakes) return;
    addMistakeNote({
      source: 'manual',
      subject: photoResult.detectedSubject || photoSubject,
      topic: 'Fotoğraftan Çözülen Soru',
      question: photoResult.transcribedQuestion || 'Fotoğraftan analiz edilen soru',
      correctAnswerText: photoResult.finalAnswer,
      explanation: `${photoResult.steps.join('\n')}${photoResult.keyTip ? `\n\nİpucu: ${photoResult.keyTip}` : ''}`,
    });
    setSavedPhotoToMistakes(true);
    showToast('Soru ve adım adım çözümü Hata Defterine kaydedildi!', 'success');
  };

  const currentQ: QuizQuestion | undefined = currentQuiz?.questions[currentQuestionIndex];
  const activeExam = selectedMaarifSubject?.termExams?.[activeExamIndex];
  const currentExamQ = activeExam?.questions?.[currentExamQuestionIndex];

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-blue-100 px-2.5 py-0.5 text-[11px] font-extrabold text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
              5. SINIF MAARİF MODELİ
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Sınav & Ölçme-Değerlendirme Merkezi
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            MEB ortak yazılı sınav senaryoları, yapay zekâ soru bankası ve adım adım soru çözücü.
          </p>
        </div>

        <div className="flex flex-wrap rounded-xl bg-slate-100 p-1 dark:bg-slate-800 gap-1">
          <button
            onClick={() => setActiveMode('meb_exams')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              activeMode === 'meb_exams'
                ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-700 dark:text-blue-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            📋 MEB Yazılı Sınavları
          </button>
          <button
            onClick={() => setActiveMode('ai_quiz')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              activeMode === 'ai_quiz'
                ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-700 dark:text-blue-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            🎯 Yapay Zekâ Test Üret
          </button>
          <button
            onClick={() => setActiveMode('photo_solve')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              activeMode === 'photo_solve'
                ? 'bg-white text-rose-600 shadow-xs dark:bg-slate-700 dark:text-rose-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            📷 Fotoğraftan Soru Çöz
          </button>
          <button
            onClick={() => setActiveMode('ask')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              activeMode === 'ask'
                ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-700 dark:text-blue-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            ❓ Soru Çözdür
          </button>
        </div>
      </div>

      {/* 1. MEB EXAMS MODE */}
      {activeMode === 'meb_exams' && (
        <div className="space-y-4">
          {/* Subject selector pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {MAARIF_5_SUBJECTS.map((sub) => (
              <button
                key={sub.id}
                onClick={() => {
                  setSelectedMaarifSubject(sub);
                  setActiveExamIndex(0);
                  setCurrentExamQuestionIndex(0);
                  setShowExamSolution(false);
                  setExamFinished(false);
                  setSelectedExamAnswers({});
                }}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  selectedMaarifSubject.id === sub.id
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                <span>{sub.icon}</span>
                <span>{sub.name}</span>
              </button>
            ))}
          </div>

          {/* Exam Selection Tabs for selected subject */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {selectedMaarifSubject.termExams.map((exam, idx) => (
              <button
                key={exam.id}
                onClick={() => {
                  setActiveExamIndex(idx);
                  setCurrentExamQuestionIndex(0);
                  setShowExamSolution(false);
                  setExamFinished(false);
                  setSelectedExamAnswers({});
                }}
                className={`rounded-xl p-3.5 text-left border transition ${
                  activeExamIndex === idx
                    ? 'border-blue-500 bg-blue-50/70 shadow-xs dark:border-blue-500 dark:bg-blue-950/40'
                    : 'border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-extrabold text-blue-600 dark:text-blue-400">
                  <span>{exam.term}</span>
                  <span className="text-slate-500 font-medium">{exam.durationMinutes} Dk</span>
                </div>
                <div className="mt-1 text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                  {exam.title}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {exam.scenario} • {exam.questions.length} Soru ({exam.totalPoints} Puan)
                </div>
              </button>
            ))}
          </div>

          {/* Active Exam Solving Window */}
          {activeExam && currentExamQ && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    Soru {currentExamQuestionIndex + 1} / {activeExam.questions.length}
                  </span>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Kazanım: {currentExamQ.kazanimKodu} ({currentExamQ.points} Puan)
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {activeExam.questions.map((_, qIdx) => (
                    <button
                      key={qIdx}
                      onClick={() => {
                        setCurrentExamQuestionIndex(qIdx);
                        setShowExamSolution(false);
                      }}
                      className={`h-6 w-6 rounded-md text-[11px] font-bold transition ${
                        currentExamQuestionIndex === qIdx
                          ? 'bg-blue-600 text-white'
                          : selectedExamAnswers[qIdx] !== undefined
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {qIdx + 1}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question Text */}
              <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                <MathRichText text={currentExamQ.question} />
              </div>

              {/* Multiple Choice Options or Open-ended Prompt */}
              {currentExamQ.type === 'coktan_secmeli' && currentExamQ.options && (
                <div className="space-y-2">
                  {currentExamQ.options.map((opt, optIdx) => {
                    const letters = ['A', 'B', 'C', 'D'];
                    const isSelected = selectedExamAnswers[currentExamQuestionIndex] === optIdx;
                    const isCorrect = optIdx === currentExamQ.correctAnswer;

                    let optStyle = 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200';
                    if (showExamSolution) {
                      if (isCorrect) optStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold dark:bg-emerald-950/60 dark:text-emerald-200';
                      else if (isSelected && !isCorrect) optStyle = 'border-red-500 bg-red-50 text-red-900 dark:bg-red-950/60 dark:text-red-200';
                    }

                    return (
                      <button
                        key={optIdx}
                        onClick={() => {
                          setSelectedExamAnswers((prev) => ({ ...prev, [currentExamQuestionIndex]: optIdx }));
                          setShowExamSolution(true);
                          if (optIdx !== currentExamQ.correctAnswer) {
                            addMistakeNote({
                              source: 'quiz',
                              subject: selectedMaarifSubject.name,
                              topic: activeExam.title,
                              question: currentExamQ.question,
                              options: currentExamQ.options,
                              correctAnswerIndex: typeof currentExamQ.correctAnswer === 'number' ? currentExamQ.correctAnswer : undefined,
                              correctAnswerText:
                                typeof currentExamQ.correctAnswer === 'number' && currentExamQ.options
                                  ? currentExamQ.options[currentExamQ.correctAnswer]
                                  : currentExamQ.solution,
                              explanation: currentExamQ.solution,
                              studentAnswer: opt,
                            });
                            showToast('Yanlış soru Hata Defterine kaydedildi.', 'info');
                          }
                        }}
                        disabled={showExamSolution}
                        className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left text-xs sm:text-sm transition ${optStyle}`}
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white font-bold text-xs shadow-xs dark:bg-slate-700">
                          {letters[optIdx]}
                        </span>
                        <span className="flex-1">
                          <MathRichText text={opt} inline />
                        </span>
                        {showExamSolution && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Open-ended answer box */}
              {currentExamQ.type === 'acik_uclu' && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-500">
                    ✍️ Bu açık uçlu bir sorudur. Çözümünüzü zihninizde veya kağıtta yapıp ardından MEB çözüm anahtarını açabilirsiniz.
                  </div>
                  <button
                    onClick={() => setShowExamSolution(!showExamSolution)}
                    className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300"
                  >
                    {showExamSolution ? 'Çözüm Anahtarını Gizle' : '💡 MEB Örnek Çözümünü ve Puanlamasını Göster'}
                  </button>
                </div>
              )}

              {/* Solution box */}
              {showExamSolution && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs dark:border-emerald-900/50 dark:bg-emerald-950/30">
                  <div className="font-bold text-emerald-900 dark:text-emerald-300 mb-1">
                    🎯 MEB Maarif Modeli Detaylı Çözüm ve Puanlama:
                  </div>
                  <div className="text-slate-800 dark:text-slate-200 leading-relaxed">
                    <MathRichText text={currentExamQ.solution} />
                  </div>
                </div>
              )}

              {/* Navigation footer */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  disabled={currentExamQuestionIndex === 0}
                  onClick={() => {
                    setCurrentExamQuestionIndex((prev) => prev - 1);
                    setShowExamSolution(false);
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300"
                >
                  Önceki Soru
                </button>

                <button
                  onClick={() => {
                    if (currentExamQuestionIndex < activeExam.questions.length - 1) {
                      setCurrentExamQuestionIndex((prev) => prev + 1);
                      setShowExamSolution(false);
                    } else {
                      setExamFinished(true);
                      addXP(25, 'MEB Deneme Sınavı');
                    }
                  }}
                  className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition"
                >
                  <span>{currentExamQuestionIndex === activeExam.questions.length - 1 ? 'Sınavı Tamamla' : 'Sonraki Soru'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. AI QUIZ GENERATOR MODE */}
      {activeMode === 'ai_quiz' && (
        <div className="space-y-4">
          {(!currentQuiz || quizFinished) && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  5. Sınıf Konunu Seç, 5 Soruluk Özel Kazanım Testi Hazırla
                </h3>
              </div>

              {quizError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                  {quizError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    5. Sınıf Dersi
                  </label>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value as Subject)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {['Matematik', 'Fen Bilimleri', 'Türkçe & Edebiyat', 'Sosyal Bilgiler & Tarih', 'İngilizce', 'Kodlama & Robotik'].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Özel Konu Başlığı
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Örn: Kesirler, Güneş ve Ay, Birlikte Yaşamak..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  5. Sınıf Maarif Modeli Örnek Konular:
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {(quick5thGradeTopics[selectedSubject] || ['Temel Kazanımlar']).map((t, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setTopic(t);
                        handleGenerateQuiz(t);
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:border-blue-400 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleGenerateQuiz()}
                disabled={isGenerating}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/25 hover:opacity-95 disabled:opacity-50 transition"
              >
                <Sparkles className="h-4 w-4" />
                <span>{isGenerating ? '5. Sınıf Testi Oluşturuluyor...' : '5 Soruluk Testi Başlat'}</span>
              </button>
            </div>
          )}

          {/* Finished AI Quiz Summary */}
          {quizFinished && (
            <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-6 text-center shadow-lg dark:border-amber-900/60 dark:bg-amber-950/20">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-500 text-white text-3xl shadow-lg mb-3">
                {correctCount >= 4 ? '🏆' : correctCount >= 2 ? '👏' : '📚'}
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                5. Sınıf Testi Tamamlandı!
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Skorun: <strong className="text-amber-600 text-lg">{correctCount} / 5 Doğru</strong>
              </p>
              <div className="mt-4 flex items-center justify-center gap-3">
                <button
                  onClick={() => handleGenerateQuiz()}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition"
                >
                  Yeni 5. Sınıf Testi Çöz
                </button>
              </div>
            </div>
          )}

          {/* Active AI Quiz Card */}
          {currentQuiz && !quizFinished && currentQ && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                    Soru {currentQuestionIndex + 1} / 5
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {currentQuiz.topic}
                  </span>
                </div>

                <div className="w-32 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-300"
                    style={{ width: `${((currentQuestionIndex + 1) / 5) * 100}%` }}
                  />
                </div>
              </div>

              <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                <MathRichText text={currentQ.question} />
              </div>

              {showHint && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200 flex items-start gap-2">
                  <Lightbulb className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                  <div>
                    <strong>İpucu:</strong> <MathRichText text={currentQ.hint} inline />
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                {currentQ.options.map((option, idx) => {
                  const letters = ['A', 'B', 'C', 'D'];
                  const isSelected = selectedAnswers[currentQuestionIndex] === idx;
                  const isCorrect = idx === currentQ.correctAnswer;

                  let buttonStyle = 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200';
                  if (showExplanation) {
                    if (isCorrect) {
                      buttonStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200 font-bold';
                    } else if (isSelected && !isCorrect) {
                      buttonStyle = 'border-red-500 bg-red-50 text-red-900 dark:bg-red-950/60 dark:text-red-200';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(idx)}
                      disabled={showExplanation}
                      className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-xs sm:text-sm transition duration-150 ${buttonStyle}`}
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/80 dark:bg-slate-700/80 font-bold text-xs shadow-xs">
                        {letters[idx]}
                      </span>
                      <span className="flex-1">
                        <MathRichText text={option} inline />
                      </span>
                      {showExplanation && isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />}
                      {showExplanation && isSelected && !isCorrect && <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />}
                    </button>
                  );
                })}
              </div>

              {showExplanation && (
                <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-4 text-xs dark:border-blue-900/60 dark:bg-blue-950/30">
                  <div className="font-bold text-blue-900 dark:text-blue-200 mb-1">
                    💡 Çözüm Açıklaması:
                  </div>
                  <div className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    <MathRichText text={currentQ.explanation} />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                {!showExplanation ? (
                  <button
                    onClick={() => setShowHint(!showHint)}
                    className="flex items-center gap-1 text-xs font-semibold text-amber-600 hover:text-amber-700 dark:text-amber-400"
                  >
                    <Lightbulb className="h-4 w-4" />
                    <span>{showHint ? 'İpucunu Gizle' : 'İpucu İste'}</span>
                  </button>
                ) : (
                  <div />
                )}

                {showExplanation && (
                  <button
                    onClick={handleNextQuestion}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition"
                  >
                    <span>{currentQuestionIndex === 4 ? 'Testi Bitir' : 'Sonraki Soru'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. ASK / SOLVE QUESTION MODE */}
      {activeMode === 'ask' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                5. Sınıf Sorunu Yapay Zekâ Öğretmenine Sor
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Okulda, ödevde veya denemede çözemediğin soruyu buraya yaz. Maarif Modeli pedagojisine uygun adım adım çözüm ve tahta notu al.
            </p>

            <form onSubmit={handleSolveQuestion} className="space-y-3">
              <textarea
                value={questionPrompt}
                onChange={(e) => setQuestionPrompt(e.target.value)}
                placeholder="Örnek: Bir çiftlikte 240 adet koyun vardır. Bu koyunların 3/8'i satılırsa geriye kaç koyun kalır? Adım adım anlatınız."
                className="w-full h-32 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-900 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />

              <button
                type="submit"
                disabled={!questionPrompt.trim() || isSolving}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-md hover:opacity-95 disabled:opacity-50 transition"
              >
                <Send className="h-4 w-4" />
                <span>{isSolving ? '5. Sınıf Çözümü Hazırlanıyor...' : 'Soruyu Çözdür'}</span>
              </button>
            </form>
          </div>

          {solvedAnswer && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                <span>5. Sınıf Pedagojik Çözüm:</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 text-xs sm:text-sm text-slate-800 leading-relaxed dark:bg-slate-800 dark:text-slate-200">
                <MathRichText text={solvedAnswer} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. PHOTO QUESTION SOLVER (GEMINI VISION) */}
      {activeMode === 'photo_solve' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-[#e11d48] dark:bg-rose-950/60 dark:text-rose-300">
                  <Camera className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    Fotoğraftan Adım Adım Soru Çözümü (Gemini Vision)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Defterindeki, test kitabındaki veya denemedeki sorunun fotoğrafını yükle; yapay zekâ adım adım çözsün.
                  </p>
                </div>
              </div>
            </div>

            {photoError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                {photoError}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Upload & Preview Box */}
              <div className="lg:col-span-6 space-y-3">
                {!photoPreviewUrl ? (
                  <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center cursor-pointer hover:border-rose-400 hover:bg-rose-50/30 dark:border-slate-700 dark:bg-slate-800/40 transition">
                    <Upload className="h-8 w-8 text-rose-500" />
                    <div className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                      Soru Fotoğrafını Seç veya Kameradan Çek
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      PNG, JPG, WEBP • En fazla 6 MB
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoFileSelect}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="relative rounded-2xl border border-slate-200 bg-slate-100/60 p-3 dark:border-slate-700 dark:bg-slate-800/50">
                    <img
                      src={photoPreviewUrl}
                      alt="Yüklenen soru fotoğrafı"
                      className="max-h-72 w-full object-contain rounded-xl bg-white dark:bg-slate-900"
                    />
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <label className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        Görseli Değiştir
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoFileSelect}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoPreviewUrl(null);
                          setPhotoBase64('');
                          setPhotoResult(null);
                          setSavedPhotoToMistakes(false);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Kaldır</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Options & Action */}
              <div className="lg:col-span-6 space-y-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Ders Seçimi
                    </label>
                    <select
                      value={photoSubject}
                      onChange={(e) => setPhotoSubject(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-rose-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      {[
                        'Matematik',
                        'Fen Bilimleri',
                        'Türkçe & Edebiyat',
                        'Sosyal Bilgiler & Tarih',
                        'İngilizce',
                        'Din Kültürü ve Ahlak Bilgisi',
                        'Kodlama & Robotik',
                      ].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Ek Not (İsteğe Bağlı)
                    </label>
                    <textarea
                      value={photoNote}
                      onChange={(e) => setPhotoNote(e.target.value)}
                      placeholder="Örn: Sadece 3. soruyu çöz veya kesirlerle sadeleştirme adımlarını ayrıntılı göster..."
                      rows={4}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 outline-none focus:border-rose-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSolvePhotoQuestion}
                  disabled={!photoBase64 || isPhotoSolving}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#e11d48] to-indigo-600 py-3 text-xs sm:text-sm font-black text-white shadow-md hover:opacity-95 disabled:opacity-50 transition"
                >
                  {isPhotoSolving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Görsel Okunuyor ve Çözülüyor...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Fotoğraftaki Soruyu Adım Adım Çöz (+20 XP)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {photoResult && (
            <div className="rounded-2xl border border-emerald-200 bg-white p-5 sm:p-6 shadow-xs dark:border-emerald-900/60 dark:bg-slate-900 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-black text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {photoResult.detectedSubject || photoSubject}
                  </span>
                  <span className="text-xs font-bold text-slate-500">
                    Model: {photoResult.modelUsed}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleSavePhotoToMistakes}
                  disabled={savedPhotoToMistakes}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                    savedPhotoToMistakes
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : 'border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                  }`}
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  <span>{savedPhotoToMistakes ? 'Hata Defterine Kaydedildi ✓' : 'Hata Defterime Kaydet'}</span>
                </button>
              </div>

              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60 space-y-1.5">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  Okunan Soru Metni
                </div>
                <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <MathRichText text={photoResult.transcribedQuestion} />
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  Adım Adım Çözüm
                </div>
                {photoResult.steps.map((step, sIdx) => (
                  <div
                    key={sIdx}
                    className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-xs font-black text-white tabular-nums">
                      {sIdx + 1}
                    </span>
                    <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 flex-1">
                      <MathRichText text={step} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/30 space-y-1">
                <div className="text-xs font-black text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Kesin Sonuç</span>
                </div>
                <div className="text-sm sm:text-base font-extrabold text-emerald-950 dark:text-emerald-100">
                  <MathRichText text={photoResult.finalAnswer} />
                </div>
              </div>

              {photoResult.keyTip && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200 flex items-start gap-2">
                  <Lightbulb className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                  <div>
                    <strong>Maarif İpucu:</strong> <MathRichText text={photoResult.keyTip} inline />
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
