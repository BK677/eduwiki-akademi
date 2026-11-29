import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Flame, RotateCcw, CheckCircle2, Crosshair, Scale, CakeSlice } from 'lucide-react';

export type ArcadeGameMode = 'bakery' | 'angle' | 'balance';

interface CanvasArcadeGamesProps {
  mode: ArcadeGameMode;
}

interface FractionOrder {
  numerator: number;
  denominator: number;
  flavorName: string;
  frostingColor: string;
  sliceColor: string;
}

interface BalanceEquation {
  coeff: number;
  constant: number; // +c or -c on left side
  rhs: number;
  solutionX: number;
}

function playArcadeTone(type: 'win' | 'err' | 'tick', enabled: boolean) {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (type === 'win') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.16);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.24);
      osc.start();
      osc.stop(ctx.currentTime + 0.24);
    } else if (type === 'err') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(150, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.22);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(480, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.06);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    }
  } catch {
    // Ignore audio context autoplay errors
  }
}

function createRandomFractionOrder(): FractionOrder {
  const denominators = [3, 4, 5, 6, 8];
  const den = denominators[Math.floor(Math.random() * denominators.length)];
  const num = Math.floor(Math.random() * (den - 1)) + 1;
  const flavors = [
    { flavorName: 'Çilekli Pasta', frostingColor: '#be123c', sliceColor: '#fda4af' },
    { flavorName: 'Çikolatalı Turta', frostingColor: '#78350f', sliceColor: '#d97706' },
    { flavorName: 'Yaban Mersinli Tart', frostingColor: '#3730a3', sliceColor: '#a5b4fc' },
    { flavorName: 'Limonlu Cheesecake', frostingColor: '#a16207', sliceColor: '#fde047' },
  ];
  const f = flavors[Math.floor(Math.random() * flavors.length)];
  return { numerator: num, denominator: den, ...f };
}

function createRandomAngleTarget(): number {
  const candidates = [20, 30, 35, 45, 55, 60, 75, 90, 105, 120, 135, 145, 160];
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function createRandomBalanceEquation(): BalanceEquation {
  const coeff = Math.floor(Math.random() * 3) + 2; // 2..4
  const solutionX = Math.floor(Math.random() * 7) + 2; // 2..8
  const useSub = Math.random() > 0.5;
  const constantVal = Math.floor(Math.random() * 6) + 2; // 2..7
  const constant = useSub ? -constantVal : constantVal;
  const rhs = coeff * solutionX + constant;
  return { coeff, constant, rhs, solutionX };
}

export const CanvasArcadeGames: React.FC<CanvasArcadeGamesProps> = ({ mode }) => {
  const { settings, addXP, showToast } = useApp();
  const soundEnabled = settings?.soundEffects !== false;

  // =========================================================
  // 1. KESİR PASTANESİ (Canvas Pie Slice Interactive Game)
  // =========================================================
  const bakeryCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [order, setOrder] = useState<FractionOrder>(() => createRandomFractionOrder());
  const [selectedSlices, setSelectedSlices] = useState<boolean[]>(() =>
    Array(order.denominator).fill(false)
  );
  const [bakeryScore, setBakeryScore] = useState(0);
  const [bakeryStreak, setBakeryStreak] = useState(0);
  const [bakeryFeedback, setBakeryFeedback] = useState<'ok' | 'err' | null>(null);

  const filledSlicesCount = selectedSlices.filter(Boolean).length;

  useEffect(() => {
    if (mode !== 'bakery') return;
    const canvas = bakeryCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.min(w, h) * 0.38;

    ctx.clearRect(0, 0, w, h);

    // Outer plate shadow
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 16, 0, Math.PI * 2);
    ctx.fillStyle = '#f1f5f9';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#cbd5e1';
    ctx.stroke();

    const step = (Math.PI * 2) / order.denominator;
    for (let i = 0; i < order.denominator; i++) {
      const start = -Math.PI / 2 + i * step;
      const end = start + step;
      const isFilled = selectedSlices[i];

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, end);
      ctx.closePath();

      ctx.fillStyle = isFilled ? order.sliceColor : '#ffffff';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = isFilled ? order.frostingColor : '#94a3b8';
      ctx.stroke();

      // Decorative berry dot on filled slice
      if (isFilled) {
        const midAngle = start + step / 2;
        const bx = cx + Math.cos(midAngle) * (radius * 0.62);
        const by = cy + Math.sin(midAngle) * (radius * 0.62);
        ctx.beginPath();
        ctx.arc(bx, by, 7, 0, Math.PI * 2);
        ctx.fillStyle = order.frostingColor;
        ctx.fill();
      }
    }

    // Center hub
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
  }, [mode, order, selectedSlices]);

  const handleBakeryCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = bakeryCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const dx = x - cx;
    const dy = y - cy;
    const dist = Math.hypot(dx, dy);
    const radius = Math.min(canvas.width, canvas.height) * 0.38;
    if (dist > radius + 10) return;

    let angle = Math.atan2(dy, dx) + Math.PI / 2;
    if (angle < 0) angle += Math.PI * 2;
    const idx = Math.floor((angle / (Math.PI * 2)) * order.denominator) % order.denominator;

    playArcadeTone('tick', soundEnabled);
    setSelectedSlices((prev) => prev.map((v, i) => (i === idx ? !v : v)));
    setBakeryFeedback(null);
  };

  const handleServeCake = () => {
    if (filledSlicesCount === order.numerator) {
      playArcadeTone('win', soundEnabled);
      const nextStreak = bakeryStreak + 1;
      setBakeryStreak(nextStreak);
      setBakeryScore((s) => s + 20 + nextStreak * 5);
      setBakeryFeedback('ok');
      if (nextStreak % 3 === 0) {
        addXP(25, 'Kesir Pastanesi Serisi');
        showToast('3 sipariş üst üste tam isabet! +25 XP', 'reward');
      } else {
        addXP(10, 'Kesir Pastanesi Siparişi');
      }
      setTimeout(() => {
        const nextOrder = createRandomFractionOrder();
        setOrder(nextOrder);
        setSelectedSlices(Array(nextOrder.denominator).fill(false));
        setBakeryFeedback(null);
      }, 650);
    } else {
      playArcadeTone('err', soundEnabled);
      setBakeryStreak(0);
      setBakeryFeedback('err');
    }
  };

  // =========================================================
  // 2. AÇI NİŞANCISI (Canvas Protractor Shooter)
  // =========================================================
  const angleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [targetAngle, setTargetAngle] = useState<number>(() => createRandomAngleTarget());
  const [aimAngle, setAimAngle] = useState<number>(45);
  const [angleScore, setAngleScore] = useState(0);
  const [angleStreak, setAngleStreak] = useState(0);
  const [angleShotStatus, setAngleShotStatus] = useState<'hit' | 'miss' | null>(null);

  const angleTypeLabel =
    aimAngle < 90 ? 'Dar Açı (< 90°)' : aimAngle === 90 ? 'Dik Açı (= 90°)' : 'Geniş Açı (> 90°)';

  useEffect(() => {
    if (mode !== 'angle') return;
    const canvas = angleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h - 38;
    const r = Math.min(w * 0.42, h - 70);

    ctx.clearRect(0, 0, w, h);

    // Protractor semi-circle
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, 0, false);
    ctx.closePath();
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#cbd5e1';
    ctx.stroke();

    // Degree ticks every 15 deg
    for (let deg = 0; deg <= 180; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const x1 = cx + Math.cos(rad) * (r - 10);
      const y1 = cy - Math.sin(rad) * (r - 10);
      const x2 = cx + Math.cos(rad) * r;
      const y2 = cy - Math.sin(rad) * r;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineWidth = deg % 45 === 0 ? 2.5 : 1.2;
      ctx.strokeStyle = deg === 90 ? '#4f46e5' : '#64748b';
      ctx.stroke();

      if (deg % 30 === 0) {
        const tx = cx + Math.cos(rad) * (r - 24);
        const ty = cy - Math.sin(rad) * (r - 24);
        ctx.fillStyle = '#475569';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${deg}°`, tx, ty);
      }
    }

    // Target Star
    const targetRad = (targetAngle * Math.PI) / 180;
    const stx = cx + Math.cos(targetRad) * (r * 0.72);
    const sty = cy - Math.sin(targetRad) * (r * 0.72);
    ctx.beginPath();
    ctx.arc(stx, sty, 14, 0, Math.PI * 2);
    ctx.fillStyle = angleShotStatus === 'hit' ? '#10b981' : '#f43f5e';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    // Aim Ray
    const aimRad = (aimAngle * Math.PI) / 180;
    const ax = cx + Math.cos(aimRad) * (r * 0.94);
    const ay = cy - Math.sin(aimRad) * (r * 0.94);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(ax, ay);
    ctx.lineWidth = 4;
    ctx.strokeStyle = angleShotStatus === 'hit' ? '#10b981' : '#2563eb';
    ctx.stroke();

    // Angle arc indicator
    ctx.beginPath();
    ctx.arc(cx, cy, 44, -aimRad, 0, false);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#6366f1';
    ctx.stroke();

    // Cannon pivot
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
  }, [mode, targetAngle, aimAngle, angleShotStatus]);

  const handleAngleCanvasPointer = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = angleCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    const cx = canvas.width / 2;
    const cy = canvas.height - 38;
    const dx = x - cx;
    const dy = cy - y;
    let deg = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
    deg = Math.max(0, Math.min(180, deg));
    setAimAngle(deg);
    setAngleShotStatus(null);
  };

  const handleFireAngle = () => {
    const diff = Math.abs(aimAngle - targetAngle);
    if (diff <= 4) {
      playArcadeTone('win', soundEnabled);
      const nextStreak = angleStreak + 1;
      setAngleStreak(nextStreak);
      setAngleScore((s) => s + 25 + nextStreak * 5);
      setAngleShotStatus('hit');
      addXP(15, 'Açı Nişancısı İsabeti');
      if (nextStreak % 3 === 0) {
        showToast(`Harika nişancılık! ${nextStreak} seri isabet (+15 XP)`, 'reward');
      }
      setTimeout(() => {
        setTargetAngle(createRandomAngleTarget());
        setAngleShotStatus(null);
      }, 700);
    } else {
      playArcadeTone('err', soundEnabled);
      setAngleStreak(0);
      setAngleShotStatus('miss');
    }
  };

  // =========================================================
  // 3. TERAZİ DENKLEM OYUNU (Visual Interactive Scale)
  // =========================================================
  const [eq, setEq] = useState<BalanceEquation>(() => createRandomBalanceEquation());
  const [leftCoeff, setLeftCoeff] = useState<number>(eq.coeff);
  const [leftConst, setLeftConst] = useState<number>(eq.constant);
  const [rightVal, setRightVal] = useState<number>(eq.rhs);
  const [balanceScore, setBalanceScore] = useState(0);
  const [balanceSolved, setBalanceSolved] = useState(false);

  const resetBalanceRound = (next?: BalanceEquation) => {
    const target = next || createRandomBalanceEquation();
    setEq(target);
    setLeftCoeff(target.coeff);
    setLeftConst(target.constant);
    setRightVal(target.rhs);
    setBalanceSolved(false);
  };

  const checkSolved = (c: number, k: number, r: number) => {
    if (c === 1 && k === 0) {
      setBalanceSolved(true);
      playArcadeTone('win', soundEnabled);
      setBalanceScore((s) => s + 30);
      addXP(25, 'Terazi Denklem Çözümü');
      showToast(`Tebrikler! x = ${r} bulundu (+25 XP).`, 'reward');
    } else {
      playArcadeTone('tick', soundEnabled);
    }
  };

  const handleUndoConstant = () => {
    if (leftConst === 0 || balanceSolved) return;
    const nextRight = rightVal - leftConst;
    setLeftConst(0);
    setRightVal(nextRight);
    checkSolved(leftCoeff, 0, nextRight);
  };

  const handleDivideCoeff = () => {
    if (leftCoeff <= 1 || leftConst !== 0 || balanceSolved) return;
    const nextRight = rightVal / leftCoeff;
    setLeftCoeff(1);
    setRightVal(nextRight);
    checkSolved(1, 0, nextRight);
  };

  const leftDisplayExpr = `${leftCoeff === 1 ? 'x' : `${leftCoeff}x`}${
    leftConst > 0 ? ` + ${leftConst}` : leftConst < 0 ? ` - ${Math.abs(leftConst)}` : ''
  }`;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      {/* GAME A: KESİR PASTANESİ */}
      {mode === 'bakery' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                <CakeSlice className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  Kesir Pastanesi
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Müşterinin istediği kesir kadar dilime tıklayarak pastayı hazırla.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 font-mono text-xs font-bold tabular-nums">
              <span className="flex items-center gap-1 text-orange-600">
                <Flame className="h-4 w-4" /> Seri: {bakeryStreak}
              </span>
              <span className="text-slate-900 dark:text-white">Skor: {bakeryScore}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="flex justify-center">
              <canvas
                ref={bakeryCanvasRef}
                width={320}
                height={320}
                onClick={handleBakeryCanvasClick}
                className="cursor-pointer max-w-full rounded-2xl border border-slate-200 bg-white dark:border-slate-800"
              />
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Müşteri Siparişi
                </div>
                <div className="text-lg font-black text-slate-900 dark:text-white">
                  {order.flavorName}
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black font-mono tabular-nums text-rose-600 dark:text-rose-400">
                    {order.numerator}/{order.denominator}
                  </span>
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    ({order.denominator} eşit dilimden {order.numerator} tanesi)
                  </span>
                </div>
                <div className="pt-1 text-xs font-semibold text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                  Şu an seçili: {filledSlicesCount}/{order.denominator}
                </div>
              </div>

              {bakeryFeedback === 'ok' && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Tam isabet! Sipariş müşteriye teslim edildi.</span>
                </div>
              )}
              {bakeryFeedback === 'err' && (
                <div className="rounded-xl bg-rose-50 p-3 text-xs font-bold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                  Dilim sayısı {order.numerator} olmalı! Seçili: {filledSlicesCount}. Tekrar dene.
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleServeCake}
                  className="flex-1 rounded-xl bg-rose-600 hover:bg-rose-700 px-5 py-3 text-xs font-extrabold text-white shadow-xs transition"
                >
                  Pastayı Servis Et
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSlices(Array(order.denominator).fill(false));
                    setBakeryFeedback(null);
                  }}
                  className="rounded-xl border border-slate-200 px-3.5 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GAME B: AÇI NİŞANCISI */}
      {mode === 'angle' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <Crosshair className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  Açı Nişancısı (İletki Topu)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  İletki üzerine tıkla veya sürgüyü kaydırarak hedef yıldızın açısını ayarla ve ateş et!
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 font-mono text-xs font-bold tabular-nums">
              <span className="flex items-center gap-1 text-orange-600">
                <Flame className="h-4 w-4" /> Seri: {angleStreak}
              </span>
              <span className="text-slate-900 dark:text-white">Skor: {angleScore}</span>
            </div>
          </div>

          <div className="flex flex-col items-center space-y-4">
            <canvas
              ref={angleCanvasRef}
              width={560}
              height={310}
              onClick={handleAngleCanvasPointer}
              className="w-full max-w-xl cursor-crosshair rounded-2xl border border-slate-200 bg-white dark:border-slate-800"
            />

            <div className="w-full max-w-xl space-y-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  Nişan Açısı:{' '}
                  <span className="font-mono text-base font-black tabular-nums text-blue-600 dark:text-blue-400">
                    {aimAngle}°
                  </span>
                </span>
                <span className="rounded-lg bg-indigo-100 px-2.5 py-1 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                  {angleTypeLabel}
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={180}
                value={aimAngle}
                onChange={(e) => {
                  setAimAngle(Number(e.target.value));
                  setAngleShotStatus(null);
                }}
                className="w-full accent-blue-600"
              />

              {angleShotStatus === 'hit' && (
                <div className="rounded-xl bg-emerald-50 p-2.5 text-center text-xs font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                  Tam isabet! Hedef açısı {targetAngle}° idi.
                </div>
              )}
              {angleShotStatus === 'miss' && (
                <div className="rounded-xl bg-amber-50 p-2.5 text-center text-xs font-bold text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                  {aimAngle < targetAngle
                    ? 'Işın hedefin biraz altında kaldı, açıyı büyüt!'
                    : 'Işın hedefi biraz geçti, açıyı küçült!'}
                </div>
              )}

              <button
                type="button"
                onClick={handleFireAngle}
                className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 py-2.5 text-xs font-extrabold text-white shadow-xs transition"
              >
                Lazeri Ateşle! (±4° Tolerans)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GAME C: TERAZİ DENKLEM OYUNU */}
      {mode === 'balance' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <Scale className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  Terazi Denklem Oyunu
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Dengeyi bozmadan her iki kefeye aynı işlemi uygula ve bilinmeyeni (x) yalnız bırak!
                </p>
              </div>
            </div>
            <div className="font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-white">
              Skor: {balanceScore}
            </div>
          </div>

          {/* Interactive SVG Balance Scale */}
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 520 220" className="w-full max-w-lg rounded-2xl bg-slate-50 dark:bg-slate-950/70">
              {/* Base & Pillar */}
              <rect x="210" y="194" width="100" height="12" rx="6" fill="#475569" />
              <rect x="254" y="54" width="12" height="142" rx="4" fill="#64748b" />
              {/* Beam */}
              <rect x="90" y="50" width="340" height="10" rx="5" fill="#0f172a" />
              <circle cx="260" cy="55" r="9" fill="#10b981" />

              {/* Left Pan Strings & Tray */}
              <line x1="115" y1="58" x2="90" y2="128" stroke="#94a3b8" strokeWidth="2" />
              <line x1="115" y1="58" x2="140" y2="128" stroke="#94a3b8" strokeWidth="2" />
              <rect x="62" y="128" width="106" height="12" rx="6" fill="#4f46e5" />

              {/* Left Weights */}
              <rect x="74" y="84" width="82" height="40" rx="8" fill="#e0e7ff" stroke="#4f46e5" strokeWidth="2" />
              <text
                x="115"
                y="109"
                textAnchor="middle"
                fontSize="16"
                fontWeight="bold"
                fill="#1e1b4b"
                fontFamily="monospace"
              >
                {leftDisplayExpr}
              </text>

              {/* Right Pan Strings & Tray */}
              <line x1="405" y1="58" x2="380" y2="128" stroke="#94a3b8" strokeWidth="2" />
              <line x1="405" y1="58" x2="430" y2="128" stroke="#94a3b8" strokeWidth="2" />
              <rect x="352" y="128" width="106" height="12" rx="6" fill="#059669" />

              {/* Right Weight */}
              <rect x="364" y="84" width="82" height="40" rx="8" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
              <text
                x="405"
                y="109"
                textAnchor="middle"
                fontSize="18"
                fontWeight="bold"
                fill="#064e3b"
                fontFamily="monospace"
              >
                {rightVal}
              </text>

              {/* Equals Sign Center */}
              <text
                x="260"
                y="112"
                textAnchor="middle"
                fontSize="24"
                fontWeight="bold"
                fill="#0f172a"
                fontFamily="monospace"
              >
                =
              </text>
            </svg>
          </div>

          {/* Operation Controls */}
          <div className="max-w-lg mx-auto space-y-3">
            <div className="text-center font-mono text-lg font-black text-slate-900 dark:text-white">
              {leftDisplayExpr} = {rightVal}
            </div>

            {!balanceSolved ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleUndoConstant}
                  disabled={leftConst === 0}
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 px-4 py-2.5 text-xs font-extrabold text-white transition"
                >
                  {leftConst === 0
                    ? 'Sabit Sayı Temizlendi ✓'
                    : leftConst > 0
                    ? `Her İki Taraftan ${leftConst} Çıkar (-${leftConst})`
                    : `Her İki Tarafa ${Math.abs(leftConst)} Ekle (+${Math.abs(leftConst)})`}
                </button>
                <button
                  type="button"
                  onClick={handleDivideCoeff}
                  disabled={leftConst !== 0 || leftCoeff <= 1}
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 px-4 py-2.5 text-xs font-extrabold text-white transition"
                >
                  {leftConst !== 0
                    ? `Önce Sabit Sayıyı Temizle`
                    : `Her İki Tarafı ${leftCoeff}'e Böl (÷${leftCoeff})`}
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl bg-emerald-50 p-3.5 dark:bg-emerald-950/50">
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  Denklem dengede çözüldü: x = {rightVal}
                </span>
                <button
                  type="button"
                  onClick={() => resetBalanceRound()}
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white"
                >
                  Yeni Denklem
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
