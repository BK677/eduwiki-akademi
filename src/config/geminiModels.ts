export type AIModelType =
  | 'gemini-3.5-flash'
  | 'gemini-3.6-flash'
  | 'gemini-3.7-flash'
  | 'gemini-3.8-flash'
  | 'gemini-3.5-flash-lite'
  | 'gemini-3.1-flash-lite'
  | 'gemini-4-hydrogen';

export interface GeminiModelInfo {
  id: AIModelType;
  name: string;
  shortLabel: string;
  description: string;
  tier: string;
  recommended?: boolean;
}

export const DEFAULT_GEMINI_MODEL: AIModelType = 'gemini-3.5-flash';

export const WORKING_GEMINI_MODELS: GeminiModelInfo[] = [
  {
    id: 'gemini-3.5-flash',
    name: 'Gemini 3.5 Flash',
    shortLabel: '3.5 Flash',
    description: 'Günlük konu anlatımı, test üretimi ve soru çözümü için en kararlı ve hızlı seçenek.',
    tier: 'Önerilen',
    recommended: true,
  },
  {
    id: 'gemini-3.6-flash',
    name: 'Gemini 3.6 Flash',
    shortLabel: '3.6 Flash',
    description: 'Adım adım problem çözümünde ve yapılandırılmış çalışma planlarında güçlü denge.',
    tier: 'Dengeli',
  },
  {
    id: 'gemini-3.7-flash',
    name: 'Gemini 3.7 Flash',
    shortLabel: '3.7 Flash',
    description: 'Uzun paragraf soruları, özet çıkarma ve çok yönlü konu anlatımları için yüksek doğruluk.',
    tier: 'Gelişmiş',
  },
  {
    id: 'gemini-3.8-flash',
    name: 'Gemini 3.8 Flash',
    shortLabel: '3.8 Flash',
    description: 'Yeni nesil Flash serisi; karmaşık sorular ve kodlama açıklamaları için yüksek akıl yürütme.',
    tier: 'Yüksek Performans',
  },
  {
    id: 'gemini-3.5-flash-lite',
    name: 'Gemini 3.5 Flash Lite',
    shortLabel: '3.5 Lite',
    description: 'Hızlı tekrarlar, kısa hatırlatmalar ve düşük gecikmeli sesli çalışma oturumları için.',
    tier: 'Hızlı',
  },
  {
    id: 'gemini-3.1-flash-lite',
    name: 'Gemini 3.1 Flash Lite',
    shortLabel: '3.1 Lite',
    description: 'En hafif model; anlık bilgi kartı ve kısa yanıtlar için yüksek yanıt hızı sunar.',
    tier: 'Ultra Hafif',
  },
  {
    id: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    shortLabel: '4 Hydrogen',
    description: 'Yeni nesil derin akıl yürütme; ileri düzey LGS/YKS ve algoritma analizleri için.',
    tier: 'Yeni Nesil',
  },
];

export const isValidGeminiModel = (value: unknown): value is AIModelType =>
  typeof value === 'string' && WORKING_GEMINI_MODELS.some((m) => m.id === value);

export const getGeminiModelInfo = (modelId: AIModelType): GeminiModelInfo =>
  WORKING_GEMINI_MODELS.find((m) => m.id === modelId) || WORKING_GEMINI_MODELS[0];
