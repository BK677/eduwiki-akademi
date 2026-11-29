import React from 'react';
import katex from 'katex';

interface MathRichTextProps {
  text: string;
  className?: string;
  inline?: boolean;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderInlineSegments(line: string): string {
  // Split by $$...$$ or $...$ math expressions
  const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
  const parts = line.split(regex);

  return parts
    .map((part) => {
      if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) {
        const expr = part.slice(2, -2).trim();
        try {
          return `<div class="my-2 overflow-x-auto py-1">${katex.renderToString(expr, {
            displayMode: true,
            throwOnError: false,
          })}</div>`;
        } catch {
          return `<code>${escapeHtml(expr)}</code>`;
        }
      }
      if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
        const expr = part.slice(1, -1).trim();
        try {
          return katex.renderToString(expr, {
            displayMode: false,
            throwOnError: false,
          });
        } catch {
          return `<code>${escapeHtml(expr)}</code>`;
        }
      }

      // Safe inline markdown (**bold**, `code`)
      let escaped = escapeHtml(part);
      escaped = escaped.replace(
        /\*\*([^*]+)\*\*/g,
        '<strong class="font-bold">$1</strong>'
      );
      escaped = escaped.replace(
        /`([^`]+)`/g,
        '<code class="rounded bg-black/10 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[11px]">$1</code>'
      );
      return escaped;
    })
    .join('');
}

export const MathRichText: React.FC<MathRichTextProps> = ({
  text,
  className = '',
  inline = false,
}) => {
  if (!text) return null;

  if (inline) {
    return (
      <span
        className={className}
        dangerouslySetInnerHTML={{ __html: renderInlineSegments(text) }}
      />
    );
  }

  // Handle multi-line block $$...$$ before line-splitting
  const blocks = text.split(/(\$\$[\s\S]+?\$\$)/g);

  return (
    <div className={`space-y-1.5 leading-relaxed ${className}`}>
      {blocks.map((block, bIdx) => {
        if (block.startsWith('$$') && block.endsWith('$$') && block.length > 4) {
          const expr = block.slice(2, -2).trim();
          let html = '';
          try {
            html = katex.renderToString(expr, { displayMode: true, throwOnError: false });
          } catch {
            html = `<code>${escapeHtml(expr)}</code>`;
          }
          return (
            <div
              key={bIdx}
              className="my-2 overflow-x-auto rounded-xl bg-slate-50/80 dark:bg-slate-800/50 px-3 py-2 text-center"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }

        const lines = block.split('\n');
        return (
          <React.Fragment key={bIdx}>
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) {
                return <div key={lIdx} className="h-1" />;
              }
              if (trimmed.startsWith('### ')) {
                return (
                  <h4
                    key={lIdx}
                    className="text-xs sm:text-sm font-black text-slate-900 dark:text-white pt-1"
                    dangerouslySetInnerHTML={{ __html: renderInlineSegments(trimmed.slice(4)) }}
                  />
                );
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <h3
                    key={lIdx}
                    className="text-sm sm:text-base font-black text-slate-900 dark:text-white pt-1.5"
                    dangerouslySetInnerHTML={{ __html: renderInlineSegments(trimmed.slice(3)) }}
                  />
                );
              }
              if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-1">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0" />
                    <div
                      className="flex-1"
                      dangerouslySetInnerHTML={{ __html: renderInlineSegments(trimmed.slice(2)) }}
                    />
                  </div>
                );
              }
              return (
                <p
                  key={lIdx}
                  dangerouslySetInnerHTML={{ __html: renderInlineSegments(line) }}
                />
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
};
