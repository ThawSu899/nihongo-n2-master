import 'fake-indexeddb/auto';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DEFAULT_USER_PROFILE } from '../src/data/db/dexie-db';
import { DailyPlan, StudyTimerState, UserProfile } from '../src/domain/models/types';
import { Header } from '../src/presentation/components/Header';
import { HomeScreen } from '../src/presentation/screens/HomeScreen';
import { SettingsScreen } from '../src/presentation/screens/SettingsScreen';
import {
  UIFeedbackProvider,
  useUIFeedbackOptional,
} from '../src/presentation/context/UIFeedbackContext';

const ROOT = resolve(process.cwd());

const createPlan = (targetMinutes: number): DailyPlan => ({
  date: '2026-10-22',
  targetMinutes,
  blocks: [
    {
      id: 'block_1',
      title: 'N5 Vocabulary Immersion',
      startTime: '08:00',
      endTime: '09:00',
      plannedMinutes: 60,
      completedMinutes: 0,
      countsTowardGoal: true,
      status: 'pending',
    },
  ],
  explanations: ['Core N5 Vocabulary Drills'],
  isRecoveryDay: false,
  weakSkills: [],
  strongSkills: ['vocab'],
});

const dummyTimer: StudyTimerState = {
  blockId: 'block_1',
  state: 'idle',
  startedAt: null,
  accumulatedMs: 0,
  targetMinutes: 90,
  lastInteractionAt: Date.now(),
};

describe('Phase 1 UX: Dynamic Goals, Semantic Tokens, and Global Toast/Confirm', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('1. Dynamic daily target formatting in Header and HomeScreen', () => {
    const cases: Array<{ minutes: number; expectedLabel: string; expectedTitlePeriod: string }> = [
      { minutes: 30, expectedLabel: '30m', expectedTitlePeriod: '30-Min' },
      { minutes: 90, expectedLabel: '90m', expectedTitlePeriod: '90-Min' },
      { minutes: 180, expectedLabel: '3h', expectedTitlePeriod: '3-Hour' },
      { minutes: 360, expectedLabel: '6h', expectedTitlePeriod: '6-Hour' },
    ];

    it.each(cases)(
      'renders $expectedLabel dynamically when dailyTargetMinutes is $minutes',
      ({ minutes, expectedLabel, expectedTitlePeriod }) => {
        const profile: UserProfile = {
          ...DEFAULT_USER_PROFILE,
          dailyTargetMinutes: minutes,
        };

        const headerHtml = renderToString(
          React.createElement(Header, {
            profile,
            todayMinutes: 25,
            onNavigate: vi.fn(),
          })
        );
        expect(headerHtml).toContain(`/ ${expectedLabel})`);
        if (minutes !== 360) {
          expect(headerHtml).not.toContain('/ 6h)');
        }

        const homeHtml = renderToString(
          React.createElement(HomeScreen, {
            profile,
            dailyPlan: createPlan(minutes),
            dueSrsCount: 4,
            todayMinutes: 25,
            timerState: dummyTimer,
            onStartStudy: vi.fn(),
            onOpenSrs: vi.fn(),
            onOpenTests: vi.fn(),
            onNavigate: vi.fn(),
          })
        );

        expect(homeHtml).toContain(`Daily Target (${expectedLabel})`);
        expect(homeHtml).toContain(`နေ့စဉ် ${expectedLabel} လေ့လာရေး ပန်းတိုင်`);
        expect(homeHtml).toContain(`Today&#x27;s ${expectedTitlePeriod} Study Plan`);
        if (minutes !== 360) {
          expect(homeHtml).not.toContain('Daily Target (6h)');
        }
      }
    );
  });

  describe('2. SettingsScreen includes 30m and 90m goal presets', () => {
    it('renders all 30 / 60 / 90 / 120 / 180 / 360 daily study target presets', () => {
      const html = renderToString(
        React.createElement(SettingsScreen, {
          profile: { ...DEFAULT_USER_PROFILE, dailyTargetMinutes: 90 },
          onUpdateProfile: vi.fn(),
        })
      );

      for (const preset of ['30', '60', '90', '120', '180', '360']) {
        expect(html).toContain(`value="${preset}"`);
      }
      expect(html).toContain('90 min');
    });
  });

  describe('3. UIFeedbackProvider and useUIFeedbackOptional behavior', () => {
    const ContextProbe: React.FC = () => {
      const feedback = useUIFeedbackOptional();
      return React.createElement(
        'span',
        { 'data-testid': 'feedback-probe' },
        feedback ? 'attached' : 'detached'
      );
    };

    it('returns null safely outside UIFeedbackProvider for standalone test compatibility', () => {
      const html = renderToString(React.createElement(ContextProbe));
      expect(html).toContain('detached');
    });

    it('provides feedback context and toast region inside UIFeedbackProvider', () => {
      const html = renderToString(
        React.createElement(UIFeedbackProvider, null, React.createElement(ContextProbe))
      );
      expect(html).toContain('attached');
      expect(html).toContain('data-testid="ui-feedback-toast-region"');
    });

    it('wires UIFeedbackProvider in App.tsx and useUIFeedbackOptional in refactored screens/modals', () => {
      const appSource = readFileSync(resolve(ROOT, 'src/App.tsx'), 'utf8');
      expect(appSource).toContain('UIFeedbackProvider');

      const consumerFiles = [
        'src/presentation/screens/SettingsScreen.tsx',
        'src/presentation/screens/AITutorScreen.tsx',
        'src/presentation/screens/MockExamScreen.tsx',
        'src/presentation/screens/MyLearningDashboardScreen.tsx',
        'src/presentation/screens/KanaTrainerScreen.tsx',
        'src/presentation/components/LessonNotesDrawer.tsx',
        'src/presentation/components/StorageDiagnosticsModal.tsx',
      ];

      for (const relPath of consumerFiles) {
        const content = readFileSync(resolve(ROOT, relPath), 'utf8');
        expect(content, `${relPath} should use useUIFeedbackOptional`).toContain(
          'useUIFeedbackOptional'
        );
      }
    });
  });

  describe('4. Semantic dark/light tone tokens', () => {
    it('uses Stone & Paper --tone-* CSS tokens across updated components', () => {
      const tokenCheckedFiles = [
        'src/presentation/screens/HomeScreen.tsx',
        'src/presentation/components/StorageDiagnosticsModal.tsx',
        'src/presentation/components/GrammarCramLab.tsx',
      ];

      for (const relPath of tokenCheckedFiles) {
        const content = readFileSync(resolve(ROOT, relPath), 'utf8');
        expect(content, `${relPath} should use semantic --tone- tokens`).toContain(
          'var(--tone-'
        );
        expect(content, `${relPath} should not contain bg-amber-50/70`).not.toContain(
          'bg-amber-50/70'
        );
        expect(content, `${relPath} should not contain bg-rose-50/50`).not.toContain(
          'bg-rose-50/50'
        );
      }
    });
  });
});
