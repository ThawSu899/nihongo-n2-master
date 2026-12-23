import 'fake-indexeddb/auto';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DEFAULT_USER_PROFILE } from '../src/data/db/dexie-db';
import { DailyPlan, StudyTimerState, UserProfile } from '../src/domain/models/types';
import {
  saveLessonCheckpoint,
  loadLessonCheckpoint,
  clearLessonCheckpoint,
  saveExamCheckpoint,
  loadExamCheckpoint,
  clearExamCheckpoint,
} from '../src/services/session-recovery';
import {
  HomeScreen,
  ONBOARDING_DISMISSED_STORAGE_KEY,
} from '../src/presentation/screens/HomeScreen';
import { SettingsScreen } from '../src/presentation/screens/SettingsScreen';
import { VoiceSetupGuideModal } from '../src/presentation/components/VoiceSetupGuideModal';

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

describe('Phase 4 Recovery & Polish: IndexedDB Refresh Recovery, Onboarding & Voice Guide', () => {
  const originalLocalStorage = globalThis.localStorage;

  beforeEach(async () => {
    vi.restoreAllMocks();
    const store: Record<string, string> = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
      removeItem: (k: string) => {
        delete store[k];
      },
      clear: () => {
        for (const key of Object.keys(store)) delete store[key];
      },
    };
    await clearLessonCheckpoint();
    await clearExamCheckpoint();
  });

  afterEach(() => {
    (globalThis as any).localStorage = originalLocalStorage;
  });

  describe('1. IndexedDB Session Recovery (Lesson & Exam Checkpoints)', () => {
    it('persists, restores, and clears lesson progress checkpoints cleanly', async () => {
      // Stage 1 initial state is not persisted unnecessarily
      await saveLessonCheckpoint({
        lessonId: 'n5.l01',
        lessonTitle: 'Self Introduction',
        currentStage: 1,
        vocabIndex: 0,
        activePartIndex: 0,
        exerciseIndex: 0,
      });
      expect(await loadLessonCheckpoint('n5.l01')).toBeNull();

      // Active stage > 1 is persisted in IndexedDB
      await saveLessonCheckpoint({
        lessonId: 'n5.l02',
        lessonTitle: 'Daily Objects',
        currentStage: 6,
        vocabIndex: 12,
        activePartIndex: 0,
        exerciseIndex: 3,
      });

      const restored = await loadLessonCheckpoint('n5.l02');
      expect(restored).not.toBeNull();
      expect(restored!.currentStage).toBe(6);
      expect(restored!.vocabIndex).toBe(12);
      expect(restored!.exerciseIndex).toBe(3);

      // Mismatched lesson filter returns null safely
      expect(await loadLessonCheckpoint('n5.l01')).toBeNull();

      await clearLessonCheckpoint();
      expect(await loadLessonCheckpoint('n5.l02')).toBeNull();
    });

    it('persists, restores, and expires wall-clock mock exam checkpoints cleanly', async () => {
      const futureEnd = Date.now() + 25 * 60 * 1000;
      await saveExamCheckpoint({
        level: 'N4',
        questions: [
          {
            id: 'q1',
            section: 'vocab',
            skill: 'vocab',
            prompt: '食べる の 読み方は？',
            choices: ['たべる', 'のむ', 'みる', 'いく'],
            answer: 'たべる',
          } as any,
        ],
        answers: {
          q1: { selectedChoice: 'たべる', isFlagged: true },
        },
        currentIndex: 0,
        targetEndTimeMs: futureEnd,
      });

      const restored = await loadExamCheckpoint();
      expect(restored).not.toBeNull();
      expect(restored!.level).toBe('N4');
      expect(restored!.answers.q1.selectedChoice).toBe('たべる');
      expect(restored!.answers.q1.isFlagged).toBe(true);
      expect(restored!.targetEndTimeMs).toBe(futureEnd);

      await clearExamCheckpoint();
      expect(await loadExamCheckpoint()).toBeNull();

      // Already-expired exams are ignored and never saved
      await saveExamCheckpoint({
        level: 'N5',
        questions: [{ id: 'q_old' } as any],
        answers: {},
        currentIndex: 0,
        targetEndTimeMs: Date.now() - 5000,
      });
      expect(await loadExamCheckpoint()).toBeNull();
    });

    it('wires IndexedDB refresh recovery across MockExamScreen, LessonPlayerScreen, and App.tsx', () => {
      const mockExamSrc = readFileSync(
        resolve(ROOT, 'src/presentation/screens/MockExamScreen.tsx'),
        'utf8'
      );
      const lessonSrc = readFileSync(
        resolve(ROOT, 'src/presentation/screens/LessonPlayerScreen.tsx'),
        'utf8'
      );
      const appSrc = readFileSync(resolve(ROOT, 'src/App.tsx'), 'utf8');

      expect(mockExamSrc).toContain('data-testid="exam-recovery-banner"');
      expect(mockExamSrc).toContain('saveExamCheckpoint');
      expect(mockExamSrc).toContain('loadExamCheckpoint');
      expect(mockExamSrc).toContain('clearExamCheckpoint');

      expect(lessonSrc).toContain('data-testid="lesson-recovery-banner"');
      expect(lessonSrc).toContain('saveLessonCheckpoint');
      expect(lessonSrc).toContain('loadLessonCheckpoint');
      expect(lessonSrc).toContain('clearLessonCheckpoint');

      expect(appSrc).toContain('data-testid="app-recovery-banner"');
      expect(appSrc).toContain('loadExamCheckpoint');
      expect(appSrc).toContain('loadLessonCheckpoint');
    });

    it('preserves paused mock exam checkpoints across elapsed wall-clock time and exposes quit dialog without grading', async () => {
      // Save paused checkpoint whose old targetEndTimeMs is already in the past
      await saveExamCheckpoint({
        level: 'N3',
        questions: [{ id: 'q1', section: 'vocabulary', prompt: '本', choices: ['ほん', 'みず', 'き', 'ひ'], correctAnswer: 'ほん' } as any],
        answers: { q1: { selectedChoice: 'ほん', isFlagged: false } },
        currentIndex: 0,
        currentSectionIdx: 1,
        targetEndTimeMs: Date.now() - 60_000,
        pausedRemainingSeconds: 745,
      });

      const paused = await loadExamCheckpoint();
      expect(paused).not.toBeNull();
      expect(paused!.pausedRemainingSeconds).toBe(745);
      expect(paused!.currentSectionIdx).toBe(1);

      // Paused checkpoint with 0 seconds remaining is treated as expired and cleared
      await saveExamCheckpoint({
        level: 'N3',
        questions: [{ id: 'q1' } as any],
        answers: {},
        currentIndex: 0,
        targetEndTimeMs: Date.now() - 60_000,
        pausedRemainingSeconds: 0,
      });
      // Still returns previous valid paused checkpoint because save skipped 0s
      expect((await loadExamCheckpoint())?.pausedRemainingSeconds).toBe(745);

      const mockExamSrc = readFileSync(
        resolve(ROOT, 'src/presentation/screens/MockExamScreen.tsx'),
        'utf8'
      );
      expect(mockExamSrc).toContain('data-testid="mock-exam-quit-btn"');
      expect(mockExamSrc).toContain('ထွက်မည်');
      expect(mockExamSrc).toContain('data-testid="mock-exam-quit-modal"');
      expect(mockExamSrc).toContain('data-testid="mock-exam-quit-save-btn"');
      expect(mockExamSrc).toContain('data-testid="mock-exam-quit-discard-btn"');
      expect(mockExamSrc).toContain('data-testid="mock-exam-quit-cancel-btn"');
      expect(mockExamSrc).toContain('pausedRemainingSeconds: pausedSec');

      // Quit handlers must stop timer/audio and never call finalizeExam
      const leaveIdx = mockExamSrc.indexOf('const handleLeaveAndResumeLater');
      const startIdx = mockExamSrc.indexOf('// Start Exam Handler');
      const quitHandlersBlock = mockExamSrc.slice(leaveIdx, startIdx);
      expect(quitHandlersBlock).toContain('stopTimerAndAudio()');
      expect(quitHandlersBlock).toContain('saveExamCheckpoint');
      expect(quitHandlersBlock).toContain('clearExamCheckpoint');
      expect(quitHandlersBlock).not.toContain('finalizeExam');
      expect(quitHandlersBlock).not.toContain('persistExamResult');
    });
  });

  describe('2. First-Time Learner Onboarding Card on HomeScreen', () => {
    const profile: UserProfile = { ...DEFAULT_USER_PROFILE, dailyTargetMinutes: 90 };

    it('renders 3-step Quick Start Guide for fresh learners without mastery/SRS data', () => {
      const html = renderToString(
        React.createElement(HomeScreen, {
          profile,
          masteryRecords: {},
          srsCards: [],
          dailyPlan: dummyPlan,
          dueSrsCount: 0,
          todayMinutes: 0,
          timerState: dummyTimer,
          onStartStudy: vi.fn(),
          onOpenSrs: vi.fn(),
          onOpenTests: vi.fn(),
          onNavigate: vi.fn(),
        })
      );

      expect(html).toContain('data-testid="home-onboarding-card"');
      expect(html).toContain('STEP 1 · DAILY LESSON');
      expect(html).toContain('STEP 2 · SRS RETENTION');
      expect(html).toContain('STEP 3 · VOICE &amp; GOAL');
      expect(html).toContain('data-testid="onboarding-dismiss-btn"');
    });

    it('hides onboarding card when dismissed or when learner already has mastery records', () => {
      globalThis.localStorage.setItem(ONBOARDING_DISMISSED_STORAGE_KEY, 'true');
      const dismissedHtml = renderToString(
        React.createElement(HomeScreen, {
          profile,
          masteryRecords: {},
          srsCards: [],
          dailyPlan: dummyPlan,
          dueSrsCount: 0,
          todayMinutes: 0,
          timerState: dummyTimer,
          onStartStudy: vi.fn(),
          onOpenSrs: vi.fn(),
          onOpenTests: vi.fn(),
          onNavigate: vi.fn(),
        })
      );
      expect(dismissedHtml).not.toContain('data-testid="home-onboarding-card"');

      globalThis.localStorage.removeItem(ONBOARDING_DISMISSED_STORAGE_KEY);
      const returningHtml = renderToString(
        React.createElement(HomeScreen, {
          profile,
          masteryRecords: {
            'n5.l01': {
              lessonId: 'n5.l01',
              state: 'learning',
              scores: {
                vocab: 0.8,
                kanji: 0.8,
                grammar: 0.8,
                reading: 0.8,
                listening: 0.8,
                overall: 0.8,
              },
              evidenceCounts: { vocab: 5, kanji: 5, grammar: 5, reading: 5, listening: 5 },
              passedThresholds: false,
              failedSkills: [],
              consecutiveFailures: 0,
              isProvisional: false,
              needsRefresh: false,
              lastTestedAt: new Date().toISOString(),
              history: [],
            },
          },
          srsCards: [],
          dailyPlan: dummyPlan,
          dueSrsCount: 0,
          todayMinutes: 15,
          timerState: dummyTimer,
          onStartStudy: vi.fn(),
          onOpenSrs: vi.fn(),
          onOpenTests: vi.fn(),
          onNavigate: vi.fn(),
        })
      );
      expect(returningHtml).not.toContain('data-testid="home-onboarding-card"');
    });
  });

  describe('3. Japanese Voice Setup Guide Modal & Settings Integration', () => {
    it('renders OS platform instructions, Burmese guide, and missing-voice status badge cleanly', () => {
      const html = renderToString(
        React.createElement(VoiceSetupGuideModal, {
          isOpen: true,
          onClose: vi.fn(),
          ttsDiag: {
            isWebSpeechAvailable: true,
            hasJaVoice: false,
            japaneseVoices: [],
            totalVoicesCount: 2,
          },
          onRecheckVoices: vi.fn(),
          onTestVoice: vi.fn(),
        })
      );

      expect(html).toContain('Japanese Voice Setup Guide');
      expect(html).toContain('Needs OS Voice');
      expect(html).toContain('data-testid="voice-guide-platform-tabs"');
      expect(html).toContain('Windows 10 / 11');
      expect(html).toContain('data-testid="voice-guide-recheck-btn"');
      expect(html).toContain('data-testid="voice-guide-test-btn"');
    });

    it('shows ja-JP Ready badge when Japanese voice exists and mounts Voice Setup Guide button in SettingsScreen', () => {
      const readyHtml = renderToString(
        React.createElement(VoiceSetupGuideModal, {
          isOpen: true,
          onClose: vi.fn(),
          ttsDiag: {
            isWebSpeechAvailable: true,
            hasJaVoice: true,
            japaneseVoices: [{ name: 'Microsoft Nanami' } as SpeechSynthesisVoice],
            defaultVoiceName: 'Microsoft Nanami',
            totalVoicesCount: 5,
          },
        })
      );
      expect(readyHtml).toContain('ja-JP Ready');
      expect(readyHtml).toContain('Microsoft Nanami');

      const settingsHtml = renderToString(
        React.createElement(SettingsScreen, {
          profile: DEFAULT_USER_PROFILE,
          onUpdateProfile: vi.fn(),
        })
      );
      expect(settingsHtml).toContain('data-testid="settings-voice-guide-btn"');
    });
  });
});
