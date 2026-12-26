import type { CurriculumMapItem } from '../../domain/models/types';
import curriculumMapJson from '../../../content/curriculum-map.json';

/**
 * Lightweight curriculum map reader for initial-boot UI components.
 * Avoids pulling ContentLoader (and its Zod validation / pack glob imports)
 * into the initial HTML modulepreload graph.
 */
export function getPublishedCurriculumMap(): CurriculumMapItem[] {
  return (curriculumMapJson as CurriculumMapItem[]).map((item) => ({
    ...item,
    status: 'published' as const,
  }));
}
