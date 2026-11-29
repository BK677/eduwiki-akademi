import React, { useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { runSqlQueryOnServer, SqlQueryResult } from '../../services/geminiService';
import {
  Database,
  BarChart2,
  Play,
  Plus,
  Trash2,
  Download,
  ArrowRight,
  Table2,
  PieChart,
  LineChart,
  Loader2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

type LabTab = 'sql' | 'charts';
type ChartKind = 'bar' | 'horizontal' | 'pie' | 'line';

interface DatasetRow {
  id: string;
  label: string;
  value: number;
}

const CHART_PALETTE = [
  '#4f46e5',
  '#0891b2',
  '#059669',
  '#d97706',
  '#e11d48',
  '#7c3aed',
  '#2563eb',
  '#0d9488',
];

const SCHEMA_TABLES = [
  {
    name: 'ogrenciler',
    columns: ['id', 'ad_soyad', 'sinif', 'kulup', 'gunluk_okuma_dk'],
  },
  {
    name: 'ders_notlari',
    columns: ['id', 'ogrenci_id', 'ders', 'yazili_1', 'yazili_2'],
  },
  {
    name: 'kitaplar',
    columns: ['id', 'baslik', 'kategori', 'sayfa_sayisi'],
  },
  {
    name: 'odunc_alma',
    columns: ['id', 'ogrenci_id', 'kitap_id', 'okuma_puani'],
  },
];

const PRESET_SQL_QUERIES = [
  {
    id: 'q_class_avg',
    title: 'Sınıflara Göre Ortalama Okuma (dk)',
    sql: `SELECT sinif, ROUND(AVG(gunluk_okuma_dk), 1) AS ortalama_dk
FROM ogrenciler
GROUP BY sinif
ORDER BY ortalama_dk DESC;`,
  },
  {
    id: 'q_subject_avg',
    title: 'Derslere Göre 2. Yazılı Ortalaması',
    sql: `SELECT ders, ROUND(AVG(yazili_2), 1) AS yazili_2_ort
FROM ders_notlari
GROUP BY ders
ORDER BY yazili_2_ort DESC;`,
  },
  {
    id: 'q_join_books',
    title: 'Öğrenci + Okuduğu Kitap (JOIN)',
    sql: `SELECT o.ad_soyad, o.sinif, k.baslik, oa.okuma_puani
FROM odunc_alma oa
JOIN ogrenciler o ON o.id = oa.ogrenci_id
JOIN kitaplar k ON k.id = oa.kitap_id
ORDER BY oa.okuma_puani DESC, o.ad_soyad ASC;`,
  },
  {
    id: 'q_club_count',
    title: 'Kulüplere Göre Öğrenci Sayısı',
    sql: `SELECT kulup, COUNT(*) AS ogrenci_sayisi
FROM ogrenciler
GROUP BY kulup
ORDER BY ogrenci_sayisi DESC;`,
  },
  {
    id: 'q_top_math',
    title: 'Matematik 90+ Alanlar',
    sql: `SELECT o.ad_soyad, o.sinif, d.yazili_1, d.yazili_2
FROM ders_notlari d
JOIN ogrenciler o ON o.id = d.ogrenci_id
WHERE d.ders = 'Matematik' AND d.yazili_2 >= 85
ORDER BY d.yazili_2 DESC;`,
  },
];

const PRESET_DATASETS: { id: string; title: string; unit: string; rows: Omit<DatasetRow, 'id'>[] }[] = [
  {
    id: 'ds_sports',
    title: '5/A Sınıfı Favori Sporlar',
    unit: 'Öğrenci',
    rows: [
      { label: 'Futbol', value: 12 },
      { label: 'Basketbol', value: 8 },
      { label: 'Voleybol', value: 10 },
      { label: 'Yüzme', value: 6 },
      { label: 'Masa Tenisi', value: 4 },
    ],
  },
  {
    id: 'ds_reading',
    title: 'Haftalık Okunan Sayfa',
    unit: 'Sayfa',
    rows: [
      { label: 'Pazartesi', value: 24 },
      { label: 'Salı', value: 32 },
      { label: 'Çarşamba', value: 28 },
      { label: 'Perşembe', value: 40 },
      { label: 'Cuma', value: 36 },
    ],
  },
  {
    id: 'ds_scores',
    title: 'Deneme Başarı Dağılımı',
    unit: 'Puan',
    rows: [
      { label: 'Matematik', value: 88 },
      { label: 'Fen Bilimleri', value: 92 },
      { label: 'Türkçe', value: 85 },
      { label: 'Sosyal', value: 90 },
      { label: 'İngilizce', value: 95 },
    ],
  },
];

export const DataSqlChartLab: React.FC = () => {
  const { addXP, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<LabTab>('sql');

  // --- SQL Lab State ---
  const [sqlCode, setSqlCode] = useState<string>(PRESET_SQL_QUERIES[0].sql);
  const [sqlResult, setSqlResult] = useState<SqlQueryResult | null>(null);
  const [isRunningSql, setIsRunningSql] = useState<boolean>(false);
  const [rewardedSqlOnce, setRewardedSqlOnce] = useState<boolean>(false);

  // --- Chart Studio State ---
  const [datasetTitle, setDatasetTitle] = useState<string>(PRESET_DATASETS[0].title);
  const [datasetUnit, setDatasetUnit] = useState<string>(PRESET_DATASETS[0].unit);
  const [rows, setRows] = useState<DatasetRow[]>(
    PRESET_DATASETS[0].rows.map((r, i) => ({ id: `row_${i}`, ...r }))
  );
  const [chartKind, setChartKind] = useState<ChartKind>('bar');
  const [newLabel, setNewLabel] = useState<string>('');
  const [newValue, setNewValue] = useState<string>('10');
  const svgRef = useRef<SVGSVGElement | null>(null);

  const handleRunSql = async () => {
    if (!sqlCode.trim()) return;
    setIsRunningSql(true);
    try {
      const result = await runSqlQueryOnServer(sqlCode);
      setSqlResult(result);
      if (!result.error && !rewardedSqlOnce) {
        setRewardedSqlOnce(true);
        addXP(20, 'SQL Veritabanı Laboratuvarı Sorgusu');
        showToast('SQL sorgusu başarıyla çalıştırıldı (+20 XP).', 'reward');
      }
    } catch (err: any) {
      setSqlResult({ error: err?.message || 'SQL sorgusu çalıştırılamadı.' });
    } finally {
      setIsRunningSql(false);
    }
  };

  // Detect if SQL output has a label column + numeric column so user can send it directly to Chart Studio
  const sqlChartablePairs = useMemo(() => {
    if (!sqlResult || !sqlResult.columns || !sqlResult.rows || sqlResult.rows.length === 0) {
      return null;
    }
    const cols = sqlResult.columns;
    if (cols.length < 2) return null;

    let numericColIdx = -1;
    for (let c = 0; c < cols.length; c++) {
      const allNumeric = sqlResult.rows.every((r) => typeof r[c] === 'number');
      if (allNumeric) {
        numericColIdx = c;
        break;
      }
    }
    if (numericColIdx === -1) return null;
    const labelColIdx = numericColIdx === 0 ? 1 : 0;

    return sqlResult.rows.slice(0, 12).map((r, idx) => ({
      id: `sql_r_${idx}`,
      label: String(r[labelColIdx] ?? `Satır ${idx + 1}`),
      value: Number(r[numericColIdx] ?? 0),
    }));
  }, [sqlResult]);

  const handleSendSqlToCharts = () => {
    if (!sqlChartablePairs || sqlChartablePairs.length === 0) return;
    setDatasetTitle('SQL Sorgu Sonucu Grafiği');
    setDatasetUnit(sqlResult?.columns?.[1] || 'Değer');
    setRows(sqlChartablePairs);
    setActiveTab('charts');
    showToast('SQL çıktısı Grafik Stüdyosuna aktarıldı!', 'success');
  };

  // --- Math Data Analysis Statistics ---
  const stats = useMemo(() => {
    if (rows.length === 0) {
      return { mean: 0, range: 0, median: 0, modeLabel: 'Yok', total: 0 };
    }
    const vals = rows.map((r) => Number(r.value) || 0);
    const total = vals.reduce((a, b) => a + b, 0);
    const mean = Number((total / vals.length).toFixed(2));
    const sorted = [...vals].sort((a, b) => a - b);
    const range = Number((sorted[sorted.length - 1] - sorted[0]).toFixed(2));

    const mid = Math.floor(sorted.length / 2);
    const median =
      sorted.length % 2 === 0
        ? Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(2))
        : sorted[mid];

    const freq = new Map<number, number>();
    let maxFreq = 0;
    for (const v of vals) {
      const next = (freq.get(v) || 0) + 1;
      freq.set(v, next);
      if (next > maxFreq) maxFreq = next;
    }
    const modeVals = Array.from(freq.entries())
      .filter(([, count]) => count === maxFreq)
      .map(([v]) => v);
    const modeLabel =
      maxFreq <= 1 ? 'Tekrarsız (Yok)' : modeVals.join(', ');

    return { mean, range, median, modeLabel, total: Number(total.toFixed(2)) };
  }, [rows]);

  const handleAddRow = () => {
    const clean = newLabel.trim();
    const num = Number(newValue);
    if (!clean || Number.isNaN(num)) return;
    setRows((prev) => [...prev, { id: `row_${Date.now()}`, label: clean, value: num }]);
    setNewLabel('');
    setNewValue('10');
  };

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgRef.current);
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eduwiki-grafik-${Date.now()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Grafik SVG formatında indirildi.', 'success');
  };

  const maxVal = Math.max(1, ...rows.map((r) => Math.max(0, r.value)));
  const totalPositive = Math.max(
    1,
    rows.reduce((sum, r) => sum + Math.max(0, r.value), 0)
  );

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-600 text-white shrink-0">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-900 dark:text-white">
                Veri, SQL & Grafik Laboratuvarı
              </h1>
              <span className="rounded-md bg-cyan-50 px-2 py-0.5 text-[11px] font-bold text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300">
                Gerçek SQLite 3 + İstatistik
              </span>
            </div>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              İzole SQLite veritabanında SELECT, JOIN ve GROUP BY sorguları çalıştırın; sonuçları anında sütun, daire veya çizgi grafiklere dönüştürün.
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('sql')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'sql'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Table2 className="h-3.5 w-3.5" />
            <span>SQL Veritabanı Laboratuvarı</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('charts')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              activeTab === 'charts'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <BarChart2 className="h-3.5 w-3.5" />
            <span>Matematik Veri & Grafik Stüdyosu</span>
          </button>
        </div>
      </div>

      {/* TAB 1: REAL SQLITE 3 SANDBOX */}
      {activeTab === 'sql' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Schema & Preset Queries */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-3">
              <div className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Hazır Okul Veritabanı Şeması (4 Tablo)
              </div>
              <div className="space-y-2.5">
                {SCHEMA_TABLES.map((tbl) => (
                  <div
                    key={tbl.name}
                    className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/70"
                  >
                    <div className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {tbl.name}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {tbl.columns.map((col) => (
                        <span
                          key={col}
                          className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-900 dark:text-slate-300"
                        >
                          {col}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-2.5">
              <div className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Örnek Sorgular (Tek Tıkla Yükle)
              </div>
              <div className="space-y-1.5">
                {PRESET_SQL_QUERIES.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setSqlCode(q.sql)}
                    className="w-full flex items-center justify-between rounded-xl bg-slate-50 hover:bg-indigo-50 px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:text-indigo-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-indigo-950/50 transition"
                  >
                    <span className="truncate pr-2">{q.title}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SQL Editor & Live Output Table */}
          <div className="lg:col-span-8 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  SQL Sorgu Editörü (SQLite 3 Bellek İçi)
                </span>
                <button
                  type="button"
                  onClick={handleRunSql}
                  disabled={isRunningSql}
                  className="flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition"
                >
                  {isRunningSql ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5 fill-white" />
                  )}
                  <span>{isRunningSql ? 'Çalıştırılıyor...' : 'Sorguyu Çalıştır (+20 XP)'}</span>
                </button>
              </div>

              <textarea
                value={sqlCode}
                onChange={(e) => setSqlCode(e.target.value)}
                rows={7}
                spellCheck={false}
                className="w-full rounded-xl border border-slate-200 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-300 outline-none focus:border-cyan-500 dark:border-slate-800"
                placeholder="SELECT * FROM ogrenciler;"
              />
            </div>

            {/* Result Area */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                  <span>Sorgu Çıktısı</span>
                  {sqlResult && !sqlResult.error && (
                    <span className="font-mono text-[11px] font-normal text-slate-500 tabular-nums">
                      {sqlResult.rowCount ?? 0} satır · {sqlResult.durationMs ?? 0} ms
                    </span>
                  )}
                </div>

                {sqlChartablePairs && (
                  <button
                    type="button"
                    onClick={handleSendSqlToCharts}
                    className="flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 text-xs font-bold text-white transition"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Sonucu Grafik Stüdyosuna Aktar</span>
                  </button>
                )}
              </div>

              {!sqlResult ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  Bir örnek sorgu seçin veya kendi SQL kodunuzu yazıp &ldquo;Sorguyu Çalıştır&rdquo; butonuna basın.
                </div>
              ) : sqlResult.error ? (
                <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span className="font-mono">{sqlResult.error}</span>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                        {(sqlResult.columns || []).map((col) => (
                          <th
                            key={col}
                            className="py-2 px-3 font-mono text-[11px] font-bold text-slate-600 dark:text-slate-300"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      {(sqlResult.rows || []).map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`py-2 px-3 ${
                                typeof cell === 'number'
                                  ? 'font-mono tabular-nums font-bold text-indigo-600 dark:text-indigo-400'
                                  : 'text-slate-800 dark:text-slate-200'
                              }`}
                            >
                              {cell === null ? 'NULL' : String(cell)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MATH DATA ANALYSIS & CHART STUDIO */}
      {activeTab === 'charts' && (
        <div className="space-y-6">
          {/* Statistical Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                Aritmetik Ortalama
              </div>
              <div className="mt-1 text-xl font-black font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                {stats.mean}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                Açıklık (Ranj)
              </div>
              <div className="mt-1 text-xl font-black font-mono tabular-nums text-cyan-600 dark:text-cyan-400">
                {stats.range}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                Ortanca (Medyan)
              </div>
              <div className="mt-1 text-xl font-black font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                {stats.median}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                Tepe Değer (Mod)
              </div>
              <div className="mt-1 text-base font-black font-mono tabular-nums text-amber-600 dark:text-amber-400 truncate">
                {stats.modeLabel}
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                Toplam ({datasetUnit})
              </div>
              <div className="mt-1 text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
                {stats.total}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Dataset Editor */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Hazır Veri Setleri
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_DATASETS.map((ds) => (
                    <button
                      key={ds.id}
                      type="button"
                      onClick={() => {
                        setDatasetTitle(ds.title);
                        setDatasetUnit(ds.unit);
                        setRows(ds.rows.map((r, i) => ({ id: `${ds.id}_${i}`, ...r })));
                      }}
                      className="rounded-lg bg-slate-100 hover:bg-indigo-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-indigo-950/50 transition"
                    >
                      {ds.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">
                    Grafik Başlığı
                  </label>
                  <input
                    type="text"
                    value={datasetTitle}
                    onChange={(e) => setDatasetTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">Birim</label>
                  <input
                    type="text"
                    value={datasetUnit}
                    onChange={(e) => setDatasetUnit(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              {/* Editable Rows */}
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {rows.map((r, idx) => (
                  <div key={r.id} className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-sm shrink-0"
                      style={{ backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length] }}
                    />
                    <input
                      type="text"
                      value={r.label}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((item) =>
                            item.id === r.id ? { ...item, label: e.target.value } : item
                          )
                        )
                      }
                      className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <input
                      type="number"
                      value={r.value}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((item) =>
                            item.id === r.id ? { ...item, value: Number(e.target.value) || 0 } : item
                          )
                        )
                      }
                      className="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-right font-mono text-xs font-bold tabular-nums text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setRows((prev) => prev.filter((item) => item.id !== r.id))}
                      disabled={rows.length <= 1}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 dark:hover:bg-rose-950/40"
                      title="Satırı Sil"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add Row */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <input
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Yeni kategori..."
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <input
                  type="number"
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  className="w-20 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-right font-mono text-xs font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="flex items-center gap-1 rounded-xl bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs font-bold text-white dark:bg-indigo-600"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Ekle</span>
                </button>
              </div>
            </div>

            {/* Right Interactive SVG Chart Renderer */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-black text-slate-900 dark:text-white">
                  {datasetTitle || 'Veri Grafiği'}
                </h2>
                <div className="flex items-center gap-1.5">
                  <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                    {(
                      [
                        { id: 'bar', label: 'Dikey', Icon: BarChart2 },
                        { id: 'horizontal', label: 'Yatay', Icon: Table2 },
                        { id: 'pie', label: 'Daire', Icon: PieChart },
                        { id: 'line', label: 'Çizgi', Icon: LineChart },
                      ] as const
                    ).map(({ id, label, Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setChartKind(id)}
                        className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                          chartKind === id
                            ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadSvg}
                    className="flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    title="SVG İndir"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>SVG</span>
                  </button>
                </div>
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  ref={svgRef}
                  viewBox="0 0 600 320"
                  className="w-full h-auto min-w-[460px] rounded-xl bg-slate-50/70 dark:bg-slate-950/60"
                >
                  {/* VERTICAL BAR CHART */}
                  {chartKind === 'bar' && (
                    <g>
                      {[0.25, 0.5, 0.75, 1].map((step) => {
                        const y = 260 - step * 210;
                        return (
                          <g key={step}>
                            <line
                              x1="50"
                              y1={y}
                              x2="575"
                              y2={y}
                              stroke="#cbd5e1"
                              strokeDasharray="4 4"
                              strokeWidth="1"
                            />
                            <text
                              x="42"
                              y={y + 4}
                              textAnchor="end"
                              fontSize="10"
                              fill="#64748b"
                              fontFamily="monospace"
                            >
                              {Math.round(maxVal * step)}
                            </text>
                          </g>
                        );
                      })}
                      <line x1="50" y1="260" x2="575" y2="260" stroke="#64748b" strokeWidth="1.5" />
                      {rows.map((r, idx) => {
                        const areaW = 510 / Math.max(1, rows.length);
                        const barW = Math.min(54, areaW * 0.62);
                        const x = 60 + idx * areaW + (areaW - barW) / 2;
                        const barH = Math.max(2, (Math.max(0, r.value) / maxVal) * 210);
                        const y = 260 - barH;
                        const color = CHART_PALETTE[idx % CHART_PALETTE.length];
                        return (
                          <g key={r.id}>
                            <rect x={x} y={y} width={barW} height={barH} rx="6" fill={color} />
                            <text
                              x={x + barW / 2}
                              y={y - 6}
                              textAnchor="middle"
                              fontSize="11"
                              fontWeight="bold"
                              fill="#334155"
                              fontFamily="monospace"
                            >
                              {r.value}
                            </text>
                            <text
                              x={x + barW / 2}
                              y="282"
                              textAnchor="middle"
                              fontSize="11"
                              fontWeight="600"
                              fill="#475569"
                            >
                              {r.label.length > 12 ? `${r.label.slice(0, 11)}…` : r.label}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  )}

                  {/* HORIZONTAL BAR CHART */}
                  {chartKind === 'horizontal' && (
                    <g>
                      {rows.slice(0, 8).map((r, idx) => {
                        const rowH = Math.min(34, 260 / Math.max(1, Math.min(8, rows.length)));
                        const y = 24 + idx * (rowH + 6);
                        const barW = Math.max(4, (Math.max(0, r.value) / maxVal) * 380);
                        const color = CHART_PALETTE[idx % CHART_PALETTE.length];
                        return (
                          <g key={r.id}>
                            <text
                              x="130"
                              y={y + rowH / 2 + 4}
                              textAnchor="end"
                              fontSize="11"
                              fontWeight="600"
                              fill="#475569"
                            >
                              {r.label.length > 16 ? `${r.label.slice(0, 15)}…` : r.label}
                            </text>
                            <rect x="140" y={y + 3} width={barW} height={rowH - 6} rx="6" fill={color} />
                            <text
                              x={148 + barW}
                              y={y + rowH / 2 + 4}
                              fontSize="11"
                              fontWeight="bold"
                              fill="#334155"
                              fontFamily="monospace"
                            >
                              {r.value}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  )}

                  {/* PIE / CIRCLE CHART */}
                  {chartKind === 'pie' && (
                    <g>
                      {(() => {
                        const cx = 185;
                        const cy = 160;
                        const r = 108;
                        let startAngle = -Math.PI / 2;
                        return rows.map((row, idx) => {
                          const val = Math.max(0, row.value);
                          const sliceAngle = (val / totalPositive) * Math.PI * 2;
                          const endAngle = startAngle + sliceAngle;
                          const x1 = cx + r * Math.cos(startAngle);
                          const y1 = cy + r * Math.sin(startAngle);
                          const x2 = cx + r * Math.cos(endAngle);
                          const y2 = cy + r * Math.sin(endAngle);
                          const largeArc = sliceAngle > Math.PI ? 1 : 0;
                          const color = CHART_PALETTE[idx % CHART_PALETTE.length];
                          const pathD =
                            rows.length === 1 || val === totalPositive
                              ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`
                              : `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
                          const pct = Math.round((val / totalPositive) * 100);
                          startAngle = endAngle;
                          return (
                            <g key={row.id}>
                              <path d={pathD} fill={color} stroke="#ffffff" strokeWidth="2" />
                              <rect
                                x="335"
                                y={42 + idx * 28}
                                width="12"
                                height="12"
                                rx="3"
                                fill={color}
                              />
                              <text
                                x="355"
                                y={52 + idx * 28}
                                fontSize="11"
                                fontWeight="600"
                                fill="#334155"
                              >
                                {row.label}: {row.value} (%{pct})
                              </text>
                            </g>
                          );
                        });
                      })()}
                    </g>
                  )}

                  {/* LINE CHART */}
                  {chartKind === 'line' && (
                    <g>
                      {[0.25, 0.5, 0.75, 1].map((step) => {
                        const y = 260 - step * 210;
                        return (
                          <g key={step}>
                            <line
                              x1="50"
                              y1={y}
                              x2="570"
                              y2={y}
                              stroke="#cbd5e1"
                              strokeDasharray="4 4"
                              strokeWidth="1"
                            />
                            <text
                              x="42"
                              y={y + 4}
                              textAnchor="end"
                              fontSize="10"
                              fill="#64748b"
                              fontFamily="monospace"
                            >
                              {Math.round(maxVal * step)}
                            </text>
                          </g>
                        );
                      })}
                      <line x1="50" y1="260" x2="570" y2="260" stroke="#64748b" strokeWidth="1.5" />
                      {(() => {
                        const pts = rows.map((r, idx) => {
                          const x =
                            rows.length === 1
                              ? 310
                              : 70 + (idx * 470) / Math.max(1, rows.length - 1);
                          const y = 260 - (Math.max(0, r.value) / maxVal) * 210;
                          return { x, y, r, idx };
                        });
                        const polyline = pts.map((p) => `${p.x},${p.y}`).join(' ');
                        return (
                          <>
                            <polyline
                              fill="none"
                              stroke="#4f46e5"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              points={polyline}
                            />
                            {pts.map((p) => (
                              <g key={p.r.id}>
                                <circle
                                  cx={p.x}
                                  cy={p.y}
                                  r="6"
                                  fill="#ffffff"
                                  stroke="#4f46e5"
                                  strokeWidth="3"
                                />
                                <text
                                  x={p.x}
                                  y={p.y - 11}
                                  textAnchor="middle"
                                  fontSize="11"
                                  fontWeight="bold"
                                  fill="#1e293b"
                                  fontFamily="monospace"
                                >
                                  {p.r.value}
                                </text>
                                <text
                                  x={p.x}
                                  y="282"
                                  textAnchor="middle"
                                  fontSize="11"
                                  fontWeight="600"
                                  fill="#475569"
                                >
                                  {p.r.label.length > 10 ? `${p.r.label.slice(0, 9)}…` : p.r.label}
                                </text>
                              </g>
                            ))}
                          </>
                        );
                      })()}
                    </g>
                  )}
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
