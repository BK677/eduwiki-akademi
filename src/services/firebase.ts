import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { User, StoredFileRecord, ExamResultRecord, MistakeNote } from '../types';

export const firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(
  firebaseApp,
  (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId ||
    'ai-studio-eduwikiakademisa-78173e52-6f7f-4e56-b025-9f55fc3dc80b'
);
export const auth = getAuth(firebaseApp);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    // Non-blocking boot probe (expected permission-denied when default-deny covers test/connection)
  }
}

function isFirebaseWriteReady(): boolean {
  return !!(auth.currentUser && auth.currentUser.uid && auth.currentUser.emailVerified);
}

export async function syncUserToFirestore(user: User): Promise<void> {
  if (!isFirebaseWriteReady() || !auth.currentUser) return;
  const uid = auth.currentUser.uid;
  const publicPath = `users/${uid}/public/profile`;
  const privatePath = `users/${uid}/private/data`;

  try {
    const publicRef = doc(db, 'users', uid, 'public', 'profile');
    await setDoc(publicRef, {
      uid,
      name: (user.name || 'Öğrenci').slice(0, 100),
      avatar: (user.avatar || '🎓').slice(0, 32),
      gradeLevel: user.gradeLevel || 'ortaokul',
      classGrade: (user.classGrade || '5. Sınıf (Maarif Modeli)').slice(0, 64),
      schoolName: (user.schoolName || 'Cumhuriyet Ortaokulu').slice(0, 120),
      xp: Math.max(0, Math.floor(user.xp || 0)),
      level: Math.max(1, Math.floor(user.level || 1)),
      streakDays: Math.max(0, Math.floor(user.streakDays || 1)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, publicPath);
  }

  try {
    const privateRef = doc(db, 'users', uid, 'private', 'data');
    const existingSnap = await getDoc(privateRef);
    if (!existingSnap.exists()) {
      await setDoc(privateRef, {
        uid,
        email: (user.email || auth.currentUser.email || '').slice(0, 160),
        role: 'ogrenci',
        targetExam: (user.targetExam || '5. Sınıf Maarif Modeli').slice(0, 100),
        dailyGoalMinutes: Math.min(720, Math.max(5, Math.floor(user.dailyGoalMinutes || 60))),
        quizzesTaken: Math.max(0, Math.floor(user.quizzesTaken || 0)),
        correctAnswersCount: Math.max(0, Math.floor(user.correctAnswersCount || 0)),
        badges: (user.badges || ['first_step']).slice(0, 50),
        completedLessons: (user.completedLessons || []).slice(0, 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(privateRef, {
        email: (user.email || auth.currentUser.email || '').slice(0, 160),
        targetExam: (user.targetExam || '5. Sınıf Maarif Modeli').slice(0, 100),
        dailyGoalMinutes: Math.min(720, Math.max(5, Math.floor(user.dailyGoalMinutes || 60))),
        quizzesTaken: Math.max(0, Math.floor(user.quizzesTaken || 0)),
        correctAnswersCount: Math.max(0, Math.floor(user.correctAnswersCount || 0)),
        badges: (user.badges || ['first_step']).slice(0, 50),
        completedLessons: (user.completedLessons || []).slice(0, 500),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, privatePath);
  }

  const lbPath = `leaderboard_entries/${uid}`;
  try {
    const lbRef = doc(db, 'leaderboard_entries', uid);
    const lbSnap = await getDoc(lbRef);
    const existingWins = lbSnap.exists() ? Math.max(0, Math.floor(lbSnap.data().duelWins || 0)) : 0;
    const lbPayload = {
      uid,
      name: (user.name || 'Öğrenci').slice(0, 100),
      avatar: (user.avatar || '🎓').slice(0, 32),
      schoolName: (user.schoolName || 'Cumhuriyet Ortaokulu').slice(0, 120),
      classGrade: (user.classGrade || '5. Sınıf (Maarif Modeli)').slice(0, 64),
      xp: Math.min(10000000, Math.max(0, Math.floor(user.xp || 0))),
      level: Math.min(1000, Math.max(1, Math.floor(user.level || 1))),
      streakDays: Math.min(3650, Math.max(0, Math.floor(user.streakDays || 1))),
      duelWins: Math.min(100000, existingWins),
      updatedAt: serverTimestamp(),
    };
    if (!lbSnap.exists()) {
      await setDoc(lbRef, lbPayload);
    } else {
      await updateDoc(lbRef, {
        name: lbPayload.name,
        avatar: lbPayload.avatar,
        schoolName: lbPayload.schoolName,
        classGrade: lbPayload.classGrade,
        xp: lbPayload.xp,
        level: lbPayload.level,
        streakDays: lbPayload.streakDays,
        duelWins: lbPayload.duelWins,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, lbPath);
  }
}

export async function syncFileMetaToFirestore(file: StoredFileRecord, isUpdate = false): Promise<void> {
  if (!isFirebaseWriteReady() || !auth.currentUser) return;
  if (file.isOwner === false) return;
  const uid = auth.currentUser.uid;
  const docPath = `user_files/${file.id}`;
  const visibility = file.visibility === 'public' ? 'public' : 'private';
  const ownerName = (file.ownerName || 'Öğrenci').slice(0, 100);
  try {
    const ref = doc(db, 'user_files', file.id);
    const trimmedContent =
      typeof file.editedContent === 'string' ? file.editedContent.slice(0, 100000) : undefined;

    if (isUpdate) {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const updatePayload: Record<string, any> = {
          fileName: file.fileName.slice(0, 200),
          sizeBytes: Math.max(1, Math.min(10485760, Math.floor(file.sizeBytes || 1))),
          subject: (file.subject || 'Genel').slice(0, 80),
          unitTitle: (file.unitTitle || '').slice(0, 120),
          description: (file.description || '').slice(0, 500),
          visibility,
          isEdited: Boolean(file.isEdited),
          updatedAt: serverTimestamp(),
        };
        if (trimmedContent !== undefined) {
          updatePayload.editedContent = trimmedContent;
        }
        await updateDoc(ref, updatePayload);
        return;
      }
    }

    const createPayload: Record<string, any> = {
      fileId: file.id,
      ownerId: uid,
      ownerName,
      fileName: file.fileName.slice(0, 200),
      mimeType: (file.mimeType || 'application/octet-stream').slice(0, 128),
      sizeBytes: Math.max(1, Math.min(10485760, Math.floor(file.sizeBytes || 1))),
      subject: (file.subject || 'Genel').slice(0, 80),
      unitTitle: (file.unitTitle || '').slice(0, 120),
      description: (file.description || '').slice(0, 500),
      visibility,
      isEdited: Boolean(file.isEdited),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (trimmedContent !== undefined) {
      createPayload.editedContent = trimmedContent;
    }
    await setDoc(ref, createPayload);
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, docPath);
  }
}

export async function deleteFileMetaFromFirestore(fileId: string): Promise<void> {
  if (!isFirebaseWriteReady() || !auth.currentUser) return;
  const path = `user_files/${fileId}`;
  try {
    await deleteDoc(doc(db, 'user_files', fileId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncExamResultToFirestore(result: ExamResultRecord): Promise<void> {
  if (!isFirebaseWriteReady() || !auth.currentUser) return;
  const uid = auth.currentUser.uid;
  const path = `exam_results/${result.id}`;
  try {
    await setDoc(doc(db, 'exam_results', result.id), {
      resultId: result.id,
      ownerId: uid,
      examPackId: result.examPackId.slice(0, 80),
      subject: result.subject.slice(0, 80),
      examTerm: result.examTerm.slice(0, 60),
      score: Math.min(100, Math.max(0, Math.floor(result.score))),
      totalPoints: Math.min(100, Math.max(1, Math.floor(result.totalPoints))),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncMistakeNoteToFirestore(note: MistakeNote, isUpdate = false): Promise<void> {
  if (!isFirebaseWriteReady() || !auth.currentUser) return;
  const uid = auth.currentUser.uid;
  const docPath = `mistake_notes/${note.id}`;
  try {
    const docRef = doc(db, 'mistake_notes', note.id);
    if (isUpdate) {
      await updateDoc(docRef, {
        reviewCount: Math.max(0, Math.floor(note.reviewCount)),
        mastered: Boolean(note.mastered),
        nextReviewAt: note.nextReviewAt.slice(0, 64),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        noteId: note.id,
        ownerId: uid,
        source: note.source,
        subject: (note.subject || 'Genel').slice(0, 80),
        topic: (note.topic || 'Genel Tekrar').slice(0, 160),
        question: (note.question || '').slice(0, 2000),
        correctAnswerText: (note.correctAnswerText || 'Çözüm incelenmeli').slice(0, 2000),
        explanation: (note.explanation || '').slice(0, 2500),
        reviewCount: Math.max(0, Math.floor(note.reviewCount)),
        mastered: Boolean(note.mastered),
        nextReviewAt: note.nextReviewAt.slice(0, 64),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, docPath);
  }
}

export async function deleteMistakeNoteFromFirestore(noteId: string): Promise<void> {
  if (!isFirebaseWriteReady() || !auth.currentUser) return;
  const docPath = `mistake_notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'mistake_notes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export interface LeaderboardEntryRecord {
  uid: string;
  name: string;
  avatar: string;
  schoolName: string;
  classGrade: string;
  xp: number;
  level: number;
  streakDays: number;
  duelWins: number;
}

export type AssignmentTargetTab = 'unit-explorer' | 'meb-exams' | 'simulations' | 'quiz' | 'games';

export interface JoinedClassroomSummary {
  classId: string;
  title: string;
  subject: string;
  gradeLevel: string;
  teacherName: string;
  role: 'ogretmen' | 'ogrenci';
}

export interface ClassroomRecord {
  classId: string;
  teacherUid: string;
  teacherName: string;
  title: string;
  subject: string;
  gradeLevel: string;
}

export interface ClassroomMemberRecord {
  uid: string;
  classId: string;
  teacherUid: string;
  name: string;
  avatar: string;
  role: 'ogretmen' | 'ogrenci';
}

export interface ClassroomAssignmentRecord {
  assignmentId: string;
  classId: string;
  teacherUid: string;
  title: string;
  description: string;
  subject: string;
  targetTab: AssignmentTargetTab;
  dueDate: string;
}

export interface AssignmentSubmissionRecord {
  submissionId: string;
  classId: string;
  assignmentId: string;
  teacherUid: string;
  studentUid: string;
  studentName: string;
  score: number;
}

export function isFirebaseSessionActive(): boolean {
  return isFirebaseWriteReady();
}

export async function incrementDuelWinInFirestore(user: User): Promise<void> {
  if (!isFirebaseWriteReady() || !auth.currentUser) return;
  const uid = auth.currentUser.uid;
  const lbPath = `leaderboard_entries/${uid}`;
  try {
    const lbRef = doc(db, 'leaderboard_entries', uid);
    const snap = await getDoc(lbRef);
    const nextWins = snap.exists()
      ? Math.min(100000, Math.max(0, Math.floor(snap.data().duelWins || 0)) + 1)
      : 1;
    if (!snap.exists()) {
      await setDoc(lbRef, {
        uid,
        name: (user.name || 'Öğrenci').slice(0, 100),
        avatar: (user.avatar || '🎓').slice(0, 32),
        schoolName: (user.schoolName || 'Cumhuriyet Ortaokulu').slice(0, 120),
        classGrade: (user.classGrade || '5. Sınıf (Maarif Modeli)').slice(0, 64),
        xp: Math.min(10000000, Math.max(0, Math.floor(user.xp || 0))),
        level: Math.min(1000, Math.max(1, Math.floor(user.level || 1))),
        streakDays: Math.min(3650, Math.max(0, Math.floor(user.streakDays || 1))),
        duelWins: nextWins,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(lbRef, {
        duelWins: nextWins,
        xp: Math.min(10000000, Math.max(0, Math.floor(user.xp || 0))),
        level: Math.min(1000, Math.max(1, Math.floor(user.level || 1))),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, lbPath);
  }
}

export async function fetchLeaderboardFromFirestore(): Promise<LeaderboardEntryRecord[]> {
  if (!isFirebaseWriteReady()) return [];
  const colPath = 'leaderboard_entries';
  try {
    const q = query(
      collection(db, colPath),
      where('xp', '>=', 0),
      orderBy('xp', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid || d.id),
        name: String(data.name || 'Öğrenci'),
        avatar: String(data.avatar || '🎓'),
        schoolName: String(data.schoolName || 'EduWiki Okulu'),
        classGrade: String(data.classGrade || '5. Sınıf'),
        xp: Number(data.xp || 0),
        level: Number(data.level || 1),
        streakDays: Number(data.streakDays || 0),
        duelWins: Number(data.duelWins || 0),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

function generateClassCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function createClassroomInFirestore(
  user: User,
  payload: { title: string; subject: string; gradeLevel: string }
): Promise<ClassroomRecord> {
  if (!isFirebaseWriteReady() || !auth.currentUser) {
    throw new Error('Bulut sınıfı oluşturmak için Google ile giriş yapmalısınız.');
  }
  const uid = auth.currentUser.uid;
  const teacherName = (user.name || 'Öğretmen').slice(0, 100);
  const title = payload.title.trim().slice(0, 120) || '5. Sınıf Çalışma Grubu';
  const subject = payload.subject.trim().slice(0, 80) || 'Genel';
  const gradeLevel = payload.gradeLevel.trim().slice(0, 64) || '5. Sınıf (Maarif Modeli)';

  let classId = generateClassCode();
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const existing = await getDoc(doc(db, 'classrooms', classId));
      if (!existing.exists()) break;
      classId = generateClassCode();
    } catch {
      break;
    }
  }

  const classPath = `classrooms/${classId}`;
  try {
    await setDoc(doc(db, 'classrooms', classId), {
      classId,
      teacherUid: uid,
      teacherName,
      title,
      subject,
      gradeLevel,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, classPath);
  }

  const memberPath = `classrooms/${classId}/members/${uid}`;
  try {
    await setDoc(doc(db, 'classrooms', classId, 'members', uid), {
      uid,
      classId,
      teacherUid: uid,
      name: teacherName,
      avatar: (user.avatar || '👨‍🏫').slice(0, 32),
      role: 'ogretmen',
      joinedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, memberPath);
  }

  const joinedPath = `users/${uid}/joined_classrooms/${classId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'joined_classrooms', classId), {
      classId,
      title,
      subject,
      gradeLevel,
      teacherName,
      role: 'ogretmen',
      joinedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, joinedPath);
  }

  return {
    classId,
    teacherUid: uid,
    teacherName,
    title,
    subject,
    gradeLevel,
  };
}

export async function joinClassroomByCodeInFirestore(
  user: User,
  rawCode: string
): Promise<JoinedClassroomSummary> {
  if (!isFirebaseWriteReady() || !auth.currentUser) {
    throw new Error('Sınıf koduna katılmak için Google ile giriş yapmalısınız.');
  }
  const uid = auth.currentUser.uid;
  const classId = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (classId.length < 4 || classId.length > 16) {
    throw new Error('Sınıf kodu 4-16 karakter arası harf ve rakamlardan oluşmalıdır.');
  }

  const classPath = `classrooms/${classId}`;
  let classSnap;
  try {
    classSnap = await getDoc(doc(db, 'classrooms', classId));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, classPath);
  }

  if (!classSnap || !classSnap.exists()) {
    throw new Error(`"${classId}" koduna sahip bir sınıf bulunamadı. Kodu kontrol edin.`);
  }

  const classData = classSnap.data();
  const teacherUid = String(classData.teacherUid || '');
  const teacherName = String(classData.teacherName || 'Öğretmen').slice(0, 100);
  const title = String(classData.title || 'Sınıf').slice(0, 120);
  const subject = String(classData.subject || 'Genel').slice(0, 80);
  const gradeLevel = String(classData.gradeLevel || '5. Sınıf').slice(0, 64);
  const role: 'ogretmen' | 'ogrenci' = teacherUid === uid ? 'ogretmen' : 'ogrenci';

  const memberPath = `classrooms/${classId}/members/${uid}`;
  try {
    const memberRef = doc(db, 'classrooms', classId, 'members', uid);
    const memberSnap = await getDoc(memberRef);
    if (!memberSnap.exists()) {
      await setDoc(memberRef, {
        uid,
        classId,
        teacherUid,
        name: (user.name || 'Öğrenci').slice(0, 100),
        avatar: (user.avatar || '🎓').slice(0, 32),
        role,
        joinedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, memberPath);
  }

  const joinedPath = `users/${uid}/joined_classrooms/${classId}`;
  try {
    const joinedRef = doc(db, 'users', uid, 'joined_classrooms', classId);
    const joinedSnap = await getDoc(joinedRef);
    if (!joinedSnap.exists()) {
      await setDoc(joinedRef, {
        classId,
        title,
        subject,
        gradeLevel,
        teacherName,
        role,
        joinedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, joinedPath);
  }

  return { classId, title, subject, gradeLevel, teacherName, role };
}

export async function listUserClassroomsFromFirestore(): Promise<JoinedClassroomSummary[]> {
  if (!isFirebaseWriteReady() || !auth.currentUser) return [];
  const uid = auth.currentUser.uid;
  const colPath = `users/${uid}/joined_classrooms`;
  try {
    const snap = await getDocs(collection(db, 'users', uid, 'joined_classrooms'));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        classId: String(data.classId || d.id),
        title: String(data.title || 'Sınıf'),
        subject: String(data.subject || 'Genel'),
        gradeLevel: String(data.gradeLevel || '5. Sınıf'),
        teacherName: String(data.teacherName || 'Öğretmen'),
        role: data.role === 'ogretmen' ? 'ogretmen' : 'ogrenci',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function fetchClassroomDetailsFromFirestore(classId: string): Promise<{
  classroom: ClassroomRecord | null;
  members: ClassroomMemberRecord[];
  assignments: ClassroomAssignmentRecord[];
  submissions: AssignmentSubmissionRecord[];
}> {
  if (!isFirebaseWriteReady() || !auth.currentUser) {
    return { classroom: null, members: [], assignments: [], submissions: [] };
  }
  const uid = auth.currentUser.uid;
  const classPath = `classrooms/${classId}`;

  let classroom: ClassroomRecord | null = null;
  try {
    const cSnap = await getDoc(doc(db, 'classrooms', classId));
    if (!cSnap.exists()) {
      return { classroom: null, members: [], assignments: [], submissions: [] };
    }
    const data = cSnap.data();
    classroom = {
      classId: String(data.classId || classId),
      teacherUid: String(data.teacherUid || ''),
      teacherName: String(data.teacherName || 'Öğretmen'),
      title: String(data.title || 'Sınıf'),
      subject: String(data.subject || 'Genel'),
      gradeLevel: String(data.gradeLevel || '5. Sınıf'),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, classPath);
  }

  let members: ClassroomMemberRecord[] = [];
  const membersPath = `classrooms/${classId}/members`;
  try {
    const mSnap = await getDocs(collection(db, 'classrooms', classId, 'members'));
    members = mSnap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid || d.id),
        classId: String(data.classId || classId),
        teacherUid: String(data.teacherUid || ''),
        name: String(data.name || 'Üye'),
        avatar: String(data.avatar || '🎓'),
        role: data.role === 'ogretmen' ? 'ogretmen' : 'ogrenci',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, membersPath);
  }

  let assignments: ClassroomAssignmentRecord[] = [];
  const assignmentsPath = `classrooms/${classId}/assignments`;
  try {
    const aSnap = await getDocs(collection(db, 'classrooms', classId, 'assignments'));
    assignments = aSnap.docs.map((d) => {
      const data = d.data();
      return {
        assignmentId: String(data.assignmentId || d.id),
        classId: String(data.classId || classId),
        teacherUid: String(data.teacherUid || ''),
        title: String(data.title || 'Ödev'),
        description: String(data.description || ''),
        subject: String(data.subject || 'Genel'),
        targetTab: (data.targetTab || 'unit-explorer') as AssignmentTargetTab,
        dueDate: String(data.dueDate || ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, assignmentsPath);
  }

  let submissions: AssignmentSubmissionRecord[] = [];
  const submissionsPath = `classrooms/${classId}/submissions`;
  try {
    const isTeacher = classroom?.teacherUid === uid;
    const subQuery = query(
      collection(db, 'classrooms', classId, 'submissions'),
      where(isTeacher ? 'teacherUid' : 'studentUid', '==', uid)
    );
    const sSnap = await getDocs(subQuery);
    submissions = sSnap.docs.map((d) => {
      const data = d.data();
      return {
        submissionId: String(data.submissionId || d.id),
        classId: String(data.classId || classId),
        assignmentId: String(data.assignmentId || ''),
        teacherUid: String(data.teacherUid || ''),
        studentUid: String(data.studentUid || ''),
        studentName: String(data.studentName || 'Öğrenci'),
        score: Number(data.score || 100),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, submissionsPath);
  }

  return { classroom, members, assignments, submissions };
}

export async function createAssignmentInFirestore(
  classId: string,
  payload: {
    title: string;
    description: string;
    subject: string;
    targetTab: AssignmentTargetTab;
    dueDate: string;
  }
): Promise<ClassroomAssignmentRecord> {
  if (!isFirebaseWriteReady() || !auth.currentUser) {
    throw new Error('Ödev paylaşmak için Google ile giriş yapmalısınız.');
  }
  const uid = auth.currentUser.uid;
  const assignmentId = `asg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `classrooms/${classId}/assignments/${assignmentId}`;
  const docData = {
    assignmentId,
    classId,
    teacherUid: uid,
    title: payload.title.trim().slice(0, 160) || 'Yeni Görev',
    description: payload.description.trim().slice(0, 1000),
    subject: payload.subject.trim().slice(0, 80) || 'Genel',
    targetTab: payload.targetTab,
    dueDate: payload.dueDate.trim().slice(0, 40),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'classrooms', classId, 'assignments', assignmentId), docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    assignmentId,
    classId,
    teacherUid: uid,
    title: docData.title,
    description: docData.description,
    subject: docData.subject,
    targetTab: docData.targetTab,
    dueDate: docData.dueDate,
  };
}

export async function submitAssignmentInFirestore(
  classId: string,
  assignmentId: string,
  teacherUid: string,
  user: User,
  score = 100
): Promise<AssignmentSubmissionRecord> {
  if (!isFirebaseWriteReady() || !auth.currentUser) {
    throw new Error('Ödev teslimi için Google ile giriş yapmalısınız.');
  }
  const uid = auth.currentUser.uid;
  const safeAsg = assignmentId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
  const safeUid = uid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60);
  const submissionId = `${safeAsg}_${safeUid}`;
  const path = `classrooms/${classId}/submissions/${submissionId}`;
  const clampedScore = Math.min(100, Math.max(0, Math.floor(score)));
  const studentName = (user.name || 'Öğrenci').slice(0, 100);

  try {
    const subRef = doc(db, 'classrooms', classId, 'submissions', submissionId);
    const existing = await getDoc(subRef);
    if (!existing.exists()) {
      await setDoc(subRef, {
        submissionId,
        classId,
        assignmentId,
        teacherUid,
        studentUid: uid,
        studentName,
        score: clampedScore,
        completedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    submissionId,
    classId,
    assignmentId,
    teacherUid,
    studentUid: uid,
    studentName,
    score: clampedScore,
  };
}
