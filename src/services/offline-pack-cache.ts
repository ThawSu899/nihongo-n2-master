import { ContentLoader } from '../data/content/content-loader';

export type CacheableLevel = 'N5' | 'N4' | 'N3' | 'N2';

export interface LevelOfflineCacheStat {
  level: CacheableLevel;
  totalPacks: number;
  cachedPacks: number;
  percentage: number;
  totalAudio: number;
  cachedAudio: number;
  estimatedAudioMiB: number;
}

const CURRICULUM_RUNTIME_CACHE_NAME = 'nihongo-curriculum-cache';
const AUDIO_RUNTIME_CACHE_NAME = 'nihongo-audio-cache';

/** Measured total MP3 sizes per JLPT level under public/audio/<level>/ */
export const ESTIMATED_LEVEL_AUDIO_MIB: Record<CacheableLevel, number> = {
  N5: 4.99,
  N4: 12.58,
  N3: 15.09,
  N2: 14.65,
};

function buildPackUrl(level: CacheableLevel, lessonId: string): string {
  return `/content/packs/${level.toLowerCase()}/${lessonId}.json`;
}

function buildAudioUrl(level: CacheableLevel, lessonId: string): string | null {
  const match = lessonId.match(/^n[2345]\.(l\d{2})$/);
  if (!match) return null;
  return `/audio/${level.toLowerCase()}/${match[1]}.mp3`;
}

/**
 * Inspects browser CacheStorage (`nihongo-curriculum-cache` & `nihongo-audio-cache`)
 * to report per-level offline readiness including Listening MP3 audio files.
 */
export async function getLevelOfflineCacheStats(): Promise<LevelOfflineCacheStat[]> {
  const levels: CacheableLevel[] = ['N5', 'N4', 'N3', 'N2'];
  const curriculum = ContentLoader.getCurriculumMap();

  const cachedPackUrls = new Set<string>();
  const cachedAudioUrls = new Set<string>();
  if (typeof caches !== 'undefined') {
    try {
      const packCache = await caches.open(CURRICULUM_RUNTIME_CACHE_NAME);
      const packKeys = await packCache.keys();
      packKeys.forEach((req) => cachedPackUrls.add(new URL(req.url).pathname));
    } catch {
      // CacheStorage may be blocked in restricted browser modes
    }
    try {
      const audioCache = await caches.open(AUDIO_RUNTIME_CACHE_NAME);
      const audioKeys = await audioCache.keys();
      audioKeys.forEach((req) => cachedAudioUrls.add(new URL(req.url).pathname));
    } catch {
      // CacheStorage may be blocked in restricted browser modes
    }
  }

  return levels.map((lvl) => {
    const levelItems = curriculum.filter((item) => item.level === lvl && item.status === 'published');
    const cachedPacks = levelItems.filter((item) => cachedPackUrls.has(buildPackUrl(lvl, item.id))).length;
    const totalPacks = levelItems.length;
    const percentage = totalPacks > 0 ? Math.round((cachedPacks / totalPacks) * 100) : 0;
    const audioUrls = levelItems
      .map((item) => buildAudioUrl(lvl, item.id))
      .filter((u): u is string => Boolean(u));
    const cachedAudio = audioUrls.filter((u) => cachedAudioUrls.has(u)).length;
    return {
      level: lvl,
      totalPacks,
      cachedPacks,
      percentage,
      totalAudio: audioUrls.length,
      cachedAudio,
      estimatedAudioMiB: ESTIMATED_LEVEL_AUDIO_MIB[lvl],
    };
  });
}

/**
 * Fetches and stores all published lesson packs AND Listening MP3 audio files
 * for a single JLPT level in CacheStorage.
 */
export async function warmLevelPacks(
  level: CacheableLevel,
  onProgress?: (completed: number, total: number) => void
): Promise<{
  cachedCount: number;
  totalCount: number;
  cachedAudioCount: number;
  totalAudioCount: number;
}> {
  const curriculum = ContentLoader.getCurriculumMap().filter(
    (item) => item.level === level && item.status === 'published'
  );
  const totalCount = curriculum.length;
  const audioTargets = curriculum
    .map((item) => buildAudioUrl(level, item.id))
    .filter((u): u is string => Boolean(u));
  const totalAudioCount = audioTargets.length;
  const grandTotal = totalCount + totalAudioCount;

  let cachedCount = 0;
  let cachedAudioCount = 0;
  let completed = 0;

  const packCache =
    typeof caches !== 'undefined' ? await caches.open(CURRICULUM_RUNTIME_CACHE_NAME) : null;
  const audioCache =
    typeof caches !== 'undefined' ? await caches.open(AUDIO_RUNTIME_CACHE_NAME) : null;

  for (let i = 0; i < curriculum.length; i++) {
    const url = buildPackUrl(level, curriculum[i].id);
    try {
      const resp = await fetch(url);
      if (resp.ok) {
        if (packCache) {
          await packCache.put(url, resp.clone());
        }
        cachedCount += 1;
      }
    } catch {
      // Continue caching remaining packs even if one fails
    }
    completed += 1;
    onProgress?.(completed, grandTotal);
  }

  for (let i = 0; i < audioTargets.length; i++) {
    const audioUrl = audioTargets[i];
    try {
      const resp = await fetch(audioUrl);
      if (resp.ok) {
        if (audioCache) {
          await audioCache.put(audioUrl, resp.clone());
        }
        cachedAudioCount += 1;
      }
    } catch {
      // Continue caching remaining audio files even if one fails
    }
    completed += 1;
    onProgress?.(completed, grandTotal);
  }

  return { cachedCount, totalCount, cachedAudioCount, totalAudioCount };
}

/**
 * Removes cached lesson pack and Listening MP3 entries for a single JLPT level from CacheStorage.
 */
export async function clearLevelPackCache(level: CacheableLevel): Promise<number> {
  if (typeof caches === 'undefined') return 0;
  let removed = 0;
  const lvl = level.toLowerCase();

  try {
    const packCache = await caches.open(CURRICULUM_RUNTIME_CACHE_NAME);
    const keys = await packCache.keys();
    const prefix = `/content/packs/${lvl}/`;
    for (const req of keys) {
      if (new URL(req.url).pathname.startsWith(prefix)) {
        const ok = await packCache.delete(req);
        if (ok) removed += 1;
      }
    }
  } catch {
    // Ignore pack cache delete error
  }

  try {
    const audioCache = await caches.open(AUDIO_RUNTIME_CACHE_NAME);
    const audioKeys = await audioCache.keys();
    const audioPrefix = `/audio/${lvl}/`;
    for (const req of audioKeys) {
      if (new URL(req.url).pathname.startsWith(audioPrefix)) {
        const ok = await audioCache.delete(req);
        if (ok) removed += 1;
      }
    }
  } catch {
    // Ignore audio cache delete error
  }

  return removed;
}
