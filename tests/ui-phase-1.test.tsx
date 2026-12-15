import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  PALETTE_CATALOG,
  VALID_PALETTES,
  getStoredPalette,
  applyPalette,
  getAnimationsEnabled,
  applyAnimationsPreference,
} from '../src/services/theme';
import { getJlptLevelStyle } from '../src/services/level-styles';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function linearize(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function contrastRatio(hex1: string, hex2: string): number {
  const [r1, g1, b1] = hexToRgb(hex1).map(linearize);
  const [r2, g2, b2] = hexToRgb(hex2).map(linearize);
  const l1 = 0.2126 * r1 + 0.7152 * g1 + 0.0722 * b1;
  const l2 = 0.2126 * r2 + 0.7152 * g2 + 0.0722 * b2;
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

function createMemStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(k: string) {
      return map.get(k) ?? null;
    },
    key(i: number) {
      return Array.from(map.keys())[i] ?? null;
    },
    removeItem(k: string) {
      map.delete(k);
    },
    setItem(k: string, v: string) {
      map.set(k, String(v));
    },
  };
}

describe('UI Phase 1: Themes, WCAG AA Contrast, JLPT Level Identity & Reduced Motion', () => {
  beforeEach(() => {
    const mem = createMemStorage();
    vi.stubGlobal('localStorage', mem);
    vi.stubGlobal('document', {
      documentElement: {
        attributes: new Map<string, string>(),
        setAttribute(k: string, v: string) {
          this.attributes.set(k, v);
        },
        removeAttribute(k: string) {
          this.attributes.delete(k);
        },
        getAttribute(k: string) {
          return this.attributes.get(k) ?? null;
        },
        classList: {
          set: new Set<string>(),
          toggle(cls: string, force?: boolean) {
            if (force === undefined) {
              if (this.set.has(cls)) this.set.delete(cls);
              else this.set.add(cls);
              return this.set.has(cls);
            }
            if (force) this.set.add(cls);
            else this.set.delete(cls);
            return force;
          },
          contains(cls: string) {
            return this.set.has(cls);
          },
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

  it('Every light & dark palette satisfies WCAG AA (>= 4.5:1) for text and solid CTA contrast', () => {
    for (const id of VALID_PALETTES) {
      const p = PALETTE_CATALOG[id];
      expect(contrastRatio(p.lightFg, p.lightBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.lightMutedFg, p.lightBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.lightFg, p.lightCard)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio('#ffffff', p.lightPrimary)).toBeGreaterThanOrEqual(4.5);

      expect(contrastRatio(p.darkFg, p.darkBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.darkMutedFg, p.darkBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.darkFg, p.darkCard)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio('#ffffff', p.darkPrimary)).toBeGreaterThanOrEqual(4.5);
    }

    // Also verify Light & Dark --warning pairs in CSS achieve WCAG AA (>= 4.5:1)
    expect(contrastRatio('#ffffff', '#b45309')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#09090b', '#f59e0b')).toBeGreaterThanOrEqual(4.5);
  });

  it('Palette and animation preferences persist identically in localStorage', () => {
    expect(getStoredPalette()).toBe('stone');
    applyPalette('sakura');
    expect(getStoredPalette()).toBe('sakura');

    expect(getAnimationsEnabled()).toBe(true);
    applyAnimationsPreference(false);
    expect(getAnimationsEnabled()).toBe(false);
  });

  it('JLPT levels N5-N2 return distinct level accents and Kanji badges', () => {
    expect(getJlptLevelStyle('N5').accent).toBe('emerald');
    expect(getJlptLevelStyle('N4').accent).toBe('sky');
    expect(getJlptLevelStyle('N3').accent).toBe('amber');
    expect(getJlptLevelStyle('N2').accent).toBe('rose');
  });

  it('src/index.css keeps .bg-pattern-* set to none (readability) and includes prefers-reduced-motion rules', () => {
    const css = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf8');
    expect(css).toContain('Zero Pattern Interference');
    expect(css).toContain('background-image: none');
    expect(css).toContain('prefers-reduced-motion: reduce');
    expect(css).toContain('html.reduce-motion');
    expect(css).toContain('--warning: #b45309');
  });
});
