import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_PATH = path.join(DATA_DIR, 'eduwiki.db');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);

// Initialize tables
db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    name TEXT NOT NULL,
    avatar TEXT DEFAULT '🎓',
    role TEXT DEFAULT 'ogrenci',
    grade_level TEXT DEFAULT 'ortaokul',
    school_level TEXT DEFAULT 'ortaokul',
    class_grade TEXT DEFAULT '5. Sınıf (Maarif Modeli)',
    school_name TEXT DEFAULT 'Cumhuriyet Ortaokulu',
    target_exam TEXT DEFAULT '5. Sınıf Maarif Modeli & LGS Temeli',
    daily_goal_minutes INTEGER DEFAULT 60,
    xp INTEGER DEFAULT 150,
    level INTEGER DEFAULT 1,
    streak_days INTEGER DEFAULT 1,
    badges_json TEXT DEFAULT '["first_step"]',
    completed_lessons_json TEXT DEFAULT '[]',
    quizzes_taken INTEGER DEFAULT 0,
    correct_answers_count INTEGER DEFAULT 0,
    weekly_tasks_json TEXT DEFAULT '[]',
    settings_json TEXT DEFAULT '{}',
    read_article_ids_json TEXT DEFAULT '[]',
    exam_results_json TEXT DEFAULT '[]',
    mistake_notes_json TEXT DEFAULT '[]',
    is_google_user INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_files (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL,
    owner_email TEXT NOT NULL,
    owner_name TEXT NOT NULL,
    file_name TEXT NOT NULL,
    stored_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    category TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    subject TEXT NOT NULL,
    unit_title TEXT DEFAULT '',
    description TEXT DEFAULT '',
    visibility TEXT DEFAULT 'private',
    subject_slug TEXT DEFAULT '',
    file_slug TEXT DEFAULT '',
    edited_content TEXT DEFAULT NULL,
    is_edited INTEGER DEFAULT 0,
    original_stored_name TEXT DEFAULT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT DEFAULT NULL
  );

  CREATE TABLE IF NOT EXISTS user_file_personal_edits (
    file_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    file_name TEXT DEFAULT NULL,
    subject TEXT DEFAULT NULL,
    unit_title TEXT DEFAULT NULL,
    description TEXT DEFAULT NULL,
    edited_content TEXT DEFAULT NULL,
    edited_stored_name TEXT DEFAULT NULL,
    edited_mime_type TEXT DEFAULT NULL,
    edited_size_bytes INTEGER DEFAULT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (file_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS password_resets (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    email TEXT NOT NULL,
    code_hash TEXT NOT NULL,
    code_salt TEXT NOT NULL,
    attempts INTEGER DEFAULT 0,
    expires_at TEXT NOT NULL,
    used_at TEXT DEFAULT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS support_tickets (
    id TEXT PRIMARY KEY,
    ticket_code TEXT UNIQUE NOT NULL,
    user_id TEXT DEFAULT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    category TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'open',
    created_at TEXT NOT NULL
  );
`);

try {
  db.exec(`ALTER TABLE users ADD COLUMN mistake_notes_json TEXT DEFAULT '[]'`);
} catch {
  // Column already exists
}
try {
  db.exec(`ALTER TABLE user_files ADD COLUMN visibility TEXT DEFAULT 'private'`);
} catch {}
try {
  db.exec(`ALTER TABLE user_files ADD COLUMN edited_content TEXT DEFAULT NULL`);
} catch {}
try {
  db.exec(`ALTER TABLE user_files ADD COLUMN is_edited INTEGER DEFAULT 0`);
} catch {}
try {
  db.exec(`ALTER TABLE user_files ADD COLUMN original_stored_name TEXT DEFAULT NULL`);
} catch {}
try {
  db.exec(`ALTER TABLE user_files ADD COLUMN updated_at TEXT DEFAULT NULL`);
} catch {}
try {
  db.exec(`ALTER TABLE user_files ADD COLUMN subject_slug TEXT DEFAULT ''`);
} catch {}
try {
  db.exec(`ALTER TABLE user_files ADD COLUMN file_slug TEXT DEFAULT ''`);
} catch {}
try {
  db.exec(
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_user_files_slug ON user_files(subject_slug, file_slug) WHERE subject_slug != '' AND file_slug != ''`
  );
} catch {}

// One-time migration: move any legacy owner-level edits on user_files into user_file_personal_edits
try {
  const legacyEditedRows = db
    .prepare(`SELECT * FROM user_files WHERE is_edited = 1`)
    .all() as any[];
  for (const row of legacyEditedRows) {
    const hasCustomStored = row.original_stored_name && row.original_stored_name !== row.stored_name;
    db.prepare(`
      INSERT OR IGNORE INTO user_file_personal_edits (
        file_id, user_id, file_name, subject, unit_title, description,
        edited_content, edited_stored_name, edited_mime_type, edited_size_bytes, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      row.id,
      row.owner_id,
      row.file_name,
      row.subject,
      row.unit_title,
      row.description,
      row.edited_content ?? null,
      hasCustomStored ? row.stored_name : null,
      hasCustomStored ? row.mime_type : null,
      hasCustomStored ? row.size_bytes : null,
      row.updated_at || row.created_at
    );

    if (hasCustomStored) {
      let origSize = row.size_bytes;
      const origPath = path.join(UPLOADS_DIR, row.original_stored_name);
      try {
        if (fs.existsSync(origPath)) origSize = fs.statSync(origPath).size;
      } catch {}
      db.prepare(`
        UPDATE user_files SET
          stored_name = ?,
          original_stored_name = NULL,
          edited_content = NULL,
          is_edited = 0,
          size_bytes = ?
        WHERE id = ?
      `).run(row.original_stored_name, origSize, row.id);
    } else {
      db.prepare(`
        UPDATE user_files SET
          edited_content = NULL,
          is_edited = 0
        WHERE id = ?
      `).run(row.id);
    }
  }
} catch (migErr) {
  console.warn('Legacy file edits migration notice:', migErr);
}

export const DEFAULT_5TH_GRADE_TASKS = [
  { id: 'task_1', day: 'Pazartesi', timeSlot: '17:00 - 17:45', subject: 'Matematik', topic: '1. Tema: Geometrik Şekiller ve Açı Ölçme', durationMinutes: 45, isCompleted: true },
  { id: 'task_2', day: 'Pazartesi', timeSlot: '18:00 - 18:40', subject: 'Fen Bilimleri', topic: '1. Ünite: Gökyüzündeki Komşularımız (Güneş, Dünya, Ay)', durationMinutes: 40, isCompleted: false },
  { id: 'task_3', day: 'Salı', timeSlot: '16:30 - 17:15', subject: 'Türkçe & Edebiyat', topic: '1. Tema: Oyun Dünyası & Sözcükte Anlam', durationMinutes: 45, isCompleted: false },
  { id: 'task_4', day: 'Salı', timeSlot: '17:30 - 18:15', subject: 'Kodlama & Robotik', topic: 'Bilişim Etiği & Problem Çözme Algoritmaları', durationMinutes: 45, isCompleted: true },
  { id: 'task_5', day: 'Çarşamba', timeSlot: '17:00 - 18:00', subject: 'Matematik', topic: '2. Tema: Sayılar ve Nicelikler - 1. Dönem Yazılı Provası', durationMinutes: 60, isCompleted: false },
  { id: 'task_6', day: 'Perşembe', timeSlot: '17:15 - 18:00', subject: 'İngilizce', topic: 'Unit 1: Hello! & Classroom Life', durationMinutes: 45, isCompleted: false },
  { id: 'task_7', day: 'Cuma', timeSlot: '16:00 - 17:00', subject: 'Sosyal Bilgiler & Tarih', topic: '1. Öğrenme Alanı: Birlikte Yaşamak & Evimiz Dünya', durationMinutes: 60, isCompleted: false },
  { id: 'task_8', day: 'Cumartesi', timeSlot: '11:00 - 12:30', subject: 'Fen Bilimleri', topic: '2. Ünite: Kuvveti Tanıyalım & Dinamometre Deneyi', durationMinutes: 90, isCompleted: false },
  { id: 'task_9', day: 'Pazar', timeSlot: '14:00 - 15:00', subject: 'Matematik', topic: '1. Dönem 2. Yazılı Açık Uçlu Soru Çözümü', durationMinutes: 60, isCompleted: false },
];

export const DEFAULT_SETTINGS = {
  speechRate: 1.0,
  speechPitch: 1.0,
  autoSpeak: true,
  continuousVoiceMode: false,
  soundEffects: true,
  simplicityMode: false,
};

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash: derived, salt: actualSalt };
}

function verifyPassword(password: string, storedHash: string, storedSalt: string): boolean {
  const derived = crypto.scryptSync(password, storedSalt, 64);
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function safeParseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export interface HydratedUserPayload {
  user: {
    id: string;
    name: string;
    email: string;
    avatar: string;
    gradeLevel: 'ilkokul' | 'ortaokul' | 'lise';
    role: 'ogrenci' | 'ogretmen' | 'veli';
    schoolLevel: string;
    classGrade: string;
    schoolName: string;
    targetExam: string;
    dailyGoalMinutes: number;
    xp: number;
    level: number;
    streakDays: number;
    badges: string[];
    completedLessons: string[];
    quizzesTaken: number;
    correctAnswersCount: number;
    isGoogleUser: boolean;
  };
  weeklyTasks: any[];
  settings: any;
  readArticleIds: string[];
  examResults: any[];
  mistakeNotes: any[];
}

function rowToHydratedPayload(row: any): HydratedUserPayload {
  return {
    user: {
      id: row.id,
      name: row.name,
      email: row.email,
      avatar: row.avatar || '🎓',
      gradeLevel: row.grade_level || 'ortaokul',
      role: row.role || 'ogrenci',
      schoolLevel: row.school_level || 'ortaokul',
      classGrade: row.class_grade || '5. Sınıf (Maarif Modeli)',
      schoolName: row.school_name || 'Cumhuriyet Ortaokulu',
      targetExam: row.target_exam || '5. Sınıf Maarif Modeli & LGS Temeli',
      dailyGoalMinutes: Number(row.daily_goal_minutes ?? 60),
      xp: Number(row.xp ?? 150),
      level: Number(row.level ?? 1),
      streakDays: Number(row.streak_days ?? 1),
      badges: safeParseJson<string[]>(row.badges_json, ['first_step']),
      completedLessons: safeParseJson<string[]>(row.completed_lessons_json, []),
      quizzesTaken: Number(row.quizzes_taken ?? 0),
      correctAnswersCount: Number(row.correct_answers_count ?? 0),
      isGoogleUser: Boolean(row.is_google_user),
    },
    weeklyTasks: safeParseJson<any[]>(row.weekly_tasks_json, DEFAULT_5TH_GRADE_TASKS),
    settings: { ...DEFAULT_SETTINGS, ...safeParseJson<Record<string, any>>(row.settings_json, {}) },
    readArticleIds: safeParseJson<string[]>(row.read_article_ids_json, []),
    examResults: safeParseJson<any[]>(row.exam_results_json, []),
    mistakeNotes: safeParseJson<any[]>(row.mistake_notes_json, []),
  };
}

function createSessionToken(userId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 30); // 30 days
  db.prepare(`INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)`).run(
    token,
    userId,
    now.toISOString(),
    expires.toISOString()
  );
  return token;
}

export function getUserByToken(token: string): HydratedUserPayload | null {
  if (!token) return null;
  const session = db
    .prepare(`SELECT user_id, expires_at FROM sessions WHERE token = ?`)
    .get(token) as { user_id: string; expires_at: string } | undefined;

  if (!session) return null;
  if (new Date(session.expires_at).getTime() < Date.now()) {
    db.prepare(`DELETE FROM sessions WHERE token = ?`).run(token);
    return null;
  }

  const userRow = db.prepare(`SELECT * FROM users WHERE id = ?`).get(session.user_id);
  if (!userRow) return null;
  return rowToHydratedPayload(userRow);
}

export function deleteSession(token: string): void {
  if (!token) return;
  db.prepare(`DELETE FROM sessions WHERE token = ?`).run(token);
}

export function registerUser(input: {
  email: string;
  password: string;
  name: string;
  role?: 'ogrenci' | 'ogretmen' | 'veli';
  gradeLevel?: 'ilkokul' | 'ortaokul' | 'lise';
  schoolLevel?: string;
  classGrade?: string;
  schoolName?: string;
  avatar?: string;
}) {
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(normalizedEmail);
  if (existing) {
    throw new Error('EMAIL_EXISTS');
  }

  const { hash, salt } = hashPassword(input.password);
  const id = 'usr_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  const now = new Date().toISOString();
  const gl = input.gradeLevel || 'ortaokul';
  const classGrade = input.classGrade || (gl === 'ilkokul' ? '4. Sınıf' : gl === 'ortaokul' ? '5. Sınıf (Maarif Modeli)' : '9. Sınıf');
  const schoolName = input.schoolName || (gl === 'ilkokul' ? 'Cumhuriyet İlkokulu' : gl === 'ortaokul' ? 'Cumhuriyet Ortaokulu' : 'Atatürk Anadolu Lisesi');
  const role = input.role || 'ogrenci';
  const avatar = input.avatar || (role === 'ogretmen' ? '👨‍🏫' : '👩‍🎓');

  db.prepare(`
    INSERT INTO users (
      id, email, password_hash, password_salt, name, avatar, role,
      grade_level, school_level, class_grade, school_name, target_exam,
      daily_goal_minutes, xp, level, streak_days, badges_json,
      completed_lessons_json, quizzes_taken, correct_answers_count,
      weekly_tasks_json, settings_json, read_article_ids_json, exam_results_json, mistake_notes_json,
      is_google_user, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    normalizedEmail,
    hash,
    salt,
    input.name.trim(),
    avatar,
    role,
    gl,
    input.schoolLevel || gl,
    classGrade,
    schoolName,
    gl === 'ortaokul' ? '5. Sınıf Maarif Modeli & Yazılı Başarısı' : gl === 'lise' ? 'YKS (TYT & AYT)' : 'Temel Eğitim',
    60,
    150,
    1,
    1,
    JSON.stringify(['first_step']),
    JSON.stringify([]),
    0,
    0,
    JSON.stringify(DEFAULT_5TH_GRADE_TASKS),
    JSON.stringify(DEFAULT_SETTINGS),
    JSON.stringify([]),
    JSON.stringify([]),
    JSON.stringify([]),
    0,
    now,
    now
  );

  const row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(id);
  const token = createSessionToken(id);
  return { token, ...rowToHydratedPayload(row) };
}

export function loginUser(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const row = db.prepare(`SELECT * FROM users WHERE email = ?`).get(normalizedEmail) as any;

  if (!row) {
    throw new Error('USER_NOT_FOUND');
  }

  const valid = verifyPassword(password, row.password_hash, row.password_salt);
  if (!valid) {
    throw new Error('INVALID_PASSWORD');
  }

  const token = createSessionToken(row.id);
  return { token, ...rowToHydratedPayload(row) };
}

export function upsertDemoOrSimulatedUser(input: {
  email: string;
  name: string;
  avatar?: string;
  role?: 'ogrenci' | 'ogretmen' | 'veli';
  gradeLevel?: 'ilkokul' | 'ortaokul' | 'lise';
  schoolLevel?: string;
  classGrade?: string;
  schoolName?: string;
  targetExam?: string;
  xp?: number;
  badges?: string[];
  isGoogleUser?: boolean;
}) {
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = db.prepare(`SELECT * FROM users WHERE email = ?`).get(normalizedEmail) as any;
  if (existing) {
    const token = createSessionToken(existing.id);
    return { token, ...rowToHydratedPayload(existing) };
  }

  const randomPass = crypto.randomBytes(16).toString('hex');
  const { hash, salt } = hashPassword(randomPass);
  const id = 'usr_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  const now = new Date().toISOString();
  const gl = input.gradeLevel || 'ortaokul';
  const xp = input.xp ?? 250;

  db.prepare(`
    INSERT INTO users (
      id, email, password_hash, password_salt, name, avatar, role,
      grade_level, school_level, class_grade, school_name, target_exam,
      daily_goal_minutes, xp, level, streak_days, badges_json,
      completed_lessons_json, quizzes_taken, correct_answers_count,
      weekly_tasks_json, settings_json, read_article_ids_json, exam_results_json, mistake_notes_json,
      is_google_user, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    normalizedEmail,
    hash,
    salt,
    input.name,
    input.avatar || '🚀',
    input.role || 'ogrenci',
    gl,
    input.schoolLevel || gl,
    input.classGrade || '5. Sınıf (Maarif Modeli)',
    input.schoolName || 'Cumhuriyet Ortaokulu',
    input.targetExam || '5. Sınıf Maarif Modeli & Yazılı Başarısı',
    60,
    xp,
    Math.floor(xp / 200) + 1,
    3,
    JSON.stringify(input.badges || ['first_step', 'math_genius']),
    JSON.stringify([]),
    1,
    4,
    JSON.stringify(DEFAULT_5TH_GRADE_TASKS),
    JSON.stringify(DEFAULT_SETTINGS),
    JSON.stringify([]),
    JSON.stringify([]),
    JSON.stringify([]),
    input.isGoogleUser ? 1 : 0,
    now,
    now
  );

  const row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(id);
  const token = createSessionToken(id);
  return { token, ...rowToHydratedPayload(row) };
}

export function syncUserProgress(
  userId: string,
  payload: {
    user?: Partial<HydratedUserPayload['user']>;
    weeklyTasks?: any[];
    settings?: any;
    readArticleIds?: string[];
    examResults?: any[];
    mistakeNotes?: any[];
  }
): HydratedUserPayload | null {
  const existing = db.prepare(`SELECT * FROM users WHERE id = ?`).get(userId) as any;
  if (!existing) return null;

  const u = payload.user || {};
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE users SET
      name = ?,
      avatar = ?,
      role = ?,
      grade_level = ?,
      school_level = ?,
      class_grade = ?,
      school_name = ?,
      target_exam = ?,
      daily_goal_minutes = ?,
      xp = ?,
      level = ?,
      streak_days = ?,
      badges_json = ?,
      completed_lessons_json = ?,
      quizzes_taken = ?,
      correct_answers_count = ?,
      weekly_tasks_json = ?,
      settings_json = ?,
      read_article_ids_json = ?,
      exam_results_json = ?,
      mistake_notes_json = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    u.name ?? existing.name,
    u.avatar ?? existing.avatar,
    u.role ?? existing.role,
    u.gradeLevel ?? existing.grade_level,
    u.schoolLevel ?? existing.school_level,
    u.classGrade ?? existing.class_grade,
    u.schoolName ?? existing.school_name,
    u.targetExam ?? existing.target_exam,
    u.dailyGoalMinutes ?? existing.daily_goal_minutes,
    u.xp ?? existing.xp,
    u.level ?? existing.level,
    u.streakDays ?? existing.streak_days,
    u.badges ? JSON.stringify(u.badges) : existing.badges_json,
    u.completedLessons ? JSON.stringify(u.completedLessons) : existing.completed_lessons_json,
    u.quizzesTaken ?? existing.quizzes_taken,
    u.correctAnswersCount ?? existing.correct_answers_count,
    payload.weeklyTasks ? JSON.stringify(payload.weeklyTasks) : existing.weekly_tasks_json,
    payload.settings ? JSON.stringify(payload.settings) : existing.settings_json,
    payload.readArticleIds ? JSON.stringify(payload.readArticleIds) : existing.read_article_ids_json,
    payload.examResults ? JSON.stringify(payload.examResults) : existing.exam_results_json,
    payload.mistakeNotes ? JSON.stringify(payload.mistakeNotes) : existing.mistake_notes_json,
    now,
    userId
  );

  const updated = db.prepare(`SELECT * FROM users WHERE id = ?`).get(userId);
  return rowToHydratedPayload(updated);
}

// ==========================================
// FILE VAULT / STORAGE FUNCTIONS
// ==========================================
export function slugifyTR(text: string): string {
  const map: Record<string, string> = {
    ç: 'c',
    Ç: 'c',
    ğ: 'g',
    Ğ: 'g',
    ı: 'i',
    I: 'i',
    İ: 'i',
    ö: 'o',
    Ö: 'o',
    ş: 's',
    Ş: 's',
    ü: 'u',
    Ü: 'u',
    â: 'a',
    Â: 'a',
    î: 'i',
    Î: 'i',
    û: 'u',
    Û: 'u',
  };
  return (text || '')
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

export function subjectToSlug(subject: string): string {
  const s = slugifyTR(subject || '');
  if (!s) return 'genel';
  if (s.startsWith('turkce')) return 'turkce';
  if (s.startsWith('sosyal-bilgiler')) return 'sosyal-bilgiler';
  if (s.startsWith('din-kulturu')) return 'din-kulturu';
  if (s.startsWith('bilisim')) return 'bilisim';
  return s;
}

export function ensureUniqueFileSlug(subjectSlug: string, fileName: string, excludeId?: string): string {
  const baseName = fileName.replace(/\.[^.]+$/, '');
  const baseSlug = slugifyTR(baseName) || 'dosya';
  let candidate = baseSlug;
  let suffix = 2;

  while (true) {
    const existing = excludeId
      ? db
          .prepare(`SELECT id FROM user_files WHERE subject_slug = ? AND file_slug = ? AND id != ?`)
          .get(subjectSlug, candidate, excludeId)
      : db
          .prepare(`SELECT id FROM user_files WHERE subject_slug = ? AND file_slug = ?`)
          .get(subjectSlug, candidate);

    if (!existing) {
      return candidate;
    }
    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
}

// Backfill slugs for any pre-existing files missing subject_slug / file_slug
try {
  const missingSlugRows = db
    .prepare(`SELECT id, file_name, subject FROM user_files WHERE subject_slug IS NULL OR subject_slug = '' OR file_slug IS NULL OR file_slug = ''`)
    .all() as any[];
  for (const row of missingSlugRows) {
    const sSlug = subjectToSlug(row.subject || 'Genel');
    const fSlug = ensureUniqueFileSlug(sSlug, row.file_name || 'dosya', row.id);
    db.prepare(`UPDATE user_files SET subject_slug = ?, file_slug = ? WHERE id = ?`).run(sSlug, fSlug, row.id);
  }
} catch (err) {
  console.warn('File slug backfill notice:', err);
}

export interface StoredFileRecord {
  id: string;
  ownerId: string;
  ownerEmail: string;
  ownerName: string;
  fileName: string;
  storedName: string;
  mimeType: string;
  category: 'pdf' | 'word' | 'image' | 'audio';
  sizeBytes: number;
  subject: string;
  unitTitle: string;
  description: string;
  visibility: 'private' | 'public';
  subjectSlug?: string;
  fileSlug?: string;
  publicUrl?: string;
  isOwner?: boolean;
  editedContent?: string | null;
  isEdited?: boolean;
  hasOriginalBackup?: boolean;
  createdAt: string;
  updatedAt?: string;
}

function mapFileRow(row: any, viewerId?: string): StoredFileRecord {
  const hasPersonalEdit = Boolean(row.pe_file_id);
  const hasPersonalStored = Boolean(row.pe_edited_stored_name);
  const subjectSlug = row.subject_slug || subjectToSlug(row.pe_subject || row.subject || 'Genel');
  const fileSlug = row.file_slug || slugifyTR((row.file_name || 'dosya').replace(/\.[^.]+$/, '')) || row.id;
  return {
    id: row.id,
    ownerId: row.owner_id,
    ownerEmail: row.owner_email,
    ownerName: row.owner_name,
    fileName: row.pe_file_name || row.file_name,
    storedName: row.pe_edited_stored_name || row.stored_name,
    mimeType: row.pe_edited_mime_type || row.mime_type,
    category: row.category,
    sizeBytes: Number(row.pe_edited_size_bytes ?? row.size_bytes),
    subject: row.pe_subject || row.subject,
    unitTitle:
      row.pe_unit_title !== null && row.pe_unit_title !== undefined
        ? row.pe_unit_title
        : row.unit_title || '',
    description:
      row.pe_description !== null && row.pe_description !== undefined
        ? row.pe_description
        : row.description || '',
    visibility: row.visibility === 'public' ? 'public' : 'private',
    subjectSlug,
    fileSlug,
    publicUrl: `/dosyalar/${subjectSlug}/${fileSlug}/`,
    isOwner: viewerId ? row.owner_id === viewerId : false,
    editedContent:
      row.pe_edited_content !== undefined ? row.pe_edited_content : row.edited_content ?? null,
    isEdited: hasPersonalEdit || Boolean(row.is_edited),
    hasOriginalBackup: hasPersonalStored || Boolean(row.original_stored_name),
    createdAt: row.created_at,
    updatedAt: row.pe_updated_at || row.updated_at || row.created_at,
  };
}

export function detectFileCategory(mimeType: string, fileName: string): 'pdf' | 'word' | 'image' | 'audio' {
  const lowerMime = mimeType.toLowerCase();
  const lowerName = fileName.toLowerCase();
  if (lowerMime === 'application/pdf' || lowerName.endsWith('.pdf')) return 'pdf';
  if (
    lowerMime.includes('wordprocessingml') ||
    lowerMime.includes('msword') ||
    lowerName.endsWith('.doc') ||
    lowerName.endsWith('.docx')
  ) {
    return 'word';
  }
  if (lowerMime.startsWith('image/') || /\.(png|jpe?g|webp|gif|svg)$/i.test(lowerName)) return 'image';
  if (lowerMime.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|webm)$/i.test(lowerName)) return 'audio';
  return 'pdf';
}

export function saveUploadedFile(input: {
  ownerId: string;
  ownerEmail: string;
  ownerName: string;
  fileName: string;
  storedName: string;
  mimeType: string;
  sizeBytes: number;
  subject: string;
  unitTitle?: string;
  description?: string;
  visibility?: 'private' | 'public';
}): StoredFileRecord {
  const id = 'file_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  const category = detectFileCategory(input.mimeType, input.fileName);
  const createdAt = new Date().toISOString();
  const visibility: 'private' | 'public' = input.visibility === 'public' ? 'public' : 'private';
  const subjectClean = input.subject || 'Genel';
  const subjectSlug = subjectToSlug(subjectClean);
  const fileSlug = ensureUniqueFileSlug(subjectSlug, input.fileName);

  db.prepare(`
    INSERT INTO user_files (
      id, owner_id, owner_email, owner_name, file_name, stored_name,
      mime_type, category, size_bytes, subject, unit_title, description, visibility,
      subject_slug, file_slug, edited_content, is_edited, original_stored_name, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    input.ownerId,
    input.ownerEmail,
    input.ownerName,
    input.fileName,
    input.storedName,
    input.mimeType,
    category,
    input.sizeBytes,
    subjectClean,
    input.unitTitle || '',
    input.description || '',
    visibility,
    subjectSlug,
    fileSlug,
    null,
    0,
    null,
    createdAt,
    createdAt
  );

  const row = db.prepare(`SELECT * FROM user_files WHERE id = ?`).get(id);
  return mapFileRow(row, input.ownerId);
}

export function listUserFiles(viewerId: string): StoredFileRecord[] {
  const rows = db
    .prepare(`
      SELECT
        uf.*,
        pe.file_id AS pe_file_id,
        pe.file_name AS pe_file_name,
        pe.subject AS pe_subject,
        pe.unit_title AS pe_unit_title,
        pe.description AS pe_description,
        pe.edited_content AS pe_edited_content,
        pe.edited_stored_name AS pe_edited_stored_name,
        pe.edited_mime_type AS pe_edited_mime_type,
        pe.edited_size_bytes AS pe_edited_size_bytes,
        pe.updated_at AS pe_updated_at
      FROM user_files uf
      LEFT JOIN user_file_personal_edits pe
        ON pe.file_id = uf.id AND pe.user_id = ?
      WHERE uf.owner_id = ? OR uf.visibility = 'public'
      ORDER BY uf.created_at DESC
    `)
    .all(viewerId, viewerId) as any[];
  return rows.map((r) => mapFileRow(r, viewerId));
}

export function getFileById(fileId: string): StoredFileRecord | null {
  const row = db.prepare(`SELECT * FROM user_files WHERE id = ?`).get(fileId);
  return row ? mapFileRow(row) : null;
}

export function getFileForViewer(fileId: string, viewerId: string): StoredFileRecord | null {
  const row = db
    .prepare(`
      SELECT
        uf.*,
        pe.file_id AS pe_file_id,
        pe.file_name AS pe_file_name,
        pe.subject AS pe_subject,
        pe.unit_title AS pe_unit_title,
        pe.description AS pe_description,
        pe.edited_content AS pe_edited_content,
        pe.edited_stored_name AS pe_edited_stored_name,
        pe.edited_mime_type AS pe_edited_mime_type,
        pe.edited_size_bytes AS pe_edited_size_bytes,
        pe.updated_at AS pe_updated_at
      FROM user_files uf
      LEFT JOIN user_file_personal_edits pe
        ON pe.file_id = uf.id AND pe.user_id = ?
      WHERE uf.id = ? AND (uf.owner_id = ? OR uf.visibility = 'public')
    `)
    .get(viewerId, fileId, viewerId) as any;
  return row ? mapFileRow(row, viewerId) : null;
}

export function getFileRawMetaBySlugs(subjectSlug: string, fileSlug: string): StoredFileRecord | null {
  const sSlug = slugifyTR(subjectSlug);
  const fSlug = slugifyTR(fileSlug);
  if (!sSlug || !fSlug) return null;
  const row = db
    .prepare(`SELECT * FROM user_files WHERE subject_slug = ? AND file_slug = ? LIMIT 1`)
    .get(sSlug, fSlug) as any;
  return row ? mapFileRow(row) : null;
}

export function getFileBySlugs(subjectSlug: string, fileSlug: string, viewerId?: string): StoredFileRecord | null {
  const sSlug = slugifyTR(subjectSlug);
  const fSlug = slugifyTR(fileSlug);
  if (!sSlug || !fSlug) return null;

  if (viewerId) {
    const row = db
      .prepare(`
        SELECT
          uf.*,
          pe.file_id AS pe_file_id,
          pe.file_name AS pe_file_name,
          pe.subject AS pe_subject,
          pe.unit_title AS pe_unit_title,
          pe.description AS pe_description,
          pe.edited_content AS pe_edited_content,
          pe.edited_stored_name AS pe_edited_stored_name,
          pe.edited_mime_type AS pe_edited_mime_type,
          pe.edited_size_bytes AS pe_edited_size_bytes,
          pe.updated_at AS pe_updated_at
        FROM user_files uf
        LEFT JOIN user_file_personal_edits pe
          ON pe.file_id = uf.id AND pe.user_id = ?
        WHERE uf.subject_slug = ? AND uf.file_slug = ? AND (uf.owner_id = ? OR uf.visibility = 'public')
        LIMIT 1
      `)
      .get(viewerId, sSlug, fSlug, viewerId) as any;
    return row ? mapFileRow(row, viewerId) : null;
  }

  const row = db
    .prepare(`SELECT * FROM user_files WHERE subject_slug = ? AND file_slug = ? AND visibility = 'public' LIMIT 1`)
    .get(sSlug, fSlug) as any;
  return row ? mapFileRow(row) : null;
}

export function listPublicFiles(limit = 100): StoredFileRecord[] {
  const safeLimit = Math.max(1, Math.min(200, Number(limit) || 100));
  const rows = db
    .prepare(`SELECT * FROM user_files WHERE visibility = 'public' ORDER BY created_at DESC LIMIT ?`)
    .all(safeLimit) as any[];
  return rows.map((r) => mapFileRow(r));
}

export function upsertSeededPublicFile(input: {
  id: string;
  fileName: string;
  storedName: string;
  mimeType: string;
  sizeBytes: number;
  subject: string;
  unitTitle: string;
  description: string;
  subjectSlug: string;
  fileSlug: string;
  createdAt: string;
}): void {
  const existingById = db
    .prepare(`SELECT id, owner_id FROM user_files WHERE id = ?`)
    .get(input.id) as { id: string; owner_id: string } | undefined;

  if (existingById) {
    if (existingById.owner_id === 'eduwiki_editorial') {
      db.prepare(`
        UPDATE user_files SET
          file_name = ?,
          stored_name = ?,
          mime_type = ?,
          category = 'word',
          size_bytes = ?,
          subject = ?,
          unit_title = ?,
          description = ?,
          visibility = 'public',
          subject_slug = ?,
          file_slug = ?,
          updated_at = ?
        WHERE id = ? AND owner_id = 'eduwiki_editorial'
      `).run(
        input.fileName,
        input.storedName,
        input.mimeType,
        input.sizeBytes,
        input.subject,
        input.unitTitle,
        input.description,
        input.subjectSlug,
        input.fileSlug,
        input.createdAt,
        input.id
      );
    }
    return;
  }

  const existingBySlug = db
    .prepare(`SELECT id FROM user_files WHERE subject_slug = ? AND file_slug = ?`)
    .get(input.subjectSlug, input.fileSlug);

  if (existingBySlug) {
    return;
  }

  db.prepare(`
    INSERT INTO user_files (
      id, owner_id, owner_email, owner_name, file_name, stored_name,
      mime_type, category, size_bytes, subject, unit_title, description, visibility,
      subject_slug, file_slug, edited_content, is_edited, original_stored_name, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'word', ?, ?, ?, ?, 'public', ?, ?, NULL, 0, NULL, ?, ?)
  `).run(
    input.id,
    'eduwiki_editorial',
    '',
    'EduWiki Akademi Yayın Kurulu',
    input.fileName,
    input.storedName,
    input.mimeType,
    input.sizeBytes,
    input.subject,
    input.unitTitle,
    input.description,
    input.subjectSlug,
    input.fileSlug,
    input.createdAt,
    input.createdAt
  );
}

export function updateFileVisibility(
  fileId: string,
  ownerId: string,
  visibility: 'private' | 'public'
): StoredFileRecord | null {
  const row = db
    .prepare(`SELECT id FROM user_files WHERE id = ? AND owner_id = ?`)
    .get(fileId, ownerId);
  if (!row) return null;

  const nextVisibility: 'private' | 'public' = visibility === 'public' ? 'public' : 'private';
  const now = new Date().toISOString();
  db.prepare(`UPDATE user_files SET visibility = ?, updated_at = ? WHERE id = ? AND owner_id = ?`).run(
    nextVisibility,
    now,
    fileId,
    ownerId
  );
  return getFileForViewer(fileId, ownerId);
}

export function updateUserFileEdits(input: {
  fileId: string;
  viewerId: string;
  fileName?: string;
  subject?: string;
  unitTitle?: string;
  description?: string;
  editedContent?: string | null;
  newStoredName?: string;
  newMimeType?: string;
  newSizeBytes?: number;
}): StoredFileRecord | null {
  const baseRow = db
    .prepare(`SELECT * FROM user_files WHERE id = ? AND (owner_id = ? OR visibility = 'public')`)
    .get(input.fileId, input.viewerId) as any;
  if (!baseRow) return null;

  const existingPe = db
    .prepare(`SELECT * FROM user_file_personal_edits WHERE file_id = ? AND user_id = ?`)
    .get(input.fileId, input.viewerId) as any;

  const now = new Date().toISOString();
  const nextFileName =
    typeof input.fileName === 'string' && input.fileName.trim()
      ? input.fileName.trim().slice(0, 200)
      : existingPe?.file_name || baseRow.file_name;
  const nextSubject =
    typeof input.subject === 'string' && input.subject.trim()
      ? input.subject.trim().slice(0, 80)
      : existingPe?.subject || baseRow.subject;
  const nextUnitTitle =
    typeof input.unitTitle === 'string'
      ? input.unitTitle.trim().slice(0, 120)
      : existingPe?.unit_title ?? baseRow.unit_title;
  const nextDescription =
    typeof input.description === 'string'
      ? input.description.trim().slice(0, 500)
      : existingPe?.description ?? baseRow.description;
  const nextEditedContent =
    input.editedContent !== undefined ? input.editedContent : existingPe?.edited_content ?? null;

  let nextStoredName = existingPe?.edited_stored_name || null;
  let nextMimeType = existingPe?.edited_mime_type || null;
  let nextSizeBytes = existingPe?.edited_size_bytes ?? null;

  if (input.newStoredName) {
    if (existingPe?.edited_stored_name && existingPe.edited_stored_name !== input.newStoredName) {
      const oldEditedPath = path.join(UPLOADS_DIR, existingPe.edited_stored_name);
      try {
        if (fs.existsSync(oldEditedPath)) fs.unlinkSync(oldEditedPath);
      } catch {}
    }
    nextStoredName = input.newStoredName;
    nextMimeType = input.newMimeType || baseRow.mime_type;
    nextSizeBytes =
      typeof input.newSizeBytes === 'number' && input.newSizeBytes > 0 ? input.newSizeBytes : baseRow.size_bytes;
  }

  db.prepare(`
    INSERT INTO user_file_personal_edits (
      file_id, user_id, file_name, subject, unit_title, description,
      edited_content, edited_stored_name, edited_mime_type, edited_size_bytes, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(file_id, user_id) DO UPDATE SET
      file_name = excluded.file_name,
      subject = excluded.subject,
      unit_title = excluded.unit_title,
      description = excluded.description,
      edited_content = excluded.edited_content,
      edited_stored_name = excluded.edited_stored_name,
      edited_mime_type = excluded.edited_mime_type,
      edited_size_bytes = excluded.edited_size_bytes,
      updated_at = excluded.updated_at
  `).run(
    input.fileId,
    input.viewerId,
    nextFileName,
    nextSubject,
    nextUnitTitle,
    nextDescription,
    nextEditedContent,
    nextStoredName,
    nextMimeType,
    nextSizeBytes,
    now
  );

  return getFileForViewer(input.fileId, input.viewerId);
}

export function resetUserFileEdits(fileId: string, viewerId: string): StoredFileRecord | null {
  const baseRow = db
    .prepare(`SELECT * FROM user_files WHERE id = ? AND (owner_id = ? OR visibility = 'public')`)
    .get(fileId, viewerId) as any;
  if (!baseRow) return null;

  const existingPe = db
    .prepare(`SELECT edited_stored_name FROM user_file_personal_edits WHERE file_id = ? AND user_id = ?`)
    .get(fileId, viewerId) as any;

  if (existingPe?.edited_stored_name) {
    const editedPath = path.join(UPLOADS_DIR, existingPe.edited_stored_name);
    try {
      if (fs.existsSync(editedPath)) fs.unlinkSync(editedPath);
    } catch {}
  }

  db.prepare(`DELETE FROM user_file_personal_edits WHERE file_id = ? AND user_id = ?`).run(fileId, viewerId);

  // Also clear any legacy owner-level flags if present
  if (baseRow.owner_id === viewerId && baseRow.is_edited) {
    db.prepare(`UPDATE user_files SET edited_content = NULL, is_edited = 0, updated_at = ? WHERE id = ?`).run(
      new Date().toISOString(),
      fileId
    );
  }

  return getFileForViewer(fileId, viewerId);
}

export function deleteFileRecord(fileId: string, ownerId: string): boolean {
  const row = db
    .prepare(`SELECT * FROM user_files WHERE id = ? AND owner_id = ?`)
    .get(fileId, ownerId) as any;
  if (!row) return false;

  const peRows = db
    .prepare(`SELECT edited_stored_name FROM user_file_personal_edits WHERE file_id = ?`)
    .all(fileId) as any[];

  const filesToDelete = [
    row.stored_name,
    row.original_stored_name,
    ...peRows.map((p) => p.edited_stored_name),
  ].filter(Boolean);

  for (const fname of new Set(filesToDelete)) {
    const filePath = path.join(UPLOADS_DIR, fname);
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (e) {
      console.warn('Could not unlink file from disk:', e);
    }
  }

  db.prepare(`DELETE FROM user_file_personal_edits WHERE file_id = ?`).run(fileId);
  db.prepare(`DELETE FROM user_files WHERE id = ? AND owner_id = ?`).run(fileId, ownerId);
  return true;
}

// Seed default demo accounts if not yet present so demo buttons work cleanly
try {
  const demoStudent = db.prepare(`SELECT id FROM users WHERE email = ?`).get('ogrenci@eduwiki.org');
  if (!demoStudent) {
    registerUser({
      email: 'ogrenci@eduwiki.org',
      password: 'eduwiki_demo_password_2026',
      name: 'Zeynep Kaya (5. Sınıf)',
      role: 'ogrenci',
      gradeLevel: 'ortaokul',
      schoolLevel: 'ortaokul',
      classGrade: '5. Sınıf (Maarif Modeli)',
      schoolName: 'Cumhuriyet Ortaokulu',
      avatar: '👩‍🎓',
    });
  }
} catch (err) {
  console.warn('Demo seed notice:', err);
}

// ==========================================
// PASSWORD RESET (ŞİFREMİ UNUTTUM) FUNCTIONS
// ==========================================
export function createPasswordResetRequest(email: string): {
  resetCode: string;
  expiresInMinutes: number;
  isGoogleUser: boolean;
} {
  const normalizedEmail = email.trim().toLowerCase();
  const userRow = db
    .prepare(`SELECT id, email, is_google_user FROM users WHERE email = ?`)
    .get(normalizedEmail) as { id: string; email: string; is_google_user: number } | undefined;

  if (!userRow) {
    throw new Error('USER_NOT_FOUND');
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const { hash, salt } = hashPassword(code);
  const id = 'rst_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  const now = new Date();
  const expiresMinutes = 15;
  const expiresAt = new Date(now.getTime() + expiresMinutes * 60 * 1000).toISOString();

  // Invalidate any previous unused reset codes for this user
  db.prepare(`UPDATE password_resets SET used_at = ? WHERE user_id = ? AND used_at IS NULL`).run(
    now.toISOString(),
    userRow.id
  );

  db.prepare(`
    INSERT INTO password_resets (
      id, user_id, email, code_hash, code_salt, attempts, expires_at, used_at, created_at
    ) VALUES (?, ?, ?, ?, ?, 0, ?, NULL, ?)
  `).run(id, userRow.id, normalizedEmail, hash, salt, expiresAt, now.toISOString());

  return {
    resetCode: code,
    expiresInMinutes: expiresMinutes,
    isGoogleUser: Boolean(userRow.is_google_user),
  };
}

export function completePasswordReset(email: string, code: string, newPassword: string): void {
  const normalizedEmail = email.trim().toLowerCase();
  const cleanCode = code.trim();
  if (!cleanCode || cleanCode.length !== 6) {
    throw new Error('INVALID_CODE');
  }
  if (!newPassword || newPassword.length < 6) {
    throw new Error('WEAK_PASSWORD');
  }

  const resetRow = db
    .prepare(`
      SELECT * FROM password_resets
      WHERE email = ? AND used_at IS NULL
      ORDER BY created_at DESC
      LIMIT 1
    `)
    .get(normalizedEmail) as
    | {
        id: string;
        user_id: string;
        code_hash: string;
        code_salt: string;
        attempts: number;
        expires_at: string;
      }
    | undefined;

  if (!resetRow) {
    throw new Error('RESET_NOT_FOUND');
  }

  if (new Date(resetRow.expires_at).getTime() < Date.now()) {
    throw new Error('CODE_EXPIRED');
  }

  if (Number(resetRow.attempts || 0) >= 5) {
    throw new Error('TOO_MANY_ATTEMPTS');
  }

  const valid = verifyPassword(cleanCode, resetRow.code_hash, resetRow.code_salt);
  if (!valid) {
    db.prepare(`UPDATE password_resets SET attempts = attempts + 1 WHERE id = ?`).run(resetRow.id);
    throw new Error('INVALID_CODE');
  }

  const { hash, salt } = hashPassword(newPassword);
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE users SET
      password_hash = ?,
      password_salt = ?,
      updated_at = ?
    WHERE id = ?
  `).run(hash, salt, now, resetRow.user_id);

  db.prepare(`UPDATE password_resets SET used_at = ? WHERE id = ?`).run(now, resetRow.id);

  // Revoke all previous sessions for security after password change
  db.prepare(`DELETE FROM sessions WHERE user_id = ?`).run(resetRow.user_id);
}

// ==========================================
// SUPPORT TICKETS (/destek) FUNCTIONS
// ==========================================
export interface SupportTicketRecord {
  id: string;
  ticketCode: string;
  name: string;
  email: string;
  category: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export function createSupportTicket(input: {
  userId?: string;
  name: string;
  email: string;
  category: string;
  subject: string;
  message: string;
}): SupportTicketRecord {
  const id = 'tkt_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
  const ticketCode = `EDW-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const createdAt = new Date().toISOString();

  const name = input.name.trim().slice(0, 100);
  const email = input.email.trim().toLowerCase().slice(0, 140);
  const category = input.category.trim().slice(0, 60);
  const subject = input.subject.trim().slice(0, 160);
  const message = input.message.trim().slice(0, 2500);

  db.prepare(`
    INSERT INTO support_tickets (
      id, ticket_code, user_id, name, email, category, subject, message, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'open', ?)
  `).run(id, ticketCode, input.userId || null, name, email, category, subject, message, createdAt);

  return {
    id,
    ticketCode,
    name,
    email,
    category,
    subject,
    message,
    status: 'open',
    createdAt,
  };
}

export function lookupSupportTicket(ticketCode: string, email: string): SupportTicketRecord | null {
  const cleanCode = ticketCode.trim().toUpperCase();
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanCode || !cleanEmail) return null;

  const row = db
    .prepare(`SELECT * FROM support_tickets WHERE ticket_code = ? AND email = ? LIMIT 1`)
    .get(cleanCode, cleanEmail) as any;

  if (!row) return null;
  return {
    id: row.id,
    ticketCode: row.ticket_code,
    name: row.name,
    email: row.email,
    category: row.category,
    subject: row.subject,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
  };
}

