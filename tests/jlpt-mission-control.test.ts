import { describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import {
  JLPTMissionControl,
  EXAM_TARGET_STORAGE_KEY,
  DEFAULT_EXAM_DATE,
  DEFAULT_EXAM_LEVEL,
  getStoredExamTarget,
  saveStoredExamTarget,
} from '../src/presentation/components/JLPTMissionControl';
import {
  DAILY_TARGET_PRESETS,
  DEFAULT_NEW_USER_DAILY_MINUTES,
  MAX_REQUIRED_DAILY_MINUTES,
  computeRecommendedTargetDate,
  computeRecoveryAndPacing,
  getNextIncompleteLessonInfo,
  resolveEffectiveDailyTargetMinutes,
  saveStoredDailyTargetPreset,
} from '../src/presentation/utils/mission-control-planner';
import { ContentLoader } from '../src/data/content/content-loader';
import { HomeScreen } from '../src/presentation/screens/HomeScreen';
import { DailyPlan, UserProfile } from '../src/domain/models/types';

const createMockLocalStorage = () => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = String(value);
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
    key: (i: number) => Object.keys(store)[i] ?? null,
    get length() {
      return Object.keys(store).length;
    },
  };
};

describe('JLPTMissionControl - Predictive Burn-Down & Velocity Planner', () => {
  beforeEach(() => {
    (globalThis as any).localStorage = createMockLocalStorage();
  });

  it('retrieves default exam target when localStorage is unpopulated', () => {
    const target = getStoredExamTarget();
    expect(target.targetDate).toBe(DEFAULT_EXAM_DATE);
    expect(target.targetLevel).toBe(DEFAULT_EXAM_LEVEL);
  });

  it('persists and retrieves configured exam target in localStorage under nihongo_exam_target', () => {
    saveStoredExamTarget({
      targetDate: '2026-12-06',
      targetLevel: 'N3',
    });

    const retrieved = getStoredExamTarget();
    expect(retrieved.targetDate).toBe('2026-12-06');
    expect(retrieved.targetLevel).toBe('N3');

    const raw = localStorage.getItem(EXAM_TARGET_STORAGE_KEY);
    expect(raw).toBeDefined();
    expect(JSON.parse(raw!)).toEqual({
      targetDate: '2026-12-06',
      targetLevel: 'N3',
    });
  });

  it('renders JLPT Mission Control component with required metrics and Burmese translations', () => {
    const html = renderToString(
      React.createElement(JLPTMissionControl, {
        masteryRecords: {
          'n2.l01': {
            lessonId: 'n2.l01',
            state: 'mastered',
            scores: { vocab: 1, kanji: 1, grammar: 1, reading: 1, listening: 1, overall: 1 },
            evidenceCounts: { vocab: 10, kanji: 6, grammar: 6, reading: 5, listening: 5 },
            passedThresholds: true,
            failedSkills: [],
            consecutiveFailures: 0,
            isProvisional: false,
            needsRefresh: false,
            history: [],
          },
        },
      })
    );

    // Verify Title & Bilingual indicators
    expect(html).toContain('JLPT Mission Control');
    expect(html).toContain('Days Remaining');
    expect(html).toContain('ကျန်ရှိရက်');
    expect(html).toContain('Daily Velocity');
    expect(html).toContain('သတ်မှတ်နှုန်း');
    expect(html).toContain('Est. Daily Study');
    expect(html).toContain('နေ့စဉ်လေ့လာချိန်');
    expect(html).toContain('Readiness Status');

    // Verify readiness strings in Burmese & English
    const hasOnTrack = html.includes('On Track / အချိန်မီနေသည်');
    const hasAccelerate = html.includes('Accelerate / အရှိန်မြှင့်ရန်လိုသည်');
    expect(hasOnTrack || hasAccelerate).toBe(true);

    // Verify visual progress bar container exists
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('Curriculum Mastery');
  });

  it('shows calm Recovery Mode card when stored date passed or pace exceeds 4 lessons/day and removes it on reset', () => {
    const pastResult = computeRecoveryAndPacing({
      remainingLessons: 20,
      daysRemaining: 0,
      targetDate: '2026-12-06',
      requiredDailyVelocity: 20,
      rawEstimatedDailyMinutes: 1200,
      configuredDailyTargetMinutes: 90,
      now: new Date(2026, 11, 9),
    });
    expect(pastResult.isTargetDatePassed).toBe(true);
    expect(pastResult.isPaceTooHigh).toBe(true);
    expect(pastResult.needsRecovery).toBe(true);

    const highPaceResult = computeRecoveryAndPacing({
      remainingLessons: 25,
      daysRemaining: 5,
      targetDate: '2026-12-14',
      requiredDailyVelocity: 5,
      rawEstimatedDailyMinutes: 300,
      configuredDailyTargetMinutes: 90,
      now: new Date(2026, 11, 9),
    });
    expect(highPaceResult.needsRecovery).toBe(true);

    const onTrackResult = computeRecoveryAndPacing({
      remainingLessons: 10,
      daysRemaining: 10,
      targetDate: '2026-12-19',
      requiredDailyVelocity: 1,
      rawEstimatedDailyMinutes: 60,
      configuredDailyTargetMinutes: 90,
      now: new Date(2026, 11, 9),
    });
    expect(onTrackResult.needsRecovery).toBe(false);

    saveStoredExamTarget({ targetDate: '2025-01-01', targetLevel: 'N2' });
    const html = renderToString(React.createElement(JLPTMissionControl, {}));
    expect(html).not.toContain('BOOST Critical');
    expect(html).toContain('data-testid="recovery-mode-card"');
    expect(html).toContain('data-testid="mission-control-rolled-date-badge"');
    expect(html).toContain('Reset target date');
    expect(html).toContain('Start 7-day recovery sprint (2 lessons/day)');
    expect(html).toContain('Keep emergency pace');

    const newDate = computeRecommendedTargetDate({
      remainingLessons: 60,
      configuredDailyTargetMinutes: 90,
      now: new Date(2026, 11, 9),
    });
    saveStoredExamTarget({ targetDate: newDate, targetLevel: 'N2' });
    const updatedHtml = renderToString(React.createElement(JLPTMissionControl, {}));
    expect(updatedHtml).not.toContain('data-testid="recovery-mode-card"');
  });

  it('caps daily pace at 360m/day, supports schedule presets, and exposes estimated minutes on HomeScreen Hero', () => {
    expect(DAILY_TARGET_PRESETS).toEqual([30, 60, 90, 180, 360]);
    expect(DEFAULT_NEW_USER_DAILY_MINUTES).toBe(90);

    const capped = computeRecoveryAndPacing({
      remainingLessons: 60,
      daysRemaining: 2,
      targetDate: '2026-12-11',
      requiredDailyVelocity: 30,
      rawEstimatedDailyMinutes: 1800,
      configuredDailyTargetMinutes: 90,
      now: new Date(2026, 11, 9),
    });
    expect(capped.isPaceCapped).toBe(true);
    expect(capped.displayedDailyStudyMinutes).toBe(MAX_REQUIRED_DAILY_MINUTES);
    expect(capped.realisticDaysNeeded).toBe(40);
    expect(capped.realisticCompletionDate).toBe('2027-01-18');

    expect(
      resolveEffectiveDailyTargetMinutes({
        profileDailyTargetMinutes: 360,
        isNewUser: true,
      })
    ).toBe(90);

    saveStoredDailyTargetPreset(180);
    const mcHtml = renderToString(React.createElement(JLPTMissionControl, {}));
    expect(mcHtml).toContain('30m');
    expect(mcHtml).toContain('60m');
    expect(mcHtml).toContain('90m');
    expect(mcHtml).toContain('180m');
    expect(mcHtml).toContain('360m');
    expect(mcHtml).toContain('Target: 180m');

    const curriculum = ContentLoader.getCurriculumMap();
    const nextInfo = getNextIncompleteLessonInfo(curriculum, {
      'n5.l01': {
        lessonId: 'n5.l01',
        state: 'mastered',
        scores: { vocab: 1, kanji: 1, grammar: 1, reading: 1, listening: 1, overall: 1 },
        evidenceCounts: { vocab: 10, kanji: 5, grammar: 5, reading: 3, listening: 3 },
        passedThresholds: true,
        failedSkills: [],
        consecutiveFailures: 0,
        isProvisional: false,
        needsRefresh: false,
        history: [],
      },
    });
    expect(nextInfo.lesson.id).toBe('n5.l02');
    expect(nextInfo.estimatedMinutes).toBeGreaterThanOrEqual(20);

    const profile: UserProfile = {
      name: 'Fresh Learner',
      level: 'N5',
      currentLessonId: 'n5.l01',
      dailyTargetMinutes: 90,
      dayRolloverHour: 4,
      showRomaji: false,
      furiganaMode: 'always',
      explanationLang: 'my',
      targetRetention: 0.9,
      dailyNewCap: 30,
      dailyReviewCap: 200,
      studyStreakDays: 0,
      notificationSettings: {
        inApp: true,
        browser: false,
        calendarPopup: false,
        quietHoursStart: '22:00',
        quietHoursEnd: '07:00',
      },
    };
    const dailyPlan: DailyPlan = {
      date: '2026-12-25',
      blocks: [],
      explanations: [],
      isRecoveryDay: false,
      weakSkills: [],
      strongSkills: [],
      targetMinutes: 90,
      focusedMinutes: 90,
      adminMinutes: 10,
      scheduleMode: 'standard',
    };

    const homeHtml = renderToString(
      React.createElement(HomeScreen, {
        profile,
        dailyPlan,
        dueSrsCount: 0,
        todayMinutes: 0,
        timerState: {
          state: 'idle',
          blockId: null,
          startedAt: null,
          accumulatedMs: 0,
          targetMinutes: 90,
          lastInteractionAt: 0,
        },
        onStartStudy: () => {},
        onOpenSrs: () => {},
        onOpenTests: () => {},
        onNavigate: () => {},
      })
    );
    expect(homeHtml).toContain('data-testid="start-today-cta-card"');
    expect(homeHtml).toContain('data-testid="start-today-lesson-btn"');
    expect(homeHtml).toContain('data-testid="start-today-estimated-minutes"');
    expect(homeHtml).toContain('START STUDY (N5 DAY 1)');
  });
});
