import type {
  AITutorRequest,
  AITutorResponse,
  CompactLessonContext,
} from '../../server/gemini-tutor-service';
import {
  FREEMODEL_ENDPOINT,
  assembleSystemInstruction,
} from './ai-tutor-prompt';
import { LessonPack } from '../domain/models/types';

export { FREEMODEL_ENDPOINT };

/**
 * Validates user-supplied browser-direct OpenAI-compatible endpoints (HTTPS or local Ollama/LM Studio)
 * while blocking SSRF/cloud metadata hosts. Server proxy keeps strict FREEMODEL_ENDPOINT allowlist.
 */
export function normalizeUserCustomEndpoint(rawEndpoint?: string): string | null {
  if (!rawEndpoint || !rawEndpoint.trim()) return FREEMODEL_ENDPOINT;
  try {
    const u = new URL(rawEndpoint.trim());
    const host = u.hostname.toLowerCase();
    if (host === '169.254.169.254' || host === 'metadata.google.internal') {
      return null;
    }
    const isLocalHost = host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
    if (u.protocol === 'https:' || (u.protocol === 'http:' && isLocalHost)) {
      return u.toString().replace(/\/+$/, '');
    }
    return null;
  } catch {
    return null;
  }
}

export interface StreamCallbacks {
  onStart?: (info: { model?: string; provider?: string; mode?: string }) => void;
  onChunk: (chunk: string) => void;
  onDone?: (info?: { totalTokens?: number; mode?: string }) => void;
  onError?: (error: Error) => void;
}

/**
 * Pure SSE block parser that extracts event type and data payload.
 * Supports standard SSE format (`event: <type>\ndata: <json>\n\n`).
 */
export function parseSSEBlock(block: string): { event: string; data: string } | null {
  const normalized = block.replace(/\r\n/g, '\n').trim();
  if (!normalized) return null;

  let event = 'message';
  const dataLines: string[] = [];

  const lines = normalized.split('\n');
  for (const line of lines) {
    if (line.startsWith('event:')) {
      event = line.slice(6).trim();
    } else if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trim());
    }
  }

  if (dataLines.length === 0) return null;
  return { event, data: dataLines.join('\n') };
}

/**
 * Streams real-time AI Tutor responses using Server-Sent Events (SSE).
 * Correctly decodes multi-byte UTF-8 streams (Japanese Kanji and Burmese script).
 */
export async function streamAITutor(
  request: AITutorRequest,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('You appear to be offline. An active internet connection is required for AI Tutor.');
  }

  // Pre-filter conversationHistory to drop empty or whitespace-only messages
  let sanitizedRequest = request;
  if (request.conversationHistory && Array.isArray(request.conversationHistory)) {
    sanitizedRequest = {
      ...request,
      conversationHistory: request.conversationHistory.filter(
        (m) => m && typeof m.content === 'string' && m.content.trim().length > 0
      ),
    };
  }

  // Frontend fetch timeout: at least 55 seconds
  const timeoutMs = 55000;
  const internalController = new AbortController();
  let isTimedOut = false;
  const timeoutTimer = setTimeout(() => {
    isTimedOut = true;
    internalController.abort();
  }, timeoutMs);

  const onCallerAbort = () => {
    clearTimeout(timeoutTimer);
    internalController.abort();
  };
  signal?.addEventListener('abort', onCallerAbort, { once: true });

  try {
    const isFreeModel = sanitizedRequest.provider === 'freemodel';
    const rawCustomEndpoint = (sanitizedRequest.customEndpoint?.trim() || '').replace(/\/+$/, '');
    if (isFreeModel && !rawCustomEndpoint) {
      throw new Error('OpenAI-Compatible Endpoint URL ကို ကိုယ်တိုင် ထည့်သွင်းပေးပါ (Endpoint URL is required).');
    }
    if (isFreeModel && rawCustomEndpoint !== FREEMODEL_ENDPOINT) {
      const safeCustom = normalizeUserCustomEndpoint(rawCustomEndpoint);
      if (!safeCustom) {
        throw new Error('Invalid custom endpoint. Use https:// or http://localhost (e.g. Ollama).');
      }
      await streamFreeModelDirectFallback(
        { ...sanitizedRequest, customEndpoint: safeCustom },
        callbacks,
        internalController.signal
      );
      return;
    }
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    };
    const { customApiKey, ...bodyPayload } = sanitizedRequest;
    if (isFreeModel && customApiKey?.trim()) {
      headers['X-FreeModel-Api-Key'] = customApiKey.trim();
    }

    const response = await fetch('/api/ai-tutor?stream=true', {
      method: 'POST',
      headers,
      body: JSON.stringify(bodyPayload),
      signal: internalController.signal,
    });

    // Fallback to direct OpenAI-compatible browser call only for FreeModel when /api/ai-tutor route is absent (static preview)
    if (isFreeModel && (response.status === 404 || response.status === 405)) {
      await streamFreeModelDirectFallback(sanitizedRequest, callbacks, internalController.signal);
      return;
    }

    if (!response.ok) {
      let errorDetail = `Server error (${response.status})`;
      try {
        const errJson = await response.json();
        if (errJson?.error) {
          errorDetail = errJson.error;
        }
      } catch {
        // Non-JSON error body
      }
      const err = new Error(errorDetail);
      callbacks.onError?.(err);
      throw err;
    }

    if (!response.body) {
      const err = new Error('ReadableStream not supported or empty response body received.');
      callbacks.onError?.(err);
      throw err;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    const processBlock = (block: string) => {
      const parsed = parseSSEBlock(block);
      if (!parsed) return;

      try {
        const payload = JSON.parse(parsed.data);
        if (parsed.event === 'start') {
          callbacks.onStart?.(payload);
        } else if (parsed.event === 'chunk') {
          if (payload?.text) {
            callbacks.onChunk(payload.text);
          }
        } else if (parsed.event === 'done') {
          callbacks.onDone?.(payload);
        } else if (parsed.event === 'error') {
          const error = new Error(payload?.error || 'Stream error');
          callbacks.onError?.(error);
        }
      } catch {
        // If data is raw text rather than JSON
        if (parsed.event === 'chunk') {
          callbacks.onChunk(parsed.data);
        }
      }
    };

    while (true) {
      if (signal?.aborted || internalController.signal.aborted) {
        break;
      }
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // Look for event boundaries (\n\n)
      let boundaryIndex: number;
      while ((boundaryIndex = buffer.indexOf('\n\n')) !== -1) {
        const block = buffer.slice(0, boundaryIndex);
        buffer = buffer.slice(boundaryIndex + 2);
        processBlock(block);
      }
    }

    // Flush any remaining characters in the stream decoder
    buffer += decoder.decode();
    if (buffer.trim()) {
      processBlock(buffer);
    }
  } catch (err: any) {
    if (signal?.aborted && !isTimedOut) {
      return;
    }
    const finalErr = isTimedOut
      ? new Error('AI Tutor request timed out after 55 seconds. Please try again.')
      : err instanceof Error
      ? err
      : new Error(String(err));
    callbacks.onError?.(finalErr);
    throw finalErr;
  } finally {
    clearTimeout(timeoutTimer);
    signal?.removeEventListener('abort', onCallerAbort);
  }
}

/**
 * Sends a context-aware request to the server-side Gemini AI Tutor API.
 * Never accesses GEMINI_API_KEY directly from the browser.
 */
export async function askAITutor(
  request: AITutorRequest,
  signal?: AbortSignal
): Promise<AITutorResponse> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('You appear to be offline. An active internet connection is required for AI Tutor.');
  }

  // Pre-filter conversationHistory to drop empty or whitespace-only messages
  let sanitizedRequest = request;
  if (request.conversationHistory && Array.isArray(request.conversationHistory)) {
    sanitizedRequest = {
      ...request,
      conversationHistory: request.conversationHistory.filter(
        (m) => m && typeof m.content === 'string' && m.content.trim().length > 0
      ),
    };
  }

  // Frontend fetch timeout: at least 55 seconds
  const timeoutMs = 55000;
  const internalController = new AbortController();
  let isTimedOut = false;
  const timeoutTimer = setTimeout(() => {
    isTimedOut = true;
    internalController.abort();
  }, timeoutMs);

  const onCallerAbort = () => {
    clearTimeout(timeoutTimer);
    internalController.abort();
  };
  signal?.addEventListener('abort', onCallerAbort, { once: true });

  try {
    const response = await fetch('/api/ai-tutor', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(sanitizedRequest),
      signal: internalController.signal,
    });

    let data: any;
    try {
      data = await response.json();
    } catch {
      throw new Error(`Failed to parse server response (${response.status} ${response.statusText})`);
    }

    if (!response.ok || !data.success) {
      throw new Error(data?.error || `Server error (${response.status})`);
    }

    return data as AITutorResponse;
  } catch (err: any) {
    if (signal?.aborted && !isTimedOut) {
      throw err;
    }
    if (isTimedOut) {
      throw new Error('AI Tutor request timed out after 55 seconds. Please try again.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutTimer);
    signal?.removeEventListener('abort', onCallerAbort);
  }
}

async function streamFreeModelDirectFallback(
  request: AITutorRequest,
  callbacks: StreamCallbacks,
  signal: AbortSignal
): Promise<void> {
  const apiKey = request.customApiKey?.trim() || '';
  const model = request.customModel?.trim();
  const endpoint = (request.customEndpoint?.trim() || '').replace(/\/+$/, '');
  const isLocal = /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?/i.test(endpoint);
  if (!endpoint) {
    throw new Error('OpenAI-Compatible Endpoint URL ကို ကိုယ်တိုင် ထည့်သွင်းပေးပါ (Endpoint URL is required).');
  }
  if (!apiKey && !isLocal) {
    throw new Error('FreeModel API Key ကို ကိုယ်တိုင် ထည့်သွင်းပေးပါ (FreeModel API key is required).');
  }
  if (!model) {
    throw new Error('FreeModel Model ID ကို ရွေးချယ် သို့မဟုတ် ရိုက်ထည့်ပေးပါ (FreeModel model ID is required).');
  }

  const systemInstruction = assembleSystemInstruction(
    request.mode,
    request.level,
    request.language || 'my',
    request.lessonContext,
    request.learnerContext
  );
  const messages = [
    { role: 'system', content: systemInstruction },
    ...(request.conversationHistory || [])
      .filter((m) => m.content?.trim())
      .slice(-10)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.content.trim(),
      })),
    { role: 'user', content: request.userMessage },
  ];

  const resp = await fetch(`${endpoint}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      Accept: 'text/event-stream',
    },
    body: JSON.stringify({
      model,
      messages,
      stream: true,
      temperature: 0.4,
      max_tokens: 1024,
    }),
    signal,
  });

  if (!resp.ok) {
    const errJson = await resp.json().catch(() => ({}));
    throw new Error(errJson?.error?.message || `FreeModel error (${resp.status})`);
  }

  callbacks.onStart?.({ model, provider: 'freemodel', mode: request.mode });

  const contentType = resp.headers.get('content-type') || '';
  if (!resp.body || contentType.includes('application/json')) {
    const data = await resp.json().catch(() => ({}));
    const text = data?.choices?.[0]?.message?.content || '';
    if (text) callbacks.onChunk(text);
    callbacks.onDone?.({ mode: request.mode, totalTokens: data?.usage?.total_tokens });
    return;
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  const processLine = (rawLine: string) => {
    const line = rawLine.trim();
    if (!line.startsWith('data:')) return;
    const payloadStr = line.slice(5).trim();
    if (!payloadStr || payloadStr === '[DONE]') return;
    try {
      const parsed = JSON.parse(payloadStr);
      const deltaText = parsed?.choices?.[0]?.delta?.content;
      if (typeof deltaText === 'string' && deltaText.length > 0) {
        callbacks.onChunk(deltaText);
      }
    } catch {
      // Ignore partial chunk
    }
  };

  while (!signal.aborted) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) processLine(line);
  }
  if (buffer.trim()) processLine(buffer);
  callbacks.onDone?.({ mode: request.mode });
}

/**
 * Fetches available model IDs from the user's FreeModel endpoint using their own API key.
 * Key is transmitted via request header to the proxy (never hardcoded or logged).
 */
export async function fetchFreeModelModels(
  apiKey: string,
  endpoint: string = '',
  signal?: AbortSignal
): Promise<string[]> {
  const trimmedKey = apiKey.trim();
  const cleanEndpoint = endpoint.trim().replace(/\/+$/, '');
  const isLocal = /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?/i.test(cleanEndpoint);
  if (!trimmedKey && !isLocal) {
    throw new Error('FreeModel API Key ကို အရင်ထည့်သွင်းပေးပါ (Please enter your FreeModel API key first).');
  }
  if (!cleanEndpoint) {
    throw new Error('OpenAI-Compatible Endpoint URL ကို အရင်ထည့်သွင်းပေးပါ (Enter endpoint URL first).');
  }

  if (cleanEndpoint !== FREEMODEL_ENDPOINT) {
    const safeCustom = normalizeUserCustomEndpoint(cleanEndpoint);
    if (!safeCustom) {
      throw new Error('Invalid custom endpoint. Use https:// or http://localhost.');
    }
    const direct = await fetch(`${safeCustom}/models`, {
      method: 'GET',
      headers: {
        ...(trimmedKey ? { Authorization: `Bearer ${trimmedKey}` } : {}),
        Accept: 'application/json',
      },
      signal,
    });
    const directData = await direct.json().catch(() => ({}));
    if (!direct.ok) {
      throw new Error(directData?.error?.message || `Failed to load models (${direct.status})`);
    }
    const list = Array.isArray(directData?.data) ? directData.data : Array.isArray(directData?.models) ? directData.models : [];
    return list
      .map((item: any) => (typeof item === 'string' ? item : item?.id || item?.name))
      .filter((id: any): id is string => typeof id === 'string' && id.trim().length > 0);
  }

  const resp = await fetch('/api/ai-tutor', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-FreeModel-Api-Key': trimmedKey,
    },
    body: JSON.stringify({
      action: 'list_models',
      provider: 'freemodel',
      customEndpoint: cleanEndpoint,
    }),
    signal,
  });

  if (resp.status === 404 || resp.status === 405) {
    const direct = await fetch(`${cleanEndpoint}/models`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${trimmedKey}`,
        Accept: 'application/json',
      },
      signal,
    });
    const directData = await direct.json().catch(() => ({}));
    if (!direct.ok) {
      throw new Error(directData?.error?.message || `Failed to load models (${direct.status})`);
    }
    const list = Array.isArray(directData?.data) ? directData.data : [];
    return list
      .map((item: any) => (typeof item === 'string' ? item : item?.id))
      .filter((id: any): id is string => typeof id === 'string' && id.trim().length > 0);
  }

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data?.success) {
    throw new Error(data?.error || `Failed to load FreeModel models (${resp.status})`);
  }
  return Array.isArray(data.models) ? data.models : [];
}

export interface CustomEndpointDiagnostic {
  status: 'ok' | 'missing_key' | 'auth_error' | 'rate_limited' | 'cors_or_network' | 'http_error';
  message: string;
  latencyMs: number;
  modelCount?: number;
}

/**
 * Probes a user-configured OpenAI-compatible AI endpoint and classifies
 * common failures (missing key, HTTP 401/403, 429 rate limit, CORS/network block).
 */
export async function testCustomEndpointConnection(
  apiKey: string,
  endpoint: string = '',
  signal?: AbortSignal
): Promise<CustomEndpointDiagnostic> {
  const startedAt = Date.now();
  const trimmedKey = apiKey.trim();
  const cleanEndpoint = endpoint.trim().replace(/\/+$/, '');
  if (!cleanEndpoint) {
    return {
      status: 'cors_or_network',
      message: 'Endpoint URL မရှိသေးပါ (Enter endpoint URL first).',
      latencyMs: 0,
    };
  }
  const isLocal = /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?/i.test(cleanEndpoint);
  if (!trimmedKey && !isLocal) {
    return {
      status: 'missing_key',
      message: 'API Key မရှိသေးပါ (Enter your API key first).',
      latencyMs: 0,
    };
  }

  try {
    const models = await fetchFreeModelModels(trimmedKey, cleanEndpoint, signal);
    return {
      status: 'ok',
      message: `Connected (${models.length} model${models.length === 1 ? '' : 's'} ready)`,
      latencyMs: Date.now() - startedAt,
      modelCount: models.length,
    };
  } catch (err: unknown) {
    const latencyMs = Date.now() - startedAt;
    const rawMsg = err instanceof Error ? err.message : String(err);
    const lower = rawMsg.toLowerCase();

    if (lower.includes('401') || lower.includes('403') || lower.includes('unauthorized') || lower.includes('invalid api key')) {
      return {
        status: 'auth_error',
        message: 'API Key မမှန်ကန်ပါ (401/403 Authentication failed).',
        latencyMs,
      };
    }
    if (lower.includes('429') || lower.includes('rate limit') || lower.includes('quota')) {
      return {
        status: 'rate_limited',
        message: 'Rate limit ကျော်နေပါသည် (429 Too many requests).',
        latencyMs,
      };
    }
    if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('cors')) {
      return {
        status: 'cors_or_network',
        message: 'Network သို့မဟုတ် CORS ပိတ်ဆို့နေပါသည် (Check endpoint/CORS or use /api/ai-tutor proxy).',
        latencyMs,
      };
    }
    return {
      status: 'http_error',
      message: rawMsg || 'Endpoint connection failed.',
      latencyMs,
    };
  }
}

/**
 * Transforms an in-memory LessonPack into a lightweight, compact context object
 * for the AI Tutor prompt. This extracts key pedagogical points while strictly bounding token usage.
 */
export function buildCompactLessonContext(pack: LessonPack): CompactLessonContext {
  return {
    lessonId: pack.id,
    level: pack.level,
    title: pack.title,
    description: pack.description,
    grammars: (pack.grammars || []).slice(0, 8).map((g) => ({
      title: g.pattern || (g as any).title || 'Grammar Point',
      meaning: g.meaning,
      formation: g.formation,
    })),
    vocabularies: (pack.vocabularies || []).slice(0, 16).map((v) => ({
      ja: v.ja,
      kana: v.kana,
      en: v.en,
      my: v.my || v.meaningMy || v.meaningMyanmar || v.myanmar,
      pos: v.pos,
    })),
    kanjis: (pack.kanjis || []).slice(0, 10).map((k) => ({
      char: k.char,
      meaning: k.meaning,
      onyomi: k.onyomi,
      kunyomi: k.kunyomi,
    })),
    sentences: (pack.sentences || []).slice(0, 5).map((s) => ({
      ja: s.ja,
      en: s.translation?.en || (s as any).en || '',
      my: s.translation?.my || s.translationMy || s.meaningMy || (s as any).my,
    })),
  };
}
