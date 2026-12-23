import { describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildGlossaryFromReadingPack,
  buildMinedWordCard,
  filterGlossaryForPassage,
  loadMinedWordTerms,
  mergeGlossaryItems,
  saveWordToSrs,
  tokenizeSentenceWithGlossary,
} from '../src/services/reader-mining';
import { convertLessonReadingToDokkai } from '../src/domain/assessment/dokkai-catalog';
import { DokkaiReaderWorkbench } from '../src/presentation/components/DokkaiReaderWorkbench';
import { db } from '../src/data/db/dexie-db';
import type { LessonPack } from '../src/domain/models/types';

describe('Reading Tap-to-Save (Reader Mining)', () => {
  beforeEach(async () => {
    try {
      await db.srs_cards.clear();
      await db.study_events.clear();
    } catch {
      // Node environments without IndexedDB mock still run pure unit tests
    }
  });

  it('merges reading.glossary with base vocab and fills missing Burmese/English fields', () => {
    const merged = mergeGlossaryItems(
      [{ term: '経済', reading: 'けいざい', meaningEn: 'economy', meaningMy: '' }],
      [
        { term: '経済', reading: '', meaningEn: '', meaningMy: 'စီးပွားရေး' },
        { term: '確認', reading: 'かくにん', meaningEn: 'confirmation', meaningMy: 'အတည်ပြုချက်' },
      ]
    );
    expect(merged).toHaveLength(2);
    expect(merged[0].meaningEn).toBe('economy');
    expect(merged[0].meaningMy).toBe('စီးပွားရေး');
    expect(merged[1].term).toBe('確認');
  });

  it('extracts pack.reading.glossary entries and matches conjugated verb stems safely', () => {
    const n5l06 = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'content/packs/n5/n5.l06.json'), 'utf8')
    ) as LessonPack;
    const base = convertLessonReadingToDokkai(n5l06).glossary;
    const extra = buildGlossaryFromReadingPack(n5l06);
    const merged = mergeGlossaryItems(base, extra);
    const matched = filterGlossaryForPassage(n5l06.reading.text, merged);

    // n5.l06 previously had 0 exact matches because vocab uses 〜ます form (飲みます/読みます/聞きます)
    expect(matched.length).toBeGreaterThanOrEqual(3);

    const tokens = tokenizeSentenceWithGlossary(
      'コーヒーを飲みながら本を読みました。',
      merged
    );
    const linkedTerms = tokens.filter((t) => t.item).map((t) => t.item!.term);
    expect(linkedTerms).toContain('飲みます');
    expect(linkedTerms).toContain('読みます');

    // Single kana particle must never match
    const noParticleTokens = tokenizeSentenceWithGlossary('私は本を読む', [
      { term: 'は', reading: 'は', meaningEn: 'topic marker', meaningMy: 'ကတ္တား' },
    ]);
    expect(noParticleTokens.some((t) => t.item)).toBe(false);
  });

  it('builds deterministic SRS cards preserving Burmese & English meanings and deduplicates saves', async () => {
    const item = {
      term: '確認',
      reading: 'かくにん',
      meaningEn: 'confirmation',
      meaningMy: 'အတည်ပြုချက်',
      level: 'N4' as const,
    };
    const card = buildMinedWordCard(item, 'n4.l06.r1', '大切な確認をしなければなりません。', '2026-12-24T00:00:00.000Z');
    expect(card.id).toBe('mine_vocab_確認');
    expect(card.meaning).toBe('confirmation');
    expect(card.meaningMy).toBe('အတည်ပြုချက်');
    expect(card.meaningMyanmar).toBe('အတည်ပြုချက်');
    expect(card.state).toBe('new');

    // Test deduplication via saveWordToSrs + loadMinedWordTerms when IndexedDB is available
    let idbAvailable = true;
    try {
      await db.srs_cards.count();
    } catch {
      idbAvailable = false;
    }
    if (idbAvailable) {
      const first = await saveWordToSrs(item, 'n4.l06.r1', '大切な確認をしなければなりません。');
      const second = await saveWordToSrs(item, 'n4.l06.r1', '大切な確認をしなければなりません。');
      expect(first.alreadyExisted).toBe(false);
      expect(second.alreadyExisted).toBe(true);
      expect(await db.srs_cards.count()).toBe(1);

      const savedTerms = await loadMinedWordTerms(['確認', '未保存']);
      expect(savedTerms.has('確認')).toBe(true);
      expect(savedTerms.has('未保存')).toBe(false);
    }
  });

  it('renders DokkaiReaderWorkbench with matched tap-to-save chips and supports extraGlossary', () => {
    const n4l06 = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'content/packs/n4/n4.l06.json'), 'utf8')
    ) as LessonPack;
    const passage = convertLessonReadingToDokkai(n4l06);
    const html = renderToString(
      React.createElement(DokkaiReaderWorkbench, {
        passage,
        embeddedMode: true,
        extraGlossary: [
          {
            term: '確認',
            reading: 'かくにん',
            meaningEn: 'confirmation',
            meaningMy: 'အတည်ပြုချက်',
            level: 'N4',
          },
        ],
      })
    );
    expect(html).toContain('data-testid="reader-matched-words"');
    expect(html).toContain('確認');
  });

  it('works cleanly across all 174 lesson packs without throwing', () => {
    let packsChecked = 0;
    let packsWithMatchedVocab = 0;
    for (const lvl of ['n5', 'n4', 'n3', 'n2']) {
      const dir = path.resolve(process.cwd(), 'content/packs', lvl);
      for (const file of fs.readdirSync(dir)) {
        if (!file.endsWith('.json')) continue;
        const pack = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) as LessonPack;
        const base = convertLessonReadingToDokkai(pack);
        const merged = mergeGlossaryItems(base.glossary, buildGlossaryFromReadingPack(pack));
        const matched = filterGlossaryForPassage(pack.reading.text, merged);
        if (matched.length > 0) packsWithMatchedVocab += 1;
        // Tokenize first paragraph cleanly
        const tokens = tokenizeSentenceWithGlossary(pack.reading.text, matched);
        expect(tokens.length).toBeGreaterThan(0);
        packsChecked += 1;
      }
    }
    expect(packsChecked).toBe(174);
    expect(packsWithMatchedVocab).toBeGreaterThanOrEqual(165);
  });
});
