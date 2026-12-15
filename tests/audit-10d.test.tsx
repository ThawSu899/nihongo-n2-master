import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { Header } from '../src/presentation/components/Header';
import { ErrorBoundary } from '../src/presentation/components/ErrorBoundary';
import { StudyActivityHeatmap } from '../src/presentation/components/StudyActivityHeatmap';
import { ChoukaiWorkbench } from '../src/presentation/components/ChoukaiWorkbench';
import { LevelBulkKanjiSection } from '../src/presentation/components/LevelBulkKanjiSection';
import { LessonNotesDrawer } from '../src/presentation/components/LessonNotesDrawer';
import { NotesHubModal } from '../src/presentation/components/NotesHubModal';
import {
  loadDrillStats,
  recordDrillAttempt,
} from '../src/services/drill-stats';
import { addDrillItemToSrs } from '../src/services/drill-srs-miner';
import { db } from '../src/data/db/dexie-db';
import { selectUnmasteredSprintItems } from '../src/services/bulk-sprint';
import {
  NOTE_QUICK_TAGS,
  extractNoteTags,
  appendNoteTag,
} from '../src/services/note-tags';
import {
  APP_STORAGE_KEYS,
  getDefaultShowFurigana,
  setDefaultShowFurigana,
  exportUiPreferencesJson,
  importUiPreferencesJson,
} from '../src/services/storage';
import { GlobalShortcutProvider } from '../src/presentation/context/GlobalShortcutContext';
import { KanjiCardItem } from '../src/domain/curriculum/kanji-extractor';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe('Audit-10D Suite (Network Pill, ErrorBoundary Copy, Drill Stats, SRS Mine, Heatmap Detail, Choukai Replay, Bulk Sprint, Furigana Pref, Note Tags, Prefs Export/Import)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    const mem = createMemoryStorage();
    vi.stubGlobal('localStorage', mem);
    vi.stubGlobal('document', {
      documentElement: { classList: { contains: () => false } },
    });
    vi.stubGlobal('window', {
      localStorage: mem,
      location: { href: 'http://localhost/', hash: '#/home', reload: vi.fn() },
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const baseProfile = {
    name: 'Tester',
    level: 'N4' as const,
    currentLessonId: 'n4.01',
    dailyTargetMinutes: 90,
    dayRolloverHour: 4,
    showRomaji: false,
    furiganaMode: 'always' as const,
    explanationLang: 'my' as const,
    targetRetention: 0.9,
    dailyNewCap: 30,
    dailyReviewCap: 200,
    notificationSettings: {
      inApp: true,
      browser: false,
      calendarPopup: false,
      quietHoursStart: '22:00',
      quietHoursEnd: '07:00',
    },
  };

  it('Item 1: Header renders live Online/Offline network status badge', () => {
    vi.stubGlobal('navigator', { onLine: true });
    const onlineHtml = renderToString(
      <GlobalShortcutProvider>
        <Header
          profile={baseProfile}
          todayMinutes={20}
          onNavigate={vi.fn()}
        />
      </GlobalShortcutProvider>
    );
    expect(onlineHtml).toContain('header-network-status');
    expect(onlineHtml).toContain('Online');

    vi.stubGlobal('navigator', { onLine: false });
    const offlineHtml = renderToString(
      <GlobalShortcutProvider>
        <Header
          profile={baseProfile}
          todayMinutes={0}
          onNavigate={vi.fn()}
        />
      </GlobalShortcutProvider>
    );
    expect(offlineHtml).toContain('Offline Mode');
  });

  it('Item 2: ErrorBoundary fallback renders Copy Debug Info and Safe Home recovery actions', () => {
    const derived = ErrorBoundary.getDerivedStateFromError(new Error('Test crash boundary'));
    expect(derived.hasError).toBe(true);
    expect(derived.error?.message).toContain('Test crash boundary');

    const eb = new ErrorBoundary({ children: null });
    eb.state = {
      hasError: true,
      error: new Error('Test crash boundary'),
      errorInfo: null,
      copiedReport: false,
    };
    const html = renderToString(<>{eb.render()}</>);
    expect(html).toContain('error-boundary-copy-btn');
    expect(html).toContain('Copy Debug Info');
    expect(html).toContain('Safe Home');
  });

  it('Item 3: drill-stats persists lifetime attempts and best streak per drill surface', () => {
    expect(loadDrillStats('conjugation')).toEqual({
      totalAnswered: 0,
      totalCorrect: 0,
      currentStreak: 0,
      bestStreak: 0,
    });

    recordDrillAttempt('conjugation', true);
    recordDrillAttempt('conjugation', true);
    recordDrillAttempt('conjugation', false);
    const after = recordDrillAttempt('conjugation', true);

    expect(after.totalAnswered).toBe(4);
    expect(after.totalCorrect).toBe(3);
    expect(after.currentStreak).toBe(1);
    expect(after.bestStreak).toBe(2);
    expect(loadDrillStats('pitch').totalAnswered).toBe(0);
    expect(loadDrillStats('star_scramble').totalAnswered).toBe(0);
  });

  it('Item 4: addDrillItemToSrs stores a new SRS card in Dexie safely', async () => {
    const putSpy = vi.spyOn(db.srs_cards, 'put').mockResolvedValue('drill_test_x' as any);
    const ok = await addDrillItemToSrs({
      idSuffix: 'cram_test',
      lessonId: 'n3.cram',
      itemType: 'grammar',
      prompt: '〜つつある',
      reading: 'つつある',
      meaning: 'in the process of',
      meaningMyanmar: 'တဖြည်းဖြည်း ဖြစ်ပေါ်နေဆဲ',
      exampleSentence: '経済は回復しつつある。',
    });

    expect(ok).toBe(true);
    expect(putSpy).toHaveBeenCalledTimes(1);
    expect(putSpy.mock.calls[0][0].lessonId).toBe('n3.cram');
    expect(putSpy.mock.calls[0][0].itemType).toBe('grammar');
  });

  it('Item 5: StudyActivityHeatmap renders interactive day cells with testids and titles', () => {
    const fixedNow = new Date('2026-12-15T12:00:00Z');
    const html = renderToString(
      <StudyActivityHeatmap
        weeks={2}
        now={fixedNow}
        sessions={[
          {
            startedAt: '2026-12-15T10:00:00Z',
            durationSeconds: 1500,
          },
        ]}
        reviewLogs={[]}
      />
    );
    expect(html).toContain('data-testid="heatmap-day-cell"');
    expect(html).toContain('2026-12-15: 25m studied');
  });

  it('Item 6: ChoukaiWorkbench renders replay-line and speed controls', () => {
    const html = renderToString(
      <GlobalShortcutProvider>
        <ChoukaiWorkbench />
      </GlobalShortcutProvider>
    );
    expect(html).toContain('choukai-replay-line-btn');
    expect(html).toContain('choukai-speed-controls');
  });

  it('Item 7: selectUnmasteredSprintItems filters unmastered items cleanly and LevelBulkKanjiSection renders Sprint CTA', () => {
    const items = Array.from({ length: 15 }, (_, idx) => ({
      literal: `字${idx}`,
      mastered: idx < 3,
    }));
    const sprint = selectUnmasteredSprintItems(items, (x) => x.mastered, 10);
    expect(sprint).toHaveLength(10);
    expect(sprint.every((x) => !x.mastered)).toBe(true);

    const allMastered = items.slice(0, 4).map((x) => ({ ...x, mastered: true }));
    expect(selectUnmasteredSprintItems(allMastered, (x) => x.mastered, 10)).toHaveLength(4);

    const sampleKanji: KanjiCardItem[] = [
      {
        id: 'k1',
        literal: '学',
        strokeCount: 8,
        onyomi: ['ガク'],
        kunyomi: ['まな.ぶ'],
        meaningEn: 'study',
        meaningBurmese: 'လေ့လာသည်',
        jlptLevel: 'N5',
        examples: [],
      },
    ];
    const html = renderToString(
      <LevelBulkKanjiSection
        selectedLevel="N5"
        kanjiLoading={false}
        kanjiList={sampleKanji}
        filteredKanji={sampleKanji}
        kanjiSearchQuery=""
        kanjiFilter="all"
        selectedLessonFilter="all"
        kanjiViewMode="grid"
        masteredKanji={new Set()}
        kanjiDrillIndex={0}
        isKanjiRevealed={false}
        isKanjiShuffled={false}
        kanjiDrillDeck={sampleKanji}
        currentKanjiDrill={sampleKanji[0]}
        kanjiQuizQuestions={[]}
        kanjiQuizCurrentIndex={0}
        kanjiQuizScore={0}
        kanjiQuizSelectedOption={null}
        isKanjiQuizSubmitted={false}
        isKanjiQuizCompleted={false}
        missedKanjiList={[]}
        currentKanjiQuizQ={undefined}
        formatKanjiReadings={(k) => k.onyomi.join('、')}
        onClearFilters={vi.fn()}
        onSetKanjiViewMode={vi.fn()}
        onToggleKanjiShuffle={vi.fn()}
        onToggleKanjiReveal={vi.fn()}
        onPrevKanjiDrill={vi.fn()}
        onNextKanjiDrill={vi.fn()}
        onToggleMastery={vi.fn()}
        onSelectKanji={vi.fn()}
        onRetryMissedKanji={vi.fn()}
        onStartNewKanjiQuiz={vi.fn()}
        onStartUnmasteredSprint={vi.fn()}
        onSelectKanjiQuizOption={vi.fn()}
        onNextKanjiQuizQuestion={vi.fn()}
        onPlayAudio={vi.fn()}
      />
    );
    expect(html).toContain('bulk-unmastered-sprint-btn');
    expect(html).toContain('Shuffle Unmastered 10');
  });

  it('Item 8 & Item 10: Furigana default preference & JSON preferences export/import roundtrip cleanly', () => {
    expect(getDefaultShowFurigana()).toBe(true);
    setDefaultShowFurigana(false);
    expect(getDefaultShowFurigana()).toBe(false);

    localStorage.setItem(APP_STORAGE_KEYS.THEME, 'dark');
    localStorage.setItem(APP_STORAGE_KEYS.KEYBINDINGS, JSON.stringify({ NEXT_STAGE: ['n'] }));

    const exported = exportUiPreferencesJson();
    localStorage.clear();
    expect(getDefaultShowFurigana()).toBe(true);

    const bad = importUiPreferencesJson('not-json');
    expect(bad.ok).toBe(false);

    const good = importUiPreferencesJson(exported);
    expect(good.ok).toBe(true);
    expect(getDefaultShowFurigana()).toBe(false);
    expect(localStorage.getItem(APP_STORAGE_KEYS.THEME)).toBe('dark');
    expect(JSON.parse(localStorage.getItem(APP_STORAGE_KEYS.KEYBINDINGS) || '{}')).toEqual({
      NEXT_STAGE: ['n'],
    });
  });

  it('Item 9: note-tags helper extracts/appends tags and Notes UI renders quick tag chips', () => {
    expect(NOTE_QUICK_TAGS).toContain('#trap');
    expect(NOTE_QUICK_TAGS).toContain('#keigo');

    const addedOnce = appendNoteTag('Important nuance', '#trap');
    expect(addedOnce).toBe('Important nuance\n#trap');

    const addedTwice = appendNoteTag(addedOnce, '#trap');
    expect(addedTwice).toBe(addedOnce);

    expect(extractNoteTags('Check #Keigo and #trap carefully #keigo')).toEqual(['#keigo', '#trap']);

    const drawerHtml = renderToString(
      <LessonNotesDrawer
        isOpen={true}
        onClose={vi.fn()}
        lessonId="n5.01"
        lessonTitle="Test Lesson"
      />
    );
    expect(drawerHtml).toContain('lesson-notes-quick-tags');

    const hubHtml = renderToString(
      <NotesHubModal
        isOpen={true}
        onClose={vi.fn()}
        onOpenLesson={vi.fn()}
      />
    );
    expect(hubHtml).toContain('notes-hub-tag-filters');
  });
});
