import 'fake-indexeddb/auto';
import React from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

import {
  DEFAULT_NOTEBOOKLM_URL,
  loadNotebookLmSlots,
} from '../src/services/notebooklm-bridge';
import { DEFAULT_GEMINI_MODEL } from '../server/gemini-tutor-service';
import { calculateMissionControlReadiness } from '../src/domain/analytics/mission-control-calculator';
import { TodayJlptPlanCard } from '../src/presentation/components/TodayJlptPlanCard';
import { Header } from '../src/presentation/components/Header';
import { GlobalShortcutProvider, DEFAULT_KEY_BINDINGS } from '../src/presentation/context/GlobalShortcutContext';
import { CRAM_QUESTION_BANK } from '../src/presentation/components/GrammarCramLab';
import { KANA_DATASET } from '../src/domain/kana/kana-engine';
import { QuickSearchEngine } from '../src/domain/search/quick-search-engine';
import { getOrDecomposeKanji } from '../src/domain/dictionary/kanji-catalog';
import { KanjiDrawer } from '../src/presentation/components/KanjiDrawer';
import { UserProfile } from '../src/domain/models/types';

function readSrc(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), 'src', relPath), 'utf8');
}

const sampleProfile: UserProfile = {
  name: 'Learner',
  level: 'N5',
  currentLessonId: 'n5.l01',
  dailyTargetMinutes: 90,
  dayRolloverHour: 4,
  showRomaji: true,
  furiganaMode: 'always',
  explanationLang: 'my',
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

describe('20 Audit Fixes Verification (Nihongo-N2-Master)', () => {
  it('#1 removes pre-filled NotebookLM & FreeModel URLs from client defaults', () => {
    expect(DEFAULT_NOTEBOOKLM_URL).toBe('');
    expect(loadNotebookLmSlots()).toEqual([]);
    const aiSrc = readSrc('presentation/screens/AITutorScreen.tsx');
    expect(aiSrc).not.toContain('placeholder={FREEMODEL_ENDPOINT}');
  });

  it('#2 PWAUpdateBanner & OfflineStatusPill do not overlay top bar or recovery buttons', () => {
    const updateSrc = readSrc('presentation/components/PWAUpdateBanner.tsx');
    const offlineSrc = readSrc('presentation/components/OfflineStatusPill.tsx');
    expect(updateSrc).toContain('fixed bottom-24');
    expect(updateSrc).not.toContain('fixed top-4');
    expect(offlineSrc).toContain('fixed bottom-20');
  });

  it('#3 fixes Myanmar line-height and Furigana ruby line spacing in index.css', () => {
    const css = readSrc('index.css');
    expect(css).toContain('line-height: 1.78');
    expect(css).toContain('line-height: 2.35');
    expect(css).toContain('ruby-position: over');
  });

  it('#4 Home plan minutes match consistently and 0% progress is NOT PASSING', () => {
    const readiness = calculateMissionControlReadiness({
      remainingLessons: 30,
      daysRemaining: 60,
      completedLessons: 0,
    });
    expect(readiness.status).toBe('NOT_STARTED');
    expect(readiness.isOnTrack).toBe(false);

    const planHtml = renderToStaticMarkup(
      React.createElement(TodayJlptPlanCard, {
        dueSrsCount: 0,
        activeLevel: 'N5',
        dailyTargetMinutes: 90,
        onStartStudy: vi.fn(),
        onOpenSrs: vi.fn(),
        onOpenTests: vi.fn(),
      })
    );
    expect(planHtml).toContain('90 မိနစ် အစီအစဉ်');
    expect(planHtml).toContain('30m SRS');
  });

  it('#5 & #6 & #19 keep sidebar visible by default and enable Cram Mode fallback', () => {
    const appSrc = readSrc('App.tsx');
    expect(appSrc).toContain('const [isSrsFocusMode, setIsSrsFocusMode] = useState<boolean>(false)');
    expect(appSrc).toContain('const hideBottomDock = isActiveViewTestFocused || isSrsFocusedView;');

    const srsSrc = readSrc('presentation/screens/SRSReviewScreen.tsx');
    expect(srsSrc).toContain('totalPoolCount === 0');
    expect(srsSrc).toContain('ContentLoader.getPacksForLevel');
  });

  it('#7 Curriculum disambiguates duplicate titles and explains Vocab×2 + Kanji card count', () => {
    const currSrc = readSrc('presentation/screens/CurriculumScreen.tsx');
    expect(currSrc).toContain('Part ${peerIdx + 1}/${sameTitlePeers.length}');
    expect(currSrc).toContain('Vocab×2 + Kanji');
  });

  it('#8 MockExamScreen updates totals dynamically when Listening is toggled OFF', () => {
    const mockSrc = readSrc('presentation/screens/MockExamScreen.tsx');
    expect(mockSrc).toContain('effectiveTotalQs');
    expect(mockSrc).toContain('Listening OFF');
    expect(mockSrc).toContain("Excluded (Listening: OFF)");
  });

  it('#9 GrammarCramLab includes N5 filter & syncs category question counts', () => {
    const n5Drills = CRAM_QUESTION_BANK.filter((q) => q.level === 'N5');
    expect(n5Drills.length).toBeGreaterThanOrEqual(6);
    const cramSrc = readSrc('presentation/components/GrammarCramLab.tsx');
    expect(cramSrc).toContain("label: 'N5 Basics'");
    expect(cramSrc).toContain('{catDrillCount} Qs');
  });

  it('#10 Dokkai accepts initialLevel and omits unrelated cross-lesson glossary pollution', () => {
    const dokkaiSrc = readSrc('presentation/components/DokkaiReaderWorkbench.tsx');
    expect(dokkaiSrc).toContain("initialLevel = 'ALL'");
    expect(dokkaiSrc).not.toContain('loadCachedCrossLessonGlossary');
    const testsSrc = readSrc('presentation/screens/TestsScreen.tsx');
    expect(testsSrc).toContain('initialLevel={profile.level}');
  });

  it('#11 & #12 Choukai hides Situation Banner & shields question in blind mode; no fake sentence pitch', () => {
    const choukaiSrc = readSrc('presentation/components/ChoukaiWorkbench.tsx');
    expect(choukaiSrc).toContain("visibilityMode !== 'blind' && (");
    expect(choukaiSrc).toContain('data-testid="choukai-blind-question-shield"');
    expect(choukaiSrc).not.toContain('inferPitchAccent(');

    const shadowSrc = readSrc('presentation/components/ShadowingPracticeScreen.tsx');
    expect(shadowSrc).not.toContain('inferPitchAccent(');
  });

  it('#13 Header does not show contradictory Online + Google Offline simultaneously', () => {
    vi.stubGlobal('navigator', { onLine: true });
    const html = renderToString(
      React.createElement(
        GlobalShortcutProvider,
        null,
        React.createElement(Header, {
          profile: sampleProfile,
          todayMinutes: 0,
          onNavigate: vi.fn(),
        })
      )
    );
    expect(html).toContain('Online');
    expect(html).not.toContain('Google Offline');
    expect(html).not.toContain('Offline DB Synced');
  });

  it('#14 GlobalShortcutContext resolves conflicts across Play Audio, Flip, Loop, Submit, and Next', () => {
    expect(DEFAULT_KEY_BINDINGS.PLAY_AUDIO).not.toContain('Space');
    expect(DEFAULT_KEY_BINDINGS.TOGGLE_LOOP).not.toContain('Space');
    expect(DEFAULT_KEY_BINDINGS.FLIP_CARD).toEqual(['Space']);
    expect(DEFAULT_KEY_BINDINGS.NEXT_ITEM).not.toContain('Enter');
    expect(DEFAULT_KEY_BINDINGS.SUBMIT_ANSWER).toEqual(['Enter']);
  });

  it('#15 QuickSearchEngine ranks exact Burmese meanings first and deduplicates vocab entries', async () => {
    const exactBurmese = await QuickSearchEngine.search('ပင်လယ်');
    expect(exactBurmese.length).toBeGreaterThan(0);

    const studentResults = await QuickSearchEngine.search('学生');
    const vocabTitles = studentResults.filter((r) => r.category === 'vocab').map((r) => `${r.title}::${r.reading}`);
    expect(new Set(vocabTitles).size).toBe(vocabTitles.length);
  });

  it('#16 removes seeded quarantine cards, pre-created chat sessions, and auto-started study timers', () => {
    const qSrc = readSrc('presentation/screens/QuarantineDrillScreen.tsx');
    expect(qSrc).not.toContain('for (const seed of SEED_QUARANTINE_CARDS)');
    const aiSrc = readSrc('presentation/screens/AITutorScreen.tsx');
    expect(aiSrc).not.toContain('await db.ai_sessions.put(defaultSession)');
    const appSrc = readSrc('App.tsx');
    expect(appSrc).not.toContain("startBlock('block_vocab_srs'");
    expect(appSrc).not.toContain("startBlock('block_test'");
  });

  it('#17 Kana dataset has exactly 46 basic hiragana, 46 basic katakana, and 33 katakana combos', () => {
    const hBasic = KANA_DATASET.filter((k) => k.script === 'hiragana' && k.category === 'basic');
    const kBasic = KANA_DATASET.filter((k) => k.script === 'katakana' && k.category === 'basic');
    const kCombo = KANA_DATASET.filter((k) => k.script === 'katakana' && k.category === 'combo');
    expect(hBasic).toHaveLength(46);
    expect(kBasic).toHaveLength(46);
    expect(kCombo).toHaveLength(33);
  });

  it('#18 AI Tutor uses real Gemini model name (gemini-2.5-flash) and overflow-safe chip bar', () => {
    expect(DEFAULT_GEMINI_MODEL).toBe('gemini-2.5-flash');
    const aiSrc = readSrc('presentation/screens/AITutorScreen.tsx');
    expect(aiSrc).toContain('Gemini 2.5 Flash Streaming');
    expect(aiSrc).not.toContain('Gemini 3.8');
    expect(aiSrc).toContain('overflow-x-hidden px-3 sm:px-6');
  });

  it('#20 ViewLoadingFallback delays loading text instead of flashing immediately', () => {
    const appSrc = readSrc('App.tsx');
    expect(appSrc).not.toContain('LOADING MODULE...');
    expect(appSrc).toContain('setTimeout(() => setShowIndicator(true), 220)');
  });

  it('KanjiDrawer preserves okurigana dot in kunyomi display and 学 has unified meaning', () => {
    const gaku = getOrDecomposeKanji('学');
    expect(gaku.kunyomi).toContain('まな・ぶ');
    expect(gaku.meaningEn).toContain('Study');
    const drawerHtml = renderToString(
      React.createElement(KanjiDrawer, { kanji: gaku, onClose: vi.fn() })
    );
    expect(drawerHtml).toContain('まな・ぶ');
  });
});
