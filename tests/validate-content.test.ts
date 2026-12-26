import { describe, it, expect } from 'vitest';
import { validateLessonPack } from '../scripts/validate-content.mjs';

describe('Content Integrity Validator', () => {
  it('passes cleanly for a valid lesson pack without false positives', () => {
    const validPack = {
      id: 'n3.l01',
      level: 'N3',
      title: 'Lesson 1',
      titleMy: 'သင်ခန်းစာ ၁',
      sentences: [
        {
          id: 'n3.l01.s001',
          ja: '今日はいい天気です。',
          kana: 'きょうはいいてんきです。',
          translation: { en: 'The weather is nice today.', my: 'ယနေ့ ရာသီဥတု ကောင်းပါသည်။' },
        },
      ],
      reading: {
        title: 'Reading',
        kanaText: 'きょうはいいひです。',
        translation: 'Today is a nice day.',
        translationMy: 'ယနေ့သည် ကောင်းမွန်သော နေ့တစ်နေ့ ဖြစ်ပါသည်။',
      },
      listening: {
        title: 'Listening',
        translation: 'Listening passage',
        translationMy: 'နားထောင်မှု လေ့ကျင့်ခန်း ဘာသာပြန်။',
        turns: [{ speaker: 'A', ja: 'こんにちは。', my: 'မင်္ဂလာပါ။' }],
      },
      kanjis: [
        {
          char: '日',
          kunyomi: ['ひ', 'か'],
          exampleVocab: [{ word: '今日', reading: 'きょう', meaningMy: 'ယနေ့' }],
        },
      ],
      questions: [
        {
          id: 'n3.l01.q001',
          promptMy: 'မှန်ကန်သော အဖြေကို ရွေးပါ။',
          explanation: '正しい使い方を学びましょう。',
        },
      ],
    };

    const issues = validateLessonPack(validPack);
    expect(issues).toHaveLength(0);
  });

  it('flags missing titleMy, kanji-in-kana, EN-in-MY, MY-in-EN, and ASCII kunyomi dot', () => {
    const brokenPack = {
      id: 'n2.l99',
      level: 'N2',
      title: 'Test Broken',
      sentences: [
        {
          id: 'n2.l99.s001',
          ja: '経済が成長する。',
          kana: '経済がせいちょうする。',
          translation: { en: 'စီးပွားရေး တိုးတက်သည်။', my: 'စီးပွားရေး' },
        },
      ],
      reading: {
        kanaText: '経済',
        translation: 'မြန်မာဘာသာပြန်',
        translationMy: 'English paragraph leaked inside Burmese field.',
      },
      listening: {
        translation: 'Listening',
        translationMy: '   ',
        turns: [{ speaker: 'A', ja: 'こんにちは。', my: 'Hello there' }],
      },
      kanjis: [
        {
          char: '行',
          kunyomi: ['い.く'],
          exampleVocab: [{ word: '銀行', reading: 'ぎんこう', meaningMy: 'Bank' }],
        },
      ],
      questions: [{ id: 'n2.l99.q001', explanation: 'Test' }],
    };

    const issues = validateLessonPack(brokenPack);
    const codes = issues.map((i: { code: string }) => i.code);
    expect(codes).toContain('MISSING_TITLE_MY');
    expect(codes).toContain('KANJI_IN_KANA');
    expect(codes).toContain('MYANMAR_IN_EN');
    expect(codes).toContain('KANJI_IN_READING_KANA');
    expect(codes).toContain('MYANMAR_IN_EN_TRANSLATION');
    expect(codes).toContain('ENGLISH_IN_TRANSLATION_MY');
    expect(codes).toContain('EMPTY_TRANSLATION_MY');
    expect(codes).toContain('KUNYOMI_ASCII_DOT');
    expect(codes).toContain('ENGLISH_IN_EXAMPLE_MY');
    expect(codes).toContain('TURNS_MY_NO_MYANMAR');
    expect(codes).toContain('MISSING_QUESTION_PROMPT_MY');

    const missingListeningPack = {
      id: 'n2.l98',
      level: 'N2',
      title: 'Missing Listening',
      titleMy: 'နားထောင် မရှိ',
      listening: { title: 'Listening', translation: 'Hello' },
    };
    const missingCodes = validateLessonPack(missingListeningPack).map((i: { code: string }) => i.code);
    expect(missingCodes).toContain('MISSING_LISTENING_TRANSLATION_MY');
    expect(missingCodes).toContain('MISSING_LISTENING_TURNS');
  });

  it('flags fake placeholder text and English leaks in listening turn Burmese fields', () => {
    const packWithBadTurns = {
      id: 'n5.l99',
      level: 'N5',
      title: 'Bad Turns',
      titleMy: 'မကောင်းသော အလှည့်များ',
      listening: {
        title: 'Listening',
        translation: 'Dialogue',
        translationMy: 'စကားပြော အကျဉ်းချုပ်။',
        turns: [
          {
            speaker: 'A',
            ja: 'こんにちは。',
            my: 'A: အခြေခံစကားပြော လေ့ကျင့်ခန်း (1)',
            translationMy: 'Hello.',
            myanmar: 'Hello.',
          },
        ],
      },
    };

    const codes = validateLessonPack(packWithBadTurns).map((i: { code: string }) => i.code);
    expect(codes).toContain('TURNS_MY_PLACEHOLDER');
    expect(codes).toContain('TURNS_MY_NON_MYANMAR');
  });
});
