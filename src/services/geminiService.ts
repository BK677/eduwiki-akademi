import { GradeLevel, AIModelType, Quiz } from '../types';
import { DEFAULT_GEMINI_MODEL } from '../config/geminiModels';

const API_BASE = ((import.meta as any).env?.VITE_API_BASE_URL || '').replace(/\/+$/, '');

const HTML_RESPONSE_ERROR =
  'Sunucu şu an beklenen JSON yanıtını veremiyor. Servis yeniden başlıyor olabilir veya bu alan adında yalnızca statik ön yüz yayınlanıyor olabilir. Lütfen birkaç saniye sonra tekrar deneyin.';

function looksLikeHtml(text: string): boolean {
  const trimmed = text.trimStart().toLowerCase();
  return (
    trimmed.startsWith('<!doctype') ||
    trimmed.startsWith('<html') ||
    trimmed.startsWith('<head') ||
    trimmed.startsWith('<body') ||
    trimmed.startsWith('<')
  );
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function requestApiJson<T>(
  endpoint: string,
  options: RequestInit = {},
  retries = 1
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;

  for (let attempt = 0; attempt <= retries; attempt++) {
    let response: Response;
    try {
      response = await fetch(url, {
        ...options,
        headers: {
          Accept: 'application/json',
          ...(options.body ? { 'Content-Type': 'application/json' } : {}),
          ...(options.headers || {}),
        },
        cache: 'no-store',
      });
    } catch {
      if (attempt < retries) {
        await sleep(1200);
        continue;
      }
      throw new Error('Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.');
    }

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    const rawText = await response.text();
    const isTransientStatus = response.status === 502 || response.status === 503 || response.status === 504;
    const isHtmlBody = !contentType.includes('application/json') && looksLikeHtml(rawText);

    if (isHtmlBody) {
      // Retry once briefly for cold-start wake-up pages (e.g. Render spin-up) or server reload
      if (attempt < retries) {
        await sleep(1600);
        continue;
      }
      throw new Error(HTML_RESPONSE_ERROR);
    }

    let parsed: any = null;
    if (rawText.trim()) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        if (attempt < retries && isTransientStatus) {
          await sleep(1400);
          continue;
        }
        throw new Error(HTML_RESPONSE_ERROR);
      }
    }

    if (!response.ok) {
      if (attempt < retries && isTransientStatus) {
        await sleep(1400);
        continue;
      }
      const message =
        parsed && typeof parsed.error === 'string' && parsed.error.trim()
          ? parsed.error
          : `İstek tamamlanamadı (Hata kodu: ${response.status}).`;
      throw new Error(message);
    }

    return parsed as T;
  }

  throw new Error('İstek tamamlanamadı. Lütfen tekrar deneyin.');
}

export async function askGeminiTeacher(
  message: string,
  history: { role: 'user' | 'assistant'; content: string }[],
  gradeLevel: GradeLevel,
  subject: string,
  model: AIModelType = DEFAULT_GEMINI_MODEL
): Promise<{ text: string; boardContent?: string; modelUsed: string; timestamp: string }> {
  return requestApiJson('/api/gemini/chat', {
    method: 'POST',
    body: JSON.stringify({ message, history, gradeLevel, subject, model }),
  });
}

export async function generateGeminiQuiz(
  subject: string,
  topic: string,
  gradeLevel: GradeLevel,
  model: AIModelType = DEFAULT_GEMINI_MODEL
): Promise<Quiz & { modelUsed?: string }> {
  return requestApiJson('/api/gemini/generate-quiz', {
    method: 'POST',
    body: JSON.stringify({ subject, topic, gradeLevel, model }),
  });
}

export async function explainCodeWithGemini(
  code: string,
  language: string,
  gradeLevel: GradeLevel,
  action: 'explain' | 'debug' | 'optimize' | 'run_explain' = 'explain',
  model: AIModelType = DEFAULT_GEMINI_MODEL
): Promise<string> {
  const data = await requestApiJson<{ explanation: string }>('/api/gemini/explain-code', {
    method: 'POST',
    body: JSON.stringify({ code, language, gradeLevel, action, model }),
  });
  return data.explanation;
}

export async function askVideoQuestion(
  videoTitle: string,
  videoTopic: string,
  question: string,
  gradeLevel: GradeLevel,
  model: AIModelType = DEFAULT_GEMINI_MODEL
): Promise<string> {
  const data = await requestApiJson<{ answer: string }>('/api/gemini/video-qa', {
    method: 'POST',
    body: JSON.stringify({ videoTitle, videoTopic, question, gradeLevel, model }),
  });
  return data.answer;
}

export async function generateWeeklySchedule(
  gradeLevel: GradeLevel,
  focusArea: string,
  model: AIModelType = DEFAULT_GEMINI_MODEL
): Promise<{ weeklyGoal: string; tasks: any[]; modelUsed?: string }> {
  return requestApiJson('/api/gemini/generate-schedule', {
    method: 'POST',
    body: JSON.stringify({ gradeLevel, focusArea, model }),
  });
}

export async function generateSummaryWithFlashcards(
  subject: string,
  topic: string,
  gradeLevel: GradeLevel,
  model: AIModelType = DEFAULT_GEMINI_MODEL
): Promise<{
  summary: string;
  flashcards: { front: string; back: string }[];
  memoryTip: string;
  modelUsed?: string;
}> {
  return requestApiJson('/api/gemini/generate-summary', {
    method: 'POST',
    body: JSON.stringify({ subject, topic, gradeLevel, model }),
  });
}

export async function checkSystemHealth(): Promise<{
  status: string;
  hasKey: boolean;
  defaultModel?: string;
}> {
  try {
    return await requestApiJson('/api/health', { method: 'GET' }, 0);
  } catch {
    return { status: 'error', hasKey: false };
  }
}

export async function askMaarif5Coach(
  subject: string,
  unitTitle: string,
  question: string,
  model: AIModelType = DEFAULT_GEMINI_MODEL
): Promise<{ text: string; modelUsed: string; timestamp: string }> {
  const customMessage = `Türkiye Yüzyılı Maarif Modeli 5. Sınıf ${subject} dersi, "${unitTitle}" ünitesiyle ilgili sorum: ${question}`;
  return askGeminiTeacher(customMessage, [], 'ortaokul', subject, model);
}
