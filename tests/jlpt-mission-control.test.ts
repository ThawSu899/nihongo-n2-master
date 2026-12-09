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

  it('detects Recovery Mode when target exam date has passed OR required velocity exceeds 4 lessons/day and avoids BOOST Critical', () => {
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

    const highPaceFutureResult = computeRecoveryAndPacing({
      remainingLessons: 25,
      daysRemaining: 5,
      targetDate: '2026-12-14',
      requiredDailyVelocity: 5, // > 4 lessons/day
      rawEstimatedDailyMinutes: 300,
      configuredDailyTargetMinutes: 90,
      now: new Date(2026, 11, 9),
    });

    expect(highPaceFutureResult.isTargetDatePassed).toBe(false);
    expect(highPaceFutureResult.isPaceTooHigh).toBe(true);
    expect(highPaceFutureResult.needsRecovery).toBe(true);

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

    // UI Verification: calm Recovery Mode card rendered instead of "BOOST Critical"
    saveStoredExamTarget({ targetDate: '2025-01-01', targetLevel: 'N2' });
    const html = renderToString(React.createElement(JLPTMissionControl, {}));
    expect(html).not.toContain('BOOST Critical');
    expect(html).toContain('Recovery Mode');
    expect(html).toContain('lessons remaining');
    expect(html).toContain('Reset target date');
    expect(html).toContain('Start 7-day recovery sprint (2 lessons/day)');
    expect(html).toContain('Keep emergency pace');

    // Resetting target date to computed future date recomputes pace down cleanly
    const newDate = computeRecommendedTargetDate({
      remainingLessons: 60,
      configuredDailyTargetMinutes: 90,
      now: new Date(2026, 11, 9),
    });
    saveStoredExamTarget({ targetDate: newDate, targetLevel: 'N2' });
    const updatedHtml = renderToString(React.createElement(JLPTMissionControl, {}));
    expect(updatedHtml).not.toContain('data-testid="recovery-mode-card"');
  });

  it('caps displayed daily study minutes at 360 min/day and shows realistic completion date', () => {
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
    expect(capped.displayedDailyStudyMinutes).toBeLessThanOrEqual(360);
    // 60 lessons at 90 min/day (1.5 lessons/day) => 40 days => 2027-01-18
    expect(capped.realisticDaysNeeded).toBe(40);
    expect(capped.realisticCompletionDate).toBe('2027-01-18');

    saveStoredExamTarget({ targetDate: '2026-12-10', targetLevel: 'N2' });
    const html = renderToString(React.createElement(JLPTMissionControl, {}));
    expect(html).toContain('>360<');
    expect(html).not.toContain('>1800<');
    expect(html).not.toContain('>3600<');
    expect(html).toContain('Est. finish:');
  });

  it('defaults daily target preset to 90 min for new users and updates target & completion date on preset change', () => {
    expect(DAILY_TARGET_PRESETS).toEqual([30, 60, 90, 180, 360]);
    expect(DEFAULT_NEW_USER_DAILY_MINUTES).toBe(90);

    const newUserDefault = resolveEffectiveDailyTargetMinutes({
      profileDailyTargetMinutes: 360,
      isNewUser: true,
    });
    expect(newUserDefault).toBe(90);

    // Switching preset to 180 updates active daily target resolution and realistic pace calculation
    saveStoredDailyTargetPreset(180);
    const afterPreset = resolveEffectiveDailyTargetMinutes({
      profileDailyTargetMinutes: 360,
      isNewUser: true,
    });
    expect(afterPreset).toBe(180);

    const paceAt90 = computeRecoveryAndPacing({
      remainingLessons: 60,
      daysRemaining: 2,
      targetDate: '2026-12-11',
      requiredDailyVelocity: 30,
      rawEstimatedDailyMinutes: 1800,
      configuredDailyTargetMinutes: 90,
      now: new Date(2026, 11, 9),
    });
    const paceAt180 = computeRecoveryAndPacing({
      remainingLessons: 60,
      daysRemaining: 2,
      targetDate: '2026-12-11',
      requiredDailyVelocity: 30,
      rawEstimatedDailyMinutes: 1800,
      configuredDailyTargetMinutes: 180,
      now: new Date(2026, 11, 9),
    });
    expect(paceAt180.realisticDaysNeeded).toBeLessThan(paceAt90.realisticDaysNeeded);

    const html = renderToString(React.createElement(JLPTMissionControl, {}));
    expect(html).toContain('30m');
    expect(html).toContain('60m');
    expect(html).toContain('90m');
    expect(html).toContain('180m');
    expect(html).toContain('360m');
    expect(html).toContain('Target: 180m');
  });

  it('renders Start Today CTA at top of HomeScreen with next incomplete lesson and estimated minutes', () => {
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
      dailyTargetMinutes: 360,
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
      date: '2026-12-09',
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

    const html = renderToString(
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

    expect(html).toContain("Start Today&#x27;s Lesson");
    expect(html).toContain('Greetings &amp; Self Introduction');
    expect(html).toContain('data-testid="start-today-cta-card"');
    expect(html).toContain('data-testid="start-today-lesson-btn"');
    expect(html).toContain('data-testid="start-today-estimated-minutes"');
    expect(html).toContain('today&#x27;s 90m goal achieved');
  });
});
