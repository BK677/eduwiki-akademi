import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FileText,
  Download,
  Copy,
  Check,
  Sparkles,
  Save,
  Printer,
  Trash2,
  Share2,
  BookOpen,
  Edit3,
  ExternalLink,
  Clock,
  GraduationCap
} from 'lucide-react';

interface AutoLessonNotebookProps {
  subject: string;
  boardContent: string;
  currentTopic?: string;
  onApplyToBoard?: (text: string) => void;
}

export const AutoLessonNotebook: React.FC<AutoLessonNotebookProps> = ({
  subject,
  boardContent,
  currentTopic,
  onApplyToBoard
}) => {
  const { user, gradeLevel, showToast, addXP } = useApp();

  const [studentNotes, setStudentNotes] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(`eduwiki_lesson_notes_${subject}`);
      return saved || '';
    } catch {
      return '';
    }
  });

  const [copied, setCopied] = useState(false);
  const [savedStatus, setSavedStatus] = useState(false);

  // Auto sync board content into student notebook when board changes significantly
  useEffect(() => {
    if (boardContent && !boardContent.includes('yazılmayı bekliyor')) {
      const storageKey = `eduwiki_lesson_board_${subject}`;
      localStorage.setItem(storageKey, boardContent);
    }
  }, [boardContent, subject]);

  const handleSaveNotes = () => {
    try {
      localStorage.setItem(`eduwiki_lesson_notes_${subject}`, studentNotes);
      setSavedStatus(true);
      addXP(15, 'Ders notu kaydetme');
      showToast('Ders notlarınız yerel olarak kaydedildi! ✍️', 'success');
      setTimeout(() => setSavedStatus(false), 2000);
    } catch {}
  };

  const handleAppendBoardToNotes = () => {
    if (!boardContent || boardContent.includes('yazılmayı bekliyor')) {
      showToast('Tahtada henüz kaydedilecek not bulunmuyor.', 'info');
      return;
    }
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const formatted = `\n\n--- 📌 Tahta Notu (${timestamp}) ---\n${boardContent}`;
    const newNotes = studentNotes + formatted;
    setStudentNotes(newNotes);
    localStorage.setItem(`eduwiki_lesson_notes_${subject}`, newNotes);
    showToast('Tahtadaki formül ve notlar defterinize aktarıldı! 📋', 'success');
    addXP(10, 'Tahta notunu deftere ekleme');
  };

  // Export as Markdown (.md)
  const handleExportMarkdown = () => {
    const topicTitle = currentTopic || `${subject} Konu Notları`;
    const fullMarkdown = `# EduWiki Akademi - ${subject} Ders Not Defteri
Öğrenci: ${user?.name || 'Öğrenci'} (${user?.classGrade || gradeLevel.toUpperCase()})
Tarih: ${new Date().toLocaleDateString('tr-TR')}
Ders / Konu: ${topicTitle}

---

## 🖍️ Sanal Karatahta Çözümleri & Formülleri:
\`\`\`
${boardContent || 'Tahta notu bulunmuyor.'}
\`\`\`

---

## ✍️ Öğrenci Kişisel Çalışma Notları:
${studentNotes || 'Henüz ek not yazılmadı.'}

---
*Bu not dökümü EduWiki Akademi Sanal Derslik Platformu tarafından otomatik olarak oluşturulmuştur.*
`;

    const blob = new Blob([fullMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `EduWiki_${subject}_Ders_Notu_${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    addXP(20, 'Ders notunu Markdown olarak dışa aktarma');
    showToast('Ders notu Markdown (.md) dosyası olarak indirildi! 📄', 'reward');
  };

  // Export as Printable PDF / HTML Print (no window.open popup, HTML-escaped)
  const handleExportPDF = () => {
    const escapeHtml = (raw: string) =>
      raw
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const safeSubject = escapeHtml(subject);
    const safeTopic = escapeHtml(currentTopic || `${subject} Konu Notları`);
    const safeUserName = escapeHtml(user?.name || 'Öğrenci');
    const safeBoard = escapeHtml(boardContent || 'Ders anlatımı esnasında tahtaya not düşülmedi.');
    const safeNotes = escapeHtml(studentNotes || 'Bu seans için ek çalışma notu girilmedi.');
    const dateStr = escapeHtml(new Date().toLocaleDateString('tr-TR'));

    const htmlContent = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <title>EduWiki Ders Notu - ${safeSubject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 36px; color: #1e293b; max-width: 800px; margin: 0 auto; }
    .header { border-bottom: 2px solid #e11d48; padding-bottom: 12px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; }
    .logo { font-size: 22px; font-weight: 900; color: #e11d48; }
    .badge { background: #fee2e2; color: #991b1b; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; }
    .section { margin-bottom: 24px; }
    .title { font-size: 15px; font-weight: 800; color: #0f172a; margin-bottom: 8px; }
    .board-box { background: #1e3427; color: #d1fae5; padding: 16px; border-radius: 12px; font-family: monospace; font-size: 13px; white-space: pre-wrap; margin-bottom: 20px; }
    .notes-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 16px; border-radius: 12px; font-size: 14px; white-space: pre-wrap; line-height: 1.6; }
    .footer { margin-top: 40px; padding-top: 12px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; text-align: center; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="logo">eduwiki akademi</div>
      <div style="font-size: 13px; color: #64748b; margin-top: 4px;">Öğrenci: <strong>${safeUserName}</strong> · ${safeSubject} · ${safeTopic}</div>
    </div>
    <div class="badge">MEB MAARİF UYUMLU DERSLİK</div>
  </div>
  <div class="section">
    <div class="title">Sanal Karatahta Notu ve Formülleri</div>
    <div class="board-box">${safeBoard}</div>
  </div>
  <div class="section">
    <div class="title">Öğrenci Çalışma Notları</div>
    <div class="notes-box">${safeNotes}</div>
  </div>
  <div class="footer">
    Tarih: ${dateStr} · EduWiki Akademi Sanal Derslik Platformu Dökümü
  </div>
</body>
</html>`;

    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.setAttribute('aria-hidden', 'true');
      document.body.appendChild(iframe);

      const frameWin = iframe.contentWindow;
      const frameDoc = iframe.contentDocument || frameWin?.document;
      if (!frameDoc || !frameWin) {
        iframe.remove();
        window.print();
        return;
      }

      frameDoc.open();
      frameDoc.write(htmlContent);
      frameDoc.close();

      setTimeout(() => {
        try {
          frameWin.focus();
          frameWin.print();
        } catch {
          window.print();
        }
        setTimeout(() => {
          iframe.remove();
        }, 1500);
      }, 150);

      addXP(20, 'Ders notunu PDF yazdırma dökümü alma');
      showToast('Ders notu yazdırma penceresi açıldı!', 'reward');
    } catch {
      window.print();
    }
  };

  const handleCopyAll = () => {
    const text = `📚 EduWiki ${subject} Notları\n\nTahta:\n${boardContent}\n\nÖğrenci Notları:\n${studentNotes}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    showToast('Tüm notlar panoya kopyalandı! 📋', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 shadow-xs space-y-3">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Edit3 className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>Otomatik Ders Not Defteri</span>
              <span className="rounded-md bg-indigo-100 px-1.5 py-0.2 text-[9px] font-black text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                PDF & MD
              </span>
            </h4>
            <span className="text-[10px] text-slate-400">
              {subject} • Tahtayla senkronize not alma ve dışa aktarma
            </span>
          </div>
        </div>

        {/* Action Buttons (Export PDF / MD / Copy) */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleAppendBoardToNotes}
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition"
            title="Tahtadaki metni not defterine ekle"
          >
            <Sparkles className="h-3 w-3 text-amber-500" />
            <span className="hidden sm:inline">Tahtayı Ekle</span>
          </button>

          <button
            onClick={handleExportPDF}
            className="flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300 transition"
            title="PDF Olarak Yazdır / İndir"
          >
            <Printer className="h-3 w-3" />
            <span>PDF</span>
          </button>

          <button
            onClick={handleExportMarkdown}
            className="flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300 transition"
            title="Markdown (.md) formatında indir"
          >
            <Download className="h-3 w-3" />
            <span>.MD</span>
          </button>

          <button
            onClick={handleCopyAll}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            title="Panoya Kopyala"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Textarea for personal study notes */}
      <div className="relative">
        <textarea
          value={studentNotes}
          onChange={(e) => setStudentNotes(e.target.value)}
          placeholder="Öğretmenin anlattığı kritik noktaları, ipuçlarını veya sorularını buraya not al..."
          rows={4}
          className="w-full rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 resize-none font-sans leading-relaxed"
        />
        <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
          <span>Karakter: {studentNotes.length}</span>
          <button
            onClick={handleSaveNotes}
            className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
          >
            {savedStatus ? 'Kaydedildi ✓' : 'Notları Kaydet'}
          </button>
        </div>
      </div>
    </div>
  );
};
