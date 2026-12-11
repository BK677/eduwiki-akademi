import { AIModelType } from '../types';

export interface GeminiModelInfo {
  id: AIModelType;
  name: string;
  short: string;
  badge: string;
  desc: string;
}

export const DEFAULT_GEMINI_MODEL: AIModelType = 'gemini-3.5-flash';

export const WORKING_GEMINI_MODELS: GeminiModelInfo[] = [
  {
    id: 'gemini-3.5-flash',
    name: 'Gemini 3.5 Flash',
    short: '3.5 Flash',
    badge: 'Önerilen • En Kararlı',
    desc: 'Yüksek kararlılık ve hızlı yanıt süresiyle ders anlatımı, test ve özet üretimi için birincil model.',
  },
  {
    id: 'gemini-3.8-flash',
    name: 'Gemini 3.8 Flash',
    short: '3.8 Flash',
    badge: 'Yeni Nesil 3.8',
    desc: 'Genel derslik, problem çözme, tahta notu çıkarma ve doğal Türkçe anlatım için gelişmiş 3.8 serisi.',
  },
  {
    id: 'gemini-3.7-flash',
    name: 'Gemini 3.7 Flash',
    short: '3.7 Flash',
    badge: 'Dengeli 3.7',
    desc: 'Matematik, fen bilimleri ve yapılandırılmış açık uçlu soru analizleri için dengeli performans.',
  },
  {
    id: 'gemini-3.6-flash',
    name: 'Gemini 3.6 Flash',
    short: '3.6 Flash',
    badge: 'Hızlı 3.6',
    desc: 'Düşük gecikmeli konu özeti, kod açıklama ve interaktif ders sohbetleri.',
  },
  {
    id: 'gemini-3.5-flash-lite',
    name: 'Gemini 3.5 Flash Lite',
    short: '3.5 Lite',
    badge: 'Ultra Hızlı Lite',
    desc: 'Anlık bilgi kartları, hızlı tekrar ve düşük gecikmeli sesli yanıtlar için hafif motor.',
  },
  {
    id: 'gemini-3.1-flash-lite',
    name: 'Gemini 3.1 Flash Lite',
    short: '3.1 Lite',
    badge: 'Hafif & Hızlı',
    desc: 'En düşük gecikme ve seri soru-cevap pratikleri için optimize edilmiş hafif model.',
  },
  {
    id: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    short: '4 Hydrogen',
    badge: 'Gemini 4 Serisi',
    desc: 'Yeni nesil Gemini 4 akıl yürütme motoru (yoğunlukta otomatik Flash yedekli).',
  },
];

export function getGeminiModelInfo(modelId?: string): GeminiModelInfo {
  return (
    WORKING_GEMINI_MODELS.find((m) => m.id === modelId) ||
    WORKING_GEMINI_MODELS[0]
  );
}
