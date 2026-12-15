import 'fake-indexeddb/auto';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HomeScreen } from '../src/presentation/screens/HomeScreen';
import {
  JLPTMissionControl,
  MAX_DAILY_PACE_MINUTES,
  getNextJLPTExamDate,
  isExamDateInPast,
  saveStoredExamTarget,
} from '../src/presentation/components/JLPTMissionControl';
import { ReminderBanner } from '../src/presentation/components/ReminderBanner';
import { DailyPlan, StudyTimerState, UserProfile } from '../src/domain/models/types';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(k: string) {
      return map.has(k) ? map.get(k)! : null;
    },
    key(idx: number) {
      return Array.from(map.keys())[idx] ?? null;
    },
    removeItem(k: string) {
      map.delete(k);
    },
    setItem(k: string, v: string) {
      map.set(k, String(v));
    },
  };
}

const mockProfile: UserProfile = {
  name: 'Learner',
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
  studyStreakDays: 5,
  notificationSettings: {
    inApp: true,
    browser: false,
    calendarPopup: false,
    quietHoursStart: '22:00',
    quietHoursEnd: '07:00',
  },
};

const mockPlan: DailyPlan = {
  date: '2026-12-14',
  targetMinutes: 360,
  blocks: [],
  explanations: [],
  isRecoveryDay: false,
  weakSkills: [],
  strongSkills: [],
};

const mockTimer: StudyTimerState = {
  blockId: '',
  state: 'idle',
  startedAt: null,
  accumulatedMs: 0,
  targetMinutes: 60,
  lastInteractionAt: 0,
};

describe('Home Screen Deep Clean & Exam Date Roll-Forward', () => {
  const originalLocalStorage = (globalThis as any).localStorage;

  beforeEach(() => {
    (globalThis as any).localStorage = createMemoryStorage();
  });

  afterEach(() => {
    (globalThis as any).localStorage = originalLocalStorage;
    vi.restoreAllMocks();
  });

  it('places Hero START STUDY CTA above ReminderBanner so primary CTA lands on the first screen', () => {
    const html = renderToString(
      React.createElement(HomeScreen, {
        profile: mockProfile,
        dailyPlan: mockPlan,
        dueSrsCount: 4,
        todayMinutes: 60,
        timerState: mockTimer,
        onStartStudy: () => {},
        onOpenSrs: () => {},
        onOpenTests: () => {},
        onNavigate: () => {},
        streakDays: 5,
      })
    );

    const startStudyIndex = html.indexOf('START STUDY (N5 DAY 1)');
    const reminderIndex = html.indexOf('Study Reminders');
    expect(startStudyIndex).toBeGreaterThan(-1);
    expect(reminderIndex).toBeGreaterThan(-1);
    expect(startStudyIndex).toBeLessThan(reminderIndex);
  });

  it('removes duplicate Daily Target / Streak blocks so each metric renders in one place only', () => {
    const html = renderToString(
      React.createElement(HomeScreen, {
        profile: mockProfile,
        dailyPlan: mockPlan,
        dueSrsCount: 4,
        todayMinutes: 60,
        timerState: mockTimer,
        onStartStudy: () => {},
        onOpenSrs: () => {},
        onOpenTests: () => {},
        onNavigate: () => {},
        streakDays: 5,
      })
    );

    // DailyTargetStreakWidget should no longer duplicate the Bento cards on HomeScreen
    expect(html).not.toContain('7-Day Habit Tracker');
    expect(html).not.toContain('Daily Target &amp; Study Streak');

    // "5d Streak" appears exactly once (inside the Study Streak Bento card, not repeated in header/hero)
    const streakMatches = html.match(/5d Streak/g) || [];
    expect(streakMatches).toHaveLength(1);

    // Compact ReminderBanner leaves verbose breakdown hidden until toggled
    const bannerHtml = renderToString(
      React.createElement(ReminderBanner, { blocks: [], dateIso: '2026-12-14' })
    );
    expect(bannerHtml).toContain('Study Reminders');
    expect(bannerHtml).toContain('Export .ics Schedule');
    expect(bannerHtml).not.toContain('Offline Calendar Delivery:');
  });

  it('computes the next upcoming JLPT Sunday (July or December) when past dates exist', () => {
    expect(getNextJLPTExamDate(new Date('2026-12-14T12:00:00'))).toBe('2027-07-04');
    expect(getNextJLPTExamDate(new Date('2027-07-05T12:00:00'))).toBe('2027-12-05');
    expect(isExamDateInPast('2026-12-06', new Date('2026-12-14T12:00:00'))).toBe(true);
    expect(isExamDateInPast('2027-07-04', new Date('2026-12-14T12:00:00'))).toBe(false);
  });

  it('auto-rolls stored past JLPT date 2026-12-06 forward instead of showing 0 days / 1800 min/day', () => {
    saveStoredExamTarget({
      targetDate: '2026-12-06',
      targetLevel: 'N2',
    });

    const html = renderToString(React.createElement(JLPTMissionControl, { profile: mockProfile }));
    expect(html).toContain('data-testid="mission-control-rolled-date-badge"');
    expect(html).not.toContain('>0</span><span class="text-xs text-muted-foreground whitespace-nowrap">days');
    expect(html).not.toContain('>1800<');
  });

  it('caps Est. Daily Study pace strictly at 360 min/day and shows realistic completion date when exceeded', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 2);
    const isoTomorrow = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(tomorrow.getDate()).padStart(2, '0')}`;

    saveStoredExamTarget({
      targetDate: isoTomorrow,
      targetLevel: 'N2',
    });

    const html = renderToString(React.createElement(JLPTMissionControl, { profile: mockProfile }));
    const match = html.match(/data-testid="mission-control-daily-minutes"[^>]*>(\d+)</);
    expect(match).not.toBeNull();
    const displayedMinutes = Number(match![1]);
    expect(displayedMinutes).toBeLessThanOrEqual(MAX_DAILY_PACE_MINUTES);
    expect(displayedMinutes).toBe(360);
    expect(html).toContain('Capped at 360m/d max');
    expect(html).toContain('realistic finish');
  });
});
