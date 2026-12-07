import express from 'express';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, GenerateContentResponse, ThinkingLevel } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import zlib from 'zlib';
import multer from 'multer';
import { execFile, spawn } from 'node:child_process';
import { fileURLToPath } from 'url';
import {
  UPLOADS_DIR,
  registerUser,
  loginUser,
  upsertDemoOrSimulatedUser,
  getUserByToken,
  deleteSession,
  syncUserProgress,
  saveUploadedFile,
  listUserFiles,
  getFileById,
  getFileForViewer,
  getFileBySlugs,
  getFileRawMetaBySlugs,
  listPublicFiles,
  updateFileVisibility,
  updateUserFileEdits,
  resetUserFileEdits,
  deleteFileRecord,
  createPasswordResetRequest,
  completePasswordReset,
  createSupportTicket,
  lookupSupportTicket,
} from './server-db';
import {
  APP_ROUTES,
  getRouteByLocation,
  parseFileSlugPath,
  parseDictionaryPath,
  parseBlogSlugPath,
} from './src/config/routes';
import { BLOG_POSTS_METADATA, findBlogMetaBySlug } from './src/data/blogMetadata';
import { buildMinimalDocxBuffer } from './server-docx';
import { seedCuratedPublicFiles } from './server-seed-files';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '25mb' }));

function sendCompressedText(
  req: express.Request,
  res: express.Response,
  contentType: string,
  body: string,
  cacheControl?: string
) {
  if (cacheControl) {
    res.setHeader('Cache-Control', cacheControl);
  }
  res.setHeader('Content-Type', contentType);
  res.setHeader('Vary', 'Accept-Encoding');

  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  if (Buffer.byteLength(body, 'utf-8') >= 1024 && /\bgzip\b/i.test(acceptEncoding)) {
    zlib.gzip(body, (err, compressed) => {
      if (err) {
        return res.status(200).send(body);
      }
      res.setHeader('Content-Encoding', 'gzip');
      return res.status(200).send(compressed);
    });
    return;
  }
  return res.status(200).send(body);
}

// Helper to get or initialize GoogleGenAI client
function getAIClient(customKey?: string) {
  const apiKey = (customKey && customKey.trim()) || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY tanımlı değil. Lütfen Ayarlar menüsünden API anahtarınızı girin.');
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

function extractApiKey(req: express.Request): string | undefined {
  const headerKey = req.headers['x-gemini-api-key'];
  if (typeof headerKey === 'string' && headerKey.trim()) {
    return headerKey.trim();
  }
  if (req.body && typeof req.body.apiKey === 'string' && req.body.apiKey.trim()) {
    return req.body.apiKey.trim();
  }
  return undefined;
}

// Grade level instruction helpers
function getGradeSystemInstruction(gradeLevel: string, subject?: string) {
  let tone = `Sen Ortaokul 5. Sınıf (Türkiye Yüzyılı Maarif Modeli) öğrencileri için harika, motive edici, anlayışlı, sabırlı ve akıcı bir yapay zekâ öğretmenisin.
- 5. sınıf seviyesine uygun, açık ve teşvik edici bir Türkçe kullan.
- Konuları günlük yaşam örnekleriyle, analitik ve eğlenceli şekilde açıkla.
- MEB Maarif Modeli kazanımlarına ve soru çözüm adımlarına özen göster.
- Yanıtının sonunda öğrencinin karatahtasında özet olarak görünmesi için MUTLAKA şu kalıpta bir tahta notu ekle:
[TAHTA]
📌 5. Sınıf Konu Özeti: ...
💡 Püf Noktası / Akılda Tut: ...
⚡ Örnek / Çözüm Adımı: ...
[/TAHTA]`;

  return `${tone}\nBranş / Konu: ${subject || '5. Sınıf Genel Derslik'}. Türkçe dilinde yanıt ver.`;
}

// Resilient Fallback Generators for 5. Sınıf Maarif Modeli
function getFallbackChatAnswer(message: string, subject: string = 'Genel'): { text: string; boardContent: string; modelUsed: string } {
  const cleanMsg = message.toLowerCase();
  let mainText = `Harika bir soru sordun! 5. Sınıf ${subject} dersinde bu konuyu adım adım öğrenelim. 

Konuyu kavramak için temel ilkeleri anlamak çok önemlidir. Bilgiyi günlük hayattaki karşılığıyla ilişkilendirdiğinde çok daha kalıcı hale gelecektir. Soru çözerken önce verilenleri ve istenenleri net bir şekilde belirlemeli, ardından uygun formül veya kuralı adım adım uygulamalısın.`;

  let boardContent = `📌 5. Sınıf ${subject} Özeti:\n- Verilenleri dikkatle oku ve not al.\n- Temel kavram ve kuralları adım adım uygula.\n💡 Püf Noktası: Sorularda çeldiricilere dikkat et, sağlamasını yap!`;

  if (cleanMsg.includes('kesir') || cleanMsg.includes('sayı') || cleanMsg.includes('matematik')) {
    mainText = `5. Sınıf Matematik dersinde doğal sayılar, basamak değerleri ve kesirler çok temel konulardır. Kesirlerle toplama veya çıkarma yaparken paydaların eşit olması gerektiğini unutmuyoruz. Eşit değilse genişletme veya sadeleştirme yöntemini kullanırız.`;
    boardContent = `📌 Matematik 5. Sınıf Püf Noktaları:\n1. Kesirlerde payda eşitliği şarttır.\n2. Ondalık gösterimde virgülün yeri basamağı belirler.\n3. Problem çözerken plan yap ve sonucu kontrol et.`;
  } else if (cleanMsg.includes('güneş') || cleanMsg.includes('ay') || cleanMsg.includes('dünya') || cleanMsg.includes('fen')) {
    mainText = `5. Sınıf Fen Bilimleri 1. Ünitemiz olan 'Güneş, Dünya ve Ay' konusunda gök cisimlerinin özellikleri incelenir. Güneş orta büyüklükte bir yıldızdır, Ay ise Dünya'mızın tek doğal uydusudur ve yaklaşık 29.5 günde evrelerini tamamlar.`;
    boardContent = `📌 Fen Bilimleri: Güneş, Dünya ve Ay:\n- Güneş: Gazlardan oluşur, ısı ve ışık kaynağımızdır.\n- Ay'ın Evreleri: Yeni ay, İlk dördün, Dolunay, Son dördün.\n💡 Unutma: Ay'da atmosfer yok denecek kadar azdır!`;
  } else if (cleanMsg.includes('kod') || cleanMsg.includes('algoritma') || cleanMsg.includes('bilişim') || cleanMsg.includes('python')) {
    mainText = `5. Sınıf Bilişim Teknolojileri ve Yazılım dersinde algoritmik düşünme, problemleri adım adım küçük parçalara ayırarak çözmektir. Bir algoritma her zaman 'Başla' ile başlar ve net adımlardan sonra 'Bitir' ile sonlanır.`;
    boardContent = `📌 Bilişim & Algoritma:\n1. Başla -> Adımları Sırala -> Bitir\n2. Döngüler: Tekrarlayan işlemleri kolaylaştırır.\n💡 Koşul (Eğer): Belirli bir şarta göre farklı yollar seçer.`;
  }

  return {
    text: mainText,
    boardContent,
    modelUsed: 'Maarif-5-Akıllı-Motor (Dahili)',
  };
}

function getFallbackQuiz(subject: string = 'Matematik', topic: string = 'Genel Tekrar') {
  return {
    title: `5. Sınıf ${subject} - ${topic} Kazanım Testi`,
    topic: topic,
    gradeLevel: '5. Sınıf (Maarif Modeli)',
    questions: [
      {
        id: 1,
        question: `5. Sınıf ${subject} dersinde "${topic}" konusuyla ilgili aşağıdakilerden hangisi doğrudur?`,
        options: [
          'Kavramın tanımı ve temel özellikleri doğru kavranmalıdır.',
          'Konuyla ilgili yalnızca tek bir soru tipi vardır.',
          'Formül ve kurallar rastgele uygulanabilir.',
          'Verilen bilgileri kontrol etmeye gerek yoktur.'
        ],
        correctAnswer: 0,
        explanation: 'Maarif modeline göre kavramların temel mantığını kavramak ve bilgiyi doğru analiz etmek esastır.',
        hint: 'Kavramsal anlama ve analiz her zaman en doğru yaklaşımdır.'
      },
      {
        id: 2,
        question: `Bir öğrenci ${topic} konusunda problem çözerken ilk olarak hangi adımı uygulamalıdır?`,
        options: [
          'Doğrudan seçenekleri tahmin etmek',
          'Sorudaki verilenleri ve istenenleri dikkatlice belirlemek',
          'Soruyu okumadan çözüme geçmek',
          'İşlemleri kafadan rastgele yapmak'
        ],
        correctAnswer: 1,
        explanation: 'Problem çözme sürecinde ilk aşama soruyu anlamak ve verilenler ile isteneni belirlemektir.',
        hint: 'Verilenler ve istenenler çözüme giden ilk yoldur.'
      },
      {
        id: 3,
        question: `Aşağıdakilerden hangisi 5. Sınıf Maarif Modeli kapsamında hedeflenen öğrenme becerilerinden biridir?`,
        options: [
          'Ezberci yaklaşım sergilemek',
          'Eleştirel ve analitik düşünerek çözüm üretmek',
          'Yalnızca teorik bilgiyi tekrarlamak',
          'Sorulardan kaçınmak'
        ],
        correctAnswer: 1,
        explanation: 'Yeni Maarif Modeli, öğrencilerin eleştirel, analitik ve beceri temelli öğrenmesini hedefler.',
        hint: 'Düşünme ve problem çözme becerisi ön plandadır.'
      },
      {
        id: 4,
        question: `${subject} dersinde başarılı olmak ve konuları kalıcı öğrenmek için en etkili yöntem hangisidir?`,
        options: [
          'Düzenli tekrar yapmak ve soru çözerek pratik yapmak',
          'Sınavdan bir gün önce ezberlemek',
          'Anlaşılmayan yerleri sormaktan çekinmek',
          'Ders notu tutmamak'
        ],
        correctAnswer: 0,
        explanation: 'Düzenli tekrar ve aşamalı soru çözümü bilgilerin uzun süreli belleğe aktarılmasını sağlar.',
        hint: 'Süreklilik ve pratik başarıyı getirir.'
      },
      {
        id: 5,
        question: `Aşağıdakilerden hangisi ${subject} - ${topic} konusunda dikkat edilmesi gereken bir püf noktasıdır?`,
        options: [
          'İşlem basamaklarını kontrol ederek sağlamasını yapmak',
          'Birimlere ve soru köküne dikkat etmemek',
          'Hızlı bitirmek için soruları yarım okumak',
          'Soru kökündeki olumsuz ifadelere bakmamak'
        ],
        correctAnswer: 0,
        explanation: 'İşlem basamaklarını takip etmek ve sağlama yapmak hata payını sıfıra indirir.',
        hint: 'Sağlama yapmak ve işlem kontrolü en büyük yardımcındır.'
      }
    ]
  };
}

// Supported Gemini Models (Configured according to @google/genai guidelines)
const ALLOWED_GEMINI_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite',
  'gemini-3.1-pro-preview',
];

const MODEL_MAPPING: Record<string, string[]> = {
  'gemini-4-hydrogen': ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
  'gemini-3.8-flash': ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
  'gemini-3.1-flash-lite': ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'],
  'gemini-3.6-flash-lite': ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'],
  'gemini-3.7-flash-lite': ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'],
  'gemini-flash-latest': ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
  'gemini-3.1-pro-preview': ['gemini-3.1-pro-preview', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'],
};

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} zaman aşımına uğradı (${ms}ms)`));
    }, ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

async function executeGeminiWithFallback(
  ai: GoogleGenAI,
  requestedModel: string,
  requestParams: any
): Promise<{ response: GenerateContentResponse; modelUsed: string }> {
  const candidates = MODEL_MAPPING[requestedModel] || ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
  const sequence = Array.from(new Set([...candidates, 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'])).slice(0, 2);

  let lastError: any = null;
  for (let idx = 0; idx < sequence.length; idx++) {
    const m = sequence[idx];
    const timeoutMs = idx === 0 ? 22000 : 14000;
    try {
      const mergedConfig = { ...(requestParams.config || {}) };
      if (!mergedConfig.thinkingConfig) {
        if (m === 'gemini-4-hydrogen') {
          mergedConfig.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
        } else if (m === 'gemini-3.1-flash-lite') {
          mergedConfig.thinkingConfig = { thinkingLevel: ThinkingLevel.MINIMAL };
        }
      }
      const response = await withTimeout<GenerateContentResponse>(
        ai.models.generateContent({
          ...requestParams,
          config: mergedConfig,
          model: m,
        }),
        timeoutMs,
        `Model ${m}`
      );
      return { response, modelUsed: m };
    } catch (err: any) {
      const is503 = err?.status === 503 || (err?.message && err.message.includes('503'));
      if (!is503) {
        console.warn(`Model ${m} call notice (${err?.status || err?.message || 'unavailable'}), trying alternative...`);
      }
      lastError = err;
    }
  }
  throw lastError;
}

// =========================================================
// AUTHENTICATION, USER SYNC & FILE VAULT MIDDLEWARE/ROUTES
// =========================================================
interface AuthedRequest extends express.Request {
  authToken?: string;
  authPayload?: NonNullable<ReturnType<typeof getUserByToken>>;
}

function extractTokenFromRequest(req: express.Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const t = authHeader.slice(7).trim();
    if (t) return t;
  }
  if (typeof req.query.token === 'string' && req.query.token.trim()) {
    return req.query.token.trim();
  }
  return undefined;
}

function requireAuth(req: AuthedRequest, res: express.Response, next: express.NextFunction) {
  const token = extractTokenFromRequest(req);
  if (!token) {
    return res.status(401).json({ error: 'Oturum açmanız gerekiyor.' });
  }
  const payload = getUserByToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Oturum süreniz dolmuş veya geçersiz. Lütfen tekrar giriş yapın.' });
  }
  req.authToken = token;
  req.authPayload = payload;
  next();
}

const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.doc',
  '.docx',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.mp3',
  '.wav',
  '.ogg',
  '.m4a',
  '.webm',
]);

const uploadStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '';
    cb(null, `${Date.now()}_${crypto.randomBytes(8).toString('hex')}${safeExt}`);
  },
});

const uploadMiddleware = multer({
  storage: uploadStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();
    const allowedMime =
      !mime ||
      mime === 'application/pdf' ||
      mime.includes('wordprocessingml') ||
      mime.includes('msword') ||
      mime.includes('zip') ||
      mime.startsWith('image/') ||
      mime.startsWith('audio/') ||
      mime.startsWith('video/webm') ||
      mime === 'application/octet-stream';
    if (ALLOWED_EXTENSIONS.has(ext) && allowedMime) {
      cb(null, true);
    } else {
      cb(new Error('Desteklenmeyen dosya türü. Yalnızca PDF, Word (.doc/.docx), Görsel ve Ses dosyaları yükleyebilirsiniz.'));
    }
  },
});

// Register
app.post('/api/auth/register', (req, res) => {
  try {
    const { email, password, name, role, gradeLevel, schoolLevel, classGrade, schoolName, avatar } = req.body || {};
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Lütfen adınızı ve soyadınızı giriniz.' });
    }
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ error: 'Lütfen geçerli bir e-posta adresi giriniz.' });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Şifreniz en az 6 karakter olmalıdır.' });
    }

    const result = registerUser({
      email,
      password,
      name,
      role,
      gradeLevel,
      schoolLevel,
      classGrade,
      schoolName,
      avatar,
    });
    return res.status(201).json(result);
  } catch (err: any) {
    if (err?.message === 'EMAIL_EXISTS') {
      return res.status(409).json({ error: 'Bu e-posta adresi zaten kayıtlı. Lütfen giriş yapın.' });
    }
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Kayıt işlemi sırasında bir hata oluştu.' });
  }
});

// Strict DB Login
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ error: 'Lütfen e-posta adresinizi giriniz.' });
    }
    if (!password || typeof password !== 'string') {
      return res.status(400).json({ error: 'Lütfen şifrenizi giriniz.' });
    }

    const result = loginUser(email, password);
    return res.json(result);
  } catch (err: any) {
    if (err?.message === 'USER_NOT_FOUND') {
      return res.status(401).json({ error: 'Bu e-posta adresine kayıtlı bir hesap bulunamadı. Önce ücretsiz üye olun.' });
    }
    if (err?.message === 'INVALID_PASSWORD') {
      return res.status(401).json({ error: 'E-posta veya şifre hatalı. Lütfen şifrenizi kontrol edin.' });
    }
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Giriş sırasında bir hata oluştu.' });
  }
});

// Demo / Simulated Google / School Code Login (still persisted to SQLite!)
app.post('/api/auth/demo-login', (req, res) => {
  try {
    const { email, name, avatar, role, gradeLevel, schoolLevel, classGrade, schoolName, targetExam, xp, badges, isGoogleUser } =
      req.body || {};
    if (!email || !name) {
      return res.status(400).json({ error: 'Hesap bilgisi eksik.' });
    }
    const result = upsertDemoOrSimulatedUser({
      email,
      name,
      avatar,
      role,
      gradeLevel,
      schoolLevel,
      classGrade,
      schoolName,
      targetExam,
      xp,
      badges,
      isGoogleUser,
    });
    return res.json(result);
  } catch (err) {
    console.error('Demo login error:', err);
    return res.status(500).json({ error: 'Hızlı giriş sırasında hata oluştu.' });
  }
});

// Restore Current Session
app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
  return res.json(req.authPayload);
});

// Logout
app.post('/api/auth/logout', (req, res) => {
  const token = extractTokenFromRequest(req);
  if (token) {
    deleteSession(token);
  }
  return res.json({ ok: true });
});

// Forgot Password — Step 1: Request 6-digit verification code
app.post('/api/auth/forgot-password', (req, res) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Lütfen geçerli bir e-posta adresi giriniz.' });
    }

    const result = createPasswordResetRequest(email);
    const hasSmtp = Boolean(process.env.SMTP_HOST);
    return res.json({
      ok: true,
      expiresInMinutes: result.expiresInMinutes,
      isGoogleUser: result.isGoogleUser,
      ...(hasSmtp ? {} : { previewResetCode: result.resetCode }),
      message: hasSmtp
        ? 'Doğrulama kodunuz e-posta adresinize gönderildi.'
        : '6 haneli doğrulama kodunuz oluşturuldu.',
    });
  } catch (err: any) {
    if (err?.message === 'USER_NOT_FOUND') {
      return res.status(404).json({ error: 'Bu e-posta adresine kayıtlı bir hesap bulunamadı.' });
    }
    console.error('Forgot password error:', err);
    return res.status(500).json({ error: 'Şifre sıfırlama kodu oluşturulamadı.' });
  }
});

// Forgot Password — Step 2: Verify 6-digit code & update password
app.post('/api/auth/reset-password', (req, res) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Lütfen geçerli bir e-posta adresi giriniz.' });
    }
    if (!/^\d{6}$/.test(code)) {
      return res.status(400).json({ error: 'Lütfen 6 haneli doğrulama kodunu eksiksiz giriniz.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Yeni şifreniz en az 6 karakter olmalıdır.' });
    }

    completePasswordReset(email, code, newPassword);
    return res.json({
      ok: true,
      message: 'Şifreniz başarıyla güncellendi! Artık yeni şifrenizle giriş yapabilirsiniz.',
    });
  } catch (err: any) {
    const codeMsgMap: Record<string, { status: number; msg: string }> = {
      RESET_NOT_FOUND: {
        status: 400,
        msg: 'Aktif bir şifre sıfırlama talebi bulunamadı. Lütfen yeniden kod isteyin.',
      },
      CODE_EXPIRED: {
        status: 400,
        msg: 'Doğrulama kodunun süresi dolmuş. Lütfen yeni bir kod oluşturun.',
      },
      TOO_MANY_ATTEMPTS: {
        status: 429,
        msg: 'Çok fazla hatalı deneme yapıldı. Lütfen yeni bir doğrulama kodu isteyin.',
      },
      INVALID_CODE: {
        status: 400,
        msg: 'Doğrulama kodu hatalı. Lütfen kontrol edip tekrar deneyin.',
      },
      WEAK_PASSWORD: {
        status: 400,
        msg: 'Yeni şifreniz en az 6 karakter olmalıdır.',
      },
    };
    const matched = codeMsgMap[err?.message];
    if (matched) {
      return res.status(matched.status).json({ error: matched.msg });
    }
    console.error('Reset password error:', err);
    return res.status(500).json({ error: 'Şifre güncellenirken bir hata oluştu.' });
  }
});

// Support Center Tickets (/destek)
app.post('/api/support/tickets', (req, res) => {
  try {
    const viewerId = getOptionalAuthUserId(req);
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : 'Genel Destek';
    const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (name.length < 2) {
      return res.status(400).json({ error: 'Lütfen adınızı ve soyadınızı giriniz.' });
    }
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Lütfen geçerli bir e-posta adresi giriniz.' });
    }
    if (subject.length < 3) {
      return res.status(400).json({ error: 'Lütfen kısa ve açıklayıcı bir konu başlığı giriniz.' });
    }
    if (message.length < 10) {
      return res.status(400).json({ error: 'Lütfen sorununuzu en az 10 karakter ile açıklayınız.' });
    }

    const ticket = createSupportTicket({
      userId: viewerId,
      name,
      email,
      category,
      subject,
      message,
    });

    return res.status(201).json({
      ok: true,
      ticket: {
        ticketCode: ticket.ticketCode,
        category: ticket.category,
        subject: ticket.subject,
        status: ticket.status,
        createdAt: ticket.createdAt,
      },
    });
  } catch (err) {
    console.error('Support ticket create error:', err);
    return res.status(500).json({ error: 'Destek talebiniz kaydedilemedi. Lütfen tekrar deneyin.' });
  }
});

app.post('/api/support/tickets/status', (req, res) => {
  try {
    const ticketCode = typeof req.body?.ticketCode === 'string' ? req.body.ticketCode.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';

    if (!ticketCode || !email || !email.includes('@')) {
      return res.status(400).json({ error: 'Takip kodu ve e-posta adresi zorunludur.' });
    }

    const ticket = lookupSupportTicket(ticketCode, email);
    if (!ticket) {
      return res.status(404).json({ error: 'Bu takip kodu ve e-posta ile eşleşen destek talebi bulunamadı.' });
    }

    return res.json({
      ticket: {
        ticketCode: ticket.ticketCode,
        category: ticket.category,
        subject: ticket.subject,
        status: ticket.status,
        createdAt: ticket.createdAt,
      },
    });
  } catch (err) {
    console.error('Support ticket lookup error:', err);
    return res.status(500).json({ error: 'Talep durumu sorgulanamadı.' });
  }
});

// Sync Progress, Tasks, Settings, Read Articles, Exam Results & Mistake Notes
app.post('/api/user/sync', requireAuth, (req: AuthedRequest, res) => {
  try {
    const userId = req.authPayload!.user.id;
    const { user, weeklyTasks, settings, readArticleIds, examResults, mistakeNotes } = req.body || {};
    const updated = syncUserProgress(userId, {
      user,
      weeklyTasks,
      settings,
      readArticleIds,
      examResults,
      mistakeNotes,
    });
    if (!updated) {
      return res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
    }
    return res.json(updated);
  } catch (err) {
    console.error('User sync error:', err);
    return res.status(500).json({ error: 'İlerleme verileri senkronize edilemedi.' });
  }
});

// Upload File to Server Disk + SQLite
app.post('/api/files/upload', requireAuth, (req: AuthedRequest, res) => {
  uploadMiddleware.single('file')(req, res, (err: any) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Dosya yükleme başarısız.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Lütfen yüklenecek bir dosya seçin.' });
    }

    try {
      const user = req.authPayload!.user;
      // Handle potential latin1->utf8 encoding from multipart headers
      let cleanOriginalName = req.file.originalname || 'dosya';
      try {
        const decoded = Buffer.from(cleanOriginalName, 'latin1').toString('utf8');
        if (!decoded.includes('\uFFFD') && /[^\x00-\x7F]/.test(decoded)) {
          cleanOriginalName = decoded;
        }
      } catch {
        // keep original
      }

      const subject = typeof req.body?.subject === 'string' && req.body.subject.trim() ? req.body.subject.trim() : 'Genel';
      const unitTitle = typeof req.body?.unitTitle === 'string' ? req.body.unitTitle.trim() : '';
      const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
      const visibility = req.body?.visibility === 'public' ? 'public' : 'private';

      const record = saveUploadedFile({
        ownerId: user.id,
        ownerEmail: user.email,
        ownerName: user.name,
        fileName: cleanOriginalName,
        storedName: req.file.filename,
        mimeType: req.file.mimetype || 'application/octet-stream',
        sizeBytes: req.file.size,
        subject,
        unitTitle,
        description,
        visibility,
      });

      return res.status(201).json({ file: record });
    } catch (saveErr) {
      console.error('File DB save error:', saveErr);
      return res.status(500).json({ error: 'Dosya veritabanına kaydedilemedi.' });
    }
  });
});

// Fallback JSON Base64 File Upload (resilient against proxy/multipart issues)
app.post('/api/files/upload-json', requireAuth, (req: AuthedRequest, res) => {
  try {
    const { fileName, mimeType, base64Data, subject, unitTitle, description, visibility } = req.body || {};
    if (!fileName || typeof fileName !== 'string' || !base64Data || typeof base64Data !== 'string') {
      return res.status(400).json({ error: 'Geçersiz dosya verisi.' });
    }

    const ext = path.extname(fileName).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return res.status(400).json({
        error: 'Desteklenmeyen dosya türü. Yalnızca PDF, Word (.doc/.docx), Görsel ve Ses dosyaları yükleyebilirsiniz.',
      });
    }

    const cleanBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length === 0) {
      return res.status(400).json({ error: 'Dosya içeriği boş görünüyor.' });
    }
    if (buffer.length > 10 * 1024 * 1024) {
      return res.status(400).json({ error: 'Dosya boyutu 10 MB sınırını aşamaz.' });
    }

    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    const storedName = `${Date.now()}_${crypto.randomBytes(8).toString('hex')}${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, storedName), buffer);

    const user = req.authPayload!.user;
    const record = saveUploadedFile({
      ownerId: user.id,
      ownerEmail: user.email,
      ownerName: user.name,
      fileName: fileName.trim(),
      storedName,
      mimeType: typeof mimeType === 'string' && mimeType.trim() ? mimeType.trim() : 'application/octet-stream',
      sizeBytes: buffer.length,
      subject: typeof subject === 'string' && subject.trim() ? subject.trim() : 'Genel',
      unitTitle: typeof unitTitle === 'string' ? unitTitle.trim() : '',
      description: typeof description === 'string' ? description.trim() : '',
      visibility: visibility === 'public' ? 'public' : 'private',
    });

    return res.status(201).json({ file: record });
  } catch (err) {
    console.error('JSON file upload error:', err);
    return res.status(500).json({ error: 'Dosya sunucuya kaydedilemedi.' });
  }
});

// List Current User's Files
app.get('/api/files', requireAuth, (req: AuthedRequest, res) => {
  try {
    const files = listUserFiles(req.authPayload!.user.id);
    return res.json({ files });
  } catch (err) {
    console.error('List files error:', err);
    return res.status(500).json({ error: 'Dosya listesi alınamadı.' });
  }
});

// Stream File Content (Inline Preview or Attachment Download)
app.get('/api/files/:id/content', requireAuth, (req: AuthedRequest, res) => {
  try {
    const fileRecord = getFileForViewer(req.params.id, req.authPayload!.user.id);
    if (!fileRecord) {
      return res.status(404).json({ error: 'Dosya bulunamadı.' });
    }

    const filePath = path.join(UPLOADS_DIR, fileRecord.storedName);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Dosya sunucu diskinde bulunamadı.' });
    }

    const isDownload = req.query.download === '1';
    const encodedName = encodeURIComponent(fileRecord.fileName);

    // If downloading an edited Word document, dynamically generate a clean .docx containing user's edits
    if (
      isDownload &&
      fileRecord.category === 'word' &&
      fileRecord.isEdited &&
      typeof fileRecord.editedContent === 'string' &&
      fileRecord.fileName.toLowerCase().endsWith('.docx')
    ) {
      const editedDocx = buildMinimalDocxBuffer(fileRecord.editedContent);
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      );
      res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodedName}`);
      return res.send(editedDocx);
    }

    res.setHeader('Content-Type', fileRecord.mimeType || 'application/octet-stream');
    res.setHeader(
      'Content-Disposition',
      `${isDownload ? 'attachment' : 'inline'}; filename*=UTF-8''${encodedName}`
    );
    return res.sendFile(filePath);
  } catch (err) {
    console.error('Serve file error:', err);
    return res.status(500).json({ error: 'Dosya okunamadı.' });
  }
});

// Toggle File Visibility (Owner Only: 'private' <-> 'public')
app.patch('/api/files/:id/visibility', requireAuth, (req: AuthedRequest, res) => {
  try {
    const { visibility } = req.body || {};
    if (visibility !== 'private' && visibility !== 'public') {
      return res.status(400).json({ error: 'Görünürlük yalnızca "private" veya "public" olabilir.' });
    }
    const existing = getFileById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Dosya bulunamadı.' });
    }
    if (existing.ownerId !== req.authPayload!.user.id) {
      return res.status(403).json({ error: 'Yalnızca dosyanın sahibi paylaşım ayarını değiştirebilir.' });
    }

    const updated = updateFileVisibility(req.params.id, req.authPayload!.user.id, visibility);
    if (!updated) {
      return res.status(404).json({ error: 'Dosya güncellenemedi.' });
    }
    return res.json({ file: updated });
  } catch (err) {
    console.error('Update visibility error:', err);
    return res.status(500).json({ error: 'Görünürlük ayarı güncellenemedi.' });
  }
});

// Delete File (Owner Only)
app.delete('/api/files/:id', requireAuth, (req: AuthedRequest, res) => {
  try {
    const existing = getFileById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Dosya bulunamadı.' });
    }
    if (existing.ownerId !== req.authPayload!.user.id) {
      return res.status(403).json({ error: 'Yalnızca dosyanın sahibi dosyayı silebilir.' });
    }
    const deleted = deleteFileRecord(req.params.id, req.authPayload!.user.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Dosya bulunamadı veya silme yetkiniz yok.' });
    }
    return res.json({ ok: true });
  } catch (err) {
    console.error('Delete file error:', err);
    return res.status(500).json({ error: 'Dosya silinemedi.' });
  }
});

function sanitizeFileForViewer<T extends { ownerEmail: string; isOwner?: boolean }>(file: T): T {
  if (file.isOwner) return file;
  return { ...file, ownerEmail: '' };
}

function getOptionalAuthUserId(req: express.Request): string | undefined {
  const authHeader = req.headers.authorization;
  const headerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const queryToken = typeof req.query.token === 'string' ? req.query.token.trim() : '';
  const token = headerToken || queryToken;
  if (!token) return undefined;
  const payload = getUserByToken(token);
  return payload?.user.id;
}

// Public Shared Files Directory (No login required — returns only public files, strips private emails)
app.get('/api/files/public', (req, res) => {
  try {
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : 100;
    const files = listPublicFiles(limit).map((f) => sanitizeFileForViewer(f));
    return res.json({ files });
  } catch (err) {
    console.error('Public files list error:', err);
    return res.status(500).json({ error: 'Herkese açık dosya listesi alınamadı.' });
  }
});

// Get File Metadata + Readable Preview Text by Custom Slug URL (/dosyalar/:subjectSlug/:fileSlug)
app.get('/api/files/by-slug/:subjectSlug/:fileSlug', (req, res) => {
  try {
    const viewerId = getOptionalAuthUserId(req);
    const { subjectSlug, fileSlug } = req.params;
    const fileRecord = getFileBySlugs(subjectSlug, fileSlug, viewerId);

    if (!fileRecord) {
      const metaCheck = getFileRawMetaBySlugs(subjectSlug, fileSlug);
      if (metaCheck && metaCheck.visibility === 'private') {
        return res.status(403).json({
          error: 'Bu dosya özel (gizli) olarak işaretlenmiş. Görüntülemek için dosya sahibi olarak giriş yapmalısınız.',
          requiresAuth: true,
        });
      }
      return res.status(404).json({ error: 'Bu bağlantıya ait dosya bulunamadı.' });
    }

    let previewText: string | null = null;
    if (fileRecord.category === 'word' || typeof fileRecord.editedContent === 'string') {
      try {
        const extracted = extractReadableTextFromRecord(fileRecord);
        if (extracted.text) previewText = extracted.text;
      } catch {}
    }

    return res.json({
      file: sanitizeFileForViewer(fileRecord),
      previewText,
    });
  } catch (err) {
    console.error('Get file by slug error:', err);
    return res.status(500).json({ error: 'Dosya bilgisi alınamadı.' });
  }
});

// Stream File Content by Custom Slug URL (Inline Preview or Download)
app.get('/api/files/by-slug/:subjectSlug/:fileSlug/content', (req, res) => {
  try {
    const viewerId = getOptionalAuthUserId(req);
    const { subjectSlug, fileSlug } = req.params;
    const fileRecord = getFileBySlugs(subjectSlug, fileSlug, viewerId);

    if (!fileRecord) {
      const metaCheck = getFileRawMetaBySlugs(subjectSlug, fileSlug);
      if (metaCheck && metaCheck.visibility === 'private') {
        return res.status(403).json({ error: 'Bu dosyaya erişim yetkiniz yok.' });
      }
      return res.status(404).json({ error: 'Dosya bulunamadı.' });
    }

    const uploadsRoot = path.resolve(UPLOADS_DIR);
    const filePath = path.resolve(uploadsRoot, fileRecord.storedName);
    if (!filePath.startsWith(uploadsRoot + path.sep) || !fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Dosya sunucu diskinde bulunamadı.' });
    }

    const isDownload = req.query.download === '1';
    const encodedName = encodeURIComponent(fileRecord.fileName);

    if (
      isDownload &&
      fileRecord.category === 'word' &&
      fileRecord.isEdited &&
      typeof fileRecord.editedContent === 'string' &&
      fileRecord.fileName.toLowerCase().endsWith('.docx')
    ) {
      const editedDocx = buildMinimalDocxBuffer(fileRecord.editedContent);
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      );
      res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodedName}`);
      return res.send(editedDocx);
    }

    res.setHeader('Content-Type', fileRecord.mimeType || 'application/octet-stream');
    res.setHeader(
      'Content-Disposition',
      `${isDownload ? 'attachment' : 'inline'}; filename*=UTF-8''${encodedName}`
    );
    return res.sendFile(filePath);
  } catch (err) {
    console.error('Serve file by slug error:', err);
    return res.status(500).json({ error: 'Dosya içeriği sunulamadı.' });
  }
});

// ============================================================================
// TDK GÜNCEL TÜRKÇE SÖZLÜK, ATASÖZLERİ VE DEYİMLER PROKSİSİ (/api/tdk/*)
// ============================================================================
const TDK_ORIGIN = 'https://sozluk.gov.tr';

interface TdkHeadwordEntry {
  madde: string;
  norm: string;
  cleanNorm: string;
}

let tdkAutocompleteCache: {
  items: TdkHeadwordEntry[];
  fetchedAt: number;
} | null = null;
let tdkAutocompleteInFlight: Promise<TdkHeadwordEntry[]> | null = null;

function normalizeTdkSearch(value: string): string {
  return (value || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanTdkVariantText(value: string): string {
  return normalizeTdkSearch(value)
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\.\.\./g, ' ')
    .replace(/[.,;:!?"'“”‘’]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchTdkJson(pathnameAndQuery: string): Promise<any | null> {
  const targetUrl = new URL(pathnameAndQuery, TDK_ORIGIN);
  if (targetUrl.origin !== TDK_ORIGIN) {
    return null;
  }
  const resp = await fetch(targetUrl.toString(), {
    headers: {
      'User-Agent': 'EduWiki-Akademi/1.0',
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!resp.ok) return null;
  const text = await resp.text();
  if (!text || text.trim().startsWith('<')) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function getTdkAutocompleteIndex(): Promise<TdkHeadwordEntry[]> {
  const now = Date.now();
  if (tdkAutocompleteCache && now - tdkAutocompleteCache.fetchedAt < 6 * 60 * 60 * 1000) {
    return tdkAutocompleteCache.items;
  }
  if (tdkAutocompleteInFlight) {
    return tdkAutocompleteInFlight;
  }

  tdkAutocompleteInFlight = (async () => {
    try {
      const raw = await fetchTdkJson('/data/autocomplete.json');
      if (!Array.isArray(raw)) {
        return tdkAutocompleteCache?.items || [];
      }
      const items: TdkHeadwordEntry[] = [];
      for (const row of raw) {
        const madde = typeof row?.madde === 'string' ? row.madde.trim() : '';
        if (!madde) continue;
        items.push({
          madde,
          norm: normalizeTdkSearch(madde),
          cleanNorm: cleanTdkVariantText(madde),
        });
      }
      tdkAutocompleteCache = { items, fetchedAt: Date.now() };
      return items;
    } catch {
      return tdkAutocompleteCache?.items || [];
    } finally {
      tdkAutocompleteInFlight = null;
    }
  })();

  return tdkAutocompleteInFlight;
}

function isEntryIdiomOrProverb(entry: any): boolean {
  const madde = String(entry?.madde || '').trim();
  const meanings = Array.isArray(entry?.anlamlarListe) ? entry.anlamlarListe : [];
  for (const m of meanings) {
    const props = Array.isArray(m?.ozelliklerListe) ? m.ozelliklerListe : [];
    for (const p of props) {
      const name = normalizeTdkSearch(p?.tam_adi || '');
      if (name.includes('atasöz') || name.includes('deyim')) return true;
    }
    const anlam = normalizeTdkSearch(m?.anlam || '');
    if (
      anlam.includes('anlamında kullanılan bir söz') ||
      anlam.includes('anlamında bir söz') ||
      anlam.includes('atasözü')
    ) {
      return true;
    }
  }
  return madde.includes(' ') && Number(entry?.cesit || 0) >= 1 && !entry?.lisan;
}

app.get('/api/tdk/suggest', async (req, res) => {
  const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
  if (!rawQuery) {
    return res.json({ suggestions: [] });
  }

  try {
    const index = await getTdkAutocompleteIndex();
    const qNorm = normalizeTdkSearch(rawQuery);
    const qClean = cleanTdkVariantText(rawQuery);

    const prefixMatches: string[] = [];
    const containsMatches: string[] = [];

    for (const item of index) {
      if (item.norm.startsWith(qNorm) || (qClean && item.cleanNorm.startsWith(qClean))) {
        prefixMatches.push(item.madde);
        if (prefixMatches.length >= 12) break;
      } else if (
        qClean.length >= 3 &&
        (item.norm.includes(qNorm) || item.cleanNorm.includes(qClean))
      ) {
        if (containsMatches.length < 10) {
          containsMatches.push(item.madde);
        }
      }
    }

    const suggestions = Array.from(new Set([...prefixMatches, ...containsMatches])).slice(0, 15);
    return res.json({ suggestions });
  } catch (err) {
    console.warn('TDK suggest notice:', err);
    return res.json({ suggestions: [] });
  }
});

app.get('/api/tdk/search', async (req, res) => {
  const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 120) : '';
  const mode = req.query.mode === 'word' || req.query.mode === 'idiom' ? req.query.mode : 'all';

  if (!rawQuery) {
    return res.status(400).json({ error: 'Lütfen aramak istediğiniz kelime, deyim veya atasözünü yazın.' });
  }

  try {
    const qNorm = normalizeTdkSearch(rawQuery);
    const qClean = cleanTdkVariantText(rawQuery);

    let resolvedQuery = rawQuery;
    let gtsData = await fetchTdkJson(`/gts?ara=${encodeURIComponent(rawQuery)}`);

    // If direct TDK lookup did not find an exact match (e.g. idiom with "(veya ...)" or "..." placeholder),
    // search TDK autocomplete index and root words' official atasozu lists
    const isDirectHit = Array.isArray(gtsData) && gtsData.length > 0 && !gtsData[0]?.error;

    let suggestions: string[] = [];
    const discoveredIdioms: { madde_id: string; madde: string; on_taki?: string | null }[] = [];

    if (!isDirectHit) {
      const index = await getTdkAutocompleteIndex();
      const qTokens = qClean.split(' ').filter((w) => w.length >= 2);

      const exactCleanCandidates: string[] = [];
      const tokenCandidates: string[] = [];

      for (const item of index) {
        if (item.cleanNorm === qClean || item.norm === qNorm) {
          exactCleanCandidates.push(item.madde);
        } else if (
          qTokens.length >= 1 &&
          qTokens.every((tk) => item.cleanNorm.includes(tk))
        ) {
          if (tokenCandidates.length < 16) tokenCandidates.push(item.madde);
        }
      }

      suggestions = Array.from(new Set([...exactCleanCandidates, ...tokenCandidates])).slice(0, 14);

      if (exactCleanCandidates.length > 0) {
        resolvedQuery = exactCleanCandidates[0];
        gtsData = await fetchTdkJson(`/gts?ara=${encodeURIComponent(resolvedQuery)}`);
      } else if (tokenCandidates.length > 0 && qTokens.length >= 2) {
        resolvedQuery = tokenCandidates[0];
        gtsData = await fetchTdkJson(`/gts?ara=${encodeURIComponent(resolvedQuery)}`);
      }

      // If still not found (especially idioms/proverbs), inspect root words' official TDK atasozu lists
      if ((!Array.isArray(gtsData) || gtsData.length === 0) && qTokens.length >= 2) {
        const buildTurkishRootCandidates = (word: string): string[] => {
          const w = normalizeTdkSearch(word);
          const out = new Set<string>([w]);
          const strippedOnce = w.replace(
            /(lar[ıi]?|ler[i]?|den|dan|ten|tan|de|da|te|ta|mek|mak|m[ae]|y[ae]|y[ıiuü]|n[ıiuü]n|n[ıiuü]|[ıiuü]m|[ıiuü]n|[ıiuü]z|[ıiuü]|e|a)$/i,
            ''
          );
          if (strippedOnce.length >= 2) out.add(strippedOnce);
          const strippedTwice = strippedOnce.replace(
            /(lar|ler|den|dan|ten|tan|de|da|te|ta|l[ıiuü]k|lik|[ıiuü]m|[ıiuü]n|[ıiuü]|e|a)$/i,
            ''
          );
          if (strippedTwice.length >= 2) out.add(strippedTwice);
          if (strippedTwice.endsWith('ğ')) out.add(strippedTwice.slice(0, -1) + 'k');
          if (strippedOnce.endsWith('ğ')) out.add(strippedOnce.slice(0, -1) + 'k');
          if (w.length >= 4 && /[ae]$/.test(w)) {
            out.add(w + (/[eiöü][^aıou]*$/.test(w) ? 'mek' : 'mak'));
          }
          if (strippedOnce.length >= 3) {
            out.add(strippedOnce + (/[eiöü][^aıou]*$/.test(strippedOnce) ? 'mek' : 'mak'));
          }
          return Array.from(out);
        };

        const rootCandidates = Array.from(
          new Set(qTokens.flatMap((t) => buildTurkishRootCandidates(t)))
        ).slice(0, 8);

        const rootResponses = await Promise.all(
          rootCandidates.map((rw) => fetchTdkJson(`/gts?ara=${encodeURIComponent(rw)}`).catch(() => null))
        );

        for (const rootData of rootResponses) {
          if (!Array.isArray(rootData)) continue;
          for (const rootEntry of rootData) {
            const atasozleri = Array.isArray(rootEntry?.atasozu) ? rootEntry.atasozu : [];
            for (const item of atasozleri) {
              const madde = String(item?.madde || '').trim();
              if (!madde) continue;
              const mClean = cleanTdkVariantText(madde);
              const matchScore = qTokens.filter((tk) => {
                const stems = buildTurkishRootCandidates(tk);
                return stems.some((st) => st.length >= 3 && mClean.includes(st));
              }).length;
              if (matchScore >= Math.min(2, qTokens.length)) {
                discoveredIdioms.push({
                  madde_id: String(item.madde_id || ''),
                  madde,
                  on_taki: item.on_taki || null,
                });
              }
            }
          }
        }

        // Deduplicate & prefer closest length match
        if (discoveredIdioms.length > 0) {
          discoveredIdioms.sort(
            (a, b) =>
              Math.abs(cleanTdkVariantText(a.madde).length - qClean.length) -
              Math.abs(cleanTdkVariantText(b.madde).length - qClean.length)
          );
          resolvedQuery = discoveredIdioms[0].madde;
          gtsData = await fetchTdkJson(`/gts?ara=${encodeURIComponent(resolvedQuery)}`);
        }
      }
    }

    const rawEntries = Array.isArray(gtsData) ? gtsData.filter((item) => item && item.madde) : [];

    // Collect all official TDK related idioms & proverbs across returned entries
    const idiomMap = new Map<string, { madde_id: string; madde: string; on_taki?: string | null }>();
    for (const d of discoveredIdioms) {
      if (!idiomMap.has(d.madde)) idiomMap.set(d.madde, d);
    }
    for (const entry of rawEntries) {
      const list = Array.isArray(entry?.atasozu) ? entry.atasozu : [];
      for (const item of list) {
        const madde = String(item?.madde || '').trim();
        if (madde && !idiomMap.has(madde)) {
          idiomMap.set(madde, {
            madde_id: String(item?.madde_id || ''),
            madde,
            on_taki: item?.on_taki || null,
          });
        }
      }
    }

    const idiomsAndProverbs = Array.from(idiomMap.values());

    // Enrich top idioms/proverbs with their official TDK definitions when user is looking up idioms/proverbs
    const shouldEnrichIdioms =
      idiomsAndProverbs.length > 0 &&
      (mode === 'idiom' || rawEntries.every((e) => !isEntryIdiomOrProverb(e)));
    let enrichedIdioms: any[] = [];

    if (shouldEnrichIdioms) {
      const topToFetch = idiomsAndProverbs.slice(0, mode === 'idiom' ? 6 : 4);
      const fetched = await Promise.all(
        topToFetch.map(async (item) => {
          try {
            const resData = await fetchTdkJson(`/gts?ara=${encodeURIComponent(item.madde)}`);
            if (Array.isArray(resData) && resData[0]?.madde) {
              return { ...resData[0], isIdiomOrProverb: true };
            }
          } catch {}
          return null;
        })
      );
      enrichedIdioms = fetched.filter(Boolean);
    }

    const entries = rawEntries.map((entry) => ({
      ...entry,
      isIdiomOrProverb: isEntryIdiomOrProverb(entry),
    }));

    // Also include autocomplete suggestions if zero hits or few hits
    if (suggestions.length === 0 && entries.length === 0) {
      const index = await getTdkAutocompleteIndex();
      suggestions = index
        .filter((item) => item.norm.startsWith(qNorm.slice(0, 3)) || (qClean.length >= 3 && item.cleanNorm.includes(qClean)))
        .slice(0, 12)
        .map((item) => item.madde);
    }

    return res.json({
      query: rawQuery,
      resolvedQuery: entries.length > 0 ? entries[0].madde : resolvedQuery,
      mode,
      entries,
      idiomsAndProverbs,
      enrichedIdioms,
      suggestions,
      source: 'Türk Dil Kurumu (TDK) Güncel Türkçe Sözlük',
    });
  } catch (err) {
    console.error('TDK search error:', err);
    return res.status(502).json({
      error: 'TDK sözlük sunucusuna şu anda ulaşılamıyor. Lütfen birkaç saniye sonra tekrar deneyin.',
    });
  }
});

let tdkHighlightsCache: { data: any; fetchedAt: number } | null = null;

app.get('/api/tdk/highlights', async (_req, res) => {
  try {
    const now = Date.now();
    if (tdkHighlightsCache && now - tdkHighlightsCache.fetchedAt < 30 * 60 * 1000) {
      return res.json(tdkHighlightsCache.data);
    }

    const icerik = await fetchTdkJson('/icerik');
    if (!icerik || typeof icerik !== 'object') {
      return res.json(
        tdkHighlightsCache?.data || {
          karistirma: [],
          syyd: [],
          yabanci: null,
          kural: [],
        }
      );
    }

    const stripHtml = (s: unknown) =>
      typeof s === 'string' ? s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : '';

    const yabanciRaw = icerik.yabanci && typeof icerik.yabanci === 'object' ? icerik.yabanci : null;
    const payload = {
      karistirma: Array.isArray(icerik.karistirma) ? icerik.karistirma.slice(0, 8) : [],
      syyd: Array.isArray(icerik.syyd) ? icerik.syyd.slice(0, 6) : [],
      yabanci: yabanciRaw
        ? {
            karsid: String(yabanciRaw.karsid || ''),
            kkelime: stripHtml(yabanciRaw.kkelime),
            kkoken: stripHtml(yabanciRaw.kkoken),
            kkarsilik: stripHtml(yabanciRaw.kkarsilik),
            anlam: stripHtml(yabanciRaw.anlam),
          }
        : null,
      kural: Array.isArray(icerik.kural) ? icerik.kural.slice(0, 4) : [],
      sayac: Array.isArray(icerik.sayac) && icerik.sayac[0]?.deger ? icerik.sayac[0].deger : null,
      source: 'Türk Dil Kurumu (sozluk.gov.tr)',
    };

    tdkHighlightsCache = { data: payload, fetchedAt: now };
    return res.json(payload);
  } catch (err) {
    console.warn('TDK highlights notice:', err);
    return res.json(
      tdkHighlightsCache?.data || {
        karistirma: [],
        syyd: [],
        yabanci: null,
        kural: [],
      }
    );
  }
});

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

function xmlWordToPlainText(xmlStr: string): string {
  return decodeXmlEntities(
    xmlStr
      .replace(/<w:tab\s*\/>/g, '\t')
      .replace(/<w:(?:br|cr)[^>]*\/>/g, '\n')
      .replace(/<\/w:tc>/g, ' | ')
      .replace(/<\/w:tr>/g, '\n')
      .replace(/<\/w:p>/g, '\n')
      .replace(/<[^>]+>/g, '')
  )
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Helper: Extract UTF-8 text from .docx ZIP container using Central Directory (handles streaming data descriptors too)
function extractDocxXmlText(buffer: Buffer, maxChars = 150000): string {
  try {
    const entries = new Map<string, string>();

    // 1. Locate End of Central Directory (0x06054b50) near end of buffer
    let eocdOffset = -1;
    const minSearch = Math.max(0, buffer.length - 65557);
    for (let i = buffer.length - 22; i >= minSearch; i--) {
      if (buffer.readUInt32LE(i) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }

    if (eocdOffset >= 0) {
      const cdOffset = buffer.readUInt32LE(eocdOffset + 16);
      const totalEntries = buffer.readUInt16LE(eocdOffset + 10);
      let ptr = cdOffset;

      for (let idx = 0; idx < totalEntries && ptr + 46 <= buffer.length; idx++) {
        if (buffer.readUInt32LE(ptr) !== 0x02014b50) break;
        const method = buffer.readUInt16LE(ptr + 10);
        const compressedSize = buffer.readUInt32LE(ptr + 20);
        const nameLen = buffer.readUInt16LE(ptr + 28);
        const extraLen = buffer.readUInt16LE(ptr + 30);
        const commentLen = buffer.readUInt16LE(ptr + 32);
        const localHeaderOffset = buffer.readUInt32LE(ptr + 42);
        const entryName = buffer.slice(ptr + 46, ptr + 46 + nameLen).toString('utf8');

        if (
          entryName === 'word/document.xml' ||
          /^word\/header\d*\.xml$/.test(entryName) ||
          /^word\/footer\d*\.xml$/.test(entryName)
        ) {
          if (localHeaderOffset + 30 <= buffer.length && buffer.readUInt32LE(localHeaderOffset) === 0x04034b50) {
            const lhNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
            const lhExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
            const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
            if (compressedSize > 0 && dataStart + compressedSize <= buffer.length) {
              const raw = buffer.slice(dataStart, dataStart + compressedSize);
              const xmlBuf = method === 8 ? zlib.inflateRawSync(raw) : raw;
              entries.set(entryName, xmlWordToPlainText(xmlBuf.toString('utf8')));
            }
          }
        }

        ptr += 46 + nameLen + extraLen + commentLen;
      }
    }

    // 2. Fallback linear scan if EOCD missing
    if (!entries.has('word/document.xml')) {
      let offset = 0;
      while (offset + 30 < buffer.length) {
        if (buffer.readUInt32LE(offset) !== 0x04034b50) {
          offset++;
          continue;
        }
        const compressionMethod = buffer.readUInt16LE(offset + 8);
        const compressedSize = buffer.readUInt32LE(offset + 18);
        const fileNameLength = buffer.readUInt16LE(offset + 26);
        const extraFieldLength = buffer.readUInt16LE(offset + 28);
        const nameStart = offset + 30;
        const nameEnd = nameStart + fileNameLength;
        const entryName = buffer.slice(nameStart, nameEnd).toString('utf8');
        const dataStart = nameEnd + extraFieldLength;

        if (entryName === 'word/document.xml' && compressedSize > 0 && dataStart + compressedSize <= buffer.length) {
          const rawEntry = buffer.slice(dataStart, dataStart + compressedSize);
          const xmlBuf = compressionMethod === 8 ? zlib.inflateRawSync(rawEntry) : rawEntry;
          entries.set('word/document.xml', xmlWordToPlainText(xmlBuf.toString('utf8')));
          break;
        }
        offset = compressedSize > 0 ? dataStart + compressedSize : offset + 4;
      }
    }

    const docBody = entries.get('word/document.xml') || '';
    const headers = Array.from(entries.entries())
      .filter(([k]) => k.startsWith('word/header') && entries.get(k))
      .map(([, v]) => v);
    const combined = [...headers, docBody].filter(Boolean).join('\n\n');
    return combined.slice(0, maxChars);
  } catch {
    return '';
  }
}

// Best-effort text extractor for legacy binary .doc files
function extractLegacyDocText(buffer: Buffer, maxChars = 100000): string {
  try {
    const utf16Runs = buffer.toString('utf16le').match(/[\p{L}\p{N}\p{P}\p{Zs}\n\r\t]{8,}/gu) || [];
    const cleaned = utf16Runs
      .map((s) => s.replace(/\s+/g, ' ').trim())
      .filter((s) => s.length >= 8 && /[a-zA-ZçğıöşüÇĞİÖŞÜ]{3,}/.test(s))
      .join('\n');
    if (cleaned.length >= 20) return cleaned.slice(0, maxChars);
  } catch {}
  return '';
}

// Best-effort pure-Node PDF text extractor (FlateDecode streams + Tj/TJ operators)
function extractPdfTextBestEffort(buffer: Buffer, maxChars = 150000): string {
  try {
    const rawLatin = buffer.toString('latin1');
    const chunks: string[] = [];
    const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
    let match: RegExpExecArray | null;

    const parsePdfContentOps = (content: string) => {
      const btBlocks = content.match(/BT[\s\S]*?ET/g) || [content];
      for (const block of btBlocks) {
        const lineParts: string[] = [];
        const textOps = block.match(/\((?:\\.|[^\\()])*\)\s*Tj|\[(?:[^[\]]*)\]\s*TJ/g) || [];
        for (const op of textOps) {
          const innerStrings = op.match(/\((?:\\.|[^\\()])*\)/g) || [];
          for (const lit of innerStrings) {
            const unescaped = lit
              .slice(1, -1)
              .replace(/\\n/g, '\n')
              .replace(/\\r/g, '')
              .replace(/\\t/g, ' ')
              .replace(/\\\(/g, '(')
              .replace(/\\\)/g, ')')
              .replace(/\\\\/g, '\\');
            lineParts.push(unescaped);
          }
        }
        const joined = lineParts.join('').replace(/\s+/g, ' ').trim();
        if (joined && /[\p{L}\p{N}]/u.test(joined)) {
          chunks.push(joined);
        }
      }
    };

    while ((match = streamRegex.exec(rawLatin)) !== null) {
      const streamLatin = match[1];
      const streamBuf = Buffer.from(streamLatin, 'latin1');
      let textStream = '';
      try {
        textStream = zlib.inflateSync(streamBuf).toString('latin1');
      } catch {
        textStream = streamLatin;
      }
      if (textStream.includes('Tj') || textStream.includes('TJ')) {
        parsePdfContentOps(textStream);
      }
      if (chunks.join('\n').length >= maxChars) break;
    }

    return chunks.join('\n').slice(0, maxChars).trim();
  } catch {
    return '';
  }
}

// Shared .docx builder imported from ./server-docx


function extractReadableTextFromRecord(fileRecord: ReturnType<typeof getFileById>): {
  text: string;
  extractionSource: 'edited' | 'extracted' | 'none';
} {
  if (!fileRecord) return { text: '', extractionSource: 'none' };
  if (typeof fileRecord.editedContent === 'string') {
    return { text: fileRecord.editedContent, extractionSource: 'edited' };
  }
  const filePath = path.join(UPLOADS_DIR, fileRecord.storedName);
  if (!fs.existsSync(filePath)) return { text: '', extractionSource: 'none' };

  const buffer = fs.readFileSync(filePath);
  const lowerName = fileRecord.fileName.toLowerCase();

  if (fileRecord.category === 'word') {
    const docxText = extractDocxXmlText(buffer, 150000);
    if (docxText) return { text: docxText, extractionSource: 'extracted' };
    if (lowerName.endsWith('.doc')) {
      const legacyText = extractLegacyDocText(buffer, 100000);
      if (legacyText) return { text: legacyText, extractionSource: 'extracted' };
    }
    return { text: '', extractionSource: 'none' };
  }

  if (fileRecord.category === 'pdf') {
    const pdfText = extractPdfTextBestEffort(buffer, 150000);
    if (pdfText) return { text: pdfText, extractionSource: 'extracted' };
    return { text: '', extractionSource: 'none' };
  }

  return { text: '', extractionSource: 'none' };
}

// Inspect Full File Content In-App (No Download Required)
app.get('/api/files/:id/inspect', requireAuth, (req: AuthedRequest, res) => {
  try {
    const fileRecord = getFileForViewer(req.params.id, req.authPayload!.user.id);
    if (!fileRecord) {
      return res.status(404).json({ error: 'Dosya bulunamadı.' });
    }

    const { text, extractionSource } = extractReadableTextFromRecord(fileRecord);
    return res.json({
      file: fileRecord,
      text,
      extractionSource,
    });
  } catch (err) {
    console.error('Inspect file error:', err);
    return res.status(500).json({ error: 'Dosya içeriği okunamadı.' });
  }
});

// Extract Full Readable Text via Gemini (useful for scanned PDFs, handwritten images, or audio recordings)
app.post('/api/files/:id/extract-text', requireAuth, async (req: AuthedRequest, res) => {
  const { model = 'gemini-4-hydrogen' } = req.body || {};
  const fileRecord = getFileForViewer(req.params.id, req.authPayload!.user.id);
  if (!fileRecord) {
    return res.status(404).json({ error: 'Dosya bulunamadı.' });
  }

  const filePath = path.join(UPLOADS_DIR, fileRecord.storedName);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Dosya sunucu diskinde bulunamadı.' });
  }

  try {
    const ai = getAIClient(extractApiKey(req));
    const fileBuffer = fs.readFileSync(filePath);
    const geminiMime = normalizeGeminiFileMimeType(fileRecord.mimeType, fileRecord.fileName);

    const promptInstruction =
      fileRecord.category === 'audio'
        ? 'Bu ses kaydındaki tüm konuşmaları eksiksiz, anlaşılır Türkçe paragraflar halinde metne dök (transkripsiyon yap). Yorum ekleme, sadece kaydın tam metnini ver.'
        : 'Bu belgedeki/görseldeki TÜM metni, başlıkları, soruları ve maddeleri eksiksiz şekilde oku ve düzenlenebilir temiz Türkçe düz metin olarak aktar. Özetleme yapma, belgenin tamamını eksiksiz çıkar.';

    const { response, modelUsed } = await executeGeminiWithFallback(ai, model, {
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                mimeType: geminiMime,
                data: fileBuffer.toString('base64'),
              },
            },
            { text: promptInstruction },
          ],
        },
      ],
    });

    const extracted = (response.text || '').trim();
    return res.json({
      text: extracted,
      modelUsed,
    });
  } catch (err: any) {
    console.warn('Gemini full-text extraction notice:', err?.message || err);
    const local = extractReadableTextFromRecord(fileRecord);
    if (local.text) {
      return res.json({ text: local.text, modelUsed: 'Dahili-Metin-Okuyucu' });
    }
    return res.status(502).json({
      error: 'Dosya içeriği şu an metne dönüştürülemedi. Doğrudan metin alanına not yazarak kaydedebilirsiniz.',
    });
  }
});

// Save User-Scoped Edits to File (Content, Annotated Image, and Metadata - Strictly Isolated to Viewer's Account)
app.put('/api/files/:id', requireAuth, (req: AuthedRequest, res) => {
  try {
    const userId = req.authPayload!.user.id;
    const fileRecord = getFileForViewer(req.params.id, userId);
    if (!fileRecord) {
      return res.status(404).json({ error: 'Dosya bulunamadı veya düzenleme yetkiniz yok.' });
    }

    const { fileName, subject, unitTitle, description, editedContent, imageBase64, visibility } = req.body || {};

    if (visibility !== undefined && visibility !== fileRecord.visibility) {
      if (fileRecord.ownerId !== userId) {
        return res.status(403).json({ error: 'Yalnızca dosyanın sahibi paylaşım ayarını değiştirebilir.' });
      }
      if (visibility === 'private' || visibility === 'public') {
        updateFileVisibility(fileRecord.id, userId, visibility);
      }
    }

    let newStoredName: string | undefined;
    let newMimeType: string | undefined;
    let newSizeBytes: number | undefined;

    if (typeof imageBase64 === 'string' && imageBase64.startsWith('data:image/')) {
      const match = imageBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (!match) {
        return res.status(400).json({ error: 'Geçersiz görsel formatı.' });
      }
      const imgMime = match[1];
      const imgBuf = Buffer.from(match[2], 'base64');
      if (imgBuf.length === 0 || imgBuf.length > 10 * 1024 * 1024) {
        return res.status(400).json({ error: 'Düzenlenen görsel boyutu geçersiz (maks. 10 MB).' });
      }
      const imgExt = imgMime.includes('png') ? '.png' : imgMime.includes('webp') ? '.webp' : '.jpg';
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      newStoredName = `${Date.now()}_edit_${crypto.randomBytes(8).toString('hex')}${imgExt}`;
      fs.writeFileSync(path.join(UPLOADS_DIR, newStoredName), imgBuf);
      newMimeType = imgMime;
      newSizeBytes = imgBuf.length;
    }

    if (typeof editedContent === 'string' && editedContent.length > 250000) {
      return res.status(400).json({ error: 'Düzenlenen metin 250.000 karakter sınırını aşamaz.' });
    }

    const updated = updateUserFileEdits({
      fileId: fileRecord.id,
      viewerId: userId,
      fileName: typeof fileName === 'string' ? fileName : undefined,
      subject: typeof subject === 'string' ? subject : undefined,
      unitTitle: typeof unitTitle === 'string' ? unitTitle : undefined,
      description: typeof description === 'string' ? description : undefined,
      editedContent: editedContent !== undefined ? editedContent : undefined,
      newStoredName,
      newMimeType,
      newSizeBytes,
    });

    if (!updated) {
      return res.status(404).json({ error: 'Dosya güncellenemedi.' });
    }

    return res.json({ file: updated });
  } catch (err) {
    console.error('Update file edits error:', err);
    return res.status(500).json({ error: 'Değişiklikler kaydedilirken bir hata oluştu.' });
  }
});

// Reset Viewer's Personal Edits Back to Original Version
app.post('/api/files/:id/reset', requireAuth, (req: AuthedRequest, res) => {
  try {
    const resetFile = resetUserFileEdits(req.params.id, req.authPayload!.user.id);
    if (!resetFile) {
      return res.status(404).json({ error: 'Dosya bulunamadı.' });
    }
    const { text, extractionSource } = extractReadableTextFromRecord(resetFile);
    return res.json({ file: resetFile, text, extractionSource });
  } catch (err) {
    console.error('Reset file error:', err);
    return res.status(500).json({ error: 'Orijinal dosya geri yüklenemedi.' });
  }
});

function normalizeGeminiFileMimeType(mimeType: string, fileName: string): string {
  const lowerMime = (mimeType || '').toLowerCase();
  const lowerName = (fileName || '').toLowerCase();
  if (lowerMime && lowerMime !== 'application/octet-stream') {
    if (lowerMime === 'audio/m4a' || lowerMime === 'audio/x-m4a') return 'audio/mp4';
    if (lowerMime === 'audio/mp3') return 'audio/mpeg';
    return lowerMime;
  }
  if (lowerName.endsWith('.pdf')) return 'application/pdf';
  if (lowerName.endsWith('.png')) return 'image/png';
  if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) return 'image/jpeg';
  if (lowerName.endsWith('.webp')) return 'image/webp';
  if (lowerName.endsWith('.gif')) return 'image/gif';
  if (lowerName.endsWith('.mp3')) return 'audio/mpeg';
  if (lowerName.endsWith('.wav')) return 'audio/wav';
  if (lowerName.endsWith('.ogg')) return 'audio/ogg';
  if (lowerName.endsWith('.m4a')) return 'audio/mp4';
  if (lowerName.endsWith('.webm')) return 'audio/webm';
  return 'application/pdf';
}

// AI Analysis of Uploaded File (Gemini Summarize or 5-Question Quiz)
app.post('/api/files/:id/analyze', requireAuth, async (req: AuthedRequest, res) => {
  const { action = 'summary', model = 'gemini-4-hydrogen' } = req.body || {};
  const fileRecord = getFileForViewer(req.params.id, req.authPayload!.user.id);

  if (!fileRecord) {
    return res.status(404).json({ error: 'Dosya bulunamadı.' });
  }

  const filePath = path.join(UPLOADS_DIR, fileRecord.storedName);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Dosya sunucu diskinde bulunamadı.' });
  }

  const contextMeta = `Dosya Adı: ${fileRecord.fileName}
Ders: ${fileRecord.subject}
Ünite / Tema: ${fileRecord.unitTitle || 'Belirtilmemiş'}
Öğrenci Notu: ${fileRecord.description || 'Belirtilmemiş'}`;

  try {
    const ai = getAIClient(extractApiKey(req));
    const fileBuffer = fs.readFileSync(filePath);
    const parts: any[] = [];

    if (fileRecord.isEdited && typeof fileRecord.editedContent === 'string' && fileRecord.editedContent.trim()) {
      parts.push({
        text: `${contextMeta}\n\nÖğrencinin Güncellediği Belge İçeriği:\n${fileRecord.editedContent.slice(0, 30000)}`,
      });
    } else if (fileRecord.category === 'word') {
      const extractedText = extractDocxXmlText(fileBuffer, 30000) || extractLegacyDocText(fileBuffer, 30000);
      parts.push({
        text: extractedText
          ? `${contextMeta}\n\nBelge İçeriği:\n${extractedText}`
          : `${contextMeta}\n\n(Not: Bu eski biçimli .doc dosyası metin ayrıştırmasına kapalı olduğundan, ders adı, ünite ve dosya adına göre 5. Sınıf Maarif Modeli içeriği üret.)`,
      });
    } else {
      const geminiMime = normalizeGeminiFileMimeType(fileRecord.mimeType, fileRecord.fileName);
      parts.push({
        inlineData: {
          mimeType: geminiMime,
          data: fileBuffer.toString('base64'),
        },
      });
      parts.push({
        text: contextMeta,
      });
    }

    if (action === 'quiz') {
      parts.push({
        text: `Yukarıdaki öğrenci çalışma dosyasını (ders notu, çalışma kağıdı, görsel veya ses kaydı) incele ve içeriğine doğrudan dayanan 5. Sınıf Maarif Modeli seviyesinde TAM OLARAK 5 soruluk çoktan seçmeli Türkçe test oluştur. Her soruda 4 seçenek, correctAnswer (0-3), explanation ve hint bulunsun.`,
      });

      const { response, modelUsed } = await executeGeminiWithFallback(ai, model, {
        contents: [{ role: 'user', parts }],
        config: {
          systemInstruction:
            'Sen 5. sınıf Türkiye Yüzyılı Maarif Modeli ölçme ve değerlendirme uzmanısın. Yüklenen dosyanın gerçek içeriğinden 5 soruluk JSON test üretirsin.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              topic: { type: Type.STRING },
              gradeLevel: { type: Type.STRING },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.INTEGER },
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctAnswer: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                    hint: { type: Type.STRING },
                  },
                  required: ['id', 'question', 'options', 'correctAnswer', 'explanation', 'hint'],
                },
              },
            },
            required: ['title', 'topic', 'gradeLevel', 'questions'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json({ mode: 'quiz', modelUsed, quiz: parsed });
    }

    // Default: summary
    parts.push({
      text: `Yukarıdaki öğrenci çalışma dosyasını incele. 5. Sınıf öğrencisinin kolayca anlayacağı sade, yapılandırılmış bir ders özeti (summary), 4-5 maddelik anahtar çıkarım (keyPoints), 3 adet soru-cevap bilgi kartı (flashcards) ve 1 akılda kalıcı ipucu (memoryTip) oluştur.`,
    });

    const { response, modelUsed } = await executeGeminiWithFallback(ai, model, {
      contents: [{ role: 'user', parts }],
      config: {
        systemInstruction:
          'Sen 5. sınıf Maarif Modeli öğretmenisin. Öğrencinin yüklediği ders materyalini analiz edip net Türkçe özet ve bilgi kartları çıkarırsın.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING },
                  back: { type: Type.STRING },
                },
                required: ['front', 'back'],
              },
            },
            memoryTip: { type: Type.STRING },
          },
          required: ['title', 'summary', 'keyPoints', 'flashcards', 'memoryTip'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ mode: 'summary', modelUsed, summary: parsed });
  } catch (error: any) {
    console.warn('File analyze fallback triggered:', error?.message);
    const topicLabel = fileRecord.unitTitle || fileRecord.fileName;
    if (action === 'quiz') {
      return res.json({
        mode: 'quiz',
        modelUsed: 'Maarif-5-Akıllı-Motor (Dahili)',
        quiz: getFallbackQuiz(fileRecord.subject || 'Genel', topicLabel),
      });
    }
    return res.json({
      mode: 'summary',
      modelUsed: 'Maarif-5-Akıllı-Motor (Dahili)',
      summary: {
        title: `${fileRecord.subject} — ${topicLabel}`,
        summary: `"${fileRecord.fileName}" dosyası için çalışma özeti hazırlandı. ${fileRecord.subject} dersinin temel kavramlarını adım adım tekrar ederek kalıcı öğrenme sağlayabilirsin.`,
        keyPoints: [
          `Ders ve Ünite: ${fileRecord.subject}${fileRecord.unitTitle ? ` (${fileRecord.unitTitle})` : ''}`,
          'Ana kavramları ve tanımları kendi cümlelerinle not al.',
          'Dosyadaki örnekleri çözdükten sonra 5 soruluk test ile kendini sına.',
          'Yanlış yaptığın soruları Akıllı Hata Defterim bölümünden tekrar et.',
        ],
        flashcards: [
          {
            front: `${fileRecord.subject} çalışma dosyasının odak noktası nedir?`,
            back: `${topicLabel} kazanımlarını kavramak ve uygulama sorularını doğru çözmektir.`,
          },
          {
            front: 'Notlardan en yüksek verim nasıl alınır?',
            back: 'Özet çıkardıktan 2 gün sonra kısa bir aralıklı tekrar yapmak kalıcılığı iki katına çıkarır.',
          },
        ],
        memoryTip: 'Dosyadaki ana başlıkları renkli kutularla zihninde gruplandır!',
      },
    });
  }
});

// 1. Lightweight ping & Health check
app.get('/api/ping', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.type('text/plain').send('ok');
});

app.get('/api/health', (req, res) => {
  const customKey = req.headers['x-gemini-api-key'] as string;
  const hasKey = !!(customKey || process.env.GEMINI_API_KEY);
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    status: 'ok',
    hasKey,
    timestamp: new Date().toISOString(),
  });
});

// 2. Chat / Live Classroom Interaction
app.post('/api/gemini/chat', async (req, res) => {
  const { message, history, gradeLevel = 'ortaokul', subject = 'Genel', model = 'gemini-4-hydrogen' } = req.body || {};

  if (!message) {
    return res.status(400).json({ error: 'Mesaj boş olamaz.' });
  }

  try {
    const ai = getAIClient(extractApiKey(req));
    const systemInstruction = getGradeSystemInstruction(gradeLevel, subject);

    // Format chat contents
    const contents: any[] = [];
    if (Array.isArray(history) && history.length > 0) {
      for (const item of history.slice(-8)) {
        contents.push({
          role: item.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: item.content }],
        });
      }
    }
    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const { response, modelUsed } = await executeGeminiWithFallback(ai, model, {
      contents,
      config: {
        systemInstruction,
      },
    });

    const replyText = response.text || 'Üzgünüm, şu anda yanıt oluşturulamadı.';
    
    // Extract blackboard content if present
    let boardContent = '';
    let mainText = replyText;
    const boardMatch = replyText.match(/\[TAHTA\]([\s\S]*?)\[\/TAHTA\]/);
    if (boardMatch) {
      boardContent = boardMatch[1].trim();
      mainText = replyText.replace(/\[TAHTA\][\s\S]*?\[\/TAHTA\]/, '').trim();
    }

    return res.json({
      text: mainText,
      boardContent,
      modelUsed,
    });
  } catch (error: any) {
    const is503 = error?.status === 503 || (error?.message && error.message.includes('503'));
    if (!is503) {
      console.warn('Gemini chat request using local Maarif pedagogical fallback engine:', error?.message);
    }
    const fallback = getFallbackChatAnswer(message, subject);
    return res.json(fallback);
  }
});

// 3. Automated 5-Question Quiz Generator
app.post('/api/gemini/generate-quiz', async (req, res) => {
  const { subject = 'Matematik', topic = 'Genel Konular', gradeLevel = 'ortaokul', model = 'gemini-4-hydrogen' } = req.body || {};

  try {
    const ai = getAIClient(extractApiKey(req));

    const prompt = `Lütfen 5. Sınıf (Türkiye Yüzyılı Maarif Modeli) seviyesine uygun, "${subject}" dersi ve "${topic}" konusunda TAM OLARAK 5 soruluk çoktan seçmeli bir test hazırla.
    Her soru için 4 seçenek (A, B, C, D) ve doğru seçeneğin indeksini (0=A, 1=B, 2=C, 3=D) belirt.
    Ayrıca her soru için kısa bir ipucu ve sorunun detaylı Türkçe çözüm açıklamasını ekle.`;

    const { response } = await executeGeminiWithFallback(ai, model, {
      contents: prompt,
      config: {
        systemInstruction: `Sen uzman bir 5. sınıf ölçme ve değerlendirme uzmanısın. JSON formatında 5 soruluk test oluştur.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'Test başlığı' },
            topic: { type: Type.STRING, description: 'Konu adı' },
            gradeLevel: { type: Type.STRING, description: 'Sınıf seviyesi' },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  question: { type: Type.STRING, description: 'Soru metni' },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: '4 seçenek (A, B, C, D)',
                  },
                  correctAnswer: {
                    type: Type.INTEGER,
                    description: 'Doğru seçeneğin indeksi: 0, 1, 2 veya 3',
                  },
                  explanation: {
                    type: Type.STRING,
                    description: 'Detaylı çözüm ve açıklama',
                  },
                  hint: {
                    type: Type.STRING,
                    description: 'Öğrenciye takıldığı an verilecek küçük ipucu',
                  },
                },
                required: ['id', 'question', 'options', 'correctAnswer', 'explanation', 'hint'],
              },
            },
          },
          required: ['title', 'topic', 'gradeLevel', 'questions'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.warn('Quiz generation fallback triggered:', error?.message);
    return res.json(getFallbackQuiz(subject, topic));
  }
});

// 3b. Interactive Weekly Study Schedule Generator
app.post('/api/gemini/generate-schedule', async (req, res) => {
  const { gradeLevel = 'ortaokul', focusArea = 'Genel Dengeli', model = 'gemini-4-hydrogen' } = req.body || {};
  try {
    const ai = getAIClient(extractApiKey(req));

    const prompt = `5. Sınıf (Türkiye Yüzyılı Maarif Modeli) öğrencisi için haftalık (Pazartesi, Salı, Çarşamba, Perşembe, Cuma, Cumartesi, Pazar) ders çalışma programı oluştur.
Odak alanı: "${focusArea}".
Haftanın her günü için 1 veya 2 adet dengeli çalışma görevi planla.`;

    const { response } = await executeGeminiWithFallback(ai, model, {
      contents: prompt,
      config: {
        systemInstruction: `Sen uzman bir 5. sınıf eğitim ve rehberlik danışmanısın. Öğrencilerin sınıf düzeylerine uygun haftalık ders programları hazırlarsın.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            weeklyGoal: { type: Type.STRING, description: 'Haftalık temel hedef' },
            advice: { type: Type.STRING, description: 'Öğrenciye rehberlik tavsiyesi' },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  day: { type: Type.STRING },
                  timeSlot: { type: Type.STRING },
                  subject: { type: Type.STRING },
                  topic: { type: Type.STRING },
                  durationMinutes: { type: Type.INTEGER },
                },
                required: ['id', 'day', 'timeSlot', 'subject', 'topic', 'durationMinutes'],
              },
            },
          },
          required: ['weeklyGoal', 'advice', 'tasks'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.warn('Schedule generation fallback:', error?.message);
    return res.json({
      weeklyGoal: '5. Sınıf Maarif Modeli Temel Konularında Başarı ve Düzenli Tekrar',
      advice: 'Günde 40-45 dakikalık odaklanma blokları ile çalışıp 10 dakika mola vermek en yüksek verimi sağlar.',
      tasks: [
        { id: 'fb_1', day: 'Pazartesi', timeSlot: '17:00 - 17:45', subject: 'Matematik', topic: 'Doğal Sayılar ve Milyonlar', durationMinutes: 45 },
        { id: 'fb_2', day: 'Salı', timeSlot: '17:00 - 17:45', subject: 'Fen Bilimleri', topic: 'Güneş, Dünya ve Ay Evreleri', durationMinutes: 45 },
        { id: 'fb_3', day: 'Çarşamba', timeSlot: '17:00 - 17:45', subject: 'Türkçe & Edebiyat', topic: 'Sözcükte Anlam ve Okuma Becerisi', durationMinutes: 45 },
        { id: 'fb_4', day: 'Perşembe', timeSlot: '17:00 - 17:45', subject: 'Sosyal Bilgiler & Tarih', topic: 'Birlikte Yaşamak ve Çocuk Hakları', durationMinutes: 45 },
        { id: 'fb_5', day: 'Cuma', timeSlot: '17:00 - 17:45', subject: 'İngilizce', topic: 'Unit 1: Hello & School Subjects', durationMinutes: 45 },
        { id: 'fb_6', day: 'Cumartesi', timeSlot: '11:00 - 12:00', subject: 'Kodlama & Robotik', topic: 'Algoritma ve Blok Tabanlı Kodlama', durationMinutes: 60 },
        { id: 'fb_7', day: 'Pazar', timeSlot: '14:00 - 15:00', subject: 'Matematik', topic: 'Haftalık Konu Tekrarı ve MEB Denemesi', durationMinutes: 60 }
      ]
    });
  }
});

// 4. Code Explanation, Debugging & Simulation
app.post('/api/gemini/explain-code', async (req, res) => {
  const { code = '', language = 'python', gradeLevel = 'ortaokul', action = 'explain', model = 'gemini-4-hydrogen' } = req.body || {};
  try {
    const ai = getAIClient(extractApiKey(req));

    let instruction = '';
    if (action === 'debug') {
      instruction = `Bu ${language} kodundaki hataları veya geliştirilebilecek yerleri bul, düzeltilmiş halini ver ve 5. sınıf seviyesindeki bir öğrencinin kolayca anlayacağı şekilde açıkla.`;
    } else if (action === 'run_explain') {
      instruction = `Bu ${language} kodunun adım adım nasıl çalıştığını simüle et, beklenen çıktısını göster ve 5. sınıf öğrencisi için kod satırlarının mantığını açıkla.`;
    } else {
      instruction = `Bu ${language} kodunun ne yaptığını, hangi mantıkla çalıştığını 5. sınıf seviyesinde pedagojik bir dille açıkla.`;
    }

    const { response } = await executeGeminiWithFallback(ai, model, {
      contents: `${instruction}\n\nKod:\n\`\`\`${language}\n${code}\n\`\`\``,
      config: {
        systemInstruction: `Sen 5. sınıf öğrencilerine kodlamayı sevdiren çok cana yakın bir yazılım ve bilişim teknolojileri öğretmenisin.`,
      },
    });

    return res.json({ result: response.text });
  } catch (error: any) {
    console.warn('Code explain fallback:', error?.message);
    return res.json({
      result: `🚀 **5. Sınıf Kod İncelemesi:**\n\nBu kod bloğu, bilgisayara adım adım komut vermeyi sağlar. Kodlama yaparken adımların sırası (algoritma), değişken tanımları ve koşullar (if/else) çok önemlidir.\n\n💡 **İpucu:** Kodunu çalıştırırken syntax (yazım kuralları) ve girintilere (indentation) dikkat etmeyi unutma!`
    });
  }
});

// 5. Video Q&A / Video Concept Summary
app.post('/api/gemini/ask-video', async (req, res) => {
  const { videoTitle = 'Ders Videosu', videoTopic = 'Konu', question = '', gradeLevel = 'ortaokul', model = 'gemini-4-hydrogen' } = req.body || {};
  try {
    const ai = getAIClient(extractApiKey(req));

    const { response } = await executeGeminiWithFallback(ai, model, {
      contents: `Video Başlığı: "${videoTitle}"\nVideo Konusu: "${videoTopic}"\nÖğrenci Sorusu: "${question}"\n\nBu video dersi kapsamında öğrencinin sorusunu 5. sınıf seviyesine uygun şekilde açıkla.`,
      config: {
        systemInstruction: `Sen 5. sınıf video dersin yardımcı öğretmenisin. Öğrencinin sorusunu net ve öğretici biçimde yanıtla.`,
      },
    });

    return res.json({ answer: response.text });
  } catch (error: any) {
    console.warn('Video Q&A fallback:', error?.message);
    return res.json({
      answer: `Harika bir soru! "${videoTitle}" konulu 5. sınıf dersinde bu kavram çok önemlidir. Konuyu tam oturtmak için videodaki ilgili bölüme tekrar göz atabilir ve konu sonundaki özet notlarını inceleyebilirsin.`
    });
  }
});

// 6. Smart Summary & Flashcards Generator (with 30-min cache to keep dashboard fast)
const summaryCache = new Map<string, { data: any; expiresAt: number }>();

app.post('/api/gemini/generate-summary', async (req, res) => {
  const { subject = 'Matematik', topic = 'Genel', gradeLevel = 'ortaokul', model = 'gemini-4-hydrogen' } = req.body || {};
  const cacheKey = `${gradeLevel}::${subject}::${topic}`;
  const cached = summaryCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return res.json(cached.data);
  }

  try {
    const ai = getAIClient(extractApiKey(req));

    const { response } = await executeGeminiWithFallback(ai, model, {
      contents: `5. Sınıf seviyesinde "${subject}" dersi, "${topic}" konusu için kısa ve öz bir konu özeti, 4 anahtar nokta, 4 flashcard ve 1 hafıza çivisi hazırla.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            keyPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING, description: 'Soru veya Terim' },
                  back: { type: Type.STRING, description: 'Cevap veya Tanım' },
                },
                required: ['front', 'back'],
              },
            },
            memoryTip: { type: Type.STRING, description: 'Hafıza çivisi veya püf nokta' },
          },
          required: ['title', 'summary', 'keyPoints', 'flashcards', 'memoryTip'],
        },
      },
    });

    const data = JSON.parse(response.text || '{}');
    if (data && data.summary) {
      summaryCache.set(cacheKey, { data, expiresAt: Date.now() + 30 * 60 * 1000 });
    }
    return res.json(data);
  } catch (error: any) {
    console.warn('Summary fallback:', error?.message);
    return res.json({
      title: `5. Sınıf ${subject} - ${topic}`,
      summary: `5. Sınıf ${subject} dersinde ${topic} konusu, temel kavramlar ve beceri temelli sorular açısından kritik önem taşır. Konuyla ilgili formül ve kuralları günlük hayat örnekleriyle pekiştirmek kalıcılığı artırır.`,
      keyPoints: [
        'Konuyla ilgili temel kavramları ve tanımları öğren.',
        'Soru çözerken verilenleri ve istenenleri listele.',
        'Hata yaptığın soruların çözümlerini dikkatle incele.'
      ],
      flashcards: [
        { front: `${topic} Temel Kuralı Nedir?`, back: 'Adım adım planlı işlem yapmak ve sağlama yapmaktır.' },
        { front: 'Problem çözerken ilk adım?', back: 'Soruyu dikkatlice okuyup verilenleri ve isteneni belirlemektir.' }
      ],
      memoryTip: 'Kavram haritası çıkararak görsel hafızanı güçlendirebilirsin!'
    });
  }
});

function getFallbackArticle(topic: string, category: string = 'Verimli Çalışma') {
  return {
    title: `${topic}: Başarıya Götüren Stratejiler ve Altın Kurallar`,
    subtitle: `Öğrencilerin ${category} alanında en yüksek verimi elde etmesi için adım adım rehber.`,
    category: category,
    readTime: '4 dk',
    summary: `${topic} konusu, MEB kazanımları ve sınav başarısı açısından kritik bir öneme sahiptir. Düzenli planlama ve doğru tekniklerle bu alandaki hakimiyetinizi katlayabilirsiniz.`,
    content: `## ${topic} Konusunu Neden Önceliklendirmeliyiz?

Eğitim yolculuğunda hedeflere ulaşmak, sadece çok çalışmakla değil; doğru yöntemlerle **akılcı çalışmakla** mümkündür. "${topic}" konusu da tam olarak bu stratejinin merkezinde yer alır.

---

## 3 Aşamalı Başarı Planı

### 1. Temel Kavramları Netleştirin
Konuyla ilgili temel terimleri ve kuralları öğrenmeden soru çözmeye geçmeyin. Önce konunun büyük resmini (haritasını) çıkarın.

### 2. Adım Adım Problem Çözümü ve Geri Bildirim
- İlk soruları çözerken ipuçlarından yararlanabilirsiniz.
- Yanlış yaptığınız soruları asla geçmeyin; hatanızın işlem hatası mı yoksa kavram eksikliği mi olduğunu tespit edin.

### 3. Aralıklı Tekrar ve Sınav Simülasyonu
Bilgiyi uzun süreli belleğe aktarmak için 24 saat sonra 10 dakikalık hızlı bir özet tekrarı yapın ve kendi kendinize anlatın.

---

## Sonuç ve Motivasyon

Başarı bir gecede elde edilen bir tesadüf değil, her gün sabırla atılan küçük adımların birikimidir. EduWiki araçları ve haftalık planlayıcınızla bu adımları takip etmeye devam edin!`,
    keyTakeaways: [
      'Konunun mantığını kavramadan soru ezberlemeye çalışmayın.',
      'Yanlış yapılan sorular başarıya giden en değerli kılavuzdur.',
      'Günlük 40 dakikalık odaklanmış çalışma, verimsiz saatlerden çok daha etkilidir.'
    ],
    proTip: 'Ders çalışırken yanınızda sadece ilgili dersin materyali olsun; masadaki görsel fazlalık dikkat dağınıklığını tetikler.',
    tags: [category, topic, 'Maarif Modeli', 'Başarı Rehberi']
  };
}

// 7. Educational Article Generator
app.post('/api/gemini/generate-article', async (req, res) => {
  const { topic = 'Verimli Ders Çalışma', category = 'Verimli Çalışma', gradeLevel = 'ortaokul', model = 'gemini-4-hydrogen' } = req.body || {};
  try {
    const ai = getAIClient(extractApiKey(req));

    const prompt = `5. - 8. Sınıf veya lise düzeyindeki Türk öğrenciler için "${topic}" konusunda, "${category}" kategorisinde ilham verici, kanıtlanmış, pedagojik ve sürükleyici bir eğitim makalesi yaz.
    Makale başlığı ilgi çekici olsun.
    İçerik giriş, 3-4 alt başlık, madde işaretleri, somut taktikler ve günlük hayat örnekleri içermeli.
    Ayrıca öğrencinin aklında kalacak 3 ana çıkarım (keyTakeaways) ve 1 uzman püf noktası (proTip) ile 3-4 etiket (tags) ekle.`;

    const { response } = await executeGeminiWithFallback(ai, model, {
      contents: prompt,
      config: {
        systemInstruction: `Sen Türkiye'nin en seçkin eğitim uzmanı, pedagoji danışmanı ve öğrenci koçusun. Türkçe dilinde samimi, motive edici ve yapılandırılmış eğitim içerikleri üretirsin.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            subtitle: { type: Type.STRING },
            category: { type: Type.STRING },
            readTime: { type: Type.STRING, description: 'Örn: 4 dk' },
            summary: { type: Type.STRING, description: '2 cümlelik çarpıcı özet' },
            content: { type: Type.STRING, description: 'Markdown formatında tam makale metni' },
            keyTakeaways: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            proTip: { type: Type.STRING, description: 'Uzman altın öğüdü' },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['title', 'subtitle', 'category', 'readTime', 'summary', 'content', 'keyTakeaways', 'proTip', 'tags'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.warn('Article generation fallback:', error?.message);
    return res.json(getFallbackArticle(topic, category));
  }
});

// 8. Real Python 3 Code Runner (Isolated Execution)
const BLOCKED_PYTHON_PATTERNS: { pattern: RegExp; reason: string }[] = [
  { pattern: /\b(import|from)\s+(os|subprocess|socket|shutil|ctypes|importlib|sys|pathlib|pty|fcntl|resource|urllib|http|ftplib|smtplib|sqlite3|multiprocessing|threading|pickle|marshal|builtins)\b/, reason: 'Sistem ve ağ modülleri eğitim sandbox ortamında devre dışıdır.' },
  { pattern: /\b(__import__|eval|exec|compile|open|breakpoint)\s*\(/, reason: 'Güvenlik nedeniyle dosya erişimi ve dinamik kod çalıştırma fonksiyonları kapalıdır.' },
];

app.post('/api/code/run-python', (req, res) => {
  const { code } = req.body || {};
  if (typeof code !== 'string' || !code.trim()) {
    return res.status(400).json({ error: 'Çalıştırılacak Python kodu boş olamaz.' });
  }
  if (code.length > 12000) {
    return res.status(400).json({ error: 'Kod uzunluğu en fazla 12.000 karakter olabilir.' });
  }

  for (const rule of BLOCKED_PYTHON_PATTERNS) {
    if (rule.pattern.test(code)) {
      return res.json({
        stdout: '',
        stderr: `Güvenlik Uyarısı: ${rule.reason}`,
        exitCode: 1,
        timedOut: false,
        durationMs: 0,
        runtime: 'Python 3.11 (Sandbox)',
      });
    }
  }

  const startedAt = Date.now();
  execFile(
    'python3',
    ['-I', '-c', code],
    {
      timeout: 3500,
      maxBuffer: 64 * 1024,
      env: {
        PATH: process.env.PATH || '/usr/local/bin:/usr/bin:/bin',
        PYTHONIOENCODING: 'utf-8',
        PYTHONDONTWRITEBYTECODE: '1',
      },
    },
    (error, stdout, stderr) => {
      const durationMs = Date.now() - startedAt;
      const timedOut = Boolean((error as any)?.killed && (error as any)?.signal === 'SIGTERM');
      const exitCode = error ? (typeof (error as any).code === 'number' ? (error as any).code : 1) : 0;

      return res.json({
        stdout: (stdout || '').slice(0, 16000),
        stderr: timedOut
          ? 'Zaman Aşımı: Kod 3.5 saniyeden uzun sürdüğü için durduruldu (sonsuz döngü kontrolü).'
          : (stderr || '').slice(0, 8000),
        exitCode,
        timedOut,
        durationMs,
        runtime: 'Python 3.11',
      });
    }
  );
});

// 9. Photo Question Solver (Gemini Vision)
app.post('/api/gemini/solve-photo', async (req, res) => {
  const {
    imageBase64,
    mimeType = 'image/jpeg',
    subject = 'Matematik',
    prompt = '',
    gradeLevel = 'ortaokul',
    model = 'gemini-4-hydrogen',
  } = req.body || {};

  if (typeof imageBase64 !== 'string' || !imageBase64.trim()) {
    return res.status(400).json({ error: 'Lütfen çözülecek sorunun fotoğrafını yükleyin.' });
  }

  const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
  if (cleanBase64.length > 10 * 1024 * 1024) {
    return res.status(400).json({ error: 'Görsel boyutu çok büyük (maksimum 7 MB).' });
  }

  const normalizedMime = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(String(mimeType).toLowerCase())
    ? String(mimeType).toLowerCase() === 'image/jpg'
      ? 'image/jpeg'
      : String(mimeType).toLowerCase()
    : 'image/jpeg';

  try {
    const ai = getAIClient(extractApiKey(req));
    const userInstruction = `Bu fotoğraf bir ${gradeLevel === 'ilkokul' ? 'İlkokul' : gradeLevel === 'lise' ? 'Lise' : '5. Sınıf (Türkiye Yüzyılı Maarif Modeli)'} ${subject} sorusuna aittir.
${prompt ? `Öğrencinin Ek Notu: ${prompt}\n` : ''}
Lütfen:
1. Fotoğraftaki soruyu eksiksiz ve doğru biçimde metne dök (transcribedQuestion).
2. Sorunun hangi derse ve konuya ait olduğunu belirt (detectedSubject).
3. Soruyu 5. sınıf öğrencisinin tek başına anlayabileceği netlikte adım adım çöz (steps dizisi, en az 3 adım).
4. Kesir, üslü sayı, kök veya formül varsa LaTeX formatında $...$ içine yaz (örneğin $\\frac{3}{4} + \\frac{1}{8} = \\frac{7}{8}$).
5. Sonucu (finalAnswer) ve bu soruda hata yapmamak için akılda kalıcı bir ipucunu (keyTip) yaz.`;

    const { response, modelUsed } = await executeGeminiWithFallback(ai, model, {
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                mimeType: normalizedMime,
                data: cleanBase64,
              },
            },
            { text: userInstruction },
          ],
        },
      ],
      config: {
        systemInstruction:
          'Sen Türkiye Yüzyılı Maarif Modeli konusunda uzman, sabırlı ve adım adım öğreten bir yapay zekâ öğretmenisin. Yüklenen soru fotoğrafını dikkatle okuyup hatasız, pedagojik JSON çözümü üretirsin.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedSubject: { type: Type.STRING },
            transcribedQuestion: { type: Type.STRING },
            steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            finalAnswer: { type: Type.STRING },
            keyTip: { type: Type.STRING },
          },
          required: ['detectedSubject', 'transcribedQuestion', 'steps', 'finalAnswer', 'keyTip'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({
      detectedSubject: parsed.detectedSubject || subject,
      transcribedQuestion: parsed.transcribedQuestion || 'Fotoğraftaki soru analiz edildi.',
      steps: Array.isArray(parsed.steps) && parsed.steps.length > 0
        ? parsed.steps
        : ['Verilenleri ve istenenleri belirle.', 'Uygun kural ve işlemi adım adım uygula.'],
      finalAnswer: parsed.finalAnswer || 'Çözüm adımlarını kontrol ediniz.',
      keyTip: parsed.keyTip || 'Birimleri ve soru kökündeki ifadeleri iki kez kontrol etmeyi unutma.',
      modelUsed,
    });
  } catch (error: any) {
    console.warn('Photo solve fallback triggered:', error?.message);
    return res.json({
      detectedSubject: subject,
      transcribedQuestion:
        prompt?.trim() || `${subject} dersi soru fotoğrafı yüklendi (çevrimdışı rehber modu).`,
      steps: [
        '1. Adım — Verilenleri Ayır: Fotoğraftaki sayıda verilen değerleri ve birimleri defterine alt alta yaz.',
        '2. Adım — Kural / Formül Seç: Sorunun hangi ünite kazanımına ait olduğunu belirleyip temel kuralı uygula.',
        '3. Adım — Sağlama Yap: Bulduğun sonucu soru metnindeki yerine koyarak doğruluğunu kontrol et.',
      ],
      finalAnswer: 'Yapay zekâ API bağlantısı kurulduğunda görseldeki sayılar otomatik okunup kesin sonuç verilecektir.',
      keyTip: 'Soruyu net, dik ve iyi aydınlatılmış bir açıyla çektiğinde okuma doğruluğu en yüksek seviyeye çıkar.',
      modelUsed: 'Maarif-5-Akıllı-Motor (Dahili)',
    });
  }
});

// 10. Speech & Pronunciation Evaluator (Turkish Speaking & English Pronunciation)
app.post('/api/gemini/evaluate-speech', async (req, res) => {
  const {
    mode = 'turkish_speaking',
    promptTopic = '',
    expectedText = '',
    userTranscript = '',
    gradeLevel = 'ortaokul',
    model = 'gemini-4-hydrogen',
  } = req.body || {};

  if (typeof userTranscript !== 'string' || !userTranscript.trim()) {
    return res.status(400).json({ error: 'Değerlendirilecek konuşma metni boş olamaz.' });
  }

  const normalizedTranscript = userTranscript.trim().slice(0, 4000);
  const wordsCount = normalizedTranscript.split(/\s+/).filter(Boolean).length;

  try {
    const ai = getAIClient(extractApiKey(req));
    const prompt =
      mode === 'english_pronunciation'
        ? `Bir 5. sınıf Türk öğrenci şu İngilizce hedef cümleyi sesli okudu:
Hedef Cümle: "${expectedText}"
Öğrencinin Mikrofondan Algılanan Okunuşu: "${normalizedTranscript}"
Lütfen öğrencinin telaffuz ve kelime doğruluğunu 0-100 arası puanla, güçlü yönünü, 2-3 kısa telaffuz/vurgu ipucunu ve sıradaki pratik önerisini samimi Türkçe ile JSON formatında ver.`
        : `Bir ${gradeLevel === 'lise' ? 'Lise' : gradeLevel === 'ilkokul' ? 'İlkokul' : '5. Sınıf (Maarif Modeli)'} öğrenci "${promptTopic}" konusunda Türkçe konuşma sınavı provası yaptı.
Öğrencinin Konuşma Dökümü (${wordsCount} kelime): "${normalizedTranscript}"
Lütfen MEB Türkçe Konuşma Sınavı ölçütlerine (konuya uygunluk, akıcılık, söz varlığı, giriş-gelişme-sonuç) göre 0-100 arası puanla; güçlü yönünü, geliştirme önerilerini (2-3 madde), akıcılık yorumunu ve bir sonraki sınav cümlesi önerisini JSON olarak ver.`;

    const { response, modelUsed } = await executeGeminiWithFallback(ai, model, {
      contents: prompt,
      config: {
        systemInstruction:
          'Sen Türkçe Konuşma Sınavları ve İngilizce Telaffuz konusunda uzman, teşvik edici bir öğretmensin. Yanıtı yalnızca istenen JSON şemasında ver.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.INTEGER },
            fluencyNote: { type: Type.STRING },
            strength: { type: Type.STRING },
            tips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            nextChallenge: { type: Type.STRING },
          },
          required: ['score', 'fluencyNote', 'strength', 'tips', 'nextChallenge'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({
      score: Math.min(100, Math.max(40, Number(parsed.score) || 82)),
      fluencyNote: parsed.fluencyNote || 'Konuşma akıcılığın ve konu bütünlüğün gayet iyi.',
      strength: parsed.strength || 'Düşüncelerini anlaşılır bir sırayla ifade ettin.',
      tips: Array.isArray(parsed.tips) && parsed.tips.length > 0 ? parsed.tips : ['Vurgu ve tonlamaya dikkat et.', 'Cümle sonlarında kısa nefes arası ver.'],
      nextChallenge: parsed.nextChallenge || 'Bir sonraki denemede günlük hayattan somut bir örnek ekleyebilirsin.',
      modelUsed,
    });
  } catch (error: any) {
    console.warn('Speech evaluate fallback:', error?.message);
    let score = Math.min(96, Math.max(65, 62 + Math.min(34, wordsCount * 2)));
    if (mode === 'english_pronunciation' && expectedText) {
      const targetWords: string[] = String(expectedText).toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
      const spokenWords = new Set(normalizedTranscript.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean));
      const matched = targetWords.filter((w: string) => spokenWords.has(w)).length;
      score = targetWords.length > 0 ? Math.max(45, Math.round((matched / targetWords.length) * 100)) : 75;
    }
    return res.json({
      score,
      fluencyNote:
        mode === 'english_pronunciation'
          ? `Hedef cümleyle kelime eşleşme puanın %${score}.`
          : `Toplam ${wordsCount} kelimelik konuşma metnin değerlendirildi.`,
      strength: 'Kendini ifade etme cesaretin ve cümle kurma akışın çok güzel.',
      tips:
        mode === 'english_pronunciation'
          ? ['th, w ve r seslerini çıkarırken dudak/dil pozisyonuna dikkat et.', 'Cümleyi önce yavaş (0.75x) dinleyip sonra tekrarla.']
          : ['Giriş cümlesinde konuyu net tanıt, gelişmede en az 1 örnek ver.', 'Konuşma sonunda özetleyici bir kapanış cümlesi kullan.'],
      nextChallenge:
        mode === 'english_pronunciation'
          ? 'Aynı cümleyi bu kez duraksamadan tek nefeste okumayı dene.'
          : 'Konuşmana bir atasözü veya özdeyiş ekleyerek puanını yükseltebilirsin.',
      modelUsed: 'Maarif-5-Akıllı-Motor (Dahili)',
    });
  }
});

// 11. Interactive Mind Map Generator
app.post('/api/gemini/generate-mindmap', async (req, res) => {
  const {
    topic = 'Kesirler ve Ondalık Gösterim',
    subject = 'Matematik',
    sourceText = '',
    gradeLevel = 'ortaokul',
    model = 'gemini-4-hydrogen',
  } = req.body || {};

  const cleanTopic = String(topic || '5. Sınıf Konu Haritası').trim().slice(0, 140);
  const palette = ['#4f46e5', '#e11d48', '#059669', '#d97706', '#0284c7'];

  try {
    const ai = getAIClient(extractApiKey(req));
    const prompt = `5. Sınıf Türkiye Yüzyılı Maarif Modeli (${gradeLevel}) düzeyinde "${subject}" dersi "${cleanTopic}" konusu için hiyerarşik bir zihin haritası (Mind Map) oluştur.
${sourceText ? `Referans Not: ${String(sourceText).slice(0, 2000)}\n` : ''}
4 veya 5 ana dal (branches) olsun; her ana dalın altında 2-3 alt kavram (children) ve her alt kavramın kısa 1 cümlelik açıklaması (detail) bulunsun.`;

    const { response, modelUsed } = await executeGeminiWithFallback(ai, model, {
      contents: prompt,
      config: {
        systemInstruction:
          'Sen görsel öğrenme ve zihin haritalama uzmanı bir eğitim tasarımcısısın. Yalnızca JSON şemasına uygun kısa, net ve öğretici kavram dalları üret.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rootTitle: { type: Type.STRING },
            branches: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  children: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        label: { type: Type.STRING },
                        detail: { type: Type.STRING },
                      },
                      required: ['label', 'detail'],
                    },
                  },
                },
                required: ['label', 'children'],
              },
            },
          },
          required: ['rootTitle', 'branches'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    const branches = Array.isArray(parsed.branches) && parsed.branches.length > 0
      ? parsed.branches.slice(0, 6).map((b: any, idx: number) => ({
          id: `b_${idx + 1}`,
          label: String(b.label || `Dal ${idx + 1}`),
          color: palette[idx % palette.length],
          children: Array.isArray(b.children)
            ? b.children.slice(0, 4).map((c: any, cIdx: number) => ({
                id: `c_${idx + 1}_${cIdx + 1}`,
                label: String(c.label || 'Alt Kavram'),
                detail: String(c.detail || ''),
              }))
            : [],
        }))
      : [];

    if (branches.length === 0) throw new Error('Empty mind map');
    return res.json({
      rootTitle: parsed.rootTitle || cleanTopic,
      branches,
      modelUsed,
    });
  } catch (error: any) {
    console.warn('Mind map fallback:', error?.message);
    return res.json({
      rootTitle: cleanTopic,
      branches: [
        {
          id: 'b_1',
          label: 'Temel Kavramlar',
          color: palette[0],
          children: [
            { id: 'c_1_1', label: 'Tanım & Özellik', detail: `${cleanTopic} konusunun ana tanımı ve kuralları.` },
            { id: 'c_1_2', label: 'Anahtar Terimler', detail: 'Ünitede sık geçen kavramlar ve semboller.' },
          ],
        },
        {
          id: 'b_2',
          label: 'Günlük Hayat',
          color: palette[1],
          children: [
            { id: 'c_2_1', label: 'Gerçek Örnekler', detail: 'Çevremizde bu konunun gözlemlendiği durumlar.' },
            { id: 'c_2_2', label: 'Uygulama Alanı', detail: 'Problem çözümlerinde pratik kullanım.' },
          ],
        },
        {
          id: 'b_3',
          label: 'Formül & Kurallar',
          color: palette[2],
          children: [
            { id: 'c_3_1', label: 'Adım Adım Yol', detail: 'Sorularda önce verilenleri, sonra isteneni belirle.' },
            { id: 'c_3_2', label: 'Dikkat Noktası', detail: 'Birim dönüşümü ve işaret kontrolü yap.' },
          ],
        },
        {
          id: 'b_4',
          label: 'Sınav Taktikleri',
          color: palette[3],
          children: [
            { id: 'c_4_1', label: 'Açık Uçlu İpucu', detail: 'Çözüm basamaklarını mutlaka yazarak puan topla.' },
            { id: 'c_4_2', label: 'Hızlı Tekrar', detail: 'Yanlış sorularını Hata Defterine kaydet.' },
          ],
        },
      ],
      modelUsed: 'Maarif-5-Akıllı-Motor (Dahili)',
    });
  }
});

// 12. Teacher A/B Group Exam Generator
app.post('/api/gemini/generate-ab-exam', async (req, res) => {
  const {
    subject = 'Matematik',
    term = '1. Dönem 1. Yazılı',
    questionCount = 6,
    gradeLevel = 'ortaokul',
    model = 'gemini-4-hydrogen',
  } = req.body || {};

  const safeCount = Math.min(10, Math.max(4, Number(questionCount) || 6));

  try {
    const ai = getAIClient(extractApiKey(req));
    const prompt = `5. Sınıf Türkiye Yüzyılı Maarif Modeli "${subject}" dersi (${term}) için öğretmenin sınıfta yan yana oturan öğrencilere dağıtabileceği A GRUBU ve B GRUBU yazılı sınav kâğıdı üret.
- Her grupta tam ${safeCount} adet açık uçlu/kısa cevaplı soru olsun ve toplam 100 puana tamamlansın.
- A ve B grupları aynı kazanımları ölçsün ama sayıları, örnekleri veya soru sırası farklı olsun (kopyayı önleyici eşdeğer zorluk).
- Matematik formülleri varsa $...$ LaTeX formatında yaz.`;

    const { response, modelUsed } = await executeGeminiWithFallback(ai, model, {
      contents: prompt,
      config: {
        systemInstruction:
          'Sen MEB Türkiye Yüzyılı Maarif Modeli yazılı hazırlama komisyonundasın. Eşdeğer zorlukta A ve B grubu yazılı kâğıdı ve rubrikli cevap anahtarını JSON şemasında üret.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            groupA: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  number: { type: Type.INTEGER },
                  question: { type: Type.STRING },
                  points: { type: Type.INTEGER },
                  kazanim: { type: Type.STRING },
                  answer: { type: Type.STRING },
                },
                required: ['number', 'question', 'points', 'kazanim', 'answer'],
              },
            },
            groupB: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  number: { type: Type.INTEGER },
                  question: { type: Type.STRING },
                  points: { type: Type.INTEGER },
                  kazanim: { type: Type.STRING },
                  answer: { type: Type.STRING },
                },
                required: ['number', 'question', 'points', 'kazanim', 'answer'],
              },
            },
          },
          required: ['title', 'groupA', 'groupB'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    if (!Array.isArray(parsed.groupA) || !Array.isArray(parsed.groupB) || parsed.groupA.length === 0) {
      throw new Error('Empty A/B exam');
    }
    return res.json({
      title: parsed.title || `5. Sınıf ${subject} — ${term} (A/B Grubu)`,
      groupA: parsed.groupA,
      groupB: parsed.groupB,
      modelUsed,
    });
  } catch (error: any) {
    console.warn('A/B Exam fallback:', error?.message);
    const basePts = Math.floor(100 / safeCount);
    const remainder = 100 - basePts * safeCount;
    const makeQuestions = (variant: 'A' | 'B') =>
      Array.from({ length: safeCount }, (_, i) => {
        const n = i + 1;
        const pts = i === safeCount - 1 ? basePts + remainder : basePts;
        return {
          number: n,
          question:
            variant === 'A'
              ? `[A Grubu - Soru ${n}] 5. Sınıf ${subject} (${term}) kazanımı doğrultusunda ${n * 12} ile ${n * 4} değerlerini kullanarak problemi adım adım çözünüz ve açıklayınız.`
              : `[B Grubu - Soru ${n}] 5. Sınıf ${subject} (${term}) kazanımı doğrultusunda ${n * 15} ile ${n * 5} değerlerini kullanarak eşdeğer problemi adım adım çözünüz ve açıklayınız.`,
          points: pts,
          kazanim: `${subject.slice(0, 3).toUpperCase()}.5.${n}`,
          answer:
            variant === 'A'
              ? `Verilenler yazılır; ${n * 12} ve ${n * 4} sayılarıyla işlem adımları doğru sırayla uygulanır.`
              : `Verilenler yazılır; ${n * 15} ve ${n * 5} sayılarıyla eşdeğer işlem adımları doğru sırayla uygulanır.`,
        };
      });

    return res.json({
      title: `5. Sınıf ${subject} — ${term} (A/B Grubu)`,
      groupA: makeQuestions('A'),
      groupB: makeQuestions('B'),
      modelUsed: 'Maarif-5-Akıllı-Motor (Dahili)',
    });
  }
});

// 13. Sandboxed In-Memory SQLite 3 Query Runner for Data Lab
const SQL_RUNNER_PY = `
import json, sqlite3, sys, time

payload = json.loads(sys.stdin.read() or "{}")
sql_input = str(payload.get("sql", "")).strip()
if not sql_input:
    print(json.dumps({"error": "Çalıştırılacak SQL sorgusu boş olamaz."}))
    sys.exit(0)

lower = sql_input.lower()
for bad in ["attach ", "detach ", "load_extension", "pragma writable_schema", "vacuum into"]:
    if bad in lower:
        print(json.dumps({"error": f"Güvenlik uyarısı: '{bad.strip()}' komutu eğitim sandbox ortamında kapalıdır."}))
        sys.exit(0)

conn = sqlite3.connect(":memory:")
cur = conn.cursor()
cur.executescript("""
CREATE TABLE ogrenciler (
  id INTEGER PRIMARY KEY,
  ad_soyad TEXT NOT NULL,
  sinif TEXT NOT NULL,
  kulup TEXT NOT NULL,
  gunluk_okuma_dk INTEGER NOT NULL
);
INSERT INTO ogrenciler VALUES
  (1, 'Zeynep Kaya', '5-A', 'Robotik', 35),
  (2, 'Emir Demir', '5-A', 'Bilim', 25),
  (3, 'Elif Yılmaz', '5-B', 'Edebiyat', 45),
  (4, 'Kerem Aydın', '5-B', 'Robotik', 20),
  (5, 'Defne Arslan', '5-A', 'Matematik', 40),
  (6, 'Mert Çelik', '5-C', 'Spor', 15),
  (7, 'Asya Güneş', '5-C', 'Bilim', 50),
  (8, 'Yusuf Şahin', '5-B', 'Matematik', 30);

CREATE TABLE ders_notlari (
  id INTEGER PRIMARY KEY,
  ogrenci_id INTEGER NOT NULL,
  ders TEXT NOT NULL,
  yazili_1 INTEGER NOT NULL,
  yazili_2 INTEGER NOT NULL
);
INSERT INTO ders_notlari VALUES
  (1, 1, 'Matematik', 92, 96),
  (2, 1, 'Fen Bilimleri', 88, 94),
  (3, 2, 'Matematik', 78, 84),
  (4, 2, 'Fen Bilimleri', 95, 98),
  (5, 3, 'Türkçe', 94, 96),
  (6, 3, 'Matematik', 85, 89),
  (7, 4, 'Matematik', 70, 76),
  (8, 5, 'Matematik', 98, 100),
  (9, 6, 'Türkçe', 80, 82),
  (10, 7, 'Fen Bilimleri', 92, 95),
  (11, 8, 'Matematik', 88, 90);

CREATE TABLE kitaplar (
  id INTEGER PRIMARY KEY,
  baslik TEXT NOT NULL,
  kategori TEXT NOT NULL,
  sayfa_sayisi INTEGER NOT NULL
);
INSERT INTO kitaplar VALUES
  (1, 'Küçük Prens', 'Roman', 112),
  (2, 'Uzay Yolculuğu', 'Bilim', 148),
  (3, 'Matematik Dedektifleri', 'Matematik', 128),
  (4, 'Anadolu Masalları', 'Edebiyat', 160),
  (5, 'Algoritma Dünyası', 'Bilişim', 96);

CREATE TABLE odunc_alma (
  id INTEGER PRIMARY KEY,
  ogrenci_id INTEGER NOT NULL,
  kitap_id INTEGER NOT NULL,
  okuma_puani INTEGER NOT NULL
);
INSERT INTO odunc_alma VALUES
  (1, 1, 3, 5),
  (2, 1, 5, 5),
  (3, 2, 2, 4),
  (4, 3, 1, 5),
  (5, 3, 4, 5),
  (6, 5, 3, 5),
  (7, 7, 2, 5),
  (8, 8, 1, 4);
""")

t0 = time.time()
try:
    statements = [s.strip() for s in sql_input.split(";") if s.strip()]
    last_cols = []
    last_rows = []
    for stmt in statements:
        cur.execute(stmt)
        if cur.description:
            last_cols = [d[0] for d in cur.description]
            last_rows = [list(r) for r in cur.fetchmany(200)]
        else:
            last_cols = ["durum", "etkilenen_satir"]
            last_rows = [["Başarılı", cur.rowcount if cur.rowcount >= 0 else 0]]
    elapsed = int((time.time() - t0) * 1000)
    print(json.dumps({
        "columns": last_cols,
        "rows": last_rows,
        "rowCount": len(last_rows),
        "durationMs": elapsed
    }, ensure_ascii=False))
except Exception as e:
    print(json.dumps({"error": str(e)}, ensure_ascii=False))
`;

app.post('/api/sql/query', (req, res) => {
  const { sql } = req.body || {};
  if (typeof sql !== 'string' || !sql.trim()) {
    return res.status(400).json({ error: 'Çalıştırılacak SQL sorgusu boş olamaz.' });
  }
  if (sql.length > 5000) {
    return res.status(400).json({ error: 'SQL sorgusu en fazla 5.000 karakter olabilir.' });
  }

  const child = spawn('python3', ['-I', '-c', SQL_RUNNER_PY], {
    env: {
      PATH: process.env.PATH || '/usr/local/bin:/usr/bin:/bin',
      PYTHONIOENCODING: 'utf-8',
      PYTHONDONTWRITEBYTECODE: '1',
    },
  });

  let stdout = '';
  let stderr = '';
  let finished = false;
  const timer = setTimeout(() => {
    if (!finished) {
      finished = true;
      child.kill('SIGTERM');
      return res.json({ error: 'SQL sorgusu zaman aşımına uğradı (2.5s).' });
    }
  }, 2500);

  child.stdout.on('data', (chunk) => {
    stdout += chunk.toString();
  });
  child.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });
  child.on('close', () => {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    try {
      const parsed = JSON.parse(stdout.trim() || '{}');
      return res.json(parsed);
    } catch {
      return res.json({ error: stderr.trim() || 'SQL sorgusu yürütülemedi.' });
    }
  });

  child.stdin.write(JSON.stringify({ sql }));
  child.stdin.end();
});

// Ensure unknown /api/* routes ALWAYS return JSON and never fall through to Vite/SPA HTML
app.use('/api', (_req, res) => {
  return res.status(404).json({ error: 'API uç noktası bulunamadı.' });
});

// Global JSON error handler for /api/* routes
app.use('/api', (err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.warn('API middleware notice:', err?.message || err);
  return res.status(err?.status || 500).json({ error: err?.message || 'Sunucu API hatası.' });
});

// Hakkımızda / Hakkimizde Custom Route
app.get(['/hakkimizda', '/hakkimizde'], (req, res, next) => {
  // If request accepts HTML, pass along to next() so Vite or index.html serves SPA with activeTab = 'about-us'
  if (req.accepts('html')) {
    return next();
  }
  res.json({
    title: 'EduWiki Akademi - Hakkımızda',
    url: 'https://eduwiki-akademi.ai.studio/hakkimizda',
    description: 'Türkiye Yüzyılı Maarif Modeli ve Google Gemini AI destekli sanal derslik platformu.',
    status: 'ok'
  });
});

// ingilizce.* Subdomain & /ingilizce Portal Route (5. Sınıf Çoklu Yabancı Dil Portalı)
app.get('/ingilizce', (req, res, next) => {
  if (req.accepts('html')) {
    return next();
  }
  res.json({
    portal: 'ingilizce',
    program: 'Türkiye Yüzyılı Maarif Modeli — 5. Sınıf Çoklu Yabancı Dil (ÇYD)',
    themesCount: 8,
    status: 'active',
    homeUrl: '/',
  });
});

app.use((req, res, next) => {
  const hostHeader = String(req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase();
  if (hostHeader.startsWith('ingilizce.') && req.method === 'GET' && !req.path.startsWith('/api/') && !req.accepts('html')) {
    return res.json({
      portal: 'ingilizce',
      host: hostHeader,
      program: 'Türkiye Yüzyılı Maarif Modeli — 5. Sınıf Çoklu Yabancı Dil (ÇYD)',
      themesCount: 8,
      status: 'active',
      homeUrl: '/',
    });
  }
  return next();
});

// Serve Google Search Console verification HTML files directly before Vite/SPA fallback
app.get(/^\/(google[a-z0-9]+\.html)$/i, (req, res, next) => {
  const fileName = path.basename(req.path);
  const publicFile = path.resolve(__dirname, 'public', fileName);
  const distFile = path.resolve(__dirname, 'dist', fileName);
  if (fs.existsSync(publicFile)) {
    return res.type('text/html').sendFile(publicFile);
  }
  if (fs.existsSync(distFile)) {
    return res.type('text/html').sendFile(distFile);
  }
  return next();
});

function resolveRequestOrigin(req: express.Request): string {
  const envUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (envUrl && /^https?:\/\//i.test(envUrl) && !envUrl.includes('MY_APP_URL')) {
    return envUrl;
  }
  const protoHeader = String(req.headers['x-forwarded-proto'] || req.protocol || 'https')
    .split(',')[0]
    .trim();
  const hostHeader = String(req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000')
    .split(',')[0]
    .trim();
  return `${protoHeader}://${hostHeader}`;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderHtmlWithSeo(rawHtml: string, req: express.Request): string {
  const hostHeader = String(req.headers['x-forwarded-host'] || req.headers.host || '');
  const reqPath = req.path || '/';
  let meta = getRouteByLocation(reqPath, hostHeader, req.originalUrl.split('?')[1] || '');
  const origin = resolveRequestOrigin(req);
  let canonicalPath = reqPath === '/' && meta.tab === 'dashboard' ? '/' : meta.path;

  // Dynamic SEO for custom uploaded file URLs (/dosyalar/<subject-slug>/<file-slug>/)
  const fileSlugs = parseFileSlugPath(reqPath);
  if (fileSlugs) {
    const fileRecord = getFileRawMetaBySlugs(fileSlugs.subjectSlug, fileSlugs.fileSlug);
    if (fileRecord && fileRecord.visibility === 'public') {
      const cleanDesc =
        fileRecord.description?.trim() ||
        `${fileRecord.subject}${fileRecord.unitTitle ? ` · ${fileRecord.unitTitle}` : ''} dersi için paylaşılan ${fileRecord.fileName} dokümanı.`;
      meta = {
        ...meta,
        title: `${fileRecord.fileName} — ${fileRecord.subject} | EduWiki Akademi`,
        description: cleanDesc,
        indexable: true,
      };
      canonicalPath = fileRecord.publicUrl || `/dosyalar/${fileSlugs.subjectSlug}/${fileSlugs.fileSlug}/`;
    } else {
      meta = {
        ...meta,
        title: 'Paylaşılan Dosya | EduWiki Akademi',
        description: 'EduWiki Akademi ders dokümanı ve öğrenci arşivi.',
        indexable: false,
      };
      canonicalPath = `/dosyalar/${fileSlugs.subjectSlug}/${fileSlugs.fileSlug}/`;
    }
  }

  // Dynamic SEO for direct dictionary lookup (/sozluk/<kelime>)
  const dictTerm = parseDictionaryPath(reqPath);
  if (dictTerm) {
    const cleanTerm = dictTerm.replace(/[-_]+/g, ' ').trim();
    if (cleanTerm) {
      meta = {
        ...meta,
        title: `"${cleanTerm}" Nedir? TDK Sözlük, Atasözleri ve Deyimler | EduWiki Akademi`,
        description: `${cleanTerm} kelimesinin, atasözünün veya deyiminin TDK Güncel Türkçe Sözlük anlamı, kökeni ve örnek cümleleri.`,
      };
      canonicalPath = `/sozluk/${encodeURIComponent(dictTerm)}`;
    }
  }

  // Dynamic SEO for EduWiki Blog articles (/blog/<slug>)
  const blogSlug = parseBlogSlugPath(reqPath);
  if (blogSlug) {
    const post = findBlogMetaBySlug(blogSlug);
    if (post) {
      meta = {
        ...meta,
        title: `${post.title} | EduWiki Blog`,
        description: post.summary,
        siteName: 'EduWiki Blog',
        indexable: true,
      };
      canonicalPath = `/blog/${post.slug}`;
    }
  }

  const canonicalUrl = `${origin}${canonicalPath}`;
  const ogImageUrl = `${origin}/logo.jpg`;

  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeSiteName = escapeHtmlAttr(meta.siteName);
  const safeCanonical = escapeHtmlAttr(canonicalUrl);
  const safeRobots = meta.indexable ? 'index, follow' : 'noindex, nofollow';

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'EducationalApplication',
    name: meta.siteName,
    headline: meta.title,
    url: canonicalUrl,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'All',
    inLanguage: meta.tab === 'english-portal' ? ['tr', 'en', 'de'] : 'tr',
    description: meta.description,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'TRY',
    },
  });

  let html = rawHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${safeRobots}" />`
  );
  html = html.replace(
    /<meta\s+property="og:site_name"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:site_name" content="${safeSiteName}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${safeCanonical}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${safeDesc}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${safeCanonical}" />`
  );
  html = html.replace(
    /<script\s+id="eduwiki-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script id="eduwiki-jsonld" type="application/ld+json">${jsonLd}</script>`
  );

  return html;
}

// Dynamic robots.txt & sitemap.xml for Google Search Console indexing
app.get('/robots.txt', (req, res) => {
  const origin = resolveRequestOrigin(req);
  const body = `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /ws/\n\nSitemap: ${origin}/sitemap.xml\n`;
  return sendCompressedText(req, res, 'text/plain; charset=utf-8', body, 'public, max-age=3600');
});

app.get('/sitemap.xml', (req, res) => {
  const origin = resolveRequestOrigin(req);
  const today = new Date().toISOString().split('T')[0];
  const publicFiles = listPublicFiles(200);
  const publicFilePaths = publicFiles
    .map((f) => f.publicUrl)
    .filter((u): u is string => Boolean(u));
  const blogPaths = BLOG_POSTS_METADATA.map((b) => `/blog/${b.slug}`);

  const indexablePaths = Array.from(
    new Set([
      '/',
      ...APP_ROUTES.filter((r) => r.indexable).map((r) => r.path),
      ...blogPaths,
      ...publicFilePaths,
    ])
  );

  const urlNodes = indexablePaths
    .map((routePath) => {
      const priority =
        routePath === '/' ||
        routePath === '/anasayfa' ||
        routePath === '/ingilizce' ||
        routePath === '/dersler' ||
        routePath === '/sozluk' ||
        routePath === '/blog'
          ? '1.0'
          : '0.8';
      return `  <url>\n    <loc>${origin}${routePath}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlNodes}\n</urlset>\n`;
  return sendCompressedText(req, res, 'application/xml; charset=utf-8', xml, 'public, max-age=3600');
});

// ============================================================================
// CANLI BİLGİ YARIŞMASI ARENASI (WebSocket Server - /ws/arena)
// ============================================================================
interface ArenaQuestion {
  id: number;
  subject: string;
  question: string;
  options: [string, string, string, string];
  correctAnswer: number;
  explanation: string;
}

const ARENA_QUESTION_BANKS: Record<string, ArenaQuestion[]> = {
  karma: [
    {
      id: 1,
      subject: 'Matematik',
      question: '140 sayısının %25’i kaçtır?',
      options: ['25', '35', '40', '45'],
      correctAnswer: 1,
      explanation: '%25 çeyrek demektir; 140 ÷ 4 = 35.',
    },
    {
      id: 2,
      subject: 'Fen Bilimleri',
      question: 'Dünya’nın kendi etrafında dönmesi sonucu aşağıdakilerden hangisi oluşur?',
      options: ['Mevsimler', 'Gece ve gündüz', 'Ay tutulması', 'Güneş yılı'],
      correctAnswer: 1,
      explanation: 'Dünya’nın kendi ekseni etrafındaki 24 saatlik dönüşü gece ve gündüzü oluşturur.',
    },
    {
      id: 3,
      subject: 'İngilizce',
      question: '"The bakery is ______ the pharmacy and the school." boşluğuna ne gelmelidir?',
      options: ['opposite', 'between', 'behind', 'under'],
      correctAnswer: 1,
      explanation: 'İki yerin arasında demek için "between ... and ..." kullanılır.',
    },
    {
      id: 4,
      subject: 'Türkçe',
      question: '"Yalnız" kelimesi hangi cümlede doğru yazılmıştır?',
      options: [
        'Yanlız kalınca kitap okurum.',
        'Bu soruyu yanlız çözdüm.',
        'Parkta yalnız yürümeyi sever.',
        'Herkez yalnız geldi.',
      ],
      correctAnswer: 2,
      explanation: '"Yalnız" (yalın kökünden) doğru yazılmıştır.',
    },
    {
      id: 5,
      subject: 'Sosyal Bilgiler',
      question: 'Anadolu’nun bilinen en eski yerleşimlerinden Çatalhöyük hangi ilimizdedir?',
      options: ['Konya', 'Şanlıurfa', 'İzmir', 'Nevşehir'],
      correctAnswer: 0,
      explanation: 'Çatalhöyük Neolitik Kenti Konya sınırları içindedir.',
    },
  ],
  matematik: [
    {
      id: 11,
      subject: 'Matematik',
      question: '3/4 kesrinin ondalık gösterimi aşağıdakilerden hangisidir?',
      options: ['0,25', '0,50', '0,75', '0,80'],
      correctAnswer: 2,
      explanation: '3/4 = 75/100 = 0,75.',
    },
    {
      id: 12,
      subject: 'Matematik',
      question: 'Bir dik açının ölçüsü kaç derecedir?',
      options: ['45°', '90°', '120°', '180°'],
      correctAnswer: 1,
      explanation: 'Dik açı tam 90° ölçüsündedir.',
    },
    {
      id: 13,
      subject: 'Matematik',
      question: 'Kenar uzunluğu 9 cm olan bir karenin alanı kaç cm²dir?',
      options: ['18 cm²', '36 cm²', '72 cm²', '81 cm²'],
      correctAnswer: 3,
      explanation: 'Karenin alanı = 9 × 9 = 81 cm².',
    },
    {
      id: 14,
      subject: 'Matematik',
      question: '12, 18 ve 24 sayılarının aritmetik ortalaması kaçtır?',
      options: ['16', '18', '20', '22'],
      correctAnswer: 1,
      explanation: '(12 + 18 + 24) ÷ 3 = 54 ÷ 3 = 18.',
    },
    {
      id: 15,
      subject: 'Matematik',
      question: '600 040 005 sayısının okunuşu hangisidir?',
      options: [
        'Altı yüz milyon kırk bin beş',
        'Altmış milyon dört yüz beş',
        'Altı yüz milyon dört bin beş',
        'Altı milyon kırk bin beş',
      ],
      correctAnswer: 0,
      explanation: 'Milyonlar: 600, Binler: 040 (kırk), Birler: 005 (beş).',
    },
  ],
  fen: [
    {
      id: 21,
      subject: 'Fen Bilimleri',
      question: 'Kuvvetin büyüklüğü hangi ölçme aracı ile ölçülür?',
      options: ['Termometre', 'Dinamometre', 'Barometre', 'Eşit kollu terazi'],
      correctAnswer: 1,
      explanation: 'Kuvvet (ve ağırlık) dinamometre ile ölçülür, birimi Newton (N)dur.',
    },
    {
      id: 22,
      subject: 'Fen Bilimleri',
      question: 'Sıvı hâldeki maddenin ısı alarak gaz hâline geçmesine ne denir?',
      options: ['Erime', 'Donma', 'Buharlaşma', 'Yoğuşma'],
      correctAnswer: 2,
      explanation: 'Sıvıdan gaza geçiş buharlaşmadır.',
    },
    {
      id: 23,
      subject: 'Fen Bilimleri',
      question: 'Basit bir elektrik devresinde pil sayısı artırılırsa ampul parlaklığı nasıl değişir?',
      options: ['Azalır', 'Artar', 'Değişmez', 'Söner'],
      correctAnswer: 1,
      explanation: 'Pil sayısı artınca devreye verilen enerji artar ve ampul daha parlak yanar.',
    },
    {
      id: 24,
      subject: 'Fen Bilimleri',
      question: 'Aşağıdaki yüzeylerin hangisinde sürtünme kuvveti en fazladır?',
      options: ['Buz pisti', 'Cam masa', 'Cilalı parke', 'Kalın zımpara kâğıdı'],
      correctAnswer: 3,
      explanation: 'En pürüzlü yüzey olan zımparada sürtünme kuvveti en büyüktür.',
    },
    {
      id: 25,
      subject: 'Fen Bilimleri',
      question: 'Ay’ın Dünya’ya bakan yüzünün tamamen aydınlık göründüğü evre hangisidir?',
      options: ['Yeni Ay', 'İlk Dördün', 'Dolunay', 'Hilal'],
      correctAnswer: 2,
      explanation: 'Dolunay evresinde Ay’ın Dünya’ya bakan yüzü tamamen aydınlanır.',
    },
  ],
  ingilizce: [
    {
      id: 31,
      subject: 'İngilizce',
      question: 'What time is "08:30" in English?',
      options: ['Eight o’clock', 'Half past eight', 'Quarter past eight', 'Quarter to eight'],
      correctAnswer: 1,
      explanation: '08:30 = Half past eight.',
    },
    {
      id: 32,
      subject: 'İngilizce',
      question: 'Which animal lives in the desert and can survive without water for days?',
      options: ['Penguin', 'Dolphin', 'Camel', 'Eagle'],
      correctAnswer: 2,
      explanation: 'Camel (deve) çölde yaşar.',
    },
    {
      id: 33,
      subject: 'İngilizce',
      question: '"We ______ throw plastic bottles into the ocean."',
      options: ['must', 'mustn’t', 'can', 'are'],
      correctAnswer: 1,
      explanation: 'Okyanuslara plastik atmamalıyız ("mustn’t").',
    },
    {
      id: 34,
      subject: 'İngilizce',
      question: 'Which menu item is a dessert?',
      options: ['Tomato soup', 'Grilled chicken', 'Baklava', 'Mineral water'],
      correctAnswer: 2,
      explanation: 'Baklava bir tatlıdır (dessert).',
    },
    {
      id: 35,
      subject: 'İngilizce',
      question: '"Next summer, we ______ visit Cappadocia."',
      options: ['is going to', 'are going to', 'am going to', 'going to'],
      correctAnswer: 1,
      explanation: '"we" öznesi ile "are going to" kullanılır.',
    },
  ],
};

interface ArenaPlayer {
  id: string;
  name: string;
  avatar: string;
  score: number;
  streak: number;
  lastPoints: number;
  ws: WebSocket;
}

interface ArenaRoom {
  code: string;
  pack: string;
  hostId: string;
  status: 'lobby' | 'question' | 'reveal' | 'finished';
  questionIndex: number;
  questionStartedAt: number;
  durationMs: number;
  questions: ArenaQuestion[];
  players: Map<string, ArenaPlayer>;
  answers: Map<string, { choiceIndex: number; answeredAt: number }>;
  timer?: NodeJS.Timeout;
}

const arenaRooms = new Map<string, ArenaRoom>();

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return arenaRooms.has(code) ? generateRoomCode() : code;
}

function serializePlayers(room: ArenaRoom) {
  return Array.from(room.players.values())
    .map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      score: p.score,
      streak: p.streak,
      lastPoints: p.lastPoints,
      answered: room.answers.has(p.id),
    }))
    .sort((a, b) => b.score - a.score);
}

function broadcastRoom(room: ArenaRoom, payload: unknown) {
  const msg = JSON.stringify(payload);
  room.players.forEach((p) => {
    if (p.ws.readyState === WebSocket.OPEN) {
      p.ws.send(msg);
    }
  });
}

function sendRoomState(room: ArenaRoom) {
  broadcastRoom(room, {
    type: 'room:state',
    code: room.code,
    pack: room.pack,
    hostId: room.hostId,
    status: room.status,
    questionIndex: room.questionIndex,
    totalQuestions: room.questions.length,
    players: serializePlayers(room),
  });
}

function revealCurrentQuestion(room: ArenaRoom) {
  if (room.status !== 'question') return;
  if (room.timer) {
    clearTimeout(room.timer);
    room.timer = undefined;
  }
  const q = room.questions[room.questionIndex];
  room.status = 'reveal';

  // Award points based on speed + streak
  room.players.forEach((player) => {
    const ans = room.answers.get(player.id);
    if (ans && ans.choiceIndex === q.correctAnswer) {
      const elapsed = Math.max(0, ans.answeredAt - room.questionStartedAt);
      const remainingRatio = Math.max(0, 1 - elapsed / room.durationMs);
      const nextStreak = player.streak + 1;
      const points = 500 + Math.round(remainingRatio * 500) + (nextStreak - 1) * 50;
      player.score += points;
      player.streak = nextStreak;
      player.lastPoints = points;
    } else {
      player.streak = 0;
      player.lastPoints = 0;
    }
  });

  broadcastRoom(room, {
    type: 'question:reveal',
    questionIndex: room.questionIndex,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation,
    players: serializePlayers(room),
  });
}

function startNextQuestion(room: ArenaRoom) {
  if (room.timer) {
    clearTimeout(room.timer);
    room.timer = undefined;
  }
  const nextIndex = room.questionIndex + 1;
  if (nextIndex >= room.questions.length) {
    room.status = 'finished';
    broadcastRoom(room, {
      type: 'game:finished',
      players: serializePlayers(room),
    });
    return;
  }

  room.questionIndex = nextIndex;
  room.status = 'question';
  room.answers.clear();
  room.questionStartedAt = Date.now();
  room.durationMs = 15000;

  const q = room.questions[room.questionIndex];
  broadcastRoom(room, {
    type: 'question:show',
    questionIndex: room.questionIndex,
    totalQuestions: room.questions.length,
    durationMs: room.durationMs,
    question: {
      id: q.id,
      subject: q.subject,
      question: q.question,
      options: q.options,
    },
    players: serializePlayers(room),
  });

  room.timer = setTimeout(() => {
    revealCurrentQuestion(room);
  }, room.durationMs);
}

// Setup Vite or Static File Serving + HTTP/WebSocket Server
async function startServer() {
  try {
    const { seededCount } = seedCuratedPublicFiles();
    console.log(`EduWiki curated public files synchronized (${seededCount} documents ready).`);
  } catch (seedErr) {
    console.error('Curated file seeding error:', seedErr);
  }

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });

    // Inject route-specific SEO tags for HTML document requests before Vite fallback
    app.use(async (req, res, next) => {
      const reqPath = req.path || '/';
      const isPageRequest =
        req.method === 'GET' &&
        !path.extname(reqPath) &&
        !reqPath.startsWith('/api/') &&
        !reqPath.startsWith('/ws/') &&
        !reqPath.startsWith('/src/') &&
        !reqPath.startsWith('/@') &&
        !reqPath.startsWith('/node_modules/') &&
        Boolean(req.accepts('html'));

      if (!isPageRequest) {
        return next();
      }

      try {
        const rawTemplate = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const seoHtml = renderHtmlWithSeo(transformed, req);
        return res.status(200).set('Content-Type', 'text/html; charset=utf-8').send(seoHtml);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        return next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const distIndexPath = path.resolve(distDir, 'index.html');
    const cachedDistIndexHtml = fs.existsSync(distIndexPath)
      ? fs.readFileSync(distIndexPath, 'utf-8')
      : '';

    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '7d',
        setHeaders(res, filePath) {
          if (filePath.endsWith('.html') || filePath.endsWith('sw.js') || filePath.endsWith('manifest.webmanifest')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (
            filePath.includes(`${path.sep}assets${path.sep}`) &&
            !filePath.includes(`${path.sep}aistudio${path.sep}`)
          ) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );

    app.get('*', (req, res) => {
      if (cachedDistIndexHtml) {
        const seoHtml = renderHtmlWithSeo(cachedDistIndexHtml, req);
        return sendCompressedText(req, res, 'text/html; charset=utf-8', seoHtml, 'no-cache');
      }
      return res.sendFile(distIndexPath);
    });
  }

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws/arena' });

  wss.on('connection', (ws) => {
    const clientId = crypto.randomBytes(6).toString('hex');
    let joinedRoomCode: string | null = null;

    ws.send(JSON.stringify({ type: 'welcome', clientId }));

    ws.on('message', (raw) => {
      let data: any;
      try {
        data = JSON.parse(String(raw));
      } catch {
        return;
      }

      if (data.type === 'room:create') {
        const packKey = ARENA_QUESTION_BANKS[data.pack] ? data.pack : 'karma';
        const code = generateRoomCode();
        const playerName = String(data.name || 'Öğrenci').slice(0, 24);
        const playerAvatar = String(data.avatar || '🎓').slice(0, 4);

        const room: ArenaRoom = {
          code,
          pack: packKey,
          hostId: clientId,
          status: 'lobby',
          questionIndex: -1,
          questionStartedAt: 0,
          durationMs: 15000,
          questions: ARENA_QUESTION_BANKS[packKey],
          players: new Map(),
          answers: new Map(),
        };
        room.players.set(clientId, {
          id: clientId,
          name: playerName,
          avatar: playerAvatar,
          score: 0,
          streak: 0,
          lastPoints: 0,
          ws,
        });
        arenaRooms.set(code, room);
        joinedRoomCode = code;
        sendRoomState(room);
        return;
      }

      if (data.type === 'room:join') {
        const code = String(data.code || '').trim().toUpperCase();
        const room = arenaRooms.get(code);
        if (!room) {
          ws.send(JSON.stringify({ type: 'error', message: `"${code}" kodlu yarışma odası bulunamadı.` }));
          return;
        }
        const playerName = String(data.name || 'Misafir').slice(0, 24);
        const playerAvatar = String(data.avatar || '🦊').slice(0, 4);
        room.players.set(clientId, {
          id: clientId,
          name: playerName,
          avatar: playerAvatar,
          score: 0,
          streak: 0,
          lastPoints: 0,
          ws,
        });
        joinedRoomCode = code;
        sendRoomState(room);
        return;
      }

      if (!joinedRoomCode) return;
      const room = arenaRooms.get(joinedRoomCode);
      if (!room) return;

      if (data.type === 'game:start' && room.hostId === clientId) {
        room.players.forEach((p) => {
          p.score = 0;
          p.streak = 0;
          p.lastPoints = 0;
        });
        room.questionIndex = -1;
        startNextQuestion(room);
        return;
      }

      if (data.type === 'answer:submit' && room.status === 'question') {
        if (room.answers.has(clientId)) return;
        const choiceIndex = Number(data.choiceIndex);
        if (Number.isNaN(choiceIndex) || choiceIndex < 0 || choiceIndex > 3) return;
        room.answers.set(clientId, { choiceIndex, answeredAt: Date.now() });
        ws.send(JSON.stringify({ type: 'answer:ack', choiceIndex }));
        broadcastRoom(room, {
          type: 'players:update',
          players: serializePlayers(room),
        });
        if (room.answers.size >= room.players.size) {
          revealCurrentQuestion(room);
        }
        return;
      }

      if (data.type === 'game:next' && room.hostId === clientId && room.status === 'reveal') {
        startNextQuestion(room);
        return;
      }
    });

    ws.on('close', () => {
      if (!joinedRoomCode) return;
      const room = arenaRooms.get(joinedRoomCode);
      if (!room) return;
      room.players.delete(clientId);
      if (room.players.size === 0) {
        if (room.timer) clearTimeout(room.timer);
        arenaRooms.delete(joinedRoomCode);
      } else {
        if (room.hostId === clientId) {
          const nextHost = room.players.keys().next().value;
          if (nextHost) room.hostId = nextHost;
        }
        sendRoomState(room);
      }
    });
  });

  httpServer.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`EduWiki Akademi HTTP + WebSocket server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
});

