import React, { useState, useEffect, useCallback } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { useApp } from '../../context/AppContext';
import {
  initGoogleAuth,
  signInWithGoogleReal,
  signOutReal,
  getCachedAccessToken,
  clearCachedAccessToken,
} from '../../services/googleAuthService';
import {
  ClassroomCourse,
  ClassroomAnnouncement,
  ClassroomTopic,
  ClassroomCourseWork,
  ClassroomCourseWorkMaterial,
  ClassroomStudentSubmission,
  ClassroomParticipant,
  listCourses,
  createCourse,
  deleteCourse,
  listAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
  listTopics,
  createTopic,
  listCourseWork,
  createCourseWork,
  deleteCourseWork,
  listCourseWorkMaterials,
  listMySubmissions,
  turnInSubmission,
  listTeachers,
  listStudents,
} from '../../services/googleClassroomService';
import { DayOfWeek, Subject } from '../../types';
import {
  GraduationCap,
  RefreshCw,
  LogOut,
  Plus,
  Trash2,
  Send,
  BookOpen,
  ClipboardList,
  FolderOpen,
  Users,
  Megaphone,
  ExternalLink,
  CheckCircle2,
  Clock,
  CalendarPlus,
  AlertTriangle,
  X,
  FileText,
  Youtube,
  Link as LinkIcon,
  ShieldCheck,
  Loader2,
  FolderPlus,
} from 'lucide-react';

interface ConfirmActionState {
  title: string;
  description: string;
  confirmLabel: string;
  variant: 'danger' | 'primary';
  onConfirm: () => Promise<void>;
}

function formatDueDate(
  dueDate?: { year: number; month: number; day: number },
  dueTime?: { hours?: number; minutes?: number }
): string | null {
  if (!dueDate) return null;
  const d = new Date(
    dueDate.year,
    (dueDate.month || 1) - 1,
    dueDate.day || 1,
    dueTime?.hours ?? 23,
    dueTime?.minutes ?? 59
  );
  return d.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function guessEduWikiSubject(courseName: string): Subject {
  const lower = courseName.toLowerCase();
  if (lower.includes('mat')) return 'Matematik';
  if (lower.includes('fen')) return 'Fen Bilimleri';
  if (lower.includes('türk') || lower.includes('turk') || lower.includes('edebiyat')) return 'Türkçe & Edebiyat';
  if (lower.includes('sosyal') || lower.includes('tarih') || lower.includes('inkılap')) return 'Sosyal Bilgiler & Tarih';
  if (lower.includes('ing') || lower.includes('english')) return 'İngilizce';
  if (lower.includes('bilişim') || lower.includes('kod') || lower.includes('yazılım')) return 'Kodlama & Robotik';
  if (lower.includes('fizik')) return 'Fizik';
  if (lower.includes('kimya')) return 'Kimya';
  if (lower.includes('biyo')) return 'Biyoloji';
  return 'Matematik';
}

export const GoogleClassroomView: React.FC = () => {
  const { addWeeklyTask, addXP, showToast } = useApp();

  // Google Workspace Auth state (token strictly in memory)
  const [googleUser, setGoogleUser] = useState<FirebaseUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() => getCachedAccessToken());
  const [needsAuth, setNeedsAuth] = useState<boolean>(() => !getCachedAccessToken());
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Courses & Selected Course state
  const [courses, setCourses] = useState<ClassroomCourse[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [isLoadingCourses, setIsLoadingCourses] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Selected Course Details state
  const [courseTab, setCourseTab] = useState<'announcements' | 'coursework' | 'materials' | 'rosters'>('announcements');
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [announcements, setAnnouncements] = useState<ClassroomAnnouncement[]>([]);
  const [topics, setTopics] = useState<ClassroomTopic[]>([]);
  const [selectedTopicFilter, setSelectedTopicFilter] = useState<string>('all');
  const [courseWork, setCourseWork] = useState<ClassroomCourseWork[]>([]);
  const [materials, setMaterials] = useState<ClassroomCourseWorkMaterial[]>([]);
  const [submissionsByWork, setSubmissionsByWork] = useState<Record<string, ClassroomStudentSubmission[]>>({});
  const [teachers, setTeachers] = useState<ClassroomParticipant[]>([]);
  const [students, setStudents] = useState<ClassroomParticipant[]>([]);

  // Forms state
  const [showNewCourseForm, setShowNewCourseForm] = useState(false);
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseSection, setNewCourseSection] = useState('');
  const [newCourseRoom, setNewCourseRoom] = useState('');

  const [newAnnouncementText, setNewAnnouncementText] = useState('');

  const [showNewTopicForm, setShowNewTopicForm] = useState(false);
  const [newTopicName, setNewTopicName] = useState('');

  const [showNewWorkForm, setShowNewWorkForm] = useState(false);
  const [newWorkTitle, setNewWorkTitle] = useState('');
  const [newWorkDesc, setNewWorkDesc] = useState('');
  const [newWorkPoints, setNewWorkPoints] = useState('100');
  const [newWorkTopicId, setNewWorkTopicId] = useState('');
  const [newWorkDueDate, setNewWorkDueDate] = useState('');

  // Mandatory Confirmation Dialog state
  const [confirmAction, setConfirmAction] = useState<ConfirmActionState | null>(null);
  const [isExecutingAction, setIsExecutingAction] = useState(false);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = initGoogleAuth((fbUser, token) => {
      setGoogleUser(fbUser);
      setAccessToken(token);
      setNeedsAuth(!token);
    });
    return () => unsubscribe();
  }, []);

  const handleAuthExpired = useCallback(() => {
    clearCachedAccessToken();
    setAccessToken(null);
    setNeedsAuth(true);
    setAuthError('Google Classroom erişim süreniz doldu. Lütfen Google hesabınızla yeniden oturum açın.');
  }, []);

  const loadCoursesData = useCallback(
    async (token: string) => {
      setIsLoadingCourses(true);
      setApiError(null);
      try {
        const list = await listCourses(token);
        setCourses(list);
        if (list.length > 0) {
          setSelectedCourseId((prev) => (prev && list.some((c) => c.id === prev) ? prev : list[0].id));
        } else {
          setSelectedCourseId(null);
        }
      } catch (err: any) {
        if (err?.code === 'CLASSROOM_AUTH_EXPIRED') {
          handleAuthExpired();
        } else {
          setApiError(err?.message || 'Google Classroom sınıfları yüklenemedi.');
        }
      } finally {
        setIsLoadingCourses(false);
      }
    },
    [handleAuthExpired]
  );

  const loadCourseDetails = useCallback(
    async (token: string, courseId: string) => {
      setIsLoadingDetails(true);
      setApiError(null);
      try {
        const [annList, topicList, workList, matList, teacherList, studentList] = await Promise.all([
          listAnnouncements(token, courseId).catch(() => []),
          listTopics(token, courseId).catch(() => []),
          listCourseWork(token, courseId).catch(() => []),
          listCourseWorkMaterials(token, courseId).catch(() => []),
          listTeachers(token, courseId).catch(() => []),
          listStudents(token, courseId).catch(() => []),
        ]);

        setAnnouncements(annList);
        setTopics(topicList);
        setCourseWork(workList);
        setMaterials(matList);
        setTeachers(teacherList);
        setStudents(studentList);
        setSelectedTopicFilter('all');

        // Load student's own submission status for the first 10 coursework items
        const subMap: Record<string, ClassroomStudentSubmission[]> = {};
        await Promise.all(
          workList.slice(0, 10).map(async (cw) => {
            try {
              const subs = await listMySubmissions(token, courseId, cw.id);
              subMap[cw.id] = subs;
            } catch {
              subMap[cw.id] = [];
            }
          })
        );
        setSubmissionsByWork(subMap);
      } catch (err: any) {
        if (err?.code === 'CLASSROOM_AUTH_EXPIRED') {
          handleAuthExpired();
        } else {
          setApiError(err?.message || 'Sınıf detayları alınamadı.');
        }
      } finally {
        setIsLoadingDetails(false);
      }
    },
    [handleAuthExpired]
  );

  // Fetch courses when token becomes available
  useEffect(() => {
    if (accessToken) {
      loadCoursesData(accessToken);
    }
  }, [accessToken, loadCoursesData]);

  // Fetch details when selected course changes
  useEffect(() => {
    if (accessToken && selectedCourseId) {
      loadCourseDetails(accessToken, selectedCourseId);
    }
  }, [accessToken, selectedCourseId, loadCourseDetails]);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const result = await signInWithGoogleReal();
      if (result.accessToken) {
        setGoogleUser(result.firebaseUser);
        setAccessToken(result.accessToken);
        setNeedsAuth(false);
        showToast('Google Classroom hesabınız bağlandı!', 'success');
      } else {
        setAuthError('Google erişim anahtarı alınamadı. Lütfen izinleri onaylayarak tekrar deneyin.');
      }
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Giriş penceresi kapatıldı. Bağlanmak için yeniden deneyebilirsiniz.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Tarayıcınız açılır pencereyi engelledi. Lütfen bu site için açılır pencerelere izin verin.');
      } else {
        setAuthError(err?.message || 'Google ile giriş sırasında bir hata oluştu.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleDisconnect = async () => {
    await signOutReal();
    setGoogleUser(null);
    setAccessToken(null);
    setNeedsAuth(true);
    setCourses([]);
    setSelectedCourseId(null);
    showToast('Google Classroom bağlantısı kesildi.', 'info');
  };

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) || null;

  const runConfirmedAction = async () => {
    if (!confirmAction) return;
    setIsExecutingAction(true);
    try {
      await confirmAction.onConfirm();
      setConfirmAction(null);
    } catch (err: any) {
      if (err?.code === 'CLASSROOM_AUTH_EXPIRED') {
        setConfirmAction(null);
        handleAuthExpired();
      } else {
        showToast(err?.message || 'İşlem gerçekleştirilemedi.', 'info');
      }
    } finally {
      setIsExecutingAction(false);
    }
  };

  // Mutating handlers (all gated behind Confirmation Modal)
  const requestCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken || !newCourseName.trim()) return;
    const name = newCourseName.trim();
    const section = newCourseSection.trim();
    const room = newCourseRoom.trim();

    setConfirmAction({
      title: 'Google Classroom Sınıfı Oluştur',
      description: `"${name}"${section ? ` (${section})` : ''} adlı yeni sınıf Google Classroom hesabınızda oluşturulacak. Onaylıyor musunuz?`,
      confirmLabel: 'Sınıfı Oluştur',
      variant: 'primary',
      onConfirm: async () => {
        const created = await createCourse(accessToken, { name, section, room });
        setCourses((prev) => [created, ...prev]);
        setSelectedCourseId(created.id);
        setNewCourseName('');
        setNewCourseSection('');
        setNewCourseRoom('');
        setShowNewCourseForm(false);
        showToast(`"${created.name}" sınıfı Google Classroom'da oluşturuldu.`, 'success');
      },
    });
  };

  const requestDeleteCourse = (course: ClassroomCourse) => {
    if (!accessToken) return;
    setConfirmAction({
      title: 'Sınıfı Kalıcı Olarak Sil',
      description: `"${course.name}" sınıfını Google Classroom'dan kalıcı olarak silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`,
      confirmLabel: 'Sınıfı Sil',
      variant: 'danger',
      onConfirm: async () => {
        await deleteCourse(accessToken, course.id);
        setCourses((prev) => prev.filter((c) => c.id !== course.id));
        if (selectedCourseId === course.id) {
          setSelectedCourseId(null);
        }
        showToast(`"${course.name}" silindi.`, 'info');
      },
    });
  };

  const requestCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken || !selectedCourse || !newAnnouncementText.trim()) return;
    const text = newAnnouncementText.trim();

    setConfirmAction({
      title: 'Sınıf Akışında Duyuru Paylaş',
      description: `"${selectedCourse.name}" sınıfındaki tüm öğrencilerle şu duyuru paylaşılacak:\n\n"${text.slice(0, 140)}${text.length > 140 ? '...' : ''}"`,
      confirmLabel: 'Duyuruyu Paylaş',
      variant: 'primary',
      onConfirm: async () => {
        const created = await createAnnouncement(accessToken, selectedCourse.id, text);
        setAnnouncements((prev) => [created, ...prev]);
        setNewAnnouncementText('');
        showToast('Duyuru Google Classroom akışında yayınlandı.', 'success');
      },
    });
  };

  const requestDeleteAnnouncement = (ann: ClassroomAnnouncement) => {
    if (!accessToken || !selectedCourse) return;
    setConfirmAction({
      title: 'Duyuruyu Sil',
      description: `"${ann.text.slice(0, 90)}${ann.text.length > 90 ? '...' : ''}" duyurusunu Google Classroom'dan silmek istiyor musunuz?`,
      confirmLabel: 'Duyuruyu Sil',
      variant: 'danger',
      onConfirm: async () => {
        await deleteAnnouncement(accessToken, selectedCourse.id, ann.id);
        setAnnouncements((prev) => prev.filter((a) => a.id !== ann.id));
        showToast('Duyuru silindi.', 'info');
      },
    });
  };

  const requestCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken || !selectedCourse || !newTopicName.trim()) return;
    const topicName = newTopicName.trim();

    setConfirmAction({
      title: 'Yeni Konu Başlığı Oluştur',
      description: `"${selectedCourse.name}" sınıfına "${topicName}" konusu eklenecek. Onaylıyor musunuz?`,
      confirmLabel: 'Konuyu Ekle',
      variant: 'primary',
      onConfirm: async () => {
        const created = await createTopic(accessToken, selectedCourse.id, topicName);
        setTopics((prev) => [...prev, created]);
        setNewTopicName('');
        setShowNewTopicForm(false);
        showToast(`"${created.name}" konusu eklendi.`, 'success');
      },
    });
  };

  const requestCreateCourseWork = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken || !selectedCourse || !newWorkTitle.trim()) return;
    const title = newWorkTitle.trim();
    const description = newWorkDesc.trim();
    const maxPoints = Number(newWorkPoints) || 100;
    const topicId = newWorkTopicId || undefined;
    const dueDateStr = newWorkDueDate || undefined;

    setConfirmAction({
      title: 'Google Classroom Ödevi Oluştur',
      description: `"${selectedCourse.name}" sınıfında "${title}" (${maxPoints} puan) adlı yeni ödev yayınlanacak. Onaylıyor musunuz?`,
      confirmLabel: 'Ödevi Yayınla',
      variant: 'primary',
      onConfirm: async () => {
        const created = await createCourseWork(accessToken, selectedCourse.id, {
          title,
          description,
          maxPoints,
          topicId,
          dueDateStr,
        });
        setCourseWork((prev) => [created, ...prev]);
        setNewWorkTitle('');
        setNewWorkDesc('');
        setNewWorkDueDate('');
        setShowNewWorkForm(false);
        showToast(`"${created.title}" ödevi yayınlandı.`, 'success');
      },
    });
  };

  const requestDeleteCourseWork = (cw: ClassroomCourseWork) => {
    if (!accessToken || !selectedCourse) return;
    setConfirmAction({
      title: 'Ödevi Sil',
      description: `"${cw.title}" ödevini ve ilişkili öğrenci gönderimlerini Google Classroom'dan kalıcı olarak silmek istiyor musunuz?`,
      confirmLabel: 'Ödevi Sil',
      variant: 'danger',
      onConfirm: async () => {
        await deleteCourseWork(accessToken, selectedCourse.id, cw.id);
        setCourseWork((prev) => prev.filter((item) => item.id !== cw.id));
        showToast(`"${cw.title}" ödevi silindi.`, 'info');
      },
    });
  };

  const requestTurnInSubmission = (cw: ClassroomCourseWork, sub: ClassroomStudentSubmission) => {
    if (!accessToken || !selectedCourse) return;
    setConfirmAction({
      title: 'Ödevi Teslim Et (Turn In)',
      description: `"${cw.title}" ödevi için gönderiminizi Google Classroom'da teslim etmek istiyor musunuz?`,
      confirmLabel: 'Ödevi Teslim Et',
      variant: 'primary',
      onConfirm: async () => {
        await turnInSubmission(accessToken, selectedCourse.id, cw.id, sub.id);
        setSubmissionsByWork((prev) => ({
          ...prev,
          [cw.id]: (prev[cw.id] || []).map((s) => (s.id === sub.id ? { ...s, state: 'TURNED_IN' } : s)),
        }));
        addXP(30, `Google Classroom ödevi teslim edildi: ${cw.title}`);
        showToast(`"${cw.title}" teslim edildi! (+30 XP)`, 'reward');
      },
    });
  };

  const handleImportWorkToSchedule = (cw: ClassroomCourseWork) => {
    const courseName = selectedCourse?.name || 'Genel';
    const subject = guessEduWikiSubject(courseName);
    const days: DayOfWeek[] = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
    let targetDay: DayOfWeek = 'Pazartesi';
    if (cw.dueDate) {
      const d = new Date(cw.dueDate.year, (cw.dueDate.month || 1) - 1, cw.dueDate.day || 1);
      targetDay = days[d.getDay()] || 'Pazartesi';
    }

    addWeeklyTask({
      day: targetDay,
      timeSlot: '18:00 - 18:45',
      subject,
      topic: `[Classroom] ${cw.title}`,
      durationMinutes: 45,
    });
    addXP(15, 'Classroom ödevini haftalık plana aktarma');
    showToast(`"${cw.title}" haftalık ders planına (${targetDay}) eklendi! (+15 XP)`, 'reward');
  };

  const renderMaterialAttachments = (items?: ClassroomCourseWorkMaterial['materials']) => {
    if (!items || items.length === 0) return null;
    return (
      <div className="flex flex-wrap gap-2 pt-2">
        {items.map((mat, idx) => {
          if (mat.driveFile?.driveFile) {
            const df = mat.driveFile.driveFile;
            return (
              <a
                key={idx}
                href={df.alternateLink || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
              >
                <FileText className="h-3.5 w-3.5 text-blue-600" />
                <span className="truncate max-w-[200px]">{df.title}</span>
                <ExternalLink className="h-3 w-3 opacity-60" />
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300 transition"
              >
                <Youtube className="h-3.5 w-3.5 text-rose-600" />
                <span className="truncate max-w-[200px]">{yt.title}</span>
                <ExternalLink className="h-3 w-3 opacity-60" />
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
              >
                <LinkIcon className="h-3.5 w-3.5 text-indigo-600" />
                <span className="truncate max-w-[200px]">{mat.link.title || mat.link.url}</span>
                <ExternalLink className="h-3 w-3 opacity-60" />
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700 hover:bg-purple-100 dark:border-purple-900/50 dark:bg-purple-950/30 dark:text-purple-300 transition"
              >
                <ClipboardList className="h-3.5 w-3.5 text-purple-600" />
                <span className="truncate max-w-[200px]">{mat.form.title || 'Google Form'}</span>
                <ExternalLink className="h-3 w-3 opacity-60" />
              </a>
            );
          }
          return null;
        })}
      </div>
    );
  };

  // =========================================================================
  // RENDER AUTH GATE IF NOT SIGNED IN / NO IN-MEMORY WORKSPACE TOKEN
  // =========================================================================
  if (needsAuth || !accessToken) {
    return (
      <div className="space-y-6 pb-10">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg">
              <GraduationCap className="h-9 w-9" />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Google Workspace • Google Classroom Entegrasyonu</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                Google Classroom Sınıflarınızı Bağlayın
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Google hesabınızla güvenli oturum açarak gerçek Google Classroom sınıflarınızı, duyurularınızı,
                ödevlerinizi ve ders materyallerinizi doğrudan EduWiki Akademi içinden yönetebilir; ödevlerinizi tek tıkla
                haftalık ders planınıza aktarabilirsiniz.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                <Megaphone className="h-5 w-5 text-emerald-600 mb-2" />
                <div className="text-xs font-bold text-slate-900 dark:text-white">Sınıf Akışı & Duyurular</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Öğretmen duyurularını görüntüleyin veya sınıf akışında yeni duyuru paylaşın.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                <ClipboardList className="h-5 w-5 text-blue-600 mb-2" />
                <div className="text-xs font-bold text-slate-900 dark:text-white">Ödevler & Teslim</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Ödevleri görüntüleyin, teslim edin veya EduWiki haftalık planlayıcıya aktarın.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                <Users className="h-5 w-5 text-purple-600 mb-2" />
                <div className="text-xs font-bold text-slate-900 dark:text-white">Materyaller & Kişiler</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Drive, YouTube materyallerine ve sınıf öğretmen/öğrenci listesine erişin.
                </p>
              </div>
            </div>

            {authError && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                {authError}
              </div>
            )}

            {/* Official Google Sign-In Material Button */}
            <div className="flex flex-col items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isLoggingIn}
                className="gsi-material-button inline-flex items-center justify-center rounded-full border border-[#747775] bg-white px-5 py-2.5 text-sm font-medium text-[#1f1f1f] shadow-sm transition hover:bg-[#f8f9fa] hover:shadow-md active:bg-[#eeeeee] disabled:opacity-60"
              >
                <div className="gsi-material-button-content-wrapper flex items-center gap-3">
                  <div className="gsi-material-button-icon h-5 w-5 shrink-0">
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                      <path fill="none" d="M0 0h48v48H0z" />
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents font-semibold">
                    {isLoggingIn ? 'Bağlanıyor...' : 'Sign in with Google'}
                  </span>
                </div>
              </button>
              <span className="text-[11px] text-slate-400">
                Erişim anahtarınız güvenlik gereği yalnızca tarayıcı belleğinde tutulur ve kalıcı depolanmaz.
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Filter coursework by topic
  const filteredCourseWork =
    selectedTopicFilter === 'all'
      ? courseWork
      : courseWork.filter((cw) => cw.topicId === selectedTopicFilter);

  const getTopicName = (topicId?: string) => {
    if (!topicId) return null;
    return topics.find((t) => t.topicId === topicId)?.name || null;
  };

  return (
    <div className="space-y-5 pb-12">
      {/* TOP BAR: Connected Google Account & Actions */}
      <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  Google Classroom
                </h1>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  BAĞLI
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {googleUser?.displayName || 'Google Kullanıcısı'} ({googleUser?.email || 'Hesap aktif'})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowNewCourseForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
            >
              <Plus className="h-4 w-4" />
              <span>Yeni Sınıf</span>
            </button>

            <button
              onClick={() => {
                if (accessToken) {
                  loadCoursesData(accessToken);
                  if (selectedCourseId) loadCourseDetails(accessToken, selectedCourseId);
                }
              }}
              disabled={isLoadingCourses || isLoadingDetails}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoadingCourses || isLoadingDetails ? 'animate-spin' : ''}`} />
              <span>Yenile</span>
            </button>

            <button
              onClick={handleGoogleDisconnect}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Çıkış</span>
            </button>
          </div>
        </div>

        {/* Create New Course Form */}
        {showNewCourseForm && (
          <form
            onSubmit={requestCreateCourse}
            className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3"
          >
            <input
              type="text"
              required
              placeholder="Sınıf Adı (Örn: 5-A Matematik)"
              value={newCourseName}
              onChange={(e) => setNewCourseName(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder="Şube / Bölüm (Örn: 1. Dönem)"
              value={newCourseSection}
              onChange={(e) => setNewCourseSection(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <input
              type="text"
              placeholder="Oda / Derslik (Örn: Z-12)"
              value={newCourseRoom}
              onChange={(e) => setNewCourseRoom(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
              >
                Oluştur
              </button>
              <button
                type="button"
                onClick={() => setShowNewCourseForm(false)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              >
                İptal
              </button>
            </div>
          </form>
        )}
      </div>

      {apiError && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
          {apiError}
        </div>
      )}

      {/* MAIN GRID: Course List + Selected Course Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT COLUMN: Courses List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-emerald-600" />
                <span>Sınıflarım ({courses.length})</span>
              </h2>
            </div>

            {isLoadingCourses ? (
              <div className="py-10 text-center space-y-2">
                <Loader2 className="h-6 w-6 animate-spin text-emerald-600 mx-auto" />
                <p className="text-xs text-slate-500">Sınıflar yükleniyor...</p>
              </div>
            ) : courses.length === 0 ? (
              <div className="py-8 text-center space-y-2 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-4">
                <GraduationCap className="h-8 w-8 text-slate-300 mx-auto" />
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Henüz kayıtlı Google Classroom sınıfınız bulunmuyor.
                </p>
                <button
                  onClick={() => setShowNewCourseForm(true)}
                  className="text-xs font-bold text-emerald-600 hover:underline"
                >
                  + Yeni sınıf oluşturun
                </button>
              </div>
            ) : (
              <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
                {courses.map((course) => {
                  const isSelected = course.id === selectedCourseId;
                  return (
                    <div
                      key={course.id}
                      onClick={() => setSelectedCourseId(course.id)}
                      className={`cursor-pointer rounded-2xl border p-3.5 transition ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/70 dark:border-emerald-600 dark:bg-emerald-950/30'
                          : 'border-slate-200/80 bg-slate-50/50 hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {course.name}
                          </div>
                          {course.section && (
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {course.section}
                            </div>
                          )}
                        </div>
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            course.courseState === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
                              : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {course.courseState === 'ACTIVE' ? 'Aktif' : course.courseState || 'Aktif'}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="tabular-nums">
                          {course.enrollmentCode ? `Kod: ${course.enrollmentCode}` : course.room || 'Classroom'}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            requestDeleteCourse(course);
                          }}
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/60 transition"
                          title="Sınıfı Sil"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Selected Course Workspace */}
        <div className="lg:col-span-8">
          {!selectedCourse ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <GraduationCap className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                Görüntülemek için soldan bir sınıf seçin
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Sınıf akışı, ödevler, ders materyalleri ve sınıf listesi burada görünecektir.
              </p>
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
              {/* Course Header Banner */}
              <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 p-5 text-white">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-black">{selectedCourse.name}</h2>
                    <p className="text-xs text-emerald-100 mt-0.5">
                      {[selectedCourse.section, selectedCourse.room, selectedCourse.enrollmentCode && `Sınıf Kodu: ${selectedCourse.enrollmentCode}`]
                        .filter(Boolean)
                        .join(' • ') || 'Google Classroom Sınıfı'}
                    </p>
                  </div>
                  {selectedCourse.alternateLink && (
                    <a
                      href={selectedCourse.alternateLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/25 transition"
                    >
                      <span>Classroom&apos;da Aç</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                {/* Course Tabs */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {[
                    { id: 'announcements', label: `Akış (${announcements.length})`, icon: Megaphone },
                    { id: 'coursework', label: `Ödevler (${courseWork.length})`, icon: ClipboardList },
                    { id: 'materials', label: `Materyaller (${materials.length})`, icon: FolderOpen },
                    { id: 'rosters', label: `Kişiler (${teachers.length + students.length})`, icon: Users },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = courseTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setCourseTab(tab.id as any)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                          active
                            ? 'bg-white text-emerald-700 shadow-sm'
                            : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Course Content Body */}
              <div className="p-5">
                {isLoadingDetails ? (
                  <div className="py-12 text-center space-y-2">
                    <Loader2 className="h-7 w-7 animate-spin text-emerald-600 mx-auto" />
                    <p className="text-xs text-slate-500">Sınıf verileri senkronize ediliyor...</p>
                  </div>
                ) : (
                  <>
                    {/* TAB 1: ANNOUNCEMENTS */}
                    {courseTab === 'announcements' && (
                      <div className="space-y-4">
                        <form onSubmit={requestCreateAnnouncement} className="space-y-2.5">
                          <textarea
                            rows={2}
                            placeholder="Sınıf akışında yeni bir duyuru paylaşın..."
                            value={newAnnouncementText}
                            onChange={(e) => setNewAnnouncementText(e.target.value)}
                            className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs sm:text-sm text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                          />
                          <div className="flex justify-end">
                            <button
                              type="submit"
                              disabled={!newAnnouncementText.trim()}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-40 transition"
                            >
                              <Send className="h-3.5 w-3.5" />
                              <span>Duyuru Yayınla</span>
                            </button>
                          </div>
                        </form>

                        {announcements.length === 0 ? (
                          <div className="py-10 text-center text-xs text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                            Bu sınıfta henüz duyuru bulunmuyor.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {announcements.map((ann) => (
                              <div
                                key={ann.id}
                                className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="space-y-1 flex-1">
                                    <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                                      {ann.text}
                                    </p>
                                    {ann.creationTime && (
                                      <div className="text-[11px] text-slate-400">
                                        {new Date(ann.creationTime).toLocaleString('tr-TR')}
                                      </div>
                                    )}
                                  </div>
                                  <button
                                    onClick={() => requestDeleteAnnouncement(ann)}
                                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/60 transition"
                                    title="Duyuruyu Sil"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                                {renderMaterialAttachments(ann.materials)}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* TAB 2: COURSEWORK & TOPICS */}
                    {courseTab === 'coursework' && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              onClick={() => setSelectedTopicFilter('all')}
                              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                                selectedTopicFilter === 'all'
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                              }`}
                            >
                              Tümü ({courseWork.length})
                            </button>
                            {topics.map((t) => (
                              <button
                                key={t.topicId}
                                onClick={() => setSelectedTopicFilter(t.topicId)}
                                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                                  selectedTopicFilter === t.topicId
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                                }`}
                              >
                                {t.name}
                              </button>
                            ))}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setShowNewTopicForm((v) => !v)}
                              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                              <FolderPlus className="h-3.5 w-3.5" />
                              <span>Konu Ekle</span>
                            </button>
                            <button
                              onClick={() => setShowNewWorkForm((v) => !v)}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Yeni Ödev</span>
                            </button>
                          </div>
                        </div>

                        {showNewTopicForm && (
                          <form
                            onSubmit={requestCreateTopic}
                            className="flex gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50"
                          >
                            <input
                              type="text"
                              required
                              placeholder="Konu başlığı (Örn: 1. Tema Geometrik Şekiller)"
                              value={newTopicName}
                              onChange={(e) => setNewTopicName(e.target.value)}
                              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                            />
                            <button
                              type="submit"
                              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                            >
                              Ekle
                            </button>
                          </form>
                        )}

                        {showNewWorkForm && (
                          <form
                            onSubmit={requestCreateCourseWork}
                            className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20"
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <input
                                type="text"
                                required
                                placeholder="Ödev Başlığı"
                                value={newWorkTitle}
                                onChange={(e) => setNewWorkTitle(e.target.value)}
                                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                              />
                              <div className="flex gap-2">
                                <input
                                  type="number"
                                  min={1}
                                  max={1000}
                                  placeholder="Puan"
                                  value={newWorkPoints}
                                  onChange={(e) => setNewWorkPoints(e.target.value)}
                                  className="w-24 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                />
                                <input
                                  type="date"
                                  value={newWorkDueDate}
                                  onChange={(e) => setNewWorkDueDate(e.target.value)}
                                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                />
                              </div>
                            </div>
                            {topics.length > 0 && (
                              <select
                                value={newWorkTopicId}
                                onChange={(e) => setNewWorkTopicId(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                              >
                                <option value="">Konu seçin (İsteğe bağlı)</option>
                                {topics.map((t) => (
                                  <option key={t.topicId} value={t.topicId}>
                                    {t.name}
                                  </option>
                                ))}
                              </select>
                            )}
                            <textarea
                              rows={2}
                              placeholder="Ödev yönergesi / açıklaması..."
                              value={newWorkDesc}
                              onChange={(e) => setNewWorkDesc(e.target.value)}
                              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setShowNewWorkForm(false)}
                                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                              >
                                İptal
                              </button>
                              <button
                                type="submit"
                                className="rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                              >
                                Ödevi Yayınla
                              </button>
                            </div>
                          </form>
                        )}

                        {filteredCourseWork.length === 0 ? (
                          <div className="py-10 text-center text-xs text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                            Bu kategoride henüz ödev bulunmuyor.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {filteredCourseWork.map((cw) => {
                              const mySub = (submissionsByWork[cw.id] || [])[0];
                              const dueLabel = formatDueDate(cw.dueDate, cw.dueTime);
                              const topicName = getTopicName(cw.topicId);
                              const isTurnedIn = mySub?.state === 'TURNED_IN' || mySub?.state === 'RETURNED';

                              return (
                                <div
                                  key={cw.id}
                                  className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40 space-y-2.5"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="space-y-1 flex-1">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                          {cw.title}
                                        </h3>
                                        {topicName && (
                                          <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                                            {topicName}
                                          </span>
                                        )}
                                        {mySub && (
                                          <span
                                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                              isTurnedIn
                                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                                : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                                            }`}
                                          >
                                            {isTurnedIn ? (
                                              <>
                                                <CheckCircle2 className="h-3 w-3" />
                                                <span>
                                                  {mySub.state === 'RETURNED' && typeof mySub.assignedGrade === 'number'
                                                    ? `Notlandırıldı: ${mySub.assignedGrade}/${cw.maxPoints ?? 100}`
                                                    : 'Teslim Edildi'}
                                                </span>
                                              </>
                                            ) : (
                                              <>
                                                <Clock className="h-3 w-3" />
                                                <span>Atandı</span>
                                              </>
                                            )}
                                          </span>
                                        )}
                                      </div>
                                      {cw.description && (
                                        <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line">
                                          {cw.description}
                                        </p>
                                      )}
                                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 tabular-nums pt-1">
                                        {typeof cw.maxPoints === 'number' && <span>🏆 {cw.maxPoints} Puan</span>}
                                        {dueLabel && <span>📅 Son Teslim: {dueLabel}</span>}
                                      </div>
                                    </div>

                                    <button
                                      onClick={() => requestDeleteCourseWork(cw)}
                                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/60 transition"
                                      title="Ödevi Sil"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>

                                  {renderMaterialAttachments(cw.materials)}

                                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
                                    <button
                                      onClick={() => handleImportWorkToSchedule(cw)}
                                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 dark:bg-amber-950/30 dark:border-amber-900/50 dark:text-amber-300 transition"
                                    >
                                      <CalendarPlus className="h-3.5 w-3.5" />
                                      <span>Haftalık Plana Ekle</span>
                                    </button>

                                    {mySub && mySub.state !== 'TURNED_IN' && mySub.state !== 'RETURNED' && (
                                      <button
                                        onClick={() => requestTurnInSubmission(cw, mySub)}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
                                      >
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                        <span>Teslim Et</span>
                                      </button>
                                    )}

                                    {cw.alternateLink && (
                                      <a
                                        href={cw.alternateLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition"
                                      >
                                        <span>Classroom&apos;da Gör</span>
                                        <ExternalLink className="h-3 w-3" />
                                      </a>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    {/* TAB 3: COURSEWORK MATERIALS */}
                    {courseTab === 'materials' && (
                      <div className="space-y-3">
                        {materials.length === 0 ? (
                          <div className="py-10 text-center text-xs text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                            Bu sınıfta paylaşılmış ders materyali bulunmuyor.
                          </div>
                        ) : (
                          materials.map((mat) => (
                            <div
                              key={mat.id}
                              className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{mat.title}</h3>
                                  {mat.description && (
                                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{mat.description}</p>
                                  )}
                                </div>
                                {mat.alternateLink && (
                                  <a
                                    href={mat.alternateLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1 shrink-0"
                                  >
                                    <span>Aç</span>
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                )}
                              </div>
                              {renderMaterialAttachments(mat.materials)}
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {/* TAB 4: ROSTERS (TEACHERS & STUDENTS) */}
                    {courseTab === 'rosters' && (
                      <div className="space-y-5">
                        <div>
                          <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
                            Öğretmenler ({teachers.length})
                          </h3>
                          {teachers.length === 0 ? (
                            <p className="text-xs text-slate-400">Öğretmen bilgisi görüntülenemiyor.</p>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {teachers.map((t) => (
                                <div
                                  key={t.userId}
                                  className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-800/40"
                                >
                                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs shrink-0 overflow-hidden">
                                    {t.profile?.photoUrl ? (
                                      <img
                                        src={
                                          t.profile.photoUrl.startsWith('//')
                                            ? `https:${t.profile.photoUrl}`
                                            : t.profile.photoUrl
                                        }
                                        alt={t.profile?.name?.fullName || 'Öğretmen'}
                                        className="h-full w-full object-cover"
                                        referrerPolicy="no-referrer"
                                      />
                                    ) : (
                                      (t.profile?.name?.fullName || 'Ö').charAt(0).toUpperCase()
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                      {t.profile?.name?.fullName || 'Öğretmen'}
                                    </div>
                                    {t.profile?.emailAddress && (
                                      <div className="text-[11px] text-slate-500 truncate">{t.profile.emailAddress}</div>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div>
                          <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
                            Öğrenciler ({students.length})
                          </h3>
                          {students.length === 0 ? (
                            <p className="text-xs text-slate-400">Öğrenci listesi görüntülenemiyor veya boş.</p>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {students.map((s) => (
                                <div
                                  key={s.userId}
                                  className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-800/40"
                                >
                                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-xs shrink-0 overflow-hidden">
                                    {s.profile?.photoUrl ? (
                                      <img
                                        src={
                                          s.profile.photoUrl.startsWith('//')
                                            ? `https:${s.profile.photoUrl}`
                                            : s.profile.photoUrl
                                        }
                                        alt={s.profile?.name?.fullName || 'Öğrenci'}
                                        className="h-full w-full object-cover"
                                        referrerPolicy="no-referrer"
                                      />
                                    ) : (
                                      (s.profile?.name?.fullName || 'Ö').charAt(0).toUpperCase()
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                      {s.profile?.name?.fullName || 'Öğrenci'}
                                    </div>
                                    {s.profile?.emailAddress && (
                                      <div className="text-[11px] text-slate-500 truncate">{s.profile.emailAddress}</div>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MANDATORY USER CONFIRMATION MODAL FOR ALL MUTATING / DESTRUCTIVE OPERATIONS */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-2xl shrink-0 ${
                    confirmAction.variant === 'danger'
                      ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                      : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                  }`}
                >
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {confirmAction.title}
                </h3>
              </div>
              <button
                onClick={() => !isExecutingAction && setConfirmAction(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">
              {confirmAction.description}
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={isExecutingAction}
                onClick={() => setConfirmAction(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                İptal
              </button>
              <button
                type="button"
                disabled={isExecutingAction}
                onClick={runConfirmedAction}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition disabled:opacity-50 ${
                  confirmAction.variant === 'danger'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {isExecutingAction && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{confirmAction.confirmLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
