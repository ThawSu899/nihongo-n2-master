import { SRSCard, Vocabulary } from '../domain/models/types';
import { KanjiCardItem } from '../domain/curriculum/kanji-extractor';
import { db } from '../data/db/dexie-db';
import { BackupManager } from '../data/backup/backup-manager';
import {
  STORAGE_SYNCED_KEY,
  STORAGE_QUEUE_KEY,
  STORAGE_LAST_SYNC_KEY,
  STORAGE_TARGET_DECK_KEY,
} from './anki-sync';
import {
  collectLearnerStateBackup,
  restoreLearnerStateBackup,
} from './learner-state-backup';

export const BULK_KANJI_MASTERY_LEVELS = ['N5', 'N4', 'N3', 'N2'] as const;
export type BulkMasteryLevel = (typeof BULK_KANJI_MASTERY_LEVELS)[number];

/** Reads per-level Kanji mastery sets from localStorage safely. */
export function collectBulkKanjiMastery(): Record<BulkMasteryLevel, string[]> {
  const result: Record<BulkMasteryLevel, string[]> = {
    N5: [],
    N4: [],
    N3: [],
    N2: [],
  };
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return result;
  }
  for (const lvl of BULK_KANJI_MASTERY_LEVELS) {
    try {
      const raw = window.localStorage.getItem(`nihongo_mastered_kanji_${lvl}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          result[lvl] = parsed.filter((x): x is string => typeof x === 'string' && x.length > 0);
        }
      }
    } catch {
      // Ignore malformed localStorage entry
    }
  }
  return result;
}

/** Restores per-level Kanji mastery sets into localStorage safely (merges with existing). */
export function restoreBulkKanjiMastery(payload: unknown): number {
  if (!payload || typeof payload !== 'object') return 0;
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') return 0;

  let restoredTotal = 0;
  const record = payload as Record<string, unknown>;
  for (const lvl of BULK_KANJI_MASTERY_LEVELS) {
    const incoming = record[lvl];
    if (!Array.isArray(incoming) || incoming.length === 0) continue;
    const merged = new Set<string>(collectBulkKanjiMastery()[lvl]);
    for (const item of incoming) {
      if (typeof item === 'string' && item.trim().length > 0) {
        merged.add(item);
      }
    }
    try {
      window.localStorage.setItem(
        `nihongo_mastered_kanji_${lvl}`,
        JSON.stringify(Array.from(merged))
      );
      restoredTotal += incoming.length;
    } catch {
      // Ignore storage quota errors
    }
  }
  return restoredTotal;
}

/** Collects AnkiConnect queue/synced state from localStorage safely. */
export function collectAnkiSyncState(): Record<string, unknown> | null {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return null;
  }
  try {
    const syncedRaw = window.localStorage.getItem(STORAGE_SYNCED_KEY);
    const queueRaw = window.localStorage.getItem(STORAGE_QUEUE_KEY);
    const lastSync = window.localStorage.getItem(STORAGE_LAST_SYNC_KEY);
    const targetDeck = window.localStorage.getItem(STORAGE_TARGET_DECK_KEY);
    return {
      syncedIds: syncedRaw ? JSON.parse(syncedRaw) : [],
      queuedIds: queueRaw ? JSON.parse(queueRaw) : [],
      lastSyncTime: lastSync || null,
      targetDeck: targetDeck || null,
    };
  } catch {
    return null;
  }
}

/** Restores AnkiConnect queue/synced metadata back into localStorage safely. */
export function restoreAnkiSyncState(payload: unknown): number {
  if (!payload || typeof payload !== 'object') return 0;
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') return 0;
  const rec = payload as Record<string, unknown>;
  let restored = 0;
  try {
    if (Array.isArray(rec.syncedIds)) {
      window.localStorage.setItem(STORAGE_SYNCED_KEY, JSON.stringify(rec.syncedIds));
      restored += rec.syncedIds.length;
    }
    if (Array.isArray(rec.queuedIds)) {
      window.localStorage.setItem(STORAGE_QUEUE_KEY, JSON.stringify(rec.queuedIds));
      restored += rec.queuedIds.length;
    }
    if (typeof rec.lastSyncTime === 'string') {
      window.localStorage.setItem(STORAGE_LAST_SYNC_KEY, rec.lastSyncTime);
    }
    if (typeof rec.targetDeck === 'string' && rec.targetDeck.trim()) {
      window.localStorage.setItem(STORAGE_TARGET_DECK_KEY, rec.targetDeck);
    }
  } catch {
    // Ignore storage quota errors
  }
  return restored;
}

/** Attaches bulkKanjiMastery and ankiSyncState onto serialized JSON backup without altering core schema keys. */
export function appendBulkMasteryToBackupJson(rawJson: string): string {
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return rawJson;
    }
    parsed.bulkKanjiMastery = collectBulkKanjiMastery();
    const ankiState = collectAnkiSyncState();
    if (ankiState) {
      parsed.ankiSyncState = ankiState;
    }
    parsed.learnerStateBackup = collectLearnerStateBackup();
    return JSON.stringify(parsed, null, 2);
  } catch {
    return rawJson;
  }
}

/** Restores bulkKanjiMastery and ankiSyncState fields from a parsed/raw JSON backup if present. */
export function extractAndRestoreBulkMasteryFromBackupJson(rawJson: string): number {
  let total = 0;
  try {
    const parsed = JSON.parse(rawJson);
    if (parsed && typeof parsed === 'object') {
      if ('bulkKanjiMastery' in parsed) {
        total += restoreBulkKanjiMastery((parsed as Record<string, unknown>).bulkKanjiMastery);
      }
      if ('ankiSyncState' in parsed) {
        restoreAnkiSyncState((parsed as Record<string, unknown>).ankiSyncState);
      }
      if ('learnerStateBackup' in parsed) {
        restoreLearnerStateBackup((parsed as Record<string, unknown>).learnerStateBackup);
      }
    }
  } catch {
    // Ignore parse errors; main restore handler reports invalid JSON
  }
  return total;
}

/** Shared full snapshot exporter consolidating BackupManager + localStorage mastery/Anki state. */
export async function exportFullBackupSnapshot(): Promise<string> {
  const baseJson = await BackupManager.exportToJson();
  return appendBulkMasteryToBackupJson(baseJson);
}

/** Shared full snapshot restorer consolidating BackupManager + localStorage mastery/Anki state. */
export async function restoreFullBackupSnapshot(
  rawJson: string
): Promise<
  Awaited<ReturnType<typeof BackupManager.restoreFromJson>> & {
    restoredBulkKanjiCount: number;
  }
> {
  const result = await BackupManager.restoreFromJson(rawJson);
  const restoredBulkKanjiCount = result.success
    ? extractAndRestoreBulkMasteryFromBackupJson(rawJson)
    : 0;
  return { ...result, restoredBulkKanjiCount };
}

function createBaseSrsCardFields(): Pick<
  SRSCard,
  'state' | 'intervalDays' | 'repetition' | 'stability' | 'difficulty' | 'lapses' | 'isLeech' | 'easeFactor' | 'due'
> {
  return {
    state: 'new',
    intervalDays: 0,
    repetition: 0,
    stability: 0.4,
    difficulty: 5,
    lapses: 0,
    isLeech: false,
    easeFactor: 2.5,
    due: new Date().toISOString(),
  };
}

/** Enqueues up to `limit` vocabulary items from Level Decks into db.srs_cards without overwriting active cards. */
export async function enqueueBulkVocabToSrs(
  items: Vocabulary[],
  level: BulkMasteryLevel,
  limit = 10
): Promise<{ added: number; skipped: number }> {
  const slice = items.slice(0, Math.max(1, limit));
  if (slice.length === 0) return { added: 0, skipped: 0 };

  const existing = await db.srs_cards.toArray();
  const existingIds = new Set(existing.map((c) => c.id));
  const toInsert: SRSCard[] = [];
  let skipped = 0;

  for (const v of slice) {
    const id = `bulk_vocab_${v.id}:meaning`;
    const altId = `${v.id}:meaning`;
    if (existingIds.has(id) || existingIds.has(altId)) {
      skipped++;
      continue;
    }
    const meaningMy = v.meaningMyanmar || v.meaningMy || v.myanmar || v.my || v.en;
    toInsert.push({
      id,
      itemId: v.id,
      lessonId: v.lessonId || level.toLowerCase(),
      itemType: 'vocab',
      facet: 'meaning',
      prompt: v.ja,
      reading: v.kana,
      meaning: v.en,
      meaningMy,
      meaningMyanmar: meaningMy,
      audio: v.audio,
      ...createBaseSrsCardFields(),
    });
    existingIds.add(id);
  }

  if (toInsert.length > 0) {
    await db.srs_cards.bulkPut(toInsert);
  }
  return { added: toInsert.length, skipped };
}

/** Enqueues up to `limit` Kanji items from Level Decks into db.srs_cards without overwriting active cards. */
export async function enqueueBulkKanjiToSrs(
  items: KanjiCardItem[],
  level: BulkMasteryLevel,
  limit = 10
): Promise<{ added: number; skipped: number }> {
  const slice = items.slice(0, Math.max(1, limit));
  if (slice.length === 0) return { added: 0, skipped: 0 };

  const existing = await db.srs_cards.toArray();
  const existingIds = new Set(existing.map((c) => c.id));
  const toInsert: SRSCard[] = [];
  let skipped = 0;

  for (const k of slice) {
    const id = `bulk_kanji_${k.literal}:reading`;
    const altId = `kanji_${k.literal}:reading`;
    if (existingIds.has(id) || existingIds.has(altId)) {
      skipped++;
      continue;
    }
    const readings = [...k.onyomi, ...k.kunyomi].filter(Boolean).join('・');
    const example = k.examples?.[0]
      ? `${k.examples[0].word}【${k.examples[0].reading}】— ${k.examples[0].meaningBurmese}`
      : undefined;
    toInsert.push({
      id,
      itemId: k.id || `kanji_${k.literal}`,
      lessonId: k.lessonId || level.toLowerCase(),
      itemType: 'kanji',
      facet: 'reading',
      prompt: k.literal,
      reading: readings,
      meaning: k.meaningEn,
      meaningMy: k.meaningBurmese,
      meaningMyanmar: k.meaningBurmese,
      exampleSentence: example,
      ...createBaseSrsCardFields(),
    });
    existingIds.add(id);
  }

  if (toInsert.length > 0) {
    await db.srs_cards.bulkPut(toInsert);
  }
  return { added: toInsert.length, skipped };
}
