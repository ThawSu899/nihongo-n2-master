import React, { useState, useMemo } from 'react';
import { Plus, Upload } from 'lucide-react';
import { SRSCard } from '../../domain/models/types';
import { db } from '../../data/db/dexie-db';
import { ModalShell } from './ui/ModalShell';
import { Button } from './ui/Button';
import { SegmentedControl } from './ui/SegmentedControl';

export interface CustomCardDraft {
  prompt: string;
  reading: string;
  meaningMy: string;
  exampleSentence?: string;
}

/** Parses tab- or comma-separated lines (`JP | Reading | Burmese | Example?`) into custom card drafts. */
export function parseCustomSrsImportLines(rawText: string): CustomCardDraft[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));

  const results: CustomCardDraft[] = [];
  for (const line of lines) {
    const parts = (line.includes('\t') ? line.split('\t') : line.split(',')).map((p) => p.trim());
    const prompt = parts[0] || '';
    const meaningMy = parts[2] || parts[1] || '';
    if (!prompt || !meaningMy) continue;
    results.push({
      prompt,
      reading: parts.length >= 3 ? parts[1] || '' : '',
      meaningMy,
      exampleSentence: parts[3] || undefined,
    });
  }
  return results;
}

export function buildCustomSrsCard(
  draft: CustomCardDraft,
  level: 'N5' | 'N4' | 'N3' | 'N2',
  idxSuffix: number
): SRSCard {
  const stamp = Date.now();
  const safeId = `custom_${level.toLowerCase()}_${stamp}_${idxSuffix}`;
  return {
    id: `${safeId}:meaning`,
    itemId: safeId,
    lessonId: level.toLowerCase(),
    itemType: 'vocab',
    facet: 'meaning',
    prompt: draft.prompt.trim(),
    reading: draft.reading.trim(),
    meaning: draft.meaningMy.trim(),
    meaningMy: draft.meaningMy.trim(),
    meaningMyanmar: draft.meaningMy.trim(),
    exampleSentence: draft.exampleSentence?.trim() || undefined,
    state: 'new',
    intervalDays: 0,
    repetition: 0,
    stability: 0.4,
    difficulty: 5,
    lapses: 0,
    isLeech: false,
    easeFactor: 2.5,
    due: new Date().toISOString(),
  };
}

interface CustomSrsCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultLevel?: 'N5' | 'N4' | 'N3' | 'N2';
  onSaved: (addedCount: number) => void;
}

export const CustomSrsCardModal: React.FC<CustomSrsCardModalProps> = ({
  isOpen,
  onClose,
  defaultLevel = 'N4',
  onSaved,
}) => {
  const [mode, setMode] = useState<'single' | 'tsv'>('single');
  const [level, setLevel] = useState<'N5' | 'N4' | 'N3' | 'N2'>(defaultLevel);
  const [prompt, setPrompt] = useState('');
  const [reading, setReading] = useState('');
  const [meaningMy, setMeaningMy] = useState('');
  const [exampleSentence, setExampleSentence] = useState('');
  const [tsvText, setTsvText] = useState('');
  const [saving, setSaving] = useState(false);

  const parsedTsv = useMemo(() => parseCustomSrsImportLines(tsvText), [tsvText]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const drafts: CustomCardDraft[] =
        mode === 'single'
          ? prompt.trim() && meaningMy.trim()
            ? [{ prompt, reading, meaningMy, exampleSentence }]
            : []
          : parsedTsv;

      if (drafts.length === 0) return;

      const records = drafts.map((d, idx) => buildCustomSrsCard(d, level, idx));
      await db.srs_cards.bulkPut(records);
      setPrompt('');
      setReading('');
      setMeaningMy('');
      setExampleSentence('');
      setTsvText('');
      onSaved(records.length);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      icon={<Plus className="w-4 h-4 text-primary" />}
      title="ကိုယ်ပိုင် SRS ကတ်အသစ် ထည့်မည် (Add Custom Card)"
      subtitle="Add a custom vocabulary/phrase or paste TSV/CSV rows directly into your FSRS deck."
      bodyClassName="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl<'single' | 'tsv'>
          ariaLabel="Custom card entry mode"
          size="sm"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'single', label: 'Single Card' },
            { value: 'tsv', label: 'Bulk TSV / CSV' },
          ]}
        />
        <select
          aria-label="Target JLPT level"
          value={level}
          onChange={(e) => setLevel(e.target.value as 'N5' | 'N4' | 'N3' | 'N2')}
          className="px-2.5 py-1 rounded-xl text-xs font-mono border border-border bg-card text-foreground"
        >
          <option value="N5">N5</option>
          <option value="N4">N4</option>
          <option value="N3">N3</option>
          <option value="N2">N2</option>
        </select>
      </div>

      {mode === 'single' ? (
        <div className="space-y-3 text-xs">
          <div>
            <label htmlFor="custom-srs-prompt-input" className="block font-medium text-foreground mb-1">Japanese (Word / Kanji) *</label>
            <input
              id="custom-srs-prompt-input"
              data-testid="custom-srs-prompt-input"
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="ဥပမာ: 締め切り"
              className="w-full px-3 py-2 rounded-xl border border-border bg-card text-foreground font-japanese"
            />
          </div>
          <div>
            <label htmlFor="custom-srs-reading-input" className="block font-medium text-foreground mb-1">Reading (Kana)</label>
            <input
              id="custom-srs-reading-input"
              data-testid="custom-srs-reading-input"
              type="text"
              value={reading}
              onChange={(e) => setReading(e.target.value)}
              placeholder="ဥပမာ: しめきり"
              className="w-full px-3 py-2 rounded-xl border border-border bg-card text-foreground font-japanese"
            />
          </div>
          <div>
            <label htmlFor="custom-srs-meaning-input" className="block font-medium text-foreground mb-1 font-myanmar leading-[1.68] py-0.5">
              မြန်မာ / English အဓိပ္ပာယ် *
            </label>
            <input
              id="custom-srs-meaning-input"
              data-testid="custom-srs-meaning-input"
              type="text"
              value={meaningMy}
              onChange={(e) => setMeaningMy(e.target.value)}
              placeholder="ဥပမာ: နောက်ဆုံးသတ်မှတ်ရက် (Deadline)"
              className="w-full px-3 py-2 rounded-xl border border-border bg-card text-foreground font-myanmar"
            />
          </div>
          <div>
            <label htmlFor="custom-srs-example-input" className="block font-medium text-foreground mb-1">Example Sentence (Optional)</label>
            <input
              id="custom-srs-example-input"
              type="text"
              value={exampleSentence}
              onChange={(e) => setExampleSentence(e.target.value)}
              placeholder="レポートの締め切りは明日です。"
              className="w-full px-3 py-2 rounded-xl border border-border bg-card text-foreground font-japanese"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-2 text-xs">
          <p className="text-muted-foreground font-mono">
            Format per line: <code className="text-foreground">Japanese, Reading, Meaning, Example</code> (tab or comma)
          </p>
          <textarea
            data-testid="custom-srs-tsv-input"
            aria-label="Bulk TSV cards input"
            rows={5}
            value={tsvText}
            onChange={(e) => setTsvText(e.target.value)}
            placeholder={'締め切り\tしめきり\tနောက်ဆုံးရက်\n打ち合わせ\tうちあわせ\tအစည်းအဝေး/တိုင်ပင်ဆွေးနွေးမှု'}
            className="w-full px-3 py-2 rounded-xl border border-border bg-card text-foreground font-japanese text-xs"
          />
          <p className="text-[11px] font-mono text-[var(--tone-indigo-fg)]">
            Parsed ready: {parsedTsv.length} card(s)
          </p>
        </div>
      )}

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
        <Button type="button" variant="secondary" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="button"
          data-testid="custom-srs-save-btn"
          variant="primary"
          size="sm"
          disabled={
            saving ||
            (mode === 'single' ? !prompt.trim() || !meaningMy.trim() : parsedTsv.length === 0)
          }
          onClick={handleSave}
          leftIcon={mode === 'tsv' ? <Upload className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
        >
          <span>{saving ? 'Saving...' : mode === 'tsv' ? `Import ${parsedTsv.length} Cards` : 'Add to SRS Deck'}</span>
        </Button>
      </div>
    </ModalShell>
  );
};
