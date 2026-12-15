/**
 * Centralized browser storage helpers guarding against SSR, private-browsing blocks,
 * JSON parse failures, and QuotaExceededError.
 */

export const APP_STORAGE_KEYS = {
  ACTIVE_VIEW: 'nihongo_active_view_v1',
  THEME: 'nihongo-theme',
  LAST_JSON_BACKUP: 'nihongo_last_json_export_time',
  LAST_DRIVE_BACKUP: 'google_drive_last_backup_time',
  BACKUP_NUDGE_LAST_SHOWN: 'nihongo_backup_nudge_last_shown',
  AI_TUTOR_CHATLIST: 'nihongo_aitutor_chatlist_open_v1',
  AI_TUTOR_KEYPANEL: 'nihongo_aitutor_keypanel_collapsed_v1',
  AI_TUTOR_ACTIVE_SESSION: 'nihongo_aitutor_active_session_v1',
  AI_TUTOR_FREEMODEL: 'nihongo_ai_tutor_freemodel_v1',
} as const;

function getLocalStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      return window.localStorage;
    }
    if (typeof globalThis.localStorage !== 'undefined') {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function safeReadStorage(key: string): string | null {
  const storage = getLocalStorage();
  if (!storage) return null;
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

export function safeWriteStorage(key: string, value: string): boolean {
  const storage = getLocalStorage();
  if (!storage) return false;
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveStorage(key: string): boolean {
  const storage = getLocalStorage();
  if (!storage) return false;
  try {
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function safeReadJson<T>(key: string, fallback: T): T {
  const raw = safeReadStorage(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeWriteJson(key: string, value: unknown): boolean {
  try {
    return safeWriteStorage(key, JSON.stringify(value));
  } catch {
    return false;
  }
}

export function safeReadSession(key: string): string | null {
  if (typeof window === 'undefined' || typeof window.sessionStorage === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeWriteSession(key: string, value: string): boolean {
  if (typeof window === 'undefined' || typeof window.sessionStorage === 'undefined') return false;
  try {
    window.sessionStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
