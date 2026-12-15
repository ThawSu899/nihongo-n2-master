import { safeReadStorage, safeRemoveStorage, safeWriteStorage } from './storage';

export const ROLLBACK_SNAPSHOT_STORAGE_KEY = 'nihongo_backup_rollback_snapshot_v1';

export interface BackupPreviewCounts {
  srsCards: number;
  masteryRecords: number;
  lessonsCompleted: number;
  quizLogs: number;
  aiSessions: number;
}

export interface BackupRestorePreview {
  valid: boolean;
  exportedAt: string | null;
  schemaVersion: string | number | null;
  incomingCounts: BackupPreviewCounts;
  currentCounts: BackupPreviewCounts;
  diffs: {
    srsCardsDelta: number;
    masteryRecordsDelta: number;
    lessonsCompletedDelta: number;
  };
  rawJson: string;
  error?: string;
}

function asArray(val: unknown): unknown[] {
  return Array.isArray(val) ? val : [];
}

/**
 * Parses and validates an imported backup JSON string without writing to IndexedDB,
 * returning structured counts and deltas against live database state.
 */
export function analyzeBackupJsonPreview(
  rawJson: string,
  currentCounts: BackupPreviewCounts
): BackupRestorePreview {
  const emptyCounts: BackupPreviewCounts = {
    srsCards: 0,
    masteryRecords: 0,
    lessonsCompleted: 0,
    quizLogs: 0,
    aiSessions: 0,
  };

  if (!rawJson || !rawJson.trim()) {
    return {
      valid: false,
      exportedAt: null,
      schemaVersion: null,
      incomingCounts: emptyCounts,
      currentCounts,
      diffs: { srsCardsDelta: 0, masteryRecordsDelta: 0, lessonsCompletedDelta: 0 },
      rawJson: '',
      error: 'Backup file is empty.',
    };
  }

  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    const payload = (parsed?.data && typeof parsed.data === 'object'
      ? parsed.data
      : parsed) as Record<string, unknown>;

    const srsCardsArr = asArray(payload.srs_cards ?? payload.srsCards);
    const masteryArr = asArray(payload.mastery_records ?? payload.masteryRecords);
    const quizArr = asArray(payload.quiz_logs ?? payload.quizLogs ?? payload.assessments);
    const aiArr = asArray(payload.ai_sessions ?? payload.aiSessions);
    const profileObj = (payload.profile ??
      (Array.isArray(payload.profiles) ? payload.profiles[0] : null)) as
      | Record<string, unknown>
      | null;

    const lessonsCompleted = Array.isArray(profileObj?.completedLessons)
      ? profileObj!.completedLessons.length
      : masteryArr.filter((r: any) => r?.state === 'mastered' || r?.state === 'retained').length;

    const hasRecognizableShape =
      Boolean(profileObj) ||
      srsCardsArr.length > 0 ||
      masteryArr.length > 0 ||
      quizArr.length > 0;

    if (!hasRecognizableShape) {
      return {
        valid: false,
        exportedAt: null,
        schemaVersion: null,
        incomingCounts: emptyCounts,
        currentCounts,
        diffs: { srsCardsDelta: 0, masteryRecordsDelta: 0, lessonsCompletedDelta: 0 },
        rawJson,
        error: 'Unrecognized Nihongo N2 Master backup schema.',
      };
    }

    const incomingCounts: BackupPreviewCounts = {
      srsCards: srsCardsArr.length,
      masteryRecords: masteryArr.length,
      lessonsCompleted,
      quizLogs: quizArr.length,
      aiSessions: aiArr.length,
    };

    const exportedAt =
      typeof parsed.exportedAt === 'string'
        ? parsed.exportedAt
        : typeof parsed.timestamp === 'string'
        ? parsed.timestamp
        : null;

    const schemaVersion =
      typeof parsed.version === 'string' || typeof parsed.version === 'number'
        ? parsed.version
        : typeof parsed.schemaVersion === 'string' || typeof parsed.schemaVersion === 'number'
        ? parsed.schemaVersion
        : null;

    return {
      valid: true,
      exportedAt,
      schemaVersion,
      incomingCounts,
      currentCounts,
      diffs: {
        srsCardsDelta: incomingCounts.srsCards - currentCounts.srsCards,
        masteryRecordsDelta: incomingCounts.masteryRecords - currentCounts.masteryRecords,
        lessonsCompletedDelta: incomingCounts.lessonsCompleted - currentCounts.lessonsCompleted,
      },
      rawJson,
    };
  } catch {
    return {
      valid: false,
      exportedAt: null,
      schemaVersion: null,
      incomingCounts: emptyCounts,
      currentCounts,
      diffs: { srsCardsDelta: 0, masteryRecordsDelta: 0, lessonsCompletedDelta: 0 },
      rawJson,
      error: 'Invalid JSON syntax in backup file.',
    };
  }
}

export function saveRollbackSnapshot(snapshotJson: string): boolean {
  if (!snapshotJson || snapshotJson.length > 3_500_000) return false;
  return safeWriteStorage(ROLLBACK_SNAPSHOT_STORAGE_KEY, snapshotJson);
}

export function loadRollbackSnapshot(): string | null {
  return safeReadStorage(ROLLBACK_SNAPSHOT_STORAGE_KEY);
}

export function clearRollbackSnapshot(): boolean {
  return safeRemoveStorage(ROLLBACK_SNAPSHOT_STORAGE_KEY);
}
