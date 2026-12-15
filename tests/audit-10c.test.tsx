import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import aiTutorApiHandler from '../api/ai-tutor';
import healthHandler from '../api/health';
import { formatDokkaiDuration } from '../src/presentation/components/DokkaiReaderWorkbench';
import { getLevelOfflineCacheStats } from '../src/services/offline-pack-cache';
import { GrammarContrastModal, GRAMMAR_CONTRAST_PAIRS } from '../src/presentation/components/GrammarContrastModal';
import { formatProgressActivityCsv } from '../src/presentation/screens/ProgressScreen';
import { CurriculumScreen } from '../src/presentation/screens/CurriculumScreen';

function createMockRes() {
  const res: any = {
    statusCode: 200,
    headers: {} as Record<string, string>,
    body: null as any,
    setHeader(k: string, v: string) {
      this.headers[k] = v;
    },
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(data: any) {
      this.body = data;
      return this;
    },
    end() {
      return this;
    },
  };
  return res;
}

describe('Audit-10C Suite (Security Headers, Print CSS, API Guards, Dokkai Pacing, Level Cache, PWA, Filters, Grammar Contrast, Notif, CSV)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('Item 1 & Item 2: vercel.json/server.ts configure security headers and index.css includes @media print', () => {
    const vercel = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf8'));
    const allHeaderKeys = vercel.headers.flatMap((h: any) => h.headers.map((x: any) => x.key));
    expect(allHeaderKeys).toContain('X-Content-Type-Options');
    expect(allHeaderKeys).toContain('Referrer-Policy');
    expect(allHeaderKeys).toContain('Permissions-Policy');

    const serverSrc = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf8');
    expect(serverSrc).toContain('X-Content-Type-Options');
    expect(serverSrc).toContain('no-store');

    const css = fs.readFileSync(path.resolve(process.cwd(), 'src/index.css'), 'utf8');
    expect(css).toContain('@media print');
  });

  it('Item 3: API endpoints serve /api/health and enforce 405/400/health on /api/ai-tutor', async () => {
    const healthRes = createMockRes();
    healthHandler({ method: 'GET' }, healthRes);
    expect(healthRes.statusCode).toBe(200);
    expect(healthRes.body.status).toBe('ok');

    const tutorHealthRes = createMockRes();
    await aiTutorApiHandler({ method: 'GET', query: { health: '1' }, url: '/api/ai-tutor?health=1' }, tutorHealthRes);
    expect(tutorHealthRes.statusCode).toBe(200);
    expect(tutorHealthRes.body.status).toBe('ok');

    const methodErrRes = createMockRes();
    await aiTutorApiHandler({ method: 'DELETE' }, methodErrRes);
    expect(methodErrRes.statusCode).toBe(405);

    const badJsonRes = createMockRes();
    await aiTutorApiHandler({ method: 'POST', body: '{bad-json' }, badJsonRes);
    expect(badJsonRes.statusCode).toBe(400);
  });

  it('Item 4, Item 5 & Item 6: Dokkai stopwatch formatter, per-level cache stats, and manifest shortcuts/PNG icons work', async () => {
    expect(formatDokkaiDuration(125)).toBe('02:05');

    const stats = await getLevelOfflineCacheStats();
    expect(stats.map((s) => s.level)).toEqual(['N5', 'N4', 'N3', 'N2']);
    expect(stats[0].totalPacks).toBe(30);
    expect(stats[3].totalPacks).toBe(60);

    const manifest = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'public/manifest.webmanifest'), 'utf8')
    );
    expect(Array.isArray(manifest.shortcuts)).toBe(true);
    expect(manifest.shortcuts.length).toBeGreaterThanOrEqual(4);
    expect(fs.statSync(path.resolve(process.cwd(), 'public/pwa-512x512.png')).size).toBeGreaterThan(2000);
  });

  it('Item 7, Item 8 & Item 10: Curriculum renders unmastered/weak filters, GrammarContrastModal renders pairs, Progress CSV escapes cleanly', () => {
    const currHtml = renderToString(
      React.createElement(CurriculumScreen, {
        onSelectLesson: () => {},
        masteryRecords: {},
        currentLessonId: 'n5.l01',
      })
    );
    expect(currHtml).toContain('မပြီးသေး');
    expect(currHtml).toContain('အားနည်း &lt;80%');

    const contrastHtml = renderToString(
      React.createElement(GrammarContrastModal, { isOpen: true, onClose: () => {} })
    );
    expect(contrastHtml).toContain('data-testid="grammar-contrast-modal"');
    expect(contrastHtml).toContain(GRAMMAR_CONTRAST_PAIRS[0].leftPattern);

    const csv = formatProgressActivityCsv(
      [{ id: 's1', blockId: 'vocab,drill', startedAt: '2026-12-15T10:00:00Z', durationSeconds: 300 } as any],
      [{ id: 'l1', cardId: 'card_1', reviewedAt: '2026-12-15T10:05:00Z', rating: 'Good' } as any]
    );
    expect(csv).toContain('type,timestamp,label,durationSec,rating');
    expect(csv).toContain('"vocab,drill",300');
    expect(csv).toContain('"card_1",0,"Good"');
  });
});
