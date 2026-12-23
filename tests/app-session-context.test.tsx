import 'fake-indexeddb/auto';
import fs from 'fs';
import path from 'path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AppSessionProvider,
  useAppSessionOptional,
} from '../src/presentation/context/AppSessionContext';
import {
  AITutorScreen,
  AI_TUTOR_FREEMODEL_STORAGE_KEY,
} from '../src/presentation/screens/AITutorScreen';
import { CurriculumScreen } from '../src/presentation/screens/CurriculumScreen';
import { LevelBulkStudyScreen } from '../src/presentation/screens/LevelBulkStudyScreen';
import { TestsScreen } from '../src/presentation/screens/TestsScreen';
import { PWAInstallBanner } from '../src/presentation/components/PWAInstallBanner';
import {
  Navigation,
  SIDEBAR_COLLAPSED_STORAGE_KEY,
} from '../src/presentation/components/Navigation';
import { UserProfile } from '../src/domain/models/types';

const SRC_ROOT = path.resolve(process.cwd(), 'src');

function readRel(relPath: string): string {
  return fs.readFileSync(path.join(SRC_ROOT, relPath), 'utf-8');
}

const mockProfile: UserProfile = {
  name: 'Learner',
  level: 'N5',
  currentLessonId: 'n5.l01',
  dailyTargetMinutes: 90,
  dayRolloverHour: 4,
  showRomaji: false,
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

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(k: string) {
      return map.has(k) ? map.get(k)! : null;
    },
    key(idx: number) {
      return Array.from(map.keys())[idx] ?? null;
    },
    removeItem(k: string) {
      map.delete(k);
    },
    setItem(k: string, v: string) {
      map.set(k, String(v));
    },
  };
}

describe('Phase 2 AppSessionContext & Full-Screen AI Tutor Panel', () => {
  const originalWindow = (globalThis as any).window;

  beforeEach(() => {
    const localStorage = createMemoryStorage();
    const sessionStorage = createMemoryStorage();
    (globalThis as any).window = {
      localStorage,
      sessionStorage,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      matchMedia: vi.fn().mockReturnValue({ matches: false }),
    };
  });

  afterEach(() => {
    (globalThis as any).window = originalWindow;
    vi.restoreAllMocks();
  });

  it('provides AppSessionContext defaults inside AppSessionProvider and null safely outside', () => {
    let outsideCtx: ReturnType<typeof useAppSessionOptional> = undefined as any;
    let insideCtx: ReturnType<typeof useAppSessionOptional> = undefined as any;

    function Probe({ capture }: { capture: (val: ReturnType<typeof useAppSessionOptional>) => void }) {
      const ctx = useAppSessionOptional();
      capture(ctx);
      return React.createElement('span', null, ctx ? 'inside' : 'outside');
    }

    renderToString(React.createElement(Probe, { capture: (v) => (outsideCtx = v) }));
    renderToString(
      React.createElement(
        AppSessionProvider,
        null,
        React.createElement(Probe, { capture: (v) => (insideCtx = v) })
      )
    );

    expect(outsideCtx).toBeNull();
    expect(insideCtx).not.toBeNull();
    expect(insideCtx?.aiTutor.mode).toBe('ask');
    expect(insideCtx?.aiTutor.isSidebarOpen).toBe(false);
    expect(insideCtx?.aiTutor.isKeyPanelCollapsed).toBe(true);
    expect(typeof insideCtx?.startTutorStream).toBe('function');
    expect(typeof insideCtx?.stopTutorGeneration).toBe('function');
    expect(insideCtx?.curriculumFilter).toEqual({ selectedLevel: 'N5', searchQuery: '' });
    expect(insideCtx?.levelDecksFilter.selectedLevel).toBe('N5');
    expect(insideCtx?.testsFilter).toEqual({ activeTab: 'tests' });
  });

  it('restores persisted Curriculum, Level Decks, and Tests filters from sessionStorage via AppSessionProvider', () => {
    window.sessionStorage.setItem(
      'nihongo_app_session_filters_v1_curriculum',
      JSON.stringify({ selectedLevel: 'N3', searchQuery: 'n3.l02' })
    );
    window.sessionStorage.setItem(
      'nihongo_app_session_filters_v1_level_decks',
      JSON.stringify({
        selectedLevel: 'N4',
        bulkTab: 'kanji',
        kanjiFilter: 'unmastered',
      })
    );
    window.sessionStorage.setItem(
      'nihongo_app_session_filters_v1_tests',
      JSON.stringify({ activeTab: 'analytics' })
    );

    const curriculumHtml = renderToString(
      React.createElement(
        AppSessionProvider,
        null,
        React.createElement(CurriculumScreen, {
          onSelectLesson: () => {},
          masteryRecords: {},
          currentLessonId: 'n5.l01',
        })
      )
    );
    expect(curriculumHtml).toContain('N3');
    expect(curriculumHtml).toContain('value="n3.l02"');

    const bulkHtml = renderToString(
      React.createElement(
        AppSessionProvider,
        null,
        React.createElement(LevelBulkStudyScreen, {
          onBack: () => {},
        })
      )
    );
    expect(bulkHtml).toContain('N4');
    expect(bulkHtml).toContain('Kanji Deck');

    const testsHtml = renderToString(
      React.createElement(
        AppSessionProvider,
        null,
        React.createElement(TestsScreen, {
          profile: mockProfile,
          masteryRecord: undefined,
          onStartLessonTest: async () => {},
        })
      )
    );
    expect(testsHtml).toContain('bg-primary rounded-xl shadow-xs');
    expect(testsHtml).toContain(
      'class="absolute inset-0 bg-primary rounded-xl shadow-xs"></div><span class="relative z-10 flex items-center space-x-1.5 font-myanmar leading-[1.68] py-0.5"><svg'
    );
    expect(testsHtml).toContain('Radar Analytics');
    expect(testsHtml).toContain('tests-tab-fallback');
  });

  it('renders AI Tutor as a full-screen 100vh panel with single-row mode tabs, single-row chips, middle scroll, fixed footer, and collapsible key panel', () => {
    window.localStorage.setItem(
      AI_TUTOR_FREEMODEL_STORAGE_KEY,
      JSON.stringify({
        provider: 'freemodel',
        apiKey: '',
        modelId: 'test-model',
      })
    );

    const standaloneHtml = renderToString(
      React.createElement(AITutorScreen, {
        profile: mockProfile,
        initialLessonId: 'n5.l01',
      })
    );
    expect(standaloneHtml).toContain('data-testid="aitutor-fullscreen-panel"');
    expect(standaloneHtml).toContain('h-[100vh]');
    expect(standaloneHtml).toContain('data-testid="aitutor-chatlist-toggle"');
    expect(standaloneHtml).not.toContain('data-testid="aitutor-chatlist-sidebar"');
    expect(standaloneHtml).toContain('data-testid="aitutor-keypanel-toggle"');
    expect(standaloneHtml).toContain('data-testid="aitutor-keypanel-collapse-inline"');
    expect(standaloneHtml).toContain('data-testid="aitutor-freemodel-panel"');
    expect(standaloneHtml).toContain('data-testid="aitutor-mode-context-bar"');
    expect(standaloneHtml).toContain('data-testid="aitutor-mode-tabs"');
    expect(standaloneHtml).toContain('data-testid="aitutor-lesson-context-strip"');
    expect(standaloneHtml).toContain('flex-nowrap items-center overflow-x-auto no-scrollbar');
    expect(standaloneHtml).toContain('data-testid="aitutor-messages-scroll"');
    expect(standaloneHtml).toContain('data-testid="aitutor-messages-inner"');
    expect(standaloneHtml).toContain('w-full px-6');
    expect(standaloneHtml).not.toContain('max-w-[900px]');
    expect(standaloneHtml).toContain('text-[16px] leading-[1.7]');
    expect(standaloneHtml).toContain('flex-1 min-h-0 overflow-y-auto');
    expect(standaloneHtml).toContain('data-testid="aitutor-suggested-chips"');
    expect(standaloneHtml).toContain('data-testid="aitutor-input-footer"');

    const wrappedHtml = renderToString(
      React.createElement(
        AppSessionProvider,
        null,
        React.createElement(AITutorScreen, {
          profile: mockProfile,
          initialLessonId: 'n5.l01',
        })
      )
    );
    expect(wrappedHtml).toContain('data-testid="aitutor-fullscreen-panel"');
    expect(wrappedHtml).toContain('h-full min-h-0');
  });

  it('supports 64px icon-only mode toggle on left Navigation sidebar without changing Stone & Paper tokens', () => {
    const expandedHtml = renderToString(
      React.createElement(Navigation, {
        currentView: 'ai-tutor',
        onNavigate: () => {},
        dueSrsCount: 4,
        profile: mockProfile,
      })
    );
    expect(expandedHtml).toContain('data-testid="desktop-sidebar"');
    expect(expandedHtml).toContain('data-testid="sidebar-collapse-toggle"');
    expect(expandedHtml).toContain('data-collapsed="false"');
    expect(expandedHtml).toContain('w-64 p-4');

    window.localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, 'true');
    const collapsedHtml = renderToString(
      React.createElement(Navigation, {
        currentView: 'ai-tutor',
        onNavigate: () => {},
        dueSrsCount: 4,
        profile: mockProfile,
      })
    );
    expect(collapsedHtml).toContain('data-collapsed="true"');
    expect(collapsedHtml).toContain('w-16 p-2');
    expect(collapsedHtml).not.toContain('Search curriculum...');
  });

  it('hides PWAInstallBanner when isHidden is true so it never covers AI Tutor input', () => {
    const hiddenHtml = renderToString(React.createElement(PWAInstallBanner, { isHidden: true }));
    expect(hiddenHtml).toBe('');
  });

  it('keeps AI Tutor SSE streaming inside AppSessionContext and aborts only on Stop Generation or provider teardown', () => {
    const contextSrc = readRel('presentation/context/AppSessionContext.tsx');
    expect(contextSrc).toContain('startTutorStream');
    expect(contextSrc).toContain('stopTutorGeneration');
    expect(contextSrc).toContain('activeAbortControllerRef');
    expect(contextSrc).toContain('db.ai_messages.put');

    const tutorSrc = readRel('presentation/screens/AITutorScreen.tsx');
    expect(tutorSrc).toContain('appSession.startTutorStream');
    expect(tutorSrc).toContain('appSession.stopTutorGeneration');
    expect(tutorSrc).not.toMatch(/return\s*\(\)\s*=>\s*\{[^}]*activeAbortControllerRef\.current\.abort/);

    const appSrc = readRel('App.tsx');
    expect(appSrc).toContain('<AppSessionProvider>');
    expect(appSrc).toContain("const isAITutorView = currentView === 'ai-tutor'");
    expect(appSrc).toContain('isHidden={isAITutorView || hideBottomDock}');
    expect(appSrc).toContain("h-[100dvh] md:h-screen overflow-hidden");
  });
});
