export type KanjiStrokeCatalog = Record<string, string[]>;

let strokeCatalogCache: KanjiStrokeCatalog | null = null;
let inflightLoad: Promise<KanjiStrokeCatalog | null> | null = null;

/**
 * Lazy-loads the filtered offline KanjiVG stroke catalog chunk on demand.
 * Cached in memory so subsequent Kanji inspections are synchronous.
 */
export async function loadKanjiStrokeCatalog(): Promise<KanjiStrokeCatalog | null> {
  if (strokeCatalogCache) {
    return strokeCatalogCache;
  }

  if (!inflightLoad) {
    inflightLoad = import('../data/kanjivg-strokes.json')
      .then((mod) => {
        const data = (mod.default ?? mod) as KanjiStrokeCatalog;
        if (data && typeof data === 'object') {
          strokeCatalogCache = data;
          return data;
        }
        return null;
      })
      .catch(() => null)
      .finally(() => {
        inflightLoad = null;
      });
  }

  return inflightLoad;
}

/**
 * Resolves ordered SVG path strings (`<path d="...">`) for a single Kanji character.
 * Returns `null` if the catalog fails to load or the character is absent.
 */
export async function loadKanjiStrokes(char: string): Promise<string[] | null> {
  if (!char) return null;
  const catalog = await loadKanjiStrokeCatalog();
  if (!catalog) return null;
  const paths = catalog[char];
  return Array.isArray(paths) && paths.length > 0 ? paths : null;
}

/**
 * Synchronous lookup after the lazy chunk has been loaded.
 * Returns `undefined` if not yet loaded, `null` if loaded but missing, or `string[]`.
 */
export function getCachedKanjiStrokes(char: string): string[] | null | undefined {
  if (!char || !strokeCatalogCache) return undefined;
  const paths = strokeCatalogCache[char];
  return Array.isArray(paths) && paths.length > 0 ? paths : null;
}

/**
 * Resets the in-memory stroke catalog cache (intended for unit tests).
 */
export function clearKanjiStrokeCache(): void {
  strokeCatalogCache = null;
  inflightLoad = null;
}
