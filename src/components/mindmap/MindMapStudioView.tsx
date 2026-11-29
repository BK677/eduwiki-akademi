import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { MAARIF_5_SUBJECTS } from '../../data/maarif5Data';
import { generateMindMapWithGemini, MindMapBranch } from '../../services/geminiService';
import {
  Network,
  Sparkles,
  Plus,
  Trash2,
  Download,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Edit3,
  Image as ImageIcon,
} from 'lucide-react';

interface CanvasNodePos {
  x: number;
  y: number;
}

const PRESET_MAPS: {
  id: string;
  subject: string;
  rootTitle: string;
  branches: MindMapBranch[];
}[] = [
  {
    id: 'preset_kesir',
    subject: 'Matematik',
    rootTitle: 'Kesirler & Ondalık',
    branches: [
      {
        id: 'b1',
        label: 'Kesir Çeşitleri',
        color: '#4f46e5',
        children: [
          { id: 'c1', label: 'Basit Kesir', detail: 'Payı paydasından küçük olan kesirlerdir (ör. 3/5).' },
          { id: 'c2', label: 'Bileşik Kesir', detail: 'Payı paydasına eşit veya büyük kesirlerdir (ör. 7/4).' },
          { id: 'c3', label: 'Tam Sayılı', detail: 'Bir tam sayı ve basit kesirden oluşur (ör. 2 1/3).' },
        ],
      },
      {
        id: 'b2',
        label: 'Denk Kesirler',
        color: '#e11d48',
        children: [
          { id: 'c4', label: 'Genişletme', detail: 'Pay ve paydayı aynı sayıyla çarparak denk kesir buluruz.' },
          { id: 'c5', label: 'Sadeleştirme', detail: 'Pay ve paydayı ortak bölenine bölerek sadeleştiririz.' },
        ],
      },
      {
        id: 'b3',
        label: 'Ondalık Gösterim',
        color: '#059669',
        children: [
          { id: 'c6', label: 'Payda 10, 100, 1000', detail: 'Kesri genişleterek ondalık virgül yazımına çeviririz.' },
          { id: 'c7', label: 'Basamak Adları', detail: 'Onda birler, yüzde birler, binde birler basamakları.' },
        ],
      },
      {
        id: 'b4',
        label: 'Yüzdeler (%)',
        color: '#d97706',
        children: [
          { id: 'c8', label: 'Paydası 100', detail: 'Örn. 3/4 = 75/100 = %75 olarak gösterilir.' },
          { id: 'c9', label: 'Karşılaştırma', detail: 'Kesir, ondalık ve yüzde biçimlerini aynı tipe çevir.' },
        ],
      },
    ],
  },
  {
    id: 'preset_uzay',
    subject: 'Fen Bilimleri',
    rootTitle: 'Güneş, Dünya ve Ay',
    branches: [
      {
        id: 'b1',
        label: 'Güneş’in Yapısı',
        color: '#d97706',
        children: [
          { id: 'c1', label: 'Yıldız Özelliği', detail: 'Küre şeklindedir, sıcak gazlardan oluşur ve ısı-ışık yayar.' },
          { id: 'c2', label: 'Güneş Lekeleri', detail: 'Yüzeyindeki çevresine göre daha soğuk koyu bölgelerdir.' },
        ],
      },
      {
        id: 'b2',
        label: 'Ay’ın Özellikleri',
        color: '#4f46e5',
        children: [
          { id: 'c3', label: 'Doğal Uydu', detail: 'Dünya’nın tek doğal uydusudur, ışık kaynağı değildir.' },
          { id: 'c4', label: 'Kraterler & Toz', detail: 'Çok ince atmosferi olduğu için meteor kraterleri korunur.' },
        ],
      },
      {
        id: 'b3',
        label: 'Ay’ın Evreleri',
        color: '#0284c7',
        children: [
          { id: 'c5', label: '4 Ana Evre', detail: 'Yeni Ay, İlk Dördün, Dolunay, Son Dördün (~7’şer gün).' },
          { id: 'c6', label: 'Döngü Süresi', detail: 'Tüm evrelerin tamamlanması yaklaşık 29.5 gün sürer.' },
        ],
      },
      {
        id: 'b4',
        label: 'Dönme & Dolanma',
        color: '#059669',
        children: [
          { id: 'c7', label: 'Saat Yönü Tersi', detail: 'Güneş, Dünya ve Ay batıdan doğuya döner/dolanır.' },
          { id: 'c8', label: 'Aynı Yüz', detail: 'Ay’ın dönme ve dolanma süresi eşit olduğu için hep aynı yüzünü görürüz.' },
        ],
      },
    ],
  },
  {
    id: 'preset_turkce',
    subject: 'Türkçe',
    rootTitle: 'Sözcükte Anlam',
    branches: [
      {
        id: 'b1',
        label: 'Anlam İlişkileri',
        color: '#e11d48',
        children: [
          { id: 'c1', label: 'Eş Anlamlı (Anlamdaş)', detail: 'Yazılışları farklı anlamları aynı: siyah - kara.' },
          { id: 'c2', label: 'Zıt (Karşıt) Anlam', detail: 'Anlamca birbirinin tersi: sıcak - soğuk.' },
          { id: 'c3', label: 'Eş Sesli (Sesteş)', detail: 'Yazılışı aynı anlamı farklı: yüz (sayı / çehre).' },
        ],
      },
      {
        id: 'b2',
        label: 'Anlam Türleri',
        color: '#4f46e5',
        children: [
          { id: 'c4', label: 'Gerçek Anlam', detail: 'Sözcüğün akla gelen ilk temel anlamıdır.' },
          { id: 'c5', label: 'Mecaz Anlam', detail: 'Gerçek anlamdan tamamen uzaklaşan yeni anlam.' },
          { id: 'c6', label: 'Terim Anlam', detail: 'Bilim, sanat veya meslek dalına özgü kavramlar (üçgen, nota).' },
        ],
      },
      {
        id: 'b3',
        label: 'Kalıplaşmış Sözler',
        color: '#059669',
        children: [
          { id: 'c7', label: 'Deyimler', detail: 'Genellikle mecazlı, durum anlatan söz grupları (etekleri zil çalmak).' },
          { id: 'c8', label: 'Atasözleri', detail: 'Öğüt veren, anonim ve kalıplaşmış cümleler.' },
        ],
      },
    ],
  },
];

const COLORS = ['#4f46e5', '#e11d48', '#059669', '#d97706', '#0284c7', '#7c3aed'];

function computeInitialPositions(branches: MindMapBranch[]): Record<string, CanvasNodePos> {
  const pos: Record<string, CanvasNodePos> = { root: { x: 520, y: 310 } };
  const count = Math.max(1, branches.length);
  branches.forEach((b, bIdx) => {
    const angle = (bIdx / count) * Math.PI * 2 - Math.PI / 2;
    const bx = 520 + Math.cos(angle) * 215;
    const by = 310 + Math.sin(angle) * 165;
    pos[b.id] = { x: bx, y: by };

    const cCount = Math.max(1, b.children.length);
    b.children.forEach((c, cIdx) => {
      const spread = 0.55;
      const cAngle = angle + (cIdx - (cCount - 1) / 2) * spread;
      const cx = bx + Math.cos(cAngle) * 165;
      const cy = by + Math.sin(cAngle) * 120;
      pos[c.id] = {
        x: Math.min(960, Math.max(85, cx)),
        y: Math.min(575, Math.max(45, cy)),
      };
    });
  });
  return pos;
}

export const MindMapStudioView: React.FC = () => {
  const { gradeLevel, selectedModel, addXP, showToast } = useApp();

  const [rootTitle, setRootTitle] = useState(PRESET_MAPS[0].rootTitle);
  const [branches, setBranches] = useState<MindMapBranch[]>(PRESET_MAPS[0].branches);
  const [positions, setPositions] = useState<Record<string, CanvasNodePos>>(() =>
    computeInitialPositions(PRESET_MAPS[0].branches)
  );
  const [zoom, setZoom] = useState(1);

  const [selectedNodeId, setSelectedNodeId] = useState<string>('root');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // AI prompt inputs
  const [aiSubject, setAiSubject] = useState('Matematik');
  const [aiTopic, setAiTopic] = useState('');
  const [aiSourceText, setAiSourceText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const loadPreset = (preset: (typeof PRESET_MAPS)[0]) => {
    setRootTitle(preset.rootTitle);
    const cloned: MindMapBranch[] = JSON.parse(JSON.stringify(preset.branches));
    setBranches(cloned);
    setPositions(computeInitialPositions(cloned));
    setSelectedNodeId('root');
  };

  const handleGenerateWithAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim()) return;
    setIsGenerating(true);
    try {
      const res = await generateMindMapWithGemini({
        topic: aiTopic.trim(),
        subject: aiSubject,
        sourceText: aiSourceText.trim(),
        gradeLevel,
        model: selectedModel,
      });
      setRootTitle(res.rootTitle || aiTopic.trim());
      setBranches(res.branches);
      setPositions(computeInitialPositions(res.branches));
      setSelectedNodeId('root');
      addXP(25, `Zihin Haritası Üretimi: ${res.rootTitle}`);
      showToast('Zihin haritası oluşturuldu! Düğümleri sürükleyip düzenleyebilirsin.', 'reward');
    } catch (err: any) {
      showToast(err?.message || 'Zihin haritası üretilemedi.', 'info');
    } finally {
      setIsGenerating(false);
    }
  };

  const getSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 520, y: 310 };
    const rect = svg.getBoundingClientRect();
    const scaleX = 1040 / rect.width;
    const scaleY = 620 / rect.height;
    return {
      x: Math.min(980, Math.max(60, (clientX - rect.left) * scaleX)),
      y: Math.min(585, Math.max(35, (clientY - rect.top) * scaleY)),
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingId) return;
    const pt = getSvgCoords(e.clientX, e.clientY);
    setPositions((prev) => ({ ...prev, [draggingId]: pt }));
  };

  const handlePointerUp = () => {
    setDraggingId(null);
  };

  const handleAddBranch = () => {
    const id = `b_${Date.now()}`;
    const color = COLORS[branches.length % COLORS.length];
    const newBranch: MindMapBranch = {
      id,
      label: 'Yeni Ana Dal',
      color,
      children: [
        { id: `c_${Date.now()}`, label: 'Alt Kavram', detail: 'Açıklamayı sağ panelden düzenleyebilirsiniz.' },
      ],
    };
    const next = [...branches, newBranch];
    setBranches(next);
    setPositions((prev) => ({
      ...prev,
      [id]: { x: 220 + (branches.length % 3) * 260, y: 120 + (branches.length % 2) * 340 },
      [newBranch.children[0].id]: { x: 140 + (branches.length % 3) * 260, y: 65 + (branches.length % 2) * 430 },
    }));
    setSelectedNodeId(id);
  };

  const handleAddChild = (branchId: string) => {
    const childId = `c_${Date.now()}`;
    const bPos = positions[branchId] || { x: 520, y: 310 };
    setBranches((prev) =>
      prev.map((b) =>
        b.id === branchId
          ? {
              ...b,
              children: [
                ...b.children,
                { id: childId, label: 'Yeni Alt Kavram', detail: 'Kısa kavram açıklaması.' },
              ],
            }
          : b
      )
    );
    setPositions((prev) => ({
      ...prev,
      [childId]: {
        x: Math.min(950, Math.max(90, bPos.x + (Math.random() - 0.5) * 180)),
        y: Math.min(570, Math.max(50, bPos.y + (Math.random() > 0.5 ? 95 : -95))),
      },
    }));
    setSelectedNodeId(childId);
  };

  const handleDeleteNode = (nodeId: string) => {
    if (nodeId === 'root') return;
    setBranches((prev) =>
      prev
        .filter((b) => b.id !== nodeId)
        .map((b) => ({ ...b, children: b.children.filter((c) => c.id !== nodeId) }))
    );
    setSelectedNodeId('root');
  };

  // Determine currently selected node metadata
  const selectedBranch = branches.find((b) => b.id === selectedNodeId);
  const selectedChildParent = branches.find((b) => b.children.some((c) => c.id === selectedNodeId));
  const selectedChild = selectedChildParent?.children.find((c) => c.id === selectedNodeId);

  const exportSVG = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgRef.current);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eduwiki_zihin_haritasi_${Date.now()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Zihin haritası SVG olarak indirildi!', 'success');
  };

  const exportPNG = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgRef.current);
    const img = new Image();
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1600;
      canvas.height = 954;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `eduwiki_zihin_haritasi_${Date.now()}.png`;
        a.click();
        showToast('Zihin haritası PNG olarak indirildi!', 'success');
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header & AI Generator Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Görsel Öğrenme Stüdyosu · Zihin Haritası &amp; Kavram Ağı
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <Network className="h-6 w-6 text-indigo-600" />
              <span>İnteraktif Zihin Haritası Oluşturucu</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Düğümleri sürükleyerek yeniden konumlandır, kavram ekle, yapay zekâyla yeni harita üret ve SVG/PNG olarak indir.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESET_MAPS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => loadPreset(p)}
                className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition"
              >
                {p.subject}: {p.rootTitle}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleGenerateWithAI} className="grid grid-cols-1 md:grid-cols-12 gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <select
            value={aiSubject}
            onChange={(e) => setAiSubject(e.target.value)}
            className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {MAARIF_5_SUBJECTS.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={aiTopic}
            onChange={(e) => setAiTopic(e.target.value)}
            placeholder="Konu adı yaz (Örn: Işığın Yayılması, Anadolu Medeniyetleri...)"
            required
            className="md:col-span-4 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <input
            type="text"
            value={aiSourceText}
            onChange={(e) => setAiSourceText(e.target.value)}
            placeholder="İsteğe bağlı ders notu özeti yapıştır..."
            className="md:col-span-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="submit"
            disabled={isGenerating || !aiTopic.trim()}
            className="md:col-span-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-4 py-2 text-xs font-bold text-white transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{isGenerating ? 'Üretiliyor...' : 'Yapay Zekâ ile Üret (+25 XP)'}</span>
          </button>
        </form>
      </div>

      {/* Main Interactive SVG Canvas + Node Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleAddBranch}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 hover:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-white dark:bg-indigo-600 dark:hover:bg-indigo-700"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Ana Dal Ekle</span>
              </button>
              <button
                type="button"
                onClick={() => setPositions(computeInitialPositions(branches))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Düzeni Sıfırla</span>
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(1))))}
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                title="Yakınlaştır"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.1).toFixed(1))))}
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                title="Uzaklaştır"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={exportPNG}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <ImageIcon className="h-3.5 w-3.5 text-emerald-600" />
                <span>PNG İndir</span>
              </button>
              <button
                type="button"
                onClick={exportSVG}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5 text-indigo-600" />
                <span>SVG İndir</span>
              </button>
            </div>
          </div>

          {/* Interactive SVG Stage */}
          <div className="overflow-auto bg-slate-50 dark:bg-slate-950 p-2">
            <svg
              ref={svgRef}
              viewBox="0 0 1040 620"
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
              className="w-full h-auto min-h-[420px] select-none touch-none transition-transform duration-150"
            >
              <defs>
                <pattern id="mindmap_grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1" fill="#cbd5e1" opacity="0.5" />
                </pattern>
              </defs>
              <rect width="1040" height="620" fill="#ffffff" rx="16" />
              <rect width="1040" height="620" fill="url(#mindmap_grid)" rx="16" />

              {/* Connections Root -> Branches */}
              {branches.map((b) => {
                const rPos = positions.root || { x: 520, y: 310 };
                const bPos = positions[b.id] || { x: 520, y: 150 };
                const midX = (rPos.x + bPos.x) / 2;
                return (
                  <g key={`links_${b.id}`}>
                    <path
                      d={`M ${rPos.x} ${rPos.y} Q ${midX} ${rPos.y}, ${bPos.x} ${bPos.y}`}
                      fill="none"
                      stroke={b.color}
                      strokeWidth={3.5}
                      strokeOpacity={0.65}
                    />
                    {b.children.map((c) => {
                      const cPos = positions[c.id] || { x: bPos.x + 120, y: bPos.y };
                      const cmX = (bPos.x + cPos.x) / 2;
                      return (
                        <path
                          key={`link_${c.id}`}
                          d={`M ${bPos.x} ${bPos.y} Q ${cmX} ${bPos.y}, ${cPos.x} ${cPos.y}`}
                          fill="none"
                          stroke={b.color}
                          strokeWidth={2}
                          strokeDasharray="5 3"
                          strokeOpacity={0.7}
                        />
                      );
                    })}
                  </g>
                );
              })}

              {/* Child Nodes */}
              {branches.map((b) =>
                b.children.map((c) => {
                  const pos = positions[c.id] || { x: 200, y: 200 };
                  const isSelected = selectedNodeId === c.id;
                  const labelText = c.label.length > 22 ? c.label.slice(0, 21) + '…' : c.label;
                  return (
                    <g
                      key={c.id}
                      transform={`translate(${pos.x}, ${pos.y})`}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setSelectedNodeId(c.id);
                        setDraggingId(c.id);
                      }}
                      className="cursor-grab active:cursor-grabbing"
                    >
                      <rect
                        x={-72}
                        y={-18}
                        width={144}
                        height={36}
                        rx={10}
                        fill="#f8fafc"
                        stroke={isSelected ? '#0f172a' : b.color}
                        strokeWidth={isSelected ? 2.5 : 1.5}
                      />
                      <text
                        x={0}
                        y={4}
                        textAnchor="middle"
                        fontSize={11}
                        fontWeight={700}
                        fill="#1e293b"
                        fontFamily="sans-serif"
                      >
                        {labelText}
                      </text>
                    </g>
                  );
                })
              )}

              {/* Branch Nodes */}
              {branches.map((b) => {
                const pos = positions[b.id] || { x: 300, y: 200 };
                const isSelected = selectedNodeId === b.id;
                const labelText = b.label.length > 20 ? b.label.slice(0, 19) + '…' : b.label;
                return (
                  <g
                    key={b.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelectedNodeId(b.id);
                      setDraggingId(b.id);
                    }}
                    className="cursor-grab active:cursor-grabbing"
                  >
                    <rect
                      x={-80}
                      y={-22}
                      width={160}
                      height={44}
                      rx={14}
                      fill={b.color}
                      stroke={isSelected ? '#0f172a' : '#ffffff'}
                      strokeWidth={isSelected ? 3 : 2}
                    />
                    <text
                      x={0}
                      y={5}
                      textAnchor="middle"
                      fontSize={12.5}
                      fontWeight={800}
                      fill="#ffffff"
                      fontFamily="sans-serif"
                    >
                      {labelText}
                    </text>
                  </g>
                );
              })}

              {/* Root Node */}
              {(() => {
                const pos = positions.root || { x: 520, y: 310 };
                const isSelected = selectedNodeId === 'root';
                const labelText = rootTitle.length > 24 ? rootTitle.slice(0, 23) + '…' : rootTitle;
                return (
                  <g
                    transform={`translate(${pos.x}, ${pos.y})`}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelectedNodeId('root');
                      setDraggingId('root');
                    }}
                    className="cursor-grab active:cursor-grabbing"
                  >
                    <rect
                      x={-98}
                      y={-28}
                      width={196}
                      height={56}
                      rx={20}
                      fill="#0f172a"
                      stroke={isSelected ? '#e11d48' : '#4f46e5'}
                      strokeWidth={3}
                    />
                    <text
                      x={0}
                      y={5}
                      textAnchor="middle"
                      fontSize={14}
                      fontWeight={800}
                      fill="#ffffff"
                      fontFamily="sans-serif"
                    >
                      {labelText}
                    </text>
                  </g>
                );
              })()}
            </svg>
          </div>
        </div>

        {/* Node Inspector & Editor */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Edit3 className="h-4 w-4 text-indigo-600" />
              <span>Seçili Düğüm Düzenleyici</span>
            </h2>
            {selectedNodeId !== 'root' && (
              <button
                type="button"
                onClick={() => handleDeleteNode(selectedNodeId)}
                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                title="Düğümü Sil"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>

          {selectedNodeId === 'root' && (
            <div className="space-y-3">
              <div className="text-xs font-semibold text-slate-500">Merkez Konu Başlığı</div>
              <input
                type="text"
                value={rootTitle}
                onChange={(e) => setRootTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="button"
                onClick={handleAddBranch}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Bu Konuya Yeni Ana Dal Ekle</span>
              </button>
            </div>
          )}

          {selectedBranch && (
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Ana Dal Başlığı</label>
                <input
                  type="text"
                  value={selectedBranch.label}
                  onChange={(e) =>
                    setBranches((prev) =>
                      prev.map((b) => (b.id === selectedBranch.id ? { ...b, label: e.target.value } : b))
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">Dal Rengi</label>
                <div className="flex gap-2">
                  {COLORS.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() =>
                        setBranches((prev) =>
                          prev.map((b) => (b.id === selectedBranch.id ? { ...b, color: col } : b))
                        )
                      }
                      style={{ backgroundColor: col }}
                      className={`h-7 w-7 rounded-lg transition ${
                        selectedBranch.color === col ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleAddChild(selectedBranch.id)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Alt Kavram Ekle</span>
              </button>
            </div>
          )}

          {selectedChild && selectedChildParent && (
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Alt Kavram Adı</label>
                <input
                  type="text"
                  value={selectedChild.label}
                  onChange={(e) =>
                    setBranches((prev) =>
                      prev.map((b) =>
                        b.id === selectedChildParent.id
                          ? {
                              ...b,
                              children: b.children.map((c) =>
                                c.id === selectedChild.id ? { ...c, label: e.target.value } : c
                              ),
                            }
                          : b
                      )
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1">Kavram Açıklaması / Detayı</label>
                <textarea
                  rows={4}
                  value={selectedChild.detail}
                  onChange={(e) =>
                    setBranches((prev) =>
                      prev.map((b) =>
                        b.id === selectedChildParent.id
                          ? {
                              ...b,
                              children: b.children.map((c) =>
                                c.id === selectedChild.id ? { ...c, detail: e.target.value } : c
                              ),
                            }
                          : b
                      )
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>
          )}

          {/* Quick Overview Tree */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="text-xs font-bold text-slate-500">Haritadaki Kavram Özeti</div>
            <div className="max-h-48 overflow-y-auto space-y-1.5 text-xs">
              {branches.map((b) => (
                <div key={b.id} className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => setSelectedNodeId(b.id)}
                    className="font-bold text-slate-800 dark:text-slate-200 hover:underline text-left"
                  >
                    {b.label} ({b.children.length})
                  </button>
                  <div className="pl-3 text-[11px] text-slate-500 dark:text-slate-400">
                    {b.children.map((c) => c.label).join(' · ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
