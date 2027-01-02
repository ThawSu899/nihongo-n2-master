import React from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { AlertCircle, ArrowRight, Check, HelpCircle, Volume2, X } from 'lucide-react';
import { Question } from '../../../domain/models/types';
import { ShuffledOption } from '../../../domain/assessment/shuffler';
import { Button } from '../ui/Button';

export interface LessonExerciseQuestionViewProps {
  question: Question | null;
  currentStage: number;
  stage9NextLabel: string;
  options: ShuffledOption[];
  selectedOption: ShuffledOption | null;
  userTypedInput: string;
  usedHint: boolean;
  feedback: { isCorrect: boolean; explanation: string } | null;
  isPlaying: boolean;
  currentPlayingText: string | null;
  audioFirstLocked?: boolean;
  onPlayAudioFirst?: () => void;
  matchingTrap: { warningBurmese: string; detailedExplanationMy: string } | null;
  playAudioBadge: string;
  submitBadge: string;
  nextBadge: string;
  onSelectOption: (opt: ShuffledOption) => void;
  onTypedInputChange: (val: string) => void;
  onShowHint: () => void;
  onOpenMistakesRef: () => void;
  onPlayQuestionAudio: (targetText: string, audio?: Question['audio']) => void;
  onStopAudio: () => void;
  onCheckAnswer: () => void;
  onNextQuestion: () => void;
}

export const LessonExerciseQuestionView: React.FC<LessonExerciseQuestionViewProps> = ({
  question: q,
  currentStage,
  stage9NextLabel,
  options,
  selectedOption,
  userTypedInput,
  usedHint,
  feedback,
  isPlaying,
  currentPlayingText,
  audioFirstLocked = false,
  onPlayAudioFirst,
  matchingTrap,
  playAudioBadge,
  submitBadge,
  nextBadge,
  onSelectOption,
  onTypedInputChange,
  onShowHint,
  onOpenMistakesRef,
  onPlayQuestionAudio,
  onStopAudio,
  onCheckAnswer,
  onNextQuestion,
}) => {
  if (!q) {
    return (
      <div className="text-center py-8 space-y-3">
        <p className="text-muted-foreground text-xs font-myanmar leading-relaxed">
          အဆင့်ပြီးဆုံးပါပြီ — နောက်ထပ်မေးခွန်း မရှိတော့ပါ။
        </p>
        <button
          type="button"
          onClick={onNextQuestion}
          className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold cursor-pointer shadow-2xs font-myanmar"
        >
          နောက်တစ်ဆင့်သို့ ဆက်သွားမည် →
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-base font-semibold text-foreground flex items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <span className="leading-relaxed font-myanmar block py-0.5">
            {q.promptMy || q.questionMy || q.prompt}
          </span>
          {q.promptMy && q.prompt !== q.promptMy && (
            <span className="text-xs sm:text-sm text-muted-foreground font-japanese block leading-relaxed">
              {q.prompt}
            </span>
          )}
        </div>
        {q.audio && (
          <button
            type="button"
            onClick={() => {
              const hasJaInPrompt = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(q.prompt);
              const targetText = hasJaInPrompt
                ? q.prompt
                : (q.explanation && /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(q.explanation)
                    ? q.explanation
                    : (q.choices?.find((c) => /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(c)) || q.prompt));

              if (isPlaying && currentPlayingText === targetText) {
                onStopAudio();
              } else {
                onPlayQuestionAudio(targetText, q.audio);
              }
            }}
            className={`p-2 rounded-xl transition shrink-0 cursor-pointer flex items-center gap-1.5 ${
              isPlaying && (currentPlayingText === q.prompt || (q.explanation && currentPlayingText === q.explanation))
                ? 'bg-primary text-primary-foreground ring-2 ring-primary/40 shadow-xs animate-pulse'
                : 'bg-card hover:bg-muted border border-border text-foreground shadow-2xs'
            }`}
            title="Play question audio [Space]"
            aria-label="Play question audio"
          >
            <Volume2 className="w-4 h-4" />
            <kbd className="text-[10px] px-1 rounded bg-muted border border-border font-mono text-muted-foreground">
              {playAudioBadge}
            </kbd>
          </button>
        )}
      </div>

      {/* Multiple choice options (2×2 tactile tiles) */}
      {audioFirstLocked && (
        <div
          data-testid="listening-audio-first-banner"
          className="rounded-2xl border border-[var(--tone-indigo-border)] bg-[var(--tone-indigo-bg)] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
        >
          <span className="font-myanmar leading-[1.68] text-[var(--tone-indigo-fg)] font-semibold">
            🎧 နားထောင်စွမ်းရည်စစ်ဆေးမှု — ဦးစွာ အသံဖွင့်နားထောင်ပြီးမှ အဖြေရွေးချယ်ခွင့် ပွင့်ပါမည် (Audio First)။
          </span>
          {onPlayAudioFirst && (
            <button
              type="button"
              onClick={onPlayAudioFirst}
              className="px-3.5 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-semibold font-myanmar shrink-0 cursor-pointer hover:brightness-95 transition"
            >
              ▶ အသံဖွင့်နားထောင်မည်
            </button>
          )}
        </div>
      )}

      {q.choices && q.choices.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
          {options.map((opt, i) => {
            const isSelected = selectedOption?.id === opt.id;
            const isCorrectTile = Boolean(
              feedback && (opt.text === q.answer || (isSelected && feedback.isCorrect))
            );
            const isWrongSelectedTile = Boolean(
              feedback && isSelected && !feedback.isCorrect
            );

            let tileClass =
              'bg-card border-border border-b-[var(--border-strong)] text-foreground hover:bg-[var(--surface-subtle)] hover:border-[var(--border-strong)] shadow-2xs';
            if (audioFirstLocked && !feedback) {
              tileClass =
                'bg-[var(--surface-subtle)] border-border text-muted-foreground opacity-55 cursor-not-allowed';
            } else if (isCorrectTile) {
              tileClass =
                'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] border-b-emerald-600 text-[var(--tone-emerald-fg)] ring-1 ring-emerald-500/25 shadow-2xs';
            } else if (isWrongSelectedTile) {
              tileClass =
                'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] border-b-rose-600 text-[var(--tone-rose-fg)] shadow-2xs';
            } else if (feedback) {
              tileClass =
                'bg-[var(--surface-subtle)] border-border text-muted-foreground opacity-60';
            } else if (isSelected) {
              tileClass =
                'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] border-b-indigo-600 text-[var(--tone-indigo-fg)] ring-1 ring-indigo-500/30 shadow-xs';
            }

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => !feedback && !audioFirstLocked && onSelectOption(opt)}
                disabled={Boolean(feedback) || audioFirstLocked}
                className={`min-h-[72px] sm:min-h-[80px] p-3.5 sm:p-4 rounded-2xl border border-b-[3px] text-left text-xs font-medium transition-all flex items-center justify-between gap-2 cursor-pointer active:translate-y-[1px] active:border-b-2 disabled:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${tileClass}`}
              >
                <span className="flex items-center min-w-0">
                  <kbd
                    className={`w-6 h-6 rounded-lg border text-[11px] flex items-center justify-center mr-2.5 font-mono font-bold shrink-0 ${
                      isSelected && !feedback
                        ? 'bg-primary border-primary text-primary-foreground'
                        : isCorrectTile
                        ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                        : isWrongSelectedTile
                        ? 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'
                        : 'bg-[var(--surface-subtle)] border-border text-muted-foreground'
                    }`}
                  >
                    {i + 1}
                  </kbd>
                  <span className="font-japanese text-sm leading-relaxed break-words">
                    {opt.text}
                  </span>
                </span>
                {isCorrectTile && <Check className="w-4 h-4 shrink-0" />}
                {isWrongSelectedTile && <X className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}
        </div>
      ) : (
        /* Typed Recall input with romaji -> kana assistance */
        <div className="space-y-2">
          <input
            type="text"
            aria-label="Type Japanese answer"
            value={userTypedInput}
            onChange={(e) => onTypedInputChange(e.target.value)}
            placeholder="ဂျပန်ဘာသာဖြင့် ရိုက်ထည့်ပါ (Romaji ရိုက်လျှင် Kana သို့ ပြောင်းလဲပေးပါမည်)..."
            disabled={Boolean(feedback)}
            autoFocus
            className="w-full bg-[var(--surface-subtle)] border border-border rounded-2xl px-4 py-3.5 text-sm text-foreground font-japanese focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary shadow-2xs"
          />
          <span className="text-[10px] text-muted-foreground block font-myanmar leading-relaxed">
            အကြံပြုချက်: Romaji တိုက်ရိုက်ရိုက်နိုင်ပါသည် (ဥပမာ &quot;watashi&quot; -&gt; &quot;わたし&quot;)။
          </span>
        </div>
      )}

      {/* Hint option if guided practice */}
      {currentStage === 6 && !usedHint && !feedback && (
        <button
          type="button"
          onClick={onShowHint}
          className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition cursor-pointer font-myanmar"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>အရိပ်အမြွက် ကြည့်မည် (အမှတ်လျော့နိုင်ပါသည်)</span>
        </button>
      )}
      {usedHint && (q.hintMy || q.hint || q.explanationMy) && (
        <m.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs text-[var(--tone-amber-fg)] bg-[var(--tone-amber-bg)] p-3.5 rounded-xl border border-[var(--tone-amber-border)] font-myanmar leading-relaxed"
        >
          {q.hintMy || (q.hint ? `အရိပ်အမြွက်: ${q.hint}` : q.explanationMy || q.explanation)}
        </m.div>
      )}

      {/* Matching Learner Trap Warning Card (言わない!) */}
      {matchingTrap && (
        <div className="bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] rounded-2xl p-3.5 space-y-1.5 text-xs font-myanmar">
          <div className="flex items-center justify-between text-[var(--tone-amber-fg)] font-bold">
            <span className="flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>⚠️ သတိပြုရန် (Common Learner Trap / 言わない!)</span>
            </span>
            <button
              type="button"
              onClick={onOpenMistakesRef}
              className="text-[11px] text-[var(--tone-amber-fg)] hover:underline font-mono flex items-center gap-0.5 cursor-pointer"
            >
              <span>Rule</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="text-foreground font-medium leading-relaxed py-0.5">
            {matchingTrap.warningBurmese}
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed py-0.5">
            {matchingTrap.detailedExplanationMy}
          </p>
        </div>
      )}

      {/* Submit / Docked Full-Width Feedback Bar */}
      <AnimatePresence mode="wait">
        {!feedback ? (
          <div key="check-cta" className="pt-2">
            <button
              type="button"
              onClick={onCheckAnswer}
              disabled={audioFirstLocked || (q.choices && q.choices.length > 0 ? !selectedOption : !userTypedInput.trim())}
              className="w-full py-3.5 rounded-2xl bg-primary hover:brightness-95 disabled:opacity-40 text-primary-foreground font-semibold text-xs tracking-wide transition border border-b-[3px] border-black/20 active:translate-y-[1px] active:border-b-2 shadow-2xs cursor-pointer font-myanmar flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>အဖြေစစ်ဆေးမည် (Check)</span>
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-white">
                {submitBadge}
              </kbd>
            </button>
          </div>
        ) : (
          <m.div
            key="docked-feedback-bar"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`-mx-6 -mb-6 sm:-mx-8 sm:-mb-8 mt-4 px-6 sm:px-8 py-4 sm:py-5 border-t rounded-b-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              feedback.isCorrect
                ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                : 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'
            }`}
          >
            <div className="space-y-1 min-w-0 flex-1">
              <div className="font-bold flex items-center gap-2 text-sm font-myanmar">
                {feedback.isCorrect ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" />
                    <span>အဖြေမှန် (Correct!)</span>
                  </>
                ) : (
                  <>
                    <X className="w-4 h-4 shrink-0" />
                    <span>အဖြေမှား (အဖြေမှန်: {q.answer})</span>
                  </>
                )}
              </div>
              <p className="text-xs leading-relaxed font-myanmar py-0.5 text-foreground">
                {q.explanationMy || feedback.explanation}
              </p>
            </div>

            <Button
              type="button"
              data-testid="exercise-next-btn"
              variant={feedback.isCorrect ? 'primary' : 'urgent'}
              size="md"
              onClick={onNextQuestion}
              className="shrink-0 w-full sm:w-auto font-myanmar"
            >
              <span>
                {currentStage === 9 ? stage9NextLabel : 'နောက်မေးခွန်းသို့ (Next) →'}
              </span>
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-white">
                {nextBadge}
              </kbd>
            </Button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
};
