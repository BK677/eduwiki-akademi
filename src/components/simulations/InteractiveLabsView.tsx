import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { SunEarthMoon3DLab } from './SunEarthMoon3DLab';
import { Geometry3DAndMatterLab } from './Geometry3DAndMatterLab';
import {
  FlaskConical,
  PieChart,
  Compass,
  Scale,
  RotateCcw,
  Target,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Orbit,
  Zap,
  Power,
  Gauge,
  Box,
} from 'lucide-react';

type LabTab = 'fractions' | 'angles' | 'dynamometer' | 'solar3d' | 'circuit_friction' | 'geometry3d';

type PlanetKey = 'earth' | 'moon' | 'mars' | 'jupiter';

const PLANETS: Record<PlanetKey, { name: string; g: number; note: string; accent: string }> = {
  earth: {
    name: 'Dünya',
    g: 9.8,
    note: 'Deniz seviyesinde yer çekimi ivmesi yaklaşık 9,8 N/kg (5. sınıf derslerinde pratik olarak 10 N/kg alınabilir).',
    accent: 'text-blue-600 dark:text-blue-400',
  },
  moon: {
    name: 'Ay',
    g: 1.62,
    note: 'Ay’ın çekim kuvveti Dünya’nın yaklaşık altıda biridir. Kütle değişmez ama ağırlık 6 kat küçülür!',
    accent: 'text-slate-600 dark:text-slate-300',
  },
  mars: {
    name: 'Mars',
    g: 3.71,
    note: 'Mars’ta yer çekimi Dünya’nın yaklaşık %38’i kadardır.',
    accent: 'text-rose-600 dark:text-rose-400',
  },
  jupiter: {
    name: 'Jüpiter',
    g: 24.8,
    note: 'Dev gezegen Jüpiter’de yer çekimi Dünya’nın yaklaşık 2,5 katıdır; dinamometre yayı çok fazla uzar!',
    accent: 'text-amber-600 dark:text-amber-400',
  },
};

export const InteractiveLabsView: React.FC = () => {
  const { addXP, showToast, globalSearchIntent } = useApp();
  const [activeLab, setActiveLab] = useState<LabTab>('fractions');

  useEffect(() => {
    if (globalSearchIntent?.labTab) {
      setActiveLab(globalSearchIntent.labTab);
    }
  }, [globalSearchIntent]);

  // -------------------------------------------------------------------------
  // LAB 1: KESİR & ONDALIK GÖRSELLEŞTİRİCİ
  // -------------------------------------------------------------------------
  const [numerator, setNumerator] = useState<number>(3);
  const [denominator, setDenominator] = useState<number>(4);
  const [fractionChallenge, setFractionChallenge] = useState<{ label: string; targetDecimal: number }>({
    label: '%75 değerine denk kesir oluştur',
    targetDecimal: 0.75,
  });
  const [fractionSolved, setFractionSolved] = useState<boolean>(false);

  const safeNum = Math.min(numerator, denominator * 2);
  const decimalVal = safeNum / denominator;
  const percentVal = decimalVal * 100;
  const fractionType =
    safeNum === denominator ? 'Bileşik Kesir (1 Tam)' : safeNum < denominator ? 'Basit Kesir' : 'Bileşik Kesir';

  const nextFractionChallenge = () => {
    const challenges = [
      { label: '0,5 (Yarım) değerine denk kesir oluştur', targetDecimal: 0.5 },
      { label: '%25 (Çeyrek) değerine denk kesir oluştur', targetDecimal: 0.25 },
      { label: '0,6 (%60) değerine denk kesir oluştur', targetDecimal: 0.6 },
      { label: '0,75 (%75) değerine denk kesir oluştur', targetDecimal: 0.75 },
      { label: '0,4 (%40) değerine denk kesir oluştur', targetDecimal: 0.4 },
    ];
    const next = challenges[Math.floor(Math.random() * challenges.length)];
    setFractionChallenge(next);
    setFractionSolved(false);
  };

  const checkFractionChallenge = () => {
    if (Math.abs(decimalVal - fractionChallenge.targetDecimal) < 0.001) {
      if (!fractionSolved) {
        setFractionSolved(true);
        addXP(20, 'Kesir & Ondalık Laboratuvar Görevi');
      }
      showToast('Harika! Kesir, ondalık ve yüzde eşitliğini doğru yakaladın!', 'reward');
    } else {
      showToast('Henüz hedef değere ulaşmadın, pay ve paydayı yeniden ayarla.', 'info');
    }
  };

  // -------------------------------------------------------------------------
  // LAB 2: AÇI ÖLÇER (İLETKİ) LABORATUVARI
  // -------------------------------------------------------------------------
  const [angleDeg, setAngleDeg] = useState<number>(55);
  const [targetAngle, setTargetAngle] = useState<number>(120);
  const [angleSolved, setAngleSolved] = useState<boolean>(false);

  const classifyAngle = (deg: number): { name: string; rule: string; badgeClass: string } => {
    if (deg === 0 || deg === 360) {
      return {
        name: deg === 360 ? 'Tam Açı' : 'Sıfır Açı',
        rule: deg === 360 ? 'Tam bir tur = 360°' : 'Işınlar üst üste = 0°',
        badgeClass: 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
      };
    }
    if (deg < 90) {
      return {
        name: 'Dar Açı',
        rule: '0° < Ölçü < 90°',
        badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
      };
    }
    if (deg === 90) {
      return {
        name: 'Dik Açı',
        rule: 'Ölçü = 90° (Diklik sembolü ∟)',
        badgeClass: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
      };
    }
    if (deg < 180) {
      return {
        name: 'Geniş Açı',
        rule: '90° < Ölçü < 180°',
        badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
      };
    }
    if (deg === 180) {
      return {
        name: 'Doğru Açı',
        rule: 'Ölçü = 180° (Doğrusal hat)',
        badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300',
      };
    }
    return {
      name: 'Refleks (Tamlayan) Açı',
      rule: '180° < Ölçü < 360°',
      badgeClass: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300',
    };
  };

  const angleInfo = classifyAngle(angleDeg);
  const angleRad = (-angleDeg * Math.PI) / 180;
  const cx = 180;
  const cy = 180;
  const radius = 125;
  const rayX = cx + radius * Math.cos(angleRad);
  const rayY = cy + radius * Math.sin(angleRad);

  const checkAngleChallenge = () => {
    if (Math.abs(angleDeg - targetAngle) <= 2) {
      if (!angleSolved) {
        setAngleSolved(true);
        addXP(20, 'Açı Ölçer İletki Görevi');
      }
      showToast(`Tebrikler! ${targetAngle}° hedef açısını başarıyla ölçtün!`, 'reward');
    } else {
      showToast(`Şu an ${angleDeg}° ölçüyorsun; hedef ${targetAngle}° (±2°).`, 'info');
    }
  };

  const nextAngleChallenge = () => {
    const options = [35, 45, 75, 90, 115, 135, 150, 180];
    setTargetAngle(options[Math.floor(Math.random() * options.length)]);
    setAngleSolved(false);
  };

  // -------------------------------------------------------------------------
  // LAB 3: DİNAMOMETRE – KÜTLE & AĞIRLIK DENEY SİMÜLASYONU
  // -------------------------------------------------------------------------
  const [massKg, setMassKg] = useState<number>(4);
  const [planet, setPlanet] = useState<PlanetKey>('earth');
  const [dynamometerMaxN, setDynamometerMaxN] = useState<number>(80);

  const gravity = PLANETS[planet].g;
  const weightN = massKg * gravity;
  const isOverLimit = weightN > dynamometerMaxN;
  const stretchRatio = Math.min(1.12, weightN / dynamometerMaxN);
  const springHeight = 52 + Math.round(stretchRatio * 128);

  // -------------------------------------------------------------------------
  // LAB 4: BASİT ELEKTRİK DEVRESİ & SÜRTÜNME KUVVETİ DENEYİ
  // -------------------------------------------------------------------------
  const [batteryCount, setBatteryCount] = useState<number>(2);
  const [bulbCount, setBulbCount] = useState<number>(1);
  const [switchClosed, setSwitchClosed] = useState<boolean>(true);

  const circuitVoltage = batteryCount * 1.5;
  const brightnessRatio = switchClosed ? Math.min(1.5, circuitVoltage / (bulbCount * 1.5)) : 0;
  const brightnessPct = Math.round(Math.min(100, (brightnessRatio / 1.5) * 100));

  type SurfaceKey = 'ice' | 'glass' | 'wood' | 'sandpaper';
  const SURFACES: Record<SurfaceKey, { name: string; mu: number; color: string; desc: string }> = {
    ice: { name: 'Buz Yüzey', mu: 0.05, color: '#bae6fd', desc: 'Çok pürüzsüz yüzey — sürtünme kuvveti çok küçüktür.' },
    glass: { name: 'Cam Yüzey', mu: 0.15, color: '#e0f2fe', desc: 'Az pürüzlü yüzey — cisim küçük kuvvetle bile hareket eder.' },
    wood: { name: 'Ahşap Masa', mu: 0.35, color: '#fde68a', desc: 'Orta pürüzlü yüzey — günlük yaşamda sık görülür.' },
    sandpaper: { name: 'Zımpara / Asfalt', mu: 0.65, color: '#fca5a5', desc: 'Çok pürüzlü yüzey — hareketi zorlaştıran büyük sürtünme oluşur.' },
  };
  const [surface, setSurface] = useState<SurfaceKey>('wood');
  const [boxMassKg, setBoxMassKg] = useState<number>(4);
  const [pushForceN, setPushForceN] = useState<number>(22);
  const [boxPosX, setBoxPosX] = useState<number>(0);

  const maxStaticFriction = SURFACES[surface].mu * boxMassKg * 10;
  const netForce = Math.max(0, pushForceN - maxStaticFriction);
  const isMoving = netForce > 0.1;

  useEffect(() => {
    if (activeLab !== 'circuit_friction' || !isMoving) return;
    const speedStep = Math.min(6, Math.max(1, netForce * 0.15));
    const interval = setInterval(() => {
      setBoxPosX((prev) => (prev >= 180 ? 0 : prev + speedStep));
    }, 45);
    return () => clearInterval(interval);
  }, [activeLab, isMoving, netForce]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cyan-600 text-white">
              <FlaskConical className="h-6 w-6" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-md bg-cyan-100 px-2.5 py-0.5 text-[11px] font-extrabold text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300 mb-1">
                <span>5. SINIF MAARİF MODELİ • 3D & İNTERAKTİF DENEYLER</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                İnteraktif Fen & Matematik Simülasyon Laboratuvarı
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                3D Güneş–Dünya–Ay yörüngesini incele, elektrik devresi kur, sürtünme deneyini test et, açıları ölç ve dinamometre ile ağırlığı keşfet.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Lab Selector Tabs (6 Labs) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <button
          onClick={() => setActiveLab('fractions')}
          className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
            activeLab === 'fractions'
              ? 'border-blue-500 bg-blue-50/80 dark:border-blue-500 dark:bg-blue-950/40 shadow-xs'
              : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
            <PieChart className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-black text-slate-900 dark:text-white truncate">Kesir & Ondalık</div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Pay / Payda & Yüzde</div>
          </div>
        </button>

        <button
          onClick={() => setActiveLab('angles')}
          className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
            activeLab === 'angles'
              ? 'border-indigo-500 bg-indigo-50/80 dark:border-indigo-500 dark:bg-indigo-950/40 shadow-xs'
              : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Compass className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-black text-slate-900 dark:text-white truncate">Açı Ölçer (İletki)</div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Dar, Dik, Geniş Açı</div>
          </div>
        </button>

        <button
          onClick={() => setActiveLab('dynamometer')}
          className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
            activeLab === 'dynamometer'
              ? 'border-emerald-500 bg-emerald-50/80 dark:border-emerald-500 dark:bg-emerald-950/40 shadow-xs'
              : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Scale className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-black text-slate-900 dark:text-white truncate">Dinamometre</div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Kütle & Ağırlık (N)</div>
          </div>
        </button>

        <button
          onClick={() => setActiveLab('solar3d')}
          className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
            activeLab === 'solar3d'
              ? 'border-amber-500 bg-amber-50/80 dark:border-amber-500 dark:bg-amber-950/40 shadow-xs'
              : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-slate-950">
            <Orbit className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-black text-slate-900 dark:text-white truncate">3D Güneş–Dünya–Ay</div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Ay Evreleri & Tutulma</div>
          </div>
        </button>

        <button
          onClick={() => setActiveLab('circuit_friction')}
          className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
            activeLab === 'circuit_friction'
              ? 'border-rose-500 bg-rose-50/80 dark:border-rose-500 dark:bg-rose-950/40 shadow-xs'
              : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white">
            <Zap className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-black text-slate-900 dark:text-white truncate">Devre & Sürtünme</div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Ampul & Kuvvet Deneyi</div>
          </div>
        </button>

        <button
          onClick={() => setActiveLab('geometry3d')}
          className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
            activeLab === 'geometry3d'
              ? 'border-violet-500 bg-violet-50/80 dark:border-violet-500 dark:bg-violet-950/40 shadow-xs'
              : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900'
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white">
            <Box className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-black text-slate-900 dark:text-white truncate">3D Geometri & Madde</div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Cisim Açınımı & Haller</div>
          </div>
        </button>
      </div>

      {/* ================================================================= */}
      {/* LAB 1: KESİR & ONDALIK GÖRSELLEŞTİRİCİ                            */}
      {/* ================================================================= */}
      {activeLab === 'fractions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Control Panel */}
          <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-slate-900 dark:text-white">Kesir Parametreleri</h2>
              <button
                onClick={() => {
                  setNumerator(3);
                  setDenominator(4);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Sıfırla</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5 tabular-nums">
                  <label className="text-slate-700 dark:text-slate-300">Pay (Seçilen Parça Sayısı)</label>
                  <span className="text-blue-600 dark:text-blue-400 font-black">{safeNum} parça</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={denominator * 2}
                  value={safeNum}
                  onChange={(e) => setNumerator(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5 tabular-nums">
                  <label className="text-slate-700 dark:text-slate-300">Payda (1 Bütündeki Eşit Parça)</label>
                  <span className="text-indigo-600 dark:text-indigo-400 font-black">{denominator} eşit parça</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={12}
                  value={denominator}
                  onChange={(e) => {
                    const nextDen = Number(e.target.value);
                    setDenominator(nextDen);
                    if (numerator > nextDen * 2) setNumerator(nextDen * 2);
                  }}
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>

            {/* Live Equivalences */}
            <div className="grid grid-cols-3 gap-2.5 pt-2 tabular-nums">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-800/60">
                <div className="text-[10px] font-bold uppercase text-slate-400">Kesir</div>
                <div className="text-lg font-black text-slate-900 dark:text-white">
                  {safeNum}/{denominator}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-800/60">
                <div className="text-[10px] font-bold uppercase text-slate-400">Ondalık</div>
                <div className="text-lg font-black text-blue-600 dark:text-blue-400">
                  {decimalVal.toFixed(2).replace('.', ',')}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-800/60">
                <div className="text-[10px] font-bold uppercase text-slate-400">Yüzde</div>
                <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                  %{percentVal.toFixed(0)}
                </div>
              </div>
            </div>

            {/* Challenge Box */}
            <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 dark:border-blue-900/50 dark:bg-blue-950/20 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-blue-800 dark:text-blue-300">
                <Target className="h-4 w-4" />
                <span>Görev Modu (+20 XP)</span>
              </div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{fractionChallenge.label}</p>
              <div className="flex items-center gap-2">
                <button
                  onClick={checkFractionChallenge}
                  className="rounded-xl bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 text-xs font-bold text-white transition"
                >
                  Kontrol Et
                </button>
                <button
                  onClick={nextFractionChallenge}
                  className="rounded-xl border border-blue-300 bg-white px-3 py-1.5 text-xs font-bold text-blue-700 dark:border-blue-800 dark:bg-slate-800 dark:text-blue-300"
                >
                  Yeni Görev
                </button>
                {fractionSolved && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> Tamam!
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Visual Stage */}
          <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Görsel Kesir Modeli & Sayı Doğrusu
              </span>
              <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
                {fractionType}
              </span>
            </div>

            {/* Interactive Fraction Bar(s) */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-400">1. Bütün (Kesir Çubuğu):</div>
              <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${denominator}, minmax(0, 1fr))` }}>
                {Array.from({ length: denominator }).map((_, idx) => {
                  const filled = idx < safeNum;
                  return (
                    <div
                      key={idx}
                      className={`h-14 rounded-xl border-2 transition-colors flex items-center justify-center text-xs font-black tabular-nums ${
                        filled
                          ? 'border-blue-600 bg-blue-500 text-white'
                          : 'border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800'
                      }`}
                    >
                      1/{denominator}
                    </div>
                  );
                })}
              </div>

              {safeNum > denominator && (
                <>
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-400 pt-1">2. Bütün (Tamdan Artan Kısım):</div>
                  <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${denominator}, minmax(0, 1fr))` }}>
                    {Array.from({ length: denominator }).map((_, idx) => {
                      const filled = idx < safeNum - denominator;
                      return (
                        <div
                          key={idx}
                          className={`h-14 rounded-xl border-2 transition-colors flex items-center justify-center text-xs font-black tabular-nums ${
                            filled
                              ? 'border-indigo-600 bg-indigo-500 text-white'
                              : 'border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800'
                          }`}
                        >
                          1/{denominator}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Pie SVG + Number Line */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="sm:col-span-5 flex justify-center">
                <svg viewBox="0 0 140 140" className="w-36 h-36">
                  <circle cx="70" cy="70" r="56" fill="none" stroke="#cbd5e1" strokeWidth="2" />
                  {Array.from({ length: denominator }).map((_, idx) => {
                    if (denominator === 1) {
                      return (
                        <circle
                          key={idx}
                          cx="70"
                          cy="70"
                          r="55"
                          fill={safeNum >= 1 ? '#2563eb' : '#f1f5f9'}
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                      );
                    }
                    const startA = (idx / denominator) * 2 * Math.PI - Math.PI / 2;
                    const endA = ((idx + 1) / denominator) * 2 * Math.PI - Math.PI / 2;
                    const x1 = 70 + 55 * Math.cos(startA);
                    const y1 = 70 + 55 * Math.sin(startA);
                    const x2 = 70 + 55 * Math.cos(endA);
                    const y2 = 70 + 55 * Math.sin(endA);
                    const largeArc = endA - startA > Math.PI ? 1 : 0;
                    const filled = idx < Math.min(safeNum, denominator);
                    return (
                      <path
                        key={idx}
                        d={`M 70 70 L ${x1} ${y1} A 55 55 0 ${largeArc} 1 ${x2} ${y2} Z`}
                        fill={filled ? '#2563eb' : '#e2e8f0'}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                    );
                  })}
                </svg>
              </div>

              <div className="sm:col-span-7 space-y-2">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-300">Sayı Doğrusunda Konumu (0 – 2 Arası):</div>
                <div className="relative h-10 flex items-center">
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700" />
                  <div
                    className="absolute h-2 rounded-full bg-blue-600"
                    style={{ width: `${Math.min(100, (decimalVal / 2) * 100)}%` }}
                  />
                  <div
                    className="absolute -translate-x-1/2 flex flex-col items-center"
                    style={{ left: `${Math.min(100, (decimalVal / 2) * 100)}%` }}
                  >
                    <div className="h-4 w-4 rounded-full bg-rose-600 border-2 border-white shadow" />
                  </div>
                </div>
                <div className="flex justify-between text-[11px] font-bold text-slate-500 tabular-nums">
                  <span>0</span>
                  <span>0,5</span>
                  <span>1 Tam</span>
                  <span>1,5</span>
                  <span>2 Tam</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LAB 2: AÇI ÖLÇER (İLETKİ) LABORATUVARI                            */}
      {/* ================================================================= */}
      {activeLab === 'angles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-slate-900 dark:text-white">Açı Kontrolü</h2>
              <span className={`rounded-lg px-2.5 py-1 text-xs font-black ${angleInfo.badgeClass}`}>
                {angleInfo.name}
              </span>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-1.5 tabular-nums">
                <label className="text-slate-700 dark:text-slate-300">Açı Ölçüsü (Derece)</label>
                <span className="text-indigo-600 dark:text-indigo-400 font-black">{angleDeg}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            {/* Quick Presets */}
            <div>
              <div className="text-[11px] font-bold uppercase text-slate-400 mb-2">Hızlı Açı Türleri</div>
              <div className="flex flex-wrap gap-1.5 tabular-nums">
                {[30, 45, 90, 120, 150, 180, 270, 360].map((deg) => (
                  <button
                    key={deg}
                    onClick={() => setAngleDeg(deg)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold border transition ${
                      angleDeg === deg
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {deg}°
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50 space-y-1">
              <div className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                Maarif Modeli Sınıflandırma Kuralı:
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">{angleInfo.rule}</div>
            </div>

            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/20 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-800 dark:text-indigo-300">
                <Target className="h-4 w-4" />
                <span>İletki Ölçüm Görevi (+20 XP)</span>
              </div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                İletki üzerinde tam olarak <strong>{targetAngle}°</strong> lik açıyı ayarla!
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={checkAngleChallenge}
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  Açıyı Kontrol Et
                </button>
                <button
                  onClick={nextAngleChallenge}
                  className="rounded-xl border border-indigo-300 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 dark:border-indigo-800 dark:bg-slate-800 dark:text-indigo-300"
                >
                  Yeni Açı
                </button>
                {angleSolved && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> Ölçüldü!
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Interactive SVG Protractor Stage */}
          <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 flex flex-col items-center justify-center">
            <svg viewBox="0 0 360 320" className="w-full max-w-md">
              {/* Protractor outer circle */}
              <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#e2e8f0" strokeWidth="2" />
              <circle cx={cx} cy={cy} r={radius - 18} fill="none" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />

              {/* Degree ticks every 15 deg */}
              {Array.from({ length: 24 }).map((_, i) => {
                const deg = i * 15;
                const rad = (-deg * Math.PI) / 180;
                const x1 = cx + (radius - 8) * Math.cos(rad);
                const y1 = cy + (radius - 8) * Math.sin(rad);
                const x2 = cx + radius * Math.cos(rad);
                const y2 = cy + radius * Math.sin(rad);
                const lx = cx + (radius + 16) * Math.cos(rad);
                const ly = cy + (radius + 16) * Math.sin(rad);
                return (
                  <g key={deg}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#94a3b8" strokeWidth={deg % 90 === 0 ? '2.5' : '1.2'} />
                    {deg % 30 === 0 && (
                      <text
                        x={lx}
                        y={ly + 4}
                        textAnchor="middle"
                        className="fill-slate-500 text-[9px] font-bold"
                      >
                        {deg}°
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Angle sector fill */}
              {angleDeg > 0 && angleDeg < 360 && (
                <path
                  d={`M ${cx} ${cy} L ${cx + 52} ${cy} A 52 52 0 ${angleDeg > 180 ? 1 : 0} 0 ${
                    cx + 52 * Math.cos(angleRad)
                  } ${cy + 52 * Math.sin(angleRad)} Z`}
                  fill="rgba(79, 70, 229, 0.22)"
                  stroke="#4f46e5"
                  strokeWidth="2"
                />
              )}
              {angleDeg === 360 && (
                <circle cx={cx} cy={cy} r="52" fill="rgba(79, 70, 229, 0.22)" stroke="#4f46e5" strokeWidth="2" />
              )}

              {/* Fixed Base Ray [OA */}
              <line x1={cx} y1={cy} x2={cx + radius} y2={cy} stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx={cx + radius} cy={cy} r="4" fill="#0f172a" />

              {/* Rotatable Ray [OB */}
              <line x1={cx} y1={cy} x2={rayX} y2={rayY} stroke="#e11d48" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx={rayX} cy={rayY} r="6" fill="#e11d48" />

              {/* Vertex O */}
              <circle cx={cx} cy={cy} r="5.5" fill="#4f46e5" />
              <text x={cx - 12} y={cy + 18} className="fill-slate-700 text-xs font-black">
                O
              </text>
              <text x={cx + radius - 10} y={cy + 16} className="fill-slate-700 text-xs font-black">
                A
              </text>
            </svg>

            <div className="mt-2 text-center tabular-nums">
              <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                s(AÔB) = {angleDeg}°
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {angleInfo.name} • Kaydırıcıyı sürükleyerek açıyı değiştirebilirsin.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LAB 3: DİNAMOMETRE – KÜTLE & AĞIRLIK DENEY SİMÜLASYONU            */}
      {/* ================================================================= */}
      {activeLab === 'dynamometer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls */}
          <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-slate-900 dark:text-white">Deney Değişkenleri</h2>
              <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-black text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                G = m · g
              </span>
            </div>

            {/* Planet Toggle */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                Deney Ortamı (Gök Cismi)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(PLANETS) as PlanetKey[]).map((pKey) => (
                  <button
                    key={pKey}
                    onClick={() => setPlanet(pKey)}
                    className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition tabular-nums ${
                      planet === pKey
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    <div>{PLANETS[pKey].name}</div>
                    <div className="text-[10px] opacity-75">g = {PLANETS[pKey].g} N/kg</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Mass Slider */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1.5 tabular-nums">
                <label className="text-slate-700 dark:text-slate-300">Cismin Kütlesi (m)</label>
                <span className="text-emerald-600 dark:text-emerald-400 font-black">{massKg} kg</span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                step={0.5}
                value={massKg}
                onChange={(e) => setMassKg(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            {/* Dynamometer Limit */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1.5 tabular-nums">
                <label className="text-slate-700 dark:text-slate-300">Dinamometre Ölçüm Sınırı</label>
                <span className="text-slate-800 dark:text-white font-black">{dynamometerMaxN} N</span>
              </div>
              <input
                type="range"
                min={40}
                max={150}
                step={10}
                value={dynamometerMaxN}
                onChange={(e) => setDynamometerMaxN(Number(e.target.value))}
                className="w-full accent-slate-600"
              />
            </div>

            {/* Comparison Cards: Kütle vs Ağırlık */}
            <div className="grid grid-cols-2 gap-3 tabular-nums">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="text-[10px] font-bold uppercase text-slate-400">Kütle (Eşit Kollu Terazi)</div>
                <div className="text-xl font-black text-slate-900 dark:text-white mt-0.5">{massKg} kg</div>
                <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                  Evrenin her yerinde sabit!
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="text-[10px] font-bold uppercase text-slate-400">Ağırlık (Dinamometre)</div>
                <div className={`text-xl font-black mt-0.5 ${isOverLimit ? 'text-rose-600' : PLANETS[planet].accent}`}>
                  {weightN.toFixed(1)} N
                </div>
                <div className="text-[10px] text-slate-500">Yer çekimine göre değişir.</div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
              <Sparkles className="h-3.5 w-3.5 inline mr-1.5 text-amber-500" />
              <strong>Gözlem:</strong> {PLANETS[planet].note}
            </div>
          </div>

          {/* Animated Dynamometer SVG Stage */}
          <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 flex flex-col items-center justify-between space-y-4">
            <div className="w-full flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Canlı Dinamometre Düzeneği ({PLANETS[planet].name})
              </span>
              {isOverLimit && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-black text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Esneklik Sınırı Aşıldı! Yay Bozulabilir</span>
                </span>
              )}
            </div>

            <svg viewBox="0 0 260 320" className="w-64 h-72">
              {/* Top stand bar */}
              <rect x="65" y="10" width="130" height="10" rx="5" fill="#334155" />
              <circle cx="130" cy="24" r="5" fill="#64748b" />

              {/* Dynamometer Cylinder Body */}
              <rect
                x="105"
                y="30"
                width="50"
                height="185"
                rx="12"
                fill="#f8fafc"
                stroke={isOverLimit ? '#e11d48' : '#475569'}
                strokeWidth="3"
              />

              {/* Scale Ticks */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                const ty = 46 + ratio * 150;
                const tickVal = Math.round(ratio * dynamometerMaxN);
                return (
                  <g key={idx}>
                    <line x1="108" y1={ty} x2="120" y2={ty} stroke="#94a3b8" strokeWidth="1.5" />
                    <text x="162" y={ty + 3} className="fill-slate-500 text-[9px] font-bold">
                      {tickVal} N
                    </text>
                  </g>
                );
              })}

              {/* Dynamic Zig-Zag Spring */}
              {(() => {
                const topY = 38;
                const coils = 8;
                const seg = springHeight / coils;
                let d = `M 130 ${topY}`;
                for (let i = 0; i < coils; i++) {
                  const yMid = topY + i * seg + seg / 2;
                  const yEnd = topY + (i + 1) * seg;
                  const xOff = i % 2 === 0 ? 118 : 142;
                  d += ` L ${xOff} ${yMid} L 130 ${yEnd}`;
                }
                return (
                  <path
                    d={d}
                    fill="none"
                    stroke={isOverLimit ? '#e11d48' : '#059669'}
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                );
              })()}

              {/* Pointer & Hook */}
              <line
                x1="105"
                y1={38 + springHeight}
                x2="155"
                y2={38 + springHeight}
                stroke="#e11d48"
                strokeWidth="3"
              />
              <line
                x1="130"
                y1={38 + springHeight}
                x2="130"
                y2={58 + springHeight}
                stroke="#475569"
                strokeWidth="2.5"
              />

              {/* Hanging Mass Block */}
              <rect
                x="104"
                y={58 + springHeight}
                width="52"
                height="40"
                rx="8"
                fill="#0284c7"
              />
              <text
                x="130"
                y={82 + springHeight}
                textAnchor="middle"
                className="fill-white text-xs font-black"
              >
                {massKg} kg
              </text>
            </svg>

            <div className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-center text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300 tabular-nums">
              Okunan Değer: <strong>{weightN.toFixed(1)} Newton</strong> • Dinamometre yayındaki uzama uygulanan kuvvetle (ağırlıkla) doğru orantılıdır.
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LAB 4: 3D GÜNEŞ, DÜNYA VE AY SİMÜLASYONU (THREE.JS)               */}
      {/* ================================================================= */}
      {activeLab === 'solar3d' && (
        <div className="space-y-4">
          <SunEarthMoon3DLab />
          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 text-xs text-slate-700 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-slate-300 flex flex-wrap items-center justify-between gap-3">
            <div>
              <strong>Nasıl Kullanılır?</strong> Sahneyi fare veya parmakla sürükleyerek döndürebilir, yakınlaşabilir; Güneş, Dünya veya Ay’ın üzerine tıklayarak 5. Sınıf Maarif Modeli bilgilerini açabilirsin.
            </div>
            <button
              onClick={() => addXP(20, '3D Güneş-Dünya-Ay Gözlemi')}
              className="rounded-xl bg-amber-500 hover:bg-amber-600 px-3.5 py-1.5 text-xs font-black text-slate-950 transition shrink-0"
            >
              Gözlemi Tamamla (+20 XP)
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LAB 5: BASİT ELEKTRİK DEVRESİ & SÜRTÜNME KUVVETİ DENEYİ            */}
      {/* ================================================================= */}
      {activeLab === 'circuit_friction' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* SUB-LAB A: BASİT ELEKTRİK DEVRESİ */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Fen Bilimleri • Basit Elektrik Devresi
                </div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  Pil, Ampul ve Anahtar Parlaklık Deneyi
                </h2>
              </div>
              <button
                onClick={() => setSwitchClosed((s) => !s)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-black transition ${
                  switchClosed
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-rose-600 text-white hover:bg-rose-700'
                }`}
              >
                <Power className="h-3.5 w-3.5" />
                <span>{switchClosed ? 'Anahtar KAPALI (Açık Devre)' : 'Anahtar AÇIK (Akım Yok)'}</span>
              </button>
            </div>

            {/* Interactive SVG Circuit */}
            <div className="rounded-2xl border border-slate-200 bg-slate-950 p-4 flex flex-col items-center">
              <svg viewBox="0 0 360 200" className="w-full max-w-sm h-48">
                {/* Circuit Wire Loop */}
                <rect
                  x="45"
                  y="38"
                  width="270"
                  height="124"
                  rx="16"
                  fill="none"
                  stroke={switchClosed ? '#facc15' : '#475569'}
                  strokeWidth="4"
                />

                {/* Batteries at bottom wire */}
                {Array.from({ length: batteryCount }).map((_, idx) => {
                  const bx = 125 + idx * 36;
                  return (
                    <g key={idx}>
                      <rect x={bx} y="150" width="28" height="24" rx="4" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
                      <line x1={bx + 8} y1="154" x2={bx + 8} y2="170" stroke="#38bdf8" strokeWidth="3" />
                      <line x1={bx + 19} y1="157" x2={bx + 19} y2="167" stroke="#f43f5e" strokeWidth="2" />
                      <text x={bx + 14} y="187" textAnchor="middle" className="fill-slate-300 text-[9px] font-bold">
                        1.5V
                      </text>
                    </g>
                  );
                })}

                {/* Switch on left wire */}
                <rect x="33" y="80" width="24" height="40" fill="#0f172a" />
                <circle cx="45" cy="84" r="4" fill="#e2e8f0" />
                <circle cx="45" cy="116" r="4" fill="#e2e8f0" />
                <line
                  x1="45"
                  y1="116"
                  x2={switchClosed ? '45' : '64'}
                  y2={switchClosed ? '84' : '90'}
                  stroke={switchClosed ? '#22c55e' : '#f43f5e'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />

                {/* Bulbs along top wire */}
                {Array.from({ length: bulbCount }).map((_, idx) => {
                  const spacing = 220 / (bulbCount + 1);
                  const lx = 70 + spacing * (idx + 1);
                  const glowRadius = switchClosed ? 16 + brightnessRatio * 14 : 0;
                  return (
                    <g key={idx}>
                      {switchClosed && (
                        <circle
                          cx={lx}
                          cy="38"
                          r={glowRadius}
                          fill={`rgba(253, 224, 71, ${Math.min(0.65, 0.2 + brightnessRatio * 0.3)})`}
                        />
                      )}
                      <circle
                        cx={lx}
                        cy="38"
                        r="14"
                        fill={switchClosed ? '#fef08a' : '#334155'}
                        stroke={switchClosed ? '#eab308' : '#64748b'}
                        strokeWidth="2.5"
                      />
                      <path
                        d={`M ${lx - 5} 42 Q ${lx} 30 ${lx + 5} 42`}
                        fill="none"
                        stroke={switchClosed ? '#b45309' : '#94a3b8'}
                        strokeWidth="2"
                      />
                    </g>
                  );
                })}
              </svg>

              <div className="mt-2 flex items-center gap-4 text-xs font-bold text-slate-200 tabular-nums">
                <span>Toplam Gerilim: {circuitVoltage.toFixed(1)} V</span>
                <span>•</span>
                <span className={switchClosed ? 'text-amber-300' : 'text-rose-400'}>
                  Ampul Parlaklığı: %{brightnessPct}
                </span>
              </div>
            </div>

            {/* Circuit Sliders */}
            <div className="grid grid-cols-2 gap-4 tabular-nums">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-700 dark:text-slate-300">Pil Sayısı</span>
                  <span className="text-amber-600 font-black">{batteryCount} Pil</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={3}
                  value={batteryCount}
                  onChange={(e) => setBatteryCount(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-700 dark:text-slate-300">Ampul Sayısı</span>
                  <span className="text-indigo-600 font-black">{bulbCount} Ampul</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={3}
                  value={bulbCount}
                  onChange={(e) => setBulbCount(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-xs text-slate-600 dark:text-slate-300">
              <strong>Sonuç:</strong> Pil sayısı arttıkça parlaklık artar; seri bağlı ampul sayısı arttıkça her bir ampulün parlaklığı azalır!
            </div>
          </div>

          {/* SUB-LAB B: SÜRTÜNME KUVVETİ DENEYİ */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Fen Bilimleri • Kuvvet & Sürtünme
                </div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  Farklı Yüzeylerde Sürtünme Kuvveti Deneyi
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-black tabular-nums">
                <Gauge className="h-3.5 w-3.5 text-rose-500" />
                <span>{isMoving ? 'HAREKET EDİYOR' : 'DURUYOR'}</span>
              </span>
            </div>

            {/* Surface Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(Object.keys(SURFACES) as SurfaceKey[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setSurface(key)}
                  className={`rounded-xl border p-2 text-left text-xs font-bold transition ${
                    surface === key
                      ? 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                      : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <div className="truncate">{SURFACES[key].name}</div>
                  <div className="text-[10px] opacity-75 tabular-nums">μ = {SURFACES[key].mu}</div>
                </button>
              ))}
            </div>

            {/* Interactive Sliding Block Stage */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 p-4">
              <svg viewBox="0 0 360 150" className="w-full h-36">
                {/* Ground Surface */}
                <rect x="10" y="105" width="340" height="24" rx="6" fill={SURFACES[surface].color} stroke="#94a3b8" strokeWidth="1.5" />

                {/* Moving Box */}
                <g transform={`translate(${40 + boxPosX}, 53)`}>
                  <rect x="0" y="0" width="64" height="52" rx="8" fill="#0284c7" stroke="#0369a1" strokeWidth="2" />
                  <text x="32" y="31" textAnchor="middle" className="fill-white text-xs font-black">
                    {boxMassKg} kg
                  </text>

                  {/* Push Force Arrow (Right) */}
                  <line x1="64" y1="26" x2={74 + Math.min(45, pushForceN * 0.6)} y2="26" stroke="#16a34a" strokeWidth="4" />
                  <text x="76" y="16" className="fill-emerald-600 text-[10px] font-black">
                    F={pushForceN}N →
                  </text>

                  {/* Friction Force Arrow (Left) */}
                  <line
                    x1="0"
                    y1="44"
                    x2={-Math.min(40, maxStaticFriction * 0.6)}
                    y2="44"
                    stroke="#e11d48"
                    strokeWidth="4"
                  />
                  <text x="-4" y="38" textAnchor="end" className="fill-rose-600 text-[10px] font-black">
                    ← Fs={maxStaticFriction.toFixed(1)}N
                  </text>
                </g>
              </svg>

              <div className="grid grid-cols-3 gap-2 text-center text-xs pt-2 border-t border-slate-200 dark:border-slate-800 tabular-nums">
                <div>
                  <div className="text-[10px] text-slate-500 font-bold">İtme Kuvveti</div>
                  <div className="font-black text-emerald-600">{pushForceN} N</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 font-bold">Sürtünme Kuvveti</div>
                  <div className="font-black text-rose-600">{maxStaticFriction.toFixed(1)} N</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 font-bold">Net Kuvvet</div>
                  <div className="font-black text-indigo-600">{netForce.toFixed(1)} N</div>
                </div>
              </div>
            </div>

            {/* Sliders */}
            <div className="grid grid-cols-2 gap-4 tabular-nums">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-700 dark:text-slate-300">İtme Kuvveti</span>
                  <span className="text-emerald-600 font-black">{pushForceN} N</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={70}
                  value={pushForceN}
                  onChange={(e) => setPushForceN(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-700 dark:text-slate-300">Cisim Kütlesi</span>
                  <span className="text-sky-600 font-black">{boxMassKg} kg</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={boxMassKg}
                  onChange={(e) => setBoxMassKg(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-xs text-slate-600 dark:text-slate-300">
              <span>{SURFACES[surface].desc}</span>
              <button
                onClick={() => addXP(20, 'Sürtünme & Devre Deneyi')}
                className="shrink-0 rounded-xl bg-rose-600 hover:bg-rose-700 px-3 py-1.5 text-xs font-black text-white transition"
              >
                Deneyi Kaydet (+20 XP)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* LAB 6: 3D GEOMETRİK CİSİMLER & MADDENİN HALLERİ (THREE.JS)        */}
      {/* ================================================================= */}
      {activeLab === 'geometry3d' && (
        <div className="space-y-4">
          <Geometry3DAndMatterLab />
        </div>
      )}
    </div>
  );
};
