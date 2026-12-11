import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { WORKING_GEMINI_MODELS } from '../../config/geminiModels';
import { X, RotateCcw, Moon, Sun, Leaf } from 'lucide-react';

export const SettingsModal: React.FC = () => {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    selectedModel,
    setSelectedModel,
    settings,
    updateSettings,
    darkMode,
    toggleDarkMode,
    simplicityMode,
    toggleSimplicityMode,
  } = useApp();

  const [localRate, setLocalRate] = useState(settings.speechRate || 1.0);
  const [localPitch, setLocalPitch] = useState(settings.speechPitch || 1.0);

  useEffect(() => {
    if (isSettingsOpen) {
      setLocalRate(settings.speechRate || 1.0);
      setLocalPitch(settings.speechPitch || 1.0);
    }
  }, [isSettingsOpen, settings.speechRate, settings.speechPitch]);

  if (!isSettingsOpen) return null;

  const handleSave = () => {
    updateSettings({
      speechRate: localRate,
      speechPitch: localPitch,
    });
    setIsSettingsOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]"
      onClick={() => setIsSettingsOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Platform ayarları"
    >
      <div
        className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-slate-800 shrink-0">
          <div>
            <h2 className="font-display text-lg font-semibold tracking-tight">
              Ayarlar
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Çalışma görünümü, sesli okuma hızı ve öğretmen motoru tercihleri
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Model Selection */}
          <section>
            <div className="mb-2.5 flex items-baseline justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Yanıt Motoru (Gemini)
              </h3>
              <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                {WORKING_GEMINI_MODELS.length} model
              </span>
            </div>

            <div className="divide-y divide-slate-200/80 overflow-hidden rounded-xl border border-slate-200/90 dark:divide-slate-800 dark:border-slate-800">
              {WORKING_GEMINI_MODELS.map((model) => {
                const isSelected = selectedModel === model.id;
                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => setSelectedModel(model.id)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
                      isSelected
                        ? 'bg-slate-50 dark:bg-slate-800/70'
                        : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? 'border-rose-700 bg-rose-700 dark:border-rose-500 dark:bg-rose-500'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-medium text-slate-900 dark:text-white">
                          {model.name}
                        </span>
                        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 shrink-0">
                          {model.tier}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        {model.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Display Preferences */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col justify-between rounded-xl border border-slate-200/90 p-4 dark:border-slate-800">
              <div>
                <div className="flex items-center justify-between text-sm font-medium">
                  <span className="inline-flex items-center gap-2">
                    <Leaf className="h-4 w-4 text-slate-400" />
                    Odak görünümü
                  </span>
                  <span className="text-xs text-slate-400">
                    {simplicityMode ? 'Açık' : 'Kapalı'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Ana ekrandaki ek panelleri gizleyerek yalnızca temel ilerlemeye odaklanır.
                </p>
              </div>
              <button
                type="button"
                onClick={toggleSimplicityMode}
                className="mt-3 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                {simplicityMode ? 'Standart görünüme dön' : 'Odak görünümünü aç'}
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-slate-200/90 p-4 dark:border-slate-800">
              <div>
                <div className="flex items-center justify-between text-sm font-medium">
                  <span className="inline-flex items-center gap-2">
                    {darkMode ? (
                      <Moon className="h-4 w-4 text-slate-400" />
                    ) : (
                      <Sun className="h-4 w-4 text-slate-400" />
                    )}
                    Tema
                  </span>
                  <span className="text-xs text-slate-400">
                    {darkMode ? 'Koyu' : 'Açık'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Çalışma ortamınızı göz konforunuza göre açık veya koyu tonda kullanın.
                </p>
              </div>
              <button
                type="button"
                onClick={toggleDarkMode}
                className="mt-3 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                {darkMode ? 'Açık temaya geç' : 'Koyu temaya geç'}
              </button>
            </div>
          </section>

          {/* Voice Settings */}
          <section className="rounded-xl border border-slate-200/90 p-4 dark:border-slate-800">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Sesli okuma
              </h3>
              <button
                type="button"
                onClick={() => {
                  setLocalRate(1.0);
                  setLocalPitch(1.0);
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
              >
                <RotateCcw className="h-3 w-3" />
                Sıfırla
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-700 dark:text-slate-300">Konuşma hızı</span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {localRate.toFixed(1)}x
                  </span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="1.5"
                  step="0.1"
                  value={localRate}
                  onChange={(e) => setLocalRate(parseFloat(e.target.value))}
                  className="w-full accent-rose-700"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-700 dark:text-slate-300">Ses tonu</span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {localPitch.toFixed(1)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="1.3"
                  step="0.1"
                  value={localPitch}
                  onChange={(e) => setLocalPitch(parseFloat(e.target.value))}
                  className="w-full accent-rose-700"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-200/80 bg-slate-50/70 px-6 py-3.5 dark:border-slate-800 dark:bg-slate-900 shrink-0">
          <button
            type="button"
            onClick={() => setIsSettingsOpen(false)}
            className="rounded-lg px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
          >
            Vazgeç
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 transition-colors"
          >
            Değişiklikleri kaydet
          </button>
        </div>
      </div>
    </div>
  );
};
