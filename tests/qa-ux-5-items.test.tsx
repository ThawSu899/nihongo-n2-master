import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildGlossaryFromReadingPack,
  dedupePassageGlossaryChips,
  filterGlossaryForPassage,
  mergeGlossaryItems,
} from '../src/services/reader-mining';
import {
  QuickSearchEngine,
  matchesLessonQuery,
} from '../src/domain/search/quick-search-engine';
import { StageMinimap } from '../src/presentation/components/StageMinimap';
import { LessonPack } from '../src/domain/models/types';

describe('QA UX 5-Item Regression Suite', () => {
  it('Item 1: n3.l41 listening turns have pure kana + English and questions match the dialogue', () => {
    const n3l41 = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'content/packs/n3/n3.l41.json'), 'utf8')
    ) as LessonPack;
    expect(n3l41.listening.turns.length).toBe(4);
    for (const t of n3l41.listening.turns) {
      expect(/[\u4E00-\u9FAF]/.test(t.kana)).toBe(false);
      expect(t.en.length).toBeGreaterThan(20);
    }

    const listeningQs = n3l41.questions.filter((q) =>
      n3l41.listening.questionIds.includes(q.id)
    );
    expect(listeningQs).toHaveLength(3);
    for (const q of listeningQs) {
      expect(q.choices).toHaveLength(4);
      expect(q.choices).toContain(q.answer);
      expect(q.prompt).toMatch(/会話|駅前|部屋|マンション|アパート/);
    }
  });

  it('Item 2: n5.l14 reading glossary chips deduplicate overlapping terms and keep Burmese/English meanings', () => {
    const n5l14 = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'content/packs/n5/n5.l14.json'), 'utf8')
    ) as LessonPack;
    const curated = buildGlossaryFromReadingPack(n5l14);
    const crossLessonDupes = [
      { term: '日本語学校', reading: 'にほんごがっこう', meaningEn: 'Japanese school', meaningMy: '' },
      { term: '辞書', reading: 'じしょ', meaningEn: 'dictionary', meaningMy: 'အဘိဓာန်' },
      { term: '学校', reading: 'がっこう', meaningEn: 'school', meaningMy: 'ကျောင်း' },
      { term: 'から', reading: 'から', meaningEn: 'from', meaningMy: 'မှ' },
    ];
    const combined = mergeGlossaryItems(curated, crossLessonDupes);
    const matched = filterGlossaryForPassage(n5l14.reading.text, combined);
    const deduped = dedupePassageGlossaryChips(
      matched,
      new Set(curated.map((g) => g.term))
    );

    const terms = deduped.map((d) => d.term);
    expect(new Set(terms).size).toBe(terms.length);
    expect(terms).toContain('日本語学校');
    expect(terms).toContain('電子辞書');
    expect(terms).not.toContain('辞書');
    expect(terms).not.toContain('学校');
    expect(terms).not.toContain('から');
    for (const d of deduped) {
      expect(d.meaningEn).toBeTruthy();
      expect(d.meaningMy).toBeTruthy();
    }
  });

  it('Item 4: lesson search matches "Lesson 14", "L14", "14", "n5.l14", and Burmese digits', async () => {
    const n5l14 = {
      id: 'n5.l14',
      level: 'N5',
      number: 14,
      title: 'Desires & Actions',
      grammarTopics: ['〜たい'],
    };
    expect(matchesLessonQuery(n5l14, 'Lesson 14')).toBe(true);
    expect(matchesLessonQuery(n5l14, 'L14')).toBe(true);
    expect(matchesLessonQuery(n5l14, '14')).toBe(true);
    expect(matchesLessonQuery(n5l14, 'n5.l14')).toBe(true);
    expect(matchesLessonQuery(n5l14, 'n5 14')).toBe(true);
    expect(matchesLessonQuery(n5l14, 'အခန်း ၁၄')).toBe(true);
    expect(matchesLessonQuery(n5l14, 'n4.l14')).toBe(false);

    const results = await QuickSearchEngine.search('Lesson 14');
    expect(results.some((r) => r.lessonId === 'n5.l14')).toBe(true);
    expect(results.some((r) => r.lessonId === 'n4.l14')).toBe(true);
  });

  it('Item 5: StageMinimap does NOT count skipped stages (< currentStage) as completed', () => {
    const html = renderToString(
      React.createElement(StageMinimap, {
        currentStage: 13,
        completedStages: new Set<number>([1]),
        stageAccuracies: {},
        onJumpToStage: () => {},
      })
    );
    expect(html).toContain('1/15 ပြီးစီး');
    expect(html).not.toContain('12/15 ပြီးစီး');
  });
});
