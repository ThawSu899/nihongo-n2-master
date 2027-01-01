import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  KanjiRecallQuizModal,
  buildKanjiRecallDeck,
} from '../src/presentation/components/KanjiRecallQuizModal';
import { KanjiCardItem } from '../src/domain/curriculum/kanji-extractor';

function makeKanji(literal: string, meaningBurmese = 'လေ့လာသည်'): KanjiCardItem {
  return {
    id: `k-${literal}`,
    literal,
    jlptLevel: 'N5',
    strokeCount: 8,
    onyomi: ['ガク'],
    kunyomi: ['まな.ぶ'],
    meaningEn: 'study',
    meaningBurmese,
    examples: [],
  };
}

describe('KanjiRecallQuizModal', () => {
  it('deduplicates Kanji, prefers entries with Burmese meaning, and caps deck size', () => {
    const pool = [
      makeKanji('学'),
      makeKanji('学'),
      makeKanji('校'),
      makeKanji('本', ''),
    ];
    expect(buildKanjiRecallDeck(pool, 10).map((k) => k.literal)).toEqual(['学', '校']);
    const bigPool = Array.from({ length: 15 }, (_, i) => makeKanji(String.fromCharCode(0x4e00 + i)));
    expect(buildKanjiRecallDeck(bigPool, 10)).toHaveLength(10);
  });

  it('hides the target Kanji glyph before reveal and renders meaning + stroke hint + reveal button', () => {
    const html = renderToStaticMarkup(
      React.createElement(KanjiRecallQuizModal, {
        isOpen: true,
        onClose: () => {},
        kanjiPool: [makeKanji('学', 'ပညာသင်ကြားသည်')],
        level: 'N5',
      })
    );
    expect(html).toContain('data-testid="kanji-recall-quiz-modal"');
    expect(html).toContain('data-testid="kanji-recall-reveal-btn"');
    expect(html).toContain('ပညာသင်ကြားသည်');
    expect(html).toContain('画数: 8');
    expect(html).not.toContain('>学<');
  });
});
