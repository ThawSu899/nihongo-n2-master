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
    <PaperCard variant="default" radius="2xl" padding="sm">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start space-x-3">
          <div className="p-2 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center flex-wrap gap-2">
              <h4 className="text-sm font-semibold text-foreground">Study Reminders &amp; Schedule Alarms</h4>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setShowDetails(!showDetails)}
                leftIcon={<Info className="w-3.5 h-3.5 text-[var(--tone-indigo-fg)]" />}
                className="text-[var(--tone-indigo-fg)]"
              >
                {showDetails ? 'Hide details' : 'How it works'}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
              Export an <strong className="text-foreground">.ics calendar file</strong> with configured 10-minute alarms to import today&apos;s schedule into Apple Calendar, Google Calendar, or Outlook completely offline.
            </p>

            {showDetails && (
              <div className="mt-2.5 pt-2.5 border-t border-border text-xs text-muted-foreground space-y-1.5 bg-[var(--surface-subtle)] p-2.5 rounded-xl">
                <div className="font-medium text-foreground">Offline Calendar Delivery:</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                  <div className="bg-card p-2.5 rounded-xl border border-border shadow-2xs">
                    <span className="text-foreground font-semibold block">📱 Local .ics Export:</span>
                    <span className="text-[var(--tone-emerald-fg)]">Works 100% offline with no account login required</span> on any calendar app.
                  </div>
                  <div className="bg-card p-2.5 rounded-xl border border-border shadow-2xs">
                    <span className="text-foreground font-semibold block">🌐 Local In-App Timer:</span>
                    <span className="text-[var(--tone-emerald-fg)]">Audio chime and visual alert</span> trigger when each study block finishes.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-0 border-border">
          <Button
            variant="primary"
            size="sm"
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
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </PaperCard>
  );
};

