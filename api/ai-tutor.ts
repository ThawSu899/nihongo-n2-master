import { handleAITutorRequest } from '../server/gemini-tutor-service.js';

// Configure execution duration for Vercel Serverless Function (up to 60s for LLM streaming)
export const maxDuration = 60;

export default async function handler(req: any, res: any) {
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

  // Pre-filter conversationHistory to drop empty or whitespace-only messages
  if (req?.body) {
    if (typeof req.body === 'string') {
      try {
        req.body = JSON.parse(req.body);
      } catch {
        return res.status(400).json({
          success: false,
          error: 'Invalid JSON request body.',
        });
      }
    }
    if (Array.isArray(req.body.conversationHistory)) {
      req.body.conversationHistory = req.body.conversationHistory.filter(
        (m: any) => m && typeof m.content === 'string' && m.content.trim().length > 0
      );
    }
  }
  await handleAITutorRequest(req, res);
}
