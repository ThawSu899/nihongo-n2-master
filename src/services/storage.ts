/**
 * Centralized browser storage helpers guarding against SSR, private-browsing blocks,
 * JSON parse failures, and QuotaExceededError.
 */

export const APP_STORAGE_KEYS = {
  ACTIVE_VIEW: 'nihongo_active_view_v1',
  THEME: 'nihongo-theme',
  COLOR_PALETTE: 'nihongo-palette',
  REDUCE_ANIMATIONS: 'nihongo_reduce_animations_v1',
  LAST_JSON_BACKUP: 'nihongo_last_json_export_time',
  LAST_DRIVE_BACKUP: 'google_drive_last_backup_time',
  BACKUP_NUDGE_LAST_SHOWN: 'nihongo_backup_nudge_last_shown',
  AI_TUTOR_CHATLIST: 'nihongo_aitutor_chatlist_open_v1',
  AI_TUTOR_KEYPANEL: 'nihongo_aitutor_keypanel_collapsed_v1',
  AI_TUTOR_ACTIVE_SESSION: 'nihongo_aitutor_active_session_v1',
  AI_TUTOR_FREEMODEL: 'nihongo_ai_tutor_freemodel_v1',
  DEFAULT_FURIGANA: 'nihongo_show_furigana_v1',
  KEYBINDINGS: 'nihongo_keybindings_v1',
} as const;

export function getDefaultShowFurigana(): boolean {
  const saved = safeReadStorage(APP_STORAGE_KEYS.DEFAULT_FURIGANA);
  if (saved === 'false') return false;
  return true;
}

export function setDefaultShowFurigana(show: boolean): void {
  safeWriteStorage(APP_STORAGE_KEYS.DEFAULT_FURIGANA, String(show));
}

export interface PortableUiPreferences {
  version: 1;
  exportedAt: string;
  theme: 'light' | 'dark';
  palette?: string;
  defaultShowFurigana: boolean;
  aiTutorChatListOpen: boolean;
  aiTutorKeyPanelCollapsed: boolean;
  keyBindings: Record<string, string[]> | null;
}

export function exportUiPreferencesJson(): string {
  const payload: PortableUiPreferences = {
    version: 1,
    exportedAt: new Date().toISOString(),
    theme: safeReadStorage(APP_STORAGE_KEYS.THEME) === 'dark' ? 'dark' : 'light',
    palette: safeReadStorage(APP_STORAGE_KEYS.COLOR_PALETTE) || 'stone',
    defaultShowFurigana: getDefaultShowFurigana(),
    aiTutorChatListOpen: safeReadStorage(APP_STORAGE_KEYS.AI_TUTOR_CHATLIST) === 'true',
    aiTutorKeyPanelCollapsed: safeReadStorage(APP_STORAGE_KEYS.AI_TUTOR_KEYPANEL) !== 'false',
    keyBindings: safeReadJson<Record<string, string[]> | null>(APP_STORAGE_KEYS.KEYBINDINGS, null),
  };
  return JSON.stringify(payload, null, 2);
}

export function importUiPreferencesJson(raw: string): { ok: boolean; message: string } {
  try {
    const parsed = JSON.parse(raw) as Partial<PortableUiPreferences>;
    if (!parsed || parsed.version !== 1) {
      return { ok: false, message: 'Unrecognized preferences file format.' };
    }
    if (parsed.theme === 'dark' || parsed.theme === 'light') {
      safeWriteStorage(APP_STORAGE_KEYS.THEME, parsed.theme);
    }
    if (
      parsed.palette &&
      ['stone', 'sakura', 'matcha', 'fuji', 'yuzu'].includes(parsed.palette)
    ) {
      safeWriteStorage(APP_STORAGE_KEYS.COLOR_PALETTE, parsed.palette);
    }
    if (typeof parsed.defaultShowFurigana === 'boolean') {
      setDefaultShowFurigana(parsed.defaultShowFurigana);
    }
    if (typeof parsed.aiTutorChatListOpen === 'boolean') {
      safeWriteStorage(APP_STORAGE_KEYS.AI_TUTOR_CHATLIST, String(parsed.aiTutorChatListOpen));
    }
    if (typeof parsed.aiTutorKeyPanelCollapsed === 'boolean') {
      safeWriteStorage(
        APP_STORAGE_KEYS.AI_TUTOR_KEYPANEL,
        String(parsed.aiTutorKeyPanelCollapsed)
      );
    }
    if (parsed.keyBindings && typeof parsed.keyBindings === 'object') {
      safeWriteJson(APP_STORAGE_KEYS.KEYBINDINGS, parsed.keyBindings);
    }
    return {
      ok: true,
      message: 'Preferences & keyboard shortcuts imported. Reload to apply bindings.',
    };
  } catch {
    return { ok: false, message: 'Invalid JSON syntax in preferences file.' };
  }
}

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
