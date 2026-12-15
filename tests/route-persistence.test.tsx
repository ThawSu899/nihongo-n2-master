import 'fake-indexeddb/auto';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DEFAULT_USER_PROFILE } from '../src/data/db/dexie-db';
import {
  ACTIVE_VIEW_STORAGE_KEY,
  VALID_APP_VIEWS,
  parseViewFromLocationHash,
  resolveInitialAppView,
} from '../src/App';
import {
  SettingsScreen,
  SETTINGS_ACTIVE_TAB_STORAGE_KEY,
} from '../src/presentation/screens/SettingsScreen';
import { AI_TUTOR_ACTIVE_SESSION_STORAGE_KEY } from '../src/presentation/screens/AITutorScreen';

const ROOT = resolve(process.cwd());

describe('Active View & Sub-State Refresh Persistence', () => {
  const originalWindow = (globalThis as any).window;

  function setupMockWindow(hash = '', initialSession: Record<string, string> = {}) {
    const store = { ...initialSession };
    (globalThis as any).window = {
      location: { hash },
      sessionStorage: {
        getItem: (k: string) => store[k] ?? null,
        setItem: (k: string, v: string) => {
          store[k] = String(v);
        },
        removeItem: (k: string) => {
          delete store[k];
        },
      },
      matchMedia: vi.fn().mockReturnValue({ matches: false }),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
  }

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    (globalThis as any).window = originalWindow;
  });

  it('parses valid view hashes and safely ignores unknown routes', () => {
    expect(parseViewFromLocationHash('#/ai-tutor')).toBe('ai-tutor');
    expect(parseViewFromLocationHash('#/settings?tab=sync')).toBe('settings');
    expect(parseViewFromLocationHash('#mock-exam')).toBe('mock-exam');
    expect(parseViewFromLocationHash('#/player')).toBe('player');
    expect(parseViewFromLocationHash('#/non-existent-view')).toBeNull();
    expect(parseViewFromLocationHash('')).toBeNull();

    for (const view of ['home', 'ai-tutor', 'settings', 'mock-exam', 'curriculum', 'tests', 'srs']) {
      expect(VALID_APP_VIEWS.has(view)).toBe(true);
    }
  });

  it('resolves initial view from location.hash first, then sessionStorage, then home', () => {
    setupMockWindow('#/mock-exam', { [ACTIVE_VIEW_STORAGE_KEY]: 'settings' });
    expect(resolveInitialAppView()).toBe('mock-exam');

    setupMockWindow('', { [ACTIVE_VIEW_STORAGE_KEY]: 'ai-tutor' });
    expect(resolveInitialAppView()).toBe('ai-tutor');

    setupMockWindow('#/invalid', { [ACTIVE_VIEW_STORAGE_KEY]: 'invalid-too' });
    expect(resolveInitialAppView()).toBe('home');
  });

  it('restores last selected SettingsScreen tab from sessionStorage when refreshed', () => {
    setupMockWindow('#/settings', { [SETTINGS_ACTIVE_TAB_STORAGE_KEY]: 'sync' });
    const html = renderToString(
      React.createElement(SettingsScreen, {
        profile: DEFAULT_USER_PROFILE,
        onUpdateProfile: vi.fn(),
      })
    );

    expect(html).toContain('data-testid="settings-panel-sync" aria-hidden="false"');
    expect(html).toContain('data-testid="settings-panel-general" hidden="" aria-hidden="true"');
  });

  it('persists AI Tutor activeSessionId and keeps KanjiDrawer free of unused imports', () => {
    expect(AI_TUTOR_ACTIVE_SESSION_STORAGE_KEY).toBe('nihongo_aitutor_active_session_v1');

    const tutorSrc = readFileSync(
      resolve(ROOT, 'src/presentation/screens/AITutorScreen.tsx'),
      'utf8'
    );
    expect(tutorSrc).toContain('AI_TUTOR_ACTIVE_SESSION_STORAGE_KEY');

    const drawerSrc = readFileSync(
      resolve(ROOT, 'src/presentation/components/KanjiDrawer.tsx'),
      'utf8'
    );
    expect(drawerSrc).not.toContain("from './KanjiStrokePlayer'");
  });
});
