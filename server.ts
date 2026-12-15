/**
 * Express Static & Vite Middleware Host Server.
 * Serves the Nihongo N2 Master offline-first Single Page Application.
 * Runs client-side with Dexie/IndexedDB — no server API routes or external AI dependencies.
 */
import express from 'express';
import http from 'http';
import path from 'path';
import dotenv from 'dotenv';
import { handleAITutorRequest } from './server/gemini-tutor-service';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  if (req.path.startsWith('/api/') || req.path === '/sw.js') {
    res.setHeader('Cache-Control', 'no-store');
  }
  next();
});

app.use(express.json({ limit: '1mb' }));

// Gemini AI Japanese Tutor API endpoint (Development and Production Express)
app.post('/api/ai-tutor', async (req, res) => {
  await handleAITutorRequest(req, res);
});

// Mount Vite middleware in development, or serve dist in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const httpServer = http.createServer(app);

  if (!isProd) {
    const { createServer } = await import('vite');
    // Disable HMR WebSocket in Cloud Run iframe/proxy environment to prevent WebSocket closed errors
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: false,
        port: PORT,
        host: '0.0.0.0',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Nihongo N2 Master server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
