import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import {
  KANJI_CONFUSION_PAIRS,
  KANJI_CONFUSION_WRONG_KEY,
  KanjiConfusionDrill,
  buildKanjiConfusionMarkdown,
  loadWrongPairIds,
  saveWrongPairIds,
} from '../src/presentation/components/KanjiConfusionDrill';
import {
  buildGrammarCompareMarkdown,
  buildGrammarCompareQuizItems,
} from '../src/presentation/components/GrammarCompareLab';
import {
  CHOUKAI_BOOKMARKS_STORAGE_KEY,
  loadChoukaiBookmarks,
  saveChoukaiBookmarks,
} from '../src/presentation/components/ChoukaiWorkbench';

describe('Kanji Confusion Pairs Drill', () => {
  it('contains unique well-formed look-alike pairs with pure Unicode Burmese clues', () => {
    expect(KANJI_CONFUSION_PAIRS.length).toBe(42);
    const ids = new Set<string>();
    for (const pair of KANJI_CONFUSION_PAIRS) {
      expect(ids.has(pair.id)).toBe(false);
      ids.add(pair.id);
      expect(pair.left.char).not.toBe(pair.right.char);
      for (const side of [pair.left, pair.right]) {
        expect(side.meaningEn.length).toBeGreaterThan(0);
        expect(/[\u1000-\u104F]/.test(side.meaningMy)).toBe(true);
        expect(/[\u1060-\u1097]/.test(side.meaningMy)).toBe(false);
        expect(/[\u1000-\u104F]/.test(side.visualClueMy)).toBe(true);
        expect(/[\u1060-\u1097]/.test(side.visualClueMy)).toBe(false);
      }
    }
  });

  it('builds clean NotebookLM clinic markdown with TAK OCR guardrail and renders study cards', () => {
    const md = buildKanjiConfusionMarkdown(KANJI_CONFUSION_PAIRS.slice(0, 2));
    expect(md).toContain('TAK PDF OCR');
    expect(md).toContain('待 vs 持');
    expect(md).toContain('休 vs 体');

    const html = renderToString(React.createElement(KanjiConfusionDrill));
    expect(html).toContain('data-testid="kanji-confusion-drill"');
    expect(html).toContain('待 vs 持');
    expect(html).toContain('保 vs 補');
    expect(html).toContain('kanji-confusion-notebooklm-btn');
    expect(html).toContain('kanji-confusion-wrong-filter-btn');
  });

  it('persists wrong-only pair IDs and builds Grammar Compare quiz & NotebookLM markdown', () => {
    const store = new Map<string, string>();
    const origLS = (globalThis as any).localStorage;
    (globalThis as any).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
    };
    try {
      saveWrongPairIds(['wait-hold', 'wait-hold', 'cow-noon']);
      expect(JSON.parse(store.get(KANJI_CONFUSION_WRONG_KEY) || '[]')).toEqual(['wait-hold', 'cow-noon']);
      expect(loadWrongPairIds()).toEqual(['wait-hold', 'cow-noon']);

      saveChoukaiBookmarks(['s1:l1', 's1:l1', 's1:l2']);
      expect(JSON.parse(store.get(CHOUKAI_BOOKMARKS_STORAGE_KEY) || '[]')).toEqual(['s1:l1', 's1:l2']);
      expect(loadChoukaiBookmarks()).toEqual(['s1:l1', 's1:l2']);
    } finally {
      (globalThis as any).localStorage = origLS;
    }

    const fakeA = {
      grammar: { id: 'gA', pattern: '〜ほど', meaning: 'to the extent', meaningMy: 'လောက်', formation: 'V + ほど' },
      lessonId: 'n3.l41',
      level: 'N3' as const,
      examples: [{ id: 's1', ja: '涙が出るほど笑った。', my: 'မျက်ရည်ထွက်လောက်အောင် ရယ်ခဲ့သည်။', en: 'Laughed to tears.' }],
    };
    const fakeB = {
      grammar: { id: 'gB', pattern: '〜くらい', meaning: 'about / degree', meaningMy: 'ခန့်', formation: 'N + くらい' },
      lessonId: 'n3.l41',
      level: 'N3' as const,
      examples: [{ id: 's2', ja: '10分くらい歩いた。', my: '၁၀ မိနစ်ခန့် လမ်းလျှောက်ခဲ့သည်။', en: 'Walked about 10 min.' }],
    };
    const quiz = buildGrammarCompareQuizItems(fakeA as any, fakeB as any);
    expect(quiz).toHaveLength(2);
    expect(quiz[0].answerSide).toBe('A');
    expect(quiz[1].answerSide).toBe('B');

    const compareMd = buildGrammarCompareMarkdown(fakeA as any, fakeB as any);
    expect(compareMd).toContain('TAK PDF OCR');
    expect(compareMd).toContain('〜ほど vs 〜くらい');
    expect(compareMd).toContain('涙が出るほど笑った。');
  });
});
