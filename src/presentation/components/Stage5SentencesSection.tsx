import React from 'react';
import { ArrowRight, Play, Square, Volume2 } from 'lucide-react';
import { LessonPack } from '../../domain/models/types';
import { ActiveRecallMaskState } from './ActiveRecallMaskingBar';
import { Button } from './ui/Button';
import { PaperCard } from './ui/PaperCard';
import { StatusBadge } from './ui/StatusBadge';
import { InteractiveKanjiText } from './InteractiveKanjiText';

type LessonSentence = LessonPack['sentences'][number];

export interface Stage5SentencesSectionProps {
  sentences: LessonSentence[];
  activeSentenceIndex: number | null;
  setActiveSentenceIndex: (idx: number | null) => void;
  isAutoPlayingSentences: boolean;
  onToggleSentenceAutoPlay: () => void;
  onStopSentenceAutoPlay: (resetIndex?: boolean) => void;
  blindListeningMode: boolean;
  blindRevealed: boolean;
  onRevealBlind: () => void;
  maskState: ActiveRecallMaskState;
  revealedItems: Record<string, { furigana?: boolean; burmese?: boolean; kanji?: boolean }>;
  onToggleRevealItem: (id: string, field: 'furigana' | 'burmese' | 'kanji') => void;
  isPlaying: boolean;
  isShadowing3x: boolean;
  shadowing3xIteration: number;
  currentPlayingText: string | null;
  onPlay: (text: string, audioUrl?: LessonSentence['audio']) => void;
  onPlay3xLoop: (text: string, audioUrl?: LessonSentence['audio']) => void;
  onStopAudio: () => void;
  onAdvanceStage: () => void;
  sentenceRowRefs: React.MutableRefObject<Array<HTMLDivElement | null>>;
  onInspectKanji?: (char: string, contextText: string) => void;
}

/**
 * Renders Stage 5 Example Sentences with 1x sequential auto-play, 3x shadowing loop,
 * active recall masking, and blind listening controls.
 */
export const Stage5SentencesSection: React.FC<Stage5SentencesSectionProps> = ({
  sentences,
  activeSentenceIndex,
  setActiveSentenceIndex,
  isAutoPlayingSentences,
  onToggleSentenceAutoPlay,
  onStopSentenceAutoPlay,
  blindListeningMode,
  blindRevealed,
  onRevealBlind,
  maskState,
  revealedItems,
  onToggleRevealItem,
  isPlaying,
  isShadowing3x,
  shadowing3xIteration,
  currentPlayingText,
  onPlay,
  onPlay3xLoop,
  onStopAudio,
  onAdvanceStage,
  sentenceRowRefs,
  onInspectKanji,
}) => {
  return (
    <PaperCard variant="default" radius="3xl" padding="lg" accent="indigo" className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <StatusBadge tone="indigo" size="xs" uppercase className="font-mono font-semibold">
            အဆင့် ၅ • နမူနာဝါကျများ (Sentences)
          </StatusBadge>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground font-myanmar">
            ဝါကျတွင်း လက်တွေ့အသုံးများ
          </h2>
        </div>

        {sentences.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            {activeSentenceIndex !== null && (
              <StatusBadge
                tone={isAutoPlayingSentences ? 'indigo' : 'neutral'}
                size="xs"
                className="font-mono"
              >
                {activeSentenceIndex + 1} / {sentences.length}
              </StatusBadge>
            )}
            <Button
              variant={isAutoPlayingSentences ? 'danger' : 'primary'}
              size="sm"
              onClick={onToggleSentenceAutoPlay}
              leftIcon={
                isAutoPlayingSentences ? (
                  <Square className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )
              }
              aria-pressed={isAutoPlayingSentences}
            >
              {isAutoPlayingSentences ? 'Stop Auto-Play' : 'Play All (1x)'}
            </Button>
          </div>
        )}
      </div>

      {/* Blind Mode Notice in Stage 5 */}
      {blindListeningMode && !blindRevealed && (
        <div className="bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
          <div className="flex items-center gap-2 text-xs text-[var(--tone-indigo-fg)] font-myanmar leading-relaxed">
            <span aria-hidden="true">🎧</span>
            <span>Blind Listening Mode ဖွင့်ထားပါသည် — အသံအရင်နားထောင်ပြီးမှ စာသားကို ဖွင့်ကြည့်ပါ</span>
          </div>
          <button
            type="button"
            onClick={onRevealBlind}
            className="px-3 py-1.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold shrink-0 cursor-pointer transition font-myanmar shadow-2xs"
          >
            စာသားဖွင့်ကြည့်မည်
          </button>
        </div>
      )}

      <div className="space-y-3">
        {sentences.map((s, idx) => {
          const isActiveSentence = activeSentenceIndex === idx;
          const isRowPlayingSingle =
            isPlaying &&
            !isShadowing3x &&
            currentPlayingText === s.ja &&
            (activeSentenceIndex === null || isActiveSentence);
          const isRowLooping3x =
            isShadowing3x &&
            currentPlayingText === s.ja &&
            (activeSentenceIndex === null || isActiveSentence);

          return (
            <div
              key={s.id}
              ref={(el) => {
                sentenceRowRefs.current[idx] = el;
              }}
              data-active-sentence={isActiveSentence ? 'true' : 'false'}
            >
              <PaperCard
                variant={isActiveSentence ? 'default' : 'subtle'}
                radius="2xl"
                padding="sm"
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 transition-all ${
                  isActiveSentence
                    ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] ring-2 ring-indigo-500/20 shadow-sm'
                    : 'hover:border-[var(--border-strong)]'
                }`}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (blindListeningMode && !blindRevealed) onRevealBlind();
                  }}
                  onKeyDown={(e) => {
                    if (blindListeningMode && !blindRevealed && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onRevealBlind();
                    }
                  }}
                  className="space-y-1.5 min-w-0 flex-1"
                >
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      tone={isActiveSentence ? 'indigo' : 'neutral'}
                      size="xs"
                      className="font-mono"
                    >
                      {`#${idx + 1}`}
                    </StatusBadge>
                  </div>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      if (maskState.hideKanji) {
                        e.stopPropagation();
                        onToggleRevealItem(s.id, 'kanji');
                      }
                    }}
                    onKeyDown={(e) => {
                      if (maskState.hideKanji && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        e.stopPropagation();
                        onToggleRevealItem(s.id, 'kanji');
                      }
                    }}
                    className={`text-base sm:text-lg font-japanese font-medium text-foreground leading-relaxed break-words transition duration-300 ${
                      (blindListeningMode && !blindRevealed) || (maskState.hideKanji && !revealedItems[s.id]?.kanji)
                        ? 'filter blur-md select-none cursor-pointer'
                        : ''
                    }`}
                    title={maskState.hideKanji && !revealedItems[s.id]?.kanji ? 'Tap to reveal sentence' : undefined}
                  >
                    {onInspectKanji ? (
                      <InteractiveKanjiText
                        text={s.ja}
                        sentenceContext={s.ja}
                        onInspectKanji={onInspectKanji}
                        kanjiClassName="hover:text-primary"
                      />
                    ) : (
                      s.ja
                    )}
                  </div>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      if (maskState.hideBurmese) {
                        e.stopPropagation();
                        onToggleRevealItem(s.id, 'burmese');
                      }
                    }}
                    onKeyDown={(e) => {
                      if (maskState.hideBurmese && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        e.stopPropagation();
                        onToggleRevealItem(s.id, 'burmese');
                      }
                    }}
                    className={`text-xs sm:text-sm text-foreground font-myanmar leading-relaxed py-0.5 transition duration-300 ${
                      (blindListeningMode && !blindRevealed) || (maskState.hideBurmese && !revealedItems[s.id]?.burmese)
                        ? 'filter blur-md select-none cursor-pointer'
                        : ''
                    }`}
                    title={maskState.hideBurmese && !revealedItems[s.id]?.burmese ? 'Tap to reveal Burmese' : undefined}
                  >
                    {s.translation.my || s.translationMy || s.translation.en}
                  </div>
                  {s.translation.en && (s.translation.my || s.translationMy) && (
                    <div className="text-[11px] text-muted-foreground leading-relaxed">{s.translation.en}</div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => {
                      onStopSentenceAutoPlay(false);
                      if (isRowPlayingSingle) {
                        onStopAudio();
                      } else {
                        setActiveSentenceIndex(idx);
                        onPlay(s.ja, s.audio);
                      }
                    }}
                    className={`p-2.5 rounded-xl transition shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isRowPlayingSingle
                        ? 'bg-primary text-primary-foreground ring-2 ring-primary/40 shadow-xs animate-pulse'
                        : 'bg-card hover:bg-muted text-foreground border border-border'
                    }`}
                    aria-label="Play sentence audio"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>

                  {/* 3x Shadowing Loop Button */}
                  <button
                    type="button"
                    onClick={() => {
                      onStopSentenceAutoPlay(false);
                      if (isRowLooping3x) {
                        onStopAudio();
                      } else {
                        setActiveSentenceIndex(idx);
                        onPlay3xLoop(s.ja, s.audio);
                      }
                    }}
                    className={`px-2.5 py-2 rounded-xl text-xs font-medium border flex items-center gap-1 transition cursor-pointer font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isRowLooping3x
                        ? 'bg-warning text-warning-foreground border-warning shadow-2xs animate-pulse'
                        : 'bg-[var(--tone-amber-bg)] hover:brightness-95 text-[var(--tone-amber-fg)] border-[var(--tone-amber-border)]'
                    }`}
                    aria-label="3x Shadowing Loop"
                    title="Replay 3 times with 1.5s pause for vocal shadowing practice"
                  >
                    <span aria-hidden="true">🔁</span>
                    <span className="text-[11px]">
                      {isRowLooping3x
                        ? `3x (${shadowing3xIteration}/3)`
                        : '3x Loop'}
                    </span>
                  </button>
                </div>
              </PaperCard>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onAdvanceStage}
        className="w-full py-4 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 transition shadow-xs cursor-pointer font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span>လမ်းညွှန်လေ့ကျင့်ခန်း စတင်မည် →</span>
        <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-primary-foreground">
          Enter ↵
        </kbd>
        <ArrowRight className="w-4 h-4" />
      </button>
    </PaperCard>
  );
};
