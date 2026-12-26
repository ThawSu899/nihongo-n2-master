import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as wanakana from 'wanakana';
import {
  HelpCircle,
  CornerDownLeft,
  CheckCircle2,
  XCircle,
  Eye,
  Flame,
} from 'lucide-react';
import { SRSCard, SRSRating } from '../../domain/models/types';
import { isLeechCard, getCardEaseFactor } from '../../domain/srs/srs-scheduler';
import { NuanceInterceptor, NuanceCheckResult } from '../../domain/srs/nuance-interceptor';
import { NuanceWarningBanner } from './NuanceWarningBanner';
import { InteractiveKanjiText } from './InteractiveKanjiText';
import { PaperCard } from './ui/PaperCard';
import { StatusBadge } from './ui/StatusBadge';

export interface ClozeSentenceCardProps {
  card: SRSCard;
  englishTranslation?: string;
  meaningMyanmar?: string;
  onRate: (rating: SRSRating) => void;
  onInspectKanji?: (char: string, contextText: string) => void;
  onAudioPlay?: (text: string) => void;
}

export const ClozeSentenceCard: React.FC<ClozeSentenceCardProps> = ({
  card,
  englishTranslation = card.meaning,
  meaningMyanmar = (card as any).meaningMyanmar,
  onRate,
  onInspectKanji,
  onAudioPlay,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [nuanceWarning, setNuanceWarning] = useState<NuanceCheckResult | null>(null);
  const [isEvaluated, setIsEvaluated] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const focusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Target grammar pattern to formulate
  const targetPattern = (card.reading || card.prompt).trim();
  const rawSentence = card.exampleSentence || `${card.prompt}を使います。`;

  // Parse sentence into prefix and suffix around target pattern or blank
  const [prefix, suffix] = React.useMemo(() => {
    if (rawSentence.includes('____')) {
      const parts = rawSentence.split('____');
      return [parts[0] || '', parts[1] || ''];
    }
    if (rawSentence.includes(targetPattern)) {
      const parts = rawSentence.split(targetPattern);
      return [parts[0] || '', parts.slice(1).join(targetPattern) || ''];
    }
    return [rawSentence, ''];
  }, [rawSentence, targetPattern]);

  // Focus input on mount or card change
  useEffect(() => {
    setInputVal('');
    setShowHint(false);
    setNuanceWarning(null);
    setIsEvaluated(false);
    setIsCorrect(false);
    if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    focusTimerRef.current = setTimeout(() => {
      inputRef.current?.focus();
      focusTimerRef.current = null;
    }, 80);
    return () => {
      if (focusTimerRef.current) {
        clearTimeout(focusTimerRef.current);
        focusTimerRef.current = null;
      }
    };
  }, [card.id]);

  // Handle typing with Wanakana auto-conversion
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const kana = wanakana.toHiragana(raw, { IMEMode: true });
    setInputVal(kana);
    if (nuanceWarning) {
      setNuanceWarning(null);
    }
  };

  // Submit and evaluate cloze input
  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputVal.trim() || isEvaluated) return;

    const check = NuanceInterceptor.inspect(inputVal, targetPattern);

    if (check.status === 'exact_match') {
      setIsEvaluated(true);
      setIsCorrect(true);
      setNuanceWarning(null);
      if (onAudioPlay) {
        onAudioPlay(rawSentence.replace('____', targetPattern));
      }
    } else if (check.status === 'synonym_warning') {
      setNuanceWarning(check);
    } else {
      setIsEvaluated(true);
      setIsCorrect(false);
      setNuanceWarning(null);
    }
  };

  // Reveal answer manually
  const handleReveal = () => {
    setIsEvaluated(true);
    setIsCorrect(false);
  };

  const cardAccent =
    isEvaluated && isCorrect
      ? 'emerald'
      : isEvaluated && !isCorrect
      ? 'rose'
      : nuanceWarning
      ? 'amber'
      : 'indigo';

  return (
    <div className="w-full space-y-4">
      {/* Cloze Container with Stone & Paper Styling */}
      <PaperCard
        key={card.id}
        variant="default"
        radius="3xl"
        padding="lg"
        accent={cardAccent}
        className={`min-h-[340px] flex flex-col justify-between text-center transition-colors ${
          isEvaluated && isCorrect
            ? 'border-[var(--tone-emerald-border)]'
            : isEvaluated && !isCorrect
            ? 'border-[var(--tone-rose-border)]'
            : nuanceWarning
            ? 'border-[var(--tone-amber-border)]'
            : ''
        }`}
      >
        {/* Header Metadata */}
        <div className="flex items-center justify-between text-[10px] font-mono flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge tone="indigo" size="xs" uppercase className="font-bold tracking-wider">
              Cloze Active Recall
            </StatusBadge>
            <StatusBadge tone="neutral" size="xs">
              {card.facet || 'grammar'}
            </StatusBadge>
            {isLeechCard(card) && (
              <StatusBadge
                tone="rose"
                size="xs"
                icon={<Flame className="w-2.5 h-2.5" />}
                title="Leech & Weak Item: lapses >= 2 or easeFactor <= 1.6"
                className="font-mono font-bold"
              >
                Leech Badge (Lapses: {card.lapses} · EF: {getCardEaseFactor(card).toFixed(2)})
              </StatusBadge>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowHint(!showHint)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--surface-subtle)] hover:bg-muted border border-border text-muted-foreground hover:text-foreground transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <HelpCircle className="w-3.5 h-3.5 text-primary" />
            <span>{showHint ? 'Hide Hint' : 'Nuance Hint'}</span>
          </button>
        </div>

        {/* Center Prompt: Japanese Sentence with Cloze Blank */}
        <div className="my-auto py-6 space-y-5">
          <div className="text-xl sm:text-2xl md:text-3xl font-bold font-japanese text-foreground tracking-tight leading-relaxed break-words">
            {onInspectKanji ? (
              <InteractiveKanjiText
                text={prefix}
                sentenceContext={rawSentence}
                onInspectKanji={onInspectKanji}
              />
            ) : (
              <span>{prefix}</span>
            )}

            {/* Cloze Slot */}
            <span className="inline-block mx-2 px-3.5 py-1 rounded-xl bg-[var(--tone-indigo-bg)] border-2 border-primary text-[var(--tone-indigo-fg)] font-mono shadow-2xs min-w-[120px] align-middle">
              {isEvaluated ? (
                <span className={isCorrect ? 'text-[var(--tone-emerald-fg)] font-bold' : 'text-[var(--tone-rose-fg)] font-bold'}>
                  {targetPattern}
                </span>
              ) : (
                <span>{inputVal || '____'}</span>
              )}
            </span>

            {onInspectKanji ? (
              <InteractiveKanjiText
                text={suffix}
                sentenceContext={rawSentence}
                onInspectKanji={onInspectKanji}
              />
            ) : (
              <span>{suffix}</span>
            )}
          </div>

          {/* Form input for typing cloze text */}
          {!isEvaluated ? (
            <form onSubmit={handleSubmit} className="max-w-md mx-auto pt-2">
              <div className="relative">
                <input
                  ref={inputRef}
                  type="text"
                  aria-label="Type grammar pattern in hiragana"
                  value={inputVal}
                  onChange={handleInputChange}
                  placeholder="文法パターンをひらがなで入力..."
                  className="w-full bg-[var(--surface-subtle)] border border-border focus:border-primary rounded-2xl pl-3.5 pr-12 py-3 text-left sm:text-center text-sm sm:text-lg font-japanese text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all font-semibold shadow-2xs"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck="false"
                />
                <button
                  type="submit"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground transition active:scale-95 cursor-pointer shadow-2xs"
                  title="Submit Answer"
                  aria-label="Submit Answer"
                >
                  <CornerDownLeft className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3 pt-3">
              {isCorrect ? (
                <StatusBadge tone="emerald" size="md" icon={<CheckCircle2 className="w-4 h-4" />} className="font-mono font-semibold">
                  အဖြေမှန် (Correct) • 正解
                </StatusBadge>
              ) : (
                <StatusBadge tone="rose" size="md" icon={<XCircle className="w-4 h-4" />} className="font-mono font-semibold">
                  အဖြေမှန် (Expected): {targetPattern}
                </StatusBadge>
              )}

              <div className="text-sm sm:text-base font-semibold text-foreground font-myanmar leading-relaxed py-0.5">
                {meaningMyanmar || englishTranslation || card.meaning}
              </div>
            </div>
          )}

          {/* Nuance Warning Interceptor Banner */}
          <AnimatePresence>
            {nuanceWarning && (
              <NuanceWarningBanner
                enteredSynonym={nuanceWarning.entered}
                expectedTarget={nuanceWarning.target}
                nuanceMessage={nuanceWarning.warningMessageEn || ''}
                nuanceMessageMy={nuanceWarning.warningMessageMy}
                warningMessageEn={nuanceWarning.warningMessageEn || ''}
                warningMessageMy={nuanceWarning.warningMessageMy}
                conjugationNote={nuanceWarning.conjugationNote}
                onRetry={() => {
                  setInputVal('');
                  setNuanceWarning(null);
                  inputRef.current?.focus();
                }}
              />
            )}
          </AnimatePresence>

          {/* Progressive Hint Drawer */}
          <AnimatePresence>
            {showHint && !isEvaluated && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-[var(--surface-subtle)] border border-border rounded-2xl p-3.5 text-xs text-foreground space-y-1.5 max-w-md mx-auto shadow-2xs"
              >
                <span className="font-mono text-[10px] uppercase text-[var(--tone-indigo-fg)] font-bold block">
                  Grammar Nuance Clue:
                </span>
                <p className="text-muted-foreground italic font-myanmar leading-relaxed py-0.5">
                  &ldquo;{meaningMyanmar || englishTranslation}&rdquo;
                </p>
                {card.facet && (
                  <p className="text-[11px] text-muted-foreground font-mono">Facet: {card.facet}</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Card Footer Controls / Docked Full-Width Feedback Bar */}
        {!isEvaluated ? (
          <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground pt-3 border-t border-border flex-wrap gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-myanmar text-muted-foreground leading-relaxed">
                ဟီရဂနဖြင့် ရိုက်ထည့်ပါ • Enter ခေါက်၍ အတည်ပြုပါ
              </span>
              <span className="text-muted-foreground hidden sm:inline" aria-hidden="true">•</span>
              <span className="font-myanmar text-muted-foreground hidden sm:inline leading-relaxed">
                Space Bar နှိပ်၍ Flashcard သို့ ပြောင်းနိုင်သည်
              </span>
            </div>
            <button
              type="button"
              onClick={handleReveal}
              className="flex items-center gap-1 text-muted-foreground hover:text-[var(--tone-rose-fg)] transition cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md px-1"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Give Up / Reveal</span>
            </button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`-mx-6 -mb-6 sm:-mx-8 sm:-mb-8 mt-4 px-6 sm:px-8 py-4 border-t rounded-b-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left ${
              isCorrect
                ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                : 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold font-mono">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>အဖြေမှန် (Correct) • 正解</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>အဖြေမှန် (Expected): {targetPattern}</span>
                </>
              )}
            </div>
            <span className="text-[11px] font-sans text-foreground/85">
              Rate your recall difficulty below to advance the FSRS schedule
            </span>
          </motion.div>
        )}
      </PaperCard>

      {/* Post-evaluation Tactile Rating Controls with Stone & Paper Contrast Parity */}
      {isEvaluated && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-2"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => onRate('again')}
              className="min-h-[64px] py-3 px-3 rounded-2xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] border-b-[3px] border-b-rose-500 hover:brightness-95 text-[var(--tone-rose-fg)] font-semibold text-xs transition-all shadow-2xs flex flex-col items-center justify-center cursor-pointer active:translate-y-[1px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex items-center gap-1.5">
                <span>Again</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-card border border-[var(--tone-rose-border)] font-mono font-normal">
                  1
                </span>
              </span>
              <span className="text-[10px] opacity-85 font-normal mt-1">&lt; 10m</span>
            </button>

            <button
              type="button"
              onClick={() => onRate('hard')}
              className="min-h-[64px] py-3 px-3 rounded-2xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] border-b-[3px] border-b-amber-500 hover:brightness-95 text-[var(--tone-amber-fg)] font-semibold text-xs transition-all shadow-2xs flex flex-col items-center justify-center cursor-pointer active:translate-y-[1px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex items-center gap-1.5">
                <span>Hard</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-card border border-[var(--tone-amber-border)] font-mono font-normal">
                  2
                </span>
              </span>
              <span className="text-[10px] opacity-85 font-normal mt-1">~1.2x</span>
            </button>

            <button
              type="button"
              onClick={() => onRate('good')}
              className="min-h-[64px] py-3 px-3 rounded-2xl bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] border-b-[3px] border-b-emerald-600 hover:brightness-95 text-[var(--tone-emerald-fg)] font-semibold text-xs transition-all shadow-2xs flex flex-col items-center justify-center cursor-pointer active:translate-y-[1px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex items-center gap-1.5">
                <span>Good</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-card border border-[var(--tone-emerald-border)] font-mono font-normal">
                  3
                </span>
              </span>
              <span className="text-[10px] opacity-85 font-normal mt-1">~2.5x</span>
            </button>

            <button
              type="button"
              onClick={() => onRate('easy')}
              className="min-h-[64px] py-3 px-3 rounded-2xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] border-b-[3px] border-b-indigo-600 hover:brightness-95 text-[var(--tone-indigo-fg)] font-semibold text-xs transition-all shadow-2xs flex flex-col items-center justify-center cursor-pointer active:translate-y-[1px] active:border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex items-center gap-1.5">
                <span>Easy</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-card border border-[var(--tone-indigo-border)] font-mono font-normal">
                  4
                </span>
              </span>
              <span className="text-[10px] opacity-85 font-normal mt-1">&gt; 3.0x</span>
            </button>
          </div>
          <p className="text-[10px] text-center text-muted-foreground font-mono">
            Press numeric keys [1], [2], [3], [4] on your keyboard
          </p>
        </motion.div>
      )}
    </div>
  );
};
