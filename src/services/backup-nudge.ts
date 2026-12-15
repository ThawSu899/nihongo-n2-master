import { APP_STORAGE_KEYS, safeReadStorage, safeWriteStorage } from './storage';

export const LAST_JSON_BACKUP_KEY = APP_STORAGE_KEYS.LAST_JSON_BACKUP;
export const LAST_DRIVE_BACKUP_KEY = APP_STORAGE_KEYS.LAST_DRIVE_BACKUP;
export const BACKUP_NUDGE_LAST_SHOWN_KEY = APP_STORAGE_KEYS.BACKUP_NUDGE_LAST_SHOWN;

export const BACKUP_STALE_MS = 7 * 24 * 60 * 60 * 1000;
export const BACKUP_NUDGE_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export function recordLocalJsonBackup(isoTimestamp = new Date().toISOString()): void {
  safeWriteStorage(LAST_JSON_BACKUP_KEY, isoTimestamp);
}

export function getLatestBackupTimestampMs(): number | null {
  const driveIso = safeReadStorage(LAST_DRIVE_BACKUP_KEY);
  const jsonIso = safeReadStorage(LAST_JSON_BACKUP_KEY);

  const candidates = [driveIso, jsonIso]
    .map((val) => (val ? Date.parse(val) : NaN))
    .filter((ms) => Number.isFinite(ms));

  if (candidates.length === 0) return null;
  return Math.max(...candidates);
}

export function shouldShowBackupNudge(nowMs = Date.now()): boolean {
  const lastNudgeRaw = safeReadStorage(BACKUP_NUDGE_LAST_SHOWN_KEY);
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
  safeWriteStorage(BACKUP_NUDGE_LAST_SHOWN_KEY, String(nowMs));
}
