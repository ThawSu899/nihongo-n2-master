import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  APP_STORAGE_KEYS,
  safeReadStorage,
  safeWriteStorage,
  safeRemoveStorage,
  safeReadJson,
  safeWriteJson,
} from '../src/services/storage';
import {
  clearKanjiStrokeCache,
  loadKanjiStrokes,
  getCachedKanjiStrokes,
  loadKanjiStrokeCatalog,
} from '../src/presentation/utils/kanji-stroke-loader';
import { testCustomEndpointConnection } from '../src/services/ai-tutor-client';
import { checkJapaneseVoiceAvailable } from '../src/presentation/screens/MockExamScreen';
import {
  parseViewFromLocationHash,
  VALID_APP_VIEWS,
} from '../src/presentation/utils/app-routing';
import { ALL_DOKKAI_PASSAGES } from '../src/presentation/components/tests/dokkai-supplements';
import { STAGE_NAMES } from '../src/presentation/components/lesson/lesson-stage-helpers';

describe('Audit-10 Architecture, Storage, Sharding & Resilience Suite', () => {
  beforeEach(() => {
    clearKanjiStrokeCache();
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
      speechSynthesis: {
        getVoices: () => [],
        cancel: () => {},
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('Item 6: unified storage wrapper handles plain strings, JSON payloads, and quota/parse fallbacks safely', () => {
    expect(safeWriteStorage(APP_STORAGE_KEYS.THEME, 'dark')).toBe(true);
    expect(safeReadStorage(APP_STORAGE_KEYS.THEME)).toBe('dark');

    expect(safeWriteJson(APP_STORAGE_KEYS.AI_TUTOR_FREEMODEL, { provider: 'freemodel', modelId: 'qwen' })).toBe(true);
    expect(
      safeReadJson(APP_STORAGE_KEYS.AI_TUTOR_FREEMODEL, { provider: 'gemini', modelId: '' })
    ).toEqual({ provider: 'freemodel', modelId: 'qwen' });

    // Corrupted JSON falls back cleanly
    safeWriteStorage(APP_STORAGE_KEYS.AI_TUTOR_FREEMODEL, '{bad-json');
    expect(safeReadJson(APP_STORAGE_KEYS.AI_TUTOR_FREEMODEL, { provider: 'gemini' })).toEqual({
      provider: 'gemini',
    });

    expect(safeRemoveStorage(APP_STORAGE_KEYS.THEME)).toBe(true);
    expect(safeReadStorage(APP_STORAGE_KEYS.THEME)).toBeNull();
  });

  it('Item 3: KanjiVG stroke loader lazy-loads sharded per-codepoint data cleanly and caches full catalog', async () => {
    const hiStrokes = await loadKanjiStrokes('日');
    expect(Array.isArray(hiStrokes)).toBe(true);
    expect((hiStrokes ?? []).length).toBe(4);
    expect(getCachedKanjiStrokes('日')).toEqual(hiStrokes);

    const catalog = await loadKanjiStrokeCatalog();
    expect(catalog).not.toBeNull();
    expect(Object.keys(catalog ?? {}).length).toBeGreaterThan(1000);
  });

  it('Item 8: testCustomEndpointConnection classifies missing key, ok, 401/403, 429, and CORS/network cleanly', async () => {
    const missing = await testCustomEndpointConnection('   ', 'https://freemodel.in/v1');
    expect(missing.status).toBe('missing_key');

    const okFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true, models: ['model-a', 'model-b'] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );
    vi.stubGlobal('fetch', okFetch);
    const ok = await testCustomEndpointConnection('sk-test-123', 'https://freemodel.in/v1');
    expect(ok.status).toBe('ok');
    expect(ok.modelCount).toBe(2);

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ success: false, error: '401 Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );
    const authErr = await testCustomEndpointConnection('sk-bad', 'https://freemodel.in/v1');
    expect(authErr.status).toBe('auth_error');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ success: false, error: '429 Rate limit exceeded' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );
    const rateErr = await testCustomEndpointConnection('sk-rate', 'https://freemodel.in/v1');
    expect(rateErr.status).toBe('rate_limited');

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const corsErr = await testCustomEndpointConnection('sk-cors', 'https://freemodel.in/v1');
    expect(corsErr.status).toBe('cors_or_network');
  });

  it('Item 7: checkJapaneseVoiceAvailable detects ja-JP voice availability vs non-Japanese voices', () => {
    const originalSpeech = window.speechSynthesis;
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => [{ lang: 'en-US', name: 'English' }],
        cancel: () => {},
      },
    });
    expect(checkJapaneseVoiceAvailable()).toBe(false);

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => [{ lang: 'ja-JP', name: 'Haruka' }],
        cancel: () => {},
      },
    });
    expect(checkJapaneseVoiceAvailable()).toBe(true);

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: originalSpeech,
    });
  });

  it('Item 2: extracted modular helpers keep route parsing, dokkai supplements, and stage names intact', () => {
    expect(VALID_APP_VIEWS.has('mock-exam')).toBe(true);
    expect(parseViewFromLocationHash('#/ai-tutor?mode=grammar')).toBe('ai-tutor');
    expect(ALL_DOKKAI_PASSAGES.length).toBeGreaterThan(5);
    expect(STAGE_NAMES).toHaveLength(15);
  });
});
