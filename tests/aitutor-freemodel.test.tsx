import 'fake-indexeddb/auto';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FREEMODEL_ENDPOINT,
  handleAITutorRequest,
  normalizeFreeModelEndpoint,
} from '../server/gemini-tutor-service';
import { fetchFreeModelModels } from '../src/services/ai-tutor-client';
import {
  AI_TUTOR_FREEMODEL_STORAGE_KEY,
  AITutorScreen,
} from '../src/presentation/screens/AITutorScreen';
import { UserProfile } from '../src/domain/models/types';

function createMockRes() {
  const chunks: string[] = [];
  const res: any = {
    statusCode: 200,
    headers: {} as Record<string, string>,
    body: undefined as any,
    status(code: number) {
      res.statusCode = code;
      return res;
    },
    json(data: any) {
      res.body = data;
    },
    setHeader(k: string, v: string) {
      res.headers[k] = v;
    },
    write(chunk: string) {
      chunks.push(chunk);
      return true;
    },
    end() {
      res.finished = true;
    },
    flushHeaders() {},
    flush() {},
    chunks,
  };
  return res;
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

describe('AI Tutor FreeModel (https://freemodel.in/v1) Option', () => {
  const originalFetch = globalThis.fetch;
  const originalGeminiKey = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    delete process.env.GEMINI_API_KEY;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    if (originalGeminiKey !== undefined) {
      process.env.GEMINI_API_KEY = originalGeminiKey;
    } else {
      delete process.env.GEMINI_API_KEY;
    }
    vi.restoreAllMocks();
  });

  it('allows only https://freemodel.in/v1 endpoint and rejects untrusted/SSRF URLs', () => {
    expect(FREEMODEL_ENDPOINT).toBe('https://freemodel.in/v1');
    expect(normalizeFreeModelEndpoint()).toBe('https://freemodel.in/v1');
    expect(normalizeFreeModelEndpoint('https://freemodel.in/v1/')).toBe('https://freemodel.in/v1');
    expect(normalizeFreeModelEndpoint('http://127.0.0.1:8080/v1')).toBeNull();
    expect(normalizeFreeModelEndpoint('https://untrusted.example/v1')).toBeNull();
  });

  it('rejects FreeModel requests cleanly when user API key or model ID is missing', async () => {
    const missingKeyRes = createMockRes();
    await handleAITutorRequest(
      {
        method: 'POST',
        ip: '10.0.0.101',
        body: {
          mode: 'ask',
          level: 'N3',
          userMessage: 'Explain 〜わけにはいかない',
          provider: 'freemodel',
          customEndpoint: FREEMODEL_ENDPOINT,
          customModel: 'demo-model',
        },
      },
      missingKeyRes
    );
    expect(missingKeyRes.statusCode).toBe(400);
    expect(missingKeyRes.body?.error).toContain('API key is required');

    const missingModelRes = createMockRes();
    await handleAITutorRequest(
      {
        method: 'POST',
        ip: '10.0.0.102',
        headers: { 'x-freemodel-api-key': 'user-supplied-token-123' },
        body: {
          mode: 'ask',
          level: 'N3',
          userMessage: 'Explain 〜わけにはいかない',
          provider: 'freemodel',
          customEndpoint: FREEMODEL_ENDPOINT,
        },
      },
      missingModelRes
    );
    expect(missingModelRes.statusCode).toBe(400);
    expect(missingModelRes.body?.error).toContain('model ID is required');
  });

  it('forwards buffered chat, SSE streaming, and list_models to https://freemodel.in/v1 using user key', async () => {
    const fetchMock = vi.fn().mockImplementation(async (url: string, init: any) => {
      if (url === 'https://freemodel.in/v1/models') {
        expect(init.headers.Authorization).toBe('Bearer user-supplied-token-456');
        return new Response(
          JSON.stringify({ data: [{ id: 'model-alpha' }, { id: 'model-beta' }] }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }

      expect(url).toBe('https://freemodel.in/v1/chat/completions');
      expect(init.headers.Authorization).toBe('Bearer user-supplied-token-456');
      const reqJson = JSON.parse(init.body);
      expect(reqJson.model).toBe('model-alpha');
      expect(reqJson.messages[0].role).toBe('system');

      if (reqJson.stream) {
        const encoder = new TextEncoder();
        const stream = new ReadableStream({
          start(controller) {
            controller.enqueue(
              encoder.encode('data: {"choices":[{"delta":{"content":"「〜わけにはいかない」"}}]}\n\n')
            );
            controller.enqueue(
              encoder.encode('data: {"choices":[{"delta":{"content":" ဆိုသည်မှာ..."}}]}\n\n')
            );
            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
          },
        });
        return new Response(stream, {
          status: 200,
          headers: { 'Content-Type': 'text/event-stream' },
        });
      }

      return new Response(
        JSON.stringify({
          model: 'model-alpha',
          choices: [{ message: { content: 'Buffered FreeModel Answer' } }],
          usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });
    globalThis.fetch = fetchMock as any;

    // 1. List models via server handler
    const listRes = createMockRes();
    await handleAITutorRequest(
      {
        method: 'POST',
        ip: '10.0.0.103',
        headers: { 'x-freemodel-api-key': 'user-supplied-token-456' },
        body: {
          action: 'list_models',
          provider: 'freemodel',
          customEndpoint: FREEMODEL_ENDPOINT,
        },
      },
      listRes
    );
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body?.models).toEqual(['model-alpha', 'model-beta']);

    // 2. Buffered JSON completion
    const chatRes = createMockRes();
    await handleAITutorRequest(
      {
        method: 'POST',
        ip: '10.0.0.104',
        headers: { 'x-freemodel-api-key': 'user-supplied-token-456' },
        body: {
          mode: 'grammar',
          level: 'N3',
          userMessage: 'Explain 〜わけにはいかない',
          provider: 'freemodel',
          customEndpoint: FREEMODEL_ENDPOINT,
          customModel: 'model-alpha',
        },
      },
      chatRes
    );
    expect(chatRes.statusCode).toBe(200);
    expect(chatRes.body?.success).toBe(true);
    expect(chatRes.body?.message).toBe('Buffered FreeModel Answer');

    // 3. SSE streaming completion
    const streamRes = createMockRes();
    await handleAITutorRequest(
      {
        method: 'POST',
        url: '/api/ai-tutor?stream=true',
        ip: '10.0.0.105',
        headers: {
          accept: 'text/event-stream',
          'x-freemodel-api-key': 'user-supplied-token-456',
        },
        body: {
          mode: 'grammar',
          level: 'N3',
          userMessage: 'Explain 〜わけにはいかない',
          provider: 'freemodel',
          customEndpoint: FREEMODEL_ENDPOINT,
          customModel: 'model-alpha',
        },
      },
      streamRes
    );
    const joined = streamRes.chunks.join('');
    expect(joined).toContain('event: start');
    expect(joined).toContain('"provider":"freemodel"');
    expect(joined).toContain('event: chunk');
    expect(joined).toContain('「〜わけにはいかない」');
    expect(joined).toContain('event: done');
  });

  it('client fetchFreeModelModels requires non-empty user API key', async () => {
    await expect(fetchFreeModelModels('   ')).rejects.toThrow(
      /Please enter your FreeModel API key first/i
    );
  });

  it('renders provider selector and FreeModel user-key panel in AITutorScreen without any hardcoded key', () => {
    // Default render shows provider switcher and preserves existing Gemini label
    const defaultHtml = renderToString(
      React.createElement(AITutorScreen, { profile: mockProfile })
    );
    expect(defaultHtml).toContain('data-testid="aitutor-provider-selector"');
    expect(defaultHtml).toContain('Gemini');
    expect(defaultHtml).toContain('FreeModel');
    expect(defaultHtml).not.toContain('data-testid="aitutor-freemodel-panel"');

    // Simulate user selecting FreeModel in localStorage (with empty apiKey)
    const origWindow = globalThis.window;
    (globalThis as any).window = {
      localStorage: {
        getItem: (key: string) =>
          key === AI_TUTOR_FREEMODEL_STORAGE_KEY
            ? JSON.stringify({ provider: 'freemodel', apiKey: '', modelId: '' })
            : null,
        setItem: () => {},
      },
    };
    try {
      const fmHtml = renderToString(
        React.createElement(AITutorScreen, { profile: mockProfile })
      );
      expect(fmHtml).toContain('data-testid="aitutor-freemodel-panel"');
      expect(fmHtml).toContain('data-testid="freemodel-endpoint-input"');
      expect(fmHtml).toContain('data-testid="freemodel-apikey-input"');
      expect(fmHtml).toContain('data-testid="freemodel-model-input"');
      expect(fmHtml).toContain('data-testid="freemodel-load-models-btn"');
      expect(fmHtml).toContain('value=""');
    } finally {
      (globalThis as any).window = origWindow;
    }
  });
});
