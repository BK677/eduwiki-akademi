import React, { useState, useEffect, useCallback } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { useApp } from '../../context/AppContext';
import {
  initGoogleAuth,
  signInWithGoogleReal,
  getCachedAccessToken,
  clearCachedAccessToken,
} from '../../services/googleAuthService';
import {
  ClassroomCourse,
  ClassroomAnnouncement,
  ClassroomMaterial,
  listCourses,
  listAnnouncements,
} from '../../services/googleClassroomService';
import {
  Megaphone,
  RefreshCw,
  ExternalLink,
  FileText,
  Youtube,
  Link as LinkIcon,
  ClipboardList,
  GraduationCap,
  ChevronRight,
  AlertTriangle,
  Loader2,
  BookOpen,
} from 'lucide-react';

interface AggregatedAnnouncement {
  id: string;
  courseId: string;
  courseName: string;
  courseSection?: string;
  text: string;
  materials?: ClassroomMaterial[];
  creationTime?: string;
  updateTime?: string;
  alternateLink?: string;
}

function formatAnnouncementDate(iso?: string): string {
  if (!iso) return 'Güncel';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Güncel';
  const diffMs = Date.now() - d.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  if (diffHours < 1) {
    const diffMins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
    return `${diffMins} dk önce`;
  }
  if (diffHours < 24) {
    return `${diffHours} saat önce`;
  }
  return d.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function renderMaterialChip(mat: ClassroomMaterial, idx: number) {
  if (mat.driveFile?.driveFile) {
    const df = mat.driveFile.driveFile;
    return (
      <a
        key={idx}
        href={df.alternateLink || '#'}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
      >
        <FileText className="h-3.5 w-3.5 text-blue-600 shrink-0" />
        <span className="max-w-[160px] truncate">{df.title}</span>
      </a>
    );
  }
  if (mat.youtubeVideo) {
    const yt = mat.youtubeVideo;
    return (
      <a
        key={idx}
        href={yt.alternateLink || `https://www.youtube.com/watch?v=${yt.id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-red-400 hover:text-red-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
      >
        <Youtube className="h-3.5 w-3.5 text-red-600 shrink-0" />
        <span className="max-w-[160px] truncate">{yt.title}</span>
      </a>
    );
  }
  if (mat.link) {
    return (
      <a
        key={idx}
        href={mat.link.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
      >
        <LinkIcon className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
        <span className="max-w-[160px] truncate">{mat.link.title || mat.link.url}</span>
      </a>
    );
  }
  if (mat.form) {
    return (
      <a
        key={idx}
        href={mat.form.formUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-purple-400 hover:text-purple-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
      >
        <ClipboardList className="h-3.5 w-3.5 text-purple-600 shrink-0" />
        <span className="max-w-[160px] truncate">{mat.form.title || 'Google Form'}</span>
      </a>
    );
  }
  return null;
}

export const ClassroomAnnouncementsWidget: React.FC = () => {
  const { setActiveTab, showToast } = useApp();

  const [googleUser, setGoogleUser] = useState<FirebaseUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() => getCachedAccessToken());
  const [isConnecting, setIsConnecting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [courses, setCourses] = useState<ClassroomCourse[]>([]);
  const [announcements, setAnnouncements] = useState<AggregatedAnnouncement[]>([]);
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('all');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const fetchAllAnnouncements = useCallback(async (token: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const allCourses = await listCourses(token);
      const activeCourses = allCourses.filter((c) => c.courseState !== 'ARCHIVED');
      const targetCourses = (activeCourses.length > 0 ? activeCourses : allCourses).slice(0, 8);
      setCourses(targetCourses);

      if (targetCourses.length === 0) {
        setAnnouncements([]);
        return;
      }

      const settled = await Promise.allSettled(
        targetCourses.map(async (course) => {
          const list = await listAnnouncements(token, course.id);
          return list.map(
            (ann: ClassroomAnnouncement): AggregatedAnnouncement => ({
              id: ann.id,
              courseId: course.id,
              courseName: course.name,
              courseSection: course.section,
              text: ann.text,
              materials: ann.materials,
              creationTime: ann.creationTime,
              updateTime: ann.updateTime,
              alternateLink: ann.alternateLink,
            })
          );
        })
      );

      const merged: AggregatedAnnouncement[] = [];
      for (const res of settled) {
        if (res.status === 'fulfilled') {
          merged.push(...res.value);
        } else {
          const reason = res.reason as any;
          if (reason?.code === 'CLASSROOM_AUTH_EXPIRED') {
            clearCachedAccessToken();
            setAccessToken(null);
            setErrorMsg('Google Classroom oturumunuzun süresi doldu. Lütfen yeniden bağlanın.');
            return;
          }
        }
      }

      merged.sort((a, b) => {
        const ta = new Date(a.updateTime || a.creationTime || 0).getTime();
        const tb = new Date(b.updateTime || b.creationTime || 0).getTime();
        return tb - ta;
      });

      setAnnouncements(merged);
    } catch (err: any) {
      if (err?.code === 'CLASSROOM_AUTH_EXPIRED') {
        clearCachedAccessToken();
        setAccessToken(null);
        setErrorMsg('Google Classroom oturumunuzun süresi doldu. Lütfen yeniden bağlanın.');
      } else {
        setErrorMsg(err?.message || 'Google Classroom duyuruları yüklenemedi.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = initGoogleAuth((u, tok) => {
      setGoogleUser(u);
      setAccessToken(tok);
      if (tok) {
        fetchAllAnnouncements(tok);
      }
    });
    return () => {
      unsub();
    };
  }, [fetchAllAnnouncements]);

  const handleGoogleSignIn = async () => {
    setIsConnecting(true);
    setErrorMsg(null);
    try {
      const { firebaseUser, accessToken: newTok } = await signInWithGoogleReal();
      setGoogleUser(firebaseUser);
      setAccessToken(newTok);
      if (newTok) {
        showToast('Google Classroom bağlantısı kuruldu, güncel duyurular getiriliyor.', 'success');
        await fetchAllAnnouncements(newTok);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Google ile bağlantı kurulamadı.');
    } finally {
      setIsConnecting(false);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const visibleAnnouncements =
    selectedCourseFilter === 'all'
      ? announcements.slice(0, 6)
      : announcements.filter((a) => a.courseId === selectedCourseFilter).slice(0, 6);

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900">
            <Megaphone className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
                Google Classroom Güncel Duyurular
              </h2>
              {accessToken && (
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {announcements.length} duyuru
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {accessToken
                ? `${courses.length} aktif sınıftan en yeni öğretmen duyuruları ve ekli materyaller`
                : 'Sınıflarınızdaki öğretmen duyurularını ve ders materyallerini doğrudan özet ekranında takip edin.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {accessToken && courses.length > 0 && (
            <select
              value={selectedCourseFilter}
              onChange={(e) => setSelectedCourseFilter(e.target.value)}
              aria-label="Sınıf filtresi"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="all">Tüm Sınıflar ({courses.length})</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}

          {accessToken && (
            <button
              type="button"
              onClick={() => fetchAllAnnouncements(accessToken)}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Yenile</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('google-classroom')}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs font-bold text-white dark:bg-emerald-600 dark:hover:bg-emerald-700 transition"
          >
            <span>Sınıflara Git</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          {accessToken && (
            <button
              type="button"
              onClick={() => fetchAllAnnouncements(accessToken)}
              className="font-bold underline shrink-0"
            >
              Tekrar Dene
            </button>
          )}
        </div>
      )}

      {/* Body States */}
      {!accessToken ? (
        <div className="mt-4 flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-emerald-600 dark:bg-slate-900 dark:border-slate-700">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Google Classroom Hesabını Bağla
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 max-w-xl">
                {googleUser?.email
                  ? `${googleUser.email} oturumu için canlı duyuruları çekmek adına Google Classroom erişimini onaylayın.`
                  : 'Öğretmenlerinizin paylaştığı yazılı duyurularını, ödev hatırlatmalarını ve ders dokümanlarını tek listede görmek için Google ile giriş yapın.'}
              </p>
            </div>
          </div>

          {/* Official Google Sign-In Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isConnecting}
            className="inline-flex items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 shadow-2xs hover:bg-slate-50 disabled:opacity-60 transition shrink-0"
          >
            {isConnecting ? (
              <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
            ) : (
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            )}
            <span>{isConnecting ? 'Bağlanılıyor...' : 'Sign in with Google'}</span>
          </button>
        </div>
      ) : isLoading && announcements.length === 0 ? (
        <div className="mt-4 space-y-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <div className="h-3 w-40 rounded bg-slate-200 dark:bg-slate-700 mb-2.5" />
              <div className="h-3.5 w-full rounded bg-slate-200 dark:bg-slate-700 mb-1.5" />
              <div className="h-3.5 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
            </div>
          ))}
        </div>
      ) : visibleAnnouncements.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center dark:border-slate-800 dark:bg-slate-800/30">
          <BookOpen className="h-7 w-7 text-slate-400 mx-auto mb-2" />
          <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
            Henüz Yayınlanmış Duyuru Bulunmuyor
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            {courses.length === 0
              ? 'Google Classroom hesabınızda kayıtlı aktif sınıf bulunamadı.'
              : 'Seçili sınıflarda henüz öğretmen veya öğrenci duyurusu paylaşılmamış.'}
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('google-classroom')}
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
          >
            <span>Google Classroom Paneline Git</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {visibleAnnouncements.map((ann) => {
            const isExpanded = expandedIds.has(ann.id);
            const isLong = (ann.text || '').length > 210;
            const matCount = ann.materials?.length || 0;

            return (
              <article key={`${ann.courseId}_${ann.id}`} className="py-3.5 first:pt-1 last:pb-1">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  {/* Zero-pill clean metadata with dot separator */}
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {ann.courseName}
                    </span>
                    {ann.courseSection && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{ann.courseSection}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <time className="tabular-nums">
                      {formatAnnouncementDate(ann.updateTime || ann.creationTime)}
                    </time>
                    {matCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{matCount} ek</span>
                      </>
                    )}
                  </div>

                  {ann.alternateLink && (
                    <a
                      href={ann.alternateLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-400 transition shrink-0"
                    >
                      <span>Classroom'da Aç</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <p
                  className={`text-xs sm:text-[13px] text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line ${
                    !isExpanded && isLong ? 'line-clamp-3' : ''
                  }`}
                >
                  {ann.text}
                </p>

                {isLong && (
                  <button
                    type="button"
                    onClick={() => toggleExpand(ann.id)}
                    className="mt-1 text-[11px] font-bold text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    {isExpanded ? 'Daha az göster' : 'Devamını oku'}
                  </button>
                )}

                {ann.materials && ann.materials.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {ann.materials.map((m, idx) => renderMaterialChip(m, idx))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
