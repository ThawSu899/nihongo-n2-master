import 'fake-indexeddb/auto';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { KanjiStrokePlayer } from '../src/presentation/components/KanjiStrokePlayer';
import { KanjiDetailModal } from '../src/presentation/components/KanjiDetailModal';
import { KanjiDrawer } from '../src/presentation/components/KanjiDrawer';
import {
  clearKanjiStrokeCache,
  getCachedKanjiStrokes,
  loadKanjiStrokeCatalog,
  loadKanjiStrokes,
} from '../src/presentation/utils/kanji-stroke-loader';
import { extractKanjiForLevel, KanjiCardItem } from '../src/domain/curriculum/kanji-extractor';
import { CURATED_KANJI_CATALOG, getOrDecomposeKanji } from '../src/domain/dictionary/kanji-catalog';
import { KANJI_GAP_CATALOG } from '../src/domain/dictionary/kanji-gap-catalog';

const SAMPLE_STROKES = [
  'M27.5,19.2c3.2,3.1,6.5,8.4,7.4,10.9',
  'M48.5,14.5c2.2,3.1,5.1,8.1,5.9,11.1',
  'M74.2,13.6c0.3,1.2-0.1,2.6-0.8,3.6c-2.6,3.8-6.4,8.6-9.5,12.1',
];

describe('Kanji Study View & Offline KanjiVG Stroke Player', () => {
  beforeEach(() => {
    clearKanjiStrokeCache();
  });

  describe('1. Lazy-loaded Offline KanjiVG Stroke Dataset', () => {
    it('lazy-loads filtered KanjiVG paths for deck Kanji and caches in memory', async () => {
      expect(getCachedKanjiStrokes('学')).toBeUndefined();

      const catalog = await loadKanjiStrokeCatalog();
      expect(catalog).not.toBeNull();

      const gakuStrokes = await loadKanjiStrokes('学');
      expect(Array.isArray(gakuStrokes)).toBe(true);
      expect(gakuStrokes!.length).toBe(8);
      expect(gakuStrokes![0]).toMatch(/^M/);

      // Subsequent lookup is synchronous via cache
      expect(getCachedKanjiStrokes('学')).toEqual(gakuStrokes);
    });

    it('contains KanjiVG stroke data for every Kanji extracted in N5-N2 decks', async () => {
      const levels: ('N5' | 'N4' | 'N3' | 'N2')[] = ['N5', 'N4', 'N3', 'N2'];
      for (const level of levels) {
        const deck = await extractKanjiForLevel(level);
        const missing: string[] = [];
        for (const item of deck) {
          const strokes = await loadKanjiStrokes(item.literal);
          if (!strokes || strokes.length === 0) {
            missing.push(item.literal);
          }
        }
        expect(missing).toEqual([]);
      }
    }, 30000);

    it('returns null gracefully when stroke data is missing for a non-deck character', async () => {
      await loadKanjiStrokeCatalog();
      const missing = await loadKanjiStrokes('NOT_A_KANJI');
      expect(missing).toBeNull();
      expect(getCachedKanjiStrokes('NOT_A_KANJI')).toBeNull();
      expect(await loadKanjiStrokes('')).toBeNull();
    });
  });

  describe('2. KanjiStrokePlayer Rendering & Playback Controls', () => {
    it('renders SVG stroke paths with CSS stroke-dashoffset animation and Play/Replay controls', () => {
      const html = renderToString(
        React.createElement(KanjiStrokePlayer, {
          char: '学',
          strokesOverride: SAMPLE_STROKES,
          activeStep: 2,
          isPlaying: true,
          showStepPills: true,
        })
      );

      expect(html).toContain('data-testid="kanji-stroke-player"');
      expect(html).toContain('data-testid="kanji-stroke-svg"');
      expect(html).toContain('stroke-dasharray="1"');
      expect(html).toContain('kanji-stroke-animate');
      expect(html).toContain('Pause');
      expect(html).toContain('Replay');
      expect(html).toContain('data-stroke-index="1"');
      expect(html).toContain('data-stroke-index="2"');
      expect(html).not.toContain('data-stroke-index="3"');
      expect(html).toContain('>3<');
    });

    it('renders Play state when paused cleanly', () => {
      const html = renderToString(
        React.createElement(KanjiStrokePlayer, {
          char: '学',
          strokesOverride: SAMPLE_STROKES,
          activeStep: 1,
          isPlaying: false,
        })
      );

      expect(html).toContain('data-testid="kanji-stroke-play-btn"');
      expect(html).toContain('data-testid="kanji-stroke-replay-btn"');
      expect(html).toContain('Play');
      expect(html).not.toContain('kanji-stroke-animate');
    });

    it('handles null or empty stroke data gracefully without crashing', () => {
      const nullHtml = renderToString(
        React.createElement(KanjiStrokePlayer, {
          char: '龖',
          strokeCount: 32,
          strokesOverride: null,
        })
      );

      expect(nullHtml).toContain('data-testid="kanji-stroke-player"');
      expect(nullHtml).toContain('data-testid="kanji-stroke-fallback-glyph"');
      expect(nullHtml).toContain('龖');
      expect(nullHtml).toContain('data-testid="kanji-stroke-missing-notice"');
      expect(nullHtml).not.toContain('data-testid="kanji-stroke-svg"');
      expect(nullHtml).toContain('disabled=""');

      const emptyHtml = renderToString(
        React.createElement(KanjiStrokePlayer, {
          char: '々',
          strokesOverride: [],
        })
      );

      expect(emptyHtml).toContain('data-testid="kanji-stroke-fallback-glyph"');
      expect(emptyHtml).toContain('data-testid="kanji-stroke-missing-notice"');
    });
  });

  describe('3. KanjiDetailModal & KanjiDrawer Integration', () => {
    const sampleKanji: KanjiCardItem = {
      id: 'n5-k-gaku',
      literal: '学',
      jlptLevel: 'N5',
      onyomi: ['ガク'],
      kunyomi: ['まな・ぶ'],
      meaningBurmese: 'သင်ယူသည် / ပညာသင်သည်',
      meaningEn: 'Study / Learning / School',
      strokeCount: 8,
      radicals: ['宀 (crown)', '子 (child)'],
      examples: [
        {
          word: '学生',
          reading: 'がくせい',
          meaningBurmese: 'ကျောင်းသား / ကျောင်းသူ',
        },
      ],
    };

    it('renders KanjiDetailModal with KanjiStrokePlayer, Replay control, and Burmese leading-[1.68]', () => {
      const html = renderToString(
        React.createElement(KanjiDetailModal, {
          kanji: sampleKanji,
          isOpen: true,
          onClose: vi.fn(),
        })
      );

      expect(html).toContain('data-testid="kanji-stroke-player"');
      expect(html).toContain('Auto Play');
      expect(html).toContain('Replay');
      expect(html).toContain('font-myanmar');
      expect(html).toContain('leading-[1.68]');
      expect(html).toContain('သင်ယူသည် / ပညာသင်သည်');
      expect(html).toContain('ガク');
      expect(html).toContain('まな・ぶ');
      expect(html).toContain('学生');
    });

    it('renders KanjiDrawer with embedded KanjiStrokePlayer and Burmese leading-[1.68]', () => {
      const detail = getOrDecomposeKanji('契');
      const html = renderToString(
        React.createElement(KanjiDrawer, {
          kanji: detail,
          isOpen: true,
          onClose: vi.fn(),
        })
      );

      expect(html).toContain('STROKE ORDER (筆順アニメーション)');
      expect(html).toContain('data-testid="kanji-stroke-player"');
      expect(html).toContain('leading-[1.68]');
      expect(html).toContain('font-myanmar');
    });
  });

  describe('4. Gap Kanji Catalog & Burmese QA Gates', () => {
    it('spreads 600 gap Kanji into CURATED_KANJI_CATALOG while preserving existing entries', () => {
      const gapEntries = Object.values(KANJI_GAP_CATALOG);
      expect(gapEntries.length).toBe(600);
      expect(Object.keys(CURATED_KANJI_CATALOG).length).toBeGreaterThanOrEqual(1148);
      // Existing entry remains untouched
      expect(CURATED_KANJI_CATALOG['契']?.meaningEn).toContain('Pledge');
      // New gap entry is present
      expect(CURATED_KANJI_CATALOG['自']?.char).toBe('自');
    });

    it('passes Burmese Unicode, Zawgyi, leakage, length, and uniqueness checks across all 600 gap Kanji', () => {
      const entries = Object.values(KANJI_GAP_CATALOG);
      const seenMeanings = new Set<string>();

      for (const entry of entries) {
        const my = (entry.meaningMy || '').trim();
        expect(my).toMatch(/[\u1000-\u109F]/);
        expect(my).not.toMatch(/[\u1060-\u1097]/);
        expect(my).not.toMatch(/[A-Za-z]{2,}/);
        expect(my).not.toMatch(/[\u3040-\u30FF\u4E00-\u9FAF]/);
        expect(my.length).toBeLessThanOrEqual(60);
        expect(seenMeanings.has(my)).toBe(false);
        seenMeanings.add(my);

        expect(entry.examples.length).toBeGreaterThanOrEqual(2);
        for (const ex of entry.examples) {
          const exMy = (ex.meaningMy || '').trim();
          expect(exMy).toMatch(/[\u1000-\u109F]/);
          expect(exMy).not.toMatch(/[\u1060-\u1097]/);
          expect(exMy).not.toMatch(/[A-Za-z]{2,}/);
          expect(exMy).not.toMatch(/[\u3040-\u30FF\u4E00-\u9FAF]/);
          expect(exMy.length).toBeLessThanOrEqual(60);
        }
      }
    });
  });
});
