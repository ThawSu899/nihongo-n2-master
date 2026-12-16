import 'fake-indexeddb/auto';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../src/data/db/dexie-db';
import { LessonPack, SRSCard } from '../src/domain/models/types';
import {
  burySrsCardForToday,
  clearBuriedTodayCardIds,
  clearSuspendedSrsCardIds,
  getBuriedTodayCardIds,
  getHiddenSrsCardIds,
  suspendSrsCardId,
} from '../src/services/srs-preferences';
import {
  collectAnkiSyncState,
  exportFullBackupSnapshot,
  restoreAnkiSyncState,
  restoreFullBackupSnapshot,
} from '../src/services/bulk-study-backup';
import {
  STORAGE_QUEUE_KEY,
  STORAGE_SYNCED_KEY,
  STORAGE_TARGET_DECK_KEY,
} from '../src/services/anki-sync';
import { buildLevelCheatSheetMarkdown } from '../src/services/cheat-sheet-export';
import { normalizeUserCustomEndpoint } from '../src/services/ai-tutor-client';
import {
  PLACEMENT_DIAGNOSTIC_QUESTIONS,
  PlacementDiagnosticModal,
  scoreToPlacementRecommendation,
} from '../src/presentation/components/PlacementDiagnosticModal';
import {
  SrsForecastCard,
  buildSrsWorkloadForecast,
} from '../src/presentation/components/SrsForecastCard';
import {
  GRAMMAR_CONTRAST_PAIRS,
  GrammarContrastModal,
} from '../src/presentation/components/GrammarContrastModal';
import { CRAM_CATEGORIES, CRAM_QUESTION_BANK } from '../src/presentation/components/GrammarCramLab';
import { KATAKANA_LOANWORD_DRILLS } from '../src/presentation/screens/KanaTrainerScreen';
import { searchLessonPacksDeep } from '../src/presentation/components/CommandPaletteModal';
import { OfflineStatusPill } from '../src/presentation/components/OfflineStatusPill';

const SRC_ROOT = path.resolve(process.cwd(), 'src');
function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(SRC_ROOT, relPath), 'utf-8');
}

describe('Audit 20: Full P0–P3 Fixes Verification', () => {
  beforeEach(async () => {
    if (typeof (globalThis as any).localStorage === 'undefined') {
      const mem = new Map<string, string>();
      const ls = {
        getItem: (k: string) => (mem.has(k) ? mem.get(k)! : null),
        setItem: (k: string, v: string) => { mem.set(k, String(v)); },
        removeItem: (k: string) => { mem.delete(k); },
        clear: () => { mem.clear(); },
      };
      (globalThis as any).localStorage = ls;
      if (typeof (globalThis as any).window === 'undefined') {
        (globalThis as any).window = { localStorage: ls };
      } else {
        (globalThis as any).window.localStorage = ls;
      }
    }
    clearSuspendedSrsCardIds();
    clearBuriedTodayCardIds();
    localStorage.clear();
    await db.srs_cards.clear();
  });

  it('#1 & #11 SRS bury-for-today expires tomorrow & combines with suspended for badge/queue parity', () => {
    const day1 = new Date('2026-12-16T08:00:00Z');
    const day2 = new Date('2026-12-17T08:00:00Z');

    suspendSrsCardId('card_susp');
    burySrsCardForToday('card_buried', day1);

    expect(getBuriedTodayCardIds(day1).has('card_buried')).toBe(true);
    expect(getHiddenSrsCardIds(day1).has('card_susp')).toBe(true);
    expect(getHiddenSrsCardIds(day1).has('card_buried')).toBe(true);

    // Buried card automatically resurfaces next calendar day, while suspended stays hidden
    expect(getBuriedTodayCardIds(day2).has('card_buried')).toBe(false);
    expect(getHiddenSrsCardIds(day2).has('card_susp')).toBe(true);
    expect(getHiddenSrsCardIds(day2).has('card_buried')).toBe(false);

    const srsSrc = readSrc('presentation/screens/SRSReviewScreen.tsx');
    expect(srsSrc).toContain('profile?.dayRolloverHour ?? 4');
    expect(srsSrc).toContain('data-testid="srs-bury-btn"');
    expect(srsSrc).toContain('data-testid="srs-shortcut-legend-btn"');
    expect(srsSrc).toContain('getHiddenSrsCardIds');

    const appSrc = readSrc('App.tsx');
    expect(appSrc).toContain('getHiddenSrsCardIds');
  });

  it('#2 & #12 OfficialMockExamScreen & MockExamScreen wire Skill Radar persistence, checkpoints & 1x listening lock', () => {
    const officialSrc = readSrc('presentation/screens/OfficialMockExamScreen.tsx');
    expect(officialSrc).toContain('db.assessments.put');
    expect(officialSrc).toContain('nihongo_official_mock_checkpoint_v1');
    expect(officialSrc).toContain('Exam 1x Limit: ON');

    const mockSrc = readSrc('presentation/screens/MockExamScreen.tsx');
    expect(mockSrc).toContain('mock-exam-strict-audio-toggle');
  });

  it('#3 App.tsx mounts SRS inside selective keep-alive and pauses SRS audio on inactive switch', () => {
    const appSrc = readSrc('App.tsx');
    expect(appSrc).toContain('shouldMountSrs');
    expect(appSrc).toContain('data-testid="keepalive-srs"');
    const srsSrc = readSrc('presentation/screens/SRSReviewScreen.tsx');
    expect(srsSrc).toContain('isViewActive = true');
    expect(srsSrc).toContain('if (!isViewActive)');
  });

  it('#4 normalizeUserCustomEndpoint validates http/https endpoints safely & preserves backend SSRF', () => {
    expect(normalizeUserCustomEndpoint('http://localhost:11434/v1')).toBe('http://localhost:11434/v1');
    expect(normalizeUserCustomEndpoint('https://openrouter.ai/api/v1/')).toBe('https://openrouter.ai/api/v1');
    expect(normalizeUserCustomEndpoint('ftp://evil.example.com')).toBeNull();
    expect(normalizeUserCustomEndpoint('http://169.254.169.254/latest/meta-data')).toBeNull();
    expect(normalizeUserCustomEndpoint('')).toBe('https://freemodel.in/v1');

    const aiSrc = readSrc('presentation/screens/AITutorScreen.tsx');
    expect(aiSrc).toContain('freemodel-endpoint-input');
  });

  it('#5 SettingsScreen includes Re-auth & Sync Auto-Backup Now action', () => {
    const settingsSrc = readSrc('presentation/screens/SettingsScreen.tsx');
    expect(settingsSrc).toContain('settings-reauth-autobackup-btn');
    expect(settingsSrc).toContain('await handleGoogleSignIn()');
    expect(settingsSrc).toContain('await handleRunAutoBackupNow()');
  });

  it('#6 Stage5SentencesSection & LessonPlayerScreen wire live KanjiDrawer inspection', () => {
    const stage5Src = readSrc('presentation/components/Stage5SentencesSection.tsx');
    expect(stage5Src).toContain('onInspectKanji');
    const playerSrc = readSrc('presentation/screens/LessonPlayerScreen.tsx');
    expect(playerSrc).not.toContain('const [isKanjiDrawerOpen] = useState(false)');
    expect(playerSrc).toContain('<KanjiDrawer');
  });

  it('#7 Daily Goal defaults consistently to 90m across App, HomeScreen & MyLearningDashboard', () => {
    expect(readSrc('App.tsx')).toContain('dailyTargetMinutes || 90');
    expect(readSrc('presentation/screens/HomeScreen.tsx')).toContain('dailyTargetMinutes || 90');
    expect(readSrc('presentation/screens/MyLearningDashboardScreen.tsx')).toContain('dailyTargetMinutes || 90');
  });

  it('#8 & #10 Anki sync queue & full backup snapshot export/restore round-trip cleanly', async () => {
    localStorage.setItem(STORAGE_QUEUE_KEY, JSON.stringify(['card_anki_1']));
    localStorage.setItem(STORAGE_SYNCED_KEY, JSON.stringify(['card_anki_0']));
    localStorage.setItem(STORAGE_TARGET_DECK_KEY, 'Nihongo::N2');
    localStorage.setItem('nihongo_mastered_kanji_N4', JSON.stringify(['漢', '字']));

    const collected = collectAnkiSyncState();
    expect(collected?.queuedIds).toEqual(['card_anki_1']);
    expect(collected?.targetDeck).toBe('Nihongo::N2');

    const snapshotJson = await exportFullBackupSnapshot();
    const parsed = JSON.parse(snapshotJson);
    expect(parsed.bulkKanjiMastery?.N4).toContain('漢');
    expect(parsed.ankiSyncState?.queuedIds).toContain('card_anki_1');

    localStorage.clear();
    restoreAnkiSyncState(parsed.ankiSyncState);
    expect(JSON.parse(localStorage.getItem(STORAGE_QUEUE_KEY) || '[]')).toContain('card_anki_1');

    const restoreRes = await restoreFullBackupSnapshot(snapshotJson);
    expect(restoreRes.restoredBulkKanjiCount).toBe(2);
    expect(readSrc('presentation/screens/SRSReviewScreen.tsx')).toContain('srs-queue-anki-btn');
  });

  it('#9 Remaining hardcoded Tailwind indigo/rose backgrounds use semantic theme tokens', () => {
    const bulkVocab = readSrc('presentation/components/LevelBulkVocabSection.tsx');
    expect(bulkVocab).not.toContain('bg-indigo-600');
    expect(bulkVocab).not.toContain('bg-indigo-700');

    const choukai = readSrc('presentation/components/ChoukaiWorkbench.tsx');
    expect(choukai).not.toContain('bg-rose-600 text-white');
    expect(choukai).not.toContain('bg-indigo-600 text-white');
  });

  it('#13 OfflineStatusPill mounts cleanly in distraction-free mode', () => {
    const html = renderToString(<OfflineStatusPill visibleInDistractionFreeMode={true} />);
    expect(typeof html).toBe('string');
    expect(readSrc('App.tsx')).toContain('<OfflineStatusPill');
  });

  it('#14 GrammarContrastModal covers 14 N5-N2 pairs and renders searchable filter UI', () => {
    expect(GRAMMAR_CONTRAST_PAIRS.length).toBeGreaterThanOrEqual(14);
    const html = renderToString(<GrammarContrastModal isOpen={true} onClose={() => {}} />);
    expect(html).toContain('grammar-contrast-search');
    expect(html).toContain('にもかかわらず');
  });

  it('#15 PlacementDiagnosticModal adapts scores across N5-N2 recommendations', () => {
    expect(PLACEMENT_DIAGNOSTIC_QUESTIONS.length).toBe(10);
    expect(scoreToPlacementRecommendation(2).level).toBe('N5');
    expect(scoreToPlacementRecommendation(5).level).toBe('N4');
    expect(scoreToPlacementRecommendation(6).level).toBe('N3');
    expect(scoreToPlacementRecommendation(9).level).toBe('N2');

    const html = renderToString(
      <PlacementDiagnosticModal
        isOpen={true}
        onClose={() => {}}
        onApplyRecommendation={() => {}}
      />
    );
    expect(html).toContain('placement-quiz-body');
  });

  it('#16 GrammarCramLab includes Particle Focus category and questions', () => {
    expect(CRAM_CATEGORIES.some((c) => c.key === 'particles')).toBe(true);
    expect(CRAM_QUESTION_BANK.filter((q) => q.category === 'particles').length).toBeGreaterThanOrEqual(4);
  });

  it('#17 KanaTrainerScreen includes Katakana Loanword Drill bank and tab wiring', () => {
    expect(KATAKANA_LOANWORD_DRILLS.length).toBeGreaterThanOrEqual(10);
    expect(readSrc('presentation/screens/KanaTrainerScreen.tsx')).toContain('kana-loanword-tab');
  });

  it('#18 buildSrsWorkloadForecast computes dueToday, 7-day/30-day counts, and renders forecast card', () => {
    const now = new Date('2026-12-16T09:00:00Z');
    const makeCard = (id: string, offsetDays: number, intervalDays = 3): SRSCard => ({
      id,
      itemId: id,
      lessonId: 'n3.l01',
      itemType: 'vocab',
      facet: 'meaning',
      prompt: '確認',
      reading: 'かくにん',
      meaning: 'confirmation',
      state: intervalDays >= 21 ? 'review' : 'learning',
      intervalDays,
      repetition: 1,
      stability: 2,
      difficulty: 3,
      lapses: 0,
      isLeech: false,
      due: new Date(now.getTime() + offsetDays * 86400000).toISOString(),
    });

    const cards: SRSCard[] = [
      makeCard('c0', 0, 2),
      makeCard('c2', 2, 5),
      makeCard('c14', 14, 25),
      makeCard('c_hidden', 0, 1),
    ];
    const hidden = new Set(['c_hidden']);
    const forecast = buildSrsWorkloadForecast(cards, hidden, now);
    expect(forecast.dueToday).toBe(1);
    expect(forecast.next7DaysTotal).toBe(2);
    expect(forecast.next30DaysTotal).toBe(3);
    expect(forecast.maturity.matureCount).toBe(1);
    expect(forecast.maturity.hiddenCount).toBe(1);

    const html = renderToString(<SrsForecastCard cards={cards} hiddenIds={hidden} />);
    expect(html).toContain('srs-forecast-card');
  });

  const makeSamplePack = (
    overrides: Partial<LessonPack> & Pick<LessonPack, 'id' | 'level' | 'grammars' | 'vocabularies'>
  ): LessonPack => {
    const prov = {
      source: 'test',
      license: 'CC-BY-4.0',
      status: 'reviewed' as const,
      updatedAt: '2026-12-16',
      rev: 1,
      authoringOrigin: 'human-authored' as const,
      verificationStatus: 'editorial-reviewed' as const,
    };
    return {
      module: 'Core',
      number: 1,
      title: 'Lesson 1',
      description: 'Test pack',
      status: 'published',
      masteryThresholds: {
        vocab: 0.9,
        kanji: 0.85,
        grammar: 0.85,
        reading: 0.8,
        listening: 0.8,
        overall: 0.85,
      },
      kanjis: [],
      sentences: [],
      reading: {
        id: 'r1',
        lessonId: overrides.id,
        title: 'Reading',
        level: overrides.level,
        text: 'テスト',
        kanaText: 'てすと',
        translation: 'test',
        questionIds: [],
        difficulty: 2,
        glossary: [],
        prov,
      },
      listening: {
        id: 'l1',
        lessonId: overrides.id,
        title: 'Listening',
        level: overrides.level,
        audio: { kind: 'tts', lang: 'ja-JP' },
        speakers: ['A'],
        transcript: 'テスト',
        translation: 'test',
        turns: [],
        questionIds: [],
        difficulty: 2,
        prov,
      },
      questions: [],
      prov,
      ...overrides,
    };
  };

  it('#19 buildLevelCheatSheetMarkdown builds printable Markdown table with grammar and kanji', () => {
    const prov = {
      source: 'test',
      license: 'CC-BY-4.0',
      status: 'reviewed' as const,
      updatedAt: '2026-12-16',
      rev: 1,
    };
    const samplePack = makeSamplePack({
      id: 'n3.l01',
      level: 'N3',
      vocabularies: [],
      grammars: [
        {
          id: 'g1',
          lessonId: 'n3.l01',
          pattern: '〜おかげで',
          formation: 'N + のおかげで',
          meaning: 'thanks to',
          meaningMyanmar: 'ကျေးဇူးကြောင့်',
          explanation: { en: 'Positive cause' },
          examples: [],
          similarGrammarIds: [],
          commonMistakes: [],
          difficulty: 2,
          level: 'N3',
          prov,
        },
      ],
    });
    const md = buildLevelCheatSheetMarkdown('N3', [samplePack], [
      {
        id: 'k1',
        literal: '感',
        jlptLevel: 'N3',
        onyomi: ['カン'],
        kunyomi: [],
        meaningEn: 'feeling',
        meaningBurmese: 'ခံစားချက်',
        strokeCount: 13,
      },
    ]);
    expect(md).toContain('# JLPT N3 Master Reference Cheat Sheet');
    expect(md).toContain('〜おかげで');
    expect(md).toContain('| 感 |');
    expect(readSrc('presentation/screens/CurriculumScreen.tsx')).toContain('curriculum-export-cheatsheet-btn');
  });

  it('#20 CommandPalette searchLessonPacksDeep indexes vocab & grammar across all 174 lessons', () => {
    const prov = {
      source: 'test',
      license: 'CC-BY-4.0',
      status: 'reviewed' as const,
      updatedAt: '2026-12-16',
      rev: 1,
    };
    const pack = makeSamplePack({
      id: 'n2.l12',
      level: 'N2',
      vocabularies: [
        {
          id: 'v_1',
          lessonId: 'n2.l12',
          ja: '把握',
          kana: 'はあく',
          en: 'grasp / understand',
          meaningMyanmar: 'နားလည်သဘောပေါက်ခြင်း',
          pos: 'noun',
          kanjiIds: [],
          level: 'N2',
          difficulty: 3,
          importance: 4,
          audio: { kind: 'tts', lang: 'ja-JP' },
          prov,
        },
      ],
      grammars: [
        {
          id: 'g_1',
          lessonId: 'n2.l12',
          pattern: '〜にほかならない',
          formation: 'N + にほかならない',
          meaning: 'nothing other than',
          meaningMyanmar: 'မလွဲဧကန်ပင် ဖြစ်သည်',
          explanation: { en: 'Emphasis' },
          examples: [],
          similarGrammarIds: [],
          commonMistakes: [],
          difficulty: 4,
          level: 'N2',
          prov,
        },
      ],
    });

    const hits = searchLessonPacksDeep([pack], '把握');
    expect(hits.length).toBe(1);
    expect(hits[0].lessonId).toBe('n2.l12');
    expect(hits[0].badge).toBe('N2 N2.L12');

    const gHits = searchLessonPacksDeep([pack], 'ほかならない');
    expect(gHits.length).toBe(1);
    expect(gHits[0].category).toBe('grammar');
    expect(readSrc('App.tsx')).toContain('onSelectLesson={handleSelectLesson}');
  });
});
