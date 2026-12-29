import { describe, it, expect, vi } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleDriveService } from '../src/integrations/drive/google-drive-service';
import {
  DEFAULT_NOTEBOOKLM_URL,
  MAX_ROLLING_HISTORY,
  NOTEBOOKLM_MODES,
  NotebookLmAudioMode,
  NotebookLmRollingEntry,
  addNotebookLmSlot,
  buildAutoFocusNote,
  buildExamMistakesMarkdown,
  buildGhostClinicMarkdown,
  buildNotebookLmAudioPrompt,
  buildNotebookLmSourceMarkdown,
  buildNotesHubSourceMarkdown,
  formatRollingHubMarkdown,
  getNotebookLmDisplayLabel,
  getNotebookLmFilename,
  isValidNotebookLmUrl,
  isValidWebhookUrl,
  loadNotebookLmSlots,
  loadNotebookLmSyncConfig,
  removeNotebookLmSlot,
  saveNotebookLmSyncConfig,
  sanitizeNotebookLmUrl,
  sanitizeWebhookUrl,
  upsertRollingHistory,
} from '../src/services/notebooklm-bridge';
import { LessonPack } from '../src/domain/models/types';

const n3l41 = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'content/packs/n3/n3.l41.json'), 'utf8')
) as LessonPack;
const n3l08 = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'content/packs/n3/n3.l08.json'), 'utf8')
) as LessonPack;

describe('NotebookLM One-Click Bridge Service', () => {
  it('sanitizeNotebookLmUrl accepts valid NotebookLM / Gemini notebook URLs and blocks unsafe inputs', () => {
    expect(isValidNotebookLmUrl(DEFAULT_NOTEBOOKLM_URL)).toBe(true);
    expect(sanitizeNotebookLmUrl(DEFAULT_NOTEBOOKLM_URL)).toBe(DEFAULT_NOTEBOOKLM_URL);

    const geminiUrl = 'https://gemini.google.com/notebook/abc-123';
    expect(isValidNotebookLmUrl(geminiUrl)).toBe(true);
    expect(sanitizeNotebookLmUrl(geminiUrl)).toBe(geminiUrl);

    const customNotebook = 'https://notebooklm.google.com/notebook/custom-id-42';
    expect(sanitizeNotebookLmUrl(customNotebook)).toBe(customNotebook);
    expect(getNotebookLmDisplayLabel(DEFAULT_NOTEBOOKLM_URL)).toBe('TAK book Only');
    expect(getNotebookLmDisplayLabel(customNotebook)).toBe('Custom (notebooklm.google.com)');

    // Reject javascript:, http:, unknown origins, deceptive subdomains, malformed/empty
    expect(sanitizeNotebookLmUrl('javascript:alert(1)')).toBe(DEFAULT_NOTEBOOKLM_URL);
    expect(sanitizeNotebookLmUrl('http://notebooklm.google.com/notebook/123')).toBe(
      DEFAULT_NOTEBOOKLM_URL
    );
    expect(sanitizeNotebookLmUrl('https://evil.example.com/notebook/123')).toBe(
      DEFAULT_NOTEBOOKLM_URL
    );
    expect(sanitizeNotebookLmUrl('https://notebooklm.google.com.evil.com/abc')).toBe(
      DEFAULT_NOTEBOOKLM_URL
    );
    expect(sanitizeNotebookLmUrl('https://gemini.google.com/app')).toBe(DEFAULT_NOTEBOOKLM_URL);
    expect(sanitizeNotebookLmUrl('https://user:pass@notebooklm.google.com/notebook/1')).toBe(
      DEFAULT_NOTEBOOKLM_URL
    );
    expect(sanitizeNotebookLmUrl('   ')).toBe(DEFAULT_NOTEBOOKLM_URL);
    expect(sanitizeNotebookLmUrl('not a url')).toBe(DEFAULT_NOTEBOOKLM_URL);
  });

  it('buildNotebookLmSourceMarkdown deduplicates entries, preserves JP/kana/EN/Burmese, includes textbook reminder, and omits raw JSON/IDs', () => {
    const dupPack: LessonPack = {
      ...n3l41,
      vocabularies: [n3l41.vocabularies[0], { ...n3l41.vocabularies[0], id: 'dup_vocab_id' }],
      kanjis: [n3l41.kanjis[0], { ...n3l41.kanjis[0], id: 'dup_kanji_id' }],
      grammars: [n3l41.grammars[0], { ...n3l41.grammars[0], id: 'dup_grammar_id' }],
      sentences: [n3l41.sentences[0], { ...n3l41.sentences[0], id: 'dup_sent_id' }],
    };

    const md = buildNotebookLmSourceMarkdown(dupPack, [
      {
        prompt: '会話で「10分くらい歩くのは健康に良い」と述べた理由は？',
        promptMy: 'စကားဝိုင်းတွင် ပြောဆိုခဲ့သည့် အကြောင်းရင်းမှာ အဘယ်နည်း။',
        answer: '家賃が安くて広い部屋を選ぶ妥協案として前向きに捉えたから',
      },
      {
        prompt: '会話で「10分くらい歩くのは健康に良い」と述べた理由は？',
        answer: '家賃が安くて広い部屋を選ぶ妥協案として前向きに捉えたから',
      },
    ]);

    // Physical textbook / TAK PDF OCR reminder in Burmese
    expect(md).toContain('TAK PDF OCR');
    expect(md).toContain('JLPT N3');
    expect(md).toContain('Kanji');

    // Separate JP / Reading / English / Burmese fields
    expect(md).toContain('**Japanese:**');
    expect(md).toContain('**Reading:**');
    expect(md).toContain('**English:**');
    expect(md).toContain('**Burmese:**');

    // Deduplicated counts (each duplicated item appears only once)
    const vocabOccurrences = md.split(`**Japanese:** ${n3l41.vocabularies[0].ja}`).length - 1;
    expect(vocabOccurrences).toBe(1);
    const grammarOccurrences = md.split(`### ${n3l41.grammars[0].pattern}`).length - 1;
    expect(grammarOccurrences).toBe(1);
    const missedOccurrences =
      md.split('会話で「10分くらい歩くのは健康に良い」と述べた理由は？').length - 1;
    expect(missedOccurrences).toBe(1);

    // Never include raw JSON dumps, internal database IDs, or provenance/tokens
    expect(md).not.toContain('"lessonId"');
    expect(md).not.toContain('"prov"');
    expect(md).not.toContain('dup_vocab_id');
    expect(md).not.toContain('dup_kanji_id');
    expect(md).not.toContain('n3.l41.v001');
    expect(md).not.toContain('n3.l41.q028');
    expect(md).not.toMatch(/^\s*\{/m);

    // Filename slug
    expect(getNotebookLmFilename(n3l41)).toBe('n3-l41-notebooklm.md');
  });

  it('buildNotebookLmAudioPrompt includes all 6 mandatory English Audio Controls across all 6 modes', () => {
    const requiredControls = ['Music:', 'Speed:', 'Voice:', 'Format:', 'Hosts:', 'Tone:'];
    expect(NOTEBOOKLM_MODES.map((m) => m.id)).toEqual([
      'deep',
      'shadow',
      'exam',
      'walk',
      'vocab',
      'kanji',
    ]);

    for (const meta of NOTEBOOKLM_MODES) {
      const prompt = buildNotebookLmAudioPrompt(
        n3l41.title,
        n3l41.level,
        meta.id as NotebookLmAudioMode,
        '〜ほど vs 〜くらい'
      );
      for (const control of requiredControls) {
        expect(prompt, `mode=${meta.id} missing ${control}`).toContain(control);
      }
      // Natural Burmese + focus note included
      expect(/[\u1000-\u104F]/.test(prompt)).toBe(true);
      expect(prompt).toContain('〜ほど vs 〜くらい');
    }

    // Mode-specific calibration assertions
    expect(buildNotebookLmAudioPrompt(n3l41.title, 'N3', 'deep')).toContain('0.85x JP / 1.0x MM');
    expect(buildNotebookLmAudioPrompt(n3l41.title, 'N3', 'deep')).toContain('15-20 min');
    expect(buildNotebookLmAudioPrompt(n3l41.title, 'N3', 'shadow')).toContain('Strictly None');
    expect(buildNotebookLmAudioPrompt(n3l41.title, 'N3', 'shadow')).toContain('1 Solo Clear Coach');
    expect(buildNotebookLmAudioPrompt(n3l41.title, 'N3', 'exam')).toContain('0.95x JP / 1.0x MM');
    expect(buildNotebookLmAudioPrompt(n3l41.title, 'N3', 'walk')).toContain('30-40 min');
  });

  it('fixes n3.l08 live markdown formatter bugs (no repeated prefix, no placeholder suffix, no duplicate Burmese/EN)', () => {
    const md = buildNotebookLmSourceMarkdown(n3l08);
    expect(md).toContain('# N3 Lesson 8: Simultaneity & Time Flow');
    expect(md).not.toContain('# N3 Lesson 8: N3 Lesson 8:');
    expect(md).not.toContain('(မြန်မာဘာသာပြန်)');
    // Grammar g[0] has identical meaningMy and explanationMy — only print Burmese once
    const g0Section = md.split('### 〜つつ / 〜つつも')[1]?.split('\n### ')[0] || '';
    expect(g0Section).toContain('**Burmese:**');
    expect(g0Section).not.toContain('**Explanation (MY):**');
    // Kanji example 進歩 has English duplicate in meaningMyanmar and real Burmese in meaningMy
    expect(md).toContain('進歩 (しんぽ) — EN: progress; development | MY: တိုးတက်မှု');
    expect(md).not.toContain('| MY: progress; development');
  });

  it('sanitizeWebhookUrl allows HTTPS script.google.com and *.n8n.cloud only', () => {
    const appsScriptUrl = 'https://script.google.com/macros/s/abc123/exec';
    const n8nUrl = 'https://my-workspace.n8n.cloud/webhook/notebooklm-sync';
    expect(isValidWebhookUrl(appsScriptUrl)).toBe(true);
    expect(sanitizeWebhookUrl(appsScriptUrl)).toBe(appsScriptUrl);
    expect(isValidWebhookUrl(n8nUrl)).toBe(true);
    expect(sanitizeWebhookUrl(n8nUrl)).toBe(n8nUrl);

    expect(sanitizeWebhookUrl('http://script.google.com/macros/s/abc/exec')).toBe('');
    expect(sanitizeWebhookUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeWebhookUrl('https://evil.example.com/webhook')).toBe('');
    expect(sanitizeWebhookUrl('https://n8n.cloud/webhook')).toBe('');
    expect(sanitizeWebhookUrl('https://eviln8n.cloud/webhook')).toBe('');
    expect(sanitizeWebhookUrl('https://user:pass@script.google.com/macros/s/abc/exec')).toBe('');
    expect(sanitizeWebhookUrl('')).toBe('');
  });

  it('caps rolling history to 5 deduplicated lessons and formats combined hub markdown', () => {
    let history: NotebookLmRollingEntry[] = [];
    for (let i = 1; i <= 7; i++) {
      history = upsertRollingHistory(history, {
        lessonKey: `N3-L${i}`,
        level: 'N3',
        number: i,
        title: `N3 Lesson ${i}`,
        markdown: `# N3 Lesson ${i}\nContent ${i}`,
        updatedAt: `2026-12-24T0${i}:00:00.000Z`,
      });
    }
    expect(history).toHaveLength(MAX_ROLLING_HISTORY);
    expect(history.map((e) => e.lessonKey)).toEqual(['N3-L7', 'N3-L6', 'N3-L5', 'N3-L4', 'N3-L3']);

    // Re-inserting N3-L4 deduplicates and moves it to front
    history = upsertRollingHistory(history, {
      lessonKey: 'N3-L4',
      level: 'N3',
      number: 4,
      title: 'N3 Lesson 4 (Updated)',
      markdown: '# N3 Lesson 4\nUpdated content',
      updatedAt: '2026-12-24T09:00:00.000Z',
    });
    expect(history).toHaveLength(5);
    expect(history[0].lessonKey).toBe('N3-L4');
    expect(history.filter((e) => e.lessonKey === 'N3-L4')).toHaveLength(1);

    const hub = formatRollingHubMarkdown(history);
    expect(hub).toContain('# Nihongo-N2-Master Active Lesson Hub');
    expect(hub).toContain('Rolling Lessons Included:** 5 / 5');
    expect(hub).toContain('TAK PDF OCR');
    expect(hub).toContain('Updated content');
  });

  it('scripts/build-notebooklm-hub.mjs generates non-empty jlpt-n3-master-lessons.md without raw JSON dumps', () => {
    execFileSync(process.execPath, ['scripts/build-notebooklm-hub.mjs'], {
      cwd: process.cwd(),
      stdio: 'pipe',
    });
    const n3Path = path.resolve(process.cwd(), 'dist-notebooklm', 'jlpt-n3-master-lessons.md');
    expect(fs.existsSync(n3Path)).toBe(true);
    const n3Text = fs.readFileSync(n3Path, 'utf8');
    expect(n3Text.length).toBeGreaterThan(50000);
    expect(n3Text).toContain('# JLPT N3 Master Lessons');
    expect(n3Text).toContain('TAK PDF OCR');
    expect(n3Text).toContain('#### Listening Questions');
    expect(n3Text).not.toContain('(မြန်မာဘာသာပြန်)');
    expect(n3Text).not.toContain('"lessonId"');
    expect(n3Text).not.toContain('"prov"');
    expect(n3Text).not.toMatch(/^\s*\{/m);
  });

  it('vercel.json CSP connect-src allows Apps Script, its 302 redirect host, and *.n8n.cloud', () => {
    const vercelConfig = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf8')
    ) as { headers?: Array<{ headers?: Array<{ key: string; value: string }> }> };
    const cspHeader = (vercelConfig.headers || [])
      .flatMap((block) => block.headers || [])
      .find((h) => h.key.toLowerCase() === 'content-security-policy');
    expect(cspHeader).toBeDefined();
    const connectSrcMatch = (cspHeader?.value || '').match(/connect-src\s+([^;]+)/i);
    expect(connectSrcMatch).not.toBeNull();
    const connectSrc = connectSrcMatch?.[1] || '';
    expect(connectSrc).toContain('https://script.google.com');
    expect(connectSrc).toContain('https://script.googleusercontent.com');
    expect(connectSrc).toContain('https://*.n8n.cloud');
    expect(connectSrc).toContain('http://127.0.0.1:8765');
    expect(connectSrc).toContain('http://localhost:8765');
    expect(cspHeader?.value || '').not.toContain('https://fonts.googleapis.com');
    expect(cspHeader?.value || '').not.toContain('https://fonts.gstatic.com');
  });

  it('supports multi-notebook URL slots (preserving default TAK book Only and rejecting unsafe URLs)', () => {
    const store = new Map<string, string>();
    const origWindow = (globalThis as any).window;
    const origLocalStorage = (globalThis as any).localStorage;
    (globalThis as any).window = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
    };
    try {
      expect(loadNotebookLmSlots()).toHaveLength(1);
      expect(loadNotebookLmSlots()[0].label).toBe('TAK book Only');

      // Unsafe slot rejected
      expect(addNotebookLmSlot('Bad', 'javascript:alert(1)')).toBeNull();
      // Valid custom slot added
      const added = addNotebookLmSlot('JLPT N2 Master', 'https://notebooklm.google.com/notebook/n2-demo');
      expect(added).toHaveLength(2);
      const customSlot = added?.[1];
      expect(customSlot?.label).toBe('JLPT N2 Master');
      expect(getNotebookLmDisplayLabel(customSlot!.url)).toBe('JLPT N2 Master');

      // Default slot cannot be removed; custom slot can
      expect(removeNotebookLmSlot('tak-book')).toHaveLength(2);
      expect(removeNotebookLmSlot(customSlot!.id)).toHaveLength(1);
    } finally {
      (globalThis as any).window = origWindow;
      (globalThis as any).localStorage = origLocalStorage;
    }
  });

  it('builds auto focus note and clinic markdown exports cleanly without duplicates', () => {
    const note = buildAutoFocusNote([
      { label: '〜ほど', wrongCount: 3 },
      { label: '〜くらい', wrongCount: 2 },
    ]);
    expect(note).toContain('〜ほど (3x)');
    expect(note).toContain('〜くらい (2x)');

    const examMd = buildExamMistakesMarkdown('N2', [
      { sectionTitleJa: '文法', prompt: 'テスト文', correctAnswer: 'A', explanation: 'Because A' },
      { sectionTitleJa: '文法', prompt: 'テスト文', correctAnswer: 'A', explanation: 'Duplicate' },
    ]);
    expect(examMd).toContain('TAK PDF OCR');
    expect(examMd.split('テスト文').length - 1).toBe(1);

    const ghostMd = buildGhostClinicMarkdown([
      { clozeSentence: '今日は雨（　）行く。', clozeTarget: 'なのに', nuanceExplanationEn: 'despite', nuanceExplanationMy: 'သော်လည်း', stage: 2 },
    ]);
    expect(ghostMd).toContain('Ghost Quarantine');
    expect(ghostMd).toContain('なのに');
    expect(ghostMd).toContain('သော်လည်း');

    const notesMd = buildNotesHubSourceMarkdown('# My Note\nHello');
    expect(notesMd).toContain('TAK PDF OCR');
    expect(notesMd).toContain('# My Note');
  });

  it('GoogleDriveService.upsertNotebookLmHubDoc creates via multipart POST, updates via PATCH, and recreates on 404', async () => {
    const store = new Map<string, string>();
    const origLocalStorage = (globalThis as any).localStorage;
    const origFetch = globalThis.fetch;
    (globalThis as any).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
    };

    const calls: Array<{ url: string; method: string; body?: string; contentType?: string }> = [];
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method || 'GET').toUpperCase();
      const headers = (init?.headers || {}) as Record<string, string>;
      calls.push({
        url,
        method,
        body: typeof init?.body === 'string' ? init.body : undefined,
        contentType: headers['Content-Type'],
      });

      if (url.includes('/drive/v3/files/folder-1?fields=id,name,trashed')) {
        return new Response(JSON.stringify({ id: 'folder-1', name: 'Japanese-N2-Master', trashed: false }), { status: 200 });
      }
      if (url.includes('uploadType=multipart') && method === 'POST') {
        const id = calls.filter((c) => c.method === 'POST').length === 1 ? 'doc-1' : 'doc-2';
        return new Response(
          JSON.stringify({
            id,
            name: GoogleDriveService.NOTEBOOKLM_HUB_DOC_NAME,
            webViewLink: `https://docs.google.com/document/d/${id}/edit`,
          }),
          { status: 200 }
        );
      }
      if (url.includes('/upload/drive/v3/files/doc-1?uploadType=media') && method === 'PATCH') {
        if (store.get('__simulate_404__') === 'true') {
          return new Response(JSON.stringify({ error: { message: 'File not found' } }), { status: 404 });
        }
        return new Response(
          JSON.stringify({
            id: 'doc-1',
            name: GoogleDriveService.NOTEBOOKLM_HUB_DOC_NAME,
            webViewLink: 'https://docs.google.com/document/d/doc-1/edit',
          }),
          { status: 200 }
        );
      }
      return new Response(JSON.stringify({ files: [{ id: 'folder-1', name: 'Japanese-N2-Master' }] }), { status: 200 });
    });
    globalThis.fetch = fetchMock as typeof fetch;

    try {
      // Missing token throws clearly
      await expect(GoogleDriveService.upsertNotebookLmHubDoc('# Test')).rejects.toThrow(/Not authenticated/i);

      // 1. First save creates a native Google Doc via multipart POST
      store.set('google_drive_app_folder_id', 'folder-1');
      const created = await GoogleDriveService.upsertNotebookLmHubDoc('# Lesson 1', 'tok-123');
      expect(created.id).toBe('doc-1');
      expect(created.webViewLink).toBe('https://docs.google.com/document/d/doc-1/edit');
      expect(store.get(GoogleDriveService.NOTEBOOKLM_HUB_DOC_ID_KEY)).toBe('doc-1');
      const postCall = calls.find((c) => c.method === 'POST');
      expect(postCall?.body).toContain('application/vnd.google-apps.document');
      expect(postCall?.body).toContain('text/plain;charset=utf-8');
      expect(postCall?.body).toContain('# Lesson 1');

      // 2. Second save updates existing doc in-place via PATCH (no second POST)
      const updated = await GoogleDriveService.upsertNotebookLmHubDoc('# Lesson 2', 'tok-123');
      expect(updated.id).toBe('doc-1');
      expect(calls.filter((c) => c.method === 'PATCH')).toHaveLength(1);
      expect(calls.filter((c) => c.method === 'POST')).toHaveLength(1);

      // 3. If cached doc was deleted remotely (404), recreate cleanly
      store.set('__simulate_404__', 'true');
      const recreated = await GoogleDriveService.upsertNotebookLmHubDoc('# Lesson 3', 'tok-123');
      expect(recreated.id).toBe('doc-2');
      expect(store.get(GoogleDriveService.NOTEBOOKLM_HUB_DOC_ID_KEY)).toBe('doc-2');
    } finally {
      globalThis.fetch = origFetch;
      (globalThis as any).localStorage = origLocalStorage;
    }
  });

  it('autoDriveSyncOnComplete defaults to false and persists cleanly', () => {
    const store = new Map<string, string>();
    const origWindow = (globalThis as any).window;
    const origLocalStorage = (globalThis as any).localStorage;
    (globalThis as any).window = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
    };
    try {
      expect(loadNotebookLmSyncConfig().autoDriveSyncOnComplete).toBe(false);
      saveNotebookLmSyncConfig({ autoDriveSyncOnComplete: true });
      expect(loadNotebookLmSyncConfig().autoDriveSyncOnComplete).toBe(true);
      saveNotebookLmSyncConfig({ autoDriveSyncOnComplete: false });
      expect(loadNotebookLmSyncConfig().autoDriveSyncOnComplete).toBe(false);
    } finally {
      (globalThis as any).window = origWindow;
      (globalThis as any).localStorage = origLocalStorage;
    }
  });
});
