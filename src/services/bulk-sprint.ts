/**
 * Selects up to `limit` unmastered items in randomized order for focused quick sprints.
 * Falls back to sampling from all items when every item is already mastered.
 */
export function selectUnmasteredSprintItems<T>(
  items: T[],
  isMastered: (item: T) => boolean,
  limit = 10
): T[] {
  if (items.length === 0 || limit <= 0) return [];
  const unmastered = items.filter((item) => !isMastered(item));
  const pool = unmastered.length > 0 ? [...unmastered] : [...items];

  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, limit);
}
