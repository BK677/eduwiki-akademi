import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.set('trust proxy', 1);
app.use(express.json({ limit: '4mb' }));

// Prevent proxies/CDNs from caching API responses or transient errors
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

const DEFAULT_MODEL = 'gemini-3.5-flash';

const WORKING_MODELS = [
  {
    id: 'gemini-3.5-flash',
    name: 'Gemini 3.5 Flash',
    tier: 'Önerilen',
    recommended: true,
  },
  {
    id: 'gemini-3.6-flash',
    name: 'Gemini 3.6 Flash',
    tier: 'Dengeli',
  },
  {
    id: 'gemini-3.7-flash',
    name: 'Gemini 3.7 Flash',
    tier: 'Gelişmiş',
  },
  {
    id: 'gemini-3.8-flash',
    name: 'Gemini 3.8 Flash',
    tier: 'Yüksek Performans',
  },
  {
    id: 'gemini-3.5-flash-lite',
    name: 'Gemini 3.5 Flash Lite',
    tier: 'Hızlı',
  },
  {
    id: 'gemini-3.1-flash-lite',
    name: 'Gemini 3.1 Flash Lite',
    tier: 'Ultra Hafif',
  },
  {
    id: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    tier: 'Yeni Nesil',
  },
] as const;

const ALLOWED_MODEL_IDS = new Set<string>(WORKING_MODELS.map((m) => m.id));

const FALLBACK_CHAIN: string[] = [
  'gemini-3.5-flash',
  'gemini-3.6-flash',
  'gemini-3.7-flash',
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
];

function getServerApiKey(): string {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key || key === 'MY_GEMINI_API_KEY' || key === 'your_api_key_here') {
    return '';
  }
  return key;
}

function createAIClient(): GoogleGenAI {
  const apiKey = getServerApiKey();
  if (!apiKey) {
    const err = new Error('Sunucuda GEMINI_API_KEY ortam değişkeni tanımlı değil.') as Error & { status?: number };
    err.status = 503;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getGradeLabel(gradeLevel: string): string {
  if (gradeLevel === 'ilkokul') return 'İlkokul (1–4. Sınıf)';
  if (gradeLevel === 'lise') return 'Lise (9–12. Sınıf / YKS)';
  return 'Ortaokul (5–8. Sınıf / Maarif Modeli & LGS)';
}

function buildModelSequence(requestedModel?: string): string[] {
  const normalized = typeof requestedModel === 'string' && ALLOWED_MODEL_IDS.has(requestedModel.trim())
    ? requestedModel.trim()
    : DEFAULT_MODEL;
  return Array.from(new Set([normalized, ...FALLBACK_CHAIN]));
}

async function generateWithFallback(params: {
  requestedModel?: string;
  contents: any;
  systemInstruction?: string;
  responseMimeType?: string;
}): Promise<{ text: string; modelUsed: string }> {
  const ai = createAIClient();
  const sequence = buildModelSequence(params.requestedModel);
  let lastError: any = null;

  for (let i = 0; i < sequence.length; i++) {
    const modelId = sequence[i];
    const timeoutMs = i === 0 ? 20000 : 14000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const config: Record<string, any> = {
        abortSignal: controller.signal,
      };
      if (params.systemInstruction) {
        config.systemInstruction = params.systemInstruction;
      }
      if (params.responseMimeType) {
        config.responseMimeType = params.responseMimeType;
      }

      const response = await ai.models.generateContent({
        model: modelId,
        contents: params.contents,
        config,
      });

      const text = (response.text || '').trim();
      if (!text) {
        throw new Error(`${modelId} boş yanıt döndürdü.`);
      }

      return { text, modelUsed: modelId };
    } catch (err: any) {
      lastError = err;
      const status = err?.status || err?.statusCode || 0;
      const msg = String(err?.message || '');
      // Stop immediately on explicit authentication failures
      if (status === 401 || status === 403 || msg.includes('API_KEY_INVALID')) {
        break;
      }
      // Continue failover chain for 404, 429, 500, 503, 504, timeouts, empty outputs
      continue;
    } finally {
      clearTimeout(timer);
    }
  }

  const finalErr = new Error(
    getFriendlyErrorMessage(lastError)
  ) as Error & { status?: number };
  finalErr.status = lastError?.status && lastError.status >= 400 && lastError.status < 600 ? lastError.status : 502;
  throw finalErr;
}

function getFriendlyErrorMessage(err: any): string {
  const status = err?.status || err?.statusCode || 0;
  const raw = String(err?.message || '');
  if (raw.includes('GEMINI_API_KEY ortam değişkeni tanımlı değil')) {
    return raw;
  }
  if (status === 401 || status === 403 || raw.includes('API_KEY_INVALID')) {
    return 'API anahtarı doğrulanamadı. Lütfen sunucu ortam değişkenlerini kontrol edin.';
  }
  if (status === 429 || raw.toLowerCase().includes('quota') || raw.toLowerCase().includes('resource_exhausted')) {
    return 'Kullanım kotası geçici olarak doldu. Lütfen kısa bir süre sonra tekrar deneyin.';
  }
  if (err?.name === 'AbortError' || raw.toLowerCase().includes('abort')) {
    return 'İstek zaman aşımına uğradı. Lütfen tekrar deneyin veya daha hızlı bir model seçin.';
  }
  if (status === 503 || status === 504 || raw.toLowerCase().includes('unavailable')) {
    return 'Hizmet geçici olarak yoğun. Lütfen birkaç saniye sonra tekrar deneyin.';
  }
  return 'Yanıt şu an oluşturulamadı. Lütfen tekrar deneyin.';
}

function parseJsonFromModelText<T>(rawText: string): T {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const startObj = cleaned.indexOf('{');
    const endObj = cleaned.lastIndexOf('}');
    if (startObj !== -1 && endObj !== -1 && endObj > startObj) {
      return JSON.parse(cleaned.slice(startObj, endObj + 1)) as T;
    }
    throw new Error('Model yanıtı beklenen JSON biçiminde değil.');
  }
}

function sendApiError(res: express.Response, err: any, fallbackStatus = 500) {
  const status = typeof err?.status === 'number' ? err.status : fallbackStatus;
  res.status(status).json({
    error: getFriendlyErrorMessage(err),
  });
}

// --- HEALTH & METADATA ROUTES ---

app.get('/api/ping', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    hasKey: Boolean(getServerApiKey()),
    defaultModel: DEFAULT_MODEL,
    modelsCount: WORKING_MODELS.length,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/gemini/models', (_req, res) => {
  res.json({
    defaultModel: DEFAULT_MODEL,
    models: WORKING_MODELS,
  });
});

// --- GEMINI EDUCATIONAL ROUTES ---

app.post('/api/gemini/chat', async (req, res) => {
  try {
    const {
      message,
      history = [],
      gradeLevel = 'ortaokul',
      subject = 'Genel',
      model = DEFAULT_MODEL,
    } = req.body || {};

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Lütfen bir soru veya mesaj yazın.' });
    }

    const gradeLabel = getGradeLabel(gradeLevel);
    const systemInstruction = `Sen EduWiki Akademi bünyesinde görev yapan deneyimli, sabırlı ve anlaşılır bir Türk öğretmensin.
Öğrenci seviyesi: ${gradeLabel}
Ders: ${subject}

İlkeler:
- MEB müfredatına ve güncel Türkiye Yüzyılı Maarif Modeline uygun, bilimsel olarak doğru açıklamalar yap.
- Açık, doğal ve akademik olarak özenli bir Türkçe kullan; gereksiz süsleme veya aşırı emoji kullanma.
- Adım adım anlat, kısa örnekler ver ve gerekirse öğrencinin pekiştirmesi için sonda 1 kısa kontrol sorusu sor.
- Matematik ve fen formüllerini okunaklı biçimde satır satır göster.`;

    const safeHistory = Array.isArray(history)
      ? history
          .slice(-12)
          .filter((item: any) => item && typeof item.content === 'string' && item.content.trim())
          .map((item: any) => ({
            role: item.role === 'assistant' || item.role === 'model' ? 'model' : 'user',
            parts: [{ text: item.content.trim() }],
          }))
      : [];

    const contents = [
      ...safeHistory,
      { role: 'user', parts: [{ text: message.trim() }] },
    ];

    const { text, modelUsed } = await generateWithFallback({
      requestedModel: model,
      contents,
      systemInstruction,
    });

    return res.json({
      text,
      modelUsed,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return sendApiError(res, err, 502);
  }
});

app.post('/api/gemini/generate-quiz', async (req, res) => {
  try {
    const {
      subject = 'Matematik',
      topic = 'Genel Konular',
      gradeLevel = 'ortaokul',
      model = DEFAULT_MODEL,
    } = req.body || {};

    const gradeLabel = getGradeLabel(gradeLevel);
    const prompt = `${gradeLabel} seviyesinde, "${subject}" dersi "${topic}" konusu için MEB müfredatına uygun 5 adet özgün, doğru cevapları kesin olarak kontrol edilmiş çoktan seçmeli soru üret.

Sadece geçerli JSON döndür, başka hiçbir metin ekleme. Şema:
{
  "title": "Test başlığı",
  "questions": [
    {
      "id": 1,
      "question": "Soru metni",
      "options": ["Seçenek A", "Seçenek B", "Seçenek C", "Seçenek D"],
      "correctIndex": 0,
      "explanation": "Doğru cevabın kısa ve öğretici açıklaması",
      "hint": "Öğrenciye yol gösteren kısa ipucu"
    }
  ]
}`;

    const { text, modelUsed } = await generateWithFallback({
      requestedModel: model,
      contents: prompt,
      responseMimeType: 'application/json',
    });

    const parsed = parseJsonFromModelText<{ title?: string; questions?: any[] }>(text);
    if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      throw new Error('Test soruları eksik döndü.');
    }

    const questions = parsed.questions.slice(0, 5).map((q, idx) => {
      const idxRaw = typeof q.correctAnswer === 'number' ? q.correctAnswer : q.correctIndex;
      const safeIndex = typeof idxRaw === 'number' && idxRaw >= 0 && idxRaw < 4 ? idxRaw : 0;
      return {
        id: typeof q.id === 'number' ? q.id : idx + 1,
        question: String(q.question || ''),
        options: Array.isArray(q.options) && q.options.length >= 2 ? q.options.map(String) : ['A', 'B', 'C', 'D'],
        correctAnswer: safeIndex,
        correctIndex: safeIndex,
        explanation: String(q.explanation || ''),
        hint: String(q.hint || ''),
      };
    });

    return res.json({
      title: parsed.title || `${subject} — ${topic} Testi`,
      topic: String(topic),
      gradeLevel,
      questions,
      modelUsed,
    });
  } catch (err) {
    return sendApiError(res, err, 502);
  }
});

app.post('/api/gemini/generate-schedule', async (req, res) => {
  try {
    const {
      gradeLevel = 'ortaokul',
      focusArea = 'Genel Dengeli',
      model = DEFAULT_MODEL,
    } = req.body || {};

    const gradeLabel = getGradeLabel(gradeLevel);
    const prompt = `${gradeLabel} seviyesindeki bir öğrenci için "${focusArea}" odağında 7 günlük dengeli ve uygulanabilir bir haftalık ders çalışma programı hazırla.

Geçerli gün adları: "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar".
Geçerli ders adları: "Matematik", "Fen Bilimleri", "Türkçe & Edebiyat", "Sosyal Bilgiler & Tarih", "İngilizce", "Kodlama & Robotik", "Fizik", "Kimya", "Biyoloji".

Sadece geçerli JSON döndür:
{
  "weeklyGoal": "Haftalık ana çalışma hedefini özetleyen 1-2 cümle",
  "tasks": [
    {
      "day": "Pazartesi",
      "timeSlot": "17:00 - 17:45",
      "subject": "Matematik",
      "topic": "Çalışılacak spesifik konu",
      "durationMinutes": 45
    }
  ]
}
Toplam 7 ile 10 arasında görev oluştur.`;

    const { text, modelUsed } = await generateWithFallback({
      requestedModel: model,
      contents: prompt,
      responseMimeType: 'application/json',
    });

    const parsed = parseJsonFromModelText<{ weeklyGoal?: string; tasks?: any[] }>(text);
    if (!Array.isArray(parsed.tasks) || parsed.tasks.length === 0) {
      throw new Error('Çalışma programı görevleri eksik döndü.');
    }

    const tasks = parsed.tasks.map((t, idx) => ({
      id: `plan_${Date.now()}_${idx}`,
      day: String(t.day || 'Pazartesi'),
      timeSlot: String(t.timeSlot || '17:00 - 17:45'),
      subject: String(t.subject || 'Matematik'),
      topic: String(t.topic || 'Konu tekrarı ve soru çözümü'),
      durationMinutes: Number(t.durationMinutes) || 45,
      isCompleted: false,
    }));

    return res.json({
      weeklyGoal: String(parsed.weeklyGoal || `${gradeLabel} için dengeli haftalık çalışma programı.`),
      tasks,
      modelUsed,
    });
  } catch (err) {
    return sendApiError(res, err, 502);
  }
});

app.post('/api/gemini/explain-code', async (req, res) => {
  try {
    const {
      code = '',
      language = 'python',
      gradeLevel = 'ortaokul',
      action = 'explain',
      model = DEFAULT_MODEL,
    } = req.body || {};

    if (!code || typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ error: 'Lütfen incelenecek kodu girin.' });
    }

    const gradeLabel = getGradeLabel(gradeLevel);
    const actionInstruction =
      action === 'debug'
        ? 'Koddaki sözdizimi veya mantık hatalarını bul, nedenini sade biçimde açıkla ve düzeltilmiş sürümünü ver.'
        : action === 'optimize'
        ? 'Kodu daha temiz, okunabilir ve verimli hale getir; yaptığın iyileştirmeleri kısaca açıkla.'
        : action === 'run_explain'
        ? 'Kod çalıştırıldığında adım adım ne üreteceğini ve beklenen çıktıyı açıkça göster.'
        : 'Kodun satır satır ne yaptığını ve üreteceği çıktıyı açıkça anlat.';

    const prompt = `${gradeLabel} seviyesinde bir öğrenciye aşağıdaki ${language} kodunu Türkçe olarak açıkla.
Görev: ${actionInstruction}

\`\`\`${language}
${code}
\`\`\``;

    const { text, modelUsed } = await generateWithFallback({
      requestedModel: model,
      contents: prompt,
    });

    return res.json({ explanation: text, modelUsed });
  } catch (err) {
    return sendApiError(res, err, 502);
  }
});

app.post('/api/gemini/video-qa', async (req, res) => {
  try {
    const {
      videoTitle = 'Ders Videosu',
      videoTopic = 'Konu',
      question = '',
      gradeLevel = 'ortaokul',
      model = DEFAULT_MODEL,
    } = req.body || {};

    if (!question || typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({ error: 'Lütfen video ile ilgili sorunuzu yazın.' });
    }

    const gradeLabel = getGradeLabel(gradeLevel);
    const prompt = `Bir ${gradeLabel} öğrencisi "${videoTitle}" (${videoTopic}) ders videosunu izlerken şu soruyu sordu:
"${question.trim()}"

Net, doğru, pedagojik ve Türkçe bir yanıt ver. Gerekirse kısa bir örnek ekle.`;

    const { text, modelUsed } = await generateWithFallback({
      requestedModel: model,
      contents: prompt,
    });

    return res.json({ answer: text, modelUsed });
  } catch (err) {
    return sendApiError(res, err, 502);
  }
});

app.post('/api/gemini/generate-summary', async (req, res) => {
  try {
    const {
      subject = 'Matematik',
      topic = 'Genel',
      gradeLevel = 'ortaokul',
      model = DEFAULT_MODEL,
    } = req.body || {};

    const gradeLabel = getGradeLabel(gradeLevel);
    const prompt = `${gradeLabel} seviyesinde "${subject}" dersi "${topic}" konusu için özlü bir konu özeti, 6 adet soru-cevap bilgi kartı (flashcard) ve 1 adet akılda kalıcı öğrenme ipucu hazırla.

Bilgiler MEB müfredatına tam uygun ve doğru olsun. Sadece geçerli JSON döndür:
{
  "summary": "Konunun temel kavramlarını toparlayan 3-4 cümlelik net özet",
  "flashcards": [
    {
      "front": "Kartın ön yüzündeki soru veya kavram",
      "back": "Kartın arka yüzündeki net ve öğretici cevap"
    }
  ],
  "memoryTip": "Konuyu hatırlamayı kolaylaştıran kısa strateji veya ipucu"
}`;

    const { text, modelUsed } = await generateWithFallback({
      requestedModel: model,
      contents: prompt,
      responseMimeType: 'application/json',
    });

    const parsed = parseJsonFromModelText<{
      summary?: string;
      flashcards?: any[];
      memoryTip?: string;
    }>(text);

    if (!Array.isArray(parsed.flashcards) || parsed.flashcards.length === 0) {
      throw new Error('Bilgi kartları oluşturulamadı.');
    }

    return res.json({
      summary: String(parsed.summary || ''),
      flashcards: parsed.flashcards.map((fc) => ({
        front: String(fc.front || ''),
        back: String(fc.back || ''),
      })),
      memoryTip: String(parsed.memoryTip || ''),
      modelUsed,
    });
  } catch (err) {
    return sendApiError(res, err, 502);
  }
});

// --- STRICT JSON GUARD FOR UNKNOWN / FAILED /api/* ROUTES ---
// Mounted BEFORE Vite middleware and SPA static fallback so /api/* never returns index.html.
app.all('/api/*', (req, res) => {
  res.status(404).json({
    error: `API uç noktası bulunamadı: ${req.method} ${req.path}`,
  });
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (req.path.startsWith('/api/')) {
    const status = typeof err?.status === 'number'
      ? err.status
      : typeof err?.statusCode === 'number'
      ? err.statusCode
      : 500;
    const message =
      err?.type === 'entity.parse.failed'
        ? 'Gönderilen veri geçerli JSON biçiminde değil.'
        : getFriendlyErrorMessage(err);
    return res.status(status).json({ error: message });
  }
  return next(err);
});

async function startServer() {
  const distDir = path.resolve(__dirname, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction && fs.existsSync(distIndex)) {
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'API uç noktası bulunamadı.' });
      }
      return res.sendFile(distIndex);
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use((req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'API uç noktası bulunamadı.' });
      }
      return vite.middlewares(req, res, next);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EduWiki Akademi sunucusu http://0.0.0.0:${PORT} adresinde çalışıyor (${isProduction ? 'production' : 'development'}).`);
  });
}

startServer().catch((err) => {
  console.error('Sunucu başlatma hatası:', err);
  process.exit(1);
});
