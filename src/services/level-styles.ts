import type { PaperCardAccent } from '../presentation/components/ui/PaperCard';
import type { StatusTone } from '../presentation/components/ui/StatusBadge';

export type JlptTrackLevel = 'N5' | 'N4' | 'N3' | 'N2';

export interface JlptLevelStyle {
  accent: PaperCardAccent;
  tone: StatusTone;
  heroBorderClass: string;
  heroWashClass: string;
  kanjiChar: string;
}

const LEVEL_STYLES: Record<JlptTrackLevel, JlptLevelStyle> = {
  N5: {
    accent: 'emerald',
    tone: 'emerald',
    heroBorderClass: 'border-l-4 border-l-emerald-600 dark:border-l-emerald-400',
    heroWashClass:
      'bg-gradient-to-br from-emerald-50/60 via-card to-card dark:from-emerald-950/25 dark:via-card dark:to-card',
    kanjiChar: '始',
  },
  N4: {
    accent: 'sky',
    tone: 'sky',
    heroBorderClass: 'border-l-4 border-l-sky-600 dark:border-l-sky-400',
    heroWashClass:
      'bg-gradient-to-br from-sky-50/65 via-card to-card dark:from-sky-950/25 dark:via-card dark:to-card',
    kanjiChar: '進',
  },
  N3: {
    accent: 'amber',
    tone: 'amber',
    heroBorderClass: 'border-l-4 border-l-amber-600 dark:border-l-amber-400',
    heroWashClass:
      'bg-gradient-to-br from-amber-50/65 via-card to-card dark:from-amber-950/25 dark:via-card dark:to-card',
    kanjiChar: '磨',
  },
  N2: {
    accent: 'rose',
    tone: 'rose',
    heroBorderClass: 'border-l-4 border-l-primary',
    heroWashClass:
      'bg-gradient-to-br from-rose-50/55 via-card to-indigo-50/40 dark:from-rose-950/20 dark:via-card dark:to-indigo-950/20',
    kanjiChar: '極',
  },
};

export function getJlptLevelStyle(level: string | undefined): JlptLevelStyle {
  if (level === 'N5' || level === 'N4' || level === 'N3' || level === 'N2') {
    return LEVEL_STYLES[level];
  }
  return LEVEL_STYLES.N5;
}
