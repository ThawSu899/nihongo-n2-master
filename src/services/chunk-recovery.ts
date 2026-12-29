import { pwaUpdateManager } from './pwa-update-manager';

export const CHUNK_RELOAD_GUARD_KEY = 'nihongo_chunk_reload_guard_v1';
export const CHUNK_RELOAD_COOLDOWN_MS = 30_000;

const STALE_CHUNK_ERROR_PATTERNS = [
  /ChunkLoadError/i,
  /Failed to fetch dynamically imported module/i,
  /Importing a module script failed/i,
  /error loading dynamically imported module/i,
  /Unable to preload CSS/i,
];

/**
 * Detects browser/Vite dynamic-import failures caused by a newly deployed
 * build replacing previously hashed JS/CSS chunks.
 */
export function isStaleChunkError(error: unknown): boolean {
  if (!error) return false;
  const errObj = error as { name?: unknown; message?: unknown };
  const combined = [
    typeof errObj.name === 'string' ? errObj.name : '',
    typeof errObj.message === 'string' ? errObj.message : '',
    typeof error === 'string' ? error : '',
  ].join(' ');
  return STALE_CHUNK_ERROR_PATTERNS.some((pattern) => pattern.test(combined));
}

export interface ChunkReloadOptions {
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null;
  now?: number;
  onReload?: () => void;
}

/**
 * Performs at most one automatic reload / SW update per cooldown window
 * to recover seamlessly from stale hashed lazy-chunk errors without reload loops.
 */
export function attemptGuardedChunkReload(options?: ChunkReloadOptions): boolean {
  const storage =
    options && 'storage' in options
      ? options.storage
      : typeof sessionStorage !== 'undefined'
      ? sessionStorage
      : null;
  const now = options?.now ?? Date.now();

  if (storage) {
    try {
      const raw = storage.getItem(CHUNK_RELOAD_GUARD_KEY);
      const lastAttempt = raw ? Number(raw) : NaN;
      if (Number.isFinite(lastAttempt) && now - lastAttempt < CHUNK_RELOAD_COOLDOWN_MS) {
        return false;
      }
      storage.setItem(CHUNK_RELOAD_GUARD_KEY, String(now));
    } catch {
      // Storage unavailable (e.g., private browsing quota) — fall through to safe single check only via caller
      return false;
    }
  } else if (!options?.onReload) {
    return false;
  }

  if (options?.onReload) {
    options.onReload();
    return true;
  }

  if (pwaUpdateManager.getWaitingWorker()) {
    pwaUpdateManager.applyUpdate();
    return true;
  }

  if (typeof window !== 'undefined' && typeof window.location?.reload === 'function') {
    window.location.reload();
    return true;
  }

  return false;
}
