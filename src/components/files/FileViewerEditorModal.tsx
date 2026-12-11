import React, { useEffect, useRef, useState } from 'react';
import { StoredFileRecord } from '../../types';
import { MathRichText } from '../MathRichText';
import {
  X,
  Download,
  Sparkles,
  HelpCircle,
  Loader2,
  Save,
  RotateCcw,
  FileText,
  FileType2,
  Image as ImageIcon,
  Music,
  Pencil,
  BookOpen,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Undo2,
  Highlighter,
  PenTool,
  CheckCircle2,
  Wand2,
  AlertCircle,
  Globe,
  Lock,
} from 'lucide-react';

interface FileViewerEditorModalProps {
  file: StoredFileRecord;
  authToken: string;
  selectedModel: string;
  subjectOptions: string[];
  getFileContentUrl: (fileId: string, download?: boolean) => string;
  fetchJsonWithRetry: (
    url: string,
    init: RequestInit,
    defaultErrorMsg: string,
    retries?: number
  ) => Promise<{ status: number; data: any; isHtmlError: boolean }>;
  onClose: () => void;
  onFileUpdated: (updated: StoredFileRecord) => void;
  onAnalyze: (file: StoredFileRecord, mode: 'summary' | 'quiz') => void;
  showToast: (message: string, type?: 'success' | 'info' | 'reward') => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDateTR(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const FileViewerEditorModal: React.FC<FileViewerEditorModalProps> = ({
  file,
  authToken,
  selectedModel,
  subjectOptions,
  getFileContentUrl,
  fetchJsonWithRetry,
  onClose,
  onFileUpdated,
  onAnalyze,
  showToast,
}) => {
  const [activeFile, setActiveFile] = useState<StoredFileRecord>(file);
  const [isLoadingContent, setIsLoadingContent] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const [isExtractingAI, setIsExtractingAI] = useState<boolean>(false);
  const [isTogglingVisibility, setIsTogglingVisibility] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Editable text & metadata state
  const [docText, setDocText] = useState<string>('');
  const [originalExtractedText, setOriginalExtractedText] = useState<string>('');
  const [editFileName, setEditFileName] = useState<string>(file.fileName);
  const [editSubject, setEditSubject] = useState<string>(file.subject);
  const [editUnitTitle, setEditUnitTitle] = useState<string>(file.unitTitle || '');
  const [editDescription, setEditDescription] = useState<string>(file.description || '');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);

  // View modes
  const [textViewMode, setTextViewMode] = useState<'read' | 'edit'>(
    file.category === 'word' ? 'edit' : 'read'
  );
  const [pdfTab, setPdfTab] = useState<'document' | 'text'>('document');
  const [imageTab, setImageTab] = useState<'view' | 'annotate' | 'notes'>('view');
  const [imageZoomed, setImageZoomed] = useState<boolean>(false);
  const [imageRotation, setImageRotation] = useState<number>(0);

  // Authenticated Blob URL for PDF / Image / Audio inline preview without download prompts
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [blobRefreshNonce, setBlobRefreshNonce] = useState<number>(0);

  // Audio playback rate
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playbackRate, setPlaybackRate] = useState<number>(1);

  // Image canvas annotation state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const [penColor, setPenColor] = useState<string>('#e11d48');
  const [penMode, setPenMode] = useState<'pen' | 'highlighter'>('pen');
  const [strokeSnapshots, setStrokeSnapshots] = useState<ImageData[]>([]);
  const [imageDirty, setImageDirty] = useState<boolean>(false);

  // Textarea ref for formatting helpers
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Load full text + metadata on mount
  useEffect(() => {
    let cancelled = false;
    setIsLoadingContent(true);
    setErrorMsg(null);

    fetchJsonWithRetry(
      `/api/files/${encodeURIComponent(file.id)}/inspect`,
      {
        headers: { Authorization: `Bearer ${authToken}`, Accept: 'application/json' },
      },
      'Dosya içeriği yüklenemedi.'
    )
      .then((res) => {
        if (cancelled) return;
        if (res.status >= 200 && res.status < 300 && res.data?.file) {
          const loadedFile: StoredFileRecord = res.data.file;
          setActiveFile(loadedFile);
          setEditFileName(loadedFile.fileName);
          setEditSubject(loadedFile.subject);
          setEditUnitTitle(loadedFile.unitTitle || '');
          setEditDescription(loadedFile.description || '');
          const textVal = typeof res.data.text === 'string' ? res.data.text : '';
          setDocText(textVal);
          setOriginalExtractedText(textVal);
          setHasUnsavedChanges(false);
        } else {
          setErrorMsg(res.data?.error || 'Dosya içeriği alınamadı.');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingContent(false);
      });

    return () => {
      cancelled = true;
    };
  }, [file.id, authToken]);

  // Fetch binary blob URL for PDF / Image / Audio so mobile & desktop display inline cleanly
  useEffect(() => {
    if (file.category === 'word') return;
    let cancelled = false;
    let createdUrl: string | null = null;

    fetch(getFileContentUrl(file.id), {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Dosya akışı alınamadı');
        return res.blob();
      })
      .then((blob) => {
        if (cancelled) return;
        createdUrl = URL.createObjectURL(blob);
        setBlobUrl(createdUrl);
      })
      .catch(() => {
        if (!cancelled) setBlobUrl(getFileContentUrl(file.id));
      });

    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [file.id, file.category, authToken, blobRefreshNonce]);

  // Initialize HTML5 Canvas when switching to image annotation tab
  useEffect(() => {
    if (activeFile.category !== 'image' || imageTab !== 'annotate' || !blobUrl) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxW = 1400;
      const scale = img.width > maxW ? maxW / img.width : 1;
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      setStrokeSnapshots([ctx.getImageData(0, 0, canvas.width, canvas.height)]);
      setImageDirty(false);
    };
    img.src = blobUrl;
  }, [activeFile.category, imageTab, blobUrl]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = penMode === 'highlighter' ? `${penColor}55` : penColor;
    ctx.lineWidth = penMode === 'highlighter' ? Math.max(18, canvas.width * 0.022) : Math.max(4, canvas.width * 0.005);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    setStrokeSnapshots((prev) => [...prev.slice(-15), ctx.getImageData(0, 0, canvas.width, canvas.height)]);
    setImageDirty(true);
    setHasUnsavedChanges(true);
  };

  const handleUndoStroke = () => {
    if (strokeSnapshots.length <= 1) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const nextStack = strokeSnapshots.slice(0, -1);
    const prevImg = nextStack[nextStack.length - 1];
    ctx.putImageData(prevImg, 0, 0);
    setStrokeSnapshots(nextStack);
    setImageDirty(nextStack.length > 1);
  };

  const handleResetCanvas = () => {
    if (strokeSnapshots.length === 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.putImageData(strokeSnapshots[0], 0, 0);
    setStrokeSnapshots([strokeSnapshots[0]]);
    setImageDirty(false);
  };

  const insertTextHelper = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      setDocText((prev) => (prev ? `${prev}\n${snippet}` : snippet));
      setHasUnsavedChanges(true);
      return;
    }
    const start = el.selectionStart ?? docText.length;
    const end = el.selectionEnd ?? docText.length;
    const updated = docText.slice(0, start) + snippet + docText.slice(end);
    setDocText(updated);
    setHasUnsavedChanges(true);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    });
  };

  const handleExtractWithGemini = async () => {
    setIsExtractingAI(true);
    setErrorMsg(null);
    try {
      const res = await fetchJsonWithRetry(
        `/api/files/${encodeURIComponent(activeFile.id)}/extract-text`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ model: selectedModel }),
        },
        'Dosya metne dönüştürülemedi.',
        1
      );
      if (res.status < 200 || res.status >= 300) {
        throw new Error(res.data?.error || 'Metin çıkarılamadı.');
      }
      const extracted = (res.data?.text || '').trim();
      if (extracted) {
        setDocText(extracted);
        setHasUnsavedChanges(true);
        if (activeFile.category === 'pdf') setPdfTab('text');
        if (activeFile.category === 'image') setImageTab('notes');
        setTextViewMode('edit');
        showToast('Dosyanın tam metni çıkarıldı! Düzenleyip hesabına kaydedebilirsin.', 'success');
      } else {
        showToast('Dosyada okunabilir metin bulunamadı; kendi notlarını ekleyebilirsin.', 'info');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Metin çıkarma sırasında bir hata oluştu.');
    } finally {
      setIsExtractingAI(false);
    }
  };

  const handleSaveEdits = async () => {
    setIsSaving(true);
    setErrorMsg(null);
    try {
      let imageBase64: string | undefined;
      if (activeFile.category === 'image' && imageTab === 'annotate' && imageDirty && canvasRef.current) {
        imageBase64 = canvasRef.current.toDataURL('image/png');
      }

      const payload: Record<string, any> = {
        fileName: editFileName.trim() || activeFile.fileName,
        subject: editSubject,
        unitTitle: editUnitTitle.trim(),
        description: editDescription.trim(),
        editedContent: docText,
      };
      if (imageBase64) {
        payload.imageBase64 = imageBase64;
      }

      const res = await fetchJsonWithRetry(
        `/api/files/${encodeURIComponent(activeFile.id)}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(payload),
        },
        'Değişiklikler kaydedilemedi.',
        1
      );

      if (res.status < 200 || res.status >= 300 || !res.data?.file) {
        throw new Error(res.data?.error || 'Değişiklikler kaydedilemedi.');
      }

      const updated: StoredFileRecord = res.data.file;
      setActiveFile(updated);
      setHasUnsavedChanges(false);
      setImageDirty(false);
      if (imageBase64) {
        setBlobRefreshNonce((n) => n + 1);
      }
      onFileUpdated(updated);
      showToast('Değişiklikler yalnızca kendi hesabına kaydedildi!', 'success');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Kaydetme sırasında hata oluştu.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetToOriginal = async () => {
    setIsResetting(true);
    setErrorMsg(null);
    try {
      const res = await fetchJsonWithRetry(
        `/api/files/${encodeURIComponent(activeFile.id)}/reset`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
        },
        'Orijinal dosya geri yüklenemedi.',
        1
      );

      if (res.status < 200 || res.status >= 300 || !res.data?.file) {
        throw new Error(res.data?.error || 'Orijinal dosya geri yüklenemedi.');
      }

      const resetFile: StoredFileRecord = res.data.file;
      const restoredText = typeof res.data.text === 'string' ? res.data.text : '';
      setActiveFile(resetFile);
      setDocText(restoredText);
      setOriginalExtractedText(restoredText);
      setHasUnsavedChanges(false);
      setImageDirty(false);
      setBlobRefreshNonce((n) => n + 1);
      onFileUpdated(resetFile);
      showToast('Dosya orijinal haline geri döndürüldü.', 'info');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Sıfırlama sırasında hata oluştu.');
    } finally {
      setIsResetting(false);
    }
  };

  const handleToggleVisibilityInModal = async () => {
    if (activeFile.isOwner === false) return;
    const nextVisibility: 'private' | 'public' = activeFile.visibility === 'public' ? 'private' : 'public';
    setIsTogglingVisibility(true);
    setErrorMsg(null);
    try {
      const res = await fetchJsonWithRetry(
        `/api/files/${encodeURIComponent(activeFile.id)}/visibility`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ visibility: nextVisibility }),
        },
        'Görünürlük ayarı güncellenemedi.',
        1
      );
      if (res.status < 200 || res.status >= 300 || !res.data?.file) {
        throw new Error(res.data?.error || 'Görünürlük ayarı güncellenemedi.');
      }
      const updated: StoredFileRecord = res.data.file;
      setActiveFile(updated);
      onFileUpdated(updated);
      showToast(
        nextVisibility === 'public'
          ? 'Dosya tüm kullanıcılara açık olarak güncellendi.'
          : 'Dosya yalnızca senin hesabına özel yapıldı.',
        'success'
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Görünürlük ayarı güncellenemedi.');
    } finally {
      setIsTogglingVisibility(false);
    }
  };

  const renderCategoryIcon = (cat: StoredFileRecord['category']) => {
    switch (cat) {
      case 'pdf':
        return <FileText className="h-5 w-5 text-rose-600 dark:text-rose-400" />;
      case 'word':
        return <FileType2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />;
      case 'image':
        return <ImageIcon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />;
      case 'audio':
        return <Music className="h-5 w-5 text-violet-600 dark:text-violet-400" />;
    }
  };

  const wordCount = docText.trim() ? docText.trim().split(/\s+/).length : 0;
  const charCount = docText.length;

  const renderTextReaderAndEditor = (emptyHint: string) => (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setTextViewMode('read')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition ${
              textViewMode === 'read'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Tam Okuma Görünümü</span>
          </button>
          <button
            type="button"
            onClick={() => setTextViewMode('edit')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition ${
              textViewMode === 'edit'
                ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>İçeriği Düzenle</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {textViewMode === 'edit' && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => insertTextHelper('\n## Başlık\n')}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                + Başlık
              </button>
              <button
                type="button"
                onClick={() => insertTextHelper('\n• ')}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                + Madde
              </button>
              <button
                type="button"
                onClick={() => insertTextHelper('\n[Önemli Not]: ')}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                + Not Ekle
              </button>
            </div>
          )}

          {(activeFile.category === 'pdf' ||
            activeFile.category === 'image' ||
            activeFile.category === 'audio') && (
            <button
              type="button"
              disabled={isExtractingAI}
              onClick={handleExtractWithGemini}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300 whitespace-nowrap shrink-0"
            >
              {isExtractingAI ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
              <span>
                {isExtractingAI
                  ? 'Metin Çıkarılıyor...'
                  : activeFile.category === 'audio'
                  ? 'Sesi Metne Çevir'
                  : 'Gemini ile Tüm Metni Çıkar'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Document Content Area */}
      {textViewMode === 'read' ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900 min-h-[42vh] max-h-[55vh] overflow-y-auto">
          {docText.trim() ? (
            <div className="text-sm sm:text-[15px] leading-relaxed text-slate-800 dark:text-slate-200 font-normal">
              <MathRichText text={docText} />
            </div>
          ) : (
            <div className="py-12 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                {emptyHint}
              </p>
              <button
                type="button"
                onClick={() => setTextViewMode('edit')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-bold text-white"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Düzenleyiciyi Aç ve Yazmaya Başla</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <textarea
            ref={textareaRef}
            value={docText}
            onChange={(e) => {
              setDocText(e.target.value);
              setHasUnsavedChanges(true);
            }}
            placeholder={emptyHint}
            rows={14}
            className="w-full rounded-2xl border border-slate-300 bg-white p-4 sm:p-5 text-sm leading-relaxed text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums px-1">
            <span>
              {wordCount} kelime · {charCount} karakter
            </span>
            <span>
              {hasUnsavedChanges
                ? 'Kaydedilmemiş değişiklikler var'
                : activeFile.isEdited
                ? 'Hesabına özel düzenlenmiş sürüm görüntüleniyor'
                : 'Orijinal dosya içeriği'}
            </span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-5xl rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
              {renderCategoryIcon(activeFile.category)}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                {activeFile.fileName}
              </h3>
              <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                <span>{activeFile.subject}</span>
                <span>·</span>
                <span>{formatBytes(activeFile.sizeBytes)}</span>
                <span>·</span>
                <span>{formatDateTR(activeFile.updatedAt || activeFile.createdAt)}</span>
                <span>·</span>
                {activeFile.visibility === 'public' ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                    <Globe className="h-3 w-3 shrink-0" />
                    <span>
                      Herkese Açık
                      {activeFile.isOwner === false && activeFile.ownerName
                        ? ` · Paylaşan: ${activeFile.ownerName}`
                        : ''}
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-400">
                    <Lock className="h-3 w-3 shrink-0" />
                    <span>Özel</span>
                  </span>
                )}
                {activeFile.isEdited && (
                  <>
                    <span>·</span>
                    <span className="font-semibold text-indigo-700 dark:text-indigo-400">
                      Düzenlendi (Hesabına Özel)
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {activeFile.isOwner !== false && (
              <button
                type="button"
                disabled={isTogglingVisibility}
                onClick={handleToggleVisibilityInModal}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-emerald-400 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 transition"
                title={
                  activeFile.visibility === 'public'
                    ? 'Özel Yap (Sadece Ben)'
                    : 'Herkese Açık Yap (Tüm Kullanıcılar Görsün)'
                }
              >
                {isTogglingVisibility ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : activeFile.visibility === 'public' ? (
                  <Lock className="h-3.5 w-3.5" />
                ) : (
                  <Globe className="h-3.5 w-3.5" />
                )}
                <span>{activeFile.visibility === 'public' ? 'Özel Yap' : 'Herkese Açık Yap'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onAnalyze(activeFile, 'summary')}
              className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300 whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Özetle</span>
            </button>

            <button
              type="button"
              onClick={() => onAnalyze(activeFile, 'quiz')}
              className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300 whitespace-nowrap shrink-0"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>5 Soru Çıkar</span>
            </button>

            <a
              href={getFileContentUrl(activeFile.id, true)}
              download={activeFile.fileName}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 transition"
            >
              <Download className="h-3.5 w-3.5" />
              <span>İndir</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label="Kapat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-slate-50 dark:bg-slate-950/60 space-y-5">
          {errorMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {isLoadingContent ? (
            <div className="py-16 text-center space-y-3">
              <Loader2 className="h-7 w-7 animate-spin text-indigo-600 mx-auto" />
              <div className="text-xs font-bold text-slate-600 dark:text-slate-400">
                Dosyanın tam içeriği indirilmeden açılıyor...
              </div>
            </div>
          ) : (
            <>
              {/* WORD VIEW & EDITOR */}
              {activeFile.category === 'word' &&
                renderTextReaderAndEditor(
                  'Word belgesindeki tüm metin burada görüntülenir ve düzenlenir. Boşsa doğrudan ders notlarını buraya yazabilirsin.'
                )}

              {/* PDF VIEW & EDITOR */}
              {activeFile.category === 'pdf' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1 rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800">
                      <button
                        type="button"
                        onClick={() => setPdfTab('document')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                          pdfTab === 'document'
                            ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Sayfa Görünümü
                      </button>
                      <button
                        type="button"
                        onClick={() => setPdfTab('text')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                          pdfTab === 'text'
                            ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-300'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Tam Metin Oku & Düzenle
                      </button>
                    </div>
                    {pdfTab === 'document' && (
                      <button
                        type="button"
                        onClick={() => setPdfTab('text')}
                        className="text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        Mobilde görünmüyorsa Tam Metin moduna geç
                      </button>
                    )}
                  </div>

                  {pdfTab === 'document' ? (
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white overflow-hidden">
                      <object
                        data={blobUrl || getFileContentUrl(activeFile.id)}
                        type="application/pdf"
                        className="w-full h-[55vh]"
                      >
                        <iframe
                          src={blobUrl || getFileContentUrl(activeFile.id)}
                          title={activeFile.fileName}
                          className="w-full h-[55vh]"
                        />
                      </object>
                    </div>
                  ) : (
                    renderTextReaderAndEditor(
                      'PDF dosyasının tam metnini görmek ve düzenlemek için yukarıdaki "Gemini ile Tüm Metni Çıkar" butonunu kullanabilir veya doğrudan kendi notlarını yazabilirsin.'
                    )
                  )}
                </div>
              )}

              {/* IMAGE VIEW, CANVAS ANNOTATION & TEXT NOTES */}
              {activeFile.category === 'image' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1 rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800">
                      <button
                        type="button"
                        onClick={() => setImageTab('view')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                          imageTab === 'view'
                            ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Tam Görünüm
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageTab('annotate')}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                          imageTab === 'annotate'
                            ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-300'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <PenTool className="h-3.5 w-3.5" />
                        <span>Görsel Üzerinde İşaretle</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageTab('notes')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                          imageTab === 'notes'
                            ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-indigo-300'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Yazıya Çevir & Düzenle
                      </button>
                    </div>

                    {imageTab === 'view' && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setImageZoomed((z) => !z)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {imageZoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
                          <span>{imageZoomed ? 'Küçült' : 'Yakınlaştır'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setImageRotation((r) => (r + 90) % 360)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          <RotateCw className="h-3.5 w-3.5" />
                          <span>Döndür</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {imageTab === 'view' && (
                    <div className="flex justify-center items-center min-h-[42vh] max-h-[60vh] overflow-auto rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <img
                        src={blobUrl || getFileContentUrl(activeFile.id)}
                        alt={activeFile.fileName}
                        style={{ transform: `rotate(${imageRotation}deg)` }}
                        className={`rounded-xl transition-transform duration-200 ${
                          imageZoomed ? 'max-w-none scale-125 cursor-zoom-out' : 'max-h-[54vh] object-contain cursor-zoom-in'
                        }`}
                        onClick={() => setImageZoomed((z) => !z)}
                      />
                    </div>
                  )}

                  {imageTab === 'annotate' && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setPenMode('pen')}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                              penMode === 'pen'
                                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                                : 'border border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <PenTool className="h-3.5 w-3.5" />
                            <span>Kalem</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPenMode('highlighter')}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                              penMode === 'highlighter'
                                ? 'bg-amber-500 text-white'
                                : 'border border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <Highlighter className="h-3.5 w-3.5" />
                            <span>Fosforlu</span>
                          </button>

                          <div className="flex items-center gap-1.5 pl-2">
                            {['#e11d48', '#2563eb', '#059669', '#f59e0b', '#0f172a'].map((c) => (
                              <button
                                key={c}
                                type="button"
                                onClick={() => setPenColor(c)}
                                style={{ backgroundColor: c }}
                                className={`h-6 w-6 rounded-full border-2 transition ${
                                  penColor === c ? 'border-slate-900 scale-110 dark:border-white' : 'border-transparent'
                                }`}
                                aria-label={`Renk ${c}`}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleUndoStroke}
                            disabled={strokeSnapshots.length <= 1}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                          >
                            <Undo2 className="h-3.5 w-3.5" />
                            <span>Geri Al</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleResetCanvas}
                            disabled={!imageDirty}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Çizimi Temizle</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex justify-center overflow-auto rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                        <canvas
                          ref={canvasRef}
                          onPointerDown={handlePointerDown}
                          onPointerMove={handlePointerMove}
                          onPointerUp={handlePointerUp}
                          onPointerCancel={handlePointerUp}
                          className="max-h-[52vh] w-auto max-w-full touch-none cursor-crosshair rounded-xl border border-slate-100 dark:border-slate-800"
                        />
                      </div>
                    </div>
                  )}

                  {imageTab === 'notes' &&
                    renderTextReaderAndEditor(
                      'Görseldeki yazıları veya soruları düzenlenebilir metne çevirmek için "Gemini ile Tüm Metni Çıkar" butonunu kullanabilir ya da kendi notlarını yazabilirsin.'
                    )}
                </div>
              )}

              {/* AUDIO VIEW & TRANSCRIPT/NOTES EDITOR */}
              {activeFile.category === 'audio' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Ses Oynatıcı (İndirmeden Dinle)
                      </div>
                      <div className="flex items-center gap-1">
                        {[0.75, 1, 1.25, 1.5].map((rate) => (
                          <button
                            key={rate}
                            type="button"
                            onClick={() => {
                              setPlaybackRate(rate);
                              if (audioRef.current) audioRef.current.playbackRate = rate;
                            }}
                            className={`rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums ${
                              playbackRate === rate
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {rate}x
                          </button>
                        ))}
                      </div>
                    </div>
                    <audio
                      ref={audioRef}
                      controls
                      src={blobUrl || getFileContentUrl(activeFile.id)}
                      onPlay={() => {
                        if (audioRef.current) audioRef.current.playbackRate = playbackRate;
                      }}
                      className="w-full"
                    />
                  </div>

                  {renderTextReaderAndEditor(
                    'Bu ses kaydının metnini otomatik çıkarmak için "Sesi Metne Çevir" butonuna basabilir veya dinleme notlarını buraya yazıp kaydedebilirsin.'
                  )}
                </div>
              )}

              {/* Editable File Metadata Section */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-3">
                <div className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                  Dosya Bilgilerini Düzenle (Hesabına Özel)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Dosya Adı</label>
                    <input
                      type="text"
                      value={editFileName}
                      onChange={(e) => {
                        setEditFileName(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      maxLength={200}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Ders</label>
                    <select
                      value={editSubject}
                      onChange={(e) => {
                        setEditSubject(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {subjectOptions.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Tema / Ünite</label>
                    <input
                      type="text"
                      value={editUnitTitle}
                      onChange={(e) => {
                        setEditUnitTitle(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      maxLength={120}
                      placeholder="Ünite adı..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Açıklama / Kısa Not</label>
                    <input
                      type="text"
                      value={editDescription}
                      onChange={(e) => {
                        setEditDescription(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      maxLength={240}
                      placeholder="Kısa açıklama..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Save Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              {activeFile.isOwner === false
                ? `Paylaşan: ${activeFile.ownerName} · Yaptığın düzenlemeler yalnızca kendi hesabına kaydedilir, diğer kullanıcılar etkilenmez.`
                : 'Düzenlemeler yalnızca kendi hesabında saklanır ve dilediğinde orijinaline dönebilirsin.'}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
            {(activeFile.isEdited || activeFile.hasOriginalBackup || docText !== originalExtractedText) && (
              <button
                type="button"
                disabled={isResetting || isSaving}
                onClick={handleResetToOriginal}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap"
              >
                {isResetting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCcw className="h-3.5 w-3.5" />}
                <span>Orijinale Sıfırla</span>
              </button>
            )}

            <button
              type="button"
              disabled={isSaving || isLoadingContent}
              onClick={handleSaveEdits}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2 text-xs font-extrabold text-white disabled:opacity-50 whitespace-nowrap transition"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>{isSaving ? 'Kaydediliyor...' : 'Değişiklikleri Hesabıma Kaydet'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
