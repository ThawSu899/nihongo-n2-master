import { handleAITutorRequest } from '../server/gemini-tutor-service.js';

// Configure execution duration for Vercel Serverless Function (up to 60s for LLM streaming)
export const maxDuration = 60;

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 30;
const MAX_REQUEST_BYTES = 64 * 1024;
const ipHits = new Map<string, number[]>();

interface VercelLikeRequest {
  method?: string;
  url?: string;
  query?: Record<string, string | string[] | undefined>;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
  body?: unknown;
}

interface VercelLikeResponse {
  setHeader?: (name: string, value: string) => void;
  status: (code: number) => VercelLikeResponse;
  json: (payload: unknown) => void;
}

function getClientIp(req: VercelLikeRequest): string {
  const forwarded = req?.headers?.['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (typeof raw === 'string' && raw.trim()) {
    return raw.split(',')[0].trim();
  }
  return req?.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(clientIp: string, nowMs = Date.now()): { allowed: boolean; retryAfterSec: number } {
  const cutoff = nowMs - RATE_LIMIT_WINDOW_MS;
  const recent = (ipHits.get(clientIp) || []).filter((ts) => ts > cutoff);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] ?? nowMs;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - nowMs) / 1000));
    ipHits.set(clientIp, recent);
    return { allowed: false, retryAfterSec };
  }
  recent.push(nowMs);
  ipHits.set(clientIp, recent);

  // Prevent unbounded Map growth in long-lived serverless warm containers
  if (ipHits.size > 500) {
    for (const [ip, hits] of ipHits.entries()) {
      if (hits.every((ts) => ts <= cutoff)) {
        ipHits.delete(ip);
      }
    }
  }
  return { allowed: true, retryAfterSec: 0 };
}

export default async function handler(req: VercelLikeRequest, res: VercelLikeResponse) {
  res.setHeader?.('Cache-Control', 'no-store');

  if (req?.method === 'GET' && (req?.query?.health === '1' || String(req?.url || '').includes('health=1'))) {
    return res.status(200).json({
      status: 'ok',
      endpoint: '/api/ai-tutor',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      timestamp: new Date().toISOString(),
    });
  }

  if (req?.method && req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: `Method ${req.method} not allowed. Use POST.`,
    });
  }

  const clientIp = getClientIp(req);
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    res.setHeader?.('Retry-After', String(rate.retryAfterSec));
    return res.status(429).json({
      success: false,
      error: 'Too many AI Tutor requests from this client. Please wait and retry.',
    });
  }

  if (typeof req?.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_REQUEST_BYTES) {
      return res.status(413).json({
        success: false,
        error: 'Request payload exceeds 64 KB limit.',
      });
    }
    try {
      req.body = JSON.parse(req.body);
    } catch {
      return res.status(400).json({
        success: false,
        error: 'Invalid JSON request body.',
      });
    }
  } else if (req?.body && typeof req.body === 'object') {
    const serialized = JSON.stringify(req.body);
    if (Buffer.byteLength(serialized, 'utf8') > MAX_REQUEST_BYTES) {
      return res.status(413).json({
        success: false,
        error: 'Request payload exceeds 64 KB limit.',
      });
    }
  }

  const bodyObj = req?.body as { conversationHistory?: unknown[] } | undefined;
  if (bodyObj && Array.isArray(bodyObj.conversationHistory)) {
    bodyObj.conversationHistory = bodyObj.conversationHistory.filter(
      (m): m is { content: string } =>
        Boolean(m) &&
        typeof m === 'object' &&
        typeof (m as { content?: unknown }).content === 'string' &&
        (m as { content: string }).content.trim().length > 0
    );
  }

  await handleAITutorRequest(req, res);
}
