import { APP_STORAGE_KEYS, safeReadStorage, safeWriteStorage } from './storage';

export type ThemeMode = 'light' | 'dark';
export type ColorPalette = 'stone' | 'sakura' | 'matcha' | 'fuji' | 'yuzu';

export const THEME_STORAGE_KEY = APP_STORAGE_KEYS.THEME;
export const COLOR_PALETTE_STORAGE_KEY = APP_STORAGE_KEYS.COLOR_PALETTE;
export const ANIMATIONS_STORAGE_KEY = APP_STORAGE_KEYS.REDUCE_ANIMATIONS;

export interface PaletteMeta {
  id: ColorPalette;
  label: string;
  labelMy: string;
  swatchHex: string;
  lightBg: string;
  lightCard: string;
  lightFg: string;
  lightMutedFg: string;
  lightPrimary: string;
  darkBg: string;
  darkCard: string;
  darkFg: string;
  darkMutedFg: string;
  darkPrimary: string;
}

export const PALETTE_CATALOG: Record<ColorPalette, PaletteMeta> = {
  stone: {
    id: 'stone',
    label: 'Stone Paper',
    labelMy: 'Stone & Indigo',
    swatchHex: '#4f46e5',
    lightBg: '#f5f5f4',
    lightCard: '#ffffff',
    lightFg: '#1c1917',
    lightMutedFg: '#57534e',
    lightPrimary: '#4f46e5',
    darkBg: '#09090b',
    darkCard: '#121215',
    darkFg: '#fafafa',
    darkMutedFg: '#a1a1aa',
    darkPrimary: '#4f46e5',
  },
  sakura: {
    id: 'sakura',
    label: 'Sakura Blossom',
    labelMy: 'ဆာကူရာ ပန်းရောင်',
    swatchHex: '#be185d',
    lightBg: '#fff5f7',
    lightCard: '#ffffff',
    lightFg: '#2a121b',
    lightMutedFg: '#6b3f4f',
    lightPrimary: '#be185d',
    darkBg: '#13090e',
    darkCard: '#1d1017',
    darkFg: '#fdf2f8',
    darkMutedFg: '#f4b8d4',
    darkPrimary: '#db2777',
  },
  matcha: {
    id: 'matcha',
    label: 'Matcha Kyoto',
    labelMy: 'မတ်ချာ အစိမ်းနု',
    swatchHex: '#047857',
    lightBg: '#f2f7f3',
    lightCard: '#ffffff',
    lightFg: '#122116',
    lightMutedFg: '#3d5944',
    lightPrimary: '#047857',
    darkBg: '#08120c',
    darkCard: '#101d15',
    darkFg: '#ecfdf5',
    darkMutedFg: '#a7f3d0',
    darkPrimary: '#047857',
  },
  fuji: {
    id: 'fuji',
    label: 'Fuji Sky',
    labelMy: 'ဖူဂျီ မိုးပြာ',
    swatchHex: '#1d4ed8',
    lightBg: '#f1f5fb',
    lightCard: '#ffffff',
    lightFg: '#0f172a',
    lightMutedFg: '#475569',
    lightPrimary: '#1d4ed8',
    darkBg: '#080e1a',
    darkCard: '#10192d',
    darkFg: '#f8fafc',
    darkMutedFg: '#cbd5e1',
    darkPrimary: '#2563eb',
  },
  yuzu: {
    id: 'yuzu',
    label: 'Yuzu Sun',
    labelMy: 'ယူဇု ရွှေဝါနု',
    swatchHex: '#b45309',
    lightBg: '#fbf7ed',
    lightCard: '#ffffff',
    lightFg: '#23190b',
    lightMutedFg: '#665235',
    lightPrimary: '#b45309',
    darkBg: '#140f07',
    darkCard: '#1e170d',
    darkFg: '#fffbeb',
    darkMutedFg: '#fde68a',
    darkPrimary: '#b45309',
  },
};

export const VALID_PALETTES: ColorPalette[] = ['stone', 'sakura', 'matcha', 'fuji', 'yuzu'];

export function getStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const saved = safeReadStorage(THEME_STORAGE_KEY);
  if (saved === 'dark' || saved === 'light') {
    return saved;
  }
  return 'light';
}

export function getStoredPalette(): ColorPalette {
  if (typeof window === 'undefined') return 'stone';
  const saved = safeReadStorage(COLOR_PALETTE_STORAGE_KEY) as ColorPalette | null;
  if (saved && VALID_PALETTES.includes(saved)) {
    return saved;
  }
  return 'stone';
}

function updateMetaThemeColor(theme: ThemeMode, palette: ColorPalette): void {
  if (typeof document === 'undefined') return;
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    const meta = PALETTE_CATALOG[palette];
    metaThemeColor.setAttribute('content', theme === 'dark' ? meta.darkBg : meta.lightBg);
  }
}

export function applyTheme(theme: ThemeMode): void {
  if (typeof window === 'undefined') return;
  try {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    safeWriteStorage(THEME_STORAGE_KEY, theme);
    updateMetaThemeColor(theme, getStoredPalette());
    window.dispatchEvent(new CustomEvent('theme-change', { detail: { theme } }));
  } catch {
    // Ignore storage/DOM errors in restricted environments
  }
}

export function applyPalette(palette: ColorPalette): void {
  if (typeof window === 'undefined') return;
  const normalized: ColorPalette = VALID_PALETTES.includes(palette) ? palette : 'stone';
  try {
    if (normalized === 'stone') {
      document.documentElement.removeAttribute('data-palette');
    } else {
      document.documentElement.setAttribute('data-palette', normalized);
    }
    safeWriteStorage(COLOR_PALETTE_STORAGE_KEY, normalized);
    updateMetaThemeColor(getStoredTheme(), normalized);
    window.dispatchEvent(new CustomEvent('palette-change', { detail: { palette: normalized } }));
  } catch {
    // Ignore storage/DOM errors in restricted environments
  }
}

export function getAnimationsEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const saved = safeReadStorage(ANIMATIONS_STORAGE_KEY);
  if (saved === 'true') return false;
  if (saved === 'false') return true;
  try {
    if (typeof window.matchMedia === 'function') {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  } catch {
    // Ignore matchMedia issues
  }
  return true;
}

export function applyAnimationsPreference(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    document.documentElement.classList.toggle('reduce-motion', !enabled);
    safeWriteStorage(ANIMATIONS_STORAGE_KEY, String(!enabled));
    window.dispatchEvent(new CustomEvent('animations-change', { detail: { enabled } }));
  } catch {
    // Ignore storage/DOM errors
  }
}

export function initTheme(): ThemeMode {
  const current = getStoredTheme();
  const palette = getStoredPalette();
  const animationsEnabled = getAnimationsEnabled();
  applyTheme(current);
  applyPalette(palette);
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('reduce-motion', !animationsEnabled);
  }
  return current;
}
