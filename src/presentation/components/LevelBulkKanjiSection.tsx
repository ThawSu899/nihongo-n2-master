import React, { useState } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  PenTool,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
  Zap,
} from 'lucide-react';
import { KanjiCardItem } from '../../domain/curriculum/kanji-extractor';
import { PaperCard } from './ui/PaperCard';
import { StatusBadge } from './ui/StatusBadge';
import { Button } from './ui/Button';
import { ProgressBar } from './ui/ProgressBar';
import { EmptyStateCard } from './ui/EmptyStateCard';
import { LoadingState } from './ui/LoadingState';
import { KanjiRecallQuizModal } from './KanjiRecallQuizModal';

export interface LevelBulkKanjiQuizItem {
  kanji: KanjiCardItem;
  type: 'kanji_to_reading' | 'kanji_to_meaning' | 'meaning_to_kanji';
  prompt: string;
  promptSub?: string;
  correctAnswer: string;
  options: string[];
}

interface LevelBulkKanjiSectionProps {
  selectedLevel: 'N5' | 'N4' | 'N3' | 'N2';
  kanjiLoading: boolean;
  kanjiList: KanjiCardItem[];
  filteredKanji: KanjiCardItem[];
  kanjiSearchQuery: string;
  kanjiFilter: 'all' | 'unmastered' | 'mastered';
  selectedLessonFilter: string;
  kanjiViewMode: 'grid' | 'flashcard' | 'quiz';
  masteredKanji: Set<string>;
  kanjiDrillIndex: number;
  isKanjiRevealed: boolean;
  isKanjiShuffled: boolean;
  kanjiDrillDeck: KanjiCardItem[];
  currentKanjiDrill: KanjiCardItem | undefined;
  kanjiQuizQuestions: LevelBulkKanjiQuizItem[];
  kanjiQuizCurrentIndex: number;
  kanjiQuizScore: number;
  kanjiQuizSelectedOption: string | null;
  isKanjiQuizSubmitted: boolean;
  isKanjiQuizCompleted: boolean;
  missedKanjiList: KanjiCardItem[];
  currentKanjiQuizQ: LevelBulkKanjiQuizItem | undefined;
  formatKanjiReadings: (k: KanjiCardItem) => string;
  onClearFilters: () => void;
  onSetKanjiViewMode: (mode: 'grid' | 'flashcard' | 'quiz') => void;
  onToggleKanjiShuffle: () => void;
  onToggleKanjiReveal: () => void;
  onPrevKanjiDrill: () => void;
  onNextKanjiDrill: () => void;
  onToggleMastery: (literal: string) => void;
  onSelectKanji: (k: KanjiCardItem) => void;
  onRetryMissedKanji: () => void;
  onStartNewKanjiQuiz: (pool: KanjiCardItem[]) => void;
  onStartUnmasteredSprint?: () => void;
  onSendToSrs?: (items: KanjiCardItem[]) => void;
  onSelectKanjiQuizOption: (option: string) => void;
  onNextKanjiQuizQuestion: () => void;
  onPlayAudio: (word: string, reading?: string) => void;
}

/**
 * Renders the Kanji deck tab inside LevelBulkStudyScreen across Grid, Flashcard Drill, and Quiz modes.
 */
export const LevelBulkKanjiSection: React.FC<LevelBulkKanjiSectionProps> = ({
  selectedLevel,
  kanjiLoading,
  kanjiList,
  filteredKanji,
  kanjiSearchQuery,
  kanjiFilter,
  selectedLessonFilter,
  kanjiViewMode,
  masteredKanji,
  kanjiDrillIndex,
  isKanjiRevealed,
  isKanjiShuffled,
  kanjiDrillDeck,
  currentKanjiDrill,
  kanjiQuizQuestions,
  kanjiQuizCurrentIndex,
  kanjiQuizScore,
  kanjiQuizSelectedOption,
  isKanjiQuizSubmitted,
  isKanjiQuizCompleted,
  missedKanjiList,
  currentKanjiQuizQ,
  formatKanjiReadings,
  onClearFilters,
  onSetKanjiViewMode,
  onToggleKanjiShuffle,
  onToggleKanjiReveal,
  onPrevKanjiDrill,
  onNextKanjiDrill,
  onToggleMastery,
  onSelectKanji,
  onRetryMissedKanji,
  onStartNewKanjiQuiz,
  onStartUnmasteredSprint,
  onSendToSrs,
  onSelectKanjiQuizOption,
  onNextKanjiQuizQuestion,
  onPlayAudio,
}) => {
  const [isRecallQuizOpen, setIsRecallQuizOpen] = useState(false);
  if (kanjiLoading) {
    return (
      <LoadingState
        size="lg"
        className="p-16"
        label={`Loading JLPT ${selectedLevel} Kanji Deck...`}
        labelClassName="text-xs text-muted-foreground font-mono"
      />
    );
  }

  if (filteredKanji.length === 0) {
    return (
      <EmptyStateCard
        icon={<Sparkles className="w-6 h-6" />}
        title="ရှာဖွေတွေ့ရှိသော ခန်းဂျီး မရှိပါ (No matching kanji found)"
        description={`Try adjusting your search query or clear the filter to view all ${selectedLevel} kanji characters.`}
        action={
          kanjiSearchQuery || kanjiFilter !== 'all' || selectedLessonFilter !== 'all' ? (
            <Button variant="secondary" size="sm" onClick={onClearFilters}>
              Clear Filters &amp; Search
            </Button>
          ) : undefined
        }
      />
    );
  }

  if (kanjiViewMode === 'flashcard') {
    return (
      <div className="space-y-6 max-w-xl mx-auto">
        <div className="flex items-center justify-between text-xs font-mono text-muted-foreground px-2">
          <span className="flex items-center gap-1.5 font-bold">
            <span>Card {kanjiDrillIndex + 1} of {kanjiDrillDeck.length}</span>
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            {onSendToSrs && currentKanjiDrill && (
              <Button
                type="button"
                data-testid="bulk-kanji-add-srs-btn"
                variant="secondary"
                size="xs"
                onClick={() => onSendToSrs([currentKanjiDrill])}
                leftIcon={<Zap className="w-3.5 h-3.5" />}
              >
                Send to SRS
              </Button>
            )}
            {onStartUnmasteredSprint && (
              <Button
                type="button"
                data-testid="bulk-unmastered-sprint-btn"
                variant="tint-indigo"
                size="xs"
                onClick={onStartUnmasteredSprint}
                leftIcon={<Shuffle className="w-3.5 h-3.5" />}
              >
                Shuffle Unmastered 10
              </Button>
            )}
            <button
              type="button"
              onClick={onToggleKanjiShuffle}
              className={`p-2 rounded-xl transition cursor-pointer flex items-center gap-1 text-xs ${
                isKanjiShuffled
                  ? 'bg-primary text-primary-foreground font-semibold'
                  : 'bg-card border border-border text-muted-foreground hover:text-foreground'
              }`}
              title="Shuffle Cards"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Shuffle</span>
            </button>
          </div>
        </div>

        {currentKanjiDrill && (
          <div className="perspective-1000" style={{ perspective: 1000 }}>
            <AnimatePresence mode="wait">
              <m.div
                key={`${currentKanjiDrill.literal}-${isKanjiRevealed ? 'revealed' : 'hidden'}`}
                initial={{ opacity: 0, rotateY: isKanjiRevealed ? -14 : 14, scale: 0.98 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{ opacity: 0, rotateY: isKanjiRevealed ? 14 : -14, scale: 0.98 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                onClick={onToggleKanjiReveal}
                data-testid="bulk-kanji-flashcard"
                className="group relative min-h-[380px] bg-card border border-border rounded-3xl p-6 sm:p-8 flex flex-col justify-between items-center text-center cursor-pointer shadow-lg hover:border-primary/60 transition-colors select-none"
              >
            <div className="w-full flex items-center justify-between">
              <span className="text-xs font-mono text-muted-foreground bg-muted px-2.5 py-1 rounded-full border border-border">
                {`画数: ${currentKanjiDrill.strokeCount}`}
              </span>
              <div className="flex items-center gap-1.5">
                {currentKanjiDrill.lessonId && (
                  <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                    {currentKanjiDrill.lessonId.replace(/^n\d\./i, 'L').toUpperCase()}
                  </span>
                )}
                <span className="text-xs font-mono font-bold text-[var(--tone-indigo-fg)] bg-[var(--tone-indigo-bg)] px-2 py-0.5 rounded border border-[var(--tone-indigo-border)]">
                  {currentKanjiDrill.jlptLevel}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleMastery(currentKanjiDrill.literal);
                  }}
                  className={`p-1.5 rounded-lg transition cursor-pointer ${
                    masteredKanji.has(currentKanjiDrill.literal)
                      ? 'text-amber-500 hover:text-amber-600'
                      : 'text-muted-foreground/40 hover:text-amber-400'
                  }`}
                  title={masteredKanji.has(currentKanjiDrill.literal) ? 'တတ်မြောက်ပြီး (Mastered)' : 'လေ့လာဆဲ (Unmastered)'}
                  aria-label={masteredKanji.has(currentKanjiDrill.literal) ? 'တတ်မြောက်ပြီး (Mastered)' : 'လေ့လာဆဲ (Unmastered)'}
                >
                  <CheckCircle2 className="w-5 h-5 fill-current" />
                </button>
              </div>
            </div>

            <div className="my-auto py-4 space-y-4 w-full">
              <div className="text-7xl sm:text-8xl font-japanese font-bold text-foreground group-hover:scale-105 transition-transform">
                {currentKanjiDrill.literal}
              </div>

              {!isKanjiRevealed ? (
                <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground pt-4 font-myanmar">
                  <Eye className="w-4 h-4 text-indigo-500" />
                  <span>နှိပ်၍ အဖြေနှင့် ရှင်းလင်းချက်ကြည့်ပါ (Click to Flip)</span>
                </div>
              ) : (
                <m.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3 w-full text-left bg-muted/50/60 p-4 rounded-2xl border border-border"
                >
                  <div className="space-y-1">
                    <div className="text-xs">
                      <span className="font-mono font-semibold text-rose-600 dark:text-rose-400 mr-1.5">音 (Onyomi):</span>
                      <span className="font-japanese text-foreground font-bold">
                        {currentKanjiDrill.onyomi.length > 0 ? currentKanjiDrill.onyomi.join('、') : '—'}
                      </span>
                    </div>
                    <div className="text-xs">
                      <span className="font-mono font-semibold text-sky-600 dark:text-sky-400 mr-1.5">訓 (Kunyomi):</span>
                      <span className="font-japanese text-foreground font-bold">
                        {currentKanjiDrill.kunyomi.length > 0 ? currentKanjiDrill.kunyomi.join('、') : '—'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-border">
                    <div className="text-sm font-myanmar font-bold text-foreground leading-relaxed py-0.5">
                      {currentKanjiDrill.meaningBurmese}
                    </div>
                    <div className="text-xs font-sans text-muted-foreground mt-0.5">
                      {currentKanjiDrill.meaningEn}
                    </div>
                  </div>

                  {currentKanjiDrill.examples && currentKanjiDrill.examples.length > 0 && (
                    <div className="pt-2 border-t border-border space-y-1.5">
                      <span className="text-[10px] font-mono uppercase text-muted-foreground block font-myanmar">
                        နမူနာ ဝေါဟာရများ (Compound Examples):
                      </span>
                      {currentKanjiDrill.examples.slice(0, 2).map((ex, exIdx) => (
                        <div
                          key={exIdx}
                          className="flex items-center justify-between text-xs bg-card px-3 py-1.5 rounded-xl border border-border"
                        >
                          <div className="truncate">
                            <span className="font-japanese font-bold text-foreground">{ex.word}</span>
                            <span className="text-[11px] text-muted-foreground font-japanese ml-1.5">【{ex.reading}】</span>
                            <span className="text-[11px] text-foreground font-myanmar ml-1.5">· {ex.meaningBurmese}</span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onPlayAudio(ex.word, ex.reading);
                            }}
                            className="p-1 text-muted-foreground hover:text-primary shrink-0 cursor-pointer transition rounded"
                            title={`TTS: ${ex.word}`}
                            aria-label={`Play pronunciation for ${ex.word}`}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </m.div>
              )}
            </div>

            <div className="w-full pt-3 border-t border-border flex items-center justify-between">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectKanji(currentKanjiDrill);
                }}
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer font-myanmar"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>ရေးချက်ကြည့်ရန် (Stroke Visualizer)</span>
              </button>
              <span className="text-[11px] text-muted-foreground font-mono">
                Space / Click to Flip
              </span>
            </div>
              </m.div>
            </AnimatePresence>
          </div>
        )}

        <div className="flex items-center justify-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={onPrevKanjiDrill}
            disabled={kanjiDrillIndex === 0}
            leftIcon={<ChevronLeft className="w-4 h-4" />}
          >
            Previous
          </Button>
          <Button
            variant="tint-indigo"
            size="sm"
            onClick={onToggleKanjiReveal}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            {isKanjiRevealed ? 'Hide Details' : 'Flip Card'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onNextKanjiDrill}
            disabled={kanjiDrillIndex >= kanjiDrillDeck.length - 1}
            rightIcon={<ChevronRight className="w-4 h-4" />}
          >
            Next
          </Button>
        </div>
      </div>
    );
  }

  if (kanjiViewMode === 'quiz') {
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        {isKanjiQuizCompleted ? (
          <m.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <PaperCard accent="indigo" padding="lg" radius="3xl" className="text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] flex items-center justify-center mx-auto shadow-2xs">
                <Trophy className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-foreground font-myanmar leading-relaxed">
                  ခန်းဂျီး စစ်ဆေးမေးခွန်း ပြီးဆုံးပါပြီ!
                </h3>
                <p className="text-xs text-muted-foreground">
                  JLPT {selectedLevel} Kanji Deck Quiz Session
                </p>
              </div>

              <PaperCard variant="subtle" padding="lg" className="space-y-2">
                <div className="text-4xl font-bold font-mono text-primary tabular-nums">
                  {kanjiQuizScore} / {kanjiQuizQuestions.length}
                </div>
                <div className="text-xs font-medium text-muted-foreground font-myanmar">
                  ရမှတ်: {Math.round((kanjiQuizScore / (kanjiQuizQuestions.length || 1)) * 100)}%
                </div>
                {kanjiQuizScore === kanjiQuizQuestions.length ? (
                  <p className="text-xs text-[var(--tone-emerald-fg)] font-semibold font-myanmar pt-1">
                    ဂုဏ်ယူပါသည်! ဖြေဆိုခဲ့သော ခန်းဂျီးအားလုံးကို မှန်ကန်စွာ ဖြေဆိုနိုင်ခဲ့ပါသည်။
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground font-myanmar pt-1">
                    မှားယွင်းခဲ့သော ခန်းဂျီး {missedKanjiList.length} လုံး ရှိပါသည်။
                  </p>
                )}
              </PaperCard>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                {missedKanjiList.length > 0 && (
                  <Button
                    variant="urgent"
                    size="sm"
                    onClick={onRetryMissedKanji}
                    leftIcon={<RotateCcw className="w-4 h-4" />}
                  >
                    <span className="font-myanmar">မှားယွင်းခဲ့သော ခန်းဂျီးများ ပြန်လည်ဖြေဆိုမည် ({missedKanjiList.length} လုံး)</span>
                  </Button>
                )}
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onStartNewKanjiQuiz(filteredKanji.length > 0 ? filteredKanji : kanjiList)}
                  leftIcon={<Zap className="w-4 h-4" />}
                >
                  <span className="font-myanmar">မေးခွန်းအသစ် စတင်မည် (New Quiz)</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onSetKanjiViewMode('grid')}
                >
                  <span className="font-myanmar">ခန်းဂျီးစာရင်းသို့ ပြန်သွားမည်</span>
                </Button>
              </div>
            </PaperCard>
          </m.div>
        ) : currentKanjiQuizQ ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-mono text-muted-foreground px-1">
              <span className="tabular-nums">
                Question {kanjiQuizCurrentIndex + 1} of {kanjiQuizQuestions.length}
              </span>
              <span className="font-bold text-[var(--tone-emerald-fg)] tabular-nums">
                Score: {kanjiQuizScore}
              </span>
            </div>
            <ProgressBar
              value={kanjiQuizCurrentIndex + (isKanjiQuizSubmitted ? 1 : 0)}
              max={kanjiQuizQuestions.length}
              size="xs"
              tone="indigo"
            />

            <PaperCard padding="lg" radius="3xl" className="text-center space-y-3">
              <div className="flex items-center justify-center gap-2 flex-wrap">
                <StatusBadge tone="indigo" size="xs" className="font-mono font-bold">
                  {currentKanjiQuizQ.kanji.jlptLevel}
                </StatusBadge>
                {currentKanjiQuizQ.kanji.lessonId && (
                  <StatusBadge tone="emerald" size="xs" className="font-mono font-bold">
                    {currentKanjiQuizQ.kanji.lessonId.replace(/^n\d\./i, 'L').toUpperCase()}
                  </StatusBadge>
                )}
                <StatusBadge tone="neutral" size="xs" className="font-mono">
                  {`画数: ${currentKanjiQuizQ.kanji.strokeCount}`}
                </StatusBadge>
              </div>

              <div className="py-2">
                {currentKanjiQuizQ.type === 'meaning_to_kanji' ? (
                  <div className="space-y-1">
                    <span className="text-2xl sm:text-3xl font-myanmar font-bold text-foreground leading-relaxed">
                      {currentKanjiQuizQ.prompt}
                    </span>
                    {currentKanjiQuizQ.promptSub && (
                      <p className="text-xs text-muted-foreground font-japanese">
                        {currentKanjiQuizQ.promptSub}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-1">
                    <span className="text-6xl sm:text-7xl font-japanese font-bold text-foreground inline-block">
                      {currentKanjiQuizQ.prompt}
                    </span>
                    {currentKanjiQuizQ.promptSub && (
                      <p className="text-xs text-muted-foreground font-myanmar leading-relaxed">
                        {currentKanjiQuizQ.promptSub}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </PaperCard>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentKanjiQuizQ.options.map((option, optIdx) => {
                const isSelected = kanjiQuizSelectedOption === option;
                const isCorrect = option === currentKanjiQuizQ.correctAnswer;

                let btnClass =
                  'bg-card border-border text-foreground hover:border-[var(--tone-indigo-border)] hover:bg-[var(--surface-subtle)]';

                if (isKanjiQuizSubmitted) {
                  if (isCorrect) {
                    btnClass =
                      'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] font-semibold ring-1 ring-success/50';
                  } else if (isSelected && !isCorrect) {
                    btnClass =
                      'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]';
                  } else {
                    btnClass =
                      'bg-[var(--surface-subtle)] border-border text-muted-foreground opacity-60';
                  }
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => onSelectKanjiQuizOption(option)}
                    disabled={isKanjiQuizSubmitted}
                    className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer shadow-2xs ${btnClass}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg bg-[var(--surface-subtle)] border border-border text-foreground text-xs font-mono font-bold flex items-center justify-center shrink-0">
                        {optIdx + 1}
                      </span>
                      <span className={`text-sm ${currentKanjiQuizQ.type === 'meaning_to_kanji' ? 'text-2xl font-japanese font-bold' : 'font-japanese'}`}>
                        {option}
                      </span>
                    </div>
                    {isKanjiQuizSubmitted && isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-[var(--tone-emerald-fg)] shrink-0" />
                    )}
                    {isKanjiQuizSubmitted && isSelected && !isCorrect && (
                      <XCircle className="w-5 h-5 text-[var(--tone-rose-fg)] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {isKanjiQuizSubmitted && (
              <m.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4 pt-2"
              >
                <PaperCard variant="subtle" padding="sm" className="space-y-2 text-xs">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-japanese font-bold text-foreground">
                        {currentKanjiQuizQ.kanji.literal}
                      </span>
                      <span className="font-mono text-muted-foreground">
                        【{formatKanjiReadings(currentKanjiQuizQ.kanji)}】
                      </span>
                    </div>
                    <span className="font-myanmar font-bold text-foreground">
                      {currentKanjiQuizQ.kanji.meaningBurmese}
                    </span>
                  </div>
                  {currentKanjiQuizQ.kanji.examples && currentKanjiQuizQ.kanji.examples.length > 0 && (
                    <div className="pt-2 border-t border-border flex items-center gap-2 flex-wrap">
                      <span className="text-muted-foreground font-myanmar">နမူနာ:</span>
                      {currentKanjiQuizQ.kanji.examples.slice(0, 2).map((ex, exIdx) => (
                        <span key={exIdx} className="bg-card px-2 py-0.5 rounded border border-border font-japanese text-foreground">
                          {ex.word} ({ex.reading}) - {ex.meaningBurmese}
                        </span>
                      ))}
                    </div>
                  )}
                </PaperCard>

                <div className="flex justify-end">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={onNextKanjiQuizQuestion}
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    <span className="font-myanmar">
                      {kanjiQuizCurrentIndex < kanjiQuizQuestions.length - 1
                        ? 'နောက်မေးခွန်းသို့ (Next)'
                        : 'ရလဒ်ကို ကြည့်မည် (View Results)'}
                    </span>
                  </Button>
                </div>
              </m.div>
            )}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-mono text-muted-foreground">
          Flashcards support Space (Flip) &amp; Arrow keys (←/→)
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            data-testid="bulk-kanji-recall-quiz-btn"
            variant="secondary"
            size="xs"
            disabled={kanjiList.length === 0}
            onClick={() => setIsRecallQuizOpen(true)}
            leftIcon={<PenTool className="w-3.5 h-3.5" />}
          >
            Writing Quiz
          </Button>
          {onStartUnmasteredSprint && (
            <Button
              type="button"
              data-testid="bulk-unmastered-sprint-btn"
              variant="tint-indigo"
              size="xs"
              onClick={onStartUnmasteredSprint}
              leftIcon={<Shuffle className="w-3.5 h-3.5" />}
            >
              Shuffle Unmastered 10
            </Button>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
        {filteredKanji.map((k) => (
          <PaperCard
            key={k.id}
            padding="sm"
            interactive
            onClick={() => onSelectKanji(k)}
            className="group hover:bg-[var(--surface-subtle)] flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-2 gap-1 flex-wrap">
              <StatusBadge tone="neutral" size="xs" className="font-mono">
                {`画数: ${k.strokeCount}`}
              </StatusBadge>
              <div className="flex items-center gap-1.5">
                {k.lessonId && (
                  <StatusBadge tone="emerald" size="xs" className="font-mono font-bold">
                    {k.lessonId.replace(/^n\d\./i, 'L').toUpperCase()}
                  </StatusBadge>
                )}
                <span className="text-[10px] font-mono text-[var(--tone-indigo-fg)] font-bold">
                  {k.jlptLevel}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleMastery(k.literal);
                  }}
                  className={`p-1 rounded transition cursor-pointer ${
                    masteredKanji.has(k.literal)
                      ? 'text-[var(--tone-amber-fg)]'
                      : 'text-muted-foreground/40 hover:text-[var(--tone-amber-fg)]'
                  }`}
                  title={masteredKanji.has(k.literal) ? 'တတ်မြောက်ပြီး (Mastered)' : 'လေ့လာဆဲ (Unmastered)'}
                  aria-label={masteredKanji.has(k.literal) ? 'တတ်မြောက်ပြီး (Mastered)' : 'လေ့လာဆဲ (Unmastered)'}
                >
                  <CheckCircle2 className="w-4 h-4 fill-current" />
                </button>
              </div>
            </div>

            <div className="my-2 text-center">
              <span className="text-4xl sm:text-5xl font-japanese font-bold text-foreground group-hover:text-primary transition-colors duration-200 inline-block">
                {k.literal}
              </span>
            </div>

            <div className="space-y-1 pt-2 border-t border-border text-left">
              <div className="flex items-baseline gap-1 text-[11px] truncate">
                <span className="text-[10px] font-semibold text-[var(--tone-rose-fg)] font-mono shrink-0">音:</span>
                <span className="font-japanese text-foreground truncate">
                  {k.onyomi && k.onyomi.length > 0 ? k.onyomi.join('、') : '—'}
                </span>
              </div>
              <div className="flex items-baseline gap-1 text-[11px] truncate">
                <span className="text-[10px] font-semibold text-[var(--tone-sky-fg)] font-mono shrink-0">訓:</span>
                <span className="font-japanese text-foreground truncate">
                  {k.kunyomi && k.kunyomi.length > 0 ? k.kunyomi.join('、') : '—'}
                </span>
              </div>
              <div className="font-myanmar text-xs text-foreground font-medium line-clamp-1 pt-0.5 leading-relaxed">
                {k.meaningBurmese}
              </div>
            </div>

            {k.examples && k.examples.length > 0 && (
              <div className="mt-2 pt-2 border-t border-border space-y-1 text-left">
                {k.examples.slice(0, 2).map((ex, exIdx) => (
                  <div
                    key={exIdx}
                    className="flex items-center justify-between text-[11px] gap-1 bg-[var(--surface-subtle)] rounded-lg px-2 py-1"
                  >
                    <div className="truncate">
                      <span className="font-japanese font-bold text-foreground">{ex.word}</span>
                      <span className="text-[10px] text-muted-foreground font-japanese ml-1">【{ex.reading}】</span>
                      <span className="text-[10px] text-muted-foreground font-myanmar ml-1">· {ex.meaningBurmese}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlayAudio(ex.word, ex.reading);
                      }}
                      className="p-1 text-muted-foreground hover:text-primary shrink-0 cursor-pointer transition rounded"
                      title={`TTS: ${ex.word}`}
                      aria-label={`Play pronunciation for ${ex.word}`}
                    >
                      <Volume2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </PaperCard>
        ))}
      </div>

      <KanjiRecallQuizModal
        isOpen={isRecallQuizOpen}
        onClose={() => setIsRecallQuizOpen(false)}
        kanjiPool={filteredKanji.length > 0 ? filteredKanji : kanjiList}
        level={selectedLevel}
      />
    </div>
  );
};
