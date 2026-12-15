import 'fake-indexeddb/auto';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { db, DEFAULT_USER_PROFILE } from '../src/data/db/dexie-db';
import { MarkdownMessage } from '../src/presentation/components/MarkdownMessage';
import { NotesHubModal } from '../src/presentation/components/NotesHubModal';
import { CommandPaletteModal } from '../src/presentation/components/CommandPaletteModal';
import { AITutorScreen } from '../src/presentation/screens/AITutorScreen';
import { Navigation } from '../src/presentation/components/Navigation';

const ROOT = resolve(process.cwd());

describe('Phase 3 AI & Productivity: Reply TTS, Kanji Tap, Edit/Regenerate, Notes Hub & Ctrl+K Actions', () => {
  const originalLocalStorage = globalThis.localStorage;

  beforeEach(async () => {
    vi.restoreAllMocks();
    const store: Record<string, string> = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v;
      },
      removeItem: (k: string) => {
        delete store[k];
      },
      clear: () => {
        for (const key of Object.keys(store)) delete store[key];
      },
    };
    await db.ai_notes.clear();
  });

  afterEach(() => {
    (globalThis as any).localStorage = originalLocalStorage;
  });

  describe('1. MarkdownMessage inline Kanji tap inspection', () => {
    it('leaves output untouched without buttons when onKanjiClick is omitted', () => {
      const html = renderToString(
        React.createElement(MarkdownMessage, {
          content: '### **日本語** と **漢字** (`語彙`)',
        })
      );
      expect(html).not.toContain('data-testid="aitutor-kanji-tap"');
      expect(html).toContain('>日本語</strong>');
    });

    it('renders clickable data-kanji buttons for CJK characters outside inline code when onKanjiClick is passed', () => {
      const html = renderToString(
        React.createElement(MarkdownMessage, {
          content: '例文: **準備** の漢字と `語彙` を確認',
          onKanjiClick: vi.fn(),
        })
      );

      expect(html).toContain('data-testid="aitutor-kanji-tap"');
      expect(html).toContain('data-kanji="準"');
      expect(html).toContain('data-kanji="備"');
      expect(html).toContain('data-kanji="漢"');
      expect(html).toContain('data-kanji="字"');
      // Inline code remains plain code text
      expect(html).toContain('<code');
      expect(html).toContain('>語彙</code>');
    });
  });

  describe('2. AITutorScreen reply TTS, edit user message, regenerate & Notes button', () => {
    it('integrates Speak TTS, Regenerate, Edit prompt, and lazy KanjiDrawer', () => {
      const tutorSrc = readFileSync(
        resolve(ROOT, 'src/presentation/screens/AITutorScreen.tsx'),
        'utf8'
      );

      expect(tutorSrc).toContain('data-testid="aitutor-speak-btn"');
      expect(tutorSrc).toContain('data-testid="aitutor-regenerate-btn"');
      expect(tutorSrc).toContain('data-testid="aitutor-edit-msg-btn"');
      expect(tutorSrc).toContain('data-testid="aitutor-edit-textarea"');
      expect(tutorSrc).toContain('handleSaveEditedMessage');
      expect(tutorSrc).toContain('handleRegenerateMessage');
      expect(tutorSrc).toContain('handleInspectKanjiFromReply');
      expect(tutorSrc).toContain('window.speechSynthesis.cancel()');

      const html = renderToString(
        React.createElement(AITutorScreen, {
          profile: DEFAULT_USER_PROFILE,
          onOpenNotesHub: vi.fn(),
        })
      );
      expect(html).toContain('data-testid="aitutor-notes-hub-btn"');
    });
  });

  describe('3. Unified Notes & Bookmarks Hub Modal', () => {
    it('renders NotesHubModal cleanly with All / AI Notes / Lessons tabs and search bar', () => {
      const html = renderToString(
        React.createElement(NotesHubModal, {
          isOpen: true,
          onClose: vi.fn(),
          onOpenLesson: vi.fn(),
        })
      );

      expect(html).toContain('Notes &amp; Bookmarks Hub');
      expect(html).toContain('data-testid="notes-hub-tabs"');
      expect(html).toContain('data-testid="notes-hub-search"');
      expect(html).toContain('All (0)');
      expect(html).toContain('AI Notes (0)');
      expect(html).toContain('Lessons (0)');
    });
  });

  describe('4. Ctrl+K CommandPaletteModal Quick Actions & Navigation wiring', () => {
    it('renders Quick Actions inside CommandPaletteModal when handlers are provided', () => {
      const html = renderToString(
        React.createElement(CommandPaletteModal, {
          isOpen: true,
          onClose: vi.fn(),
          onNavigate: vi.fn(),
          onOpenNotesHub: vi.fn(),
          onOpenDiagnostics: vi.fn(),
          onToggleTheme: vi.fn(),
        })
      );

      expect(html).toContain('data-testid="cmd-palette-actions"');
      expect(html).toContain('data-testid="action-continue-study"');
      expect(html).toContain('data-testid="action-srs-review"');
      expect(html).toContain('data-testid="action-ai-tutor"');
      expect(html).toContain('data-testid="action-notes-hub"');
      expect(html).toContain('data-testid="action-settings"');
      expect(html).toContain('data-testid="action-toggle-theme"');
    });

    it('renders Notes & Bookmarks shortcut button in Navigation sidebar and wires NotesHubModal in App.tsx', () => {
      const navHtml = renderToString(
        React.createElement(Navigation, {
          currentView: 'home',
          onNavigate: vi.fn(),
          dueSrsCount: 2,
          onOpenNotesHub: vi.fn(),
        })
      );
      expect(navHtml).toContain('data-testid="nav-notes-hub-btn"');
      expect(navHtml).toContain('Notes &amp; Bookmarks');

      const appSrc = readFileSync(resolve(ROOT, 'src/App.tsx'), 'utf8');
      expect(appSrc).toContain('const NotesHubModal = lazy(');
      expect(appSrc).toContain('onOpenNotesHub={() => setIsNotesHubOpen(true)}');
      expect(appSrc).toContain('onToggleTheme={() => {');
    });
  });
});
