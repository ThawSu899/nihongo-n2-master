import 'fake-indexeddb/auto';
import fs from 'fs';
import path from 'path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MarkdownMessage } from '../src/presentation/components/MarkdownMessage';
import {
  Navigation,
  AITUTOR_SIDEBAR_COLLAPSED_STORAGE_KEY,
} from '../src/presentation/components/Navigation';
import {
  AITutorScreen,
  AI_TUTOR_CHATLIST_STORAGE_KEY,
  AI_TUTOR_FREEMODEL_STORAGE_KEY,
  AI_TUTOR_KEYPANEL_STORAGE_KEY,
} from '../src/presentation/screens/AITutorScreen';
import { UserProfile } from '../src/domain/models/types';

const SRC_ROOT = path.resolve(process.cwd(), 'src');

function readRel(relPath: string): string {
  return fs.readFileSync(path.join(SRC_ROOT, relPath), 'utf-8');
}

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

const mockProfile: UserProfile = {
  name: 'Learner',
  level: 'N3',
  currentLessonId: 'n3.l01',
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

describe('AI Tutor Focus Mode UX & Markdown Rendering', () => {
  const originalWindow = (globalThis as any).window;

  beforeEach(() => {
    (globalThis as any).window = {
      localStorage: createMemoryStorage(),
      sessionStorage: createMemoryStorage(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      matchMedia: vi.fn().mockReturnValue({ matches: false }),
    };
  });

  afterEach(() => {
    (globalThis as any).window = originalWindow;
    vi.restoreAllMocks();
  });

  it('hides global Header and VOCAB SRS TimerWidget when on AI Tutor tab while restoring on other tabs', () => {
    const appSrc = readRel('App.tsx');
    expect(appSrc).toContain('focusMode={isAITutorView}');
    expect(appSrc).toContain('{!isAITutorView && (');
    expect(appSrc).toMatch(/\{!isAITutorView\s*&&\s*\(\s*<>\s*<Header[\s\S]*?<TimerWidget/);
  });

  it('defaults Navigation sidebar in AI Tutor focusMode to 64px icon-only and persists override', () => {
    const focusDefaultHtml = renderToString(
      React.createElement(Navigation, {
        currentView: 'ai-tutor',
        onNavigate: () => {},
        dueSrsCount: 3,
        focusMode: true,
        profile: mockProfile,
      })
    );
    expect(focusDefaultHtml).toContain('data-collapsed="true"');
    expect(focusDefaultHtml).toContain('w-16 p-2');

    window.localStorage.setItem(AITUTOR_SIDEBAR_COLLAPSED_STORAGE_KEY, 'false');
    const focusExpandedHtml = renderToString(
      React.createElement(Navigation, {
        currentView: 'ai-tutor',
        onNavigate: () => {},
        dueSrsCount: 3,
        focusMode: true,
        profile: mockProfile,
      })
    );
    expect(focusExpandedHtml).toContain('data-collapsed="false"');
    expect(focusExpandedHtml).toContain('w-64 p-4');
  });

  it('defaults chat list closed and key panel closed unless opted in via persisted settings', () => {
    const defaultHtml = renderToString(
      React.createElement(AITutorScreen, { profile: mockProfile })
    );
    expect(defaultHtml).not.toContain('data-testid="aitutor-chatlist-sidebar"');
    expect(defaultHtml).not.toContain('data-testid="aitutor-freemodel-panel"');

    window.localStorage.setItem(AI_TUTOR_CHATLIST_STORAGE_KEY, 'true');
    window.localStorage.setItem(AI_TUTOR_KEYPANEL_STORAGE_KEY, 'false');
    window.localStorage.setItem(
      AI_TUTOR_FREEMODEL_STORAGE_KEY,
      JSON.stringify({ provider: 'freemodel', apiKey: 'user-key', modelId: 'm1' })
    );
    const expandedHtml = renderToString(
      React.createElement(AITutorScreen, { profile: mockProfile })
    );
    expect(expandedHtml).toContain('data-testid="aitutor-chatlist-sidebar"');
    expect(expandedHtml).toContain('data-testid="aitutor-freemodel-panel"');

    // Explicitly saved collapsed='true' keeps key panel closed even with FreeModel active
    window.localStorage.setItem(AI_TUTOR_KEYPANEL_STORAGE_KEY, 'true');
    const collapsedAgainHtml = renderToString(
      React.createElement(AITutorScreen, { profile: mockProfile })
    );
    expect(collapsedAgainHtml).not.toContain('data-testid="aitutor-freemodel-panel"');
  });

  it('renders combined single-row mode tabs + lesson context bar, centered 900px messages (16px/1.7), and scrollable chips above input', () => {
    const html = renderToString(
      React.createElement(AITutorScreen, { profile: mockProfile, initialLessonId: 'n3.l01' })
    );

    expect(html).toContain('data-testid="aitutor-mode-context-bar"');
    expect(html).toContain('data-testid="aitutor-mode-tabs"');
    expect(html).toContain('data-testid="aitutor-lesson-context-strip"');
    expect(html).toContain('w-full px-6');
    expect(html).not.toContain('max-w-[900px]');
    expect(html).toContain('text-[16px] leading-[1.7]');
    expect(html).toContain('data-testid="aitutor-suggested-chips"');

    const chipsIdx = html.indexOf('data-testid="aitutor-suggested-chips"');
    const footerIdx = html.indexOf('data-testid="aitutor-input-footer"');
    expect(chipsIdx).toBeGreaterThan(-1);
    expect(footerIdx).toBeGreaterThan(chipsIdx);
  });

  it('renders Markdown (**bold**, ### heading, bullet and numbered lists, inline code) cleanly without raw asterisks', () => {
    const sample = [
      '### Grammar Point: **〜わけにはいかない**',
      '',
      'This expresses **moral obligation** with `Verb-dict` + **わけにはいかない**.',
      '',
      '- First item with **emphasis**',
      '- Second item with *nuance*',
      '',
      '1. Step **one**',
      '2. Step two',
    ].join('\n');

    const html = renderToString(React.createElement(MarkdownMessage, { content: sample }));
    expect(html).toContain('text-[16px] leading-[1.7]');
    expect(html).toContain('<h3');
    expect(html).toContain('<strong');
    expect(html).toContain('>〜わけにはいかない</strong>');
    expect(html).toContain('>moral obligation</strong>');
    expect(html).toContain('<ul');
    expect(html).toContain('<ol');
    expect(html).toContain('<code');
    expect(html).toContain('<em');
    expect(html).not.toContain('**');
    expect(html).not.toContain('###');
  });
});
