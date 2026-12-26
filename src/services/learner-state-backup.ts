/**
 * Portable Non-Secret Learner State Backup & Restore Helpers
 *
 * Explicitly allowlists safe learner workflow state and UI preferences stored in
 * localStorage so manual JSON backups and 24-hour Google Drive auto-backups
 * restore cleanly across devices without ever exporting secrets, API keys,
 * webhook tokens, ephemeral timers, or cache revisions.
 */

export const PORTABLE_LEARNER_STATE_KEYS = [
  // Study & Mastery State
  'nihongo_choukai_bookmarks_v1',
  'nihongo_kanji_confusion_wrong_v1',
  'nihongo_srs_suspended_ids_v1',
  'nihongo_streak_freeze',
  'nihongo_exam_target',
  'nihongo_exam_target_updated',
  'nihongo_planner_daily_target_minutes',
  'nihongo_planner_target_updated',
  'nihongo_work_hours',
  'nihongo_work_hours_updated',
  'nihongo_daily_target_words',
  'nihongo_recovery_mode_choice',
  // Personal Workflow & UI Preferences (non-secret)
  'nihongo_notebooklm_slots_v1',
  'nihongo_notebooklm_url_v1',
  'nihongo_notification_prefs_v1',
  'nihongo_ai_custom_presets_v1',
  'nihongo_srs_jp_font_v1',
  'nihongo_mock_jp_font_v1',
  'nihongo_audio_speed',
  'nihongo_blind_listening_mode',
  'nihongo_custom_shortcuts_v1',
  'nihongo_keybindings_v1',
  'nihongo_show_furigana_v1',
  'nihongo-theme',
  'nihongo-palette',
  'nihongo_reduce_animations_v1',
] as const;

export const PORTABLE_LEARNER_PREFIXES = ['nihongo_drill_stats_'] as const;

/** Array-of-string keys that union-merge on restore so local progress is never clobbered. */
const UNION_MERGE_ARRAY_KEYS = new Set<string>([
  'nihongo_choukai_bookmarks_v1',
  'nihongo_kanji_confusion_wrong_v1',
  'nihongo_srs_suspended_ids_v1',
]);

const ALLOWED_EXACT_KEYS = new Set<string>(PORTABLE_LEARNER_STATE_KEYS);

function isAllowedLearnerStateKey(key: string): boolean {
  if (ALLOWED_EXACT_KEYS.has(key)) return true;
  return PORTABLE_LEARNER_PREFIXES.some((prefix) => key.startsWith(prefix));
}

function getSafeLocalStorage(): Storage | null {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return null;
  }
  return window.localStorage;
}

/**
 * Collects allowlisted non-secret learner state & preferences from localStorage.
 */
export function collectLearnerStateBackup(): Record<string, string> {
  const storage = getSafeLocalStorage();
  const result: Record<string, string> = {};
  if (!storage) return result;

  for (const key of PORTABLE_LEARNER_STATE_KEYS) {
    try {
      const value = storage.getItem(key);
      if (typeof value === 'string') {
        result[key] = value;
      }
    } catch {
      // Ignore restricted storage reads
    }
  }

  try {
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key && PORTABLE_LEARNER_PREFIXES.some((prefix) => key.startsWith(prefix))) {
        const value = storage.getItem(key);
        if (typeof value === 'string') {
          result[key] = value;
        }
      }
    }
  } catch {
    // Ignore storage enumeration errors
  }

  return result;
}

/**
 * Restores allowlisted learner state & preferences from a backup payload.
 * Rejects any disallowed/secret keys and union-merges bookmark/queue arrays.
 */
export function restoreLearnerStateBackup(payload: unknown): number {
  const storage = getSafeLocalStorage();
  if (!storage || !payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return 0;
  }

  let restoredCount = 0;
  const record = payload as Record<string, unknown>;

  for (const [key, rawValue] of Object.entries(record)) {
    if (!isAllowedLearnerStateKey(key) || typeof rawValue !== 'string') {
      continue;
    }

    try {
      if (UNION_MERGE_ARRAY_KEYS.has(key)) {
        const incomingParsed: unknown = JSON.parse(rawValue);
        if (!Array.isArray(incomingParsed)) continue;

        let existingArr: string[] = [];
        const existingRaw = storage.getItem(key);
        if (existingRaw) {
          try {
            const parsedExisting: unknown = JSON.parse(existingRaw);
            if (Array.isArray(parsedExisting)) {
              existingArr = parsedExisting.filter((x): x is string => typeof x === 'string');
            }
          } catch {
            existingArr = [];
          }
        }

        const merged = new Set<string>(existingArr);
        for (const item of incomingParsed) {
          if (typeof item === 'string' && item.trim().length > 0) {
            merged.add(item);
          }
        }
        storage.setItem(key, JSON.stringify(Array.from(merged)));
      } else {
        storage.setItem(key, rawValue);
      }
      restoredCount++;
    } catch {
      // Ignore malformed JSON entries or quota errors
    }
  }

  return restoredCount;
}
