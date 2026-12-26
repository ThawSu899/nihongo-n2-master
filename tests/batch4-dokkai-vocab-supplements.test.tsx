import 'fake-indexeddb/auto';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import dokkaiSupplementJson from '../content/supplements/dokkai-passages.json';
import vocabSupplementJson from '../content/supplements/vocab-supplements.json';
import kanjiSupplementJson from '../content/supplements/kanji-supplements.json';
import { CURATED_DOKKAI_CATALOG, DokkaiPassageModel } from '../src/domain/assessment/dokkai-catalog';
import { DokkaiReaderWorkbench } from '../src/presentation/components/DokkaiReaderWorkbench';
import { ALL_DOKKAI_PASSAGES, SUPPLEMENT_DOKKAI_PASSAGES } from '../src/presentation/screens/TestsScreen';
import { DOKKAI_TRANSLATIONS_MY } from '../src/presentation/components/tests/dokkai-translations-my';
import {
  SUPPLEMENT_KANJIS,
  SUPPLEMENT_VOCABULARIES,
  mergeSupplementKanjiForLevel,
  mergeSupplementVocabForLevel,
} from '../src/presentation/screens/LevelBulkStudyScreen';
import { GlobalShortcutProvider } from '../src/presentation/context/GlobalShortcutContext';

const HAS_MYANMAR = /[\u1000-\u104F]/;
const HAS_ZAWGYI = /[\u1060-\u1097]/;

describe('Batch 4 Dokkai, Vocab, and Missing Everyday Kanji Supplements', () => {
  it('loads 16 original JLPT N5-N2 Dokkai passages with valid sentence evidence & clean Burmese', () => {
    const passages = dokkaiSupplementJson.passages as DokkaiPassageModel[];
    expect(passages.length).toBe(16);
    expect(SUPPLEMENT_DOKKAI_PASSAGES.length).toBe(16);
    expect(ALL_DOKKAI_PASSAGES.length).toBe(CURATED_DOKKAI_CATALOG.length + 16);

    const curatedIds = new Set(CURATED_DOKKAI_CATALOG.map((p) => p.id));
    const counts = { N5: 0, N4: 0, N3: 0, N2: 0 };

    for (const p of passages) {
      expect(curatedIds.has(p.id)).toBe(false);
      counts[p.level]++;
      const sentenceIds = new Set(p.paragraphs.flatMap((para) => para.sentences.map((s) => s.id)));
      expect(sentenceIds.size).toBeGreaterThanOrEqual(2);

      for (const g of p.glossary) {
        expect(g.meaningMy).toBeTruthy();
        expect(HAS_MYANMAR.test(g.meaningMy!)).toBe(true);
        expect(HAS_ZAWGYI.test(g.meaningMy!)).toBe(false);
      }

      for (const q of p.questions) {
        expect(q.choices).toHaveLength(4);
        expect(new Set(q.choices).size).toBe(4);
        expect(q.choices).toContain(q.answer);
        expect(HAS_MYANMAR.test(q.explanation)).toBe(true);
        expect(HAS_ZAWGYI.test(q.explanation)).toBe(false);
        expect(q.evidenceSentenceIds.length).toBeGreaterThan(0);
        for (const evId of q.evidenceSentenceIds) {
          expect(sentenceIds.has(evId)).toBe(true);
        }
      }
    }

    expect(counts).toEqual({ N5: 4, N4: 4, N3: 4, N2: 4 });
  });

  it('renders DokkaiReaderWorkbench with ALL_DOKKAI_PASSAGES and JLPT level filter controls', () => {
    const html = renderToString(
      React.createElement(
        GlobalShortcutProvider,
        null,
        React.createElement(DokkaiReaderWorkbench, {
          availablePassages: ALL_DOKKAI_PASSAGES,
        })
      )
    );

    expect(html).toContain('data-testid="dokkai-level-filter"');
    expect(html).toContain('All (19)');
    expect(html).toContain('N5 (4)');
    expect(html).toContain('N4 (4)');
    expect(html).toContain('N3 (4)');
    expect(html).toContain('N2 (7)');
  });

  it('renders collapsible Burmese passage translation toggle collapsed by default when passageTranslationMy is provided', () => {
    const sample = CURATED_DOKKAI_CATALOG[0];
    const html = renderToString(
      React.createElement(
        GlobalShortcutProvider,
        null,
        React.createElement(DokkaiReaderWorkbench, {
          passage: sample,
          passageTranslationMy: 'စမ်းသပ် မြန်မာဘာသာပြန် စာပိုဒ်။',
        })
      )
    );

    expect(html).toContain('data-testid="dokkai-burmese-translation-toggle"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('မြန်မာဘာသာပြန် ပြရန်');
    expect(html).not.toContain('data-testid="dokkai-burmese-translation-body"');
    expect(html).not.toContain('စမ်းသပ် မြန်မာဘာသာပြန် စာပိုဒ်။');
  });

  it('provides pure-Unicode Burmese translations for all 19 standalone Dokkai passages and renders the toggle in standalone mode', () => {
    const allIds = ALL_DOKKAI_PASSAGES.map((p) => p.id);
    const mapIds = Object.keys(DOKKAI_TRANSLATIONS_MY);
    expect(allIds).toHaveLength(19);
    expect(mapIds).toHaveLength(19);
    expect(new Set(mapIds)).toEqual(new Set(allIds));

    for (const id of allIds) {
      const text = DOKKAI_TRANSLATIONS_MY[id];
      expect(text, `Missing translation for ${id}`).toBeTruthy();
      expect(HAS_MYANMAR.test(text), `Non-Myanmar text for ${id}`).toBe(true);
      expect(HAS_ZAWGYI.test(text), `Zawgyi detected in ${id}`).toBe(false);
    }

    const html = renderToString(
      React.createElement(
        GlobalShortcutProvider,
        null,
        React.createElement(DokkaiReaderWorkbench, {
          availablePassages: ALL_DOKKAI_PASSAGES,
          passageTranslationsMyById: DOKKAI_TRANSLATIONS_MY,
        })
      )
    );

    expect(html).toContain('data-testid="dokkai-burmese-translation-toggle"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('မြန်မာဘာသာပြန် ပြရန်');
    expect(html).not.toContain('data-testid="dokkai-burmese-translation-body"');
  });

  it('loads 43 missing everyday Kanji and 69 net-new N4-N2 vocab entries with deduplication', () => {
    expect(kanjiSupplementJson.kanjis.length).toBe(43);
    expect(SUPPLEMENT_KANJIS.length).toBe(43);
    expect(vocabSupplementJson.vocabularies.length).toBe(69);
    expect(SUPPLEMENT_VOCABULARIES.length).toBe(69);

    const kCounts = { N5: 0, N4: 0, N3: 0, N2: 0 };
    for (const k of SUPPLEMENT_KANJIS) {
      kCounts[k.jlptLevel]++;
      expect(HAS_MYANMAR.test(k.meaningBurmese)).toBe(true);
      expect(HAS_ZAWGYI.test(k.meaningBurmese)).toBe(false);
      expect(k.onyomi.length + k.kunyomi.length).toBeGreaterThan(0);
    }
    expect(kCounts).toEqual({ N5: 6, N4: 9, N3: 14, N2: 14 });

    const vCounts = { N4: 0, N3: 0, N2: 0 };
    for (const v of SUPPLEMENT_VOCABULARIES) {
      vCounts[v.level as 'N4' | 'N3' | 'N2']++;
      expect(HAS_MYANMAR.test(v.meaningMy || v.my || '')).toBe(true);
      expect(HAS_ZAWGYI.test(v.meaningMy || v.my || '')).toBe(false);
    }
    expect(vCounts).toEqual({ N4: 26, N3: 20, N2: 23 });

    // Deduplication check: already-loaded items are never duplicated
    const existingSample = SUPPLEMENT_VOCABULARIES[0];
    const mergedVocab = mergeSupplementVocabForLevel([existingSample], existingSample.level);
    expect(mergedVocab.filter((v) => v.ja === existingSample.ja)).toHaveLength(1);

    const existingKanji = SUPPLEMENT_KANJIS[0];
    const mergedKanji = mergeSupplementKanjiForLevel([existingKanji], existingKanji.jlptLevel);
    expect(mergedKanji.filter((k) => k.literal === existingKanji.literal)).toHaveLength(1);
  });
});
