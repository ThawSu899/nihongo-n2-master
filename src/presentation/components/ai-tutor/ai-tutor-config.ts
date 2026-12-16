import React from 'react';
import {
  HelpCircle,
  BookOpen,
  Languages,
  FileText,
  GraduationCap,
  PenTool,
  TrendingUp,
} from 'lucide-react';
import { AITutorProvider, TutorMode } from '../../../../server/gemini-tutor-service';
import { APP_STORAGE_KEYS, safeReadJson, safeWriteJson } from '../../../services/storage';

export const AI_TUTOR_CHATLIST_STORAGE_KEY = APP_STORAGE_KEYS.AI_TUTOR_CHATLIST;
export const AI_TUTOR_KEYPANEL_STORAGE_KEY = APP_STORAGE_KEYS.AI_TUTOR_KEYPANEL;
export const AI_TUTOR_ACTIVE_SESSION_STORAGE_KEY = APP_STORAGE_KEYS.AI_TUTOR_ACTIVE_SESSION;
export const AI_TUTOR_FREEMODEL_STORAGE_KEY = APP_STORAGE_KEYS.AI_TUTOR_FREEMODEL;

export interface StoredFreeModelConfig {
  provider: AITutorProvider;
  apiKey: string;
  modelId: string;
  customEndpoint?: string;
}

export function loadStoredFreeModelConfig(): StoredFreeModelConfig {
  const parsed = safeReadJson<Partial<StoredFreeModelConfig> | null>(
    AI_TUTOR_FREEMODEL_STORAGE_KEY,
    null
  );
  return {
    provider: parsed?.provider === 'freemodel' ? 'freemodel' : 'gemini',
    apiKey: typeof parsed?.apiKey === 'string' ? parsed.apiKey : '',
    modelId: typeof parsed?.modelId === 'string' ? parsed.modelId : '',
    customEndpoint: typeof parsed?.customEndpoint === 'string' ? parsed.customEndpoint : '',
  };
}

export function saveStoredFreeModelConfig(config: StoredFreeModelConfig): void {
  safeWriteJson(AI_TUTOR_FREEMODEL_STORAGE_KEY, config);
}

export const MODE_DEFINITIONS: Array<{
  id: TutorMode;
  nameEn: string;
  nameMy: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}> = [
  {
    id: 'ask',
    nameEn: 'Ask AI',
    nameMy: 'အထွေထွေ မေးမြန်းမည်',
    icon: HelpCircle,
    description: 'Ask any Japanese language or JLPT preparation question.',
  },
  {
    id: 'grammar',
    nameEn: 'Grammar Tutor',
    nameMy: 'သဒ္ဒါလမ်းညွှန်',
    icon: BookOpen,
    description: 'Deep dive into grammar meaning, formation, nuance, and comparisons.',
  },
  {
    id: 'vocabulary',
    nameEn: 'Vocabulary Tutor',
    nameMy: 'ဝေါဟာရလမ်းညွှန်',
    icon: Languages,
    description: 'Explore word meanings, readings, collocations, and example sentences.',
  },
  {
    id: 'kanji',
    nameEn: 'Kanji Tutor',
    nameMy: 'ခန်းဂျီးလမ်းညွှန်',
    icon: FileText,
    description: 'Study Onyomi, Kunyomi, stroke orders, radicals, and compound words.',
  },
  {
    id: 'quiz',
    nameEn: 'Interactive Quiz',
    nameMy: 'ဉာဏ်စမ်းစစ်ဆေးမှု',
    icon: GraduationCap,
    description: 'Step-by-step interactive questions with hints and detailed feedback.',
  },
  {
    id: 'correction',
    nameEn: 'Sentence Correction',
    nameMy: 'စာကြောင်း ပြင်ဆင်မည်',
    icon: PenTool,
    description: 'Submit Japanese sentences for grammatical and naturalness review.',
  },
  {
    id: 'learning',
    nameEn: 'My Learning Advisor',
    nameMy: 'ကိုယ်ပိုင် လမ်းညွှန် (AI 分析)',
    icon: TrendingUp,
    description: 'Personalized AI tutor analyzing your real weaknesses, mistakes, and study plan.',
  },
];
