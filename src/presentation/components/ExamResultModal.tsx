import React, { useState } from 'react';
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
} from 'lucide-react';
import { ExamScoreReport } from '../../domain/exam/exam-engine';
import { Button } from './ui/Button';
import { ModalShell } from './ui/ModalShell';
import { PaperCard } from './ui/PaperCard';
import { StatusBadge } from './ui/StatusBadge';

interface ExamResultModalProps {
  report: ExamScoreReport;
  quarantinedCount: number;
  onRetake: () => void;
  onExit: () => void;
}

export const ExamResultModal: React.FC<ExamResultModalProps> = ({
  report,
  quarantinedCount,
  onRetake,
  onExit,
}) => {
  const [showReview, setShowReview] = useState<boolean>(false);

  return (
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
        <div className="flex justify-center mb-3">
          {report.passed ? (
            <div className="w-16 h-16 rounded-2xl bg-card border border-[var(--tone-emerald-border)] flex items-center justify-center shadow-xs">
              <Award className="w-9 h-9 text-[var(--tone-emerald-fg)]" />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-card border border-[var(--tone-rose-border)] flex items-center justify-center shadow-xs">
              <AlertTriangle className="w-9 h-9 text-[var(--tone-rose-fg)]" />
            </div>
          )}
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-myanmar py-0.5">
          {report.passed ? '🎉 စာမေးပွဲ အောင်မြင်ပါသည်!' : '⚠️ မအောင်မြင်သေးပါ'}
        </h2>
        <p className="text-xs sm:text-sm mt-1 font-medium text-muted-foreground font-myanmar py-0.5">
          {report.passed
            ? `ဂုဏ်ယူပါသည်! သတ်မှတ်ရမှတ် (${report.passThreshold}) ကို ကျော်လွန်အောင်မြင်ခဲ့ပါသည်။`
            : `အောင်မှတ် (${report.passThreshold}) ပြည့်မီရန် လိုအပ်နေပါသေးသည်။ ပြန်လည်ကြိုးစားပါ။`}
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
          {/* Vocab Section */}
          <PaperCard variant="subtle" padding="sm" radius="2xl" className="flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span className="font-semibold text-foreground font-japanese">文字・語彙</span>
              <span className="text-[10px] font-mono text-muted-foreground">Vocab</span>
            </div>
            <div className="text-xl font-bold font-mono text-[var(--tone-emerald-fg)]">
              {report.sections.vocabulary.scaledScore}{' '}
              <span className="text-xs text-muted-foreground font-normal">/ 60</span>
            </div>
            <div className="text-[11px] text-muted-foreground mt-1 font-mono">
              {report.sections.vocabulary.correct} / {report.sections.vocabulary.total} မေးခွန်းမှန်
            </div>
          </PaperCard>

          {/* Grammar Section */}
          <PaperCard variant="subtle" padding="sm" radius="2xl" className="flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span className="font-semibold text-foreground font-japanese">文法</span>
              <span className="text-[10px] font-mono text-muted-foreground">Grammar</span>
            </div>
            <div className="text-xl font-bold font-mono text-[var(--tone-sky-fg)]">
              {report.sections.grammar.scaledScore}{' '}
              <span className="text-xs text-muted-foreground font-normal">/ 60</span>
            </div>
            <div className="text-[11px] text-muted-foreground mt-1 font-mono">
              {report.sections.grammar.correct} / {report.sections.grammar.total} မေးခွန်းမှန်
            </div>
          </PaperCard>

          {/* Reading Section */}
          <PaperCard variant="subtle" padding="sm" radius="2xl" className="flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span className="font-semibold text-foreground font-japanese">読解</span>
              <span className="text-[10px] font-mono text-muted-foreground">Reading</span>
            </div>
            <div className="text-xl font-bold font-mono text-[var(--tone-amber-fg)]">
              {report.sections.reading.scaledScore}{' '}
              <span className="text-xs text-muted-foreground font-normal">/ 60</span>
            </div>
            <div className="text-[11px] text-muted-foreground mt-1 font-mono">
              {report.sections.reading.correct} / {report.sections.reading.total} မေးခွန်းမှန်
            </div>
          </PaperCard>
        </div>
      </div>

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
          <button
            type="button"
            onClick={() => setShowReview(!showReview)}
            className="w-full flex items-center justify-between p-4 text-xs font-bold text-foreground hover:bg-muted transition cursor-pointer font-myanmar py-0.5"
          >
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-destructive" />
              <span>
                မှားယွင်းခဲ့သော မေးခွန်းများ စစ်ဆေးရန် ({report.missedQuestions.length} ခု)
              </span>
            </div>
            {showReview ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            )}
          </button>

          {showReview && (
            <div className="p-4 pt-0 space-y-3 divide-y divide-border">
              {report.missedQuestions.map((q, idx) => {
                const ans = report.answers[q.id];
                return (
                  <div key={q.id} className="pt-3 text-xs space-y-1.5">
                    <div className="flex items-center space-x-2 text-[10px] text-muted-foreground">
                      <span className="font-mono font-bold text-muted-foreground">#{idx + 1}</span>
                      <StatusBadge tone="neutral" size="xs">
                        {q.sectionTitleJa}
                      </StatusBadge>
                    </div>
                    <div className="font-medium text-foreground whitespace-pre-wrap">{q.prompt}</div>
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
  );
};
