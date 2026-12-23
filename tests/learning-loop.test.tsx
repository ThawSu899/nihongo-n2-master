import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  buildRecallPracticeSession,
  getSectionWeaknessStats,
  getWeakestItems,
  interleaveOldAndNew,
  loadDailyLoopState,
  loadWeaknessStore,
  pickRecommendedNextTask,
  recordPracticeAttempt,
  toggleDailyTask,
} from '../src/services/learning-loop';
import { DailyLoopCard } from '../src/presentation/components/DailyLoopCard';
import { ActiveRecallLab } from '../src/presentation/components/ActiveRecallLab';
import type { LessonPack } from '../src/domain/models/types';

function makeMiniPack(id: string, level: 'N4' | 'N3', word: string, kana: string, sentence: string): LessonPack {
  return {
    id,
    level,
    title: id,
    vocabularies: [
      { id: `${id}.v1`, ja: word, kana, en: 'word-en', meaningMy: 'စကားလုံး' },
    ],
    sentences: [
      {
        id: `${id}.s1`,
        ja: sentence,
        kana,
        translation: { en: 'example en', my: 'ဥပမာ မြန်မာ' },
      },
    ],
    listening: {
      title: 'Listening',
      audio: { kind: 'file', fileId: `/audio/${level.toLowerCase()}/l01.mp3`, lang: 'ja-JP' },
      turns: [{ speaker: 'A', ja: sentence, kana, en: 'en', my: 'မြန်မာ' }],
      transcript: sentence,
    },
  } as unknown as LessonPack;
}

describe('Learning Loop (5 improvements)', () => {
  const originalStorage = globalThis.localStorage;

  beforeEach(() => {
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
        for (const k of Object.keys(store)) delete store[k];
      },
    };
  });

  afterEach(() => {
    (globalThis as any).localStorage = originalStorage;
  });

  it('persists 5 daily tasks, recommends one clear next step, and resets automatically next day', () => {
    const day1 = new Date(2026, 11, 23, 10, 0);
    const day2 = new Date(2026, 11, 24, 9, 0);

    const initial = loadDailyLoopState(day1);
    expect(pickRecommendedNextTask(initial, { dueSrsCount: 5, weakItemCount: 2 })).toBe('srs_due');

    const afterSrs = toggleDailyTask('srs_due', day1);
    expect(afterSrs.completed.srs_due).toBe(true);
    expect(pickRecommendedNextTask(afterSrs, { dueSrsCount: 5, weakItemCount: 2 })).toBe('new_lesson');

    // Persists same day
    expect(loadDailyLoopState(day1).completed.srs_due).toBe(true);
    // Resets next calendar day
    expect(loadDailyLoopState(day2).completed.srs_due).toBe(false);
  });

  it('interleaves old and new items cleanly', () => {
    const mixed = interleaveOldAndNew(['O1', 'O2'], ['N1', 'N2', 'N3'], 5);
    expect(mixed).toEqual(['O1', 'N1', 'O2', 'N2', 'N3']);
  });

  it('tracks weakest items and sections and prioritizes them in weakness practice mode', () => {
    recordPracticeAttempt({
      itemId: 'n4.l01.v1',
      label: '準備',
      reading: 'じゅんび',
      section: 'context',
      level: 'N4',
      lessonId: 'n4.l01',
      isCorrect: false,
    });
    recordPracticeAttempt({
      itemId: 'n4.l01.v1',
      label: '準備',
      reading: 'じゅんび',
      section: 'context',
      level: 'N4',
      lessonId: 'n4.l01',
      isCorrect: false,
    });
    recordPracticeAttempt({
      itemId: 'n3.l01.v1',
      label: '進捗',
      reading: 'しんちょく',
      section: 'vocab',
      level: 'N3',
      lessonId: 'n3.l01',
      isCorrect: true,
    });

    const store = loadWeaknessStore();
    expect(getWeakestItems(store).map((w) => w.itemId)).toEqual(['n4.l01.v1']);
    expect(getSectionWeaknessStats(store)[0].section).toBe('context');

    const oldPack = makeMiniPack('n4.l01', 'N4', '準備', 'じゅんび', '会議の準備をします。');
    const newPack = makeMiniPack('n3.l01', 'N3', '進捗', 'しんちょく', '進捗を確認します。');

    const contextSession = buildRecallPracticeSession({
      currentPacks: [newPack],
      oldPacks: [oldPack],
      weaknessStore: store,
      mode: 'context',
      maxItems: 4,
    });
    expect(contextSession[0].contextSentence).toContain('（　　　）');
    expect(contextSession.some((e) => e.isOld)).toBe(true);
    expect(contextSession.some((e) => !e.isOld)).toBe(true);

    const weaknessSession = buildRecallPracticeSession({
      currentPacks: [newPack],
      oldPacks: [oldPack],
      weaknessStore: store,
      mode: 'weakness',
      maxItems: 4,
    });
    expect(weaknessSession[0].itemId).toBe('n4.l01.v1');
  });

  it('renders DailyLoopCard (5 Burmese tasks + Next Step) and ActiveRecallLab cleanly in SSR', () => {
    const loopHtml = renderToString(
      React.createElement(DailyLoopCard, {
        dueSrsCount: 4,
        activeLessonId: 'n3.l01',
        activeLessonLabel: 'N3 · D1 進捗',
        onStartStudy: () => {},
        onOpenSrs: () => {},
        onNavigate: () => {},
        onOpenTestsTab: () => {},
      })
    );
    expect(loopHtml).toContain('data-testid="home-daily-loop-card"');
    expect(loopHtml).toContain('data-testid="daily-loop-next-step"');
    expect(loopHtml).toContain('data-testid="daily-loop-task-srs_due"');
    expect(loopHtml).toContain('data-testid="daily-loop-task-new_lesson"');
    expect(loopHtml).toContain('data-testid="daily-loop-task-listening"');
    expect(loopHtml).toContain('data-testid="daily-loop-task-dictation_compare"');
    expect(loopHtml).toContain('data-testid="daily-loop-task-mistake_review"');

    const recallHtml = renderToString(
      React.createElement(ActiveRecallLab, { initialLevel: 'N3', isViewActive: true })
    );
    expect(recallHtml).toContain('data-testid="active-recall-lab"');
    expect(recallHtml).toContain('data-testid="recall-mode-interleaved"');
    expect(recallHtml).toContain('data-testid="recall-mode-context"');
    expect(recallHtml).toContain('data-testid="recall-mode-weakness"');
  });
});
