import React, { useState } from 'react';

interface BrandLogoProps {
  variant?: 'header' | 'compact' | 'dark-panel' | 'card';
  showTagline?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'header',
  showTagline = false,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (variant === 'card') {
    return (
      <div className={`inline-flex items-center gap-3 ${className}`}>
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-1 shadow-xs dark:border-slate-700">
          {!imgFailed ? (
            <img
              src="/logo.jpg"
              alt="EduWiki Akademi Logo"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain rounded-xl"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-xl bg-[#e11d48] text-white font-black text-xl">
              e
            </div>
          )}
        </div>
        <div>
          <div className="text-sm font-black tracking-tight text-slate-900 dark:text-white leading-tight">
            EduWiki Akademi
          </div>
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {showTagline ? 'Türkiye Yüzyılı Maarif Modeli' : 'Pedagoji + Yapay Zeka'}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'dark-panel') {
    return (
      <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-white/30 bg-white p-0.5 shadow-md">
          {!imgFailed ? (
            <img
              src="/logo.jpg"
              alt="EduWiki Akademi Logo"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain rounded-lg"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-lg bg-[#e11d48] text-white font-black text-lg">
              e
            </div>
          )}
        </div>
        <div className="leading-none">
          <div className="text-xl font-black tracking-tight text-white">eduwiki</div>
          <div className="text-[10px] font-semibold text-white/80 mt-0.5">Akademi</div>
        </div>
      </div>
    );
  }

  const sizeClass = variant === 'compact' ? 'h-8 w-8' : 'h-9 w-9 sm:h-10 sm:w-10';

  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      <div
        className={`${sizeClass} shrink-0 overflow-hidden rounded-xl border border-slate-200/90 bg-white p-0.5 shadow-2xs dark:border-slate-700`}
      >
        {!imgFailed ? (
          <img
            src="/logo.jpg"
            alt="EduWiki Akademi Logo"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-contain rounded-lg"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-lg bg-[#e11d48] text-white font-black text-base">
            e
          </div>
        )}
      </div>
      <div className="leading-none">
        <div className="flex items-baseline gap-1.5">
          <span className="text-xl sm:text-2xl font-black tracking-tight text-[#e11d48]">
            eduwiki
          </span>
          <span className="hidden sm:inline text-xs font-bold text-slate-500 dark:text-slate-400">
            Akademi
          </span>
        </div>
        {showTagline && (
          <div className="text-[10px] font-medium text-slate-400 dark:text-slate-500 mt-0.5">
            Akıllı Öğrenme Platformu
          </div>
        )}
      </div>
    </div>
  );
};
