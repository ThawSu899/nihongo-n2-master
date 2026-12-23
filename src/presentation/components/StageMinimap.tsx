import React, { useState } from 'react';
import {
  MapPin,
  ChevronDown,
  ChevronUp,
  Check,
  Zap,
} from 'lucide-react';
import { StatusBadge } from './ui/StatusBadge';

export interface StageMinimapItem {
  stage: number;
  shortNameMm: string;
  shortNameEn: string;
  hasQuiz: boolean;
}

export const STAGE_MINIMAP_DEFINITIONS: StageMinimapItem[] = [
  { stage: 1, shortNameMm: 'ရည်မှန်းချက်', shortNameEn: 'Goals', hasQuiz: false },
  { stage: 2, shortNameMm: 'ဝေါဟာရ', shortNameEn: 'Vocab', hasQuiz: false },
  { stage: 3, shortNameMm: 'ခန်းဂျီး', shortNameEn: 'Kanji', hasQuiz: false },
  { stage: 4, shortNameMm: 'သဒ္ဒါ', shortNameEn: 'Grammar', hasQuiz: false },
  { stage: 5, shortNameMm: 'နမူနာဝါကျ', shortNameEn: 'Sentences', hasQuiz: false },
  { stage: 6, shortNameMm: 'လမ်းညွှန်', shortNameEn: 'Practice', hasQuiz: true },
  { stage: 7, shortNameMm: 'အလွတ်မှတ်မိ', shortNameEn: 'Recall', hasQuiz: true },
  { stage: 8, shortNameMm: 'စာဖတ်', shortNameEn: 'Dokkai', hasQuiz: true },
  { stage: 9, shortNameMm: 'နားထောင်', shortNameEn: 'Choukai', hasQuiz: true },
  { stage: 10, shortNameMm: 'လိုက်ဆို', shortNameEn: 'Shadow', hasQuiz: false },
  { stage: 11, shortNameMm: 'မေးခွန်းများ', shortNameEn: 'Mastery Q', hasQuiz: true },
  { stage: 12, shortNameMm: 'SRS ကတ်', shortNameEn: 'SRS Cards', hasQuiz: false },
  { stage: 13, shortNameMm: 'စာမေးပွဲ', shortNameEn: 'Test', hasQuiz: true },
  { stage: 14, shortNameMm: 'ကုစားခြင်း', shortNameEn: 'Remediation', hasQuiz: false },
  { stage: 15, shortNameMm: 'တိုးတက်မှု', shortNameEn: 'Progress', hasQuiz: false },
];

export interface StageMinimapProps {
  currentStage: number;
  completedStages: Set<number>;
  stageAccuracies: Record<number, number | undefined>;
  onJumpToStage: (stage: number) => void;
}

export const StageMinimap: React.FC<StageMinimapProps> = ({
  currentStage,
  completedStages,
  stageAccuracies,
  onJumpToStage,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const completedCount = STAGE_MINIMAP_DEFINITIONS.filter(
    (item) => completedStages.has(item.stage) || item.stage < currentStage
  ).length;

  return (
    <div className="w-full bg-[var(--surface-subtle)] border border-border rounded-2xl p-3 sm:p-3.5 space-y-2.5">
      {/* Header and Toggle Pill Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="p-1.5 rounded-lg bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] shrink-0">
            <MapPin className="w-3.5 h-3.5" />
          </span>
          <div className="flex flex-wrap items-center gap-1.5 font-medium min-w-0">
            <span className="font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
              Stage Minimap (အဆင့် ၁ မှ ၁၅ အမြန်သွားရန်)
            </span>
            <StatusBadge tone="indigo" size="xs" className="font-myanmar font-bold tabular-nums py-0.5">
              {`${completedCount}/15 ပြီးစီး`}
            </StatusBadge>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Quick Shortcuts */}
          <button
            type="button"
            onClick={() => onJumpToStage(13)}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--tone-amber-bg)] hover:brightness-95 border border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)] text-[11px] font-medium transition cursor-pointer font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            title="Jump to Stage 13 Test"
          >
            <Zap className="w-3 h-3" />
            <span>St 13 Test</span>
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-expanded={isExpanded}
            className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-card hover:bg-muted border border-border text-foreground transition cursor-pointer text-xs font-medium shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            title={isExpanded ? 'Collapse Stage Minimap' : 'Expand Stage Minimap'}
          >
            <span className="font-myanmar text-[11px] hidden xs:inline leading-[1.68] py-0.5">
              {isExpanded ? 'ခေါက်သိမ်းမည်' : 'အပြည့်ဖွင့်မည်'}
            </span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Mini Progress Micro-Bar (Always Visible) */}
      <div className="grid grid-cols-15 gap-1.5 w-full pt-0.5" role="group" aria-label="15 Lesson Stages">
        {STAGE_MINIMAP_DEFINITIONS.map((def) => {
          const isDone = completedStages.has(def.stage) || def.stage < currentStage;
          const isCurrent = def.stage === currentStage;
          const accuracy = stageAccuracies[def.stage];

          return (
            <button
              key={def.stage}
              type="button"
              onClick={() => onJumpToStage(def.stage)}
              aria-label={`Stage ${def.stage}: ${def.shortNameEn}`}
              aria-current={isCurrent ? 'step' : undefined}
              className={`h-2 rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isCurrent
                  ? 'bg-primary ring-2 ring-primary/35'
                  : isDone
                  ? accuracy !== undefined && accuracy < 60
                    ? 'bg-destructive'
                    : 'bg-success'
                  : 'bg-border hover:bg-[var(--border-strong)]'
              }`}
              title={`Stage ${def.stage}: ${def.shortNameMm} (${def.shortNameEn})${
                accuracy !== undefined ? ` • Accuracy: ${accuracy}%` : ''
              }`}
            />
          );
        })}
      </div>

      {/* Expanded Interactive 15-Stage Minimap Grid */}
      {isExpanded && (
        <div className="pt-3 border-t border-border space-y-2.5">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
            {STAGE_MINIMAP_DEFINITIONS.map((def) => {
              const isDone = completedStages.has(def.stage) || def.stage < currentStage;
              const isCurrent = def.stage === currentStage;
              const accuracy = stageAccuracies[def.stage];

              return (
                <button
                  key={def.stage}
                  type="button"
                  onClick={() => onJumpToStage(def.stage)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`p-2.5 rounded-xl border text-left transition-colors flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isCurrent
                      ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] ring-1 ring-primary/30 shadow-2xs'
                      : isDone
                      ? 'bg-card hover:bg-muted border-border hover:border-[var(--tone-emerald-border)]'
                      : 'bg-card/70 hover:bg-muted border-border opacity-85 hover:opacity-100'
                  }`}
                >
                  {/* Top: Stage number and completion tick */}
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        isCurrent
                          ? 'bg-primary text-primary-foreground'
                          : isDone
                          ? 'bg-[var(--tone-emerald-bg)] text-[var(--tone-emerald-fg)] border border-[var(--tone-emerald-border)]'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {def.stage}
                    </span>

                    {/* Completion Tick */}
                    {isDone && (
                      <span className="flex items-center text-[var(--tone-emerald-fg)]">
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                    )}
                  </div>

                  {/* Middle: Short Name in Burmese & English */}
                  <div className="mt-1.5 min-w-0">
                    <div className="text-xs font-bold text-foreground font-myanmar leading-[1.68] py-0.5 break-words">
                      {def.shortNameMm}
                    </div>
                    <div className="text-[10px] text-muted-foreground font-mono truncate">
                      {def.shortNameEn}
                    </div>
                  </div>

                  {/* Bottom: Accuracy badge if quiz stage */}
                  {accuracy !== undefined ? (
                    <div className="mt-1.5 pt-1 border-t border-border flex items-center justify-between text-[10px] font-mono font-bold">
                      <span className="text-muted-foreground">Acc:</span>
                      <span
                        className={
                          accuracy >= 80
                            ? 'text-[var(--tone-emerald-fg)]'
                            : accuracy >= 60
                            ? 'text-[var(--tone-amber-fg)]'
                            : 'text-[var(--tone-rose-fg)]'
                        }
                      >
                        {accuracy}%
                      </span>
                    </div>
                  ) : def.hasQuiz && !isDone ? (
                    <div className="mt-1.5 pt-1 border-t border-border text-[10px] font-mono text-muted-foreground">
                      Quiz Pending
                    </div>
                  ) : isDone ? (
                    <div className="mt-1.5 pt-1 border-t border-border text-[10px] font-mono text-[var(--tone-emerald-fg)] font-semibold">
                      ✓ Done
                    </div>
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Quick jump navigation footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground pt-1">
            <span className="font-myanmar leading-[1.68] py-0.5">
              💡 အဆင့်ခလုတ်ကို နှိပ်၍ သက်ဆိုင်ရာ သင်ခန်းစာအပိုင်းသို့ ချက်ချင်း သွားရောက်နိုင်ပါသည်။
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onJumpToStage(1)}
                className="px-2.5 py-1 rounded-lg bg-card hover:bg-muted border border-border text-foreground font-mono transition cursor-pointer"
              >
                ⏮ St 1
              </button>
              <button
                type="button"
                onClick={() => onJumpToStage(15)}
                className="px-2.5 py-1 rounded-lg bg-[var(--tone-indigo-bg)] hover:brightness-95 border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] font-mono font-bold transition cursor-pointer"
              >
                🏆 St 15
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
