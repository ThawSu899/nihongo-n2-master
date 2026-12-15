import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import { SkillRadarChart } from '../src/presentation/components/SkillRadarChart';
import { PitchAccentVisualizer } from '../src/presentation/components/PitchAccentVisualizer';
import { TimerWidget } from '../src/presentation/components/TimerWidget';
import { PALETTE_CATALOG, VALID_PALETTES } from '../src/services/theme';

function contrastRatio(hex1: string, hex2: string): number {
  const toRgb = (h: string) => {
    const n = parseInt(h.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const lin = (c: number) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const [r1, g1, b1] = toRgb(hex1).map(lin);
  const [r2, g2, b2] = toRgb(hex2).map(lin);
  const l1 = 0.2126 * r1 + 0.7152 * g1 + 0.0722 * b1;
  const l2 = 0.2126 * r2 + 0.7152 * g2 + 0.0722 * b2;
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe('Round 2 Phase 1: Semantic Tokens, Early Palette Script, SVG & Canvas Themes', () => {
  it('index.html reads nihongo-palette and sets data-palette & theme-color before first paint', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    expect(html).toContain("localStorage.getItem('nihongo-palette')");
    expect(html).toContain('data-palette');
    expect(html).toContain('theme-color');
    expect(html).not.toContain('bg-stone-100');
  });

  it('SkillRadarChart, PitchAccentVisualizer & TimerWidget use CSS theme variables instead of hardcoded hex', () => {
    const radarHtml = renderToString(
      <SkillRadarChart
        skills={[
          { skill: 'vocab', label: 'Vocab', scorePct: 80, thresholdPct: 75, testedCount: 10, correctCount: 8 },
          { skill: 'kanji', label: 'Kanji', scorePct: 85, thresholdPct: 75, testedCount: 10, correctCount: 8 },
          { skill: 'grammar', label: 'Grammar', scorePct: 78, thresholdPct: 75, testedCount: 10, correctCount: 8 },
          { skill: 'reading', label: 'Reading', scorePct: 72, thresholdPct: 70, testedCount: 10, correctCount: 7 },
          { skill: 'listening', label: 'Listening', scorePct: 76, thresholdPct: 70, testedCount: 10, correctCount: 8 },
        ]}
      />
    );
    expect(radarHtml).toContain('var(--primary)');
    expect(radarHtml).toContain('var(--destructive)');
    expect(radarHtml).not.toContain('#292524');

    const pitchHtml = renderToString(
      <PitchAccentVisualizer text="あめ" pattern="atamadaka" dropIndex={1} />
    );
    expect(pitchHtml).toContain('var(--primary)');
    expect(pitchHtml).not.toContain('#4f46e5');

    const timerHtml = renderToString(
      <TimerWidget
        timerState={{
          state: 'running',
          blockId: 'block_pomodoro_sprint',
          targetMinutes: 25,
          elapsedSeconds: 60,
        } as any}
        elapsedSec={60}
        remainingSec={1440}
        isIdlePaused={false}
        todayStudiedMinutes={30}
        onPause={() => {}}
        onResume={() => {}}
        onFinish={() => {}}
        onSkip={() => {}}
      />
    );
    expect(timerHtml).toContain('var(--destructive)');
    expect(timerHtml).not.toContain('#ef4444');
  });

  it('KanjiHandwritingPad uses getComputedStyle(--primary) for canvas drawing strokes', () => {
    const padSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/components/KanjiHandwritingPad.tsx'),
      'utf8'
    );
    expect(padSrc).toContain('getComputedStyle');
    expect(padSrc).toContain("'--primary'");
  });

  it('Hardcoded bg-indigo-600 is removed from UI presentation components & screens', () => {
    const targets = [
      'src/presentation/screens/TestsScreen.tsx',
      'src/presentation/screens/SRSReviewScreen.tsx',
      'src/presentation/screens/LessonPlayerScreen.tsx',
      'src/presentation/screens/KanaTrainerScreen.tsx',
      'src/presentation/screens/SettingsScreen.tsx',
      'src/presentation/screens/OfficialMockExamScreen.tsx',
      'src/presentation/screens/MockExamScreen.tsx',
      'src/presentation/components/LevelBulkKanjiSection.tsx',
      'src/presentation/components/ShadowingPracticeScreen.tsx',
    ];
    for (const rel of targets) {
      const content = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
      expect(content).not.toContain('bg-indigo-600');
    }
  });

  it('All 5 palettes (light + dark) pass WCAG AA >= 4.5:1 for text, muted text, and primary CTA text', () => {
    for (const pid of VALID_PALETTES) {
      const p = PALETTE_CATALOG[pid];
      expect(contrastRatio(p.lightFg, p.lightBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.lightMutedFg, p.lightBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio('#ffffff', p.lightPrimary)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.darkFg, p.darkBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.darkMutedFg, p.darkBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio('#ffffff', p.darkPrimary)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
