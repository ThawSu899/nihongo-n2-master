import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  TodayJlptPlanCard,
  computeDaysUntilIso,
  computeWeakestJlptSkill,
} from '../src/presentation/components/TodayJlptPlanCard';
import { MasteryRecord } from '../src/domain/models/types';

function makeMastery(scores: MasteryRecord['scores']): MasteryRecord {
  return {
    lessonId: 'n5.l01',
    state: 'learning',
    scores,
    evidenceCounts: { vocab: 1, kanji: 1, grammar: 1, reading: 1, listening: 1 },
    passedThresholds: false,
    failedSkills: [],
    consecutiveFailures: 0,
    isProvisional: false,
    needsRefresh: false,
    history: [],
  };
}

describe('TodayJlptPlanCard', () => {
  it('computes the weakest JLPT skill across mastery records (0..1 and 0..100 scales)', () => {
    expect(computeWeakestJlptSkill(undefined)).toBeNull();
    const weakest = computeWeakestJlptSkill({
      a: makeMastery({ vocab: 0.9, kanji: 0.8, grammar: 0.7, reading: 0.5, listening: 0.85, overall: 0.75 }),
      b: makeMastery({ vocab: 0.8, kanji: 0.8, grammar: 0.8, reading: 0.6, listening: 0.9, overall: 0.78 }),
    });
    expect(weakest).toEqual({ skill: 'reading', avgPct: 55 });
  });

  it('computes non-negative days until target exam date', () => {
    expect(computeDaysUntilIso('2027-07-04', new Date(2027, 6, 1))).toBe(3);
    expect(computeDaysUntilIso('2026-01-01', new Date(2027, 0, 2))).toBe(0);
  });

  it('renders exam countdown, due SRS count, and weakest-skill launcher', () => {
    const html = renderToStaticMarkup(
      React.createElement(TodayJlptPlanCard, {
        masteryRecords: {
          a: makeMastery({ vocab: 0.9, kanji: 0.8, grammar: 0.45, reading: 0.8, listening: 0.8, overall: 0.75 }),
        },
        dueSrsCount: 14,
        activeLevel: 'N2',
        referenceDate: new Date(2027, 0, 2),
        onStartStudy: () => {},
        onOpenSrs: () => {},
        onOpenTests: () => {},
      })
    );
    expect(html).toContain('data-testid="today-plan-card"');
    expect(html).toContain('14 due');
    expect(html).toContain('Focus: Grammar (45%)');
    expect(html).toContain('JLPT 2027-07-04');
    expect(html).toContain('30m သဒ္ဒါ');
  });
});
