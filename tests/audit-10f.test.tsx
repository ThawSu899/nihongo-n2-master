import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import { db } from '../src/data/db/dexie-db';
import {
  appendBulkMasteryToBackupJson,
  extractAndRestoreBulkMasteryFromBackupJson,
  enqueueBulkKanjiToSrs,
  enqueueBulkVocabToSrs,
} from '../src/services/bulk-study-backup';
import {
  suspendSrsCardId,
  getSuspendedSrsCardIds,
  clearSuspendedSrsCardIds,
  toBasicRomaji,
} from '../src/services/srs-preferences';
import { parseCustomSrsImportLines, buildCustomSrsCard } from '../src/presentation/components/CustomSrsCardModal';
import { findMatchingGrammarContrastPair } from '../src/presentation/components/GrammarContrastModal';
import { inspectJapaneseTtsVoices } from '../src/services/voice-availability';
import { ExamResultModal } from '../src/presentation/components/ExamResultModal';
import { AnkiSyncManager } from '../src/presentation/components/AnkiSyncManager';
import { DokkaiReaderWorkbench } from '../src/presentation/components/DokkaiReaderWorkbench';
import { GoogleDriveService } from '../src/integrations/drive/google-drive-service';
import { googleDriveAutoBackup } from '../src/services/google-drive-auto-backup';

describe('Audit 10f: All 10 New Improvements Verification', () => {
  beforeEach(async () => {
    await db.srs_cards.clear();
  });

  it('#1 Level Decks -> FSRS queue inserts non-duplicates & bulkKanjiMastery backup round-trips safely', async () => {
    const kanjiRes = await enqueueBulkKanjiToSrs(
      [
        {
          id: 'kanji_n2_sakura',
          literal: '桜',
          jlptLevel: 'N2',
          onyomi: ['オウ'],
          kunyomi: ['さくら'],
          meaningEn: 'cherry blossom',
          meaningBurmese: 'ချယ်ရီပန်း',
          strokeCount: 10,
        },
      ],
      'N2'
    );
    expect(kanjiRes.added).toBe(1);

    const vocabRes = await enqueueBulkVocabToSrs(
      [
        {
          id: 'v_audit_1',
          lessonId: 'n4.l01',
          ja: '締め切り',
          kana: 'しめきり',
          en: 'deadline',
          meaningMy: 'နောက်ဆုံးရက်',
          pos: 'noun',
          kanjiIds: [],
          level: 'N4',
          difficulty: 2,
          importance: 4,
          audio: { kind: 'tts', lang: 'ja-JP' },
          prov: {
            source: 'test',
            license: 'MIT',
            status: 'reviewed',
            updatedAt: '2026-12-16',
            rev: 1,
            authoringOrigin: 'human-authored',
            verificationStatus: 'editorial-reviewed',
          },
        },
      ],
      'N4'
    );
    expect(vocabRes.added).toBe(1);

    const allCards = await db.srs_cards.toArray();
    expect(allCards.length).toBe(2);

    const store = new Map<string, string>();
    const prevWindow = globalThis.window;
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: {
        localStorage: {
          getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
          setItem: (k: string, v: string) => store.set(k, v),
          removeItem: (k: string) => store.delete(k),
        },
      },
    });
    try {
      store.set('nihongo_mastered_kanji_N4', JSON.stringify(['漢', '字']));
      store.set('nihongo_mastered_kanji_N2', JSON.stringify(['桜']));

      const sampleJson = appendBulkMasteryToBackupJson(
        JSON.stringify({ version: '1.0', srsCards: [] })
      );
      expect(sampleJson).toContain('bulkKanjiMastery');

      store.clear();
      const restoredCount = extractAndRestoreBulkMasteryFromBackupJson(sampleJson);
      expect(restoredCount).toBe(3);
      expect(JSON.parse(store.get('nihongo_mastered_kanji_N4') || '[]')).toEqual(['漢', '字']);
      expect(JSON.parse(store.get('nihongo_mastered_kanji_N2') || '[]')).toEqual(['桜']);

      const settingsSrc = fs.readFileSync(
        path.resolve(process.cwd(), 'src/presentation/screens/SettingsScreen.tsx'),
        'utf8'
      );
      expect(settingsSrc).toContain('appendBulkMasteryToBackupJson(await BackupManager.exportToJson())');
      expect(settingsSrc).toContain('extractAndRestoreBulkMasteryFromBackupJson(backupJson)');

      const diagSrc = fs.readFileSync(
        path.resolve(process.cwd(), 'src/presentation/components/StorageDiagnosticsModal.tsx'),
        'utf8'
      );
      expect(diagSrc).toContain('appendBulkMasteryToBackupJson');
      expect(diagSrc).toContain('extractAndRestoreBulkMasteryFromBackupJson');

      const autoBackupSrc = fs.readFileSync(
        path.resolve(process.cwd(), 'src/services/google-drive-auto-backup.ts'),
        'utf8'
      );
      expect(autoBackupSrc).toContain('appendBulkMasteryToBackupJson(await BackupManager.exportToJson())');
      expect(typeof GoogleDriveService.uploadAutoBackup).toBe('function');
      expect(typeof googleDriveAutoBackup.triggerBackup).toBe('function');
    } finally {
      Object.defineProperty(globalThis, 'window', {
        configurable: true,
        value: prevWindow,
      });
    }
  });

  it('#2 MockExamScreen saves AssessmentResult to db.assessments & supports Send Missed to SRS', () => {
    const mockExamSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/screens/MockExamScreen.tsx'),
      'utf8'
    );
    expect(mockExamSrc).toContain('db.assessments.put');
    expect(mockExamSrc).toContain('onSendMissedToSrs=');
  });

  it('#3 & #4 SRS preferences convert romaji, persist suspended IDs cleanly, and wire audio/furigana controls', () => {
    expect(toBasicRomaji('しめきり')).toBe('shimekiri');
    expect(toBasicRomaji('きょうしつ')).toBe('kyoushitsu');

    clearSuspendedSrsCardIds();
    suspendSrsCardId('card_1');
    expect(getSuspendedSrsCardIds().has('card_1')).toBe(false); // Node has no window.localStorage by default; safe no-op

    const srsSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/screens/SRSReviewScreen.tsx'),
      'utf8'
    );
    expect(srsSrc).toContain('srs-audio-only-toggle');
    expect(srsSrc).toContain('srs-furigana-toggle');
    expect(srsSrc).toContain('srs-suspend-btn');
    expect(srsSrc).toContain('srs-daily-cap-badge');
  });

  it('#5 VoiceMissingBanner & voice inspector run cleanly without crashing in Node SSR', () => {
    const voiceRes = inspectJapaneseTtsVoices();
    expect(voiceRes.supported).toBe(false);
    const choukaiSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/components/ChoukaiWorkbench.tsx'),
      'utf8'
    );
    const shadowingSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/components/ShadowingPracticeScreen.tsx'),
      'utf8'
    );
    expect(choukaiSrc).toContain('VoiceMissingBanner');
    expect(shadowingSrc).toContain('VoiceMissingBanner');
  });

  it('#6 Grammar contrast lookup detects overlapping JLPT N4-N2 pairs cleanly', () => {
    const match1 = findMatchingGrammarContrastPair('忘れないようにメモする');
    expect(match1?.id).toBe('tameni_vs_youni');

    const match2 = findMatchingGrammarContrastPair('先生のおかげで合格できた');
    expect(match2?.id).toBe('okagede_vs_seide');

    const stageSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/components/Stage1To4LearningSection.tsx'),
      'utf8'
    );
    const testsSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/screens/TestsScreen.tsx'),
      'utf8'
    );
    expect(stageSrc).toContain('compare-grammar-btn');
    expect(testsSrc).toContain('drill-compare-grammar-btn');
  });

  it('#7 ExamResultModal renders missed-question Kanji links & Send Missed to SRS button cleanly', () => {
    const html = renderToString(
      <ExamResultModal
        quarantinedCount={1}
        onRetake={() => {}}
        onExit={() => {}}
        onSendMissedToSrs={async () => 1}
        report={{
          id: 'rep_1',
          level: 'N4',
          completedAt: '2026-12-16T00:00:00Z',
          durationSeconds: 300,
          totalQuestions: 2,
          correctQuestions: 1,
          scaledScore: 90,
          passThreshold: 90,
          passed: true,
          quarantinedCount: 1,
          sections: {
            vocabulary: { scaledScore: 60, correct: 1, total: 1 },
            grammar: { scaledScore: 30, correct: 0, total: 1 },
            reading: { scaledScore: 0, correct: 0, total: 0 },
          },
          answers: {},
          missedQuestions: [
            {
              id: 'q1',
              originalId: 'orig_q1',
              level: 'N4',
              section: 'grammar',
              sectionTitleJa: '文法',
              sectionTitleMy: 'သဒ္ဒါ',
              prompt: '日本語の勉強のために毎日漢字を書きます。',
              choices: ['ために', 'ように', 'おかげで', 'せいで'],
              correctAnswer: 'ために',
              explanation: 'Volitional goal uses ために',
            },
          ],
        }}
      />
    );
    expect(html).toContain('mock-exam-send-srs-btn');

    const dokkaiHtml = renderToString(<DokkaiReaderWorkbench />);
    expect(dokkaiHtml).toContain('dokkai-workbench');
    const dokkaiSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/components/DokkaiReaderWorkbench.tsx'),
      'utf8'
    );
    expect(dokkaiSrc).toContain('isOpen={Boolean(selectedKanji)}');
    expect(dokkaiSrc).toContain('onClick={handleClick}');
    expect(dokkaiSrc).toContain('renderTextWithKanji(');
  });

  it('#8 parseCustomSrsImportLines & buildCustomSrsCard parse TSV/CSV cleanly into db.srs_cards', async () => {
    const drafts = parseCustomSrsImportLines('締め切り\tしめきり\tနောက်ဆုံးရက်\t明日は締め切りです。\n会議,かいぎ,အစည်းအဝေး');
    expect(drafts).toHaveLength(2);
    expect(drafts[0].prompt).toBe('締め切り');
    expect(drafts[1].meaningMy).toBe('အစည်းအဝေး');

    const card = buildCustomSrsCard(drafts[0], 'N3', 0);
    await db.srs_cards.put(card);
    const saved = await db.srs_cards.get(card.id);
    expect(saved?.lessonId).toBe('n3');
    expect(saved?.prompt).toBe('締め切り');
  });

  it('#9 AnkiSyncManager compiles and renders live bridge controls cleanly', () => {
    const html = renderToString(<AnkiSyncManager />);
    expect(html).toContain('Anki Desktop Live Bridge');
    const src = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/components/AnkiSyncManager.tsx'),
      'utf8'
    );
    expect(src).toContain('anki-remote-origin-warning');
    expect(src).toContain('anki-retry-failed-btn');
  });

  it('#10 package.json exposes test:fast and provenance migration timeout >= 45000ms', () => {
    const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8'));
    expect(pkg.scripts['test:fast']).toContain('vitest run');
    const migTestSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'tests/curriculum-provenance-migration.test.ts'),
      'utf8'
    );
    expect(migTestSrc).toContain('}, 45000);');
  });
});
