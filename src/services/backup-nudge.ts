export const LAST_JSON_BACKUP_KEY = 'nihongo_last_json_export_time';
export const LAST_DRIVE_BACKUP_KEY = 'google_drive_last_backup_time';
export const BACKUP_NUDGE_LAST_SHOWN_KEY = 'nihongo_backup_nudge_last_shown';

export const BACKUP_STALE_MS = 7 * 24 * 60 * 60 * 1000;
export const BACKUP_NUDGE_COOLDOWN_MS = 24 * 60 * 60 * 1000;

function readStorage(key: string): string | null {
  if (typeof globalThis.localStorage === 'undefined') return null;
  try {
    return globalThis.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  if (typeof globalThis.localStorage === 'undefined') return;
  try {
    globalThis.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota errors
  }
}

export function recordLocalJsonBackup(isoTimestamp = new Date().toISOString()): void {
  writeStorage(LAST_JSON_BACKUP_KEY, isoTimestamp);
}

export function getLatestBackupTimestampMs(): number | null {
  const driveIso = readStorage(LAST_DRIVE_BACKUP_KEY);
  const jsonIso = readStorage(LAST_JSON_BACKUP_KEY);

  const candidates = [driveIso, jsonIso]
    .map((val) => (val ? Date.parse(val) : NaN))
    .filter((ms) => Number.isFinite(ms));

  if (candidates.length === 0) return null;
  return Math.max(...candidates);
}

export function shouldShowBackupNudge(nowMs = Date.now()): boolean {
  const lastNudgeRaw = readStorage(BACKUP_NUDGE_LAST_SHOWN_KEY);
  if (lastNudgeRaw) {
    const lastNudgeMs = Number(lastNudgeRaw);
    if (Number.isFinite(lastNudgeMs) && nowMs - lastNudgeMs < BACKUP_NUDGE_COOLDOWN_MS) {
      return false;
    }
  }

  const latestBackupMs = getLatestBackupTimestampMs();
  if (latestBackupMs === null) {
    return true;
  }

  return nowMs - latestBackupMs >= BACKUP_STALE_MS;
}

export function markBackupNudgeShown(nowMs = Date.now()): void {
  writeStorage(BACKUP_NUDGE_LAST_SHOWN_KEY, String(nowMs));
}
