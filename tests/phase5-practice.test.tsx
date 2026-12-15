import 'fake-indexeddb/auto';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DEFAULT_USER_PROFILE } from '../src/data/db/dexie-db';
import { KanjiHandwritingPad } from '../src/presentation/components/KanjiHandwritingPad';
import { KanjiDrawer } from '../src/presentation/components/KanjiDrawer';
import { getOrDecomposeKanji } from '../src/domain/dictionary/kanji-catalog';
import {
  StudyActivityHeatmap,
  buildActivityHeatmapMatrix,
} from '../src/presentation/components/StudyActivityHeatmap';
import { ProgressScreen } from '../src/presentation/screens/ProgressScreen';
import {
  ConjugationKeigoLab,
  CONJUGATION_KEIGO_BANK,
} from '../src/presentation/components/ConjugationKeigoLab';
import { TestsScreen } from '../src/presentation/screens/TestsScreen';
import { GlobalShortcutProvider } from '../src/presentation/context/GlobalShortcutContext';

const ROOT = resolve(process.cwd());

describe('Phase 5 Practice: Handwriting, SRS Cram/Reverse, Heatmap & Conjugation/Keigo', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('1. Kanji Handwriting Practice Pad & KanjiDrawer integration', () => {
    it('renders Animation & Practice Writing toggle inside KanjiHandwritingPad and KanjiDrawer', () => {
      const padHtml = renderToString(
        React.createElement(KanjiHandwritingPad, {
          char: '日',
          strokeCount: 4,
        })
      );

      expect(padHtml).toContain('data-testid="kanji-handwriting-pad"');
      expect(padHtml).toContain('Animation');
      expect(padHtml).toContain('Practice Writing (手書き)');

      const kanjiDetail = getOrDecomposeKanji('日');
      const drawerHtml = renderToString(
        React.createElement(KanjiDrawer, {
          kanji: kanjiDetail,
          isOpen: true,
          onClose: vi.fn(),
        })
      );
      expect(drawerHtml).toContain('data-testid="kanji-handwriting-pad"');
    });
  });

  describe('2. SRSReviewScreen Cram Mode & Reverse Recall Mode', () => {
    it('wires srs-cram-toggle, srs-reverse-toggle, and FSRS-safe cram guard', () => {
      const srsSrc = readFileSync(
        resolve(ROOT, 'src/presentation/screens/SRSReviewScreen.tsx'),
        'utf8'
      );

      expect(srsSrc).toContain('data-testid="srs-cram-toggle"');
      expect(srsSrc).toContain('data-testid="srs-reverse-toggle"');
      expect(srsSrc).toContain('data-testid="srs-empty-cram-btn"');
      expect(srsSrc).toContain('data-testid="srs-reverse-front"');
      expect(srsSrc).toContain('if (isCramMode)');
    });
  });

  describe('3. 12-Week Study Activity Heatmap & ProgressScreen integration', () => {
    it('aggregates study sessions and SRS review logs into an 84-day (12x7) matrix', () => {
      const fixedNow = new Date('2026-12-15T12:00:00');
      const { columns, activeDaysCount, totalReviewsInWindow, totalMinutesInWindow } =
        buildActivityHeatmapMatrix(
          [
            { startedAt: '2026-12-15T08:00:00.000Z', durationSeconds: 1800 },
            { startedAt: '2026-12-10T09:00:00.000Z', durationSeconds: 2700 },
          ],
          [
            { reviewedAt: '2026-12-15T08:15:00.000Z' },
            { reviewedAt: '2026-12-15T08:16:00.000Z' },
            { reviewedAt: '2026-12-01T10:00:00.000Z' },
          ],
          12,
          fixedNow
        );

      expect(columns).toHaveLength(12);
      expect(columns.every((col) => col.length === 7)).toBe(true);
      expect(activeDaysCount).toBe(3);
      expect(totalMinutesInWindow).toBe(75);
      expect(totalReviewsInWindow).toBe(3);

      const html = renderToString(
        React.createElement(StudyActivityHeatmap, {
          sessions: [{ startedAt: '2026-12-15T08:00:00.000Z', durationSeconds: 1800 }],
          reviewLogs: [{ reviewedAt: '2026-12-15T08:15:00.000Z' }],
          weeks: 12,
          now: fixedNow,
        })
      );
      expect(html).toContain('data-testid="progress-activity-heatmap"');
      expect(html).toContain('1 active days');

      const progressHtml = renderToString(
        React.createElement(ProgressScreen, {
          profile: DEFAULT_USER_PROFILE,
          onNavigate: vi.fn(),
        })
      );
      expect(progressHtml).toContain('Study Activity Heatmap (Last 12 Weeks)');
    });
  });

  describe('4. Verb Conjugation & Keigo Drills inside TestsScreen', () => {
    it('contains valid conjugation and keigo items with Burmese explanations', () => {
      const conjCount = CONJUGATION_KEIGO_BANK.filter((i) => i.category === 'conjugation').length;
      const keigoCount = CONJUGATION_KEIGO_BANK.filter((i) => i.category === 'keigo').length;
      expect(conjCount).toBeGreaterThanOrEqual(7);
      expect(keigoCount).toBeGreaterThanOrEqual(7);

      for (const item of CONJUGATION_KEIGO_BANK) {
        expect(item.choices).toHaveLength(4);
        expect(item.choices).toContain(item.answerDisplay);
        expect(item.explanationMy.length).toBeGreaterThan(10);
      }
    });

    it('renders ConjugationKeigoLab standalone and via TestsScreen conjugation tab', () => {
      const labHtml = renderToString(React.createElement(ConjugationKeigoLab));
      expect(labHtml).toContain('data-testid="conjugation-keigo-lab"');
      expect(labHtml).toContain('Verb Conjugation &amp; Keigo Lab');
      expect(labHtml).toContain('Multiple Choice');
      expect(labHtml).toContain('Kana Typing');

      const testsHtml = renderToString(
        React.createElement(
          GlobalShortcutProvider,
          null,
          React.createElement(TestsScreen, {
            profile: DEFAULT_USER_PROFILE,
            onStartLessonTest: vi.fn(),
            defaultTab: 'conjugation',
          })
        )
      );
      expect(testsHtml).toContain('Conjugation &amp; Keigo');
      expect(testsHtml).toContain('data-testid="conjugation-keigo-lab"');
    });
  });
});
