import React, { useState, useEffect, useRef } from 'react';
import { BarChart2, Download, Upload, Database, CheckCircle, Printer } from 'lucide-react';
import { db } from '../../data/db/dexie-db';
import {
  exportFullBackupSnapshot,
  restoreFullBackupSnapshot,
} from '../../services/bulk-study-backup';
import { getHiddenSrsCardIds } from '../../services/srs-preferences';
import { SrsForecastCard } from '../components/SrsForecastCard';
import { buildLevelCheatSheetMarkdown } from '../../services/cheat-sheet-export';
import { buildPrintableWeakSpotHtml } from '../../services/printable-review-sheet';
import { getUserNotes } from '../../domain/notes/lesson-notes';
import { ContentLoader } from '../../data/content/content-loader';
import { extractKanjiForLevel } from '../../domain/curriculum/kanji-extractor';
import { SRSCard } from '../../domain/models/types';
import { recordLocalJsonBackup } from '../../services/backup-nudge';
import { calculateTrueRetention } from '../../domain/srs/srs-scheduler';
import { SystemClock } from '../../domain/common/clock';
import { JLPTMissionControl } from '../components/JLPTMissionControl';
import { StudyActivityHeatmap } from '../components/StudyActivityHeatmap';
import type { StudySessionRecord } from '../../data/db/dexie-db';
import type { ReviewLogEntry } from '../../domain/models/types';
import { PageContainer } from '../components/ui/PageContainer';
import { PaperCard } from '../components/ui/PaperCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { MetricCard } from '../components/ui/MetricCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Button } from '../components/ui/Button';
import { ProgressRing } from '../components/ui/ProgressBar';

interface ProgressScreenProps {
  profile?: any;
  onNavigate?: (view: string) => void;
}

/**
 * Formats recorded study sessions & review logs into an escaped CSV activity sheet.
 */
export function formatProgressActivityCsv(
  sessions: StudySessionRecord[],
  logs: ReviewLogEntry[]
): string {
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = ['type,timestamp,label,durationSec,rating'];

  for (const s of sessions) {
    lines.push(
      [
        'study_session',
        esc(s.startedAt || ''),
        esc(s.blockId || 'session'),
        Number(s.durationSeconds || 0),
        '',
      ].join(',')
    );
  }
  for (const l of logs) {
    lines.push(
      [
        'srs_review',
        esc(l.reviewedAt || ''),
        esc(l.cardId || ''),
        0,
        esc(l.rating || ''),
      ].join(',')
    );
  }
  return lines.join('\n');
}

export const ProgressScreen: React.FC<ProgressScreenProps> = ({
  profile,
  onNavigate,
}) => {
  const [totalSessions, setTotalSessions] = useState(0);
  const [totalStudiedSec, setTotalStudiedSec] = useState(0);
  const [masteredCount, setMasteredCount] = useState(0);
  const [totalCards, setTotalCards] = useState(0);
  const [srsCardsList, setSrsCardsList] = useState<SRSCard[]>([]);
  const [trueRetention, setTrueRetention] = useState<number | null>(null);
  const [studySessions, setStudySessions] = useState<StudySessionRecord[]>([]);
  const [reviewLogs, setReviewLogs] = useState<ReviewLogEntry[]>([]);
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const restoreInputRef = useRef<HTMLInputElement>(null);
  const isMountedRef = useRef<boolean>(true);

  const clock = new SystemClock();

  const loadData = async () => {
    const sessions = await db.study_sessions.toArray();
    if (!isMountedRef.current) return;
    setStudySessions(sessions);
    const totalSec = sessions.reduce((acc, s) => acc + (s.durationSeconds || 0), 0);
    setTotalSessions(sessions.length);
    setTotalStudiedSec(totalSec);

    const records = await db.mastery_records.toArray();
    if (!isMountedRef.current) return;
    const mastered = records.filter((r) => r.state === 'mastered' || r.state === 'retained').length;
    setMasteredCount(mastered);

    const cards = await db.srs_cards.toArray();
    if (!isMountedRef.current) return;
    setSrsCardsList(cards);
    setTotalCards(cards.length);

    const logs = await db.review_logs.toArray();
    if (!isMountedRef.current) return;
    setReviewLogs(logs);
    const retention = calculateTrueRetention(logs, clock);
    setTrueRetention(retention);
  };

  useEffect(() => {
    isMountedRef.current = true;
    loadData();
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const handleExportJson = async () => {
    try {
      const json = await exportFullBackupSnapshot();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nihongo-backup-${new Date().toISOString().substring(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      recordLocalJsonBackup();
      setBackupStatus('JSON snapshot downloaded successfully.');
    } catch (err: any) {
      setBackupStatus(`Export failed: ${err.message}`);
    }
  };

  const handleExportActivityCsv = () => {
    const csv = formatProgressActivityCsv(studySessions, reviewLogs);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nihongo-study-activity-${new Date().toISOString().substring(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setBackupStatus('Study activity log exported as CSV.');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      const res = await restoreFullBackupSnapshot(content);
      setBackupStatus(res.message);
      if (res.success) {
        await loadData();
      }
    };
    reader.readAsText(file);
  };

  const totalHours = Math.round((totalStudiedSec / 3600) * 10) / 10;

  const skillRows = [
    { area: 'Vocabulary', weight: '25%', threshold: '≥ 90%', items: '10 questions' },
    { area: 'Kanji in Context', weight: '15%', threshold: '≥ 85%', items: '6 questions' },
    { area: 'Grammar', weight: '25%', threshold: '≥ 85%', items: '6 questions' },
    { area: 'Reading Comprehension', weight: '17.5%', threshold: '≥ 80%', items: '5 questions' },
    { area: 'Listening & Shadowing', weight: '17.5%', threshold: '≥ 80%', items: '5 questions' },
  ];

  return (
    <PageContainer size="standard" className="pb-28">
      {/* Header */}
      <SectionHeader
        title="Progress & Learning Analytics"
        titleAs="h1"
        subtitle="Metrics derived from your append-only local event log. Learner data is stored exclusively offline on your device."
        icon={<BarChart2 className="w-5 h-5 text-primary" />}
        divider
      />

      {/* JLPT Mission Control Panel */}
      <JLPTMissionControl profile={profile} onNavigate={onNavigate} />

      {/* Metrics Bento Grid with ProgressRings (Clickable drill-down into SRS & Tests) */}
      <div
        data-testid="progress-bento-grid"
        className="grid grid-cols-2 sm:grid-cols-4 gap-3.5"
      >
        <MetricCard
          label="Total Study Time"
          value={`${totalHours}h`}
          hint={`${totalSessions} recorded sessions`}
          tone="sky"
          accentTop
        />
        <button
          type="button"
          data-testid="progress-drilldown-tests"
          onClick={() => onNavigate?.('tests')}
          className="text-left cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <PaperCard variant="default" padding="sm" accent="rose" className="h-full flex items-center justify-between gap-2.5">
            <div className="min-w-0">
              <span className="text-[11px] font-medium text-muted-foreground block">
                Mastered Lessons
              </span>
              <span className="text-xl font-bold font-mono text-foreground tabular-nums">
                {masteredCount}
              </span>
              <span className="text-[10px] text-muted-foreground block">
                of 174 · Tests →
              </span>
            </div>
            <ProgressRing
              percent={Math.round((masteredCount / 174) * 100)}
              size={52}
              strokeWidth={5}
              tone="rose"
            >
              <span className="text-[10px] font-mono font-bold">
                {Math.round((masteredCount / 174) * 100)}%
              </span>
            </ProgressRing>
          </PaperCard>
        </button>
        <button
          type="button"
          data-testid="progress-drilldown-srs"
          onClick={() => onNavigate?.('srs')}
          className="text-left cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <MetricCard
            label="Active SRS Cards"
            value={totalCards}
            hint="Open SRS Review →"
            tone="indigo"
            accentTop
          />
        </button>
        <PaperCard variant="default" padding="sm" accent="emerald" className="flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-muted-foreground block">
              30-Day True Retention
            </span>
            <span className="text-xl font-bold font-mono text-foreground tabular-nums">
              {trueRetention !== null ? `${Math.round(trueRetention * 100)}%` : 'N/A'}
            </span>
            <span className="text-[10px] text-muted-foreground block">
              {trueRetention !== null ? 'Target: ≥ 90% (FSRS)' : 'No valid review history (N/A)'}
            </span>
          </div>
          <ProgressRing
            percent={trueRetention !== null ? Math.round(trueRetention * 100) : 0}
            size={52}
            strokeWidth={5}
            tone="emerald"
          >
            <span className="text-[10px] font-mono font-bold">
              {trueRetention !== null ? `${Math.round(trueRetention * 100)}%` : '—'}
            </span>
          </ProgressRing>
        </PaperCard>
      </div>

      {/* 12-Week Study Consistency Heatmap & Next 7-30 Days SRS Workload Forecast */}
      <StudyActivityHeatmap sessions={studySessions} reviewLogs={reviewLogs} />
      <SrsForecastCard cards={srsCardsList} hiddenIds={getHiddenSrsCardIds()} />

      {/* Accessible Table Alternative for Skill Analytics & Radar Link */}
      <PaperCard radius="3xl" padding="lg" className="space-y-4">
        <SectionHeader
          title="Skill Competency Summary (Table Alternative)"
          titleAs="h2"
          subtitle="WCAG 2.2 AA Accessible • Vocab, Kanji, Grammar, Reading, Listening"
          actions={
            onNavigate ? (
              <Button
                variant="tint-indigo"
                size="sm"
                onClick={() => onNavigate('tests')}
                leftIcon={<BarChart2 className="w-3.5 h-3.5" />}
              >
                View Interactive Radar Charts →
              </Button>
            ) : undefined
          }
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border text-muted-foreground font-semibold font-mono bg-[var(--surface-subtle)]">
                <th className="py-2.5 px-3">Skill Area</th>
                <th className="py-2.5 px-3">Curriculum Weight</th>
                <th className="py-2.5 px-3">Mastery Threshold</th>
                <th className="py-2.5 px-3">Minimum Test Items</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-foreground">
              {skillRows.map((row) => (
                <tr key={row.area} className="hover:bg-[var(--surface-subtle)] transition-colors">
                  <td className="py-3 px-3 font-medium">{row.area}</td>
                  <td className="py-3 px-3 font-mono tabular-nums">{row.weight}</td>
                  <td className="py-3 px-3 font-mono tabular-nums">{row.threshold}</td>
                  <td className="py-3 px-3 font-mono">{row.items}</td>
                  <td className="py-3 px-3">
                    <StatusBadge tone="emerald" size="xs" dot className="font-mono">
                      Tracking Active
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PaperCard>

      {/* Learner Data Sacredness: Local Backup & Snapshot Export */}
      <PaperCard radius="3xl" padding="lg" className="space-y-4">
        <SectionHeader
          title="Data Integrity & Backup"
          titleAs="h2"
          icon={<Database className="w-5 h-5 text-primary" />}
        />
        <p className="text-xs text-muted-foreground leading-relaxed">
          In adherence to <em>Principle 4: Learner data is sacred</em>, you can export your complete study history, cards, and attempts as a portable JSON snapshot or restore previous records anytime.
        </p>

        {backupStatus && (
          <div className="bg-[var(--tone-emerald-bg)] p-3.5 rounded-2xl border border-[var(--tone-emerald-border)] text-xs text-[var(--tone-emerald-fg)] flex items-center space-x-2 shadow-2xs">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{backupStatus}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-1">
          <Button
            variant="primary"
            size="sm"
            onClick={handleExportJson}
            leftIcon={<Download className="w-4 h-4" />}
          >
            Export Local JSON Snapshot
          </Button>

          <Button
            data-testid="progress-export-csv-btn"
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleExportActivityCsv}
            leftIcon={<Download className="w-4 h-4 text-[var(--tone-emerald-fg)]" />}
          >
            Export Study CSV
          </Button>

          <Button
            data-testid="progress-export-cheatsheet-btn"
            type="button"
            variant="secondary"
            size="sm"
            onClick={async () => {
              const lvl =
                profile?.level === 'N2' ||
                profile?.level === 'N3' ||
                profile?.level === 'N4' ||
                profile?.level === 'N5'
                  ? profile.level
                  : 'N5';
              try {
                const [packs, kanji] = await Promise.all([
                  ContentLoader.getPacksForLevel(lvl),
                  extractKanjiForLevel(lvl),
                ]);
                const md = buildLevelCheatSheetMarkdown(lvl, packs, kanji);
                const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `jlpt-${lvl.toLowerCase()}-cheat-sheet.md`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                setBackupStatus(`JLPT ${lvl} printable cheat sheet (.md) exported.`);
              } catch (err: any) {
                setBackupStatus(`Cheat sheet export failed: ${err?.message || 'Error'}`);
              }
            }}
            leftIcon={<Download className="w-4 h-4 text-primary" />}
          >
            Export {profile?.level || 'N5'} Cheat Sheet
          </Button>

          <Button
            data-testid="progress-print-weak-sheet-btn"
            variant="secondary"
            size="sm"
            onClick={async () => {
              const lvl =
                profile?.level === 'N2' ||
                profile?.level === 'N3' ||
                profile?.level === 'N4' ||
                profile?.level === 'N5'
                  ? profile.level
                  : 'N5';
              try {
                const [allCards, allMastery, allNotesMap] = await Promise.all([
                  db.srs_cards.toArray(),
                  db.mastery_records.toArray(),
                  Promise.resolve(getUserNotes()),
                ]);
                const weakCards = allCards
                  .filter((c) => c.isLeech || c.lapses > 0)
                  .sort((a, b) => b.lapses - a.lapses)
                  .slice(0, 40);
                const failedLessons = allMastery
                  .filter((m) => Array.isArray(m.failedSkills) && m.failedSkills.length > 0)
                  .map((m) => ({ lessonId: m.lessonId, failedSkills: m.failedSkills }));
                const notes = Object.values(allNotesMap).filter(
                  (n) => n.bookmarked || Boolean(n.notes?.trim())
                );
                const html = buildPrintableWeakSpotHtml({
                  level: lvl,
                  generatedDate: new Date().toISOString().slice(0, 10),
                  weakCards,
                  failedLessons,
                  notes,
                });
                const printWin = window.open?.('', '_blank', 'width=900,height=700');
                if (printWin) {
                  printWin.document.write(html);
                  printWin.document.close();
                  printWin.focus();
                  printWin.print();
                  setBackupStatus(`Opened A4 weak-spot review sheet for ${lvl}.`);
                } else {
                  setBackupStatus('Pop-up blocked — allow pop-ups to print your A4 review sheet.');
                }
              } catch (err: any) {
                setBackupStatus(`Review sheet failed: ${err?.message || 'Error'}`);
              }
            }}
            leftIcon={<Printer className="w-4 h-4 text-[var(--tone-indigo-fg)]" />}
          >
            Print A4 Weak-Spot Sheet
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => restoreInputRef.current?.click()}
            leftIcon={<Upload className="w-4 h-4 text-[var(--tone-indigo-fg)]" />}
          >
            Restore from JSON File
          </Button>
          <input
            ref={restoreInputRef}
            type="file"
            accept=".json"
            aria-label="Restore from JSON File"
            onChange={handleImportJson}
            className="hidden"
          />
        </div>
      </PaperCard>
    </PageContainer>
  );
};
