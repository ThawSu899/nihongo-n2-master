import 'fake-indexeddb/auto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  CURATED_KANJI_CATALOG,
  getAllSearchableKanjiDetails,
  getOrDecomposeKanji,
  isKanjiChar,
} from '../src/domain/dictionary/kanji-catalog';
import { QuickSearchEngine } from '../src/domain/search/quick-search-engine';
import { db } from '../src/data/db/dexie-db';

describe('Kanji fallback elimination & QuickSearchEngine fixes', () => {
  beforeEach(async () => {
    await db.srs_cards.clear();
  });

  it('resolves 学 and 関 with real readings, meanings, strokes, and levels via getOrDecomposeKanji', () => {
    const gaku = getOrDecomposeKanji('学');
    expect(gaku.char).toBe('学');
    expect(gaku.level).toBe('N5');
    expect(gaku.strokes).toBe(8);
    expect(gaku.onyomi).toContain('ガク');
    expect(gaku.kunyomi).toContain('まな・ぶ');
    expect(gaku.meaningEn).not.toContain('Ideograph');
    expect(gaku.meaningMy).not.toContain('ဂျပန်စာလုံး');

    const kan = getOrDecomposeKanji('関');
    expect(kan.char).toBe('関');
    expect(kan.level).toBe('N3');
    expect(kan.strokes).toBe(14);
    expect(kan.onyomi).toContain('カン');
    expect(kan.kunyomi).toContain('かか・わる');
    expect(kan.meaningEn).not.toContain('Ideograph');
    expect(kan.meaningMy).not.toContain('ဂျပန်စာလုံး');
  });

  it('has 0 generic fallbacks across all 1,802 corpus kanji (packs + vocabularies + catalog)', async () => {
    const levels = ['n5', 'n4', 'n3', 'n2'] as const;
    const corpusChars = new Set<string>(Object.keys(CURATED_KANJI_CATALOG));

    for (const lvl of levels) {
      const dir = path.join(process.cwd(), 'content', 'packs', lvl);
      const files = (await fs.readdir(dir)).filter((f) => f.endsWith('.json'));
      for (const file of files) {
        const pack = JSON.parse(await fs.readFile(path.join(dir, file), 'utf8')) as {
          kanjis?: Array<{ char?: string }>;
          vocabularies?: Array<{ ja?: string }>;
        };
        for (const k of pack.kanjis ?? []) {
          if (k.char && isKanjiChar(k.char)) corpusChars.add(k.char);
        }
        for (const v of pack.vocabularies ?? []) {
          for (const ch of Array.from(v.ja ?? '')) {
            if (isKanjiChar(ch)) corpusChars.add(ch);
          }
        }
      }
    }

    expect(corpusChars.size).toBe(1802);
    expect(getAllSearchableKanjiDetails().length).toBe(1802);

    const fallbacks: string[] = [];
    for (const ch of corpusChars) {
      const d = getOrDecomposeKanji(ch);
      const hasReadings = d.onyomi.length + d.kunyomi.length > 0;
      const isGeneric =
        d.radicalName === 'かんじ' ||
        d.meaningEn.startsWith('Ideograph (') ||
        (d.meaningMy ?? '').startsWith('ဂျပန်စာလုံး (') ||
        !hasReadings ||
        d.strokes <= 0;
      if (isGeneric) {
        fallbacks.push(ch);
      }
    }

    expect(fallbacks).toEqual([]);
  });

  it('returns exact kanji FIRST for 学, 関, がく, and ガク and searches lesson vocabularies', async () => {
    const resGaku = await QuickSearchEngine.search('学');
    expect(resGaku.length).toBeGreaterThan(0);
    expect(resGaku[0]?.category).toBe('kanji');
    expect(resGaku[0]?.title).toBe('学');

    const resKan = await QuickSearchEngine.search('関');
    expect(resKan.length).toBeGreaterThan(0);
    expect(resKan[0]?.category).toBe('kanji');
    expect(resKan[0]?.title).toBe('関');

    const resHiraganaGaku = await QuickSearchEngine.search('がく');
    expect(resHiraganaGaku.length).toBeGreaterThan(0);
    expect(resHiraganaGaku[0]?.category).toBe('kanji');
    expect(resHiraganaGaku[0]?.title).toBe('学');

    const resKatakanaGaku = await QuickSearchEngine.search('ガク');
    expect(resKatakanaGaku.length).toBeGreaterThan(0);
    expect(resKatakanaGaku[0]?.category).toBe('kanji');
    expect(resKatakanaGaku[0]?.title).toBe('学');

    const resVocab = await QuickSearchEngine.search('おはようございます');
    expect(resVocab.some((r) => r.category === 'vocab' && r.title === 'おはようございます')).toBe(true);
  });
});
