import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import { HankoStamp } from '../src/presentation/components/ui/HankoStamp';
import { JapaneseIllustration } from '../src/presentation/components/ui/JapaneseIllustration';
import { EmptyStateCard } from '../src/presentation/components/ui/EmptyStateCard';
import { ExamResultModal } from '../src/presentation/components/ExamResultModal';
import { triggerCelebrationConfetti } from '../src/services/celebration';
import { applyAnimationsPreference } from '../src/services/theme';

function createMemStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(k: string) {
      return store.get(k) ?? null;
    },
    key(i: number) {
      return Array.from(store.keys())[i] ?? null;
    },
    removeItem(k: string) {
      store.delete(k);
    },
    setItem(k: string, v: string) {
      store.set(k, String(v));
    },
  };
}

describe('UI Phase 3: Hanko Stamp, Confetti Guard, Noto Serif JP (400/700) & Duotone SVG Illustrations', () => {
  beforeEach(() => {
    const mem = createMemStorage();
    vi.stubGlobal('localStorage', mem);
    vi.stubGlobal('document', {
      documentElement: {
        classList: {
          toggle: vi.fn(),
        },
      },
      querySelector: () => null,
    });
    vi.stubGlobal('window', {
      localStorage: mem,
      dispatchEvent: vi.fn(),
      matchMedia: () => ({ matches: false }),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('HankoStamp renders Japanese seal typography and ExamResultModal renders it on pass', () => {
    const sealHtml = renderToString(<HankoStamp label="済" subLabel="修了" />);
    expect(sealHtml).toContain('hanko-stamp-badge');
    expect(sealHtml).toContain('済');

    const examHtml = renderToString(
      <ExamResultModal
        report={{
          id: 'e1',
          level: 'N4',
          completedAt: '2026-12-15T00:00:00Z',
          durationSeconds: 300,
          totalQuestions: 2,
          correctQuestions: 2,
          scaledScore: 165,
          passThreshold: 90,
          passed: true,
          sections: {
            vocabulary: { correct: 1, total: 1, scaledScore: 55 },
            grammar: { correct: 1, total: 1, scaledScore: 55 },
            reading: { correct: 0, total: 0, scaledScore: 55 },
          },
          answers: {},
          missedQuestions: [],
          quarantinedCount: 0,
        }}
        quarantinedCount={0}
        onRetake={vi.fn()}
        onExit={vi.fn()}
      />
    );
    expect(examHtml).toContain('hanko-stamp-badge');
    expect(examHtml).toContain('合格');
  });

  it('triggerCelebrationConfetti skips cleanly when animations are disabled', async () => {
    applyAnimationsPreference(false);
    const ran = await triggerCelebrationConfetti();
    expect(ran).toBe(false);
  });

  it('src/services/lazy-fonts.ts imports only weights 400 and 700 of @fontsource/noto-serif-jp', () => {
    const lazyFontsSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/services/lazy-fonts.ts'),
      'utf8'
    );
    expect(lazyFontsSrc).toContain("@fontsource/noto-serif-jp/400.css");
    expect(lazyFontsSrc).toContain("@fontsource/noto-serif-jp/700.css");
    expect(lazyFontsSrc).not.toContain("@fontsource/noto-serif-jp/500.css");
    expect(lazyFontsSrc).not.toContain("@fontsource/noto-serif-jp/900.css");
  });

  it('Duotone JapaneseIllustration SVGs render across Daruma, Fuji, Scroll & EmptyStateCard', () => {
    expect(renderToString(<JapaneseIllustration kind="daruma" />)).toContain('japanese-illustration-daruma');
    expect(renderToString(<JapaneseIllustration kind="fuji" />)).toContain('japanese-illustration-fuji');
    const cardHtml = renderToString(
      <EmptyStateCard illustration="scroll" title="No Notes" />
    );
    expect(cardHtml).toContain('japanese-illustration-scroll');
  });
});
