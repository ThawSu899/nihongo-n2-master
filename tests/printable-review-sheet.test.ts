import { describe, it, expect } from 'vitest';
import {
  buildPrintableWeakSpotHtml,
  escapeHtml,
} from '../src/services/printable-review-sheet';
import { SRSCard } from '../src/domain/models/types';

function makeCard(prompt: string, lapses: number, isLeech: boolean): SRSCard {
  return {
    id: `c-${prompt}`,
    itemId: `i-${prompt}`,
    lessonId: 'n2.l01',
    itemType: 'vocab',
    facet: 'meaning',
    prompt,
    reading: 'べんきょう',
    meaning: 'လေ့လာသည်',
    state: 'review',
    intervalDays: 1,
    repetition: 1,
    stability: 1,
    difficulty: 5,
    lapses,
    isLeech,
    due: '2027-01-02T00:00:00.000Z',
  };
}

describe('printable-review-sheet', () => {
  it('escapes HTML special characters safely', () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe(
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'
    );
  });

  it('builds A4 printable review HTML with Japanese/Burmese rules and escaped user content', () => {
    const html = buildPrintableWeakSpotHtml({
      level: 'N2',
      generatedDate: '2027-01-02',
      weakCards: [makeCard('勉強<script>', 4, true)],
      failedLessons: [{ lessonId: 'n2.l03', failedSkills: ['reading', 'listening'] }],
      notes: [
        {
          lessonId: 'n2.l01',
          bookmarked: true,
          notes: 'Review ようにする vs ようになる',
          updatedAt: '2027-01-02T00:00:00.000Z',
        },
      ],
    });

    expect(html).toContain('@page { size: A4; margin: 14mm; }');
    expect(html).toContain('Noto Sans Myanmar');
    expect(html).toContain('line-height: 1.68');
    expect(html).toContain('勉強&lt;script&gt;');
    expect(html).not.toContain('<script>');
    expect(html).toContain('N2.L03');
    expect(html).toContain('4 ★');
    expect(html).toContain('★ Bookmarked');
  });

  it('renders clean empty states when no weak spots exist', () => {
    const html = buildPrintableWeakSpotHtml({
      level: 'N5',
      generatedDate: '2027-01-02',
      weakCards: [],
      failedLessons: [],
      notes: [],
    });

    expect(html).toContain('No weak or leech SRS cards recorded yet.');
    expect(html).toContain('No lessons currently flagged with failed skills.');
    expect(html).toContain('No bookmarked lessons or personal notes saved yet.');
  });
});
