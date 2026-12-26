import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  collectLearnerStateBackup,
  restoreLearnerStateBackup,
} from '../src/services/learner-state-backup';
import {
  appendBulkMasteryToBackupJson,
  extractAndRestoreBulkMasteryFromBackupJson,
} from '../src/services/bulk-study-backup';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

describe('Full Portable Learner State Backup & Restore', () => {
  const origWindow = (globalThis as any).window;
  let storage: Storage;

  beforeEach(() => {
    storage = createMemoryStorage();
    (globalThis as any).window = { localStorage: storage };
  });

  afterEach(() => {
    (globalThis as any).window = origWindow;
  });

  it('round-trips allowlisted learner state and drill stats through bulk backup hooks', () => {
    storage.setItem('nihongo_choukai_bookmarks_v1', JSON.stringify(['sc1:l1']));
    storage.setItem('nihongo_kanji_confusion_wrong_v1', JSON.stringify(['pair_1']));
    storage.setItem('nihongo_srs_suspended_ids_v1', JSON.stringify(['card_42']));
    storage.setItem('nihongo_srs_jp_font_v1', 'lg');
    storage.setItem('nihongo_mock_jp_font_v1', 'sm');
    storage.setItem('nihongo_exam_target', '2027-07-04');
    storage.setItem('nihongo_drill_stats_n3', JSON.stringify({ streak: 7 }));
    storage.setItem('nihongo-palette', 'matcha');

    const exported = appendBulkMasteryToBackupJson(JSON.stringify({ version: 1 }));
    const parsed = JSON.parse(exported);
    expect(parsed.learnerStateBackup).toBeDefined();
    expect(parsed.learnerStateBackup.nihongo_srs_jp_font_v1).toBe('lg');
    expect(parsed.learnerStateBackup.nihongo_drill_stats_n3).toBe(JSON.stringify({ streak: 7 }));

    storage.clear();
    extractAndRestoreBulkMasteryFromBackupJson(exported);

    expect(storage.getItem('nihongo_choukai_bookmarks_v1')).toBe(JSON.stringify(['sc1:l1']));
    expect(storage.getItem('nihongo_kanji_confusion_wrong_v1')).toBe(JSON.stringify(['pair_1']));
    expect(storage.getItem('nihongo_srs_suspended_ids_v1')).toBe(JSON.stringify(['card_42']));
    expect(storage.getItem('nihongo_srs_jp_font_v1')).toBe('lg');
    expect(storage.getItem('nihongo_mock_jp_font_v1')).toBe('sm');
    expect(storage.getItem('nihongo_exam_target')).toBe('2027-07-04');
    expect(storage.getItem('nihongo_drill_stats_n3')).toBe(JSON.stringify({ streak: 7 }));
    expect(storage.getItem('nihongo-palette')).toBe('matcha');
  });

  it('never exports or restores secrets, webhook tokens, ephemeral state, or arbitrary keys', () => {
    storage.setItem('nihongo_ai_tutor_freemodel_v1', JSON.stringify({ apiKey: 'SECRET-123' }));
    storage.setItem('nihongo_notebooklm_sync_v1', JSON.stringify({ syncToken: 'TOKEN-XYZ' }));
    storage.setItem('nihongo_n2_active_timer', '999');
    storage.setItem('nihongo_curriculum_cache_rev', 'v10');

    const collected = collectLearnerStateBackup();
    expect(collected).not.toHaveProperty('nihongo_ai_tutor_freemodel_v1');
    expect(collected).not.toHaveProperty('nihongo_notebooklm_sync_v1');
    expect(collected).not.toHaveProperty('nihongo_n2_active_timer');
    expect(collected).not.toHaveProperty('nihongo_curriculum_cache_rev');

    storage.clear();
    const count = restoreLearnerStateBackup({
      nihongo_ai_tutor_freemodel_v1: '{"apiKey":"EVIL"}',
      nihongo_notebooklm_sync_v1: '{"syncToken":"EVIL"}',
      __proto__: 'polluted',
      arbitrary_injected_key: 'bad',
      nihongo_audio_speed: '1.25',
    });

    expect(count).toBe(1);
    expect(storage.getItem('nihongo_ai_tutor_freemodel_v1')).toBeNull();
    expect(storage.getItem('nihongo_notebooklm_sync_v1')).toBeNull();
    expect(storage.getItem('arbitrary_injected_key')).toBeNull();
    expect(storage.getItem('nihongo_audio_speed')).toBe('1.25');
  });

  it('union-merges bookmark, weak kanji, and suspended SRS arrays without clobbering local items', () => {
    storage.setItem('nihongo_choukai_bookmarks_v1', JSON.stringify(['local:1', 'shared:2']));
    storage.setItem('nihongo_kanji_confusion_wrong_v1', JSON.stringify(['pair_local']));
    storage.setItem('nihongo_srs_suspended_ids_v1', JSON.stringify(['card_local']));

    restoreLearnerStateBackup({
      nihongo_choukai_bookmarks_v1: JSON.stringify(['shared:2', 'remote:3']),
      nihongo_kanji_confusion_wrong_v1: JSON.stringify(['pair_remote']),
      nihongo_srs_suspended_ids_v1: JSON.stringify(['card_remote']),
    });

    expect(JSON.parse(storage.getItem('nihongo_choukai_bookmarks_v1')!)).toEqual([
      'local:1',
      'shared:2',
      'remote:3',
    ]);
    expect(JSON.parse(storage.getItem('nihongo_kanji_confusion_wrong_v1')!)).toEqual([
      'pair_local',
      'pair_remote',
    ]);
    expect(JSON.parse(storage.getItem('nihongo_srs_suspended_ids_v1')!)).toEqual([
      'card_local',
      'card_remote',
    ]);
  });

  it('handles legacy backups without learnerStateBackup and malformed payloads cleanly', () => {
    expect(() =>
      extractAndRestoreBulkMasteryFromBackupJson(JSON.stringify({ version: 1 }))
    ).not.toThrow();
    expect(restoreLearnerStateBackup(null)).toBe(0);
    expect(restoreLearnerStateBackup(['not-an-object'])).toBe(0);
    expect(
      restoreLearnerStateBackup({
        nihongo_choukai_bookmarks_v1: '{invalid-json',
        nihongo_srs_jp_font_v1: 123,
      })
    ).toBe(0);
  });
});
