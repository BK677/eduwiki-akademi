import { AIModelType, GradeLevel, Quiz } from '../types';

export interface ChatResponse {
  text: string;
  boardContent?: string;
  modelUsed: string;
}

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  try {
    const customKey = localStorage.getItem('gemini_user_api_key');
    if (customKey && customKey.trim()) {
      headers['x-gemini-api-key'] = customKey.trim();
    }
  } catch {
    // Ignore localStorage errors
  }
  return headers;
}

function parseSafeJson(rawText: string): { ok: boolean; data: any; isHtml: boolean } {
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

async function postApiJson<T>(
  url: string,
  body: Record<string, any>,
  defaultErrorMsg: string,
  retries = 1,
  extraHeaders: Record<string, string> = {}
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { ...getHeaders(), ...extraHeaders },
        body: JSON.stringify(body),
      });

      const rawText = await res.text();
      const parsed = parseSafeJson(rawText);

      // If server/proxy is restarting or returned an HTML error/SPA page, retry briefly
      if (parsed.isHtml || !parsed.ok) {
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 500));
          continue;
        }
        throw new Error(
          res.ok
            ? 'Sunucu şu an JSON yerine geçici bir HTML sayfası döndürdü. Lütfen tekrar deneyin.'
            : `${defaultErrorMsg} (${res.status})`
        );
      }

      if (!res.ok) {
        throw new Error(parsed.data?.error || `${defaultErrorMsg} (${res.status})`);
      }

      return parsed.data as T;
    } catch (err: any) {
      const message = String(err?.message || '');
      const isNetworkFailure =
        err instanceof TypeError ||
        message.toLowerCase().includes('failed to fetch') ||
        message.toLowerCase().includes('network');

      lastError = new Error(
        isNetworkFailure
          ? 'Sunucuya şu an ulaşılamıyor. Bağlantı yeniden kuruluyor, lütfen birkaç saniye sonra tekrar deneyin.'
          : message || defaultErrorMsg
      );

      if (isNetworkFailure && attempt < retries) {
        await new Promise((r) => setTimeout(r, 600));
        continue;
      }
      break;
    }
  }

  throw lastError || new Error(defaultErrorMsg);
}

export async function askGeminiTeacher(
  message: string,
  history: { role: string; content: string }[],
  gradeLevel: GradeLevel,
  subject: string,
  model: AIModelType
): Promise<ChatResponse> {
  try {
    return await postApiJson<ChatResponse>(
      '/api/gemini/chat',
      { message, history, gradeLevel, subject, model },
      'Sunucu hatası'
    );
  } catch (error: any) {
    console.warn('askGeminiTeacher notice:', error?.message || error);
    throw error;
  }
}

export async function generateGeminiQuiz(
  subject: string,
  topic: string,
  gradeLevel: GradeLevel,
  model: AIModelType
): Promise<Quiz> {
  try {
    return await postApiJson<Quiz>(
      '/api/gemini/generate-quiz',
      { subject, topic, gradeLevel, model },
      'Test oluşturulamadı'
    );
  } catch (error: any) {
    console.warn('generateGeminiQuiz notice:', error?.message || error);
    throw error;
  }
}

export async function explainCodeWithGemini(
  code: string,
  language: string,
  gradeLevel: GradeLevel,
  action: 'explain' | 'debug' | 'run_explain'
): Promise<string> {
  try {
    const data = await postApiJson<{ result?: string }>(
      '/api/gemini/explain-code',
      { code, language, gradeLevel, action },
      'Kod açıklanamadı'
    );
    return data.result || 'Açıklama alınamadı.';
  } catch (error: any) {
    console.warn('explainCodeWithGemini notice:', error?.message || error);
    throw error;
  }
}

export async function askVideoQuestion(
  videoTitle: string,
  videoTopic: string,
  question: string,
  gradeLevel: GradeLevel
): Promise<string> {
  try {
    const data = await postApiJson<{ answer?: string }>(
      '/api/gemini/ask-video',
      { videoTitle, videoTopic, question, gradeLevel },
      'Video sorusu yanıtlanamadı'
    );
    return data.answer || 'Cevap alınamadı.';
  } catch (error: any) {
    console.warn('askVideoQuestion notice:', error?.message || error);
    throw error;
  }
}

export async function generateWeeklySchedule(
  gradeLevel: GradeLevel,
  focusArea: string,
  model: AIModelType
) {
  try {
    return await postApiJson<any>(
      '/api/gemini/generate-schedule',
      { gradeLevel, focusArea, model },
      'Ders programı oluşturulamadı'
    );
  } catch (error: any) {
    console.warn('generateWeeklySchedule notice:', error?.message || error);
    throw error;
  }
}

export async function generateSummaryWithFlashcards(
  subject: string,
  topic: string,
  gradeLevel: GradeLevel
) {
  try {
    return await postApiJson<any>(
      '/api/gemini/generate-summary',
      { subject, topic, gradeLevel },
      'Özet oluşturulamadı'
    );
  } catch (error: any) {
    console.warn('generateSummaryWithFlashcards fallback triggered:', error?.message || error);
    throw error;
  }
}

export async function checkSystemHealth() {
  try {
    const res = await fetch('/api/health', { headers: { Accept: 'application/json' } });
    const raw = await res.text();
    const parsed = parseSafeJson(raw);
    if (!res.ok || !parsed.ok) return { status: 'error', hasKey: false };
    return parsed.data;
  } catch {
    return { status: 'offline', hasKey: false };
  }
}

export async function askMaarif5Coach(
  subject: string,
  unitTitle: string,
  userQuestion: string,
  model: AIModelType = 'gemini-4-hydrogen'
): Promise<ChatResponse> {
  const customMessage = `[Türkiye Yüzyılı Maarif Modeli - 5. Sınıf ${subject} Dersi, "${unitTitle}" Ünitesi]\nSoru / İstek: ${userQuestion}\nLütfen MEB Türkiye Yüzyılı Maarif Modeli 5. sınıf kazanımlarına tam uyumlu, 10-11 yaşındaki bir 5. sınıf öğrencisinin anlayacağı samimi, cesaretlendirici, net, adım adım pedagojik bir dille yanıtla. Sonuna pratik bir tahta özeti [TAHTA]...[/TAHTA] ekle.`;
  return askGeminiTeacher(customMessage, [], 'ortaokul', subject, model);
}

export async function generateGeminiArticle(
  topic: string,
  category: string,
  gradeLevel: GradeLevel = 'ortaokul',
  model: AIModelType = 'gemini-4-hydrogen'
) {
  try {
    return await postApiJson<any>(
      '/api/gemini/generate-article',
      { topic, category, gradeLevel, model },
      'Makale oluşturulamadı'
    );
  } catch (error: any) {
    console.warn('generateGeminiArticle notice:', error?.message || error);
    throw error;
  }
}

export interface FileSummaryResult {
  mode: 'summary';
  modelUsed: string;
  summary: {
    title: string;
    summary: string;
    keyPoints: string[];
    flashcards: { front: string; back: string }[];
    memoryTip: string;
  };
}

export interface FileQuizResult {
  mode: 'quiz';
  modelUsed: string;
  quiz: Quiz;
}

export async function analyzeUploadedFile(
  fileId: string,
  authToken: string,
  action: 'summary' | 'quiz',
  model: AIModelType = 'gemini-4-hydrogen'
): Promise<FileSummaryResult | FileQuizResult> {
  return postApiJson<FileSummaryResult | FileQuizResult>(
    `/api/files/${encodeURIComponent(fileId)}/analyze`,
    { action, model },
    'Dosya yapay zekâ tarafından analiz edilemedi',
    1,
    { Authorization: `Bearer ${authToken}` }
  );
}

export interface PythonRunResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  timedOut: boolean;
  durationMs: number;
  runtime: string;
}

export async function runPythonOnServer(code: string): Promise<PythonRunResult> {
  return postApiJson<PythonRunResult>(
    '/api/code/run-python',
    { code },
    'Python kodu sunucuda çalıştırılamadı'
  );
}

export interface PhotoSolveResult {
  detectedSubject: string;
  transcribedQuestion: string;
  steps: string[];
  finalAnswer: string;
  keyTip: string;
  modelUsed: string;
}

export async function solveQuestionFromPhoto(
  imageBase64: string,
  mimeType: string,
  subject: string,
  prompt: string,
  gradeLevel: GradeLevel,
  model: AIModelType = 'gemini-4-hydrogen'
): Promise<PhotoSolveResult> {
  return postApiJson<PhotoSolveResult>(
    '/api/gemini/solve-photo',
    { imageBase64, mimeType, subject, prompt, gradeLevel, model },
    'Fotoğraftaki soru analiz edilemedi'
  );
}

export interface SpeechEvalResult {
  score: number;
  fluencyNote: string;
  strength: string;
  tips: string[];
  nextChallenge: string;
  modelUsed: string;
}

export async function evaluateSpeechWithGemini(payload: {
  mode: 'turkish_speaking' | 'english_pronunciation';
  promptTopic?: string;
  expectedText?: string;
  userTranscript: string;
  gradeLevel: GradeLevel;
  model: AIModelType;
}): Promise<SpeechEvalResult> {
  return postApiJson<SpeechEvalResult>(
    '/api/gemini/evaluate-speech',
    payload,
    'Konuşma değerlendirmesi yapılamadı'
  );
}

export interface MindMapChildNode {
  id: string;
  label: string;
  detail: string;
}

export interface MindMapBranch {
  id: string;
  label: string;
  color: string;
  children: MindMapChildNode[];
}

export interface MindMapPayload {
  rootTitle: string;
  branches: MindMapBranch[];
  modelUsed?: string;
}

export async function generateMindMapWithGemini(payload: {
  topic: string;
  subject: string;
  sourceText?: string;
  gradeLevel: GradeLevel;
  model: AIModelType;
}): Promise<MindMapPayload> {
  return postApiJson<MindMapPayload>(
    '/api/gemini/generate-mindmap',
    payload,
    'Zihin haritası oluşturulamadı'
  );
}

export interface ABExamQuestion {
  number: number;
  question: string;
  points: number;
  kazanim: string;
  answer: string;
}

export interface ABExamPayload {
  title: string;
  groupA: ABExamQuestion[];
  groupB: ABExamQuestion[];
  modelUsed?: string;
}

export async function generateABExamWithGemini(payload: {
  subject: string;
  term: string;
  questionCount: number;
  gradeLevel: GradeLevel;
  model: AIModelType;
}): Promise<ABExamPayload> {
  return postApiJson<ABExamPayload>(
    '/api/gemini/generate-ab-exam',
    payload,
    'A/B yazılı kâğıdı oluşturulamadı'
  );
}

export interface SqlQueryResult {
  columns?: string[];
  rows?: (string | number | null)[][];
  rowCount?: number;
  durationMs?: number;
  error?: string;
}

export async function runSqlQueryOnServer(sql: string): Promise<SqlQueryResult> {
  return postApiJson<SqlQueryResult>(
    '/api/sql/query',
    { sql },
    'SQL sorgusu çalıştırılamadı'
  );
}





