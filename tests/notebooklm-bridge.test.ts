import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_NOTEBOOKLM_URL,
  NOTEBOOKLM_MODES,
  NotebookLmAudioMode,
  buildNotebookLmAudioPrompt,
  buildNotebookLmSourceMarkdown,
  getNotebookLmDisplayLabel,
  getNotebookLmFilename,
  isValidNotebookLmUrl,
  sanitizeNotebookLmUrl,
} from '../src/services/notebooklm-bridge';
import { LessonPack } from '../src/domain/models/types';

const n3l41 = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'content/packs/n3/n3.l41.json'), 'utf8')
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
});
