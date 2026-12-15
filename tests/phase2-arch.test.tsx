import 'fake-indexeddb/auto';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DEFAULT_USER_PROFILE } from '../src/data/db/dexie-db';
import { SettingsScreen, SettingsTab } from '../src/presentation/screens/SettingsScreen';

const ROOT = resolve(process.cwd());

describe('Phase 2 Architecture: React.lazy Code Splitting & Tabbed Settings', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('1. App.tsx uses React.lazy + Suspense for secondary screens and heavy modals', () => {
    const appSource = readFileSync(resolve(ROOT, 'src/App.tsx'), 'utf8');

    it('keeps HomeScreen eager while lazy-loading all 13 secondary screens', () => {
      expect(appSource).toContain("import { HomeScreen } from './presentation/screens/HomeScreen'");
      expect(appSource).toContain("import type { KanjiDetail } from './domain/dictionary/kanji-catalog'");

      const lazyScreens = [
        'CurriculumScreen',
        'LessonPlayerScreen',
        'SRSReviewScreen',
        'TestsScreen',
        'ProgressScreen',
        'SettingsScreen',
        'KanaTrainerScreen',
        'ShadowingScreen',
        'QuarantineDrillScreen',
        'LevelBulkStudyScreen',
        'MockExamScreen',
        'AITutorScreen',
        'MyLearningDashboardScreen',
      ];

      for (const screen of lazyScreens) {
        expect(appSource, `${screen} should be loaded via React.lazy`).toMatch(
          new RegExp(`const\\s+${screen}\\s*=\\s*lazy\\(`)
        );
      }
    });

    it('lazy-loads heavy modals on demand and provides Suspense fallback', () => {
      const lazyModals = [
        'StorageDiagnosticsModal',
        'CommandPaletteModal',
        'KanjiDrawer',
        'N5ReferenceWorkbench',
      ];

      for (const modal of lazyModals) {
        expect(appSource, `${modal} should be loaded via React.lazy`).toMatch(
          new RegExp(`const\\s+${modal}\\s*=\\s*lazy\\(`)
        );
      }

      expect(appSource).toContain('<Suspense fallback={<ViewLoadingFallback />}>');
      expect(appSource).toContain('data-testid="lazy-view-fallback"');
    });
  });

  describe('2. SettingsScreen renders structured 4-tab layout with SegmentedControl', () => {
    const tabs: SettingsTab[] = ['general', 'shortcuts', 'sync', 'system'];

    it('renders tablist with all 4 sections and toggles active panel cleanly via initialTab', () => {
      for (const tab of tabs) {
        const html = renderToString(
          React.createElement(SettingsScreen, {
            profile: DEFAULT_USER_PROFILE,
            onUpdateProfile: vi.fn(),
            initialTab: tab,
          })
        );

        expect(html).toContain('data-testid="settings-tabs"');
        expect(html).toContain('Study &amp; Audio');
        expect(html).toContain('Shortcuts');
        expect(html).toContain('Cloud &amp; Sync');
        expect(html).toContain('Install &amp; Reset');

        for (const panel of tabs) {
          const isExpectedActive = panel === tab;
          expect(html).toContain(
            `data-testid="settings-panel-${panel}"`
          );
          expect(html).toContain(
            `data-testid="settings-panel-${panel}"${
              isExpectedActive ? '' : ' hidden=""'
            } aria-hidden="${isExpectedActive ? 'false' : 'true'}"`
          );
        }
      }
    });

    it('defaults to general tab on initial mount while keeping SSR parity across panels', () => {
      const html = renderToString(
        React.createElement(SettingsScreen, {
          profile: DEFAULT_USER_PROFILE,
          onUpdateProfile: vi.fn(),
        })
      );

      expect(html).toContain('data-testid="settings-panel-general" aria-hidden="false"');
      expect(html).toContain('data-testid="settings-panel-shortcuts" hidden="" aria-hidden="true"');
      expect(html).toContain('data-testid="settings-panel-sync" hidden="" aria-hidden="true"');
      expect(html).toContain('data-testid="settings-panel-system" hidden="" aria-hidden="true"');
    });
  });
});
