export type KanjiStrokeCatalog = Record<string, string[]>;

const shardCache: Partial<Record<number, KanjiStrokeCatalog>> = {};
const inflightShards: Partial<Record<number, Promise<KanjiStrokeCatalog | null>>> = {};
let fullCatalogCache: KanjiStrokeCatalog | null = null;
let inflightFullLoad: Promise<KanjiStrokeCatalog | null> | null = null;

function getShardIndex(char: string): number {
  return (char.codePointAt(0) ?? 0) % 4;
}

async function importShard(index: number): Promise<KanjiStrokeCatalog | null> {
  switch (index) {
    case 0: {
      const m = await import('../data/kanjivg/shard-0.json');
      return (m.default ?? m) as KanjiStrokeCatalog;
    }
    case 1: {
      const m = await import('../data/kanjivg/shard-1.json');
      return (m.default ?? m) as KanjiStrokeCatalog;
    }
    case 2: {
      const m = await import('../data/kanjivg/shard-2.json');
      return (m.default ?? m) as KanjiStrokeCatalog;
    }
    default: {
      const m = await import('../data/kanjivg/shard-3.json');
      return (m.default ?? m) as KanjiStrokeCatalog;
    }
  }
}

async function loadShard(index: number): Promise<KanjiStrokeCatalog | null> {
  if (shardCache[index]) {
    return shardCache[index]!;
  }
  if (!inflightShards[index]) {
    inflightShards[index] = importShard(index)
      .then((data) => {
        if (data && typeof data === 'object') {
          shardCache[index] = data;
          return data;
        }
        return null;
      })
      .catch(() => null)
      .finally(() => {
        delete inflightShards[index];
      });
  }
  return inflightShards[index]!;
}

/**
 * Lazy-loads the complete sharded KanjiVG catalog on demand and merges all 4 shards.
 */
export async function loadKanjiStrokeCatalog(): Promise<KanjiStrokeCatalog | null> {
  if (fullCatalogCache) {
    return fullCatalogCache;
  }

  if (!inflightFullLoad) {
    inflightFullLoad = Promise.all([loadShard(0), loadShard(1), loadShard(2), loadShard(3)])
      .then((parts) => {
        const validParts = parts.filter((p): p is KanjiStrokeCatalog => Boolean(p));
        if (validParts.length === 0) return null;
        const merged: KanjiStrokeCatalog = Object.assign({}, ...validParts);
        fullCatalogCache = merged;
        return merged;
      })
      .catch(() => null)
      .finally(() => {
        inflightFullLoad = null;
      });
  }

  return inflightFullLoad;
}

/**
 * Resolves ordered SVG path strings (`<path d="...">`) for a single Kanji character
 * by lazy-loading only its 1/4 shard (~320 kB) on demand.
 */
export async function loadKanjiStrokes(char: string): Promise<string[] | null> {
  if (!char) return null;
  const shardIdx = getShardIndex(char);
  const shard = fullCatalogCache ?? (await loadShard(shardIdx));
  if (!shard) return null;
  const paths = shard[char];
  return Array.isArray(paths) && paths.length > 0 ? paths : null;
}

/**
 * Synchronous lookup after the corresponding shard (or full catalog) has loaded.
 * Returns `undefined` if not yet loaded, `null` if loaded but missing, or `string[]`.
 */
export function getCachedKanjiStrokes(char: string): string[] | null | undefined {
  if (!char) return undefined;
  const source = fullCatalogCache ?? shardCache[getShardIndex(char)];
  if (!source) return undefined;
  const paths = source[char];
  return Array.isArray(paths) && paths.length > 0 ? paths : null;
}

/**
 * Resets all in-memory stroke catalog caches (intended for unit tests).
 */
export function clearKanjiStrokeCache(): void {
  for (const key of Object.keys(shardCache)) {
    delete shardCache[Number(key)];
  }
  for (const key of Object.keys(inflightShards)) {
    delete inflightShards[Number(key)];
  }
  fullCatalogCache = null;
  inflightFullLoad = null;
}
