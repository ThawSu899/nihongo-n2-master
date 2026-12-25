import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import { Header } from '../src/presentation/components/Header';
import {
  filterSrsCardsByScope,
} from '../src/presentation/screens/SRSReviewScreen';
import { ExamResultModal } from '../src/presentation/components/ExamResultModal';
import { computeKanaRowAccuracy } from '../src/presentation/screens/KanaTrainerScreen';
import { KANA_DATASET } from '../src/domain/kana/kana-engine';
import { CurriculumScreen } from '../src/presentation/screens/CurriculumScreen';
import { SRSCard } from '../src/domain/models/types';
import { GlobalShortcutProvider } from '../src/presentation/context/GlobalShortcutContext';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

const BASE_PROFILE = {
  name: 'AuditTester',
  level: 'N4' as const,
  currentLessonId: 'n4.l01',
  dailyTargetMinutes: 90,
  dayRolloverHour: 4,
  showRomaji: false,
  furiganaMode: 'always' as const,
  explanationLang: 'my' as const,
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

describe('Audit-10E Suite (SRS Undo/Scope, Exam Retry Missed, Settings Caps, Skip Link, Curriculum Offline Cache, AI Presets, Kana Dictation/Row Heatmap, Header Pomodoro Pill, Stage 15 Weak Recap)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    const mem = createMemoryStorage();
    vi.stubGlobal('localStorage', mem);
    vi.stubGlobal('document', {
      documentElement: { classList: { contains: () => false } },
    });
    vi.stubGlobal('window', {
      localStorage: mem,
      location: { href: 'http://localhost/', hash: '#/home', reload: vi.fn() },
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('Item 1 & Item 4: SRSReviewScreen exports filterSrsCardsByScope and includes undo/scope controls', () => {
    const cards: SRSCard[] = [
      {
        id: 'c1',
        itemId: 'i1',
        lessonId: 'n4.l01',
        itemType: 'vocab',
        facet: 'meaning',
        prompt: '本',
        reading: 'ほん',
        meaning: 'book',
        exampleSentence: '本を読む',
        state: 'new',
        intervalDays: 1,
        repetition: 0,
        stability: 1,
        difficulty: 3,
        lapses: 0,
        isLeech: false,
        due: '2026-12-15T00:00:00Z',
      },
      {
        id: 'c2',
        itemId: 'i2',
        lessonId: 'n3.l02',
        itemType: 'grammar',
        facet: 'meaning',
        prompt: '〜つつある',
        reading: 'つつある',
        meaning: 'gradually',
        exampleSentence: '回復しつつある',
        state: 'review',
        intervalDays: 4,
        repetition: 2,
        stability: 3,
        difficulty: 4,
        lapses: 0,
        isLeech: false,
        due: '2026-12-15T00:00:00Z',
      },
    ];

    expect(filterSrsCardsByScope(cards, 'all', 'all')).toHaveLength(2);
    expect(filterSrsCardsByScope(cards, 'N4', 'all').map((c) => c.id)).toEqual(['c1']);
    expect(filterSrsCardsByScope(cards, 'all', 'grammar').map((c) => c.id)).toEqual(['c2']);

    const src = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/screens/SRSReviewScreen.tsx'),
      'utf8'
    );
    expect(src).toContain('data-testid="srs-undo-btn"');
    expect(src).toContain('data-testid="srs-scope-level"');
    expect(src).toContain('data-testid="srs-scope-type"');
  });

  it('Item 2: ExamResultModal renders Retry Missed action when missedQuestions exist', () => {
    const html = renderToString(
      <ExamResultModal
        report={{
          id: 'r1',
          level: 'N4',
          completedAt: '2026-12-15T00:00:00Z',
          durationSeconds: 180,
          scaledScore: 100,
          passThreshold: 90,
          passed: true,
          totalQuestions: 2,
          correctQuestions: 1,
          sections: {
            vocabulary: { correct: 1, total: 1, scaledScore: 60 },
            grammar: { correct: 0, total: 1, scaledScore: 0 },
            reading: { correct: 0, total: 0, scaledScore: 40 },
          },
          missedQuestions: [
            {
              id: 'q2',
              originalId: 'g1',
              level: 'N4',
              section: 'grammar',
              sectionTitleJa: '文法',
              sectionTitleMy: 'သဒ္ဒါ',
              prompt: 'Test missed question',
              choices: ['A', 'B', 'C', 'D'],
              correctAnswer: 'A',
              itemType: 'grammar',
              wordOrPattern: '〜てみる',
            },
          ],
          answers: { q2: { selectedChoice: 'B', correctAnswer: 'A', isCorrect: false, isFlagged: true } },
          quarantinedCount: 1,
        }}
        quarantinedCount={1}
        onRetake={vi.fn()}
        onRetryMissed={vi.fn()}
        onExit={vi.fn()}
      />
    );
    expect(html).toContain('mock-exam-retry-missed-btn');
    expect(html).toContain('Retry Missed (1)');
    expect(html).toContain('data-testid="mock-exam-weakest-section-card"');
    expect(html).toContain('data-testid="mock-exam-weakest-filter-btn"');
    expect(html).toContain('data-testid="mock-exam-weakest-drill-btn"');
    expect(html).toContain('data-testid="mock-exam-weakest-notebooklm-btn"');
    expect(html).toContain('Priority Fix (&lt;19/60)');
  });

  it('Item 3 & Item 5 & Item 10: Settings caps, App skip-link landmark, Lesson Stage 15 weak recap exist', () => {
    const settingsSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/screens/SettingsScreen.tsx'),
      'utf8'
    );
    expect(settingsSrc).toContain('settings-daily-new-cap');
    expect(settingsSrc).toContain('settings-daily-review-cap');

    const appSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
    expect(appSrc).toContain('skip-to-main-link');
    expect(appSrc).toContain('id="main-content"');

    const lessonSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/screens/LessonPlayerScreen.tsx'),
      'utf8'
    );
    expect(lessonSrc).toContain('stage-15-weak-recap');
    expect(lessonSrc).toContain('stage-15-bookmark-btn');
  });

  it('Item 6: CurriculumScreen renders quick offline cache button per selected level', () => {
    const html = renderToString(
      <CurriculumScreen
        initialLevel="N4"
        masteryRecords={{}}
        onSelectLesson={vi.fn()}
      />
    );
    expect(html).toContain('curriculum-cache-level-btn');
    expect(html).toContain('Cache N4 Offline');
  });

  it('Item 7: AITutorScreen contains custom prompt presets & copied confirmation banner hooks', () => {
    const aiSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/screens/AITutorScreen.tsx'),
      'utf8'
    );
    expect(aiSrc).toContain('aitutor-prompt-presets');
    expect(aiSrc).toContain('aitutor-save-preset-btn');
    expect(aiSrc).toContain('aitutor-copied-pill');
  });

  it('Item 8: computeKanaRowAccuracy summarizes row attempts/accuracy and dictation hook exists', () => {
    const hiragana = KANA_DATASET.filter((k) => k.script === 'hiragana');
    const summary = computeKanaRowAccuracy(hiragana, {
      あ: {
        character: 'あ',
        romaji: ['a'],
        script: 'hiragana',
        category: 'basic',
        recognitionAccuracy: 0.9,
        productionAccuracy: 0.9,
        responseTime: 800,
        attempts: 10,
        masteryState: 'mastered',
      },
      い: {
        character: 'い',
        romaji: ['i'],
        script: 'hiragana',
        category: 'basic',
        recognitionAccuracy: 0.5,
        productionAccuracy: 0.5,
        responseTime: 1100,
        attempts: 10,
        masteryState: 'learning',
      },
    });
    const rowA = summary.find((r) => r.rowKey === 'a');
    expect(rowA?.attempts).toBe(20);
    expect(rowA?.accuracyPct).toBe(70);

    const kanaSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/screens/KanaTrainerScreen.tsx'),
      'utf8'
    );
    expect(kanaSrc).toContain('kana-dictation-toggle');
    expect(kanaSrc).toContain('kana-row-heatmap');
  });

  it('Item 9: Header renders Pomodoro mini countdown pill when active timer has remaining seconds', () => {
    const htmlWithTimer = renderToString(
      <GlobalShortcutProvider>
        <Header
          profile={BASE_PROFILE}
          todayMinutes={25}
          onNavigate={vi.fn()}
          timerRemainingSec={1505}
          isPomodoroRunning={true}
          isPomodoroSprint={true}
        />
      </GlobalShortcutProvider>
    );
    expect(htmlWithTimer).toContain('header-pomodoro-pill');
    expect(htmlWithTimer).toContain('25:05');

    const htmlNoTimer = renderToString(
      <GlobalShortcutProvider>
        <Header
          profile={BASE_PROFILE}
          todayMinutes={25}
          onNavigate={vi.fn()}
          timerRemainingSec={null}
        />
      </GlobalShortcutProvider>
    );
    expect(htmlNoTimer).not.toContain('header-pomodoro-pill');
  });
});
