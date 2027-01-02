import 'fake-indexeddb/auto';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import kaiwaSupplementJson from '../content/supplements/kaiwa-scenarios.json';
import grammarDrillsJson from '../content/supplements/grammar-contrast-drills.json';
import { BEGINNER_SHADOWING_SCENARIOS } from '../src/domain/curriculum/n5-shadowing-dialogues';
import { LessonPack, UserProfile } from '../src/domain/models/types';
import {
  KAIWA_SUPPLEMENT_SCENARIOS,
  ShadowingPracticeScreen,
} from '../src/presentation/components/ShadowingPracticeScreen';
import {
  CRAM_QUESTION_BANK,
  GrammarCramLab,
  SUPPLEMENT_GRAMMAR_DRILLS,
} from '../src/presentation/components/GrammarCramLab';
import { GlobalShortcutProvider } from '../src/presentation/context/GlobalShortcutContext';

const HAS_MYANMAR = /[\u1000-\u104F]/;
const HAS_ZAWGYI = /[\u1060-\u1097]/;

const mockProfile: UserProfile = {
  name: 'Learner',
  level: 'N3',
  currentLessonId: 'n3.l01',
  dailyTargetMinutes: 90,
  dayRolloverHour: 4,
  showRomaji: false,
  furiganaMode: 'always',
  explanationLang: 'my',
  targetRetention: 0.9,
  dailyNewCap: 30,
  dailyReviewCap: 200,
  notificationSettings: {
    inApp: true,
    browser: false,
    calendarPopup: false,
    quietHoursStart: '22:00',
    quietHoursEnd: '07:00',
  },
};

const mockPack = {
  id: 'n4.l01',
  level: 'N4',
  module: 1,
  number: 1,
  title: 'Mock N4 Lesson',
  description: 'Mock pack for shadowing render test',
  status: 'published',
  masteryThresholds: { vocab: 0.9, kanji: 0.85, grammar: 0.85, reading: 0.8, listening: 0.8, overall: 0.85 },
  vocabularies: [],
  kanjis: [],
  grammars: [],
  sentences: [],
  reading: {
    id: 'n4.l01.r01',
    lessonId: 'n4.l01',
    title: 'Reading',
    level: 'N4',
    text: 'テスト',
    kanaText: 'テスト',
    translation: 'Test',
    questionIds: [],
    difficulty: 1,
    glossary: [],
    prov: { source: 'human', license: 'CC', status: 'native_verified', updatedAt: '2026-01-01', rev: 1 },
  },
  listening: {
    id: 'n4.l01.list01',
    lessonId: 'n4.l01',
    title: 'Dialogue',
    level: 'N4',
    audio: { kind: 'tts', lang: 'ja-JP' },
    speakers: ['A', 'B'],
    transcript: 'A: こんにちは',
    translation: 'Hello',
    turns: [
      {
        speaker: 'A',
        ja: 'おはようございます。',
        kana: 'おはようございます。',
        en: 'Good morning.',
        my: 'မင်္ဂလာနံနက်ခင်းပါ။',
      },
    ],
    questionIds: [],
    difficulty: 1,
    prov: { source: 'human', license: 'CC', status: 'native_verified', updatedAt: '2026-01-01', rev: 1 },
  },
  questions: [],
  prov: {
    source: 'human',
    license: 'CC',
    status: 'native_verified',
    updatedAt: '2026-01-01',
    rev: 1,
    authoringOrigin: 'human-authored',
    verificationStatus: 'native-speaker-verified',
  },
} as unknown as LessonPack;

describe('Vault-Synthesized Kaiwa & Grammar Supplement Suites', () => {
  it('loads 28 original Kaiwa scenarios spanning N5-N2 without duplicating N5 IDs', () => {
    const scenarios = kaiwaSupplementJson.scenarios;
    expect(scenarios.length).toBe(28);
    expect(KAIWA_SUPPLEMENT_SCENARIOS.length).toBe(28);

    const n5Ids = new Set(BEGINNER_SHADOWING_SCENARIOS.map((s) => s.id));
    const counts = { N5: 0, N4: 0, N3: 0, N2: 0 };

    for (const s of scenarios) {
      expect(n5Ids.has(s.id)).toBe(false);
      counts[s.level as 'N5' | 'N4' | 'N3' | 'N2']++;
      expect(HAS_MYANMAR.test(s.titleMy)).toBe(true);
      expect(HAS_ZAWGYI.test(s.titleMy)).toBe(false);
      expect(HAS_MYANMAR.test(s.situationMy)).toBe(true);
      expect(HAS_ZAWGYI.test(s.situationMy)).toBe(false);
      expect(HAS_MYANMAR.test(s.shadowingTipMy)).toBe(true);
      expect(s.turns.length).toBeGreaterThanOrEqual(4);

      for (const t of s.turns) {
        expect(t.ja.length).toBeGreaterThan(0);
        expect(t.kana.length).toBeGreaterThan(0);
        expect(HAS_MYANMAR.test(t.my)).toBe(true);
        expect(HAS_ZAWGYI.test(t.my)).toBe(false);
      }
    }

    expect(counts).toEqual({ N5: 4, N4: 6, N3: 7, N2: 11 });
  });

  it('loads 100 N4-N2 grammar contrast drills into CRAM_QUESTION_BANK with clean Burmese & structure', () => {
    expect(grammarDrillsJson.drills.length).toBe(100);
    expect(SUPPLEMENT_GRAMMAR_DRILLS.length).toBe(100);
    expect(CRAM_QUESTION_BANK.length).toBeGreaterThanOrEqual(130);

    const ids = new Set<string>();
    for (const q of CRAM_QUESTION_BANK) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      expect(q.sentenceWithBlank).toBe(q.prefix + '____' + q.suffix);
      expect(q.choices).toHaveLength(4);
      expect(new Set(q.choices).size).toBe(4);
      expect(q.choices).toContain(q.target);
      expect(HAS_MYANMAR.test(q.meaningMy)).toBe(true);
      expect(HAS_ZAWGYI.test(q.meaningMy)).toBe(false);
      expect(HAS_MYANMAR.test(q.explanationMy)).toBe(true);
      expect(HAS_ZAWGYI.test(q.explanationMy)).toBe(false);
    }
  });

  it('renders ShadowingPracticeScreen with Kaiwa level filter tabs and Burmese leading-[1.68]', () => {
    const html = renderToString(
      React.createElement(
        GlobalShortcutProvider,
        null,
        React.createElement(ShadowingPracticeScreen, {
          pack: mockPack,
          isPlaying: false,
          currentPlayingText: null,
          play: vi.fn(),
          stop: vi.fn(),
          onProceed: vi.fn(),
        })
      )
    );

    expect(html).toContain('data-testid="kaiwa-supplement-panel"');
    expect(html).toContain('Lesson (N4)');
    expect(html).toContain('N5 Survival');
    expect(html).toContain('N4 Daily/Work');
    expect(html).toContain('N3 Spoken');
    expect(html).toContain('N2 Business');
    expect(html).toContain('leading-[1.68]');
  });

  it('renders GrammarCramLab setup screen with JLPT level scope tabs including N5 and 140 drills', () => {
    const html = renderToString(
      React.createElement(
        GlobalShortcutProvider,
        null,
        React.createElement(GrammarCramLab, {
          profile: mockProfile,
        })
      )
    );

    expect(html).toContain('data-testid="grammar-cram-level-filter"');
    expect(html).toContain('All Levels');
    expect(html).toContain('N5 Basics');
    expect(html).toContain('N4 Traps');
    expect(html).toContain('N3 Focus');
    expect(html).toContain('N2 Core');
    expect(html).toContain('140 Drills');
    expect(html).toContain('leading-[1.68]');
  });
});
