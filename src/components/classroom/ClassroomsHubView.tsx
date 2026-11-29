import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { MAARIF_5_SUBJECTS } from '../../data/maarif5Data';
import { LEADERBOARD } from '../../data/mockData';
import { generateGeminiQuiz } from '../../services/geminiService';
import {
  isFirebaseSessionActive,
  createClassroomInFirestore,
  joinClassroomByCodeInFirestore,
  listUserClassroomsFromFirestore,
  fetchClassroomDetailsFromFirestore,
  createAssignmentInFirestore,
  submitAssignmentInFirestore,
  fetchLeaderboardFromFirestore,
  incrementDuelWinInFirestore,
  JoinedClassroomSummary,
  ClassroomRecord,
  ClassroomMemberRecord,
  ClassroomAssignmentRecord,
  AssignmentSubmissionRecord,
  AssignmentTargetTab,
  LeaderboardEntryRecord,
} from '../../services/firebase';
import { MathRichText } from '../MathRichText';
import {
  Users,
  Trophy,
  Swords,
  Plus,
  KeyRound,
  Copy,
  Check,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  RefreshCw,
  BookOpen,
  Award,
  Flame,
  ShieldAlert,
  Play,
  RotateCcw,
} from 'lucide-react';

type HubSubTab = 'classes' | 'league' | 'duel';

interface LocalClassData {
  summaries: JoinedClassroomSummary[];
  classrooms: Record<string, ClassroomRecord>;
  members: Record<string, ClassroomMemberRecord[]>;
  assignments: Record<string, ClassroomAssignmentRecord[]>;
  submissions: Record<string, AssignmentSubmissionRecord[]>;
}

const LOCAL_CLASSES_KEY = 'eduwiki_local_classrooms_v1';
const LOCAL_DUEL_WINS_KEY = 'eduwiki_local_duel_wins_v1';

const TARGET_TAB_LABELS: Record<AssignmentTargetTab, string> = {
  'unit-explorer': 'Maarif Üniteleri',
  'meb-exams': 'MEB Yazılı Provası',
  simulations: 'Fen & Mat Laboratuvarı',
  quiz: 'Soru & Test Merkezi',
  games: 'Eğitici Oyunlar',
};

const DUEL_OPPONENTS = [
  { id: 'opp_zeynep', name: 'Zeynep Kaya', avatar: '👩‍🎓', accuracy: 0.72, title: 'Sınıf Şampiyonu' },
  { id: 'opp_emir', name: 'Emir Demir', avatar: '👨‍🔬', accuracy: 0.62, title: 'Fen Meraklısı' },
  { id: 'opp_elif', name: 'Elif Yılmaz', avatar: '👧', accuracy: 0.52, title: 'Hızlı Yarışmacı' },
];

interface DuelQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

function loadLocalClasses(): LocalClassData {
  try {
    const raw = localStorage.getItem(LOCAL_CLASSES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        summaries: Array.isArray(parsed.summaries) ? parsed.summaries : [],
        classrooms: parsed.classrooms || {},
        members: parsed.members || {},
        assignments: parsed.assignments || {},
        submissions: parsed.submissions || {},
      };
    }
  } catch {
    // ignore storage parse failure
  }
  const starterCode = 'MA5SIN';
  return {
    summaries: [
      {
        classId: starterCode,
        title: '5/A Maarif Çalışma Sınıfı (Örnek)',
        subject: 'Matematik & Fen',
        gradeLevel: '5. Sınıf (Maarif Modeli)',
        teacherName: 'Elif Öğretmen',
        role: 'ogrenci',
      },
    ],
    classrooms: {
      [starterCode]: {
        classId: starterCode,
        teacherUid: 'demo_teacher',
        teacherName: 'Elif Öğretmen',
        title: '5/A Maarif Çalışma Sınıfı (Örnek)',
        subject: 'Matematik & Fen',
        gradeLevel: '5. Sınıf (Maarif Modeli)',
      },
    },
    members: {
      [starterCode]: [
        {
          uid: 'demo_teacher',
          classId: starterCode,
          teacherUid: 'demo_teacher',
          name: 'Elif Öğretmen',
          avatar: '👩‍🏫',
          role: 'ogretmen',
        },
        {
          uid: 'demo_peer',
          classId: starterCode,
          teacherUid: 'demo_teacher',
          name: 'Zeynep Kaya',
          avatar: '👩‍🎓',
          role: 'ogrenci',
        },
      ],
    },
    assignments: {
      [starterCode]: [
        {
          assignmentId: 'asg_demo_1',
          classId: starterCode,
          teacherUid: 'demo_teacher',
          title: 'Kesirler & Ondalık Gösterim Laboratuvarı',
          description: 'Kesir çubuklarını karşılaştırıp ondalık gösterim pratiği yapın.',
          subject: 'Matematik',
          targetTab: 'simulations',
          dueDate: 'Bu Hafta',
        },
        {
          assignmentId: 'asg_demo_2',
          classId: starterCode,
          teacherUid: 'demo_teacher',
          title: '1. Dönem Matematik Yazılı Provası',
          description: 'Açık uçlu MEB senaryo yazılı sorularını çözüp puanınızı görün.',
          subject: 'Matematik',
          targetTab: 'meb-exams',
          dueDate: 'Cuma',
        },
      ],
    },
    submissions: {},
  };
}

function saveLocalClasses(data: LocalClassData) {
  try {
    localStorage.setItem(LOCAL_CLASSES_KEY, JSON.stringify(data));
  } catch {
    // ignore quota error
  }
}

function extractFallbackDuelQuestions(subjectName: string): DuelQuestion[] {
  const matchedSubj =
    MAARIF_5_SUBJECTS.find((s) => s.name.toLowerCase() === subjectName.toLowerCase()) ||
    MAARIF_5_SUBJECTS[0];
  const collected: DuelQuestion[] = [];
  for (const unit of matchedSubj.units) {
    for (const q of unit.quiz.questions) {
      collected.push({
        id: collected.length + 1,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      });
    }
  }
  const shuffled = [...collected].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 5);
}

export const ClassroomsHubView: React.FC = () => {
  const {
    user,
    gradeLevel,
    selectedModel,
    addXP,
    showToast,
    setActiveTab,
    openAuthModal,
    addMistakeNote,
  } = useApp();

  const [subTab, setSubTab] = useState<HubSubTab>('classes');
  const firebaseActive = isFirebaseSessionActive();

  // Classrooms state
  const [classList, setClassList] = useState<JoinedClassroomSummary[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [classroomDetail, setClassroomDetail] = useState<ClassroomRecord | null>(null);
  const [members, setMembers] = useState<ClassroomMemberRecord[]>([]);
  const [assignments, setAssignments] = useState<ClassroomAssignmentRecord[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmissionRecord[]>([]);
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Create / Join forms
  const [newClassTitle, setNewClassTitle] = useState('');
  const [newClassSubject, setNewClassSubject] = useState('Matematik');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [creatingClass, setCreatingClass] = useState(false);
  const [joiningClass, setJoiningClass] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Create Assignment form
  const [showNewAssignment, setShowNewAssignment] = useState(false);
  const [asgTitle, setAsgTitle] = useState('');
  const [asgDesc, setAsgDesc] = useState('');
  const [asgSubject, setAsgSubject] = useState('Matematik');
  const [asgTargetTab, setAsgTargetTab] = useState<AssignmentTargetTab>('unit-explorer');
  const [asgDueDate, setAsgDueDate] = useState('Bu Hafta');
  const [creatingAsg, setCreatingAsg] = useState(false);
  const [submittingAsgId, setSubmittingAsgId] = useState<string | null>(null);

  // Leaderboard state
  const [leagueEntries, setLeagueEntries] = useState<LeaderboardEntryRecord[]>([]);
  const [loadingLeague, setLoadingLeague] = useState(false);
  const [localDuelWins, setLocalDuelWins] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(LOCAL_DUEL_WINS_KEY) || '0') || 0;
    } catch {
      return 0;
    }
  });

  // Duel state
  const [duelSubject, setDuelSubject] = useState('Matematik');
  const [duelOpponentIdx, setDuelOpponentIdx] = useState(0);
  const [duelPhase, setDuelPhase] = useState<'setup' | 'loading' | 'playing' | 'finished'>('setup');
  const [duelQuestions, setDuelQuestions] = useState<DuelQuestion[]>([]);
  const [duelQIdx, setDuelQIdx] = useState(0);
  const [duelTimeLeft, setDuelTimeLeft] = useState(20);
  const [duelMyScore, setDuelMyScore] = useState(0);
  const [duelOppScore, setDuelOppScore] = useState(0);
  const [duelSelectedOpt, setDuelSelectedOpt] = useState<number | null>(null);
  const [duelOppGotRight, setDuelOppGotRight] = useState<boolean | null>(null);
  const [duelWrongItems, setDuelWrongItems] = useState<DuelQuestion[]>([]);
  const [mistakesSaved, setMistakesSaved] = useState(false);
  const timerRef = useRef<number | null>(null);

  const loadClassroomsList = async () => {
    setLoadingClasses(true);
    try {
      if (firebaseActive) {
        const list = await listUserClassroomsFromFirestore();
        setClassList(list);
        if (list.length > 0 && (!selectedClassId || !list.some((c) => c.classId === selectedClassId))) {
          setSelectedClassId(list[0].classId);
        }
      } else {
        const local = loadLocalClasses();
        setClassList(local.summaries);
        if (
          local.summaries.length > 0 &&
          (!selectedClassId || !local.summaries.some((c) => c.classId === selectedClassId))
        ) {
          setSelectedClassId(local.summaries[0].classId);
        }
      }
    } catch (err: any) {
      showToast(err?.message || 'Sınıflar yüklenirken bir sorun oluştu.', 'info');
    } finally {
      setLoadingClasses(false);
    }
  };

  const loadClassDetails = async (classId: string) => {
    if (!classId) return;
    setLoadingDetails(true);
    try {
      if (firebaseActive) {
        const res = await fetchClassroomDetailsFromFirestore(classId);
        setClassroomDetail(res.classroom);
        setMembers(res.members);
        setAssignments(res.assignments);
        setSubmissions(res.submissions);
      } else {
        const local = loadLocalClasses();
        setClassroomDetail(local.classrooms[classId] || null);
        setMembers(local.members[classId] || []);
        setAssignments(local.assignments[classId] || []);
        setSubmissions(local.submissions[classId] || []);
      }
    } catch (err: any) {
      showToast(err?.message || 'Sınıf detayları alınamadı.', 'info');
    } finally {
      setLoadingDetails(false);
    }
  };

  const loadLeaderboard = async () => {
    setLoadingLeague(true);
    try {
      const cloudEntries = firebaseActive ? await fetchLeaderboardFromFirestore() : [];
      const mergedMap = new Map<string, LeaderboardEntryRecord>();

      for (const item of cloudEntries) {
        mergedMap.set(item.uid, item);
      }

      if (user) {
        const existingSelf = Array.from(mergedMap.values()).find(
          (e) => e.name === user.name && e.classGrade === (user.classGrade || '5. Sınıf (Maarif Modeli)')
        );
        const selfUid = existingSelf?.uid || user.id || 'current_user';
        mergedMap.set(selfUid, {
          uid: selfUid,
          name: user.name,
          avatar: user.avatar || '🎓',
          schoolName: user.schoolName || 'Cumhuriyet Ortaokulu',
          classGrade: user.classGrade || '5. Sınıf (Maarif Modeli)',
          xp: user.xp,
          level: user.level,
          streakDays: user.streakDays,
          duelWins: Math.max(existingSelf?.duelWins || 0, localDuelWins),
        });
      }

      if (mergedMap.size < 6) {
        for (const mock of LEADERBOARD) {
          const mockKey = `mock_${mock.id}`;
          if (!mergedMap.has(mockKey)) {
            mergedMap.set(mockKey, {
              uid: mockKey,
              name: mock.name,
              avatar: mock.avatar,
              schoolName: 'EduWiki Türkiye Ligi',
              classGrade: mock.grade,
              xp: mock.xp,
              level: Math.max(1, Math.floor(mock.xp / 200) + 1),
              streakDays: mock.streak,
              duelWins: Number(mock.id) === 1 ? 7 : Number(mock.id) === 2 ? 5 : 3,
            });
          }
        }
      }

      const sorted = Array.from(mergedMap.values()).sort((a, b) => b.xp - a.xp);
      setLeagueEntries(sorted);
    } catch {
      const fallback: LeaderboardEntryRecord[] = LEADERBOARD.map((m) => ({
        uid: `mock_${m.id}`,
        name: m.name,
        avatar: m.avatar,
        schoolName: 'EduWiki Türkiye Ligi',
        classGrade: m.grade,
        xp: m.xp,
        level: Math.max(1, Math.floor(m.xp / 200) + 1),
        streakDays: m.streak,
        duelWins: 3,
      }));
      if (user) {
        fallback.push({
          uid: user.id || 'self',
          name: user.name,
          avatar: user.avatar || '🎓',
          schoolName: user.schoolName || 'Cumhuriyet Ortaokulu',
          classGrade: user.classGrade || '5. Sınıf (Maarif Modeli)',
          xp: user.xp,
          level: user.level,
          streakDays: user.streakDays,
          duelWins: localDuelWins,
        });
      }
      setLeagueEntries(fallback.sort((a, b) => b.xp - a.xp));
    } finally {
      setLoadingLeague(false);
    }
  };

  useEffect(() => {
    loadClassroomsList();
  }, [firebaseActive]);

  useEffect(() => {
    if (selectedClassId) {
      loadClassDetails(selectedClassId);
    }
  }, [selectedClassId, firebaseActive]);

  useEffect(() => {
    if (subTab === 'league') {
      loadLeaderboard();
    }
  }, [subTab, firebaseActive, user?.xp, localDuelWins]);

  // Duel countdown timer
  useEffect(() => {
    if (duelPhase !== 'playing' || duelSelectedOpt !== null) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      return;
    }
    timerRef.current = window.setInterval(() => {
      setDuelTimeLeft((prev) => {
        if (prev <= 1) {
          handleAnswerDuelOption(-1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [duelPhase, duelQIdx, duelSelectedOpt]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    showToast(`Sınıf kodu kopyalandı: ${code}`, 'success');
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleCreateClassroom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newClassTitle.trim()) return;
    setCreatingClass(true);
    try {
      if (firebaseActive) {
        const created = await createClassroomInFirestore(user, {
          title: newClassTitle.trim(),
          subject: newClassSubject,
          gradeLevel: user.classGrade || '5. Sınıf (Maarif Modeli)',
        });
        showToast(`"${created.title}" oluşturuldu! Kod: ${created.classId}`, 'reward');
        setNewClassTitle('');
        await loadClassroomsList();
        setSelectedClassId(created.classId);
      } else {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = '';
        for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
        const local = loadLocalClasses();
        const newSummary: JoinedClassroomSummary = {
          classId: code,
          title: newClassTitle.trim(),
          subject: newClassSubject,
          gradeLevel: user.classGrade || '5. Sınıf (Maarif Modeli)',
          teacherName: user.name,
          role: 'ogretmen',
        };
        local.summaries.unshift(newSummary);
        local.classrooms[code] = {
          classId: code,
          teacherUid: user.id || 'local_user',
          teacherName: user.name,
          title: newSummary.title,
          subject: newSummary.subject,
          gradeLevel: newSummary.gradeLevel,
        };
        local.members[code] = [
          {
            uid: user.id || 'local_user',
            classId: code,
            teacherUid: user.id || 'local_user',
            name: user.name,
            avatar: user.avatar || '👨‍🏫',
            role: 'ogretmen',
          },
        ];
        local.assignments[code] = [];
        local.submissions[code] = [];
        saveLocalClasses(local);
        setNewClassTitle('');
        setClassList(local.summaries);
        setSelectedClassId(code);
        showToast(`Yerel sınıf oluşturuldu! Kod: ${code}`, 'reward');
      }
    } catch (err: any) {
      showToast(err?.message || 'Sınıf oluşturulamadı.', 'info');
    } finally {
      setCreatingClass(false);
    }
  };

  const handleJoinClassroom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !joinCodeInput.trim()) return;
    setJoiningClass(true);
    try {
      if (firebaseActive) {
        const joined = await joinClassroomByCodeInFirestore(user, joinCodeInput);
        showToast(`"${joined.title}" sınıfına katıldın!`, 'reward');
        setJoinCodeInput('');
        await loadClassroomsList();
        setSelectedClassId(joined.classId);
      } else {
        const code = joinCodeInput.trim().toUpperCase();
        const local = loadLocalClasses();
        const found = local.classrooms[code];
        if (!found) {
          showToast(
            'Yerel modda sadece bu cihazdaki sınıflar bulunabilir. Farklı cihaz sınıfları için Google ile giriş yapın.',
            'info'
          );
          return;
        }
        if (!local.summaries.some((s) => s.classId === code)) {
          local.summaries.unshift({
            classId: code,
            title: found.title,
            subject: found.subject,
            gradeLevel: found.gradeLevel,
            teacherName: found.teacherName,
            role: 'ogrenci',
          });
          saveLocalClasses(local);
        }
        setJoinCodeInput('');
        setClassList(local.summaries);
        setSelectedClassId(code);
        showToast(`"${found.title}" sınıfına katıldın!`, 'reward');
      }
    } catch (err: any) {
      showToast(err?.message || 'Sınıfa katılım başarısız oldu.', 'info');
    } finally {
      setJoiningClass(false);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassId || !asgTitle.trim()) return;
    setCreatingAsg(true);
    try {
      if (firebaseActive) {
        await createAssignmentInFirestore(selectedClassId, {
          title: asgTitle,
          description: asgDesc,
          subject: asgSubject,
          targetTab: asgTargetTab,
          dueDate: asgDueDate,
        });
      } else {
        const local = loadLocalClasses();
        const list = local.assignments[selectedClassId] || [];
        list.unshift({
          assignmentId: `asg_${Date.now()}`,
          classId: selectedClassId,
          teacherUid: user?.id || 'local_user',
          title: asgTitle.trim(),
          description: asgDesc.trim(),
          subject: asgSubject,
          targetTab: asgTargetTab,
          dueDate: asgDueDate.trim() || 'Bu Hafta',
        });
        local.assignments[selectedClassId] = list;
        saveLocalClasses(local);
      }
      setAsgTitle('');
      setAsgDesc('');
      setShowNewAssignment(false);
      await loadClassDetails(selectedClassId);
      showToast('Ödev görevi sınıfla paylaşıldı!', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Ödev eklenemedi.', 'info');
    } finally {
      setCreatingAsg(false);
    }
  };

  const handleCompleteAssignment = async (assignment: ClassroomAssignmentRecord) => {
    if (!user) return;
    setSubmittingAsgId(assignment.assignmentId);
    try {
      if (firebaseActive) {
        await submitAssignmentInFirestore(
          assignment.classId,
          assignment.assignmentId,
          assignment.teacherUid,
          user,
          100
        );
      } else {
        const local = loadLocalClasses();
        const subs = local.submissions[assignment.classId] || [];
        const subId = `${assignment.assignmentId}_${user.id}`;
        if (!subs.some((s) => s.submissionId === subId)) {
          subs.push({
            submissionId: subId,
            classId: assignment.classId,
            assignmentId: assignment.assignmentId,
            teacherUid: assignment.teacherUid,
            studentUid: user.id,
            studentName: user.name,
            score: 100,
          });
          local.submissions[assignment.classId] = subs;
          saveLocalClasses(local);
        }
      }
      addXP(40, `Sınıf Ödevi Tamamlandı: ${assignment.title}`);
      await loadClassDetails(assignment.classId);
    } catch (err: any) {
      showToast(err?.message || 'Ödev teslimi kaydedilemedi.', 'info');
    } finally {
      setSubmittingAsgId(null);
    }
  };

  const startDuel = async () => {
    setDuelPhase('loading');
    setDuelQIdx(0);
    setDuelMyScore(0);
    setDuelOppScore(0);
    setDuelSelectedOpt(null);
    setDuelOppGotRight(null);
    setDuelWrongItems([]);
    setMistakesSaved(false);
    setDuelTimeLeft(20);

    try {
      const quiz = await generateGeminiQuiz(
        duelSubject,
        '5. Sınıf Maarif Modeli Hızlı Düello Soruları',
        gradeLevel,
        selectedModel
      );
      if (quiz && Array.isArray(quiz.questions) && quiz.questions.length >= 3) {
        setDuelQuestions(quiz.questions.slice(0, 5));
        setDuelPhase('playing');
        return;
      }
    } catch {
      // Fallback to curated local Maarif questions silently
    }

    const fallback = extractFallbackDuelQuestions(duelSubject);
    setDuelQuestions(fallback);
    setDuelPhase('playing');
  };

  const handleAnswerDuelOption = (optionIdx: number) => {
    if (duelSelectedOpt !== null || !duelQuestions[duelQIdx]) return;
    const currentQ = duelQuestions[duelQIdx];
    const isCorrect = optionIdx === currentQ.correctAnswer;
    const opp = DUEL_OPPONENTS[duelOpponentIdx] || DUEL_OPPONENTS[0];
    const oppCorrect = Math.random() < opp.accuracy;

    setDuelSelectedOpt(optionIdx);
    setDuelOppGotRight(oppCorrect);

    if (isCorrect) {
      setDuelMyScore((s) => s + 1);
    } else {
      setDuelWrongItems((prev) => [...prev, currentQ]);
    }
    if (oppCorrect) {
      setDuelOppScore((s) => s + 1);
    }
  };

  const handleNextDuelQuestion = async () => {
    if (duelQIdx + 1 < duelQuestions.length) {
      setDuelQIdx((idx) => idx + 1);
      setDuelSelectedOpt(null);
      setDuelOppGotRight(null);
      setDuelTimeLeft(20);
      return;
    }

    setDuelPhase('finished');
    if (duelMyScore > duelOppScore) {
      addXP(60, `${duelSubject} 5 Soruluk Düello Zaferi!`);
      const nextWins = localDuelWins + 1;
      setLocalDuelWins(nextWins);
      try {
        localStorage.setItem(LOCAL_DUEL_WINS_KEY, String(nextWins));
      } catch {
        // ignore
      }
      if (user && firebaseActive) {
        incrementDuelWinInFirestore(user).catch(() => {});
      }
    } else if (duelMyScore === duelOppScore) {
      addXP(30, `${duelSubject} Düello Beraberliği`);
    } else {
      addXP(20, `${duelSubject} Düello Katılımı`);
    }
  };

  const handleSaveDuelMistakes = () => {
    if (mistakesSaved || duelWrongItems.length === 0) return;
    duelWrongItems.forEach((item) => {
      addMistakeNote({
        source: 'quiz',
        subject: duelSubject,
        topic: '5 Soruluk Sınıf Düellosu',
        question: item.question,
        correctAnswerText: item.options[item.correctAnswer] || 'Doğru seçenek',
        explanation: item.explanation,
      });
    });
    setMistakesSaved(true);
    showToast(`${duelWrongItems.length} soru Akıllı Hata Defterine eklendi!`, 'success');
  };

  const selectedSummary = useMemo(
    () => classList.find((c) => c.classId === selectedClassId) || null,
    [classList, selectedClassId]
  );

  const isTeacherOfSelected =
    selectedSummary?.role === 'ogretmen' ||
    Boolean(classroomDetail?.teacherUid && classroomDetail.teacherUid === user?.id);

  const completedAssignmentIds = useMemo(
    () => new Set(submissions.map((s) => s.assignmentId)),
    [submissions]
  );

  const currentOpponent = DUEL_OPPONENTS[duelOpponentIdx] || DUEL_OPPONENTS[0];

  if (!user) return null;

  return (
    <div className="space-y-6 pb-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-black uppercase tracking-wider backdrop-blur-sm">
              <Users className="h-3.5 w-3.5" />
              <span>Sınıf Topluluğu, Ödev & Haftalık Lig</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Sınıflar, Ödev Paylaşımı & 5 Soruluk Düello
            </h1>
            <p className="text-xs sm:text-sm text-blue-100 max-w-2xl">
              Öğretmen veya arkadaşlarınla 6 haneli sınıf kodu paylaş, haftalık ödevleri takip et, Haftalık Sınıf Liginde yüksel ve 5 soruluk canlı düelloya çık!
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSubTab('classes')}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black transition ${
                subTab === 'classes'
                  ? 'bg-white text-indigo-700 shadow-lg'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>Sınıflarım & Ödevler</span>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('league')}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black transition ${
                subTab === 'league'
                  ? 'bg-white text-indigo-700 shadow-lg'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <Trophy className="h-4 w-4" />
              <span>Haftalık Sınıf Ligi</span>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('duel')}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-black transition ${
                subTab === 'duel'
                  ? 'bg-white text-rose-600 shadow-lg'
                  : 'bg-rose-500/80 text-white hover:bg-rose-500'
              }`}
            >
              <Swords className="h-4 w-4" />
              <span>5 Soruluk Düello</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sync Mode Notice */}
      {!firebaseActive && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-start sm:items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>Yerel Sınıf Modu:</strong> Şu an demo/yerel oturumdasın. Arkadaşlarınla gerçek bulut sınıf kodunu paylaşmak ve canlı lige katılmak için Google hesabınla giriş yapabilirsin.
            </span>
          </div>
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="shrink-0 rounded-xl bg-amber-600 hover:bg-amber-700 px-3 py-1.5 text-[11px] font-black text-white transition"
          >
            Google ile Bağlan
          </button>
        </div>
      )}

      {/* SUBTAB 1: CLASSES & ASSIGNMENTS */}
      {subTab === 'classes' && (
        <div className="space-y-6">
          {/* Create & Join Forms */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Create Class */}
            <form
              onSubmit={handleCreateClassroom}
              className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3"
            >
              <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                  <Plus className="h-4 w-4" />
                </div>
                <span>Yeni Sınıf Oluştur (Kod Üret)</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={newClassTitle}
                  onChange={(e) => setNewClassTitle(e.target.value)}
                  placeholder="Örn: 5/B Matematik Grubu"
                  required
                  maxLength={100}
                  className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <select
                  value={newClassSubject}
                  onChange={(e) => setNewClassSubject(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="Genel">Tüm Dersler</option>
                  {MAARIF_5_SUBJECTS.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={creatingClass || !newClassTitle.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-4 py-2 text-xs font-black text-white transition"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{creatingClass ? 'Oluşturuluyor...' : 'Sınıf Oluştur ve 6 Haneli Kod Al'}</span>
              </button>
            </form>

            {/* Join Class */}
            <form
              onSubmit={handleJoinClassroom}
              className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3"
            >
              <div className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
                  <KeyRound className="h-4 w-4" />
                </div>
                <span>Sınıf Kodu ile Katıl</span>
              </div>

              <div className="flex gap-2.5">
                <input
                  type="text"
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                  placeholder="6 Haneli Sınıf Kodu (Örn: MA5SIN)"
                  required
                  maxLength={16}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-black tracking-widest uppercase outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={joiningClass || joinCodeInput.trim().length < 4}
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-4 py-2 text-xs font-black text-white transition shrink-0"
                >
                  {joiningClass ? 'Katılıyor...' : 'Katıl'}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Öğretmeninin veya sınıf arkadaşının paylaştığı 6 karakterli kodu yazarak ödevleri anında gör.
              </p>
            </form>
          </div>

          {/* Class Selector + Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Joined Classrooms Sidebar */}
            <div className="lg:col-span-4 space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Katıldığın Sınıflar ({classList.length})
                </h2>
                <button
                  type="button"
                  onClick={loadClassroomsList}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Yenile"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingClasses ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {classList.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500">
                  Henüz bir sınıfa katılmadın. Yeni sınıf oluşturabilir veya mevcut bir sınıf koduyla katılabilirsin.
                </div>
              ) : (
                classList.map((cls) => {
                  const active = cls.classId === selectedClassId;
                  return (
                    <button
                      key={cls.classId}
                      type="button"
                      onClick={() => setSelectedClassId(cls.classId)}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        active
                          ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-500 dark:bg-indigo-950/40 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="rounded-md bg-slate-900 dark:bg-slate-700 px-2 py-0.5 text-[10px] font-black tracking-widest text-white">
                          {cls.classId}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            cls.role === 'ogretmen'
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                          }`}
                        >
                          {cls.role === 'ogretmen' ? 'Yönetici / Öğretmen' : 'Öğrenci'}
                        </span>
                      </div>
                      <div className="text-sm font-black text-slate-900 dark:text-white truncate">
                        {cls.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {cls.subject} • {cls.teacherName}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Selected Class Workspace */}
            <div className="lg:col-span-8">
              {selectedSummary && classroomDetail ? (
                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-5">
                  {/* Class Detail Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                          {classroomDetail.title}
                        </h2>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {classroomDetail.subject} • {classroomDetail.gradeLevel} • Öğretmen:{' '}
                        <strong>{classroomDetail.teacherName}</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyCode(classroomDetail.classId)}
                        className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-black text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300 transition"
                      >
                        <span className="tracking-widest">{classroomDetail.classId}</span>
                        {copiedCode === classroomDetail.classId ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>

                      {isTeacherOfSelected && (
                        <button
                          type="button"
                          onClick={() => setShowNewAssignment(!showNewAssignment)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-3 py-1.5 text-xs font-black text-white transition"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Ödev Paylaş</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* New Assignment Creator */}
                  {showNewAssignment && isTeacherOfSelected && (
                    <form
                      onSubmit={handleCreateAssignment}
                      className="rounded-2xl border border-indigo-200 bg-indigo-50/50 dark:border-indigo-900/50 dark:bg-indigo-950/20 p-4 space-y-3"
                    >
                      <div className="text-xs font-black text-indigo-700 dark:text-indigo-300">
                        Sınıfa Yeni Ödev / Sınav Görevi Gönder
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={asgTitle}
                          onChange={(e) => setAsgTitle(e.target.value)}
                          placeholder="Görev Başlığı (Örn: Kesirler Pekiştirme)"
                          required
                          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                        <select
                          value={asgTargetTab}
                          onChange={(e) => setAsgTargetTab(e.target.value as AssignmentTargetTab)}
                          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        >
                          {(Object.keys(TARGET_TAB_LABELS) as AssignmentTargetTab[]).map((tabKey) => (
                            <option key={tabKey} value={tabKey}>
                              Hedef Modül: {TARGET_TAB_LABELS[tabKey]}
                            </option>
                          ))}
                        </select>
                        <select
                          value={asgSubject}
                          onChange={(e) => setAsgSubject(e.target.value)}
                          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        >
                          {MAARIF_5_SUBJECTS.map((s) => (
                            <option key={s.id} value={s.name}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={asgDueDate}
                          onChange={(e) => setAsgDueDate(e.target.value)}
                          placeholder="Son Tarih (Örn: Pazartesi)"
                          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <textarea
                        value={asgDesc}
                        onChange={(e) => setAsgDesc(e.target.value)}
                        rows={2}
                        placeholder="Öğrencilere kısa yönerge..."
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowNewAssignment(false)}
                          className="rounded-xl px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          Vazgeç
                        </button>
                        <button
                          type="submit"
                          disabled={creatingAsg || !asgTitle.trim()}
                          className="rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-4 py-1.5 text-xs font-black text-white"
                        >
                          {creatingAsg ? 'Paylaşılıyor...' : 'Sınıfa Yayınla'}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Assignments List */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider text-slate-500">
                      <span>Aktif Ödevler & Sınav Görevleri ({assignments.length})</span>
                      {loadingDetails && <span className="text-indigo-500">Yükleniyor...</span>}
                    </div>

                    {assignments.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-6 text-center text-xs text-slate-500">
                        Bu sınıfta henüz paylaşılmış bir ödev yok.
                      </div>
                    ) : (
                      assignments.map((asg) => {
                        const isDone = completedAssignmentIds.has(asg.assignmentId);
                        const asgSubs = submissions.filter((s) => s.assignmentId === asg.assignmentId);
                        return (
                          <div
                            key={asg.assignmentId}
                            className={`rounded-2xl border p-4 transition ${
                              isDone
                                ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                                : 'border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 px-2 py-0.5 text-[10px] font-bold">
                                    {asg.subject}
                                  </span>
                                  <span className="rounded-full bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200 px-2 py-0.5 text-[10px] font-bold">
                                    {TARGET_TAB_LABELS[asg.targetTab] || asg.targetTab}
                                  </span>
                                  {asg.dueDate && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                                      <Clock className="h-3 w-3" />
                                      {asg.dueDate}
                                    </span>
                                  )}
                                </div>
                                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                                  {asg.title}
                                </h3>
                                {asg.description && (
                                  <p className="text-xs text-slate-600 dark:text-slate-300">
                                    {asg.description}
                                  </p>
                                )}
                                {isTeacherOfSelected && asgSubs.length > 0 && (
                                  <div className="pt-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                                    ✓ {asgSubs.length} öğrenci teslim etti:{' '}
                                    {asgSubs.map((s) => s.studentName).join(', ')}
                                  </div>
                                )}
                              </div>

                              <div className="flex flex-wrap sm:flex-col items-end gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setActiveTab(asg.targetTab)}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 px-3 py-1.5 text-xs font-bold text-white transition"
                                >
                                  <span>Modüle Git</span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </button>

                                {isDone ? (
                                  <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 px-3 py-1.5 text-xs font-black">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Teslim Edildi
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={submittingAsgId === asg.assignmentId}
                                    onClick={() => handleCompleteAssignment(asg)}
                                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-3 py-1.5 text-xs font-black text-white transition"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    <span>Tamamladım (+40 XP)</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Members Strip */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <div className="text-xs font-black uppercase tracking-wider text-slate-500">
                      Sınıf Üyeleri ({members.length})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {members.map((m) => (
                        <div
                          key={m.uid}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs"
                        >
                          <span>{m.avatar || '🎓'}</span>
                          <span className="font-bold text-slate-800 dark:text-slate-100">{m.name}</span>
                          {m.role === 'ogretmen' && (
                            <span className="rounded bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 px-1.5 py-0.5 text-[9px] font-black">
                              Öğretmen
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-500">
                  Sol taraftan bir sınıf seç veya yeni bir sınıf oluştur.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: WEEKLY CLASS LEAGUE */}
      {subTab === 'league' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                <span>Haftalık EduWiki Sınıf Ligi</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ödev tamamlayarak, test çözerek ve 5 soruluk düelloları kazanarak ligde üst sıralara tırman!
              </p>
            </div>
            <button
              type="button"
              onClick={loadLeaderboard}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingLeague ? 'animate-spin' : ''}`} />
              <span>Güncelle</span>
            </button>
          </div>

          {/* Top 3 Podium */}
          {leagueEntries.length >= 3 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {leagueEntries.slice(0, 3).map((entry, idx) => (
                <div
                  key={entry.uid}
                  className={`rounded-3xl border p-5 text-center space-y-2 shadow-sm ${
                    idx === 0
                      ? 'border-amber-300 bg-gradient-to-b from-amber-50 to-white dark:border-amber-700 dark:from-amber-950/30 dark:to-slate-900'
                      : idx === 1
                      ? 'border-slate-300 bg-gradient-to-b from-slate-100 to-white dark:border-slate-700 dark:from-slate-800/50 dark:to-slate-900'
                      : 'border-orange-200 bg-gradient-to-b from-orange-50 to-white dark:border-orange-900/50 dark:from-orange-950/20 dark:to-slate-900'
                  }`}
                >
                  <div className="text-2xl">{idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}</div>
                  <div className="text-3xl">{entry.avatar}</div>
                  <div className="text-sm font-black text-slate-900 dark:text-white truncate">
                    {entry.name}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">{entry.schoolName}</div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-1 text-xs font-black text-white">
                    <span>{entry.xp} XP</span>
                    <span>•</span>
                    <span>Sv.{entry.level}</span>
                  </div>
                  <div className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                    ⚔️ {entry.duelWins} Düello Zaferi • 🔥 {entry.streakDays} Gün
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Full Standings Table */}
          <div className="rounded-3xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden shadow-xs">
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {leagueEntries.map((entry, idx) => {
                const isMe = entry.name === user.name && Math.abs(entry.xp - user.xp) < 5;
                return (
                  <div
                    key={entry.uid}
                    className={`flex items-center justify-between px-4 sm:px-6 py-3.5 text-xs ${
                      isMe ? 'bg-indigo-50/80 dark:bg-indigo-950/30' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl font-black ${
                          idx === 0
                            ? 'bg-amber-500 text-white'
                            : idx === 1
                            ? 'bg-slate-400 text-white'
                            : idx === 2
                            ? 'bg-orange-600 text-white'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-xl shrink-0">{entry.avatar}</span>
                      <div className="min-w-0">
                        <div className="font-black text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                          <span>{entry.name}</span>
                          {isMe && (
                            <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[9px] font-black text-white">
                              SEN
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {entry.schoolName} • {entry.classGrade}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className="hidden sm:inline-flex items-center gap-1 font-bold text-rose-600 dark:text-rose-400">
                        <Swords className="h-3.5 w-3.5" />
                        {entry.duelWins}
                      </span>
                      <span className="hidden sm:inline-flex items-center gap-1 font-bold text-orange-500">
                        <Flame className="h-3.5 w-3.5" />
                        {entry.streakDays}g
                      </span>
                      <span className="font-black text-indigo-600 dark:text-indigo-400 text-sm tabular-nums">
                        {entry.xp} XP
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: 5-QUESTION DUEL */}
      {subTab === 'duel' && (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          {duelPhase === 'setup' && (
            <div className="max-w-2xl mx-auto space-y-6 text-center">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 mx-auto">
                <Swords className="h-8 w-8" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                  5 Soruluk Bilgi Düellosu
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Her soru için 20 saniyen var! Rakibinden yüksek puan al, <strong>+60 XP</strong> ve{' '}
                  <strong>Lig Zaferi</strong> kazan.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-700 dark:text-slate-300">
                    Ders Seçimi
                  </label>
                  <select
                    value={duelSubject}
                    onChange={(e) => setDuelSubject(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold outline-none focus:border-rose-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {MAARIF_5_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.icon} {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-700 dark:text-slate-300">
                    Rakip Seçimi
                  </label>
                  <select
                    value={duelOpponentIdx}
                    onChange={(e) => setDuelOpponentIdx(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold outline-none focus:border-rose-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {DUEL_OPPONENTS.map((opp, i) => (
                      <option key={opp.id} value={i}>
                        {opp.avatar} {opp.name} ({opp.title})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={startDuel}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-600 to-indigo-600 hover:opacity-95 px-8 py-3.5 text-sm font-black text-white shadow-lg transition"
              >
                <Play className="h-4 w-4 fill-white" />
                <span>Düelloyu Başlat (5 Soru)</span>
              </button>
            </div>
          )}

          {duelPhase === 'loading' && (
            <div className="py-16 text-center space-y-3">
              <Sparkles className="h-10 w-10 text-indigo-600 animate-spin mx-auto" />
              <div className="text-sm font-black text-slate-800 dark:text-white">
                {duelSubject} dersi için 5 yeni nesil düello sorusu hazırlanıyor...
              </div>
            </div>
          )}

          {duelPhase === 'playing' && duelQuestions[duelQIdx] && (
            <div className="max-w-3xl mx-auto space-y-6">
              {/* Scoreboard */}
              <div className="flex items-center justify-between gap-4 rounded-2xl bg-slate-900 p-4 text-white">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{user.avatar || '🎓'}</span>
                  <div>
                    <div className="text-xs font-bold text-slate-300">{user.name}</div>
                    <div className="text-lg font-black text-emerald-400">{duelMyScore} Puan</div>
                  </div>
                </div>

                <div className="text-center">
                  <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Soru {duelQIdx + 1} / {duelQuestions.length}
                  </div>
                  <div
                    className={`text-xl font-black tabular-nums ${
                      duelTimeLeft <= 5 ? 'text-rose-400 animate-pulse' : 'text-amber-400'
                    }`}
                  >
                    ⏱ {duelTimeLeft} sn
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-right">
                  <div>
                    <div className="text-xs font-bold text-slate-300">{currentOpponent.name}</div>
                    <div className="text-lg font-black text-rose-400">{duelOppScore} Puan</div>
                  </div>
                  <span className="text-2xl">{currentOpponent.avatar}</span>
                </div>
              </div>

              {/* Question */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-5">
                <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                  <MathRichText text={duelQuestions[duelQIdx].question} />
                </div>
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {duelQuestions[duelQIdx].options.map((opt, idx) => {
                  const isAnswered = duelSelectedOpt !== null;
                  const isCorrect = idx === duelQuestions[duelQIdx].correctAnswer;
                  const isChosen = idx === duelSelectedOpt;
                  let style =
                    'border-slate-200 bg-white hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white';
                  if (isAnswered) {
                    if (isCorrect) {
                      style =
                        'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200';
                    } else if (isChosen) {
                      style =
                        'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200';
                    } else {
                      style = 'border-slate-200 opacity-60 dark:border-slate-800';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleAnswerDuelOption(idx)}
                      className={`flex items-start gap-2.5 rounded-2xl border p-4 text-left text-xs sm:text-sm font-semibold transition ${style}`}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-700 text-xs font-black text-slate-700 dark:text-slate-200">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1">
                        <MathRichText text={opt} inline />
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Round Explanation */}
              {duelSelectedOpt !== null && (
                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 dark:border-indigo-900/50 dark:bg-indigo-950/20 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                    <span
                      className={
                        duelSelectedOpt === duelQuestions[duelQIdx].correctAnswer
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }
                    >
                      {duelSelectedOpt === -1
                        ? '⏰ Süre Doldu!'
                        : duelSelectedOpt === duelQuestions[duelQIdx].correctAnswer
                        ? '✅ Harika! Doğru yanıt (+1 Puan)'
                        : '❌ Yanlış yanıt'}
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {currentOpponent.avatar} {currentOpponent.name}:{' '}
                      {duelOppGotRight ? 'Doğru bildi (+1)' : 'Yanlış yaptı'}
                    </span>
                  </div>
                  {duelQuestions[duelQIdx].explanation && (
                    <div className="text-xs text-slate-700 dark:text-slate-300">
                      <MathRichText text={duelQuestions[duelQIdx].explanation} />
                    </div>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextDuelQuestion}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-black text-white"
                    >
                      <span>{duelQIdx + 1 < duelQuestions.length ? 'Sonraki Soru' : 'Sonucu Gör'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {duelPhase === 'finished' && (
            <div className="max-w-xl mx-auto text-center space-y-5 py-4">
              <div className="text-5xl">
                {duelMyScore > duelOppScore ? '🏆' : duelMyScore === duelOppScore ? '🤝' : '💪'}
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                {duelMyScore > duelOppScore
                  ? 'Tebrikler, Düelloyu Kazandın!'
                  : duelMyScore === duelOppScore
                  ? 'Başabaş Mücadele — Berabere!'
                  : 'Güzel Deneme, Bir Sonrakinde Sen Kazanacaksın!'}
              </h2>
              <div className="flex items-center justify-center gap-6 rounded-2xl bg-slate-100 dark:bg-slate-800 p-4">
                <div>
                  <div className="text-xs font-bold text-slate-500">{user.name}</div>
                  <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                    {duelMyScore} / {duelQuestions.length}
                  </div>
                </div>
                <span className="text-lg font-black text-slate-400">VS</span>
                <div>
                  <div className="text-xs font-bold text-slate-500">{currentOpponent.name}</div>
                  <div className="text-2xl font-black text-rose-600 dark:text-rose-400">
                    {duelOppScore} / {duelQuestions.length}
                  </div>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 px-4 py-1.5 text-xs font-black">
                <Award className="h-4 w-4" />
                <span>
                  Kazanılan Ödül:{' '}
                  {duelMyScore > duelOppScore ? '+60 XP & +1 Lig Zaferi' : duelMyScore === duelOppScore ? '+30 XP' : '+20 XP'}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {duelWrongItems.length > 0 && !mistakesSaved && (
                  <button
                    type="button"
                    onClick={handleSaveDuelMistakes}
                    className="rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 px-4 py-2.5 text-xs font-black text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                  >
                    📒 {duelWrongItems.length} Yanlışı Hata Defterine Ekle
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setDuelPhase('setup')}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 text-xs font-black text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Yeni Düello Başlat</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
