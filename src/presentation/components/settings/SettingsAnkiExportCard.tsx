import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { AnkiExporter, AnkiExportScope } from '../../../data/backup/anki-exporter';
import { PaperCard } from '../ui/PaperCard';
import { StatusBadge } from '../ui/StatusBadge';
import { Button } from '../ui/Button';

export interface SettingsAnkiExportCardProps {
  savedSrsCardCount: number;
  disabled: boolean;
  isExporting: boolean;
  onExportStateChange: (loading: boolean) => void;
  onStatusMessage: (status: { type: 'success' | 'error'; message: string }) => void;
  onExportSuccess?: () => void;
}

export const SettingsAnkiExportCard: React.FC<SettingsAnkiExportCardProps> = ({
  savedSrsCardCount,
  disabled,
  isExporting,
  onExportStateChange,
  onStatusMessage,
  onExportSuccess,
}) => {
  const [ankiScope, setAnkiScope] = useState<AnkiExportScope>('all');

  const handleExportAnki = async () => {
    try {
      onExportStateChange(true);
      const result = await AnkiExporter.downloadStandard5ColTsv({ scope: ankiScope });
      onStatusMessage({
        type: 'success',
        message: `Successfully exported ${result.count} cards to Anki TSV (${result.filename}). Clean UTF-8 TSV ready for import.`,
      });
      onExportSuccess?.();
    } catch (err: any) {
      onStatusMessage({ type: 'error', message: err.message || 'Anki export failed.' });
    } finally {
      onExportStateChange(false);
    }
  };

  return (
    <PaperCard variant="subtle" padding="sm" className="space-y-3 mt-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2 flex-wrap gap-y-1">
            <span className="text-sm font-bold text-foreground font-myanmar leading-relaxed">
              📤 Export to Anki (.tsv) — Weak Items / Level Deck
            </span>
            <StatusBadge tone="indigo" size="xs" className="font-mono font-bold">
              Anki 2.1+ / AnkiDroid
            </StatusBadge>
          </div>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
            Generate clean UTF-8 tab-separated values (<strong>Japanese_Kanji</strong>, <strong>Reading_Furigana</strong>, <strong>Burmese_Meaning</strong>, <strong>Example_Sentence</strong>, <strong>JLPT_Level_Tag</strong>) ready for 1-click import into Anki Desktop or AnkiDroid.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handleExportAnki}
          disabled={disabled}
          leftIcon={<Download className="w-4 h-4" />}
          className="shrink-0"
        >
          {isExporting ? 'Exporting...' : 'Download Anki (.tsv)'}
        </Button>
      </div>

      {/* Scope Selector Filter Pills */}
      <div className="flex items-center gap-1.5 flex-wrap pt-1">
        <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider font-semibold">
          Deck Scope:
        </span>
        {[
          { id: 'weak_items' as const, label: '🔥 Weak Items (အားနည်းချက်များ)', isRose: true },
          { id: 'n2' as const, label: 'N2 Level', isRose: false },
          { id: 'n3' as const, label: 'N3 Level', isRose: false },
          { id: 'n4' as const, label: 'N4 Level', isRose: false },
          { id: 'n5' as const, label: 'N5 Level', isRose: false },
          { id: 'all' as const, label: `All Saved (${savedSrsCardCount})`, isRose: false },
          { id: 'mined' as const, label: 'Mined Only', isRose: false },
        ].map((scopeItem) => {
          const active = ankiScope === scopeItem.id;
          return (
            <Button
              key={scopeItem.id}
              type="button"
              size="xs"
              variant={active ? (scopeItem.isRose ? 'danger' : 'primary') : 'secondary'}
              onClick={() => setAnkiScope(scopeItem.id)}
              className="font-mono"
            >
              {scopeItem.label}
            </Button>
          );
        })}
      </div>
    </PaperCard>
  );
};
