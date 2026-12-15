import { ContentLoader } from '../data/content/content-loader';

export type CacheableLevel = 'N5' | 'N4' | 'N3' | 'N2';

export interface LevelOfflineCacheStat {
  level: CacheableLevel;
  totalPacks: number;
  cachedPacks: number;
  percentage: number;
}

const CURRICULUM_RUNTIME_CACHE_NAME = 'nihongo-curriculum-cache';

function buildPackUrl(level: CacheableLevel, lessonId: string): string {
  return `/content/packs/${level.toLowerCase()}/${lessonId}.json`;
}

/**
 * Inspects browser CacheStorage (`nihongo-curriculum-cache`) to report per-level offline readiness.
 */
export async function getLevelOfflineCacheStats(): Promise<LevelOfflineCacheStat[]> {
  const levels: CacheableLevel[] = ['N5', 'N4', 'N3', 'N2'];
  const curriculum = ContentLoader.getCurriculumMap();

  const cachedUrls = new Set<string>();
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(CURRICULUM_RUNTIME_CACHE_NAME);
      const keys = await cache.keys();
      keys.forEach((req) => cachedUrls.add(new URL(req.url).pathname));
    } catch {
      // CacheStorage may be blocked in restricted browser modes
    }
  }

  return levels.map((lvl) => {
    const levelItems = curriculum.filter((item) => item.level === lvl && item.status === 'published');
    const cachedPacks = levelItems.filter((item) => cachedUrls.has(buildPackUrl(lvl, item.id))).length;
    const totalPacks = levelItems.length;
    const percentage = totalPacks > 0 ? Math.round((cachedPacks / totalPacks) * 100) : 0;
    return { level: lvl, totalPacks, cachedPacks, percentage };
  });
}

/**
 * Fetches and stores all published lesson packs for a single JLPT level in CacheStorage.
 */
export async function warmLevelPacks(
  level: CacheableLevel,
  onProgress?: (completed: number, total: number) => void
): Promise<{ cachedCount: number; totalCount: number }> {
  const curriculum = ContentLoader.getCurriculumMap().filter(
    (item) => item.level === level && item.status === 'published'
  );
  const totalCount = curriculum.length;
  let cachedCount = 0;

  const cache = typeof caches !== 'undefined' ? await caches.open(CURRICULUM_RUNTIME_CACHE_NAME) : null;

  for (let i = 0; i < curriculum.length; i++) {
    const url = buildPackUrl(level, curriculum[i].id);
    try {
      const resp = await fetch(url);
      if (resp.ok) {
        if (cache) {
          await cache.put(url, resp.clone());
        }
        cachedCount += 1;
      }
    } catch {
      // Continue caching remaining packs even if one fails
    }
    onProgress?.(i + 1, totalCount);
  }

  return { cachedCount, totalCount };
}

/**
 * Removes cached lesson pack entries for a single JLPT level from CacheStorage.
 */
export async function clearLevelPackCache(level: CacheableLevel): Promise<number> {
  if (typeof caches === 'undefined') return 0;
  try {
    const cache = await caches.open(CURRICULUM_RUNTIME_CACHE_NAME);
    const keys = await cache.keys();
    const prefix = `/content/packs/${level.toLowerCase()}/`;
    let removed = 0;
    for (const req of keys) {
      if (new URL(req.url).pathname.startsWith(prefix)) {
        const ok = await cache.delete(req);
        if (ok) removed += 1;
      }
    }
    return removed;
  } catch {
    return 0;
  }
}
