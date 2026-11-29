import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  CheckCircle2,
  Compass,
  MapPin,
  PenTool,
  RotateCcw,
  Search,
  Sparkles,
  Target,
} from 'lucide-react';

interface RegionInfo {
  id: string;
  name: string;
  color: string;
  hoverColor: string;
  landmarkCity: string;
  landmarkName: string;
  pinX: number;
  pinY: number;
  climate: string;
  economy: string;
  heritage: string;
  svgPath: string;
  labelX: number;
  labelY: number;
}

const TURKEY_REGIONS: RegionInfo[] = [
  {
    id: 'marmara',
    name: 'Marmara Bölgesi',
    color: '#38bdf8',
    hoverColor: '#0284c7',
    landmarkCity: 'İstanbul & Edirne',
    landmarkName: 'Tarihî Yarımada & Selimiye',
    pinX: 165,
    pinY: 72,
    climate: 'Geçiş iklimi (Karadeniz, Akdeniz ve karasal iklim etkileri birlikte görülür).',
    economy: 'Sanayi, ticaret, ulaşım, ayçiçeği ve çeltik (pirinç) tarımı.',
    heritage: 'Topkapı Sarayı, Ayasofya, Edirne Selimiye Camii ve Truva Antik Kenti.',
    svgPath: 'M 40,58 L 195,38 L 222,95 L 152,118 L 62,112 Z',
    labelX: 132,
    labelY: 84,
  },
  {
    id: 'ege',
    name: 'Ege Bölgesi',
    color: '#34d399',
    hoverColor: '#059669',
    landmarkCity: 'İzmir & Denizli',
    landmarkName: 'Efes Antik Kenti & Pamukkale',
    pinX: 96,
    pinY: 168,
    climate: 'Akdeniz iklimi: Yazları sıcak ve kurak, kışları ılık ve yağışlı.',
    economy: 'Zeytin, üzüm, incir tarımı, jeotermal enerji ve kıyı turizmi.',
    heritage: 'Efes Antik Kenti, Pamukkale Travertenleri, Pergamon (Bergama).',
    svgPath: 'M 55,114 L 152,118 L 176,178 L 122,235 L 54,218 Z',
    labelX: 108,
    labelY: 185,
  },
  {
    id: 'akdeniz',
    name: 'Akdeniz Bölgesi',
    color: '#fbbf24',
    hoverColor: '#d97706',
    landmarkCity: 'Antalya & Mersin',
    landmarkName: 'Aspendos & Caretta Sahilleri',
    pinX: 220,
    pinY: 235,
    climate: 'Akdeniz iklimi ve Toros Dağları yükseklerinde serin yayla havası.',
    economy: 'Seracılık, turunçgil (portakal, limon), muz üretimi ve turizm.',
    heritage: 'Aspendos Tiyatrosu, Patara Plajı, Cennet–Cehennem Obrukları.',
    svgPath: 'M 122,235 L 176,178 L 285,205 L 385,222 L 368,266 L 210,268 Z',
    labelX: 255,
    labelY: 238,
  },
  {
    id: 'ic-anadolu',
    name: 'İç Anadolu Bölgesi',
    color: '#fb923c',
    hoverColor: '#ea580c',
    landmarkCity: 'Ankara & Nevşehir',
    landmarkName: 'Anıtkabir & Kapadokya',
    pinX: 295,
    pinY: 145,
    climate: 'Karasal iklim: Yazları sıcak ve kurak, kışları soğuk ve kar yağışlı.',
    economy: 'Buğday, arpa, şeker pancarı tarımı, küçükbaş hayvancılık ve kamu hizmetleri.',
    heritage: 'Anıtkabir (Ankara), Kapadokya Peri Bacaları, Çatalhöyük (Konya), Mevlana Müzesi.',
    svgPath: 'M 152,118 L 222,95 L 375,102 L 408,162 L 385,222 L 285,205 L 176,178 Z',
    labelX: 280,
    labelY: 160,
  },
  {
    id: 'karadeniz',
    name: 'Karadeniz Bölgesi',
    color: '#22c55e',
    hoverColor: '#15803d',
    landmarkCity: 'Trabzon & Safranbolu',
    landmarkName: 'Sümela Manastırı & Yaylalar',
    pinX: 432,
    pinY: 64,
    climate: 'Her mevsim yağışlı ılıman Karadeniz iklimi; gür ormanlar.',
    economy: 'Fındık, çay, mısır tarımı, ormancılık, balıkçılık ve taş kömürü (Zonguldak).',
    heritage: 'Sümela Manastırı, Safranbolu Evleri, Hattuşaş (Çorum).',
    svgPath: 'M 195,38 L 365,36 L 545,42 L 560,92 L 375,102 L 222,95 Z',
    labelX: 375,
    labelY: 68,
  },
  {
    id: 'dogu-anadolu',
    name: 'Doğu Anadolu Bölgesi',
    color: '#a78bfa',
    hoverColor: '#7c3aed',
    landmarkCity: 'Erzurum & Van',
    landmarkName: 'İshak Paşa Sarayı & Van Gölü',
    pinX: 590,
    pinY: 135,
    climate: 'Sert karasal iklim: Kışları uzun ve çok soğuk, yazları kısa ve serin.',
    economy: 'Büyükbaş hayvancılık (mera), kayısı (Malatya) ve hidroelektrik enerji.',
    heritage: 'Nemrut Krater Gölü, Akdamar Adası, İshak Paşa Sarayı, Çifte Minareli Medrese.',
    svgPath: 'M 408,162 L 375,102 L 560,92 L 668,78 L 675,192 L 535,198 Z',
    labelX: 545,
    labelY: 145,
  },
  {
    id: 'guneydogu',
    name: 'Güneydoğu Anadolu',
    color: '#f472b6',
    hoverColor: '#db2777',
    landmarkCity: 'Şanlıurfa & Gaziantep',
    landmarkName: 'Göbeklitepe & Zeugma',
    pinX: 495,
    pinY: 228,
    climate: 'Karasal iklim (yazları çok sıcak ve kurak).',
    economy: 'Antep fıstığı, kırmızı mercimek, pamuk tarımı (GAP) ve gastronomi turizmi.',
    heritage: 'Göbeklitepe (Şanlıurfa), Zeugma Mozaik Müzesi, Hasankeyf, Mardin Taş Evleri.',
    svgPath: 'M 385,222 L 408,162 L 535,198 L 638,205 L 620,256 L 368,266 Z',
    labelX: 500,
    labelY: 234,
  },
];

interface MapHuntMission {
  id: string;
  clue: string;
  targetRegionId: string;
}

const MAP_MISSIONS: MapHuntMission[] = [
  {
    id: 'mh-1',
    clue: '12.000 yıllık Göbeklitepe ören yerinin bulunduğu ve Antep fıstığı üretimiyle ünlü bölgemize tıkla!',
    targetRegionId: 'guneydogu',
  },
  {
    id: 'mh-2',
    clue: 'Her mevsim yağış alan, ülkemizin çay ve fındık ihtiyacının büyük bölümünü karşılayan bölge hangisidir?',
    targetRegionId: 'karadeniz',
  },
  {
    id: 'mh-3',
    clue: 'Başkentimiz Ankara’nın, Peri Bacaları’nın (Kapadokya) ve tahıl ambarı Konya Ovası’nın yer aldığı bölgeye tıkla!',
    targetRegionId: 'ic-anadolu',
  },
  {
    id: 'mh-4',
    clue: 'Pamukkale Travertenleri ve Efes Antik Kenti ile zeytin-incir üretiminin kalbi olan bölge hangisidir?',
    targetRegionId: 'ege',
  },
  {
    id: 'mh-5',
    clue: 'Seracılık, turunçgil üretimi ve Toros Dağları ile Akdeniz kıyılarının yer aldığı bölgemizi bul!',
    targetRegionId: 'akdeniz',
  },
];

interface WordToken {
  text: string;
  isError?: boolean;
  correction?: string;
  rule?: string;
}

interface SpellingParagraph {
  id: string;
  title: string;
  tokens: WordToken[];
}

const SPELLING_PARAGRAPHS: SpellingParagraph[] = [
  {
    id: 'sp-1',
    title: 'Metin 1: Bilim Şenliği Hazırlığı (-de/-da ve Sözcük Yazımı)',
    tokens: [
      { text: 'Okulumuzdaki' },
      { text: 'bilim' },
      { text: 'şenliğine' },
      { text: 'herkez', isError: true, correction: 'herkes', rule: '"Herkes" kelimesi daima "s" harfiyle yazılır ("herkez" yanlıştır).' },
      { text: 'büyük' },
      { text: 'bir' },
      { text: 'heyecanla' },
      { text: 'hazırlandı.' },
      { text: 'Arda' },
      { text: 'da' },
      { text: 'güneş' },
      { text: 'enerjili' },
      { text: 'arabasını' },
      { text: 'masaya' },
      { text: 'koydu.' },
      { text: 'Ancak' },
      { text: 'elindeki' },
      { text: 'birşey', isError: true, correction: 'bir şey', rule: '"Şey" sözcüğü her zaman kendinden önceki kelimeden ayrı yazılır.' },
      { text: 'eksik' },
      { text: 'kalmıştı:' },
      { text: 'Pil' },
      { text: 'bağlantısını' },
      { text: 'yanlış', },
      { text: 'değil' },
      { text: 'ama' },
      { text: 'biraz' },
      { text: 'yanlız', isError: true, correction: 'yalnız', rule: '"Yalnız" kelimesi "yalın" kökünden gelir ("yanlız" yanlıştır).' },
      { text: 'bırakmıştı.' },
    ],
  },
  {
    id: 'sp-2',
    title: 'Metin 2: Hafta Sonu Müze Gezisi (-ki, Kesme İşareti & Büyük Harf)',
    tokens: [
      { text: 'Geçen' },
      { text: 'cumartesi', isError: true, correction: 'Cumartesi', rule: 'Belirli bir tarih veya gezi programında cümle vurgusunda gün/özel adlara dikkat; ayrıca "Ankaraya" yazımına da bak!' },
      { text: 'Ankaraya', isError: true, correction: 'Ankara’ya', rule: 'Özel isimlere getirilen çekim ekleri kesme işareti (’) ile ayrılır: Ankara’ya.' },
      { text: 'giden' },
      { text: 'sınıfımız' },
      { text: 'çok' },
      { text: 'eğlendi.' },
      { text: 'Öğretmenimiz' },
      { text: 'dediki', isError: true, correction: 'dedi ki', rule: 'Fiilden sonra gelen "ki" bağlaçtır ve daima ayrı yazılır: "dedi ki".' },
      { text: 'tarihî' },
      { text: 'eserleri' },
      { text: 'dikkatle' },
      { text: 'incelemeliyiz.' },
    ],
  },
  {
    id: 'sp-3',
    title: 'Metin 3: Kütüphane Kulübü (Bağlaç da/de & Sık Karıştırılanlar)',
    tokens: [
      { text: 'Kütüphanede' },
      { text: 'kitap' },
      { text: 'okumak' },
      { text: 'bizim' },
      { text: 'sınıfda', isError: true, correction: 'sınıfta', rule: 'Ünsüz benzeşmesi (fıstıkçı şahap) kuralı gereği "sınıfda" değil "sınıfta" yazılır.' },
      { text: 'çok' },
      { text: 'seviliyor.' },
      { text: 'Zeynep’de', isError: true, correction: 'Zeynep de', rule: 'Cümleden çıkarıldığında anlam bozulmayan "de/da" bağlaçtır, ayrı yazılır ve kesme konmaz.' },
      { text: 'her' },
      { text: 'hafta' },
      { text: 'yeni' },
      { text: 'bir' },
      { text: 'roman' },
      { text: 'ödünç' },
      { text: 'alıyor.' },
      { text: 'Böylece' },
      { text: 'birçok', },
      { text: 'kelimeyi' },
      { text: 'yanlış', },
      { text: 'yazmadan' },
      { text: 'öğreniyor,' },
      { text: 'hiçbir', },
      { text: 'zaman' },
      { text: 'eşofman', },
      { text: 'yerine' },
      { text: 'aşofman', isError: true, correction: 'eşofman', rule: 'Doğru yazılışı "eşofman"dır.' },
      { text: 'demiyor!' },
    ],
  },
];

export const TurkeyMapAndSpellingView: React.FC = () => {
  const { addXP, showToast } = useApp();
  const [activeTool, setActiveTool] = useState<'map' | 'spelling'>('map');

  // --- TOOL 1: TURKEY MAP ---
  const [selectedRegion, setSelectedRegion] = useState<RegionInfo>(TURKEY_REGIONS[3]);
  const [missionIdx, setMissionIdx] = useState(0);
  const [missionSolved, setMissionSolved] = useState(false);

  const currentMission = MAP_MISSIONS[missionIdx];

  const handleRegionClick = (region: RegionInfo) => {
    setSelectedRegion(region);
    if (!missionSolved && region.id === currentMission.targetRegionId) {
      setMissionSolved(true);
      addXP(20, `Türkiye Harita Avı (${region.name})`);
      showToast(`Doğru Bölge! ${region.name} görevini tamamladın (+20 XP)`, 'reward');
    }
  };

  // --- TOOL 2: SPELLING DETECTIVE ---
  const [paraIdx, setParaIdx] = useState(0);
  const [foundIndices, setFoundIndices] = useState<number[]>([]);
  const [lastFeedback, setLastFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const activePara = SPELLING_PARAGRAPHS[paraIdx];
  const totalErrors = activePara.tokens.filter((t) => t.isError).length;

  const handleTokenClick = (token: WordToken, idx: number) => {
    if (token.isError) {
      if (!foundIndices.includes(idx)) {
        const next = [...foundIndices, idx];
        setFoundIndices(next);
        setLastFeedback({
          ok: true,
          text: `Harika! "${token.text}" → Doğrusu: "${token.correction}". ${token.rule}`,
        });
        if (next.length === totalErrors) {
          addXP(25, 'Yazım & Noktalama Dedektifi');
          showToast('Metindeki bütün yazım yanlışlarını yakaladın (+25 XP)!', 'reward');
        }
      }
    } else {
      setLastFeedback({
        ok: false,
        text: `"${token.text}" doğru yazılmış! Şüpheli başka bir sözcüğe tıkla.`,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Sosyal Bilgiler & Türkçe İnteraktif Atölye
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                İnteraktif Türkiye Haritası & Yazım Dedektifi
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                7 coğrafi bölgemizin iklim, ekonomi ve kültürel mirasını harita üzerinden keşfet; ardından Türkçe paragraflardaki yazım hatalarını yakala.
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-2xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTool('map')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition ${
                activeTool === 'map'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Türkiye Haritası</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTool('spelling')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition ${
                activeTool === 'spelling'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <PenTool className="h-3.5 w-3.5" />
              <span>Yazım Dedektifi</span>
            </button>
          </div>
        </div>
      </div>

      {/* TOOL 1: INTERACTIVE TURKEY 7-REGION MAP */}
      {activeTool === 'map' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Interactive SVG Map */}
          <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-4">
            {/* Mission Bar */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-black text-emerald-700 dark:text-emerald-300">
                  <Target className="h-4 w-4" />
                  <span>Harita Avı Görevi (+20 XP)</span>
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{currentMission.clue}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMissionIdx((i) => (i + 1) % MAP_MISSIONS.length);
                  setMissionSolved(false);
                }}
                className="shrink-0 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-black text-white"
              >
                {missionSolved ? 'Yeni Görev →' : 'Soruyu Değiştir'}
              </button>
            </div>

            {/* Interactive SVG Map Canvas */}
            <div className="rounded-2xl border border-slate-200 bg-sky-50/70 p-3 dark:border-slate-800 dark:bg-slate-950">
              <svg viewBox="0 0 720 300" className="w-full h-auto select-none">
                <text x="360" y="22" textAnchor="middle" className="fill-sky-700/70 dark:fill-sky-400/60 text-[11px] font-black tracking-widest">
                  KARADENİZ
                </text>
                <text x="26" y="170" textAnchor="middle" transform="rotate(-90 26 170)" className="fill-sky-700/70 dark:fill-sky-400/60 text-[10px] font-black tracking-widest">
                  EGE DENİZİ
                </text>
                <text x="255" y="290" textAnchor="middle" className="fill-sky-700/70 dark:fill-sky-400/60 text-[11px] font-black tracking-widest">
                  AKDENİZ
                </text>

                {TURKEY_REGIONS.map((reg) => {
                  const isSelected = selectedRegion.id === reg.id;
                  return (
                    <g
                      key={reg.id}
                      onClick={() => handleRegionClick(reg)}
                      className="cursor-pointer transition-opacity"
                    >
                      <path
                        d={reg.svgPath}
                        fill={isSelected ? reg.hoverColor : reg.color}
                        stroke="#ffffff"
                        strokeWidth={isSelected ? 3.5 : 2}
                        opacity={isSelected ? 1 : 0.88}
                      />
                      <text
                        x={reg.labelX}
                        y={reg.labelY}
                        textAnchor="middle"
                        className="fill-slate-950 text-[10px] font-black pointer-events-none"
                      >
                        {reg.name.replace(' Bölgesi', '')}
                      </text>
                      {/* Landmark Pin */}
                      <circle
                        cx={reg.pinX}
                        cy={reg.pinY}
                        r={isSelected ? 7 : 5}
                        fill="#0f172a"
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {TURKEY_REGIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleRegionClick(r)}
                  className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                    selectedRegion.id === r.id
                      ? 'bg-slate-900 text-white dark:bg-emerald-600'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {r.name}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Region Knowledge Card */}
          <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Bölge Bilgi Kartı
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">{selectedRegion.name}</h2>
              </div>
              <span
                className="h-6 w-6 rounded-full border-2 border-white shadow-xs"
                style={{ backgroundColor: selectedRegion.color }}
              />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50 space-y-1">
              <div className="text-[11px] font-extrabold uppercase text-slate-400">Öne Çıkan Şehir & Miras</div>
              <div className="text-sm font-black text-slate-900 dark:text-white">
                {selectedRegion.landmarkCity} · {selectedRegion.landmarkName}
              </div>
            </div>

            <div className="space-y-3 text-xs leading-relaxed">
              <div className="rounded-2xl border border-slate-200 p-3.5 dark:border-slate-800">
                <div className="font-black text-sky-700 dark:text-sky-400 mb-1">İklim & Bitki Örtüsü</div>
                <div className="text-slate-700 dark:text-slate-300">{selectedRegion.climate}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 p-3.5 dark:border-slate-800">
                <div className="font-black text-amber-700 dark:text-amber-400 mb-1">Ekonomi & Tarım</div>
                <div className="text-slate-700 dark:text-slate-300">{selectedRegion.economy}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 p-3.5 dark:border-slate-800">
                <div className="font-black text-violet-700 dark:text-violet-400 mb-1">Ortak Kültürel Miras</div>
                <div className="text-slate-700 dark:text-slate-300">{selectedRegion.heritage}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOOL 2: TURKISH SPELLING & PUNCTUATION DETECTIVE */}
      {activeTool === 'spelling' && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-black text-amber-600 dark:text-amber-400">
                TDK Yazım Kuralları Dedektifi · Bulunan Hata: {foundIndices.length} / {totalErrors}
              </div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">{activePara.title}</h2>
            </div>

            <div className="flex items-center gap-2">
              {SPELLING_PARAGRAPHS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setParaIdx(idx);
                    setFoundIndices([]);
                    setLastFeedback(null);
                  }}
                  className={`rounded-xl px-3 py-1.5 text-xs font-black transition tabular-nums ${
                    paraIdx === idx
                      ? 'bg-amber-500 text-slate-950'
                      : 'border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  Metin {idx + 1}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setFoundIndices([]);
                  setLastFeedback(null);
                }}
                className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 dark:border-slate-700"
                title="Metni Sıfırla"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 text-base sm:text-lg leading-loose dark:border-slate-800 dark:bg-slate-800/40 flex flex-wrap gap-x-2 gap-y-2">
            {activePara.tokens.map((tok, idx) => {
              const caught = foundIndices.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleTokenClick(tok, idx)}
                  className={`rounded-lg px-1.5 py-0.5 font-semibold transition ${
                    caught
                      ? 'bg-emerald-100 text-emerald-800 line-through decoration-rose-500 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'hover:bg-amber-100 dark:hover:bg-amber-900/40 text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {caught ? (
                    <span>
                      {tok.text}{' '}
                      <span className="no-underline inline-block font-black text-emerald-700 dark:text-emerald-300">
                        [{tok.correction}]
                      </span>
                    </span>
                  ) : (
                    tok.text
                  )}
                </button>
              );
            })}
          </div>

          {lastFeedback && (
            <div
              className={`rounded-2xl border p-4 text-xs sm:text-sm font-semibold flex items-start gap-2.5 ${
                lastFeedback.ok
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200'
                  : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {lastFeedback.ok ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <Search className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
              )}
              <span>{lastFeedback.text}</span>
            </div>
          )}

          {foundIndices.length === totalErrors && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs font-bold text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-600" />
              <span>Tebrikler! Bu metindeki tüm yazım hatalarını başarıyla düzelttin.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
