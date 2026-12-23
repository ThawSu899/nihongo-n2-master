import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
  Zap,
} from 'lucide-react';
import { Vocabulary } from '../../domain/models/types';
import { PitchAccentVisualizer } from './PitchAccentVisualizer';
import { ActiveRecallMaskState } from './ActiveRecallMaskingBar';
import { PaperCard } from './ui/PaperCard';
import { StatusBadge } from './ui/StatusBadge';
import { Button } from './ui/Button';
import { ProgressBar } from './ui/ProgressBar';
import { EmptyStateCard } from './ui/EmptyStateCard';
import { LoadingState } from './ui/LoadingState';

export interface LevelBulkVocabQuizItem {
  vocab: Vocabulary;
  correctAnswer: string;
  options: string[];
}

interface LevelBulkVocabSectionProps {
  selectedLevel: 'N5' | 'N4' | 'N3' | 'N2';
  loading: boolean;
  words: Vocabulary[];
  filteredWords: Vocabulary[];
  displayedWords: Vocabulary[];
  displayCount: number;
  searchQuery: string;
  studyMode: 'list' | 'drill' | 'quiz';
  drillIndex: number;
  isRevealed: boolean;
  isShuffled: boolean;
  drillDeck: Vocabulary[];
  currentDrillWord: Vocabulary | undefined;
  quizQuestions: LevelBulkVocabQuizItem[];
  quizCurrentIndex: number;
  quizScore: number;
  quizSelectedOption: string | null;
  isQuizSubmitted: boolean;
  isQuizCompleted: boolean;
  currentQuizQ: LevelBulkVocabQuizItem | undefined;
  isPlaying: boolean;
  currentPlayingText: string | null;
  maskState: ActiveRecallMaskState;
  revealedItems: Record<string, { furigana?: boolean; burmese?: boolean; kanji?: boolean }>;
  getBurmeseMeaning: (v: Vocabulary) => string;
  onClearSearch: () => void;
  onSetStudyMode: (mode: 'list' | 'drill' | 'quiz') => void;
  onStartNewQuiz: (pool: Vocabulary[]) => void;
  onSelectQuizOption: (option: string) => void;
  onNextQuizQuestion: () => void;
  onTogglePlay: (vocab: Vocabulary) => void;
  onToggleShuffle: () => void;
  onResetDrillIndex: () => void;
  onToggleReveal: () => void;
  onOpenReveal: () => void;
  onPrevDrill: () => void;
  onNextDrill: () => void;
  onHardLapseDrill: () => void;
  onToggleRevealItem: (id: string, field: 'furigana' | 'burmese' | 'kanji') => void;
  onLoadMore: () => void;
  onSendToSrs?: (items: Vocabulary[]) => void;
}

/**
 * Renders the Vocabulary tab inside LevelBulkStudyScreen across List Grid, Flashcard Drill, and Quiz modes.
 */
export const LevelBulkVocabSection: React.FC<LevelBulkVocabSectionProps> = ({
  selectedLevel,
  loading,
  words,
  filteredWords,
  displayedWords,
  displayCount,
  searchQuery,
  studyMode,
  drillIndex,
  isRevealed,
  isShuffled,
  drillDeck,
  currentDrillWord,
  quizQuestions,
  quizCurrentIndex,
  quizScore,
  quizSelectedOption,
  isQuizSubmitted,
  isQuizCompleted,
  currentQuizQ,
  isPlaying,
  currentPlayingText,
  maskState,
  revealedItems,
  getBurmeseMeaning,
  onClearSearch,
  onSetStudyMode,
  onStartNewQuiz,
  onSelectQuizOption,
  onNextQuizQuestion,
  onTogglePlay,
  onToggleShuffle,
  onResetDrillIndex,
  onToggleReveal,
  onOpenReveal,
  onPrevDrill,
  onNextDrill,
  onHardLapseDrill,
  onToggleRevealItem,
  onLoadMore,
  onSendToSrs,
}) => {
  if (loading) {
    return (
      <LoadingState
        size="lg"
        className="p-16"
        label={`Loading JLPT ${selectedLevel} comprehensive vocabulary deck...`}
        labelClassName="text-xs text-muted-foreground font-mono"
      />
    );
  }

  if (filteredWords.length === 0) {
    return (
      <EmptyStateCard
        icon={<Sparkles className="w-6 h-6" />}
        title="No matching vocabulary found"
        description={`Try adjusting your search query or clear the filter to view all ${selectedLevel} words.`}
        action={
          searchQuery ? (
            <Button variant="secondary" size="sm" onClick={onClearSearch}>
              Clear Search Query
            </Button>
          ) : undefined
        }
      />
    );
  }

  if (studyMode === 'quiz') {
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        {isQuizCompleted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
          >
            <PaperCard accent="amber" padding="lg" radius="3xl" className="text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] flex items-center justify-center mx-auto text-[var(--tone-amber-fg)] shadow-2xs">
                <Trophy className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <StatusBadge tone="amber" size="md" uppercase className="font-mono font-semibold">
                  JLPT {selectedLevel} Quiz Completed
                </StatusBadge>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight font-myanmar pt-1">
                  စစ်ဆေးမှု ပြီးဆုံးပါပြီ!
                </h2>
                <p className="text-xs text-muted-foreground font-myanmar leading-relaxed">
                  {quizScore >= 8
                    ? 'ဂုဏ်ယူပါတယ်! ထူးချွန်စွာ အောင်မြင်ပါသည် 🌟'
                    : quizScore >= 5
                    ? 'ကောင်းမွန်သော ကြိုးစားမှုဖြစ်သည်! ဆက်လက်လေ့ကျင့်ပါ 💪'
                    : 'နောက်တစ်ကြိမ် ပြန်လည်လေ့ကျင့်ကြည့်ပါ 📖'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                <div className="bg-[var(--surface-subtle)] border border-border rounded-2xl p-4">
                  <span className="text-xs text-muted-foreground font-sans block">Score / ရမှတ်</span>
                  <span className="text-2xl font-bold font-mono text-foreground tabular-nums">
                    {quizScore} / {quizQuestions.length}
                  </span>
                </div>
                <div className="bg-[var(--surface-subtle)] border border-border rounded-2xl p-4">
                  <span className="text-xs text-muted-foreground font-sans block">Accuracy / တိကျမှု</span>
                  <span className="text-2xl font-bold font-mono text-[var(--tone-emerald-fg)] tabular-nums">
                    {quizQuestions.length > 0 ? Math.round((quizScore / quizQuestions.length) * 100) : 0}%
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onStartNewQuiz(filteredWords.length > 0 ? filteredWords : words)}
                  leftIcon={<RotateCcw className="w-4 h-4" />}
                >
                  <span className="font-myanmar">🔄 ပြန်လည်ဖြေဆိုမည် (Retry)</span>
                </Button>
                <Button variant="secondary" size="sm" onClick={() => onSetStudyMode('list')}>
                  <span className="font-myanmar">📜 စာရင်းကြည့်မည် (List View)</span>
                </Button>
                <Button variant="secondary" size="sm" onClick={() => onSetStudyMode('drill')}>
                  <span className="font-myanmar">🎴 Flashcard လေ့ကျင့်မည်</span>
                </Button>
              </div>
            </PaperCard>
          </motion.div>
        ) : currentQuizQ ? (
          <div className="space-y-4">
            <PaperCard padding="sm" className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-foreground font-semibold flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-primary" />
                  <span className="tabular-nums">Question {quizCurrentIndex + 1} / {quizQuestions.length}</span>
                </span>
                <span className="text-muted-foreground tabular-nums">
                  Score: <strong className="text-[var(--tone-emerald-fg)] font-bold">{quizScore}</strong> / {quizCurrentIndex + (isQuizSubmitted ? 1 : 0)}
                </span>
              </div>

              <ProgressBar
                value={quizCurrentIndex + (isQuizSubmitted ? 1 : 0)}
                max={quizQuestions.length}
                size="xs"
                tone="indigo"
              />
            </PaperCard>

            <motion.div
              key={currentQuizQ.vocab.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <PaperCard padding="lg" radius="3xl" className="text-center space-y-4">
                <div className="flex items-center justify-between">
                  <StatusBadge tone="indigo" size="xs" className="font-mono font-bold">
                    JLPT {selectedLevel}
                  </StatusBadge>
                  <StatusBadge tone="neutral" size="xs" uppercase className="font-mono">
                    {currentQuizQ.vocab.pos || 'vocabulary'}
                  </StatusBadge>
                </div>

                <div className="py-2 space-y-2">
                  <h2 className="font-japanese text-4xl sm:text-5xl font-extrabold text-foreground tracking-tight">
                    {currentQuizQ.vocab.ja}
                  </h2>

                  {isQuizSubmitted && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="space-y-2 pt-1"
                    >
                      <div>
                        <span className="text-[var(--tone-indigo-fg)] font-japanese text-lg font-bold bg-[var(--tone-indigo-bg)] px-4 py-1 rounded-full border border-[var(--tone-indigo-border)] inline-block">
                          【{currentQuizQ.vocab.kana}】
                        </span>
                      </div>

                      {currentQuizQ.vocab.pitchPattern && currentQuizQ.vocab.dropIndex !== undefined && (
                        <div className="flex justify-center py-1">
                          <PitchAccentVisualizer
                            text={currentQuizQ.vocab.kana || currentQuizQ.vocab.ja}
                            pattern={currentQuizQ.vocab.pitchPattern}
                            dropIndex={currentQuizQ.vocab.dropIndex}
                            compact={true}
                            showBadge={true}
                            showContour={true}
                          />
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => onTogglePlay(currentQuizQ.vocab)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer flex items-center space-x-1.5 ${
                      isPlaying &&
                      (currentPlayingText === currentQuizQ.vocab.ja ||
                        currentPlayingText === currentQuizQ.vocab.kana)
                        ? 'bg-primary text-primary-foreground shadow-sm animate-pulse'
                        : 'bg-[var(--surface-subtle)] hover:bg-muted text-foreground border border-border'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Pronounce</span>
                    <kbd className="text-[10px] px-1.5 py-0.2 rounded bg-card border border-border font-mono text-muted-foreground">
                      R
                    </kbd>
                  </button>
                </div>
              </PaperCard>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQuizQ.options.map((option, optIdx) => {
                const isSelected = quizSelectedOption === option;
                const isCorrect = option === currentQuizQ.correctAnswer;

                let optionStyle =
                  'bg-card hover:bg-[var(--surface-subtle)] hover:border-[var(--border-strong)] border-border text-foreground cursor-pointer shadow-2xs';

                if (isQuizSubmitted) {
                  if (isCorrect) {
                    optionStyle =
                      'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] font-bold shadow-2xs';
                  } else if (isSelected) {
                    optionStyle =
                      'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] shadow-2xs';
                  } else {
                    optionStyle = 'bg-[var(--surface-subtle)] border-border text-muted-foreground opacity-60';
                  }
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={isQuizSubmitted}
                    onClick={() => onSelectQuizOption(option)}
                    className={`p-4 rounded-2xl border transition text-left flex items-center justify-between gap-2.5 ${optionStyle}`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-[var(--surface-subtle)] border border-border flex items-center justify-center font-mono text-xs text-muted-foreground shrink-0">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <p className="font-myanmar text-sm sm:text-base font-medium leading-[1.68] py-0.5 break-words">
                        {option}
                      </p>
                    </div>

                    {isQuizSubmitted && isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-[var(--tone-emerald-fg)] shrink-0" />
                    )}
                    {isQuizSubmitted && isSelected && !isCorrect && (
                      <XCircle className="w-5 h-5 text-[var(--tone-rose-fg)] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {isQuizSubmitted && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3 pt-2"
              >
                <div
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-3 flex-wrap ${
                    quizSelectedOption === currentQuizQ.correctAnswer
                      ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                      : 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'
                  }`}
                >
                  <div className="text-xs font-sans">
                    {quizSelectedOption === currentQuizQ.correctAnswer ? (
                      <span className="font-bold flex items-center gap-1.5 font-myanmar">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>🎉 မှန်ကန်ပါသည်! (Correct!)</span>
                      </span>
                    ) : (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 font-bold font-myanmar">
                          <XCircle className="w-4 h-4" />
                          <span>❌ မှားယွင်းပါသည်။</span>
                        </div>
                        <p className="font-myanmar text-xs">
                          အဖြေမှန်: {currentQuizQ.correctAnswer}
                        </p>
                        <StatusBadge tone="rose" size="xs" className="font-mono mt-1">
                          👻 Ghost Card ထဲသို့ ထည့်သွင်းပြီး
                        </StatusBadge>
                      </div>
                    )}
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={onNextQuizQuestion}
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    {quizCurrentIndex < quizQuestions.length - 1 ? 'Next Question' : 'View Results'}
                  </Button>
                </div>
              </motion.div>
            )}

            <div className="text-center text-[11px] font-mono text-muted-foreground pt-1">
              Shortcuts: <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] border border-border">1</kbd>–<kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] border border-border">4</kbd> Pick Option • <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] border border-border">Space</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] border border-border">Enter</kbd> Next Question • <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] border border-border">R</kbd> Pronounce
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  if (studyMode === 'drill') {
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <PaperCard padding="sm" className="space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-foreground font-semibold flex items-center gap-1.5">
              <span className="tabular-nums">Card {drillIndex + 1} / {drillDeck.length}</span>
              {isShuffled && (
                <StatusBadge tone="amber" size="xs" className="font-mono">
                  Shuffled 🔀
                </StatusBadge>
              )}
            </span>
            <div className="flex items-center space-x-2">
              <span className="hidden sm:inline text-[10px] font-mono text-muted-foreground">
                Space · ←/→ · R
              </span>
              <Button
                variant={isShuffled ? 'tint-amber' : 'secondary'}
                size="xs"
                onClick={onToggleShuffle}
                leftIcon={<Shuffle className="w-3.5 h-3.5" />}
                title="Randomize card sequence"
              >
                {isShuffled ? 'Shuffled' : 'Shuffle (မွှေမည်)'}
              </Button>
              {onSendToSrs && currentDrillWord && (
                <Button
                  type="button"
                  data-testid="bulk-vocab-add-srs-btn"
                  variant="tint-indigo"
                  size="xs"
                  onClick={() => onSendToSrs([currentDrillWord])}
                  leftIcon={<Zap className="w-3.5 h-3.5" />}
                >
                  Send to SRS
                </Button>
              )}
              <Button
                variant="secondary"
                size="xs"
                onClick={onResetDrillIndex}
                title="Reset to first card"
                aria-label="Reset to first card"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          <ProgressBar
            value={drillIndex + 1}
            max={Math.max(1, drillDeck.length)}
            size="xs"
            tone="indigo"
          />
        </PaperCard>

        {currentDrillWord && (
          <div className="perspective-1000" style={{ perspective: 1000 }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={`${currentDrillWord.id}-${isRevealed ? 'revealed' : 'hidden'}`}
                initial={{ opacity: 0, rotateY: isRevealed ? -14 : 14, scale: 0.98 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{ opacity: 0, rotateY: isRevealed ? 14 : -14, scale: 0.98 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                onClick={onToggleReveal}
                className="bg-card border border-border hover:border-[var(--border-strong)] rounded-3xl p-8 sm:p-12 text-center space-y-6 shadow-xs relative overflow-hidden cursor-pointer select-none group min-h-[360px] flex flex-col justify-between"
              >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <StatusBadge tone="indigo" size="xs" className="font-mono font-bold">
                    JLPT {selectedLevel}
                  </StatusBadge>
                  {currentDrillWord.lessonId && (
                    <StatusBadge tone="neutral" size="xs" uppercase className="font-mono">
                      {currentDrillWord.lessonId}
                    </StatusBadge>
                  )}
                </div>
                <StatusBadge tone="neutral" size="xs" uppercase className="font-mono">
                  {currentDrillWord.pos || 'vocabulary'}
                </StatusBadge>
              </div>

              {!isRevealed ? (
                <div className="space-y-4 py-8">
                  <h2 className="font-japanese text-5xl sm:text-6xl font-extrabold text-foreground tracking-tight">
                    {currentDrillWord.ja}
                  </h2>
                  <p className="text-xs text-muted-foreground font-myanmar leading-relaxed">
                    💡 နှိပ်၍ အဖြေကြည့်ပါ (Click or press Space to reveal answer)
                  </p>
                  <div className="pt-2">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenReveal();
                      }}
                      leftIcon={<Eye className="w-4 h-4" />}
                    >
                      <span>Show Answer (အဖြေကြည့်မည်)</span>
                      <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-primary-foreground ml-1">
                        Space
                      </kbd>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5 py-4">
                  <div className="space-y-2">
                    <h2
                      onClick={(e) => {
                        if (maskState.hideKanji) {
                          e.stopPropagation();
                          onToggleRevealItem(currentDrillWord.id, 'kanji');
                        }
                      }}
                      className={`font-japanese text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight transition duration-200 ${
                        maskState.hideKanji && !revealedItems[currentDrillWord.id]?.kanji
                          ? 'filter blur-md select-none cursor-pointer'
                          : ''
                      }`}
                      title={maskState.hideKanji && !revealedItems[currentDrillWord.id]?.kanji ? 'Tap to reveal Kanji' : undefined}
                    >
                      {currentDrillWord.ja}
                    </h2>
                    <div>
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          if (maskState.hideFurigana) {
                            e.stopPropagation();
                            onToggleRevealItem(currentDrillWord.id, 'furigana');
                          }
                        }}
                        onKeyDown={(e) => {
                          if (maskState.hideFurigana && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault();
                            e.stopPropagation();
                            onToggleRevealItem(currentDrillWord.id, 'furigana');
                          }
                        }}
                        className={`text-[var(--tone-indigo-fg)] font-japanese text-xl font-bold bg-[var(--tone-indigo-bg)] px-4 py-1 rounded-full border border-[var(--tone-indigo-border)] inline-block transition duration-200 ${
                          maskState.hideFurigana && !revealedItems[currentDrillWord.id]?.furigana
                            ? 'filter blur-md select-none cursor-pointer'
                            : ''
                        }`}
                        title={maskState.hideFurigana && !revealedItems[currentDrillWord.id]?.furigana ? 'Tap to reveal Furigana' : undefined}
                      >
                        【{currentDrillWord.kana}】
                      </span>
                    </div>
                  </div>

                  {currentDrillWord.pitchPattern && currentDrillWord.dropIndex !== undefined && (
                    <div className="flex justify-center py-1">
                      <PitchAccentVisualizer
                        text={currentDrillWord.kana || currentDrillWord.ja}
                        pattern={currentDrillWord.pitchPattern}
                        dropIndex={currentDrillWord.dropIndex}
                        compact={false}
                        showBadge={true}
                        showContour={true}
                      />
                    </div>
                  )}

                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onTogglePlay(currentDrillWord);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-medium transition cursor-pointer flex items-center space-x-2 ${
                        isPlaying &&
                        (currentPlayingText === currentDrillWord.ja ||
                          currentPlayingText === currentQuizQ?.vocab.kana ||
                          currentPlayingText === currentDrillWord.kana)
                          ? 'bg-primary text-primary-foreground shadow-sm animate-pulse'
                          : 'bg-[var(--surface-subtle)] hover:bg-muted text-foreground border border-border'
                      }`}
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>Replay Audio</span>
                      <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-card border border-border font-mono text-muted-foreground">
                        R
                      </kbd>
                    </button>
                  </div>

                  <div className="pt-4 border-t border-border space-y-1.5">
                    <p
                      onClick={(e) => {
                        if (maskState.hideBurmese) {
                          e.stopPropagation();
                          onToggleRevealItem(currentDrillWord.id, 'burmese');
                        }
                      }}
                      className={`font-myanmar text-[var(--tone-emerald-fg)] text-xl font-bold leading-relaxed py-0.5 transition duration-200 ${
                        maskState.hideBurmese && !revealedItems[currentDrillWord.id]?.burmese
                          ? 'filter blur-md select-none cursor-pointer'
                          : ''
                      }`}
                      title={maskState.hideBurmese && !revealedItems[currentDrillWord.id]?.burmese ? 'Tap to reveal Burmese' : undefined}
                    >
                      {getBurmeseMeaning(currentDrillWord)}
                    </p>
                    {currentDrillWord.en && (
                      <p className="text-muted-foreground text-xs sm:text-sm font-sans leading-normal">
                        {currentDrillWord.en}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="text-[11px] font-mono text-muted-foreground pt-2 border-t border-border flex items-center justify-between">
                <span>{isRevealed ? 'Answer revealed' : 'Card hidden'}</span>
                <span>Click card to {isRevealed ? 'hide' : 'flip'}</span>
              </div>
            </motion.div>
          </AnimatePresence>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button
            variant="secondary"
            size="md"
            onClick={onPrevDrill}
            disabled={drillIndex === 0}
            leftIcon={<ChevronLeft className="w-4 h-4" />}
          >
            <span>Previous (ရှေ့သို့)</span>
            <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] border border-border font-mono text-muted-foreground hidden sm:inline">
              ←
            </kbd>
          </Button>

          <Button
            variant="secondary"
            size="md"
            onClick={onToggleReveal}
            leftIcon={isRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          >
            {isRevealed ? 'Hide (ဝှက်မည်)' : 'Flip (လှန်မည်)'}
          </Button>

          <Button
            variant="tint-amber"
            size="md"
            onClick={onHardLapseDrill}
            leftIcon={<AlertTriangle className="w-4 h-4" />}
            title="Mark as hard, push to Quarantine engine, and review again later in this session"
          >
            <span className="font-myanmar">ခက်ခဲသည် / မမှတ်မိပါ (Hard)</span>
            <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-card border border-[var(--tone-amber-border)] font-mono hidden sm:inline">
              H
            </kbd>
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={onNextDrill}
            disabled={drillIndex >= drillDeck.length - 1}
            rightIcon={<ChevronRight className="w-4 h-4" />}
          >
            <span>Next (နောက်သို့)</span>
            <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-primary-foreground hidden sm:inline">
              →
            </kbd>
          </Button>
        </div>

        <div className="text-center text-[11px] font-mono text-muted-foreground pt-2">
          Shortcuts: <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] border border-border">Space</kbd> Flip / Reveal • <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] border border-border">←</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] border border-border">→</kbd> Prev / Next • <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] border border-border">H</kbd> Hard / Lap • <kbd className="px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] border border-border">R</kbd> Pronounce
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayedWords.map((v) => {
          const burmeseMeaning = getBurmeseMeaning(v);
          const isItemPlaying =
            isPlaying && (currentPlayingText === v.ja || currentPlayingText === v.kana);

          return (
            <PaperCard
              key={v.id}
              padding="sm"
              interactive
              className="flex flex-col justify-between space-y-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-baseline space-x-2 flex-wrap">
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        if (maskState.hideKanji) {
                          e.stopPropagation();
                          onToggleRevealItem(v.id, 'kanji');
                        }
                      }}
                      onKeyDown={(e) => {
                        if (maskState.hideKanji && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault();
                          e.stopPropagation();
                          onToggleRevealItem(v.id, 'kanji');
                        }
                      }}
                      className={`font-japanese text-xl text-foreground font-bold tracking-tight transition duration-200 ${
                        maskState.hideKanji && !revealedItems[v.id]?.kanji
                          ? 'filter blur-md select-none cursor-pointer bg-muted px-2 rounded'
                          : ''
                      }`}
                      title={maskState.hideKanji && !revealedItems[v.id]?.kanji ? 'Tap to reveal Kanji' : undefined}
                    >
                      {v.ja}
                    </span>
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        if (maskState.hideFurigana) {
                          e.stopPropagation();
                          onToggleRevealItem(v.id, 'furigana');
                        }
                      }}
                      onKeyDown={(e) => {
                        if (maskState.hideFurigana && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault();
                          e.stopPropagation();
                          onToggleRevealItem(v.id, 'furigana');
                        }
                      }}
                      className={`text-[var(--tone-indigo-fg)] font-japanese text-sm font-semibold transition duration-200 ${
                        maskState.hideFurigana && !revealedItems[v.id]?.furigana
                          ? 'filter blur-md select-none cursor-pointer bg-[var(--tone-indigo-bg)] px-2 rounded'
                          : ''
                      }`}
                      title={maskState.hideFurigana && !revealedItems[v.id]?.furigana ? 'Tap to reveal Furigana' : undefined}
                    >
                      【{v.kana}】
                    </span>
                  </div>

                  <div className="flex items-center space-x-1.5 text-[10px] font-mono text-muted-foreground pt-0.5">
                    <StatusBadge tone="neutral" size="xs" className="font-mono">
                      {v.pos || 'vocab'}
                    </StatusBadge>
                    {v.lessonId && (
                      <StatusBadge tone="neutral" size="xs" uppercase className="font-mono">
                        {v.lessonId}
                      </StatusBadge>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onTogglePlay(v)}
                  className={`p-2.5 rounded-xl transition cursor-pointer flex items-center justify-center shrink-0 ${
                    isItemPlaying
                      ? 'bg-primary text-primary-foreground shadow-sm animate-pulse'
                      : 'bg-[var(--surface-subtle)] hover:bg-muted text-muted-foreground hover:text-foreground border border-border'
                  }`}
                  title="Listen to Japanese pronunciation"
                  aria-label={`Play pronunciation for ${v.ja}`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {v.pitchPattern && v.dropIndex !== undefined && (
                <div className="pt-0.5">
                  <PitchAccentVisualizer
                    text={v.kana || v.ja}
                    pattern={v.pitchPattern}
                    dropIndex={v.dropIndex}
                    compact={true}
                    showBadge={true}
                    showContour={true}
                  />
                </div>
              )}

              <div className="pt-2.5 border-t border-border space-y-1">
                {burmeseMeaning && (
                  <p
                    onClick={(e) => {
                      if (maskState.hideBurmese) {
                        e.stopPropagation();
                        onToggleRevealItem(v.id, 'burmese');
                      }
                    }}
                    className={`font-myanmar text-foreground text-sm font-medium leading-relaxed py-0.5 transition duration-200 ${
                      maskState.hideBurmese && !revealedItems[v.id]?.burmese
                        ? 'filter blur-md select-none cursor-pointer bg-muted px-2 rounded'
                        : ''
                    }`}
                    title={maskState.hideBurmese && !revealedItems[v.id]?.burmese ? 'Tap to reveal Burmese' : undefined}
                  >
                    {burmeseMeaning}
                  </p>
                )}
                {v.en && (
                  <p className="text-muted-foreground text-xs leading-normal">
                    {v.en}
                  </p>
                )}
              </div>
            </PaperCard>
          );
        })}
      </div>

      {filteredWords.length > displayCount && (
        <div className="text-center pt-4">
          <Button
            variant="secondary"
            size="md"
            onClick={onLoadMore}
            rightIcon={<ChevronDown className="w-4 h-4" />}
          >
            Show More ({filteredWords.length - displayCount} remaining)
          </Button>
        </div>
      )}
    </div>
  );
};
