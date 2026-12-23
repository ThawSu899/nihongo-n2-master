import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import {
  compareDictation,
  normalizeDictationText,
  stripSpeakerPrefix,
} from '../src/services/dictation-diff';
import { GrammarCompareLab } from '../src/presentation/components/GrammarCompareLab';
import { DictationLab } from '../src/presentation/components/DictationLab';

describe('Feature 13 & 14: Grammar Compare & Listen-and-Write Dictation', () => {
  it('normalizes punctuation/whitespace and strips speaker labels for dictation', () => {
    expect(normalizeDictationText(' 佐々木さん、 準備はどうですか。 ')).toBe(
      '佐々木さん準備はどうですか'
    );
    expect(stripSpeakerPrefix('課長：明日の午前中までに提出してください。')).toBe(
      '明日の午前中までに提出してください。'
    );
    expect(stripSpeakerPrefix('Sasaki: はい、分かりました。')).toBe('はい、分かりました。');
  });

  it('scores exact match at 100% with Burmese praise and zero diffs', () => {
    const res = compareDictation(
      '明日の十時までに提出します',
      '明日の十時までに提出します。'
    );
    expect(res.score).toBe(100);
    expect(res.isExact).toBe(true);
    expect(res.missingParts).toEqual([]);
    expect(res.extraParts).toEqual([]);
    expect(res.feedbackMy).toContain('တိကျမှန်ကန်ပါသည်');
  });

  it('identifies missing and extra segments clearly with Burmese feedback', () => {
    const res = compareDictation(
      '明日の十一時までにします',
      '明日の十時までに提出します。'
    );
    expect(res.isExact).toBe(false);
    expect(res.score).toBeGreaterThan(50);
    expect(res.score).toBeLessThan(100);
    expect(res.missingParts).toContain('提出');
    expect(res.extraParts).toContain('一');
    expect(res.feedbackMy.length).toBeGreaterThan(10);
  });

  it('handles empty user input at 0% with Burmese guidance', () => {
    const res = compareDictation('   ', 'おはようございます。');
    expect(res.score).toBe(0);
    expect(res.isExact).toBe(false);
    expect(res.missingParts).toEqual(['おはようございます']);
    expect(res.feedbackMy).toContain('အရင်ရိုက်ထည့်');
  });

  it('renders GrammarCompareLab and DictationLab cleanly in SSR', () => {
    const compareHtml = renderToString(
      React.createElement(GrammarCompareLab, { initialLevel: 'N3' })
    );
    expect(compareHtml).toContain('data-testid="grammar-compare-lab"');
    expect(compareHtml).toContain('data-testid="grammar-compare-select-a"');
    expect(compareHtml).toContain('data-testid="grammar-compare-select-b"');
    expect(compareHtml).toContain('သဒ္ဒါပုံစံ နှိုင်းယှဉ်ချက်');

    const dictationHtml = renderToString(
      React.createElement(DictationLab, { initialLevel: 'N3', isViewActive: true })
    );
    expect(dictationHtml).toContain('data-testid="dictation-lab"');
    expect(dictationHtml).toContain('data-testid="dictation-lesson-select"');
    expect(dictationHtml).toContain('နားထောင်ပြီး ရိုက်လေ့ကျင့်ခန်း');
  });
});
