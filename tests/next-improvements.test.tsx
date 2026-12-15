import 'fake-indexeddb/auto';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DEFAULT_USER_PROFILE } from '../src/data/db/dexie-db';
import { DailyPlan, StudyTimerState } from '../src/domain/models/types';
import {
  extractSvgPathStart,
  evaluateKanjiDrawing,
} from '../src/presentation/components/KanjiHandwritingPad';
import { HomeScreen } from '../src/presentation/screens/HomeScreen';
import {
  MockExamScreen,
  buildMockListeningQuestions,
} from '../src/presentation/screens/MockExamScreen';
import { resolveSrsSwipeAction } from '../src/presentation/screens/SRSReviewScreen';
import {
  NotesHubModal,
  formatNotesHubMarkdown,
} from '../src/presentation/components/NotesHubModal';
import {
  shouldShowBackupNudge,
  markBackupNudgeShown,
  recordLocalJsonBackup,
  BACKUP_STALE_MS,
} from '../src/services/backup-nudge';

const ROOT = resolve(process.cwd());

const dummyPlan: DailyPlan = {
  date: '2026-12-15',
  targetMinutes: 90,
  blocks: [],
  explanations: [],
  isRecoveryDay: false,
  weakSkills: [],
  strongSkills: [],
};

const dummyTimer: StudyTimerState = {
  blockId: 'block_1',
  state: 'idle',
  startedAt: null,
  accumulatedMs: 0,
  targetMinutes: 60,
  lastInteractionAt: Date.now(),
};

describe('Next Improvements: Stroke Checker, Weak-Spot CTA, Listening, Ramp, Swipe, Notes Export, Backup Nudge, Splitting', () => {
  const originalLocalStorage = globalThis.localStorage;

  beforeEach(() => {
    vi.restoreAllMocks();
    const store: Record<string, string> = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = String(v);
      },
      removeItem: (k: string) => {
        delete store[k];
      },
      clear: () => {
        for (const k of Object.keys(store)) delete store[k];
      },
    };
  });

  afterEach(() => {
    (globalThis as any).localStorage = originalLocalStorage;
  });

  it('1. Evaluates Kanji handwriting stroke counts and SVG start anchors cleanly', () => {
    expect(extractSvgPathStart('M 27.5,24.2 c 0.9,0.9 1.3,2.3 1.3,3.7')).toEqual({
      x: 27.5,
      y: 24.2,
    });

    const svgPaths = [
      'M 20,20 L 20,80',
      'M 20,20 L 80,20 L 80,80',
      'M 22,50 L 78,50',
      'M 22,80 L 78,80',
    ];
    const scale = 200 / 109;
    const goodStrokes = [
      { points: [{ x: 20 * scale, y: 20 * scale }] },
      { points: [{ x: 20 * scale, y: 20 * scale }] },
      { points: [{ x: 22 * scale, y: 50 * scale }] },
      { points: [{ x: 22 * scale, y: 80 * scale }] },
    ];

    const passed = evaluateKanjiDrawing(goodStrokes, svgPaths, 4, 200);
    expect(passed.passed).toBe(true);
    expect(passed.score).toBe(100);

    const mismatch = evaluateKanjiDrawing(goodStrokes.slice(0, 2), svgPaths, 4, 200);
    expect(mismatch.passed).toBe(false);
    expect(mismatch.messageEn).toContain('mismatch');
  });

  it('2. Renders 10-Min Weak-Spot Quick Fix CTA on HomeScreen', () => {
    const html = renderToString(
      React.createElement(HomeScreen, {
        profile: DEFAULT_USER_PROFILE,
        dailyPlan: dummyPlan,
        dueSrsCount: 0,
        todayMinutes: 0,
        timerState: dummyTimer,
        onStartStudy: vi.fn(),
        onOpenSrs: vi.fn(),
        onOpenTests: vi.fn(),
        onStartWeakSpotFix: vi.fn(),
        onNavigate: vi.fn(),
      })
    );

    expect(html).toContain('10-Min Weak-Spot Quick Fix');
    expect(html).toContain('data-testid="home-weakspot-quickfix-btn"');
  });

  it('3. Builds Mock Exam listening questions and renders Listening toggle in MockExamScreen', () => {
    for (const lvl of ['N5', 'N4', 'N3', 'N2'] as const) {
      const listeningQs = buildMockListeningQuestions(lvl);
      expect(listeningQs.length).toBeGreaterThanOrEqual(2);
      for (const q of listeningQs) {
        expect(q.audioScript?.length).toBeGreaterThan(10);
        expect(q.choices).toContain(q.correctAnswer);
        expect(q.choices).toHaveLength(4);
      }
    }

    const mockHtml = renderToString(
      React.createElement(MockExamScreen, {
        initialLevel: 'N5',
        onExit: vi.fn(),
      })
    );
    expect(mockHtml).toContain('data-testid="mock-exam-listening-toggle"');
    expect(mockHtml).toContain('Include Timed Listening Section');
  });

  it('4. Implements progressive Shadowing Speed Ramp in useAudioPlayer & ShadowingPracticeScreen', () => {
    const hookSrc = readFileSync(
      resolve(ROOT, 'src/presentation/hooks/useAudioPlayer.ts'),
      'utf8'
    );
    const shadowingSrc = readFileSync(
      resolve(ROOT, 'src/presentation/components/ShadowingPracticeScreen.tsx'),
      'utf8'
    );

    expect(hookSrc).toContain('playShadowingRamp');
    expect(hookSrc).toContain('0.8');
    expect(shadowingSrc).toContain('data-testid="shadowing-ramp-btn"');
    expect(shadowingSrc).toContain('Ramp 0.8x→1.0x');
  });

  it('5. Resolves SRS mobile touch swipe gestures cleanly', () => {
    expect(resolveSrsSwipeAction(5, -4, false)).toBe('flip');
    expect(resolveSrsSwipeAction(90, 10, true)).toBe('good');
    expect(resolveSrsSwipeAction(-90, 5, true)).toBe('again');
    expect(resolveSrsSwipeAction(10, -85, true)).toBe('easy');
    expect(resolveSrsSwipeAction(15, 10, true)).toBeNull();
  });

  it('6. Formats Markdown study sheet and exposes Export .md & Print inside NotesHubModal', () => {
    const md = formatNotesHubMarkdown(
      [
        {
          id: 'n1',
          topic: 'GRAMMAR - N2',
          prompt: 'Explain わけにはいかない',
          response: 'Cannot afford to do something due to moral obligation.',
          provenance: 'ai',
          status: 'reviewed',
          createdAt: '2026-12-15T00:00:00.000Z',
        },
      ],
      [
        {
          lessonId: 'n5.l01',
          bookmarked: true,
          notes: 'は particle marks the topic.',
          updatedAt: '2026-12-15T00:00:00.000Z',
        },
      ]
    );

    expect(md).toContain('# Nihongo N2 Master');
    expect(md).toContain('N5.L01 ★ Bookmarked');
    expect(md).toContain('Explain わけにはいかない');

    const modalHtml = renderToString(
      React.createElement(NotesHubModal, {
        isOpen: true,
        onClose: vi.fn(),
      })
    );
    expect(modalHtml).toContain('data-testid="notes-hub-export-md-btn"');
    expect(modalHtml).toContain('data-testid="notes-hub-print-btn"');
  });

  it('7. Triggers backup freshness nudge after 7 days and respects cooldown & exports', () => {
    const now = Date.now();
    expect(shouldShowBackupNudge(now)).toBe(true);

    markBackupNudgeShown(now);
    expect(shouldShowBackupNudge(now + 1000)).toBe(false);

    recordLocalJsonBackup(new Date(now).toISOString());
    expect(shouldShowBackupNudge(now + BACKUP_STALE_MS + 5000)).toBe(true);
    expect(shouldShowBackupNudge(now + 2 * 24 * 60 * 60 * 1000)).toBe(false);
  });

  it('8. Lazy-splits TestsScreen sub-workbenches and configures vendor manualChunks', () => {
    const testsSrc = readFileSync(
      resolve(ROOT, 'src/presentation/screens/TestsScreen.tsx'),
      'utf8'
    );
    const viteSrc = readFileSync(resolve(ROOT, 'vite.config.ts'), 'utf8');

    expect(testsSrc).toContain('const GrammarCramLab = lazy(');
    expect(testsSrc).toContain('const DokkaiReaderWorkbench = lazy(');
    expect(testsSrc).toContain('const ChoukaiWorkbench = lazy(');
    expect(testsSrc).toContain('const OfficialMockExamScreen = lazy(');
    expect(viteSrc).toContain('manualChunks');
  });
});
