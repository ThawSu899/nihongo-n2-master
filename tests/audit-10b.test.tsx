import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import {
  analyzeBackupJsonPreview,
  saveRollbackSnapshot,
  loadRollbackSnapshot,
  clearRollbackSnapshot,
} from '../src/services/backup-preview';
import { formatMockExamReportMarkdown } from '../src/presentation/components/ExamResultModal';
import { ankiSyncService } from '../src/services/anki-sync';
import { calculateJapaneseTranscriptSimilarity } from '../src/presentation/components/ShadowingPracticeScreen';
import { maskClozeSentence } from '../src/presentation/screens/SRSReviewScreen';
import {
  CURATED_KANJI_CATALOG,
  loadKanjiGapCatalogAsync,
  getOrDecomposeKanjiAsync,
} from '../src/domain/dictionary/kanji-catalog';
import { ShortcutsHelpModal } from '../src/presentation/components/ShortcutsHelpModal';
import { GlobalShortcutProvider } from '../src/presentation/context/GlobalShortcutContext';

describe('Audit-10B Suite (Offline Fonts, Backup Preview, Exam Review, Anki Dry-Run, Speech Check, Cloze, Async Split)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    const store = new Map<string, string>();
    const memoryStorage: Storage = {
      get length() {
        return store.size;
      },
      clear: () => store.clear(),
      getItem: (k: string) => store.get(k) ?? null,
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      removeItem: (k: string) => {
        store.delete(k);
      },
      setItem: (k: string, v: string) => {
        store.set(k, String(v));
      },
    };
    vi.stubGlobal('window', {
      localStorage: memoryStorage,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('Item 3: analyzeBackupJsonPreview computes schema validity and deltas + saves rollback snapshots', () => {
    const sample = JSON.stringify({
      version: 2,
      exportedAt: '2026-12-15T10:00:00.000Z',
      profile: { completedLessons: ['n5.l01', 'n5.l02', 'n5.l03'] },
      srs_cards: [{ id: 'c1' }, { id: 'c2' }, { id: 'c3' }, { id: 'c4' }],
      mastery_records: [{ lessonId: 'n5.l01' }, { lessonId: 'n5.l02' }],
      quiz_logs: [{ id: 'q1' }],
    });

    const preview = analyzeBackupJsonPreview(sample, {
      srsCards: 2,
      masteryRecords: 1,
      lessonsCompleted: 1,
      quizLogs: 0,
      aiSessions: 0,
    });

    expect(preview.valid).toBe(true);
    expect(preview.incomingCounts.srsCards).toBe(4);
    expect(preview.diffs.srsCardsDelta).toBe(2);
    expect(preview.diffs.lessonsCompletedDelta).toBe(2);

    const invalid = analyzeBackupJsonPreview('{not-json', {
      srsCards: 0,
      masteryRecords: 0,
      lessonsCompleted: 0,
      quizLogs: 0,
      aiSessions: 0,
    });
    expect(invalid.valid).toBe(false);

    expect(saveRollbackSnapshot(sample)).toBe(true);
    expect(loadRollbackSnapshot()).toBe(sample);
    expect(clearRollbackSnapshot()).toBe(true);
    expect(loadRollbackSnapshot()).toBeNull();
  });

  it('Item 5: formatMockExamReportMarkdown builds concise score summary & missed review entries', () => {
    const md = formatMockExamReportMarkdown({
      id: 'exam_1',
      level: 'N4',
      passed: false,
      scaledScore: 84,
      passThreshold: 90,
      correctQuestions: 20,
      totalQuestions: 35,
      quarantinedCount: 2,
      completedAt: new Date().toISOString(),
      answers: {
        q1: { questionId: 'q1', selectedChoice: '違う答え', isFlagged: false },
      },
      sections: {
        vocabulary: { section: 'vocabulary', scaledScore: 30, correct: 8, total: 12 },
        grammar: { section: 'grammar', scaledScore: 28, correct: 7, total: 13 },
        reading: { section: 'reading', scaledScore: 26, correct: 5, total: 10 },
      },
      missedQuestions: [
        {
          id: 'q1',
          originalId: 'q1',
          level: 'N4',
          section: 'grammar',
          sectionTitleJa: '文法',
          sectionTitleMy: 'သဒ္ဒါ',
          prompt: 'テスト問題',
          choices: ['A', 'B', 'C', '違う答え'],
          correctAnswer: 'A',
          explanation: 'Test note',
          itemType: 'grammar',
          wordOrPattern: '〜てみる',
        },
      ],
    } as any);

    expect(md).toContain('# JLPT N4 Mock Exam Score Report');
    expect(md).toContain('84 / 180');
    expect(md).toContain('Missed Questions (1)');
    expect(md).toContain('Correct Answer: **A**');
  });

  it('Item 6: verifyAnkiDryRun validates deck, model fields, and payload previews against AnkiConnect', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async (_url: string, init: any) => {
        const body = JSON.parse(init.body);
        if (body.action === 'deckNames') {
          return new Response(JSON.stringify({ result: ['Default', 'Nihongo N2 Master'], error: null }));
        }
        if (body.action === 'modelNames') {
          return new Response(JSON.stringify({ result: ['Basic', 'Cloze'], error: null }));
        }
        if (body.action === 'modelFieldNames') {
          return new Response(JSON.stringify({ result: ['Front', 'Back'], error: null }));
        }
        return new Response(JSON.stringify({ result: null, error: null }));
      })
    );

    const report = await ankiSyncService.verifyAnkiDryRun([
      {
        id: 'card_1',
        prompt: '契約',
        reading: 'けいやく',
        meaning: 'Contract',
        lessonId: 'n2.l01',
        itemType: 'vocab',
        facet: 'meaning',
      } as any,
    ]);

    expect(report.connected).toBe(true);
    expect(report.deckExists).toBe(true);
    expect(report.modelExists).toBe(true);
    expect(report.missingFields).toHaveLength(0);
    expect(report.previewPayloads).toHaveLength(1);
    expect(report.previewPayloads[0].hasFront).toBe(true);
    expect(report.previewPayloads[0].hasBack).toBe(true);
  });

  it('Item 7 & Item 8: Japanese speech similarity scorer & SRS cloze masker handle punctuation & blanks cleanly', () => {
    expect(calculateJapaneseTranscriptSimilarity('おはようございます！', 'おはようございます')).toBe(100);
    expect(calculateJapaneseTranscriptSimilarity('駅へ行く', '別の文')).toBeLessThan(50);

    expect(maskClozeSentence('双方が正式な契約を交わした。', '契約')).toBe(
      '双方が正式な[ ____ ]を交わした。'
    );
  });

  it('Item 9 & Item 10: ShortcutsHelpModal renders registry and sharded Kanji gap catalog resolves async & sync cleanly', async () => {
    const html = renderToString(
      React.createElement(
        GlobalShortcutProvider,
        null,
        React.createElement(ShortcutsHelpModal, { isOpen: true, onClose: () => {} })
      )
    );
    expect(html).toContain('data-testid="shortcuts-help-modal"');
    expect(html).toContain('? / Ctrl+/');

    const loaded = await loadKanjiGapCatalogAsync();
    expect(Object.keys(loaded).length).toBe(600);
    expect(Object.keys(CURATED_KANJI_CATALOG).length).toBeGreaterThanOrEqual(1148);
    const asyncDetail = await getOrDecomposeKanjiAsync('自');
    expect(asyncDetail.char).toBe('自');
  });
});
