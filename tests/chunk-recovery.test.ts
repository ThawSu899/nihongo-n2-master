import { describe, it, expect, vi } from 'vitest';
import {
  CHUNK_RELOAD_COOLDOWN_MS,
  CHUNK_RELOAD_GUARD_KEY,
  attemptGuardedChunkReload,
  isStaleChunkError,
} from '../src/services/chunk-recovery';

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    dump: () => Object.fromEntries(map.entries()),
  };
}

describe('chunk-recovery', () => {
  it('detects Vite and browser stale dynamic-import errors', () => {
    expect(isStaleChunkError(new Error('Failed to fetch dynamically imported module: /assets/SettingsScreen-123.js'))).toBe(true);
    expect(isStaleChunkError(Object.assign(new Error('Loading chunk 42 failed.'), { name: 'ChunkLoadError' }))).toBe(true);
    expect(isStaleChunkError(new Error('Importing a module script failed.'))).toBe(true);
    expect(isStaleChunkError(new Error('error loading dynamically imported module'))).toBe(true);
    expect(isStaleChunkError(new Error('Unable to preload CSS for /assets/foo.css'))).toBe(true);
    expect(isStaleChunkError(new TypeError('Cannot read properties of undefined'))).toBe(false);
    expect(isStaleChunkError(null)).toBe(false);
  });

  it('reloads at most once per cooldown window and allows retry after cooldown expires', () => {
    const storage = createMemoryStorage();
    const reload = vi.fn();

    expect(attemptGuardedChunkReload({ storage, now: 1_000, onReload: reload })).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(storage.getItem(CHUNK_RELOAD_GUARD_KEY)).toBe('1000');

    expect(attemptGuardedChunkReload({ storage, now: 1_000 + CHUNK_RELOAD_COOLDOWN_MS - 1, onReload: reload })).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);

    expect(attemptGuardedChunkReload({ storage, now: 1_000 + CHUNK_RELOAD_COOLDOWN_MS, onReload: reload })).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it('fails closed without reloading when sessionStorage throws', () => {
    const brokenStorage = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('SecurityError');
      },
    };
    const reload = vi.fn();
    expect(attemptGuardedChunkReload({ storage: brokenStorage, now: 5_000, onReload: reload })).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});
