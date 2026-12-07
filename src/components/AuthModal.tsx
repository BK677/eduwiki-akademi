import React, { useState, lazy, Suspense } from 'react';
import { useApp } from '../context/AppContext';
import { GradeLevel } from '../types';
import {
  X,
  GraduationCap,
  Sparkles,
  ArrowRight,
  School,
  KeyRound,
  CheckCircle2,
  Lock,
  Mail,
  User as UserIcon,
  ChevronDown,
  Building2,
  ShieldCheck,
  BookOpen,
  Loader2
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import type { LegalDocTab } from './legal/LegalDocsView';

const LegalDocsModal = lazy(() =>
  import('./legal/LegalDocsView').then((m) => ({ default: m.LegalDocsModal }))
);

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, authModalMode, setAuthModalMode, hydrateAuthSession, showToast } = useApp();

  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Selected role for registration
  const [selectedRole, setSelectedRole] = useState<'ogrenci' | 'ogretmen'>('ogrenci');

  // Form Fields (5. Sınıf Maarif Modeli Primary Focus)
  const [schoolLevel, setSchoolLevel] = useState<'ilkokul' | 'ortaokul' | 'lise'>('ortaokul');
  const [classGrade, setClassGrade] = useState('5. Sınıf (Maarif Modeli)');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Institution / Class Code Modal State
  const [showCodePanel, setShowCodePanel] = useState(false);
  const [codeType, setCodeType] = useState<'institution' | 'class'>('institution');
  const [inputCode, setInputCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);

  // Forgot Password Flow State
  const [forgotStep, setForgotStep] = useState<'request' | 'verify'>('request');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [previewResetCode, setPreviewResetCode] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState<string | null>(null);

  // Validation / Error
  const [formError, setFormError] = useState<string | null>(null);
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState<LegalDocTab>('terms');

  if (!authModalOpen) return null;

  // Grade options mapped by schoolLevel (5. Sınıf Maarif Modeli first)
  const gradeOptions: Record<'ilkokul' | 'ortaokul' | 'lise', string[]> = {
    ilkokul: ['1. Sınıf', '2. Sınıf', '3. Sınıf', '4. Sınıf'],
    ortaokul: ['5. Sınıf (Maarif Modeli)', '6. Sınıf', '7. Sınıf', '8. Sınıf (LGS)'],
    lise: ['9. Sınıf (Maarif Modeli)', '10. Sınıf', '11. Sınıf', '12. Sınıf (YKS)'],
  };

  const handleSchoolLevelChange = (level: 'ilkokul' | 'ortaokul' | 'lise') => {
    setSchoolLevel(level);
    setClassGrade(gradeOptions[level][0]);
  };

  const performDemoOrSimulatedLogin = async (payload: Record<string, any>, successMsg: string) => {
    const res = await fetch('/api/auth/demo-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Oturum açılamadı.');
    }
    hydrateAuthSession(data.token, data, successMsg);
  };

  // One-click Google Sign-In Simulation (No external Google OAuth / popup issues when publishing, persisted in DB)
  const handleGoogleAuth = async () => {
    setIsGoogleLoading(true);
    setFormError(null);

    try {
      const isTeacher = selectedRole === 'ogretmen';
      const simulatedGoogleName = isTeacher ? 'Kadir Öğretmen (Google)' : 'Kadir Kara (Google)';
      const simulatedGoogleEmail = isTeacher ? 'ogretmen.google@eduwiki.org' : 'duygukadirkara@gmail.com';

      await performDemoOrSimulatedLogin(
        {
          name: simulatedGoogleName,
          email: simulatedGoogleEmail,
          avatar: isTeacher ? '👨‍🏫' : '🚀',
          isGoogleUser: true,
          gradeLevel: schoolLevel,
          role: selectedRole,
          schoolLevel,
          classGrade,
          schoolName: 'Cumhuriyet Ortaokulu',
          targetExam:
            schoolLevel === 'ortaokul'
              ? '5. Sınıf Maarif Modeli & Yazılı Başarısı'
              : schoolLevel === 'lise'
              ? 'YKS (TYT & AYT)'
              : 'Temel Eğitim',
          xp: 350,
          badges: ['first_step', 'math_genius', 'quiz_master'],
        },
        `Hoş geldiniz ${simulatedGoogleName}! Google hesabıyla hızlı giriş yapıldı.`
      );
    } catch (err: any) {
      setFormError(err?.message || 'Hızlı Google girişi yapılamadı.');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  // Quick Demo Logins (persisted in SQLite DB)
  const handleQuickDemo = async (role: 'ilkokul' | 'ortaokul' | 'lise' | 'ogretmen') => {
    setIsSubmitting(true);
    setFormError(null);
    try {
      if (role === 'ogretmen') {
        await performDemoOrSimulatedLogin(
          {
            name: 'Selin Yılmaz (Öğretmen)',
            email: 'selin.ogretmen@eduwiki.com',
            avatar: '👩‍🏫',
            gradeLevel: 'ortaokul',
            role: 'ogretmen',
            schoolLevel: 'ortaokul',
            classGrade: '5. Sınıf (Maarif Modeli)',
            targetExam: '5. Sınıf Maarif Modeli Rehberlik',
            xp: 800,
            badges: ['first_step', 'quiz_master', 'code_explorer'],
          },
          'Demo öğretmen hesabı ile giriş yapıldı!'
        );
      } else {
        const demoUsers = {
          ilkokul: {
            name: 'Can Yıldız (4. Sınıf)',
            avatar: '👧',
            grade: 'ilkokul' as GradeLevel,
            classText: '4. Sınıf',
            targetExam: 'İlkokul Temel Kazanımlar',
          },
          ortaokul: {
            name: 'Zeynep Kaya (5. Sınıf)',
            avatar: '👩‍🎓',
            grade: 'ortaokul' as GradeLevel,
            classText: '5. Sınıf (Maarif Modeli)',
            targetExam: '5. Sınıf Maarif Modeli & Yazılı Başarısı',
          },
          lise: {
            name: 'Emre Demir (12. Sınıf YKS)',
            avatar: '👨‍🎓',
            grade: 'lise' as GradeLevel,
            classText: '12. Sınıf (YKS)',
            targetExam: 'YKS (TYT & AYT)',
          },
        };
        const cur = demoUsers[role];
        await performDemoOrSimulatedLogin(
          {
            name: cur.name,
            email: `${role}@eduwiki.com`,
            avatar: cur.avatar,
            gradeLevel: cur.grade,
            role: 'ogrenci',
            schoolLevel: cur.grade,
            classGrade: cur.classText,
            targetExam: cur.targetExam,
            xp: 350,
            badges: ['first_step', role === 'ilkokul' ? 'math_genius' : 'quiz_master'],
          },
          `${cur.name} demo hesabı ile giriş yapıldı!`
        );
      }
    } catch (err: any) {
      setFormError(err?.message || 'Demo girişi yapılamadı.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Registration Submit (Saves account + hashed password + progress in SQLite DB)
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!firstName.trim()) {
      setFormError('Lütfen adınızı giriniz.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setFormError('Lütfen geçerli bir e-posta adresi giriniz.');
      return;
    }
    if (password.length < 6) {
      setFormError('Şifreniz en az 6 karakter olmalıdır.');
      return;
    }
    if (password !== passwordConfirm) {
      setFormError('Girdiğiniz şifreler birbiriyle eşleşmiyor.');
      return;
    }
    if (!agreeTerms) {
      setFormError('Lütfen kullanıcı sözleşmesi ve KVKK metnini onaylayınız.');
      return;
    }

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName,
          email: email.trim().toLowerCase(),
          password,
          role: selectedRole,
          gradeLevel: schoolLevel,
          schoolLevel,
          classGrade,
          avatar: selectedRole === 'ogretmen' ? '👨‍🏫' : '👩‍🎓',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Kayıt işlemi başarısız.');
        return;
      }

      hydrateAuthSession(
        data.token,
        data,
        `EduWiki Akademi ailesine hoş geldiniz, ${fullName}! Hesabınız veritabanına kaydedildi.`
      );
      setPassword('');
      setPasswordConfirm('');
    } catch {
      setFormError('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Strict DB Login Submit (Checks registered email & scrypt password)
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!email.trim()) {
      setFormError('Lütfen e-posta adresinizi giriniz.');
      return;
    }
    if (!password) {
      setFormError('Lütfen şifrenizi giriniz.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'E-posta veya şifre hatalı.');
        return;
      }

      hydrateAuthSession(
        data.token,
        data,
        `Tekrar hoş geldiniz, ${data.user.name}! Tüm ilerlemeniz yüklendi.`
      );
      setPassword('');
    } catch {
      setFormError('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Code Verification (Kurumsal / Sınıf Kodu)
  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCodeError(null);
    const code = inputCode.trim().toUpperCase();
    if (code.length < 3) {
      setCodeError('Lütfen en az 3 karakterli geçerli bir okul/sınıf kodu giriniz.');
      return;
    }

    setIsSubmitting(true);
    try {
      await performDemoOrSimulatedLogin(
        {
          name: codeType === 'institution' ? `MEB Okul Üyesi (${code})` : `5-A Sınıfı Öğrencisi (${code})`,
          email: `${code.toLowerCase()}@okul.k12.tr`,
          avatar: '🏛️',
          gradeLevel: 'ortaokul',
          role: 'ogrenci',
          schoolLevel: 'ortaokul',
          classGrade: '5. Sınıf (Maarif Modeli)',
          schoolName: `Cumhuriyet Ortaokulu (${code})`,
          xp: 500,
          badges: ['first_step', 'quiz_master', 'math_genius'],
        },
        `"${code}" kodu onaylandı! 5. Sınıf dersliğine bağlandınız.`
      );
      setShowCodePanel(false);
      setInputCode('');
    } catch (err: any) {
      setCodeError(err?.message || 'Kod doğrulanamadı.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Forgot Password Step 1: Request 6-digit reset code
  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setForgotNotice(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      setFormError('Lütfen geçerli bir e-posta adresi giriniz.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Sıfırlama talebi oluşturulamadı.');
        return;
      }

      if (data.previewResetCode) {
        setPreviewResetCode(String(data.previewResetCode));
        setResetCode(String(data.previewResetCode));
      } else {
        setPreviewResetCode(null);
      }
      setForgotNotice(
        data.message || 'E-posta adresiniz sistemde kayıtlıysa 6 haneli doğrulama kodu oluşturuldu.'
      );
      setForgotStep('verify');
    } catch {
      setFormError('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Forgot Password Step 2: Verify 6-digit code & update password
  const handleForgotResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const normalizedEmail = email.trim().toLowerCase();
    const cleanedCode = resetCode.trim();
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      setFormError('Lütfen e-posta adresinizi kontrol ediniz.');
      return;
    }
    if (!/^\d{6}$/.test(cleanedCode)) {
      setFormError('Doğrulama kodu 6 haneli bir sayı olmalıdır.');
      return;
    }
    if (newPassword.length < 6) {
      setFormError('Yeni şifreniz en az 6 karakter olmalıdır.');
      return;
    }
    if (newPassword !== newPasswordConfirm) {
      setFormError('Girdiğiniz yeni şifreler birbiriyle eşleşmiyor.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: normalizedEmail,
          code: cleanedCode,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Şifre sıfırlama işlemi başarısız oldu.');
        return;
      }

      showToast(
        data.message || 'Şifreniz başarıyla güncellendi! Yeni şifrenizle giriş yapabilirsiniz.',
        'success'
      );
      setPassword('');
      setNewPassword('');
      setNewPasswordConfirm('');
      setResetCode('');
      setPreviewResetCode(null);
      setForgotNotice(null);
      setForgotStep('request');
      setShowCodePanel(false);
      setAuthModalMode('login');
    } catch {
      setFormError('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="relative w-full max-w-4xl my-auto rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute right-4 top-4 z-20 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition"
          aria-label="Kapat"
        >
          <X className="h-5 w-5" />
        </button>

        {/* VIEW 1: ROLE SELECTION (Screenshot 3 - derslig.com/uyelik) */}
        {authModalMode === 'role_select' && (
          <div className="p-6 sm:p-10 text-center">
            {/* Top Quick Actions (Kurumsal & Sınıf Kodu) */}
            <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
              <button
                onClick={() => {
                  setCodeType('institution');
                  setShowCodePanel(true);
                  setAuthModalMode('login');
                }}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-5 py-2.5 text-xs font-bold text-slate-700 hover:border-pink-300 hover:bg-pink-50/50 hover:text-pink-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition shadow-2xs"
              >
                <span>🏛️</span>
                <span>Kurumsal Üyeliğim Var</span>
              </button>
              <button
                onClick={() => {
                  setCodeType('class');
                  setShowCodePanel(true);
                  setAuthModalMode('login');
                }}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-5 py-2.5 text-xs font-bold text-slate-700 hover:border-pink-300 hover:bg-pink-50/50 hover:text-pink-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition shadow-2xs"
              >
                <span>🎓</span>
                <span>Sınıf Kodum Var</span>
              </button>
            </div>

            {/* Title */}
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              EduWiki'ye <span className="text-pink-600">Üye Ol!</span>
            </h2>
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-800" />
              </div>
              <div className="relative flex justify-center text-xs uppercase tracking-widest text-slate-400 dark:text-slate-500">
                <span className="bg-white px-4 dark:bg-slate-900 font-semibold">VEYA BİREYSEL KAYIT</span>
              </div>
            </div>

            {/* Two Big Cards: Öğrenciyim & Öğretmenim */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto mb-8">
              {/* Card 1: Öğrenciyim */}
              <div
                onClick={() => {
                  setSelectedRole('ogrenci');
                  setAuthModalMode('register');
                }}
                className="group relative flex flex-col items-center rounded-3xl border-2 border-slate-200/90 bg-white p-6 shadow-sm hover:border-pink-500 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-pink-500 cursor-pointer transition-all duration-200"
              >
                <div className="absolute top-4 right-4 rounded-full bg-pink-50 px-2.5 py-1 text-[10px] font-extrabold text-pink-600 uppercase tracking-wider dark:bg-pink-950/50 dark:text-pink-400">
                  ÖĞRENCİ
                </div>

                {/* Circular Visual / Avatar */}
                <div className="relative mt-2 mb-4 flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-tr from-pink-500/20 via-rose-500/15 to-amber-500/20 p-1 group-hover:scale-105 transition-transform duration-200">
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-pink-500/10 text-5xl">
                    👩‍🎓
                  </div>
                  <span className="absolute bottom-1 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-pink-600 text-white shadow-md text-sm">
                    ✨
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-pink-600 dark:group-hover:text-pink-400 transition">
                  Öğrenciyim
                </h3>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed px-2">
                  MEB müfredatına %100 uyumlu tüm dersler, Gemini yapay zeka öğretmeni, 5 soruluk testler, haftalık takvim ve rozetler.
                </p>

                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-pink-600 dark:text-pink-400 group-hover:translate-x-1 transition">
                  <span>Öğrenci Olarak Başla</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>

              {/* Card 2: Öğretmenim */}
              <div
                onClick={() => {
                  setSelectedRole('ogretmen');
                  setAuthModalMode('register');
                }}
                className="group relative flex flex-col items-center rounded-3xl border-2 border-slate-200/90 bg-white p-6 shadow-sm hover:border-teal-500 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-teal-500 cursor-pointer transition-all duration-200"
              >
                <div className="absolute top-4 right-4 rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-extrabold text-teal-700 uppercase tracking-wider dark:bg-teal-950/50 dark:text-teal-400">
                  ÖĞRETMEN
                </div>

                {/* Circular Visual / Avatar */}
                <div className="relative mt-2 mb-4 flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-tr from-teal-500/20 via-cyan-500/15 to-blue-500/20 p-1 group-hover:scale-105 transition-transform duration-200">
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-teal-500/10 text-5xl">
                    👨‍🏫
                  </div>
                  <span className="absolute bottom-1 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-teal-600 text-white shadow-md text-sm">
                    📚
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition">
                  Öğretmenim
                </h3>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed px-2">
                  Sınıf yönetimi, otomatik ders materyali ve sınav üretimi, ödev takibi ve zengin MEB kazanım havuzu.
                </p>

                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-teal-600 dark:text-teal-400 group-hover:translate-x-1 transition">
                  <span>Öğretmen Olarak Başla</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            </div>

            {/* Bottom link to Login */}
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Zaten bir hesabınız var mı?{' '}
              <button
                onClick={() => setAuthModalMode('login')}
                className="font-bold text-pink-600 hover:text-pink-700 underline underline-offset-2 ml-1"
              >
                Giriş Yap
              </button>
            </div>
          </div>
        )}

        {/* VIEW 2: SPLIT REGISTRATION SCREEN (Screenshot 2 - derslig.com/kayit?ogrenci) */}
        {authModalMode === 'register' && (
          <div className="grid grid-cols-1 md:grid-cols-12 min-h-[560px]">
            {/* Left Brand Panel: Teal / Cyan backdrop with 3D educational graphics */}
            <div className="md:col-span-5 bg-gradient-to-br from-teal-600 via-teal-700 to-cyan-800 text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
              <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-white/10 blur-2xl" />
              <div className="pointer-events-none absolute -left-16 -bottom-16 h-60 w-60 rounded-full bg-teal-400/20 blur-2xl" />

              <div>
                {/* Brand Logo */}
                <div className="mb-8">
                  <BrandLogo variant="dark-panel" />
                </div>

                {/* 3D Visual Mockup Elements */}
                <div className="relative my-6 py-4 flex justify-center">
                  <div className="relative w-44 h-36 rounded-2xl bg-white/10 border border-white/20 p-3 shadow-xl backdrop-blur-sm flex flex-col items-center justify-center">
                    <span className="text-5xl mb-1">💻</span>
                    <span className="text-xs font-bold text-teal-100">Sanal Sınıf & Gemini</span>
                    <div className="absolute -top-3 -right-3 flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-slate-900 shadow-md text-base">
                      📐
                    </div>
                    <div className="absolute -bottom-2 -left-3 flex h-8 w-8 items-center justify-center rounded-full bg-pink-500 text-white shadow-md text-base">
                      🌍
                    </div>
                    <div className="absolute -bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-teal-700 shadow-md text-xs font-black">
                      ✏️
                    </div>
                  </div>
                </div>

                <h3 className="text-2xl font-bold tracking-tight mb-2">
                  Hoş geldiniz!
                </h3>
                <p className="text-xs text-teal-100 leading-relaxed">
                  Öğrenciler ve veliler, öğretmenler ve yöneticiler EduWiki ailesinde buluşuyor.
                  Eğitim şimdi herkes için mutluluk kaynağı.
                </p>
              </div>

              {/* Fast Demo Buttons */}
              <div className="mt-6 pt-4 border-t border-white/20">
                <div className="text-[11px] font-semibold text-teal-200 mb-2">
                  ⚡ Form doldurmadan tek tıkla test et:
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleQuickDemo('ortaokul')}
                    className="rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 px-2.5 py-1.5 text-[11px] font-bold text-white transition text-center disabled:opacity-50"
                  >
                    🎒 Zeynep (5. Sınıf)
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleQuickDemo('ogretmen')}
                    className="rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 px-2.5 py-1.5 text-[11px] font-bold text-white transition text-center disabled:opacity-50"
                  >
                    👨‍🏫 Selin Öğretmen
                  </button>
                </div>
              </div>
            </div>

            {/* Right Form Panel */}
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
              <div className="max-w-md mx-auto w-full">
                {/* Header */}
                <div className="mb-4">
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    EduWiki'ye <span className="text-teal-600 dark:text-teal-400">Üye Ol!</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Öğrenci ve öğretmen üyeliği <strong className="text-teal-600 dark:text-teal-400">ücretsizdir</strong>.
                  </p>
                </div>

                {/* Google Button */}
                <button
                  type="button"
                  onClick={handleGoogleAuth}
                  disabled={isGoogleLoading}
                  className="w-full flex items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white py-2.5 px-4 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-750 transition"
                >
                  {isGoogleLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
                  ) : (
                    <svg className="h-4 w-4" viewBox="0 0 24 24">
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
                  <span>{isGoogleLoading ? 'Google ile bağlanılıyor...' : 'Google ile Devam Et'}</span>
                </button>

                {/* Divider */}
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                  </div>
                  <div className="relative flex justify-center text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    <span className="bg-white px-3 dark:bg-slate-900">VEYA</span>
                  </div>
                </div>

                {/* Segmented Switch: Öğrenci | Öğretmen */}
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800 mb-4">
                  <button
                    type="button"
                    onClick={() => setSelectedRole('ogrenci')}
                    className={`py-2 text-xs font-bold rounded-lg transition ${
                      selectedRole === 'ogrenci'
                        ? 'bg-white text-teal-700 shadow-xs border border-teal-200 dark:border-transparent dark:bg-teal-900/60 dark:text-teal-200'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    🎓 Öğrenci
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRole('ogretmen')}
                    className={`py-2 text-xs font-bold rounded-lg transition ${
                      selectedRole === 'ogretmen'
                        ? 'bg-white text-teal-700 shadow-xs border border-teal-200 dark:border-transparent dark:bg-teal-900/60 dark:text-teal-200'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    👨‍🏫 Öğretmen
                  </button>
                </div>

                {/* Error Banner */}
                {formError && (
                  <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                    {formError}
                  </div>
                )}

                {/* Registration Form */}
                <form onSubmit={handleRegisterSubmit} className="space-y-3">
                  {/* Okul Düzeyi ve Sınıf Dropdowns */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Okul düzeyi seçin
                      </label>
                      <select
                        value={schoolLevel}
                        onChange={(e) => handleSchoolLevelChange(e.target.value as any)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-teal-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <option value="ilkokul">İlkokul (1-4)</option>
                        <option value="ortaokul">Ortaokul (5-8 / LGS)</option>
                        <option value="lise">Lise (9-12 / YKS)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        2026-2027 Sınıfınız
                      </label>
                      <select
                        value={classGrade}
                        onChange={(e) => setClassGrade(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 outline-none focus:border-teal-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {gradeOptions[schoolLevel].map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Ad & Soyad */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <input
                        type="text"
                        placeholder="Ad"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-teal-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        required
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        placeholder="Soyad"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-teal-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      />
                    </div>
                  </div>

                  {/* E-posta */}
                  <div>
                    <input
                      type="email"
                      placeholder="E-posta adresi"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-teal-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      required
                    />
                  </div>

                  {/* Şifre ve Tekrar */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <input
                        type="password"
                        placeholder="Şifre (en az 6 hane)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-teal-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        required
                      />
                    </div>
                    <div>
                      <input
                        type="password"
                        placeholder="Şifrenizi Tekrar Girin"
                        value={passwordConfirm}
                        onChange={(e) => setPasswordConfirm(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-teal-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        required
                      />
                    </div>
                  </div>

                  {/* KVKK Onayı */}
                  <div className="flex items-start gap-2 pt-1">
                    <input
                      id="agree-terms-checkbox"
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500 cursor-pointer"
                    />
                    <label
                      htmlFor="agree-terms-checkbox"
                      className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setLegalModalTab('terms');
                          setLegalModalOpen(true);
                        }}
                        className="font-bold text-teal-700 dark:text-teal-400 underline underline-offset-2 hover:text-teal-800"
                      >
                        Kullanım Şartları
                      </button>
                      ,{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setLegalModalTab('privacy');
                          setLegalModalOpen(true);
                        }}
                        className="font-bold text-teal-700 dark:text-teal-400 underline underline-offset-2 hover:text-teal-800"
                      >
                        Gizlilik Politikası
                      </button>{' '}
                      ve{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setLegalModalTab('kvkk');
                          setLegalModalOpen(true);
                        }}
                        className="font-bold text-teal-700 dark:text-teal-400 underline underline-offset-2 hover:text-teal-800"
                      >
                        KVKK Aydınlatma Metnini
                      </button>{' '}
                      okudum, kabul ediyorum.
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-pink-600 hover:bg-pink-700 disabled:opacity-60 py-2.5 text-xs font-bold text-white shadow-md hover:shadow-lg transition duration-150"
                  >
                    {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>{isSubmitting ? 'Hesap Veritabanına Kaydediliyor...' : 'Ücretsiz Üye Ol'}</span>
                  </button>
                </form>

                {/* Footer Switch */}
                <div className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
                  Zaten hesabınız var mı?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setFormError(null);
                      setShowCodePanel(false);
                      setAuthModalMode('login');
                    }}
                    className="font-bold text-teal-600 dark:text-teal-400 hover:underline"
                  >
                    Giriş Yap
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: SPLIT LOGIN SCREEN (Giriş Yap) */}
        {authModalMode === 'login' && (
          <div className="grid grid-cols-1 md:grid-cols-12 min-h-[520px]">
            {/* Left Brand Panel */}
            <div className="md:col-span-5 bg-gradient-to-br from-indigo-700 via-blue-800 to-slate-900 text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
              <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-blue-500/20 blur-2xl" />

              <div>
                <div className="mb-8">
                  <BrandLogo variant="dark-panel" />
                </div>

                <div className="my-6 text-center">
                  <div className="inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-white/10 border border-white/20 text-4xl shadow-inner mb-3">
                    🚀
                  </div>
                  <h3 className="text-2xl font-bold tracking-tight mb-2">
                    Tekrar Hoş Geldin!
                  </h3>
                  <p className="text-xs text-blue-100 leading-relaxed max-w-xs mx-auto">
                    Kişisel yapay zeka dersliğin, haftalık çalışma programın ve başarı rozetlerin seni bekliyor.
                  </p>
                </div>
              </div>

              {/* Instant Grade Shortcuts */}
              <div className="border-t border-white/20 pt-4">
                <div className="text-[11px] font-semibold text-blue-200 mb-2">
                  ⚡ Hızlı Demo ile Anında Giriş:
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleQuickDemo('ortaokul')}
                    className="rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 py-1.5 text-[11px] font-bold text-white transition text-center disabled:opacity-50"
                  >
                    🎒 5. Sınıf (Maarif)
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleQuickDemo('ilkokul')}
                    className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 py-1.5 text-[11px] font-bold text-white transition text-center disabled:opacity-50"
                  >
                    👶 İlkokul
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleQuickDemo('lise')}
                    className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 py-1.5 text-[11px] font-bold text-white transition text-center disabled:opacity-50"
                  >
                    🎓 YKS (12)
                  </button>
                </div>
              </div>
            </div>

            {/* Right Form Panel */}
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
              <div className="max-w-md mx-auto w-full">
                <div className="mb-6">
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    EduWiki'ye <span className="text-pink-600">Giriş Yap</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Öğrenci veya öğretmen hesabınızla oturum açın.
                  </p>
                </div>

                {/* Google Button */}
                <button
                  type="button"
                  onClick={handleGoogleAuth}
                  disabled={isGoogleLoading}
                  className="w-full flex items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white py-2.5 px-4 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-750 transition mb-4"
                >
                  {isGoogleLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-pink-600" />
                  ) : (
                    <svg className="h-4 w-4" viewBox="0 0 24 24">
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
                  <span>{isGoogleLoading ? 'Google ile bağlanılıyor...' : 'Google ile Giriş Yap'}</span>
                </button>

                {/* Divider */}
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                  </div>
                  <div className="relative flex justify-center text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    <span className="bg-white px-3 dark:bg-slate-900">VEYA E-POSTA İLE</span>
                  </div>
                </div>

                {formError && (
                  <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                    {formError}
                  </div>
                )}

                {/* Login Form or Kurumsal Kod Form */}
                {showCodePanel ? (
                  <form onSubmit={handleCodeSubmit} className="space-y-3">
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 dark:border-indigo-900/50 dark:bg-indigo-950/30">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-bold text-indigo-800 dark:text-indigo-200">
                          {codeType === 'institution' ? '🏛️ Kurumsal Okul Kodu Girişi' : '🎓 Sınıf Katılım Kodu'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setShowCodePanel(false);
                            setCodeError(null);
                          }}
                          className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white"
                        >
                          E-posta Girişine Dön
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="Örn: MEB-5A-2026"
                        value={inputCode}
                        onChange={(e) => setInputCode(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-mono uppercase text-slate-800 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        required
                      />
                      {codeError && (
                        <p className="mt-1.5 text-[11px] text-rose-600 dark:text-rose-400">{codeError}</p>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 py-2.5 text-xs font-bold text-white shadow-md transition"
                    >
                      {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>Kodu Doğrula ve Dersliğe Gir</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleLoginSubmit} className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        E-posta Adresi
                      </label>
                      <input
                        type="email"
                        placeholder="adiniz@ornek.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800 outline-none focus:border-pink-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        required
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          Şifre
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setFormError(null);
                            setForgotNotice(null);
                            setPreviewResetCode(null);
                            setForgotStep('request');
                            setAuthModalMode('forgot');
                          }}
                          className="text-[11px] font-semibold text-pink-600 hover:underline"
                        >
                          Şifremi Unuttum?
                        </button>
                      </div>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800 outline-none focus:border-pink-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-pink-600 hover:bg-pink-700 disabled:opacity-60 py-2.5 text-xs font-bold text-white shadow-md hover:shadow-lg transition"
                    >
                      {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>{isSubmitting ? 'Kimlik Doğrulanıyor...' : 'Giriş Yap'}</span>
                    </button>
                  </form>
                )}

                {/* Kurumsal / Sınıf Kodu Toggle */}
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setFormError(null);
                      setShowCodePanel(!showCodePanel);
                    }}
                    className="font-semibold text-slate-600 dark:text-slate-400 hover:text-pink-600 flex items-center gap-1"
                  >
                    <span>🏛️</span>
                    <span>{showCodePanel ? 'Standart E-posta Girişi' : 'Kurumsal / Sınıf Kodu'}</span>
                  </button>

                  <div className="text-slate-500 dark:text-slate-400">
                    Hesabınız yok mu?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setFormError(null);
                        setShowCodePanel(false);
                        setAuthModalMode('role_select');
                      }}
                      className="font-bold text-pink-600 hover:underline"
                    >
                      Üye Ol
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 4: FORGOT PASSWORD (Şifremi Unuttum) */}
        {authModalMode === 'forgot' && (
          <div className="grid grid-cols-1 md:grid-cols-12 min-h-[480px]">
            {/* Left Security Panel */}
            <div className="md:col-span-5 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
              <div className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-rose-500/20 blur-2xl" />
              <div>
                <div className="mb-8">
                  <BrandLogo variant="dark-panel" />
                </div>

                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 border border-white/15 text-rose-300 mb-4">
                  <KeyRound className="h-7 w-7" />
                </div>
                <h3 className="text-2xl font-bold tracking-tight mb-2">
                  Şifrenizi Güvenle Yenileyin
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Kayıtlı e-posta adresinize tek kullanımlık 6 haneli sıfırlama kodu üretilir. Yeni şifre kaydedildiğinde eski aktif oturumlarınız güvenlik için kapatılır.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/15 space-y-2 text-[11px] text-slate-300">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>15 dakika geçerli tek kullanımlık kod</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-indigo-300 shrink-0" />
                  <span>Şifre değişikliğinde eski cihazlardan çıkış</span>
                </div>
              </div>
            </div>

            {/* Right Reset Form Panel */}
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
              <div className="max-w-md mx-auto w-full">
                <div className="mb-5">
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    Şifremi <span className="text-pink-600">Unuttum</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {forgotStep === 'request'
                      ? 'Adım 1/2: Hesabınıza kayıtlı e-posta adresini girin.'
                      : 'Adım 2/2: 6 haneli kodu ve yeni şifrenizi belirleyin.'}
                  </p>
                </div>

                {formError && (
                  <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                    {formError}
                  </div>
                )}

                {forgotNotice && (
                  <div className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50/80 p-3 text-xs text-indigo-800 dark:border-indigo-900/50 dark:bg-indigo-950/40 dark:text-indigo-200 space-y-1.5">
                    <p className="font-semibold">{forgotNotice}</p>
                    {previewResetCode && (
                      <div className="rounded-lg bg-white px-3 py-2 border border-indigo-200 dark:bg-slate-900 dark:border-indigo-800 flex items-center justify-between">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          Önizleme doğrulama kodu (SMTP yok):
                        </span>
                        <span className="font-mono text-sm font-black tracking-widest text-indigo-700 dark:text-indigo-300">
                          {previewResetCode}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {forgotStep === 'request' ? (
                  <form onSubmit={handleForgotRequest} className="space-y-4">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Kayıtlı E-posta Adresi
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="email"
                          placeholder="adiniz@ornek.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 py-2.5 text-xs text-slate-800 outline-none focus:border-pink-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-pink-600 hover:bg-pink-700 disabled:opacity-60 py-2.5 text-xs font-bold text-white shadow-md transition"
                    >
                      {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      <span>{isSubmitting ? 'Kod Hazırlanıyor...' : 'Doğrulama Kodu Gönder'}</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleForgotResetSubmit} className="space-y-3.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        E-posta Adresi
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        6 Haneli Doğrulama Kodu
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="6 haneli kodu girin"
                        value={resetCode}
                        onChange={(e) => setResetCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono tracking-widest text-slate-900 outline-none focus:border-pink-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          Yeni Şifre (en az 6 hane)
                        </label>
                        <input
                          type="password"
                          placeholder="Yeni şifre"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800 outline-none focus:border-pink-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          Yeni Şifre Tekrar
                        </label>
                        <input
                          type="password"
                          placeholder="Şifreyi tekrar girin"
                          value={newPasswordConfirm}
                          onChange={(e) => setNewPasswordConfirm(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800 outline-none focus:border-pink-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setFormError(null);
                          setForgotStep('request');
                        }}
                        className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition"
                      >
                        Yeni Kod İste
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-pink-600 hover:bg-pink-700 disabled:opacity-60 py-2.5 text-xs font-bold text-white shadow-md transition"
                      >
                        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                        <span>{isSubmitting ? 'Güncelleniyor...' : 'Şifreyi Güncelle'}</span>
                      </button>
                    </div>
                  </form>
                )}

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setFormError(null);
                      setForgotNotice(null);
                      setShowCodePanel(false);
                      setAuthModalMode('login');
                    }}
                    className="font-bold text-pink-600 hover:underline"
                  >
                    ← Giriş Ekranına Dön
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormError(null);
                      setAuthModalMode('role_select');
                    }}
                    className="font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
                  >
                    Yeni Hesap Oluştur
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {legalModalOpen && (
        <Suspense fallback={null}>
          <LegalDocsModal
            isOpen={legalModalOpen}
            onClose={() => setLegalModalOpen(false)}
            initialTab={legalModalTab}
          />
        </Suspense>
      )}
    </div>
  );
};
