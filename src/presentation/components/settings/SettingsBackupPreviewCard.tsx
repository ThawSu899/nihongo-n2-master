import React from 'react';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';
import { BackupRestorePreview } from '../../../services/backup-preview';
import { Button } from '../ui/Button';
import { PaperCard } from '../ui/PaperCard';
import { StatusBadge } from '../ui/StatusBadge';

interface SettingsBackupPreviewCardProps {
  preview: BackupRestorePreview;
  isRestoring: boolean;
  onConfirmRestore: () => void;
  onCancel: () => void;
}

export const SettingsBackupPreviewCard: React.FC<SettingsBackupPreviewCardProps> = React.memo(
  ({ preview, isRestoring, onConfirmRestore, onCancel }) => {
    return (
      <PaperCard
        data-testid="backup-dryrun-preview"
        variant="subtle"
        padding="md"
        radius="2xl"
        accent={preview.valid ? 'amber' : 'rose'}
        className="space-y-3 mt-2 border"
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            {preview.valid ? (
              <ShieldAlert className="w-4 h-4 text-[var(--tone-amber-fg)] shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[var(--tone-rose-fg)] shrink-0" />
            )}
            <span className="text-xs font-bold text-foreground">
              Dry-Run Backup Restore Preview (Pre-Import Verification)
            </span>
          </div>
          {preview.exportedAt && (
            <StatusBadge tone="neutral" size="xs" className="font-mono">
              Exported: {new Date(preview.exportedAt).toLocaleString()}
            </StatusBadge>
          )}
        </div>

        {!preview.valid ? (
          <p className="text-xs text-[var(--tone-rose-fg)] font-mono">
            {preview.error || 'Backup validation failed.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
            <div className="p-2.5 rounded-xl bg-card border border-border">
              <span className="text-[10px] text-muted-foreground block">SRS Cards</span>
              <span className="font-bold text-foreground">
                {preview.currentCounts.srsCards} → {preview.incomingCounts.srsCards}
              </span>
              <span className="text-[10px] text-muted-foreground ml-1">
                ({preview.diffs.srsCardsDelta >= 0 ? '+' : ''}
                {preview.diffs.srsCardsDelta})
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-card border border-border">
              <span className="text-[10px] text-muted-foreground block">Mastery Records</span>
              <span className="font-bold text-foreground">
                {preview.currentCounts.masteryRecords} → {preview.incomingCounts.masteryRecords}
              </span>
              <span className="text-[10px] text-muted-foreground ml-1">
                ({preview.diffs.masteryRecordsDelta >= 0 ? '+' : ''}
                {preview.diffs.masteryRecordsDelta})
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-card border border-border">
              <span className="text-[10px] text-muted-foreground block">Completed Lessons</span>
              <span className="font-bold text-foreground">
                {preview.currentCounts.lessonsCompleted} → {preview.incomingCounts.lessonsCompleted}
              </span>
              <span className="text-[10px] text-muted-foreground ml-1">
                ({preview.diffs.lessonsCompletedDelta >= 0 ? '+' : ''}
                {preview.diffs.lessonsCompletedDelta})
              </span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
          <span className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5">
            Restore မလုပ်မီ လက်ရှိဒေတာကို auto-rollback snapshot အဖြစ် သိမ်းဆည်းပေးပါမည်။
          </span>
          <div className="flex items-center gap-2">
            <Button type="button" variant="secondary" size="xs" onClick={onCancel} disabled={isRestoring}>
              Cancel
            </Button>
            {preview.valid && (
              <Button
                data-testid="backup-confirm-restore-btn"
                type="button"
                variant="primary"
                size="xs"
                onClick={onConfirmRestore}
                disabled={isRestoring}
              >
                {isRestoring ? 'Restoring...' : 'Confirm & Restore'}
              </Button>
            )}
          </div>
        </div>
      </PaperCard>
    );
  }
);
