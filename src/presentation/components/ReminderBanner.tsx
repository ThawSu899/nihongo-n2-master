import React, { useState } from 'react';
import { Bell, Download, X, Info } from 'lucide-react';
import { StudyBlock } from '../../domain/models/types';
import { generateIcsCalendar } from '../../domain/reminders/reminder-service';
import { PaperCard } from './ui/PaperCard';
import { Button } from './ui/Button';

interface ReminderBannerProps {
  blocks: StudyBlock[];
  dateIso?: string;
}

export const ReminderBanner: React.FC<ReminderBannerProps> = ({ blocks, dateIso }) => {
  const [dismissed, setDismissed] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  if (dismissed) return null;

  const handleDownloadIcs = () => {
    const ics = generateIcsCalendar(blocks, dateIso);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nihongo-study-schedule-${dateIso || 'today'}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <PaperCard variant="subtle" radius="2xl" padding="sm" className="py-2 px-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
          <div className="p-1.5 rounded-lg bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
            <h4 className="text-xs font-semibold text-foreground whitespace-nowrap">
              Study Reminders &amp; Schedule Alarms
            </h4>
            <span className="text-[11px] text-muted-foreground truncate hidden md:inline">
              Export an <strong className="text-foreground">.ics calendar file</strong> with 10-min offline alerts.
            </span>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setShowDetails(!showDetails)}
              leftIcon={<Info className="w-3 h-3 text-[var(--tone-indigo-fg)] shrink-0" />}
              className="text-[var(--tone-indigo-fg)] px-1.5 py-0.5 h-auto whitespace-nowrap shrink-0"
            >
              {showDetails ? 'Hide details' : 'How it works'}
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-1.5 shrink-0 pl-9 sm:pl-0">
          <Button
            variant="secondary"
            size="xs"
            onClick={handleDownloadIcs}
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            Export .ics Schedule
          </Button>
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss banner"
          >
            <X className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {showDetails && (
        <div className="mt-2 pt-2 border-t border-border text-xs text-muted-foreground grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="bg-card p-2 rounded-xl border border-border shadow-2xs">
            <span className="text-foreground font-semibold block">📱 Local .ics Export:</span>
            <span className="text-[var(--tone-emerald-fg)]">Works 100% offline with no account login required</span> on any calendar app.
          </div>
          <div className="bg-card p-2 rounded-xl border border-border shadow-2xs">
            <span className="text-foreground font-semibold block">🌐 Local In-App Timer:</span>
            <span className="text-[var(--tone-emerald-fg)]">Audio chime and visual alert</span> trigger when each study block finishes.
          </div>
        </div>
      )}
    </PaperCard>
  );
};

