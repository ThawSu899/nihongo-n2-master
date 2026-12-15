import type { KanjiDetail } from './kanji-catalog';

import { KANJI_GAP_PART1 } from './kanji-gap-part1';
import { KANJI_GAP_PART2 } from './kanji-gap-part2';
import { KANJI_GAP_PART3 } from './kanji-gap-part3';

/**
 * Additive Gap Kanji Catalog (split across 3 chunks for <=500 kB bundle budget).
 */
export const KANJI_GAP_CATALOG: Record<string, KanjiDetail> = {
  ...KANJI_GAP_PART1,
  ...KANJI_GAP_PART2,
  ...KANJI_GAP_PART3,
};
