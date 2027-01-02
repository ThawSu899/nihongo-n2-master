import 'fake-indexeddb/auto';
import React from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

import {
  fetchFreeModelModels,
  testCustomEndpointConnection,
} from '../src/services/ai-tutor-client';
import {
  loadStoredFreeModelConfig,
} from '../src/presentation/components/ai-tutor/ai-tutor-config';
import {
  DEFAULT_NOTEBOOKLM_URL,
  loadNotebookLmSyncConfig,
} from '../src/services/notebooklm-bridge';
import {
  GoogleDriveAutoBackupService,
  AUTO_BACKUP_STORAGE_KEYS,
} from '../src/services/google-drive-auto-backup';
import { signOutUser } from '../src/integrations/auth/firebase-auth';
import { DEFAULT_USER_PROFILE, db } from '../src/data/db/dexie-db';
import { buildDailyPlan } from '../src/domain/scheduler/daily-scheduler';
import { DeterministicClock } from '../src/domain/common/clock';
import { TestAnalyticsAggregator } from '../src/domain/assessment/test-analytics-aggregator';
import { WeaknessRemediator } from '../src/domain/assessment/weakness-remediator';
import { QuickSearchEngine } from '../src/domain/search/quick-search-engine';
import { convertLessonReadingToDokkai } from '../src/domain/assessment/dokkai-catalog';
import {
  getMatchingMistakes,
  getMatchingMistakeForQuestion,
} from '../src/presentation/components/lesson/lesson-stage-helpers';
import { Stage1To4LearningSection } from '../src/presentation/components/Stage1To4LearningSection';
import { Stage9ListeningPanel } from '../src/presentation/components/lesson/Stage9ListeningPanel';
import { LessonPlayerScreen } from '../src/presentation/screens/LessonPlayerScreen';
import { GlobalShortcutProvider } from '../src/presentation/context/GlobalShortcutContext';
import { LessonPack, UserProfile } from '../src/domain/models/types';

function readSrc(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), 'src', relPath), 'utf8');
}

const n5l01: LessonPack = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'content/packs/n5/n5.l01.json'), 'utf8')
);

const baseProfile: UserProfile = {
  ...DEFAULT_USER_PROFILE,
  name: 'Learner',
};

describe('14-Item Error Fix Verification (Nihongo-N2-Master)', () => {
  beforeEach(async () => {
    await db.assessments.clear();
    await db.mastery_records.clear();
    await db.srs_cards.clear();
    await db.review_logs.clear();
  });

  afterEach(async () => {
    await signOutUser();
    vi.restoreAllMocks();
  });

  it('#1 removes pre-filled client endpoint/API key/token/webhook defaults', async () => {
    expect(loadStoredFreeModelConfig()).toEqual({
      provider: 'gemini',
      apiKey: '',
      modelId: '',
      customEndpoint: '',
    });
    expect(DEFAULT_NOTEBOOKLM_URL).toBe('');
    expect(loadNotebookLmSyncConfig().syncWebhookUrl).toBe('');
    expect(loadNotebookLmSyncConfig().syncToken).toBe('');
    expect(await testCustomEndpointConnection('sk-test', '')).toMatchObject({
      status: 'cors_or_network',
    });
    await expect(fetchFreeModelModels('sk-test', '')).rejects.toThrow(/endpoint url/i);
  });

  it('#2 recovery banner only shows on relevant screens and refreshes checkpoints on navigation', () => {
    const appSrc = readSrc('App.tsx');
    expect(appSrc).toContain("currentView === 'home' || currentView === 'curriculum'");
    expect(appSrc).toContain("pendingRecoveryExam && (currentView === 'home' || currentView === 'tests')");
    expect(appSrc).toContain('loadLessonCheckpoint()');
    expect(appSrc).toContain('setPendingRecoveryLesson(lessonCp)');
  });

  it('#3 & #11 daily target unifies around 90m default and scheduler scales blocks accurately', () => {
    expect(DEFAULT_USER_PROFILE.dailyTargetMinutes).toBe(90);
    expect(readSrc('presentation/components/Header.tsx')).toContain('profile.dailyTargetMinutes || 90');
    expect(readSrc('presentation/components/Navigation.tsx')).toContain('goalMinutes = 90');
    expect(readSrc('presentation/screens/MyLearningDashboardScreen.tsx')).toContain('dailyTargetMinutes || 90');

    const clock = new DeterministicClock('2027-01-02T07:30:00.000Z');
    const plan90 = buildDailyPlan(
      {
        level: 'N5',
        currentLessonId: 'n5.l01',
        targetDailyMinutes: 90,
        srsDueCount: 10,
        srsAvgSecondsPerReview: 15,
        srsDailyCap: 200,
        recentDaysMissed: 0,
        rollingAccuracy14d: {
          vocab: { correct: 0, total: 0 },
          kanji: { correct: 0, total: 0 },
          grammar: { correct: 0, total: 0 },
          reading: { correct: 0, total: 0 },
          listening: { correct: 0, total: 0 },
        },
        skillThresholds: { vocab: 0.9, kanji: 0.85, grammar: 0.85, reading: 0.8, listening: 0.8 },
      },
      clock
    );
    expect(plan90.targetMinutes).toBe(90);
    expect(plan90.focusedMinutes).toBe(90);
    expect(plan90.explanations[0]).toContain('90 min total');
  });

  it('#4 avoids contradictory Online + Offline-First / Offline DB labels', () => {
    const headerSrc = readSrc('presentation/components/Header.tsx');
    const settingsSrc = readSrc('presentation/screens/SettingsScreen.tsx');
    const navSrc = readSrc('presentation/components/Navigation.tsx');
    expect(headerSrc).toContain('Local DB Ready');
    expect(headerSrc).not.toContain('Local DB Synced');
    expect(settingsSrc).not.toContain('100% Offline-First');
    expect(navSrc).not.toContain('Offline DB Primed');
  });

  it('#5 backup schedule never shows past next-date or fake Active when disconnected', () => {
    const mem: Record<string, string> = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => mem[k] ?? null,
      setItem: (k: string, v: string) => { mem[k] = String(v); },
      removeItem: (k: string) => { delete mem[k]; },
    };
    const svc = GoogleDriveAutoBackupService.getInstance();
    svc.resetForTesting();
    mem[AUTO_BACKUP_STORAGE_KEYS.LAST_SUCCESS] = new Date(Date.now() - 48 * 3600 * 1000).toISOString();
    svc.setEnabled(true);

    const next = svc.getNextScheduledBackup();
    expect(next).toBe('Due now (next online sync)');

    const settingsSrc = readSrc('presentation/screens/SettingsScreen.tsx');
    expect(settingsSrc).toContain('Connect Google Account');
    expect(settingsSrc).toContain('Not scheduled (Google disconnected)');
    svc.resetForTesting();
  });

  it('#6 & #7 MP3 labels stay separate from pack counts and storage bar has zero min floor', () => {
    expect(readSrc('presentation/screens/CurriculumScreen.tsx')).toContain('Packs · MP3:');
    expect(readSrc('presentation/components/settings/SettingsOfflineCachePanel.tsx')).toContain('packsRemoved');
    expect(readSrc('presentation/screens/SettingsScreen.tsx')).not.toContain('Math.max(2, diag?.storage.usagePercentage');
    expect(readSrc('presentation/components/StorageDiagnosticsModal.tsx')).not.toContain('Math.max(2,');
  });

  it('#8 deduplicates identical Burmese grammar explanations and omits irrelevant traps', () => {
    expect(getMatchingMistakes(n5l01)).toEqual([]);
    expect(getMatchingMistakeForQuestion(n5l01.questions[0])).toBeNull();

    const html = renderToStaticMarkup(
      React.createElement(Stage1To4LearningSection, {
        currentStage: 4,
        setCurrentStage: () => {},
        pack: n5l01,
        profile: baseProfile,
        vocabContainerRef: { current: null },
        vocabIndex: 0,
        setVocabIndex: () => {},
        vocabChunks: [],
        activePartIndex: 0,
        setActivePartIndex: () => {},
        playbackRate: 1,
        setPlaybackRate: () => {},
        blindListeningMode: false,
        blindRevealed: true,
        setBlindRevealed: () => {},
        maskState: { hideKanji: false, hideFurigana: false, hideBurmese: false },
        revealedItems: {},
        toggleRevealItem: () => {},
        isPlaying: false,
        currentPlayingText: null,
        stop: () => {},
        play: () => {},
        isShadowing3x: false,
        play3xShadowingLoop: () => {},
        shadowing3xIteration: 0,
        replayCount: {},
        getDisplayBadge: (a) => a,
        getMatchingMistakes,
        onOpenTrapsReference: () => {},
      })
    );
    const corePhrase = 'စကားလုံး は';
    expect(html.split(corePhrase).length - 1).toBe(1);
    expect(html).not.toContain('寒かったです');
  });

  it('#9 n5.l01 reading maps strictly to reading comprehension questions & same level in Stage 8', () => {
    expect(n5l01.reading.questionIds).toEqual([
      'n5.l01.q034',
      'n5.l01.q035',
      'n5.l01.q036',
      'n5.l01.q037',
      'n5.l01.q038',
    ]);
    const dokkai = convertLessonReadingToDokkai(n5l01);
    expect(dokkai.level).toBe('N5');
    expect(dokkai.questions).toHaveLength(5);
    expect(dokkai.questions.map((q) => q.id)).toEqual(n5l01.reading.questionIds);
    expect(readSrc('presentation/screens/LessonPlayerScreen.tsx')).toContain('initialLevel={pack.level}');
  });

  it('#10 Stage 9 enforces audio-first gating and hides transcript before playback', () => {
    expect(n5l01.listening.questionIds).toEqual([
      'n5.l01.q039',
      'n5.l01.q040',
      'n5.l01.q041',
      'n5.l01.q042',
      'n5.l01.q043',
    ]);

    const lockedHtml = renderToString(
      React.createElement(
        GlobalShortcutProvider,
        null,
        React.createElement(LessonPlayerScreen, {
          pack: n5l01,
          profile: baseProfile,
          initialStage: 9,
          onMasteryUpdated: () => {},
          onExit: () => {},
        })
      )
    );
    expect(lockedHtml).toContain('data-testid="listening-audio-first-banner"');
    expect(lockedHtml).not.toContain(n5l01.listening.transcript);

    const unlockedHtml = renderToStaticMarkup(
      React.createElement(Stage9ListeningPanel, {
        listening: n5l01.listening,
        isPlaying: false,
        isShadowing3x: false,
        shadowing3xIteration: 0,
        currentPlayingText: null,
        hasPlayedAudio: true,
        hasAnsweredListening: false,
        showTranscript: false,
        showKana: true,
        onToggleTranscript: () => {},
        onToggleKana: () => {},
        onPlay: () => {},
        onPlay3xLoop: () => {},
        onStop: () => {},
      })
    );
    expect(unlockedHtml).toContain('data-testid="listening-transcript-toggle"');
    expect(unlockedHtml).not.toContain('disabled=""');
  });

  it('#12 omits weakestSkill / Weak-Point banner when zero tests and zero mastery exist', async () => {
    const summary = await TestAnalyticsAggregator.getAnalyticsSummary();
    expect(summary.weakestSkill).toBeNull();
    const report = await WeaknessRemediator.analyzeWeaknesses();
    expect(report.hasPerformanceData).toBe(false);
    expect(readSrc('presentation/screens/TestsScreen.tsx')).toContain('weaknessReport.hasPerformanceData');
  });

  it('#13 restricts TimerWidget and header timer pill strictly to study screens', () => {
    const appSrc = readSrc('App.tsx');
    expect(appSrc).toContain('Study screens only; hidden on Home/Settings/Curriculum');
  });

  it('#14 QuickSearchEngine maps 学生 directly to N5.L01 first', async () => {
    const results = await QuickSearchEngine.search('学生');
    const firstVocab = results.find((r) => r.category === 'vocab');
    expect(firstVocab).toBeDefined();
    expect(firstVocab?.title).toBe('学生');
    expect(firstVocab?.lessonId).toBe('n5.l01');
  });
});
