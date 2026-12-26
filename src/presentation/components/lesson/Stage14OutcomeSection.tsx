import React from 'react';
import { Award } from 'lucide-react';
import { QuestionSkill } from '../../../domain/models/types';
import { PaperCard } from '../ui/PaperCard';
import { StatusBadge } from '../ui/StatusBadge';

export interface IncorrectQuestionSummary {
  prompt: string;
  answer: string;
  explanation?: string;
  promptMy?: string;
  questionMy?: string;
  explanationMy?: string;
}

export interface Stage14OutcomeSectionProps {
  lessonTitle: string;
  lastTestResult: { passed?: boolean; summary?: string } | null;
  testScores: Record<QuestionSkill, { correct: number; total: number }>;
  testIncorrectQuestions: IncorrectQuestionSummary[];
  onRetryTest: () => void;
  onContinueToStage15: () => void;
}

const SKILL_LABEL_MAP: Record<QuestionSkill, string> = {
  vocab: 'ဝေါဟာရ (Vocab)',
  kanji: 'ခန်ဂျီ (Kanji)',
  grammar: 'သဒ္ဒါ (Grammar)',
  reading: 'စာဖတ် (Reading)',
  listening: 'နားထောင် (Listening)',
};

export const Stage14OutcomeSection: React.FC<Stage14OutcomeSectionProps> = ({
  lessonTitle,
  lastTestResult,
  testScores,
  testIncorrectQuestions,
  onRetryTest,
  onContinueToStage15,
}) => {
  return (
    <PaperCard variant="default" radius="3xl" padding="lg" accent={lastTestResult?.passed ? 'emerald' : 'amber'} className="space-y-6 font-myanmar">
      <div className="text-center space-y-2.5">
        <div
          className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center shadow-2xs border ${
            lastTestResult?.passed
              ? 'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] border-[var(--tone-emerald-border)]'
              : 'bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)] border-[var(--tone-amber-border)]'
          }`}
        >
          <Award className="w-10 h-10" />
        </div>

        <h2 className="text-2xl font-bold text-foreground tracking-tight font-myanmar leading-[1.68] py-0.5">
          {lastTestResult?.passed
            ? `${lessonTitle} အောင်မြင်ပါပြီ!`
            : 'စာမေးပွဲ ပြီးဆုံးပါပြီ — အားနည်းချက်များကို ပြန်လည်လေ့လာပါ'}
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed py-0.5">
          {lastTestResult?.summary}
        </p>
      </div>

      {/* Score breakdown across all 5 skills */}
      <PaperCard variant="subtle" radius="2xl" padding="md" className="space-y-2.5">
        <span className="text-xs uppercase font-semibold text-muted-foreground block mb-2 font-mono">
          ဘာသာရပ်စွမ်းရည် ၅ မျိုး ရလဒ်ခွဲခြမ်းစိတ်ဖြာချက်
        </span>
        {(['vocab', 'kanji', 'grammar', 'reading', 'listening'] as QuestionSkill[]).map((skill) => {
          const data = testScores[skill];
          const pct = data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0;
          const threshold = skill === 'vocab' ? 90 : skill === 'reading' || skill === 'listening' ? 80 : 85;
          const passed = pct >= threshold;

          return (
            <div
              key={skill}
              className="flex items-center justify-between text-xs py-2 border-b border-border last:border-0"
            >
              <span className="text-foreground font-medium">{SKILL_LABEL_MAP[skill]}</span>
              <div className="flex items-center gap-3">
                <span className="text-muted-foreground font-mono text-xs tabular-nums">
                  {data.correct}/{data.total} ({pct}%)
                </span>
                <StatusBadge
                  tone={passed ? 'emerald' : 'rose'}
                  size="xs"
                  className="font-bold font-mono"
                >
                  {passed ? 'အောင်မြင် (PASS)' : `ကျရှုံး (< ${threshold}%)`}
                </StatusBadge>
              </div>
            </div>
          );
        })}
      </PaperCard>

      {/* Review of incorrect test questions */}
      {testIncorrectQuestions.length > 0 && (
        <PaperCard variant="subtle" radius="2xl" padding="md" className="space-y-3 text-left">
          <span className="text-xs uppercase font-semibold text-[var(--tone-rose-fg)] block font-mono">
            ပြန်လည်သုံးသပ်ရမည့် မေးခွန်းများ ({testIncorrectQuestions.length})
          </span>
          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {testIncorrectQuestions.map((q, idx) => (
              <div
                key={idx}
                className="border-b border-border pb-2.5 last:border-0 text-xs space-y-1"
              >
                <p className="text-foreground font-medium font-japanese leading-relaxed">{q.promptMy || q.questionMy || q.prompt}</p>
                <p className="text-[var(--tone-rose-fg)] text-[11px]">အဖြေမှန်: {q.answer}</p>
                {(q.explanationMy || q.explanation) && (
                  <p className="text-muted-foreground text-[11px] leading-relaxed">{q.explanationMy || q.explanation}</p>
                )}
              </div>
            ))}
          </div>
        </PaperCard>
      )}

      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        {!lastTestResult?.passed && (
          <button
            type="button"
            onClick={onRetryTest}
            className="flex-1 py-3.5 rounded-2xl bg-warning hover:brightness-95 text-warning-foreground font-semibold text-xs tracking-wide transition shadow-2xs cursor-pointer"
          >
            🔄 မေးခွန်းအသစ်များဖြင့် ပြန်လည်ဖြေဆိုမည်
          </button>
        )}
        <button
          type="button"
          onClick={onContinueToStage15}
          className="flex-1 py-3.5 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs tracking-wide transition shadow-2xs cursor-pointer"
        >
          အဆင့် ၁၅ တိုးတက်မှုရလဒ် ကြည့်မည် →
        </button>
      </div>
    </PaperCard>
  );
};
