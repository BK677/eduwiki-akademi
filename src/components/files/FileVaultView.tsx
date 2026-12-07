import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { StoredFileRecord } from '../../types';
import { parseFileSlugPath, subjectToSlug, slugifyTR } from '../../config/routes';
import { syncFileMetaToFirestore, deleteFileMetaFromFirestore } from '../../services/firebase';
import { analyzeUploadedFile, FileSummaryResult, FileQuizResult } from '../../services/geminiService';
import { FileViewerEditorModal } from './FileViewerEditorModal';
import {
  FolderOpen,
  UploadCloud,
  FileText,
  Image as ImageIcon,
  Music,
  FileType2,
  Search,
  Eye,
  Download,
  Trash2,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FolderPlus,
  Sparkles,
  HelpCircle,
  XCircle,
  Lightbulb,
  ArrowRight,
  ArrowLeft,
  RotateCw,
  Pencil,
  Globe,
  Lock,
  Link2,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';

const SUBJECT_OPTIONS = [
  'Matematik',
  'Fen Bilimleri',
  'Türkçe',
  'Sosyal Bilgiler',
  'İngilizce',
  'Din Kültürü ve Ahlak Bilgisi',
  'Bilişim Teknolojileri ve Yazılım',
  'Genel',
];

type CategoryFilter = 'all' | 'pdf' | 'word' | 'image' | 'audio';
type ScopeFilter = 'all' | 'mine' | 'public';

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
    });
  } catch {
    return iso;
  }
}

function parseSafeJsonText(rawText: string): { ok: boolean; data: any; isHtml: boolean } {
  const trimmed = rawText.trim();
  const isHtml =
    trimmed.startsWith('<') ||
    trimmed.toLowerCase().startsWith('<!doctype') ||
    trimmed.toLowerCase().startsWith('<html');

  if (!trimmed || isHtml) {
    return { ok: false, data: null, isHtml };
  }

  try {
    return { ok: true, data: JSON.parse(trimmed), isHtml: false };
  } catch {
    return { ok: false, data: null, isHtml: false };
  }
}

async function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Dosya okunamadı.'));
    };
    reader.onerror = () => reject(new Error('Dosya cihazdan okunamadı.'));
    reader.readAsDataURL(file);
  });
}

async function fetchJsonWithRetry(
  url: string,
  init: RequestInit,
  defaultErrorMsg: string,
  retries = 2
): Promise<{ status: number; data: any; isHtmlError: boolean }> {
  let lastHtmlOrNetworkErr = false;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, init);
      const rawText = await res.text();
      const parsed = parseSafeJsonText(rawText);

      if (parsed.isHtml || !parsed.ok) {
        lastHtmlOrNetworkErr = true;
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
          continue;
        }
        return {
          status: res.status,
          data: {
            error:
              'Sunucu geçici olarak HTML sayfası döndürdü (bağlantı yenileniyor olabilir). Lütfen birkaç saniye sonra tekrar deneyin.',
          },
          isHtmlError: true,
        };
      }

      if (!res.ok) {
        return {
          status: res.status,
          data: parsed.data || { error: defaultErrorMsg },
          isHtmlError: false,
        };
      }

      return { status: res.status, data: parsed.data, isHtmlError: false };
    } catch {
      lastHtmlOrNetworkErr = true;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
        continue;
      }
    }
  }

  return {
    status: 0,
    data: {
      error: lastHtmlOrNetworkErr
        ? 'Sunucuya bağlanılamadı. Lütfen birkaç saniye sonra tekrar deneyin.'
        : defaultErrorMsg,
    },
    isHtmlError: true,
  };
}

export const FileVaultView: React.FC = () => {
  const {
    authToken,
    addXP,
    showToast,
    selectedModel,
    addMistakeNote,
    recordQuizResult,
    globalSearchIntent,
    currentPathname,
    navigateToPath,
    openAuthModal,
  } = useApp();

  const slugTarget = parseFileSlugPath(currentPathname);

  const [files, setFiles] = useState<StoredFileRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [justUploadedFile, setJustUploadedFile] = useState<StoredFileRecord | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Dedicated Slug Detail State (/dosyalar/<subjectSlug>/<fileSlug>/)
  const [slugFile, setSlugFile] = useState<StoredFileRecord | null>(null);
  const [slugPreviewText, setSlugPreviewText] = useState<string | null>(null);
  const [slugLoading, setSlugLoading] = useState<boolean>(false);
  const [slugError, setSlugError] = useState<{ message: string; requiresAuth?: boolean } | null>(null);

  // Upload form metadata
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [subject, setSubject] = useState<string>('Matematik');
  const [unitTitle, setUnitTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [uploadVisibility, setUploadVisibility] = useState<'private' | 'public'>('private');

  // Filters
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Preview, visibility toggle & Delete confirmation state
  const [previewFile, setPreviewFile] = useState<StoredFileRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [togglingVisibilityId, setTogglingVisibilityId] = useState<string | null>(null);

  // AI File Summary & Quiz Modal state
  const [aiTargetFile, setAiTargetFile] = useState<StoredFileRecord | null>(null);
  const [aiLoadingMode, setAiLoadingMode] = useState<'summary' | 'quiz' | null>(null);
  const [aiSummaryResult, setAiSummaryResult] = useState<FileSummaryResult | null>(null);
  const [aiQuizResult, setAiQuizResult] = useState<FileQuizResult | null>(null);
  const [flippedCardIdx, setFlippedCardIdx] = useState<number | null>(null);
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [quizSelectedOpt, setQuizSelectedOpt] = useState<Record<number, number>>({});
  const [quizShowExp, setQuizShowExp] = useState<boolean>(false);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const getFileCustomPath = (file: StoredFileRecord): string => {
    if (file.publicUrl) return file.publicUrl;
    const sSlug = file.subjectSlug || subjectToSlug(file.subject);
    const baseName = file.fileName.replace(/\.[^.]+$/, '');
    const fSlug = file.fileSlug || slugifyTR(baseName) || file.id;
    return `/dosyalar/${sSlug}/${fSlug}/`;
  };

  const copyCustomUrl = (file: StoredFileRecord) => {
    const customPath = getFileCustomPath(file);
    const fullUrl = `${window.location.origin}${customPath}`;
    navigator.clipboard?.writeText(fullUrl).then(() => {
      setCopiedId(file.id);
      showToast(`Özel dosya adresi kopyalandı: ${customPath}`, 'success');
      setTimeout(() => setCopiedId((prev) => (prev === file.id ? null : prev)), 2200);
    }).catch(() => {});
  };

  const loadFiles = async () => {
    setIsLoading(true);
    try {
      const endpoint = authToken ? '/api/files' : '/api/files/public?limit=100';
      const headers: Record<string, string> = { Accept: 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;

      const result = await fetchJsonWithRetry(
        endpoint,
        { headers },
        'Dosyalar yüklenemedi.'
      );
      if (result.status < 200 || result.status >= 300) {
        throw new Error(result.data?.error || 'Dosyalar yüklenemedi.');
      }
      setFiles(Array.isArray(result.data?.files) ? result.data.files : []);
    } catch (err: any) {
      showToast(err?.message || 'Dosya listesi alınamadı.', 'info');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, [authToken]);

  // Fetch & display dedicated file page when visiting /dosyalar/<subjectSlug>/<fileSlug>/
  useEffect(() => {
    if (!slugTarget) {
      setSlugFile(null);
      setSlugPreviewText(null);
      setSlugError(null);
      setSlugLoading(false);
      return;
    }

    let cancelled = false;
    setSlugLoading(true);
    setSlugError(null);

    const headers: Record<string, string> = { Accept: 'application/json' };
    if (authToken) headers.Authorization = `Bearer ${authToken}`;

    fetchJsonWithRetry(
      `/api/files/by-slug/${encodeURIComponent(slugTarget.subjectSlug)}/${encodeURIComponent(slugTarget.fileSlug)}`,
      { headers },
      'Dosya bilgisi alınamadı.',
      1
    )
      .then((res) => {
        if (cancelled) return;
        if (res.status >= 200 && res.status < 300 && res.data?.file) {
          const loaded: StoredFileRecord = res.data.file;
          setSlugFile(loaded);
          setSlugPreviewText(typeof res.data.previewText === 'string' ? res.data.previewText : null);

          // Update document title & canonical URL for this specific file
          try {
            const customPath = getFileCustomPath(loaded);
            const fullCanonical = `${window.location.origin}${customPath}`;
            document.title = `${loaded.fileName} — ${loaded.subject} | EduWiki Akademi`;
            const canonicalEl = document.querySelector('link[rel="canonical"]');
            if (canonicalEl) canonicalEl.setAttribute('href', fullCanonical);
            const robotsEl = document.querySelector('meta[name="robots"]');
            if (robotsEl) {
              robotsEl.setAttribute('content', loaded.visibility === 'public' ? 'index, follow' : 'noindex, nofollow');
            }
          } catch {}
        } else {
          setSlugFile(null);
          setSlugPreviewText(null);
          setSlugError({
            message: res.data?.error || 'Bu bağlantıya ait dosya bulunamadı.',
            requiresAuth: Boolean(res.data?.requiresAuth),
          });
        }
      })
      .finally(() => {
        if (!cancelled) setSlugLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slugTarget?.subjectSlug, slugTarget?.fileSlug, authToken]);

  useEffect(() => {
    if (globalSearchIntent?.fileQuery) {
      setScopeFilter('all');
      setCategoryFilter('all');
      setSubjectFilter('all');
      setSearchQuery(globalSearchIntent.fileQuery);
    }
  }, [globalSearchIntent]);

  const validateAndStageFile = (file: File) => {
    setUploadError(null);
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Dosya boyutu 10 MB sınırını aşamaz.');
      return;
    }
    const lower = file.name.toLowerCase();
    const okExt = /\.(pdf|doc|docx|png|jpe?g|webp|gif|mp3|wav|ogg|m4a|webm)$/i.test(lower);
    if (!okExt) {
      setUploadError('Desteklenmeyen dosya türü. Yalnızca PDF, Word (.doc/.docx), Görsel ve Ses dosyaları yükleyebilirsiniz.');
      return;
    }
    setSelectedFile(file);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setUploadError('Lütfen önce yüklenecek bir dosya seçin veya sürükleyip bırakın.');
      return;
    }
    if (!authToken) {
      setUploadError('Dosya yüklemek için oturumunuzun aktif olması gerekir.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('subject', subject);
      formData.append('unitTitle', unitTitle.trim());
      formData.append('description', description.trim());
      formData.append('visibility', uploadVisibility);

      let result = await fetchJsonWithRetry(
        '/api/files/upload',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${authToken}`,
            Accept: 'application/json',
          },
          body: formData,
        },
        'Dosya yüklenemedi.',
        1
      );

      // If multipart upload hit an HTML proxy response or network error, fall back to JSON Base64 upload
      if (result.isHtmlError || result.status >= 500 || result.status === 0) {
        const base64Data = await readFileAsDataUrl(selectedFile);
        result = await fetchJsonWithRetry(
          '/api/files/upload-json',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
              Authorization: `Bearer ${authToken}`,
            },
            body: JSON.stringify({
              fileName: selectedFile.name,
              mimeType: selectedFile.type || 'application/octet-stream',
              base64Data,
              subject,
              unitTitle: unitTitle.trim(),
              description: description.trim(),
              visibility: uploadVisibility,
            }),
          },
          'Dosya yüklenemedi.',
          2
        );
      }

      if (result.status < 200 || result.status >= 300 || !result.data?.file) {
        throw new Error(result.data?.error || 'Dosya yüklenemedi.');
      }

      const uploaded: StoredFileRecord = result.data.file;
      setFiles((prev) => [uploaded, ...prev]);
      setJustUploadedFile(uploaded);
      syncFileMetaToFirestore(uploaded).catch(() => {});

      setSelectedFile(null);
      setUnitTitle('');
      setDescription('');
      if (fileInputRef.current) fileInputRef.current.value = '';

      addXP(20, `"${uploaded.fileName}" arşivine eklendi`);
      showToast(
        `"${uploaded.fileName}" kaydedildi! Özel Adres: ${getFileCustomPath(uploaded)}`,
        'reward'
      );
    } catch (err: any) {
      setUploadError(err?.message || 'Yükleme sırasında bir hata oluştu.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleToggleVisibility = async (file: StoredFileRecord) => {
    if (!authToken || file.isOwner === false) return;
    const nextVisibility: 'private' | 'public' = file.visibility === 'public' ? 'private' : 'public';
    setTogglingVisibilityId(file.id);
    try {
      const result = await fetchJsonWithRetry(
        `/api/files/${encodeURIComponent(file.id)}/visibility`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ visibility: nextVisibility }),
        },
        'Görünürlük ayarı değiştirilemedi.',
        1
      );
      if (result.status < 200 || result.status >= 300 || !result.data?.file) {
        throw new Error(result.data?.error || 'Görünürlük ayarı değiştirilemedi.');
      }
      const updated: StoredFileRecord = result.data.file;
      setFiles((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
      if (previewFile?.id === updated.id) setPreviewFile(updated);
      syncFileMetaToFirestore(updated, true).catch(() => {});
      showToast(
        nextVisibility === 'public'
          ? `"${updated.fileName}" artık tüm kullanıcılar tarafından görülebilir.`
          : `"${updated.fileName}" yalnızca senin hesabına özel yapıldı.`,
        'success'
      );
    } catch (err: any) {
      showToast(err?.message || 'Görünürlük güncellenemedi.', 'info');
    } finally {
      setTogglingVisibilityId(null);
    }
  };

  const handleDelete = async (file: StoredFileRecord) => {
    if (!authToken || file.isOwner === false) return;
    try {
      const result = await fetchJsonWithRetry(
        `/api/files/${file.id}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${authToken}`, Accept: 'application/json' },
        },
        'Dosya silinemedi.',
        1
      );
      if (result.status < 200 || result.status >= 300) {
        throw new Error(result.data?.error || 'Dosya silinemedi.');
      }
      setFiles((prev) => prev.filter((f) => f.id !== file.id));
      deleteFileMetaFromFirestore(file.id).catch(() => {});
      if (previewFile?.id === file.id) setPreviewFile(null);
      setConfirmDeleteId(null);
      showToast(`"${file.fileName}" arşivden kaldırıldı.`, 'info');
    } catch (err: any) {
      showToast(err?.message || 'Silme işlemi başarısız.', 'info');
    }
  };

  const getFileContentUrl = (fileId: string, download = false) => {
    const t = authToken ? `token=${encodeURIComponent(authToken)}` : '';
    return `/api/files/${fileId}/content?${t}${download ? `${t ? '&' : ''}download=1` : ''}`;
  };

  const getSlugContentUrl = (sSlug: string, fSlug: string, download = false) => {
    const params = new URLSearchParams();
    if (authToken) params.set('token', authToken);
    if (download) params.set('download', '1');
    const qs = params.toString();
    return `/api/files/by-slug/${encodeURIComponent(sSlug)}/${encodeURIComponent(fSlug)}/content${qs ? `?${qs}` : ''}`;
  };

  const handleAnalyzeFile = async (file: StoredFileRecord, mode: 'summary' | 'quiz') => {
    if (!authToken) {
      showToast('Yapay zekâ analizi için oturum açmalısınız.', 'info');
      return;
    }
    setAiTargetFile(file);
    setAiLoadingMode(mode);
    setAiSummaryResult(null);
    setAiQuizResult(null);
    setFlippedCardIdx(null);
    setQuizIdx(0);
    setQuizSelectedOpt({});
    setQuizShowExp(false);
    setQuizFinished(false);

    try {
      const res = await analyzeUploadedFile(file.id, authToken, mode, selectedModel);
      if (res.mode === 'summary') {
        setAiSummaryResult(res);
        addXP(20, `"${file.fileName}" AI özeti üretildi`);
      } else {
        setAiQuizResult(res);
        addXP(15, `"${file.fileName}" 5 soruluk testi hazır`);
      }
    } catch (err: any) {
      showToast(err?.message || 'Dosya analizi sırasında bir hata oluştu.', 'info');
      setAiTargetFile(null);
    } finally {
      setAiLoadingMode(null);
    }
  };

  const handleFileQuizOption = (optIdx: number) => {
    if (!aiQuizResult || quizShowExp) return;
    setQuizSelectedOpt((prev) => ({ ...prev, [quizIdx]: optIdx }));
    setQuizShowExp(true);

    const q = aiQuizResult.quiz.questions[quizIdx];
    if (q && optIdx !== q.correctAnswer && aiTargetFile) {
      addMistakeNote({
        source: 'file_quiz',
        subject: aiTargetFile.subject || 'Genel',
        topic: aiTargetFile.unitTitle || aiTargetFile.fileName,
        question: q.question,
        options: q.options,
        correctAnswerIndex: q.correctAnswer,
        correctAnswerText: q.options[q.correctAnswer] || '',
        explanation: q.explanation,
        studentAnswer: q.options[optIdx] || '',
      });
      showToast('Yanlış soru Hata Defterine kaydedildi.', 'info');
    }
  };

  const handleFileQuizNext = () => {
    if (!aiQuizResult) return;
    if (quizIdx < aiQuizResult.quiz.questions.length - 1) {
      setQuizIdx((prev) => prev + 1);
      setQuizShowExp(false);
    } else {
      const corrects = aiQuizResult.quiz.questions.reduce(
        (acc, q, i) => (quizSelectedOpt[i] === q.correctAnswer ? acc + 1 : acc),
        0
      );
      setQuizFinished(true);
      recordQuizResult(corrects);
    }
  };

  const filteredFiles = files.filter((f) => {
    const matchScope =
      scopeFilter === 'all' ||
      (scopeFilter === 'mine' && f.isOwner !== false) ||
      (scopeFilter === 'public' && f.visibility === 'public');
    const matchCat = categoryFilter === 'all' || f.category === categoryFilter;
    const matchSubj = subjectFilter === 'all' || f.subject === subjectFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      f.fileName.toLowerCase().includes(q) ||
      f.subject.toLowerCase().includes(q) ||
      f.unitTitle.toLowerCase().includes(q) ||
      f.description.toLowerCase().includes(q) ||
      (f.ownerName || '').toLowerCase().includes(q);
    return matchScope && matchCat && matchSubj && matchSearch;
  });

  const stats = {
    total: files.length,
    mine: files.filter((f) => f.isOwner !== false).length,
    publicCount: files.filter((f) => f.visibility === 'public').length,
    pdf: files.filter((f) => f.category === 'pdf').length,
    word: files.filter((f) => f.category === 'word').length,
    image: files.filter((f) => f.category === 'image').length,
    audio: files.filter((f) => f.category === 'audio').length,
    totalBytes: files.reduce((acc, f) => acc + (f.sizeBytes || 0), 0),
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

  const categoryLabel: Record<StoredFileRecord['category'], string> = {
    pdf: 'PDF Belgesi',
    word: 'Word Dokümanı',
    image: 'Görsel / Not',
    audio: 'Ses Kaydı',
  };

  // Render dedicated Custom File URL View (/dosyalar/<subjectSlug>/<fileSlug>/)
  if (slugTarget) {
    const slugInlineUrl = getSlugContentUrl(slugTarget.subjectSlug, slugTarget.fileSlug, false);
    const slugDownloadUrl = getSlugContentUrl(slugTarget.subjectSlug, slugTarget.fileSlug, true);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigateToPath('/dosyalar', 'files')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Tüm Dosya Arşivine Dön</span>
          </button>

          {slugFile && (
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 break-all">
              {getFileCustomPath(slugFile)}
            </div>
          )}
        </div>

        {slugLoading ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mx-auto" />
            <div className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Dosya bağlantısı hazırlanıyor...
            </div>
          </div>
        ) : slugError ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 text-center dark:border-slate-800 dark:bg-slate-900 space-y-4">
            {slugError.requiresAuth ? (
              <Lock className="h-10 w-10 text-amber-600 mx-auto" />
            ) : (
              <AlertCircle className="h-10 w-10 text-rose-600 mx-auto" />
            )}
            <h1 className="text-xl font-black text-slate-900 dark:text-white">
              {slugError.requiresAuth ? 'Bu Dosya Özel (Gizli) Olarak İşaretlenmiş' : 'Dosya Bulunamadı'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              {slugError.message}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {slugError.requiresAuth && !authToken && (
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 text-xs font-extrabold text-white transition"
                >
                  Hesabına Giriş Yap
                </button>
              )}
              <button
                type="button"
                onClick={() => navigateToPath('/dosyalar', 'files')}
                className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Herkese Açık Dosyalara Göz At
              </button>
            </div>
          </div>
        ) : slugFile ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
              <div className="flex items-start gap-4 min-w-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                  {renderCategoryIcon(slugFile.category)}
                </div>
                <div className="min-w-0 space-y-1.5">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white break-words">
                    {slugFile.fileName}
                  </h1>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span className="text-indigo-600 dark:text-indigo-400">{slugFile.subject}</span>
                    {slugFile.unitTitle && (
                      <>
                        <span>·</span>
                        <span>{slugFile.unitTitle}</span>
                      </>
                    )}
                    <span>·</span>
                    <span>{categoryLabel[slugFile.category]}</span>
                    <span>·</span>
                    <span className="tabular-nums">{formatBytes(slugFile.sizeBytes)}</span>
                    <span>·</span>
                    <span className="tabular-nums">{formatDateTR(slugFile.updatedAt || slugFile.createdAt)}</span>
                    <span>·</span>
                    {slugFile.visibility === 'public' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <Globe className="h-3.5 w-3.5" />
                        <span>Herkese Açık · {slugFile.ownerName}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                        <Lock className="h-3.5 w-3.5" />
                        <span>Özel Dosya</span>
                      </span>
                    )}
                  </div>
                  {slugFile.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 pt-1">
                      {slugFile.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => copyCustomUrl(slugFile)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 transition"
                >
                  {copiedId === slugFile.id ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span>{copiedId === slugFile.id ? 'Adres Kopyalandı' : 'Özel Linki Kopyala'}</span>
                </button>

                {authToken && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleAnalyzeFile(slugFile, 'summary')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-300 whitespace-nowrap shrink-0 transition"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>AI Özetle</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewFile(slugFile)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 transition"
                    >
                      <Pencil className="h-4 w-4" />
                      <span>Düzenle</span>
                    </button>
                  </>
                )}

                <a
                  href={slugDownloadUrl}
                  download={slugFile.fileName}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-extrabold text-white whitespace-nowrap shrink-0 transition"
                >
                  <Download className="h-4 w-4" />
                  <span>İndir</span>
                </a>
              </div>
            </div>

            {/* Inline Content Preview */}
            <div className="space-y-3">
              {slugFile.category === 'pdf' && (
                <iframe
                  src={slugInlineUrl}
                  title={slugFile.fileName}
                  className="w-full h-[70vh] rounded-2xl border border-slate-200 bg-white dark:border-slate-700"
                />
              )}

              {slugFile.category === 'image' && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950 flex justify-center">
                  <img
                    src={slugInlineUrl}
                    alt={slugFile.fileName}
                    className="max-h-[70vh] rounded-xl object-contain"
                  />
                </div>
              )}

              {slugFile.category === 'audio' && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40 space-y-2">
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300">Ses Kaydı Oynatıcısı</div>
                  <audio controls src={slugInlineUrl} className="w-full" />
                </div>
              )}

              {(slugFile.category === 'word' || slugPreviewText) && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-950/60 space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Doküman Metni Önizlemesi
                  </div>
                  {slugPreviewText ? (
                    <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800 dark:text-slate-200 font-medium">
                      {slugPreviewText}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">
                      Bu Word belgesinin önizleme metni çıkarılamadı; yukarıdaki İndir düğmesiyle dosyanın aslını açabilirsiniz.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : null}

        {/* Shared Modals stay active even inside Slug Detail View */}
        {previewFile && authToken && (
          <FileViewerEditorModal
            file={previewFile}
            authToken={authToken}
            selectedModel={selectedModel}
            subjectOptions={SUBJECT_OPTIONS}
            getFileContentUrl={getFileContentUrl}
            fetchJsonWithRetry={fetchJsonWithRetry}
            onClose={() => setPreviewFile(null)}
            onFileUpdated={(updated) => {
              setPreviewFile(updated);
              setSlugFile(updated);
              setFiles((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
            }}
            onAnalyze={(target, mode) => handleAnalyzeFile(target, mode)}
            showToast={showToast}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white">
              <FolderOpen className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Ders Dosyaları & Çalışma Arşivi
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                Yüklenen her dosyaya ders ve adına özel kalıcı adres (ör. /dosyalar/turkce/konusma-sinavi-icin-ornek-metin/) atanır; ister yalnızca kendine özel sakla ister tüm öğrencilere açık paylaş.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 dark:border-slate-800 shrink-0">
            <div className="text-right">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Toplam Dosya</div>
              <div className="text-xl font-black text-slate-900 dark:text-white tabular-nums">{stats.total}</div>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
            <div className="text-right">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Kullanılan Alan</div>
              <div className="text-xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums">
                {formatBytes(stats.totalBytes)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Confirmation Banner showing Assigned Custom Slug URL */}
      {justUploadedFile && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="text-xs font-extrabold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>“{justUploadedFile.fileName}” için özel URL oluşturuldu:</span>
            </div>
            <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 break-all">
              {window.location.origin}{getFileCustomPath(justUploadedFile)}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => copyCustomUrl(justUploadedFile)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 border border-emerald-200 hover:bg-emerald-100 dark:bg-slate-900 dark:text-emerald-300 dark:border-emerald-800 whitespace-nowrap shrink-0"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Linki Kopyala</span>
            </button>
            <button
              type="button"
              onClick={() => navigateToPath(getFileCustomPath(justUploadedFile), 'files')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white whitespace-nowrap shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Özel Sayfaya Git</span>
            </button>
          </div>
        </div>
      )}

      {/* Upload Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {!authToken ? (
          <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-center space-y-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
              <UploadCloud className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Kendi Dosyalarını Yükle & Özel URL Oluştur
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Sağdaki herkese açık ders dosyalarını giriş yapmadan görüntüleyebilir ve indirebilirsin. Kendi PDF, Word, görsel veya ses dosyanı yükleyip özel link almak için hesabına giriş yap.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 text-xs font-extrabold text-white transition"
              >
                Giriş Yap
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('role_select')}
                className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
              >
                Ücretsiz Üye Ol
              </button>
            </div>
          </div>
        ) : (
        <form
          onSubmit={handleUploadSubmit}
          className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FolderPlus className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
              <span>Yeni Dosya Yükle</span>
            </h2>
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 tabular-nums">Maks. 10 MB</span>
          </div>

          {/* Drag & Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const f = e.dataTransfer.files?.[0];
              if (f) validateAndStageFile(f);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition ${
              isDragging
                ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30'
                : selectedFile
                ? 'border-emerald-400 bg-emerald-50/40 dark:border-emerald-700 dark:bg-emerald-950/20'
                : 'border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/40'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,image/*,audio/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) validateAndStageFile(f);
              }}
              className="hidden"
            />
            {selectedFile ? (
              <div className="space-y-1">
                <CheckCircle2 className="h-7 w-7 text-emerald-600 dark:text-emerald-400 mx-auto" />
                <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate px-2">
                  {selectedFile.name}
                </div>
                <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums">
                  {formatBytes(selectedFile.size)} • Değiştirmek için tıklayın
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <UploadCloud className="h-8 w-8 text-indigo-600 dark:text-indigo-400 mx-auto" />
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Dosyanızı buraya sürükleyin veya seçin
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  PDF, Word (.doc/.docx), Görsel (PNG/JPG/WEBP) ve Ses (MP3/WAV/M4A)
                </div>
              </div>
            )}
          </div>

          {uploadError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* Metadata Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                Ders (5. Sınıf Maarif)
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {SUBJECT_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                Tema / Ünite (İsteğe bağlı)
              </label>
              <input
                type="text"
                value={unitTitle}
                onChange={(e) => setUnitTitle(e.target.value)}
                placeholder="Örn: 1. Tema Geometrik Şekiller"
                maxLength={120}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
              Kısa Not / Açıklama
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Örn: 1. Dönem 1. Yazılı tekrar notum"
              maxLength={240}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            />
          </div>

          {/* Visibility Selector */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400">
              Görünürlük Seçeneği
            </label>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setUploadVisibility('private')}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold whitespace-nowrap transition ${
                  uploadVisibility === 'private'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Lock className="h-3.5 w-3.5 shrink-0" />
                <span>Özel (Sadece Ben)</span>
              </button>
              <button
                type="button"
                onClick={() => setUploadVisibility('public')}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold whitespace-nowrap transition ${
                  uploadVisibility === 'public'
                    ? 'bg-white text-emerald-700 shadow-sm dark:bg-slate-700 dark:text-emerald-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Globe className="h-3.5 w-3.5 shrink-0" />
                <span>Herkese Açık</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {uploadVisibility === 'public'
                ? 'Tüm kullanıcıların Dosyalar bölümünde görünür. Başkalarının düzenlemeleri yalnızca kendi hesaplarına kaydedilir.'
                : 'Bu dosyayı yalnızca kendi hesabın görebilir ve düzenleyebilir.'}
            </p>
          </div>

          <button
            type="submit"
            disabled={isUploading || !selectedFile}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 py-2.5 text-xs font-extrabold text-white transition whitespace-nowrap"
          >
            {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
            <span>{isUploading ? 'Veritabanına Kaydediliyor...' : 'Dosyayı Arşive Kaydet (+20 XP)'}</span>
          </button>
        </form>
        )}

        {/* File Archive List */}
        <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            {/* Search & Subject Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Dosya adı, ünite veya notlarda ara..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="all">Tüm Dersler</option>
                {SUBJECT_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Scope Tabs (All / Mine / Public) */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                {(
                  authToken
                    ? [
                        { id: 'all', label: `Tümü (${stats.total})` },
                        { id: 'mine', label: `Benim Dosyalarım (${stats.mine})` },
                        { id: 'public', label: `Herkese Açık (${stats.publicCount})` },
                      ]
                    : [{ id: 'public', label: `Herkese Açık Paylaşılanlar (${stats.publicCount})` }]
                ).map((sTab) => (
                  <button
                    key={sTab.id}
                    type="button"
                    onClick={() => setScopeFilter(sTab.id as ScopeFilter)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold tabular-nums whitespace-nowrap shrink-0 transition ${
                      (authToken ? scopeFilter : 'public') === sTab.id
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {sTab.label}
                  </button>
                ))}
              </div>

              {/* Category Tabs */}
              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: 'all', label: `Tüm Türler` },
                    { id: 'pdf', label: `PDF (${stats.pdf})` },
                    { id: 'word', label: `Word (${stats.word})` },
                    { id: 'image', label: `Görsel (${stats.image})` },
                    { id: 'audio', label: `Ses (${stats.audio})` },
                  ] as { id: CategoryFilter; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategoryFilter(tab.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-bold tabular-nums whitespace-nowrap shrink-0 transition ${
                      categoryFilter === tab.id
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* File Items */}
            {isLoading ? (
              <div className="py-12 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
                <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
                <span>Dosya arşivi yükleniyor...</span>
              </div>
            ) : filteredFiles.length === 0 ? (
              <div className="py-12 text-center space-y-2 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                <FolderOpen className="h-8 w-8 text-slate-400 mx-auto" />
                <div className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  {files.length === 0 ? 'Henüz yüklenmiş bir dosya yok' : 'Filtreye uygun dosya bulunamadı'}
                </div>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {authToken
                    ? 'Soldaki yükleme alanından PDF, Word, görsel veya ses kaydını özel ya da herkese açık olarak ekleyebilirsin.'
                    : 'Henüz herkese açık paylaşılmış bir dosya bulunmuyor.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[820px] overflow-y-auto pr-1">
                {filteredFiles.map((file) => {
                  const isOwner = file.isOwner !== false;
                  const isPublic = file.visibility === 'public';
                  const customPath = getFileCustomPath(file);
                  const downloadHref = authToken
                    ? getFileContentUrl(file.id, true)
                    : getSlugContentUrl(
                        file.subjectSlug || subjectToSlug(file.subject),
                        file.fileSlug || slugifyTR(file.fileName.replace(/\.[^.]+$/, '')) || file.id,
                        true
                      );

                  return (
                    <div
                      key={file.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
                          {renderCategoryIcon(file.category)}
                        </div>
                        <div className="min-w-0">
                          <a
                            href={customPath}
                            onClick={(e) => {
                              e.preventDefault();
                              if (authToken) {
                                setPreviewFile(file);
                              } else {
                                navigateToPath(customPath, 'files');
                              }
                            }}
                            className="text-left text-sm font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 truncate block max-w-full"
                          >
                            {file.fileName}
                          </a>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-indigo-600 dark:text-indigo-400">{file.subject}</span>
                            {file.unitTitle && (
                              <>
                                <span>·</span>
                                <span className="truncate max-w-[160px]">{file.unitTitle}</span>
                              </>
                            )}
                            <span>·</span>
                            <span className="tabular-nums">{formatBytes(file.sizeBytes)}</span>
                            <span>·</span>
                            <span className="tabular-nums">{formatDateTR(file.updatedAt || file.createdAt)}</span>
                            <span>·</span>
                            {isPublic ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                                <Globe className="h-3 w-3 shrink-0" />
                                <span>
                                  Herkese Açık{!isOwner && file.ownerName ? ` · Paylaşan: ${file.ownerName}` : ''}
                                </span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-400">
                                <Lock className="h-3 w-3 shrink-0" />
                                <span>Özel</span>
                              </span>
                            )}
                            {file.isEdited && (
                              <>
                                <span>·</span>
                                <span className="font-semibold text-indigo-700 dark:text-indigo-400">
                                  Düzenlendi (Hesabına Özel)
                                </span>
                              </>
                            )}
                          </div>
                          {file.description && (
                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                              {file.description}
                            </p>
                          )}
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                            <a
                              href={customPath}
                              onClick={(e) => {
                                e.preventDefault();
                                navigateToPath(customPath, 'files');
                              }}
                              className="inline-flex items-center gap-1 font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 truncate max-w-[260px] sm:max-w-[340px]"
                              title={`Özel Sayfa: ${customPath}`}
                            >
                              <Link2 className="h-3 w-3 shrink-0" />
                              <span className="truncate">{customPath}</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => copyCustomUrl(file)}
                              className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 whitespace-nowrap shrink-0"
                              title="Dosyanın özel adresini kopyala"
                            >
                              {copiedId === file.id ? (
                                <Check className="h-3 w-3 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                              <span>{copiedId === file.id ? 'Kopyalandı' : 'Linki Kopyala'}</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {authToken && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleAnalyzeFile(file, 'summary')}
                              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300 whitespace-nowrap shrink-0 transition"
                              title="Gemini ile Özetle"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                              <span>Özetle</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleAnalyzeFile(file, 'quiz')}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300 whitespace-nowrap shrink-0 transition"
                              title="Bu Dosyadan 5 Soruluk Test Çıkar"
                            >
                              <HelpCircle className="h-3.5 w-3.5" />
                              <span>5 Soru Çıkar</span>
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            if (authToken) setPreviewFile(file);
                            else navigateToPath(customPath, 'files');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0 transition"
                          title={authToken ? 'İndirmeden Tamamını Gör & Hesabında Düzenle' : 'Dosya Sayfasını Aç'}
                        >
                          {authToken ? <Pencil className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          <span>{authToken ? 'Aç & Düzenle' : 'Görüntüle'}</span>
                        </button>

                        {authToken && isOwner && (
                          <button
                            type="button"
                            disabled={togglingVisibilityId === file.id}
                            onClick={() => handleToggleVisibility(file)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:border-emerald-400 hover:text-emerald-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 whitespace-nowrap shrink-0 transition"
                            title={isPublic ? 'Özel Yap (Sadece Ben)' : 'Herkese Açık Yap'}
                          >
                            {togglingVisibilityId === file.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : isPublic ? (
                              <Lock className="h-3.5 w-3.5" />
                            ) : (
                              <Globe className="h-3.5 w-3.5" />
                            )}
                            <span>{isPublic ? 'Özel Yap' : 'Paylaş'}</span>
                          </button>
                        )}

                        <a
                          href={downloadHref}
                          download={file.fileName}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition"
                          title="İndir"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </a>

                        {authToken && isOwner &&
                          (confirmDeleteId === file.id ? (
                            <button
                              type="button"
                              onClick={() => handleDelete(file)}
                              className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-rose-700 whitespace-nowrap shrink-0 transition"
                            >
                              Onayla Sil
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(file.id)}
                              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 transition"
                              title="Sil"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rich In-App Full File Viewer & User-Scoped Editor Modal */}
      {previewFile && authToken && (
        <FileViewerEditorModal
          file={previewFile}
          authToken={authToken}
          selectedModel={selectedModel}
          subjectOptions={SUBJECT_OPTIONS}
          getFileContentUrl={getFileContentUrl}
          fetchJsonWithRetry={fetchJsonWithRetry}
          onClose={() => setPreviewFile(null)}
          onFileUpdated={(updated) => {
            setPreviewFile(updated);
            setFiles((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
            if (updated.isOwner !== false) {
              syncFileMetaToFirestore(updated, true).catch(() => {});
            }
          }}
          onAnalyze={(target, mode) => handleAnalyzeFile(target, mode)}
          showToast={showToast}
        />
      )}

      {/* AI Study Panel Modal (Gemini Summary & 5-Question Quiz from File) */}
      {aiTargetFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                    {aiTargetFile.fileName}
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {aiTargetFile.subject} • Gemini Akıllı Çalışma Modülü
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAiTargetFile(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                aria-label="Kapat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {aiLoadingMode && (
                <div className="py-12 text-center space-y-3">
                  <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mx-auto" />
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    {aiLoadingMode === 'summary'
                      ? 'Gemini dosyanı inceliyor ve özet çıkarıyor...'
                      : 'Gemini dosyanın içeriğinden 5 soruluk test hazırlıyor...'}
                  </div>
                  <p className="text-xs text-slate-500">
                    PDF, görsel, ses veya Word içeriği 5. Sınıf Maarif Modeli’ne göre analiz ediliyor.
                  </p>
                </div>
              )}

              {/* Summary Result */}
              {!aiLoadingMode && aiSummaryResult && (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/20 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-base font-black text-slate-900 dark:text-white">
                        {aiSummaryResult.summary.title}
                      </h4>
                      <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                        {aiSummaryResult.modelUsed}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {aiSummaryResult.summary.summary}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Önemli Noktalar
                    </div>
                    <ul className="space-y-1.5">
                      {aiSummaryResult.summary.keyPoints.map((kp, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-200"
                        >
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{kp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {aiSummaryResult.summary.flashcards?.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                        Bilgi Kartları (Çevirmek için tıkla)
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {aiSummaryResult.summary.flashcards.map((fc, idx) => {
                          const flipped = flippedCardIdx === idx;
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setFlippedCardIdx(flipped ? null : idx)}
                              className={`rounded-2xl border p-4 text-left transition ${
                                flipped
                                  ? 'border-emerald-400 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                                  : 'border-slate-200 bg-white hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-800/60'
                              }`}
                            >
                              <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400 mb-1">
                                <span>{flipped ? 'Cevap' : 'Soru'}</span>
                                <RotateCw className="h-3 w-3" />
                              </div>
                              <div className="text-xs font-bold text-slate-900 dark:text-white leading-relaxed">
                                {flipped ? fc.back : fc.front}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                    <Lightbulb className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                    <div>
                      <strong>Akılda Tut:</strong> {aiSummaryResult.summary.memoryTip}
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => handleAnalyzeFile(aiTargetFile, 'quiz')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-bold text-white"
                    >
                      <HelpCircle className="h-4 w-4" />
                      <span>Bu Dosyadan 5 Soruluk Test Çıkar</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Quiz Result */}
              {!aiLoadingMode && aiQuizResult && (
                <div>
                  {quizFinished ? (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center dark:border-emerald-900/50 dark:bg-emerald-950/30 space-y-3">
                      <div className="text-lg font-black text-slate-900 dark:text-white">
                        Dosya Testi Tamamlandı!
                      </div>
                      <div className="text-2xl font-black text-emerald-700 dark:text-emerald-300 tabular-nums">
                        {aiQuizResult.quiz.questions.reduce(
                          (acc, q, i) => (quizSelectedOpt[i] === q.correctAnswer ? acc + 1 : acc),
                          0
                        )}{' '}
                        / {aiQuizResult.quiz.questions.length} Doğru
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Varsa yanlış yaptığın sorular Akıllı Hata Defterine otomatik eklendi.
                      </p>
                      <button
                        type="button"
                        onClick={() => setAiTargetFile(null)}
                        className="rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-2 text-xs font-bold"
                      >
                        Arşive Dön
                      </button>
                    </div>
                  ) : (
                    (() => {
                      const q = aiQuizResult.quiz.questions[quizIdx];
                      if (!q) return null;
                      return (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between text-xs font-bold text-slate-500 tabular-nums">
                            <span>
                              Soru {quizIdx + 1} / {aiQuizResult.quiz.questions.length}
                            </span>
                            <span>{aiQuizResult.quiz.title}</span>
                          </div>
                          <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                            {q.question}
                          </div>
                          <div className="space-y-2">
                            {q.options.map((opt, oIdx) => {
                              const letters = ['A', 'B', 'C', 'D'];
                              const isSelected = quizSelectedOpt[quizIdx] === oIdx;
                              const isCorrect = oIdx === q.correctAnswer;
                              let style =
                                'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';
                              if (quizShowExp) {
                                if (isCorrect)
                                  style =
                                    'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold dark:bg-emerald-950/60 dark:text-emerald-200';
                                else if (isSelected)
                                  style =
                                    'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200';
                              }
                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  disabled={quizShowExp}
                                  onClick={() => handleFileQuizOption(oIdx)}
                                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left text-xs sm:text-sm transition ${style}`}
                                >
                                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white dark:bg-slate-700 font-bold text-xs">
                                    {letters[oIdx]}
                                  </span>
                                  <span className="flex-1">{opt}</span>
                                  {quizShowExp && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                                  {quizShowExp && isSelected && !isCorrect && (
                                    <XCircle className="h-4 w-4 text-rose-600" />
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {quizShowExp && (
                            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-slate-700 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-slate-200">
                              <strong>Çözüm Açıklaması:</strong> {q.explanation}
                            </div>
                          )}

                          <div className="flex justify-end pt-2">
                            {quizShowExp && (
                              <button
                                type="button"
                                onClick={handleFileQuizNext}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2 text-xs font-bold text-white"
                              >
                                <span>
                                  {quizIdx === aiQuizResult.quiz.questions.length - 1 ? 'Testi Bitir' : 'Sonraki Soru'}
                                </span>
                                <ArrowRight className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })()
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
