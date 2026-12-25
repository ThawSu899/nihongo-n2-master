import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import {
  KANJI_CONFUSION_PAIRS,
  KanjiConfusionDrill,
  buildKanjiConfusionMarkdown,
} from '../src/presentation/components/KanjiConfusionDrill';

describe('Kanji Confusion Pairs Drill', () => {
  it('contains unique well-formed look-alike pairs with pure Unicode Burmese clues', () => {
    expect(KANJI_CONFUSION_PAIRS.length).toBeGreaterThanOrEqual(14);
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
  });
});
