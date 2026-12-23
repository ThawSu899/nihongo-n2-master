import type { ExamQuestion, JLPTLevel, UserExamAnswer } from '../domain/exam/exam-engine';

export const RECOVERY_DB_NAME = 'nihongo_session_recovery_v1';
export const RECOVERY_STORE_NAME = 'checkpoints';
const FALLBACK_STORAGE_PREFIX = 'nihongo_recovery_fallback_v1_';
const CHECKPOINT_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export interface LessonSessionCheckpoint {
  kind: 'lesson';
  lessonId: string;
  lessonTitle: string;
  currentStage: number;
  vocabIndex: number;
  activePartIndex: number;
  exerciseIndex: number;
  savedAtMs: number;
}

export interface ExamSessionCheckpoint {
  kind: 'exam';
  level: JLPTLevel;
  questions: ExamQuestion[];
  answers: Record<string, UserExamAnswer>;
  currentIndex: number;
  currentSectionIdx?: number;
  targetEndTimeMs: number;
  pausedRemainingSeconds?: number;
  savedAtMs: number;
}

export type SessionCheckpoint = LessonSessionCheckpoint | ExamSessionCheckpoint;
type CheckpointKey = 'active_lesson' | 'active_exam';

function hasIndexedDB(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openRecoveryDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    try {
      const request = indexedDB.open(RECOVERY_DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(RECOVERY_STORE_NAME)) {
          db.createObjectStore(RECOVERY_STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('IndexedDB open failed'));
    } catch (err) {
      reject(err);
    }
  });
}

async function putCheckpoint<T extends SessionCheckpoint>(key: CheckpointKey, value: T): Promise<void> {
  if (hasIndexedDB()) {
    try {
      const db = await openRecoveryDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(RECOVERY_STORE_NAME, 'readwrite');
        tx.objectStore(RECOVERY_STORE_NAME).put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
      return;
    } catch {
      // Fall through to localStorage fallback
    }
  }

  if (typeof globalThis.localStorage !== 'undefined') {
    try {
      globalThis.localStorage.setItem(`${FALLBACK_STORAGE_PREFIX}${key}`, JSON.stringify(value));
    } catch {
      // Ignore quota errors
    }
  }
}

async function getCheckpoint<T extends SessionCheckpoint>(key: CheckpointKey): Promise<T | null> {
  let raw: T | null = null;

  if (hasIndexedDB()) {
    try {
      const db = await openRecoveryDB();
      raw = await new Promise<T | null>((resolve, reject) => {
        const tx = db.transaction(RECOVERY_STORE_NAME, 'readonly');
        const req = tx.objectStore(RECOVERY_STORE_NAME).get(key);
        req.onsuccess = () => resolve((req.result as T) ?? null);
        req.onerror = () => reject(req.error);
      });
      db.close();
    } catch {
      raw = null;
    }
  }

  if (!raw && typeof globalThis.localStorage !== 'undefined') {
    try {
      const stored = globalThis.localStorage.getItem(`${FALLBACK_STORAGE_PREFIX}${key}`);
      if (stored) {
        raw = JSON.parse(stored) as T;
      }
    } catch {
      raw = null;
    }
  }

  if (!raw) return null;

  if (Date.now() - (raw.savedAtMs || 0) > CHECKPOINT_MAX_AGE_MS) {
    await deleteCheckpoint(key);
    return null;
  }

  return raw;
}

async function deleteCheckpoint(key: CheckpointKey): Promise<void> {
  if (hasIndexedDB()) {
    try {
      const db = await openRecoveryDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(RECOVERY_STORE_NAME, 'readwrite');
        tx.objectStore(RECOVERY_STORE_NAME).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    } catch {
      // Ignore delete error
    }
  }

  if (typeof globalThis.localStorage !== 'undefined') {
    try {
      globalThis.localStorage.removeItem(`${FALLBACK_STORAGE_PREFIX}${key}`);
    } catch {
      // Ignore
    }
  }
}

export async function saveLessonCheckpoint(
  checkpoint: Omit<LessonSessionCheckpoint, 'kind' | 'savedAtMs'>
): Promise<void> {
  if (
    checkpoint.currentStage <= 1 &&
    checkpoint.vocabIndex === 0 &&
    checkpoint.exerciseIndex === 0
  ) {
    return;
  }
  await putCheckpoint<LessonSessionCheckpoint>('active_lesson', {
    ...checkpoint,
    kind: 'lesson',
    savedAtMs: Date.now(),
  });
}

export async function loadLessonCheckpoint(
  expectedLessonId?: string
): Promise<LessonSessionCheckpoint | null> {
  const checkpoint = await getCheckpoint<LessonSessionCheckpoint>('active_lesson');
  if (!checkpoint) return null;
  if (expectedLessonId && checkpoint.lessonId !== expectedLessonId) return null;
  if (checkpoint.currentStage < 1 || checkpoint.currentStage >= 15) {
    await clearLessonCheckpoint();
    return null;
  }
  return checkpoint;
}

export async function clearLessonCheckpoint(): Promise<void> {
  await deleteCheckpoint('active_lesson');
}

export async function saveExamCheckpoint(
  checkpoint: Omit<ExamSessionCheckpoint, 'kind' | 'savedAtMs'>
): Promise<void> {
  const hasPausedTime =
    typeof checkpoint.pausedRemainingSeconds === 'number' &&
    checkpoint.pausedRemainingSeconds > 0;
  if (!checkpoint.questions.length || (!hasPausedTime && checkpoint.targetEndTimeMs <= Date.now())) {
    return;
  }
  await putCheckpoint<ExamSessionCheckpoint>('active_exam', {
    ...checkpoint,
    kind: 'exam',
    savedAtMs: Date.now(),
  });
}

export async function loadExamCheckpoint(): Promise<ExamSessionCheckpoint | null> {
  const checkpoint = await getCheckpoint<ExamSessionCheckpoint>('active_exam');
  if (!checkpoint) return null;
  const hasPausedField = typeof checkpoint.pausedRemainingSeconds === 'number';
  const isExpired = hasPausedField
    ? checkpoint.pausedRemainingSeconds! <= 0
    : checkpoint.targetEndTimeMs <= Date.now();
  if (!checkpoint.questions?.length || isExpired) {
    await clearExamCheckpoint();
    return null;
  }
  return checkpoint;
}

export async function clearExamCheckpoint(): Promise<void> {
  await deleteCheckpoint('active_exam');
}
