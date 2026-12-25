import React, { useState, useEffect } from 'react';
import {
  Award,
  CheckCircle2,
  XCircle,
  Flame,
  RotateCcw,
  Home,
  ChevronDown,
  ChevronUp,
  BookOpen,
  AlertTriangle,
  Download,
  Printer,
  Headphones,
} from 'lucide-react';
import { ExamScoreReport } from '../../domain/exam/exam-engine';
import { Button } from './ui/Button';
import { ModalShell } from './ui/ModalShell';
import { PaperCard } from './ui/PaperCard';
import { StatusBadge } from './ui/StatusBadge';
import { HankoStamp } from './ui/HankoStamp';
import { triggerCelebrationConfetti } from '../../services/celebration';
import { isKanjiChar, getOrDecomposeKanji, KanjiDetail } from '../../domain/dictionary/kanji-catalog';
import { InteractiveKanjiText } from './InteractiveKanjiText';
import { KanjiDrawer } from './KanjiDrawer';
import { NotebookLmBridgeModal } from './NotebookLmBridgeModal';
import { buildAutoFocusNote, buildExamMistakesMarkdown } from '../../services/notebooklm-bridge';

/**
 * Generates clean Markdown summary of JLPT mock exam scores & missed questions.
 */
export function formatMockExamReportMarkdown(report: ExamScoreReport): string {
  const lines: string[] = [
    `# JLPT ${report.level} Mock Exam Score Report`,
    '',
    `- **Result:** ${report.passed ? 'PASS' : 'NEEDS REVIEW'} (${report.scaledScore} / 180 · Pass: ${report.passThreshold})`,
    `- **Correct:** ${report.correctQuestions} / ${report.totalQuestions}`,
    `- **Vocab:** ${report.sections.vocabulary.scaledScore}/60 (${report.sections.vocabulary.correct}/${report.sections.vocabulary.total})`,
    `- **Grammar:** ${report.sections.grammar.scaledScore}/60 (${report.sections.grammar.correct}/${report.sections.grammar.total})`,
    `- **Reading:** ${report.sections.reading.scaledScore}/60 (${report.sections.reading.correct}/${report.sections.reading.total})`,
    ...(report.sections.listening && report.sections.listening.total > 0
      ? [
          `- **Listening:** ${report.sections.listening.scaledScore}/60 (${report.sections.listening.correct}/${report.sections.listening.total})`,
        ]
      : []),
    ...(report.isSectionalDisqualified && report.failedSectionLabels?.length
      ? [`- **Sectional Minimum (<19/60):** Failed ${report.failedSectionLabels.join(', ')}`]
      : []),
    '',
  ];

  if (report.missedQuestions.length > 0) {
    lines.push(`## Missed Questions (${report.missedQuestions.length})`);
    lines.push('');
    report.missedQuestions.forEach((q, idx) => {
      const userAns = report.answers[q.id]?.selectedChoice || 'Unanswered';
      lines.push(`### ${idx + 1}. [${q.sectionTitleJa}] ${q.prompt}`);
      lines.push(`- Your Answer: ${userAns}`);
      lines.push(`- Correct Answer: **${q.correctAnswer}**`);
      if (q.explanation) lines.push(`- Note: ${q.explanation}`);
      lines.push('');
    });
  }

  return lines.join('\n');
}

interface ExamResultModalProps {
  report: ExamScoreReport;
  quarantinedCount: number;
  onRetake: () => void;
  onRetryMissed?: () => void;
  onSendMissedToSrs?: () => Promise<number> | void;
  onExit: () => void;
}

export const ExamResultModal: React.FC<ExamResultModalProps> = ({
  report,
  quarantinedCount,
  onRetake,
  onRetryMissed,
  onSendMissedToSrs,
  onExit,
}) => {
  const [showReview, setShowReview] = useState<boolean>(false);
  const [missedSectionFilter, setMissedSectionFilter] = useState<'all' | 'vocabulary' | 'grammar' | 'reading' | 'listening' | 'flagged'>('all');
  const [selectedKanji, setSelectedKanji] = useState<KanjiDetail | null>(null);
  const [selectedKanjiContext, setSelectedKanjiContext] = useState<string | undefined>(undefined);
  const [srsSentCount, setSrsSentCount] = useState<number | null>(null);
  const [isNotebookLmOpen, setIsNotebookLmOpen] = useState<boolean>(false);
  const [notebookLmFocusSection, setNotebookLmFocusSection] = useState<'all' | 'vocabulary' | 'grammar' | 'reading' | 'listening'>('all');

  const scoredSectionList =
    report.scoredSections && report.scoredSections.length > 0
      ? report.scoredSections
      : [
          {
            id: 'vocabulary',
            labelJa: '文字・語彙',
            labelMy: 'ဝေါဟာရ',
            correct: report.sections.vocabulary.correct,
            total: report.sections.vocabulary.total,
            scaledScore: report.sections.vocabulary.scaledScore,
            passedMin:
              report.sections.vocabulary.total === 0 ||
              report.sections.vocabulary.scaledScore >= 19,
          },
          {
            id: 'grammar',
            labelJa: '文法',
            labelMy: 'သဒ္ဒါ',
            correct: report.sections.grammar.correct,
            total: report.sections.grammar.total,
            scaledScore: report.sections.grammar.scaledScore,
            passedMin:
              report.sections.grammar.total === 0 ||
              report.sections.grammar.scaledScore >= 19,
          },
          {
            id: 'reading',
            labelJa: '読解',
            labelMy: 'ဖတ်ရှု',
            correct: report.sections.reading.correct,
            total: report.sections.reading.total,
            scaledScore: report.sections.reading.scaledScore,
            passedMin:
              report.sections.reading.total === 0 ||
              report.sections.reading.scaledScore >= 19,
          },
        ];

  const weakestBand = scoredSectionList
    .map((band) => {
      const missedCount = report.missedQuestions.filter((q) => q.section === band.id).length;
      return { ...band, missedCount };
    })
    .filter((b) => b.total > 0 && b.missedCount > 0)
    .sort((a, b) => a.scaledScore - b.scaledScore || b.missedCount - a.missedCount)[0];

  const notebookLmTargetQuestions =
    notebookLmFocusSection === 'all'
      ? report.missedQuestions
      : report.missedQuestions.filter((q) => q.section === notebookLmFocusSection);

  const handleInspectKanji = (char: string, contextText: string) => {
    if (!isKanjiChar(char)) return;
    setSelectedKanji(getOrDecomposeKanji(char, contextText));
    setSelectedKanjiContext(contextText);
  };

  useEffect(() => {
    if (report.passed) {
      void triggerCelebrationConfetti();
    }
  }, [report.id, report.passed]);

  const filteredMissedQuestions =
    missedSectionFilter === 'all'
      ? report.missedQuestions
      : missedSectionFilter === 'flagged'
      ? report.missedQuestions.filter((q) => Boolean(report.answers[q.id]?.isFlagged))
      : report.missedQuestions.filter((q) => q.section === missedSectionFilter);

  const handleExportReportMd = () => {
    const md = formatMockExamReportMarkdown(report);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jlpt-${report.level.toLowerCase()}-exam-review.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handlePrintReport = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      setShowReview(true);
      window.print();
    }
  };

  return (
    <>
      <ModalShell
      isOpen={true}
      onClose={onExit}
      size="lg"
      ariaLabel="Exam Result"
      panelClassName="rounded-3xl"
      bodyClassName="p-6 sm:p-8 space-y-6"
      footer={
        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            fullWidth
            leftIcon={<RotateCcw className="w-4 h-4" />}
            onClick={onRetake}
          >
            စာမေးပွဲ ပြန်လည်ဖြေဆိုမည် (Retake)
          </Button>
          <Button
            type="button"
            variant="primary"
            size="lg"
            fullWidth
            leftIcon={<Home className="w-4 h-4" />}
            onClick={onExit}
          >
            ပင်မစာမျက်နှာသို့ (Home)
          </Button>
        </div>
      }
    >
      {/* Header Status Banner */}
      <div
        className={`relative overflow-hidden rounded-2xl p-6 border text-center transition-all ${
          report.passed
            ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
            : 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'
        }`}
      >
        <div className="flex items-center justify-center gap-4 mb-3">
          {report.passed ? (
            <>
              <div className="w-16 h-16 rounded-2xl bg-card border border-[var(--tone-emerald-border)] flex items-center justify-center shadow-xs">
                <Award className="w-9 h-9 text-[var(--tone-emerald-fg)]" />
              </div>
              <HankoStamp label="合格" subLabel={report.level} />
            </>
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-card border border-[var(--tone-rose-border)] flex items-center justify-center shadow-xs">
              <AlertTriangle className="w-9 h-9 text-[var(--tone-rose-fg)]" />
            </div>
          )}
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-myanmar py-0.5">
          {report.passed ? '🎉 စာမေးပွဲ အောင်မြင်ပါသည်!' : '⚠️ မအောင်မြင်သေးပါ'}
        </h2>
        <p className="text-xs sm:text-sm mt-1 font-medium text-muted-foreground font-myanmar leading-[1.68] py-0.5">
          {report.passed
            ? `ဂုဏ်ယူပါသည်! သတ်မှတ်ရမှတ် (${report.passThreshold}/180) နှင့် အပိုင်းတိုင်း အနည်းဆုံး (${report.sectionMinimumScore ?? 19}/60) ကို ပြည့်မီအောင်မြင်ခဲ့ပါသည်။`
            : report.isSectionalDisqualified
            ? `စုစုပေါင်းအမှတ် (${report.scaledScore}/180) သည် အောင်မှတ် (${report.passThreshold}) ကျော်လွန်သော်လည်း အပိုင်းတိုင်း အနည်းဆုံး (${report.sectionMinimumScore ?? 19}/60) မပြည့်သဖြင့် မအောင်မြင်ပါ (${(report.failedSectionLabels || []).join('၊ ')})။`
            : `အောင်မှတ် (${report.passThreshold}/180) နှင့် အပိုင်းတိုင်း အနည်းဆုံး (${report.sectionMinimumScore ?? 19}/60) ပြည့်မီရန် လိုအပ်နေပါသေးသည်။`}
        </p>

        {/* Scaled Score Callout */}
        <div className="mt-4 inline-flex items-baseline space-x-2 bg-card border border-border px-6 py-2.5 rounded-full shadow-2xs">
          <span className="text-3xl sm:text-4xl font-black font-mono text-foreground">
            {report.scaledScore}
          </span>
          <span className="text-sm font-bold text-muted-foreground font-myanmar py-0.5">/ 180 မှတ်</span>
        </div>
      </div>

      {/* Section Score Breakdown Grid */}
      <div>
        <h3 className="text-xs font-bold text-foreground uppercase tracking-wider mb-3 flex items-center space-x-1.5 font-myanmar py-0.5">
          <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
          <span>ကဏ္ဍအလိုက် ရမှတ်များ (Section Breakdown)</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(report.scoredSections && report.scoredSections.length > 0
            ? report.scoredSections
            : [
                {
                  id: 'vocabulary',
                  labelJa: '文字・語彙',
                  labelMy: 'ဝေါဟာရ',
                  correct: report.sections.vocabulary.correct,
                  total: report.sections.vocabulary.total,
                  scaledScore: report.sections.vocabulary.scaledScore,
                  passedMin: report.sections.vocabulary.total === 0 || report.sections.vocabulary.scaledScore >= 19,
                },
                {
                  id: 'grammar',
                  labelJa: '文法',
                  labelMy: 'သဒ္ဒါ',
                  correct: report.sections.grammar.correct,
                  total: report.sections.grammar.total,
                  scaledScore: report.sections.grammar.scaledScore,
                  passedMin: report.sections.grammar.total === 0 || report.sections.grammar.scaledScore >= 19,
                },
                {
                  id: 'reading',
                  labelJa: '読解',
                  labelMy: 'ဖတ်ရှု',
                  correct: report.sections.reading.correct,
                  total: report.sections.reading.total,
                  scaledScore: report.sections.reading.scaledScore,
                  passedMin: report.sections.reading.total === 0 || report.sections.reading.scaledScore >= 19,
                },
              ]
          ).map((band) => {
            const scoreTone = band.total === 0
              ? 'text-muted-foreground'
              : band.passedMin
              ? 'text-[var(--tone-emerald-fg)]'
              : 'text-[var(--tone-rose-fg)]';
            return (
              <PaperCard
                key={band.id}
                variant="subtle"
                padding="sm"
                radius="2xl"
                className="flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground mb-1">
                  <span className="font-semibold text-foreground font-japanese">{band.labelJa}</span>
                  <span className="text-[10px] font-myanmar leading-[1.68] py-0.5 text-muted-foreground">
                    {band.labelMy}
                  </span>
                </div>
                <div className={`text-xl font-bold font-mono ${scoreTone}`}>
                  {band.scaledScore}{' '}
                  <span className="text-xs text-muted-foreground font-normal">/ 60</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-muted-foreground mt-1">
                  <span className="font-mono">
                    {band.correct} / {band.total} မှန်
                  </span>
                  {band.total > 0 && (
                    <StatusBadge
                      tone={band.passedMin ? 'emerald' : 'rose'}
                      size="xs"
                      className="font-mono"
                    >
                      {band.passedMin ? '≥19 ✓' : '<19 ✗'}
                    </StatusBadge>
                  )}
                </div>
              </PaperCard>
            );
          })}
        </div>
      </div>

      {/* Weakest Section One-Click Drill / Audio Recap Bar */}
      {weakestBand && (
        <div
          data-testid="mock-exam-weakest-section-card"
          className="rounded-2xl border border-[var(--tone-indigo-border)] bg-[var(--tone-indigo-bg)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone={weakestBand.passedMin ? 'indigo' : 'rose'} size="xs" uppercase>
                {weakestBand.passedMin ? 'Weakest Section' : 'Priority Fix (<19/60)'}
              </StatusBadge>
              <span className="text-xs font-bold text-foreground font-japanese">
                {weakestBand.labelJa}
              </span>
              <span className="text-[11px] font-myanmar leading-[1.68] py-0.5 text-muted-foreground">
                ({weakestBand.labelMy})
              </span>
            </div>
            <p className="text-[11px] text-foreground font-myanmar leading-[1.68] py-0.5">
              အားနည်းဆုံးအပိုင်း: <strong className="font-mono">{weakestBand.scaledScore}/60</strong> • မှားယွင်းမှု{' '}
              <strong className="font-mono">{weakestBand.missedCount}</strong> ခု — ချက်ချင်း ပြန်လေ့ကျင့် သို့မဟုတ် Audio Recap ဖွင့်နိုင်ပါသည်။
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="secondary"
              size="xs"
              data-testid="mock-exam-weakest-filter-btn"
              onClick={() => {
                setMissedSectionFilter(weakestBand.id as typeof missedSectionFilter);
                setShowReview(true);
              }}
            >
              Filter Missed
            </Button>
            {onRetryMissed && (
              <Button
                type="button"
                variant="tint-amber"
                size="xs"
                data-testid="mock-exam-weakest-drill-btn"
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                onClick={onRetryMissed}
              >
                Drill Missed
              </Button>
            )}
            <Button
              type="button"
              variant="primary"
              size="xs"
              data-testid="mock-exam-weakest-notebooklm-btn"
              leftIcon={<Headphones className="w-3.5 h-3.5" />}
              onClick={() => {
                setNotebookLmFocusSection(
                  (['vocabulary', 'grammar', 'reading', 'listening'].includes(weakestBand.id)
                    ? weakestBand.id
                    : 'all') as typeof notebookLmFocusSection
                );
                setIsNotebookLmOpen(true);
              }}
            >
              Audio Recap
            </Button>
          </div>
        </div>
      )}

      {/* FSRS Quarantine Feedback Banner */}
      {quarantinedCount > 0 ? (
        <div className="bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] rounded-2xl p-4 flex items-start space-x-3 text-xs text-[var(--tone-amber-fg)]">
          <div className="p-2 rounded-xl bg-card border border-[var(--tone-amber-border)] shrink-0">
            <Flame className="w-5 h-5 text-[var(--tone-amber-fg)]" />
          </div>
          <div className="space-y-1 font-myanmar py-0.5">
            <p className="font-bold">
              FSRS Ghost Cards သို့ သီးသန့်ခွဲထုတ်ပြီးပါပြီ
            </p>
            <p className="text-foreground text-[11px] leading-relaxed">
              မှားယွင်းခဲ့သော မေးခွန်း <strong>{quarantinedCount}</strong> ခုကို အားနည်းချက်အဖြစ်
              သတ်မှတ်ပြီး FSRS အယ်လဂိုရီသမ်ဖြင့် အထူးပြန်လည်လေ့ကျင့်ပေးရန် စနစ်ထဲသို့
              ထည့်သွင်းပြီးပါပြီ။
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] rounded-2xl p-4 flex items-center space-x-3 text-xs text-[var(--tone-emerald-fg)] font-myanmar py-0.5">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>အံ့ဩဖွယ်ရာ! မေးခွန်းအားလုံး မှန်ကန်သဖြင့် Quarantine စာရင်းသို့ ထည့်သွင်းရန် မလိုပါ။</span>
        </div>
      )}

      {/* Review Incorrect Answers Collapsible Section */}
      {report.missedQuestions.length > 0 && (
        <div className="border border-border rounded-2xl overflow-hidden bg-[var(--surface-subtle)]">
          <div className="flex flex-wrap items-center justify-between gap-2 p-4">
            <button
              data-testid="mock-exam-review-missed-toggle"
              type="button"
              onClick={() => setShowReview(!showReview)}
              className="flex items-center space-x-2 text-xs font-bold text-foreground hover:opacity-80 transition cursor-pointer font-myanmar py-0.5"
            >
              <span className="w-2 h-2 rounded-full bg-destructive" />
              <span>
                မှားယွင်းခဲ့သော မေးခွန်းများ စစ်ဆေးရန် ({report.missedQuestions.length} ခု)
              </span>
              {showReview ? (
                <ChevronUp className="w-4 h-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              )}
            </button>

            <div className="flex items-center gap-1.5 flex-wrap">
              {onRetryMissed && (
                <Button
                  data-testid="mock-exam-retry-missed-btn"
                  type="button"
                  variant="tint-amber"
                  size="xs"
                  leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                  onClick={onRetryMissed}
                >
                  {`Retry Missed (${report.missedQuestions.length})`}
                </Button>
              )}
              {onSendMissedToSrs && report.missedQuestions.length > 0 && (
                <Button
                  data-testid="mock-exam-send-srs-btn"
                  type="button"
                  variant="tint-indigo"
                  size="xs"
                  disabled={srsSentCount !== null}
                  onClick={async () => {
                    const count = await onSendMissedToSrs();
                    setSrsSentCount(typeof count === 'number' ? count : report.missedQuestions.length);
                  }}
                >
                  {srsSentCount !== null
                    ? `Sent to SRS (+${srsSentCount})`
                    : `Send Missed to SRS (${report.missedQuestions.length})`}
                </Button>
              )}
              <Button
                data-testid="mock-exam-export-md-btn"
                type="button"
                variant="secondary"
                size="xs"
                leftIcon={<Download className="w-3.5 h-3.5" />}
                onClick={handleExportReportMd}
              >
                Export .md
              </Button>
              <Button
                data-testid="mock-exam-notebooklm-btn"
                type="button"
                variant="tint-indigo"
                size="xs"
                leftIcon={<Headphones className="w-3.5 h-3.5" />}
                onClick={() => {
                  setNotebookLmFocusSection('all');
                  setIsNotebookLmOpen(true);
                }}
              >
                NotebookLM
              </Button>
              <Button
                data-testid="mock-exam-print-btn"
                type="button"
                variant="secondary"
                size="xs"
                leftIcon={<Printer className="w-3.5 h-3.5" />}
                onClick={handlePrintReport}
              >
                Print
              </Button>
            </div>
          </div>

          {showReview && (
            <div className="p-4 pt-0 space-y-3 divide-y divide-border">
              <div className="flex items-center gap-1.5 flex-wrap pb-1">
                {(['all', 'flagged', 'vocabulary', 'grammar', 'reading', 'listening'] as const).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setMissedSectionFilter(sec)}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-mono border cursor-pointer ${
                      missedSectionFilter === sec
                        ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] font-bold'
                        : 'bg-card border-border text-muted-foreground'
                    }`}
                  >
                    {sec.toUpperCase()}
                  </button>
                ))}
              </div>
              {filteredMissedQuestions.map((q, idx) => {
                const ans = report.answers[q.id];
                return (
                  <div key={q.id} className="pt-3 text-xs space-y-1.5">
                    <div className="flex items-center space-x-2 text-[10px] text-muted-foreground">
                      <span className="font-mono font-bold text-muted-foreground">#{idx + 1}</span>
                      <StatusBadge tone="neutral" size="xs">
                        {q.sectionTitleJa}
                      </StatusBadge>
                    </div>
                    <div className="font-medium text-foreground whitespace-pre-wrap">
                      <InteractiveKanjiText
                        text={q.prompt}
                        sentenceContext={q.prompt}
                        onInspectKanji={handleInspectKanji}
                        kanjiClassName="hover:text-primary"
                      />
                    </div>
                    {q.promptMy && (
                      <div className="text-[11px] text-muted-foreground font-myanmar py-0.5">{q.promptMy}</div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 pt-1">
                      <div className="bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] rounded-xl p-2.5 text-[var(--tone-rose-fg)] text-[11px] flex items-center space-x-2 font-myanmar py-0.5">
                        <XCircle className="w-4 h-4 shrink-0" />
                        <span>
                          သင့်အဖြေ:{' '}
                          <strong>
                            {ans?.selectedChoice ? ans.selectedChoice : 'မဖြေဆိုခဲ့ပါ'}
                          </strong>
                        </span>
                      </div>
                      <div className="bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] rounded-xl p-2.5 text-[var(--tone-emerald-fg)] text-[11px] flex items-center space-x-2 font-myanmar py-0.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>
                          အဖြေမှန်: <strong>{q.correctAnswer}</strong>
                        </span>
                      </div>
                    </div>
                    {q.explanation && (
                      <div className="text-[11px] text-muted-foreground bg-card rounded-xl p-2.5 mt-1 border border-border font-myanmar py-0.5">
                        💡 {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
      </ModalShell>

      <KanjiDrawer
        kanji={selectedKanji}
        isOpen={Boolean(selectedKanji)}
        onClose={() => setSelectedKanji(null)}
        sentenceContext={selectedKanjiContext}
      />

      <NotebookLmBridgeModal
        isOpen={isNotebookLmOpen}
        onClose={() => setIsNotebookLmOpen(false)}
        customSource={{
          title:
            notebookLmFocusSection === 'all'
              ? `JLPT ${report.level} Mock Exam Mistakes (${notebookLmTargetQuestions.length})`
              : `JLPT ${report.level} ${notebookLmFocusSection.toUpperCase()} Weakness Recap (${notebookLmTargetQuestions.length})`,
          level: report.level,
          filename:
            notebookLmFocusSection === 'all'
              ? `jlpt-${report.level.toLowerCase()}-missed-clinic.md`
              : `jlpt-${report.level.toLowerCase()}-${notebookLmFocusSection}-recap.md`,
          markdown: buildExamMistakesMarkdown(report.level, notebookLmTargetQuestions),
          defaultMode: 'exam',
          defaultFocusNote: buildAutoFocusNote(
            notebookLmTargetQuestions.slice(0, 4).map((q) => ({
              label: q.wordOrPattern || q.sectionTitleJa || q.prompt,
              section: q.section,
            })),
            notebookLmFocusSection === 'all'
              ? `JLPT ${report.level} Mock Exam Mistakes`
              : `JLPT ${report.level} ${notebookLmFocusSection} Weakness`
          ),
        }}
      />
    </>
  );
};
