import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CODING_STARTERS } from '../../data/mockData';
import { explainCodeWithGemini, runPythonOnServer } from '../../services/geminiService';
import {
  Play,
  Terminal,
  Sparkles,
  Bug,
  Lightbulb,
  Copy,
  Check,
  Code2,
  Cpu,
  Globe,
  RotateCcw,
} from 'lucide-react';

export const CodingLab: React.FC = () => {
  const { gradeLevel, selectedModel, addXP, unlockBadge, globalSearchIntent } = useApp();

  const [language, setLanguage] = useState<'python' | 'javascript' | 'html'>('python');
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [code, setCode] = useState(CODING_STARTERS.python[0].code);

  const [consoleOutput, setConsoleOutput] = useState<string>(
    'Hazır. Sunucuda gerçek Python 3.11 veya tarayıcıda JS/HTML çalıştırmak için "Çalıştır" butonuna basın.'
  );
  const [runMeta, setRunMeta] = useState<string | null>(null);
  const [hasError, setHasError] = useState<boolean>(false);
  const [isRunning, setIsRunning] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!globalSearchIntent?.codingLang) return;
    const lang = globalSearchIntent.codingLang;
    const list = CODING_STARTERS[lang];
    if (!list || list.length === 0) return;
    const idx = Math.min(Math.max(globalSearchIntent.codingPresetIdx ?? 0, 0), list.length - 1);
    setLanguage(lang);
    setSelectedPresetIndex(idx);
    setCode(list[idx].code);
    setConsoleOutput(`Şablon yüklendi: ${list[idx].title}`);
    setRunMeta(null);
    setHasError(false);
    setAiAnalysis('');
  }, [globalSearchIntent]);

  const handleSelectLanguage = (lang: 'python' | 'javascript' | 'html') => {
    setLanguage(lang);
    setSelectedPresetIndex(0);
    setCode(CODING_STARTERS[lang][0].code);
    setConsoleOutput(
      lang === 'python'
        ? 'Python 3.11 hazır. Kodu düzenleyip gerçek Python motorunda çalıştırabilirsiniz.'
        : lang === 'html'
        ? 'Canlı HTML / CSS / SVG / JS önizleyici hazır. Yazdığınız anda sağda görüntülenir.'
        : 'JavaScript konsolu hazır. Kodu çalıştırabilirsiniz.'
    );
    setRunMeta(null);
    setHasError(false);
    setAiAnalysis('');
  };

  const handleSelectPreset = (idx: number) => {
    setSelectedPresetIndex(idx);
    setCode(CODING_STARTERS[language][idx].code);
    setConsoleOutput(`Şablon yüklendi: ${CODING_STARTERS[language][idx].title}`);
    setRunMeta(null);
    setHasError(false);
    setAiAnalysis('');
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setHasError(false);
    setRunMeta(null);

    try {
      if (language === 'python') {
        const result = await runPythonOnServer(code);
        const parts: string[] = [];
        if (result.stdout) parts.push(result.stdout.trimEnd());
        if (result.stderr) parts.push(`[Hata / Uyarı]\n${result.stderr.trimEnd()}`);
        if (parts.length === 0) {
          parts.push('Kod hatasız çalıştı ancak ekrana (stdout) bir çıktı yazdırmadı.');
        }
        setConsoleOutput(parts.join('\n\n'));
        setHasError(result.exitCode !== 0);
        setRunMeta(`${result.runtime} • ${result.durationMs} ms • Çıkış: ${result.exitCode}`);
        if (result.exitCode === 0) {
          addXP(20, 'Gerçek Python 3.11 kodu çalıştırma');
          unlockBadge('code_explorer');
        }
      } else if (language === 'javascript') {
        const t0 = performance.now();
        const logs: string[] = [];
        const customConsole = {
          log: (...args: any[]) =>
            logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ')),
          error: (...args: any[]) => logs.push('[HATA] ' + args.join(' ')),
          warn: (...args: any[]) => logs.push('[UYARI] ' + args.join(' ')),
        };
        const runFunction = new Function('console', code);
        runFunction(customConsole);
        const duration = Math.max(1, Math.round(performance.now() - t0));
        setConsoleOutput(
          logs.length > 0 ? logs.join('\n') : 'Kod hatasız çalıştı ancak konsola bir şey yazdırmadı.'
        );
        setRunMeta(`Tarayıcı JS Motoru • ${duration} ms`);
        addXP(20, 'JavaScript kodu çalıştırma');
        unlockBadge('code_explorer');
      } else {
        setConsoleOutput(
          'HTML / CSS / SVG ve gömülü <script> kodu izole sandbox penceresinde başarıyla çalıştırıldı.'
        );
        setRunMeta('Canlı Web Sandbox (iframe)');
        addXP(20, 'Canlı HTML/CSS/SVG tasarımı');
        unlockBadge('code_explorer');
      }
    } catch (err: any) {
      setHasError(true);
      setConsoleOutput(`Hata Oluştu:\n${err.message || 'Çalıştırma hatası'}`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleGeminiAction = async (action: 'explain' | 'debug' | 'run_explain') => {
    if (!code.trim() || isAnalyzing) return;
    setIsAnalyzing(true);
    setAiAnalysis('');

    try {
      const result = await explainCodeWithGemini(code, language, gradeLevel, action, selectedModel);
      setAiAnalysis(result);
      addXP(15, 'Yapay zekadan kod rehberliği alma');
    } catch (err: any) {
      setAiAnalysis(`Analiz yapılamadı: ${err.message || 'Lütfen tekrar deneyin.'}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetPreset = () => {
    setCode(CODING_STARTERS[language][selectedPresetIndex].code);
    setRunMeta(null);
    setHasError(false);
    setConsoleOutput('Kod seçili şablona sıfırlandı.');
  };

  return (
    <div className="space-y-4">
      {/* Top Header & Language Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Terminal className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Kodlama & Canlı Web Laboratuvarı
            </h2>
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Cpu className="h-3 w-3" />
              Gerçek Python 3.11 + Web Sandbox
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Sunucuda gerçek Python kodu çalıştır, canlı HTML/CSS/SVG tasarla ve kod hatalarını anında gör.
          </p>
        </div>

        {/* Language Pills */}
        <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {(['python', 'javascript', 'html'] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => handleSelectLanguage(lang)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition capitalize ${
                language === lang
                  ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-700 dark:text-indigo-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {lang === 'html' ? 'HTML / CSS / SVG' : lang === 'python' ? 'Python 3.11' : 'JavaScript'}
            </button>
          ))}
        </div>
      </div>

      {/* Preset Lesson Selector */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          Hazır Dersler:
        </span>
        {CODING_STARTERS[language].map((starter, idx) => (
          <button
            key={idx}
            onClick={() => handleSelectPreset(idx)}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium border transition ${
              selectedPresetIndex === idx
                ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-300 font-semibold'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {starter.title}
          </button>
        ))}
      </div>

      {/* Editor & Console Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Code Editor (7 cols) */}
        <div className="lg:col-span-7 flex flex-col rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
              <Code2 className="h-4 w-4 text-indigo-500" />
              <span>
                Kod Editörü ({language === 'html' ? 'HTML/CSS/SVG' : language === 'python' ? 'Python 3.11' : 'JS'})
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleResetPreset}
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition"
                title="Şablona Sıfırla"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Sıfırla</span>
              </button>

              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                <span>{copied ? 'Kopyalandı' : 'Kopyala'}</span>
              </button>

              <button
                onClick={handleRunCode}
                disabled={isRunning}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1 text-xs font-bold text-white shadow-md shadow-emerald-500/20 hover:bg-emerald-700 disabled:opacity-50 transition"
              >
                <Play className="h-3.5 w-3.5 fill-white" />
                <span>{isRunning ? 'Çalıştırılıyor...' : 'Çalıştır'}</span>
              </button>
            </div>
          </div>

          <div className="relative flex-1 p-2 bg-[#1e1e2e] text-slate-100 font-mono text-xs">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="w-full h-80 bg-transparent p-3 font-mono text-xs leading-relaxed text-emerald-300 outline-none resize-none selection:bg-indigo-500 selection:text-white"
            />
          </div>

          {/* Helper Buttons Toolbar */}
          <div className="border-t border-slate-100 bg-slate-50/80 p-2.5 dark:border-slate-800 dark:bg-slate-800/40 flex flex-wrap gap-2 items-center">
            <span className="text-[11px] font-bold text-slate-400">Kod Analiz Araçları:</span>
            <button
              onClick={() => handleGeminiAction('explain')}
              disabled={isAnalyzing}
              className="flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50/70 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-300 transition"
            >
              <Sparkles className="h-3 w-3" />
              <span>Satır Satır Açıkla</span>
            </button>

            <button
              onClick={() => handleGeminiAction('debug')}
              disabled={isAnalyzing}
              className="flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50/70 px-2.5 py-1 text-[11px] font-semibold text-amber-700 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300 transition"
            >
              <Bug className="h-3 w-3" />
              <span>Hata Bul & Düzelt</span>
            </button>

            <button
              onClick={() => handleGeminiAction('run_explain')}
              disabled={isAnalyzing}
              className="flex items-center gap-1 rounded-lg border border-purple-200 bg-purple-50/70 px-2.5 py-1 text-[11px] font-semibold text-purple-700 hover:bg-purple-100 dark:border-purple-800 dark:bg-purple-950/40 dark:text-purple-300 transition"
            >
              <Lightbulb className="h-3 w-3" />
              <span>Geliştirme İpuçları</span>
            </button>
          </div>
        </div>

        {/* Console Output, Live HTML Sandbox & AI Explanation (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {language === 'html' && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
                <span className="flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-emerald-600" />
                  Canlı HTML / CSS / SVG Önizleme
                </span>
                <span className="text-[10px] font-semibold text-slate-400">İzole Sandbox</span>
              </div>
              <iframe
                title="Canlı HTML/CSS/SVG Önizleme"
                srcDoc={code}
                sandbox="allow-scripts"
                className="w-full h-64 rounded-xl border border-slate-200 dark:border-slate-700 bg-white"
              />
            </div>
          )}

          {/* Console Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-3.5 py-2 dark:border-slate-800 dark:bg-slate-800/50 text-xs font-bold text-slate-700 dark:text-slate-300">
              <div className="flex items-center gap-1.5">
                <Terminal className="h-3.5 w-3.5 text-slate-500" />
                <span>Konsol Çıktısı (Output)</span>
              </div>
              <div className="flex items-center gap-2">
                {runMeta && (
                  <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                    {runMeta}
                  </span>
                )}
                <button
                  onClick={() => {
                    setConsoleOutput('Konsol temizlendi.');
                    setRunMeta(null);
                    setHasError(false);
                  }}
                  className="text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  Temizle
                </button>
              </div>
            </div>

            <div
              className={`p-3.5 bg-slate-950 font-mono text-xs whitespace-pre-wrap min-h-[140px] max-h-[200px] overflow-y-auto ${
                hasError ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {consoleOutput}
            </div>
          </div>

          {/* Code Advisor Box */}
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 shadow-xs dark:border-indigo-900/60 dark:bg-indigo-950/20">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h4 className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
                Akıllı Kod Danışmanı
              </h4>
            </div>

            {isAnalyzing ? (
              <div className="flex items-center gap-2 py-4 text-xs text-indigo-600 dark:text-indigo-400">
                <Sparkles className="h-4 w-4 animate-spin" />
                <span>Kodu {gradeLevel} seviyesine göre analiz ediliyor...</span>
              </div>
            ) : aiAnalysis ? (
              <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap max-h-56 overflow-y-auto pr-1">
                {aiAnalysis}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Yazdığın kodun nasıl çalıştığını merak ediyorsan editörün altındaki &quot;Satır Satır Açıkla&quot; veya &quot;Hata Bul&quot; butonuna basabilirsin!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
