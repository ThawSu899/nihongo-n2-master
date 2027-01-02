import 'fake-indexeddb/auto';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildKanjiStrokeStudioUrl,
  KANJI_STROKE_STUDIO_BASE_URL,
  parseCurriculumDeepLinkFromHash,
  persistActiveViewLocation,
} from '../src/presentation/utils/app-routing';
import { CurriculumScreen } from '../src/presentation/screens/CurriculumScreen';
import { KanjiDetailModal } from '../src/presentation/components/KanjiDetailModal';
import { KanjiDrawer } from '../src/presentation/components/KanjiDrawer';
import { getOrDecomposeKanji } from '../src/domain/dictionary/kanji-catalog';

describe('Two-way Kanji Stroke Studio deep-link integration', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;

  beforeEach(() => {
    const store: Record<string, string> = {};
    (globalThis as { window?: unknown }).window = {
      location: { hash: '#/curriculum?lesson=n3.l01&kanji=%E9%96%A2' },
      sessionStorage: {
        getItem: (k: string) => store[k] ?? null,
        setItem: (k: string, v: string) => {
          store[k] = String(v);
        },
        removeItem: (k: string) => {
          delete store[k];
        },
      },
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
  });

  afterEach(() => {
    (globalThis as { window?: unknown }).window = originalWindow;
  });

  it('parses ?lesson and ?kanji from #/curriculum hash and preserves query params on refresh', () => {
    const parsed = parseCurriculumDeepLinkFromHash('#/curriculum?lesson=N3.L01&kanji=%E9%96%A2');
    expect(parsed).toEqual({
      lessonId: 'n3.l01',
      kanji: '関',
    });

    const fallback = parseCurriculumDeepLinkFromHash('#/curriculum?kanji=%E5%87%AA');
    expect(fallback).toEqual({
      lessonId: null,
      kanji: '凪',
    });

    // persistActiveViewLocation keeps the curriculum query intact while on curriculum
    persistActiveViewLocation('curriculum');
    expect((globalThis as { window: { location: { hash: string } } }).window.location.hash).toBe(
      '#/curriculum?lesson=n3.l01&kanji=%E9%96%A2',
    );
  });

  it('builds outgoing Kanji Stroke Studio deep-link URLs with kanji, lesson, quiz mode, and my lang', () => {
    const mappedUrl = buildKanjiStrokeStudioUrl({
      kanji: '関',
      lessonId: 'n3.l01',
      mode: 'quiz',
      lang: 'my',
    });
    expect(mappedUrl).toBe(
      `${KANJI_STROKE_STUDIO_BASE_URL}/?kanji=%E9%96%A2&lesson=n3.l01&mode=quiz&lang=my`,
    );

    const kanjiOnly = buildKanjiStrokeStudioUrl({ kanji: '海' });
    expect(kanjiOnly).toBe(`${KANJI_STROKE_STUDIO_BASE_URL}/?kanji=%E6%B5%B7&mode=quiz&lang=my`);
  });

  it('renders deep-link banner in CurriculumScreen and external practice links in KanjiDrawer & KanjiDetailModal', () => {
    const curriculumHtml = renderToString(
      React.createElement(CurriculumScreen, {
        onSelectLesson: vi.fn(),
        masteryRecords: {},
        deepLinkLessonId: 'n3.l01',
        deepLinkKanji: '関',
        onInspectKanji: vi.fn(),
        onClearDeepLink: vi.fn(),
      }),
    );
    expect(curriculumHtml).toContain('data-testid="curriculum-deeplink-banner"');
    expect(curriculumHtml).toContain('N3.L01');
    expect(curriculumHtml).toContain('関');
    expect(curriculumHtml).toContain('data-testid="deeplink-open-lesson-btn"');

    const drawerHtml = renderToString(
      React.createElement(KanjiDrawer, {
        kanji: getOrDecomposeKanji('関'),
        isOpen: true,
        onClose: vi.fn(),
        lessonId: 'n3.l01',
      }),
    );
    expect(drawerHtml).toContain('data-testid="kanji-drawer-stroke-studio-link"');
    expect(drawerHtml).toContain(
      'https://kanji-stroke-studio.vercel.app/?kanji=%E9%96%A2&amp;lesson=n3.l01&amp;mode=quiz&amp;lang=my',
    );

    const modalHtml = renderToString(
      React.createElement(KanjiDetailModal, {
        kanji: {
          id: 'kanji_拒',
          literal: '拒',
          jlptLevel: 'N2',
          lessonId: 'n2.l14',
          onyomi: ['キョ'],
          kunyomi: ['こば.む'],
          meaningBurmese: 'ငြင်းပယ်သည်',
          meaningEn: 'repel, refuse',
          strokeCount: 8,
        },
        isOpen: true,
        onClose: vi.fn(),
      }),
    );
    expect(modalHtml).toContain('data-testid="kanji-detail-stroke-studio-link"');
    expect(modalHtml).toContain(
      'https://kanji-stroke-studio.vercel.app/?kanji=%E6%8B%92&amp;lesson=n2.l14&amp;mode=quiz&amp;lang=my',
    );
  });
});
