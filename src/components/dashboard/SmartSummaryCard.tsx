import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  RefreshCw,
  BookOpen,
  CheckCircle,
  Lightbulb,
  Maximize2,
  Volume2,
  VolumeX,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  BrainCircuit,
  GraduationCap
} from 'lucide-react';
import { generateSummaryWithFlashcards } from '../../services/geminiService';
import { Subject } from '../../types';

interface SummaryData {
  title: string;
  summary: string;
  keyPoints: string[];
  flashcards: { front: string; back: string }[];
  memoryTip: string;
}

export const SmartSummaryCard: React.FC = () => {
  const {
    gradeLevel,
    selectedModel,
    focusMode,
    enterFocusMode,
    showToast,
    addXP,
  } = useApp();

  // Current subject and topic default based on grade
  const defaultSubjectByGrade: Record<string, Subject> = {
    ilkokul: 'Matematik',
    ortaokul: 'Matematik',
    lise: 'Matematik',
  };

  const defaultTopicByGrade: Record<string, string> = {
    ilkokul: 'Doğal Sayılarla Dört İşlem & Basamak Değeri',
    ortaokul: 'Cebirsel İfadeler ve Denklem Çözme (LGS)',
    lise: 'Türev Alma Kuralları ve Teğet Eğimi (YKS-AYT)',
  };

  const [currentSubject, setCurrentSubject] = useState<Subject>(
    defaultSubjectByGrade[gradeLevel] || 'Matematik'
  );
  const [currentTopic, setCurrentTopic] = useState<string>(
    defaultTopicByGrade[gradeLevel] || 'Cebirsel İfadeler ve Denklem Çözme'
  );
  const [customTopicInput, setCustomTopicInput] = useState<string>('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  const [loading, setLoading] = useState(false);
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [activeTab, setActiveTab] = useState<'summary' | 'points' | 'flashcards'>('summary');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  const SUBJECTS: Subject[] = [
    'Matematik',
    'Fen Bilimleri',
    'Türkçe & Edebiyat',
    'Sosyal Bilgiler & Tarih',
    'Din Kültürü ve Ahlak Bilgisi',
    'İngilizce',
    'Kodlama & Robotik',
  ];

  const POPULAR_TOPICS: Record<Subject, string[]> = {
    Matematik: [
      'Cebirsel İfadeler ve Denklem Çözme',
      'Üslü ve Köklü İfadeler',
      'Doğal Sayılar ve Milyonlar',
      'Kesirlerle İşlemler & Ondalık Gösterim',
      'Olasılık ve Veri Analizi',
    ],
    'Fen Bilimleri': [
      'Güneş, Dünya ve Ay Evreleri',
      'Katı ve Sıvı Basıncı',
      'Mitoz ve Mayoz Bölünme',
      'Kuvvet ve Hareket Yasaları',
      'Madde ve Değişim - Isı & Sıcaklık',
    ],
    'Türkçe & Edebiyat': [
      'Paragrafta Ana Düşünce & Anlam',
      'Fiilimsiler (Eylemsiler)',
      'Yazım Kuralları ve Noktalama',
      'Cümlede Anlam ve Örtülü Anlam',
    ],
    'Sosyal Bilgiler & Tarih': [
      'Birlikte Yaşamak ve Çocuk Hakları',
      'Milli Mücadele ve Kurtuluş Savaşı',
      'İlk Türk Devletleri ve Kültür',
      'Harita Bilgisi ve Coğrafi Konum',
    ],
    İngilizce: [
      'Unit 1: Hello & School Subjects',
      'Simple Present Tense & Daily Routines',
      'Comparatives and Superlatives',
      'Conditional Clauses (If Clauses)',
    ],
    'Kodlama & Robotik': [
      'Algoritma Mantığı ve Akış Şemaları',
      'Python Döngüler (for & while)',
      'Değişkenler ve Koşullu İfadeler (if/else)',
      'Fonksiyonlar ve Modüler Kodlama',
    ],
    'Din Kültürü ve Ahlak Bilgisi': [
      'Allah İnancı ve Evrendeki Düzen',
      'İhlas Suresi ve Tevhid İnancı',
      'Ramazan, Oruç ve Yardımlaşma',
      'Adap, Nezaket ve İletişim Kuralları',
    ],
    Fizik: ['Kuvvet ve Hareket', 'Elektrik Akımı', 'Optik ve Dalgalar'],
    Kimya: ['Periyodik Cetvel', 'Kimyasal Tepkimeler', 'Asitler ve Bazlar'],
    Biyoloji: ['Hücre ve Organeller', 'Kalıtım ve Genetik', 'Canlılar Dünyası'],
  };

  // Sync default topic when grade changes
  useEffect(() => {
    setCurrentSubject(defaultSubjectByGrade[gradeLevel] || 'Matematik');
    setCurrentTopic(defaultTopicByGrade[gradeLevel] || 'Cebirsel İfadeler');
  }, [gradeLevel]);

  // Generate or regenerate summary
  const fetchSummary = async (subj = currentSubject, top = currentTopic) => {
    setLoading(true);
    setCardFlipped(false);
    setActiveCardIndex(0);

    try {
      const data = await generateSummaryWithFlashcards(subj, top, gradeLevel, selectedModel);
      if (data && data.summary) {
        setSummaryData(data);
        addXP(15, 'Akıllı özet inceleme');
      } else {
        throw new Error('Veri eksik');
      }
    } catch {
      // Fallback quality summary
      setSummaryData({
        title: `${subj} - ${top}`,
        summary: `${top} konusu, MEB müfredatında kavramsal mantığı anlamak ve problem çözme becerisi geliştirmek için temel yapı taşıdır. Konunun özünü kavramak için tanım, kurallar ve adım adım sağlama yöntemlerine dikkat edilmelidir.`,
        keyPoints: [
          'Temel kavramları ezberlemek yerine neden-sonuç bağı kurarak öğren.',
          'Yeni nesil problem sorularında verilen bilgileri ve istenen sonucu altını çizerek belirle.',
          'Hata yaptığın örneklerin çözüm yollarını mutlaka kendi cümlelerinle tekrar yaz.',
          'Günde 15 dakikalık aralıklı tekrar (spaced repetition) ile bilgileri uzun süreli hafızaya aktar.',
        ],
        flashcards: [
          {
            front: `${top} için en kritik kural nedir?`,
            back: 'İşlem önceliğine ve sembolik gösterim kurallarına harfiyen uymaktır.',
          },
          {
            front: 'Problem çözümünde takılınca ne yapmalı?',
            back: 'Problemi küçük adımlara bölmeli, şema çizerek görselleştirmelidir.',
          },
          {
            front: 'Bu konudan MEB sınavında nasıl soru gelir?',
            back: 'Günlük hayat senaryosuna dayalı yeni nesil modelleme sorusu olarak gelir.',
          },
        ],
        memoryTip: 'Kavram haritası çizip duvara asmak görsel hafızanı 3 kat güçlendirir!',
      });
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchSummary(currentSubject, currentTopic);
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [currentSubject, currentTopic]);

  // Speech handler
  const toggleSpeech = () => {
    if (!('speechSynthesis' in window)) {
      showToast('Tarayıcınız sesli okumayı desteklemiyor.', 'info');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      showToast('Sesli okuma duraklatıldı.', 'info');
    } else {
      window.speechSynthesis.cancel();
      const textToRead = `${summaryData?.title || currentTopic}. ${summaryData?.summary || ''}. Önemli ipucu: ${summaryData?.memoryTip || ''}`;
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.lang = 'tr-TR';
      utterance.rate = 1.0;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
      showToast('Gemini Akıllı Özeti seslendiriliyor 🎙️', 'info');
    }
  };

  const handleCopy = () => {
    if (!summaryData) return;
    const copyText = `📚 ${summaryData.title}\n\n📝 Özet:\n${summaryData.summary}\n\n📌 Önemli Kazanımlar:\n${summaryData.keyPoints.map((k) => `• ${k}`).join('\n')}\n\n💡 Hafıza İpucu:\n${summaryData.memoryTip}`;
    navigator.clipboard.writeText(copyText);
    setCopied(true);
    showToast('Özet panoya kopyalandı! 📋', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative rounded-3xl border border-indigo-200/90 bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/60 p-5 sm:p-6 shadow-sm dark:border-indigo-900/50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/20 transition-all">
      {/* HEADER BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-indigo-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                Akıllı Özet Kartı
              </h2>
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-black uppercase text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300">
                GEMINI AI
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              O anki ders konusuna göre otomatik üretilen MEB uyumlu özet, kazanımlar ve hafıza çivileri
            </p>
          </div>
        </div>

        {/* Quick Actions (Focus Mode, TTS, Copy, Refresh, Collapse) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Odak Moduna Geç Butonu */}
          <button
            onClick={() => {
              enterFocusMode();
              showToast('Odak Moduna geçildi! Dikkat dağıtıcı öğeler gizlendi.', 'reward');
            }}
            className="flex items-center gap-1.5 rounded-xl border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:bg-slate-800 dark:text-indigo-300 dark:hover:bg-slate-700 shadow-2xs transition"
            title="Dikkati toparlamak için tam ekran Odak Moduna geç"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Odak Modu</span>
          </button>

          {/* Sesli Dinle */}
          <button
            onClick={toggleSpeech}
            className={`flex h-8 w-8 items-center justify-center rounded-xl border transition ${
              isSpeaking
                ? 'border-indigo-500 bg-indigo-500 text-white shadow-xs'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
            title={isSpeaking ? 'Sesli Okumayı Durdur' : 'Özeti Sesli Dinle'}
          >
            {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          {/* Kopyala */}
          <button
            onClick={handleCopy}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition"
            title="Özeti Kopyala"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
          </button>

          {/* Yenile */}
          <button
            onClick={() => fetchSummary()}
            disabled={loading}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition disabled:opacity-50"
            title="Özeti Yeniden Üret"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-indigo-600' : ''}`} />
          </button>

          {/* Daralt / Genişlet */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition"
            title={collapsed ? 'Genişlet' : 'Daralt'}
          >
            {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="mt-4 space-y-4">
          {/* SUBJECT & TOPIC SELECTION PILLS */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            {/* Subject Selector */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {SUBJECTS.map((s) => {
                const isSelected = currentSubject === s;
                return (
                  <button
                    key={s}
                    onClick={() => {
                      setCurrentSubject(s);
                      const defaultForSubject = POPULAR_TOPICS[s]?.[0] || 'Genel Kavramlar';
                      setCurrentTopic(defaultForSubject);
                    }}
                    className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold transition ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-indigo-50 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>

            {/* Custom Topic Toggle */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => setShowCustomInput(!showCustomInput)}
                className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                {showCustomInput ? 'Hazır Konulara Dön' : '✏️ Farklı Konu Yaz'}
              </button>
            </div>
          </div>

          {/* Topic Selector or Input */}
          {showCustomInput ? (
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Örn: Rasyonel Sayılarda Adım Adım İşlemler..."
                value={customTopicInput}
                onChange={(e) => setCustomTopicInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && customTopicInput.trim()) {
                    setCurrentTopic(customTopicInput.trim());
                    setShowCustomInput(false);
                    setCustomTopicInput('');
                  }
                }}
                className="flex-1 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <button
                onClick={() => {
                  if (customTopicInput.trim()) {
                    setCurrentTopic(customTopicInput.trim());
                    setShowCustomInput(false);
                    setCustomTopicInput('');
                  }
                }}
                className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 transition"
              >
                Özetle
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              <span className="text-[11px] font-bold text-slate-400 shrink-0">Konu:</span>
              {(POPULAR_TOPICS[currentSubject] || []).map((top) => {
                const isSelected = currentTopic === top;
                return (
                  <button
                    key={top}
                    onClick={() => setCurrentTopic(top)}
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      isSelected
                        ? 'bg-purple-100 text-purple-900 border border-purple-300 dark:bg-purple-950/60 dark:text-purple-200 dark:border-purple-800'
                        : 'bg-white/70 text-slate-600 border border-slate-200/70 hover:bg-slate-100 dark:bg-slate-800/60 dark:text-slate-400 dark:border-slate-700'
                    }`}
                  >
                    {top}
                  </button>
                );
              })}
            </div>
          )}

          {/* TABS: ÖZET / KAZANIMLAR / KARTLAR */}
          <div className="flex items-center gap-2 border-b border-indigo-100 dark:border-slate-800 pb-2">
            <button
              onClick={() => setActiveTab('summary')}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold transition ${
                activeTab === 'summary'
                  ? 'bg-white text-indigo-700 shadow-2xs dark:bg-slate-800 dark:text-indigo-300'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Ders Özeti</span>
            </button>
            <button
              onClick={() => setActiveTab('points')}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold transition ${
                activeTab === 'points'
                  ? 'bg-white text-indigo-700 shadow-2xs dark:bg-slate-800 dark:text-indigo-300'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              <CheckCircle className="h-3.5 w-3.5" />
              <span>Önemli Noktalar ({summaryData?.keyPoints?.length || 4})</span>
            </button>
            <button
              onClick={() => setActiveTab('flashcards')}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold transition ${
                activeTab === 'flashcards'
                  ? 'bg-white text-indigo-700 shadow-2xs dark:bg-slate-800 dark:text-indigo-300'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              <BrainCircuit className="h-3.5 w-3.5" />
              <span>Hızlı Hafıza Kartları ({summaryData?.flashcards?.length || 3})</span>
            </button>
          </div>

          {/* CONTENT SECTION */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-8 space-y-3">
              <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" />
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Gemini yapay zeka <strong>{currentTopic}</strong> konusunu analiz edip özetliyor...
              </p>
            </div>
          ) : summaryData ? (
            <div className="space-y-3">
              {/* TAB 1: SUMMARY */}
              {activeTab === 'summary' && (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-white/90 p-4 border border-indigo-100 dark:bg-slate-800/90 dark:border-slate-700 shadow-2xs">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5 flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 text-indigo-600" />
                      <span>{summaryData.title || currentTopic}</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {summaryData.summary}
                    </p>
                  </div>

                  {/* Golden Memory Tip */}
                  {summaryData.memoryTip && (
                    <div className="flex items-start gap-2.5 rounded-2xl bg-amber-50 border border-amber-200 p-3.5 dark:bg-amber-950/30 dark:border-amber-900/60 text-amber-900 dark:text-amber-200">
                      <Lightbulb className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <span className="font-extrabold uppercase tracking-wider text-[10px] text-amber-700 dark:text-amber-400 block mb-0.5">
                          Altın Hafıza Çivisi & Püf Noktası
                        </span>
                        <span>{summaryData.memoryTip}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: KEY POINTS */}
              {activeTab === 'points' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {summaryData.keyPoints?.map((point, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 rounded-2xl bg-white p-3 border border-indigo-100 dark:bg-slate-800 dark:border-slate-700 shadow-2xs"
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 text-[11px] font-black shrink-0 mt-0.5 dark:bg-indigo-950 dark:text-indigo-300">
                        {idx + 1}
                      </span>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {point}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 3: FLASHCARDS */}
              {activeTab === 'flashcards' && summaryData.flashcards && summaryData.flashcards.length > 0 && (
                <div className="space-y-3">
                  <div
                    onClick={() => setCardFlipped(!cardFlipped)}
                    className="relative cursor-pointer min-h-[140px] rounded-2xl border-2 border-dashed border-indigo-300 bg-white p-5 text-center flex flex-col items-center justify-center transition-all hover:border-indigo-500 hover:shadow-md dark:border-indigo-800 dark:bg-slate-800"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 mb-1">
                      {cardFlipped ? 'Cevap / Çözüm Mantığı' : 'Soru / Terim (Çevirmek İçin Tıkla)'}
                    </span>
                    <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white max-w-lg">
                      {cardFlipped
                        ? summaryData.flashcards[activeCardIndex]?.back
                        : summaryData.flashcards[activeCardIndex]?.front}
                    </h4>
                    <span className="mt-3 text-[10px] text-slate-400">
                      💡 Kartı çevirmek için tıkla ({activeCardIndex + 1} / {summaryData.flashcards.length})
                    </span>
                  </div>

                  {/* Card navigation buttons */}
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => {
                        setCardFlipped(false);
                        setActiveCardIndex((prev) => (prev > 0 ? prev - 1 : summaryData.flashcards.length - 1));
                      }}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      ← Önceki Kart
                    </button>
                    <button
                      onClick={() => {
                        setCardFlipped(false);
                        setActiveCardIndex((prev) => (prev + 1) % summaryData.flashcards.length);
                      }}
                      className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 shadow-2xs"
                    >
                      Sonraki Kart →
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};
