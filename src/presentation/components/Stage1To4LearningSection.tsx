import React from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { Volume2, Check, AlertCircle, Award, ArrowRight } from 'lucide-react';
import { LessonPack, UserProfile } from '../../domain/models/types';
import { AudioRef } from '../../domain/models/types';
import { N5CommonMistake } from '../../domain/curriculum/n5-common-mistakes-catalog';
import { formatPartBadge, VocabularyChunk } from '../../domain/curriculum/vocabulary-pagination';
import { ActiveRecallMaskState } from './ActiveRecallMaskingBar';
import { ShortcutAction } from '../context/GlobalShortcutContext';
import { FuriganaRuby } from './FuriganaRuby';
import { PitchAccentVisualizer } from './PitchAccentVisualizer';
import { PaperCard } from './ui/PaperCard';
import { StatusBadge } from './ui/StatusBadge';
import { findMatchingGrammarContrastPair } from './GrammarContrastModal';
import { TTS_SPEED_PRESETS } from '../../domain/audio/tts-engine';
import { InteractiveKanjiText } from './InteractiveKanjiText';

export interface Stage1To4LearningSectionProps {
  currentStage: number;
  setCurrentStage: (stage: number) => void;
  pack: LessonPack;
  profile: UserProfile;
  vocabContainerRef: React.RefObject<HTMLDivElement | null>;
  vocabIndex: number;
  setVocabIndex: React.Dispatch<React.SetStateAction<number>>;
  vocabChunks: VocabularyChunk[];
  activePartIndex: number;
  setActivePartIndex: React.Dispatch<React.SetStateAction<number>>;
  playbackRate: number;
  setPlaybackRate: (rate: number) => void;
  blindListeningMode: boolean;
  blindRevealed: boolean;
  setBlindRevealed: (val: boolean) => void;
  maskState: ActiveRecallMaskState;
  revealedItems: Record<string, { kanji?: boolean; furigana?: boolean; burmese?: boolean }>;
  toggleRevealItem: (itemId: string, field: 'kanji' | 'furigana' | 'burmese') => void;
  isPlaying: boolean;
  currentPlayingText: string | null;
  stop: () => void;
  play: (text: string, audioRef?: AudioRef, speaker?: string, phoneticReading?: string, onComplete?: () => void) => void;
  isShadowing3x: boolean;
  play3xShadowingLoop: (text: string, audioRef?: AudioRef, speaker?: string, phoneticReading?: string, onComplete?: () => void) => void;
  shadowing3xIteration: number;
  replayCount: Record<string, number>;
  getDisplayBadge: (action: ShortcutAction) => string;
  getMatchingMistakes: (pack: LessonPack) => N5CommonMistake[];
  onOpenTrapsReference: () => void;
  onOpenGrammarContrast?: (pairId: string) => void;
  onSelectKanji?: (char: string, contextSentence: string) => void;
}

export const Stage1To4LearningSection: React.FC<Stage1To4LearningSectionProps> = ({
  currentStage,
  setCurrentStage,
  pack,
  profile,
  vocabContainerRef,
  vocabIndex,
  setVocabIndex,
  vocabChunks,
  activePartIndex,
  setActivePartIndex,
  playbackRate,
  setPlaybackRate,
  blindListeningMode,
  blindRevealed,
  setBlindRevealed,
  maskState,
  revealedItems,
  toggleRevealItem,
  isPlaying,
  currentPlayingText,
  stop,
  play,
  isShadowing3x,
  play3xShadowingLoop,
  shadowing3xIteration,
  replayCount,
  getDisplayBadge,
  getMatchingMistakes,
  onOpenTrapsReference,
  onOpenGrammarContrast,
  onSelectKanji,
}) => {
  return (
    <>
      {/* STAGE 1: INTRODUCTION & CAN-DO GOALS */}
      {currentStage === 1 && (
        <PaperCard variant="default" radius="3xl" padding="lg" accent="indigo" className="space-y-6">
          <div className="space-y-2.5">
            <StatusBadge tone="indigo" size="sm" uppercase className="font-mono font-semibold">
              အဆင့် ၁ • ရည်မှန်းချက်များ (Can-Do Goals)
            </StatusBadge>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight leading-snug">
              {pack.titleMyanmar || (pack as any).titleMy || pack.title}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed font-myanmar py-0.5">
              {pack.descriptionMy || pack.description}
            </p>
          </div>

          <PaperCard variant="subtle" radius="2xl" padding="md" className="space-y-3.5">
            <h3 className="text-sm font-semibold text-foreground flex items-center font-myanmar">
              <Award className="w-4 h-4 mr-2 text-primary shrink-0" /> သင်ခန်းစာ ရည်မှန်းချက်များ
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-foreground font-myanmar leading-relaxed">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[var(--tone-emerald-fg)] shrink-0 mt-1" />
                <span>အဓိက ဝေါဟာရများနှင့် လက်တွေ့အသုံးအနှုန်းများကို ကျွမ်းကျင်စွာ တတ်မြောက်စေရန်။</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[var(--tone-emerald-fg)] shrink-0 mt-1" />
                <span>အခြေခံ ကန်ဂျီစာလုံးများကို စကားလုံးတွဲများနှင့် အတူတကွ မှတ်မိနားလည်စေရန်။</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[var(--tone-emerald-fg)] shrink-0 mt-1" />
                <span>သဒ္ဒါပုံစံများ၏ တည်ဆောက်ပုံနှင့် သတိပြုရမည့် အချက်များကို ရှင်းလင်းစွာ သဘောပေါက်စေရန်။</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[var(--tone-emerald-fg)] shrink-0 mt-1" />
                <span>စာဖတ်ခြင်း၊ နားထောင်ခြင်း၊ အလွတ်မှတ်မိခြင်းနှင့် စာမေးပွဲတို့ကို အောင်မြင်စွာ ဖြေဆိုနိုင်စေရန်။</span>
              </li>
            </ul>
          </PaperCard>

          <button
            type="button"
            onClick={() => setCurrentStage(2)}
            className="w-full py-4 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 transition shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring font-myanmar"
          >
            <span>ဝေါဟာရ စတင်လေ့လာမည်</span>
            <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-primary-foreground">
              Enter ↵
            </kbd>
            <ArrowRight className="w-4 h-4" />
          </button>
        </PaperCard>
      )}

      {/* STAGE 2: VOCABULARY */}
      {currentStage === 2 && (
        <PaperCard variant="default" radius="3xl" padding="lg" accent="indigo" className="space-y-6">
          <div ref={vocabContainerRef} className="flex items-center justify-between flex-wrap gap-3">
            <div className="space-y-1">
              <StatusBadge tone="indigo" size="xs" uppercase className="font-mono font-semibold">
                အဆင့် ၂ • အဓိက ဝေါဟာရများ (Vocabulary)
              </StatusBadge>
              <h2 className="text-xl font-bold text-foreground font-mono">
                ဝေါဟာရ {vocabIndex + 1} / {pack.vocabularies.length}
                {vocabChunks.length > 1 && (
                  <span className="text-xs font-normal text-muted-foreground ml-2">
                    (Part {activePartIndex + 1} of {vocabChunks.length})
                  </span>
                )}
              </h2>
            </div>
            <div className="flex items-center gap-1.5 bg-[var(--surface-subtle)] px-2.5 py-1.5 rounded-xl border border-border shrink-0">
              <span className="text-xs text-muted-foreground font-myanmar whitespace-nowrap mr-1">အမြန်နှုန်း:</span>
              {TTS_SPEED_PRESETS.map((preset) => (
                <button
                  key={preset.rate}
                  type="button"
                  onClick={() => setPlaybackRate(preset.rate)}
                  className={`px-2 py-0.5 rounded-lg text-xs font-mono transition cursor-pointer ${
                    playbackRate === preset.rate
                      ? 'bg-primary text-primary-foreground font-bold shadow-2xs'
                      : 'bg-card text-muted-foreground hover:text-foreground hover:bg-muted border border-border'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {vocabChunks.length > 1 && (
            <div className="bg-[var(--surface-subtle)] border border-border rounded-2xl p-2.5 flex items-center justify-between gap-2 overflow-x-auto">
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs uppercase font-mono text-muted-foreground font-semibold px-2">
                  Batch:
                </span>
                {vocabChunks.map((chunk: VocabularyChunk, idx: number) => (
                  <button
                    key={chunk.partNumber}
                    type="button"
                    onClick={() => {
                      setActivePartIndex(idx);
                      setVocabIndex(chunk.startIndex);
                      if (typeof window !== 'undefined') {
                        vocabContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition cursor-pointer flex items-center gap-1.5 ${
                      activePartIndex === idx
                        ? 'bg-primary text-primary-foreground font-bold shadow-2xs border border-primary'
                        : 'bg-card text-foreground hover:bg-muted border border-border'
                    }`}
                  >
                    <span>{formatPartBadge(chunk.partNumber, chunk.startIndex, chunk.endIndex)}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        activePartIndex === idx
                          ? 'bg-black/20 text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {chunk.itemCount}
                    </span>
                  </button>
                ))}
              </div>
              <span className="text-xs text-muted-foreground font-mono hidden sm:inline shrink-0 pr-2">
                {pack.vocabularies.length} Total Words
              </span>
            </div>
          )}

          {(() => {
            const v = pack.vocabularies[vocabIndex];
            return (
              <AnimatePresence mode="wait">
                <m.div
                  key={v.id}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.18 }}
                  className="bg-[var(--surface-subtle)] border border-border rounded-3xl p-6 sm:p-8 text-center space-y-5"
                >
                  {blindListeningMode && !blindRevealed && (
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => setBlindRevealed(true)}
                        className="px-3.5 py-1.5 rounded-xl bg-[var(--tone-indigo-bg)] hover:brightness-95 text-[var(--tone-indigo-fg)] border border-[var(--tone-indigo-border)] text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-2xs font-myanmar"
                      >
                        <span aria-hidden="true">👁️</span>
                        <span>စာသားဖွင့်ကြည့်မည် (Click to Reveal)</span>
                      </button>
                    </div>
                  )}

                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (blindListeningMode && !blindRevealed) setBlindRevealed(true);
                      if (maskState.hideKanji) toggleRevealItem(v.id, 'kanji');
                      if (maskState.hideFurigana) toggleRevealItem(v.id, 'furigana');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (blindListeningMode && !blindRevealed) setBlindRevealed(true);
                        if (maskState.hideKanji) toggleRevealItem(v.id, 'kanji');
                        if (maskState.hideFurigana) toggleRevealItem(v.id, 'furigana');
                      }
                    }}
                    className={`flex flex-col items-center justify-center py-2 space-y-2 transition duration-300 ${
                      (blindListeningMode && !blindRevealed) || (maskState.hideKanji && !revealedItems[v.id]?.kanji)
                        ? 'filter blur-md select-none cursor-pointer'
                        : ''
                    }`}
                    title={maskState.hideKanji && !revealedItems[v.id]?.kanji ? 'Tap to reveal Kanji/word' : undefined}
                  >
                    <FuriganaRuby
                      kanji={v.ja}
                      kana={v.kana}
                      furiganaMode={maskState.hideFurigana && !revealedItems[v.id]?.furigana ? 'never' : 'always'}
                      showRomaji={profile.showRomaji}
                      className="text-4xl sm:text-5xl font-bold font-japanese text-foreground leading-relaxed"
                    />
                    {v.ja !== v.kana && (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          if (maskState.hideFurigana) {
                            e.stopPropagation();
                            toggleRevealItem(v.id, 'furigana');
                          }
                        }}
                        onKeyDown={(e) => {
                          if (maskState.hideFurigana && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleRevealItem(v.id, 'furigana');
                          }
                        }}
                        className={`text-sm font-mono text-[var(--tone-indigo-fg)] font-semibold tracking-wider select-none bg-[var(--tone-indigo-bg)] px-3 py-0.5 rounded-full border border-[var(--tone-indigo-border)] transition duration-300 ${
                          maskState.hideFurigana && !revealedItems[v.id]?.furigana
                            ? 'filter blur-md select-none cursor-pointer'
                            : ''
                        }`}
                        title={maskState.hideFurigana && !revealedItems[v.id]?.furigana ? 'Tap to reveal Furigana' : undefined}
                      >
                        【{v.kana}】
                      </span>
                    )}
                  </div>

                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (blindListeningMode && !blindRevealed) setBlindRevealed(true);
                    }}
                    onKeyDown={(e) => {
                      if (blindListeningMode && !blindRevealed && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        setBlindRevealed(true);
                      }
                    }}
                    className={`flex justify-center py-1 transition duration-300 ${
                      blindListeningMode && !blindRevealed ? 'filter blur-md select-none cursor-pointer' : ''
                    }`}
                  >
                    <PitchAccentVisualizer
                      text={v.kana || v.ja}
                      pattern={v.pitchPattern}
                      dropIndex={v.dropIndex}
                      showBadge={true}
                      showContour={true}
                      compact={false}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (isPlaying && (currentPlayingText === v.ja || currentPlayingText === v.kana)) {
                          stop();
                        } else {
                          play(v.ja, v.audio, undefined, v.kana);
                        }
                      }}
                      className={`px-4 py-2.5 rounded-xl ${
                        isPlaying && (currentPlayingText === v.ja || currentPlayingText === v.kana)
                          ? 'bg-primary text-primary-foreground shadow-sm ring-2 ring-primary/40 animate-pulse'
                          : 'bg-[var(--tone-indigo-bg)] hover:brightness-95 border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)]'
                      } text-xs font-medium flex items-center gap-2 transition shadow-2xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                      title="အသံနားထောင်မည် [Space / R]"
                    >
                      <Volume2 className="w-4 h-4 shrink-0" />
                      <span className="font-myanmar">
                        {isPlaying && (currentPlayingText === v.ja || currentPlayingText === v.kana) ? 'ဖွင့်နေသည်...' : 'နားထောင်မည်'}
                      </span>
                      <kbd className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-card border border-border font-mono text-foreground">
                        {getDisplayBadge('PLAY_AUDIO')}
                      </kbd>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (isShadowing3x) {
                          stop();
                        } else {
                          play3xShadowingLoop(v.ja, v.audio, undefined, v.kana);
                        }
                      }}
                      className={`px-3 py-2.5 rounded-xl ${
                        isShadowing3x && (currentPlayingText === v.ja || currentPlayingText === v.kana)
                          ? 'bg-warning text-warning-foreground shadow-sm ring-2 ring-warning/40 animate-pulse'
                          : 'bg-[var(--tone-amber-bg)] hover:brightness-95 border border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)]'
                      } text-xs font-medium flex items-center gap-1.5 transition shadow-2xs cursor-pointer font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                      title="3x Shadowing Loop (1.5s pause between repetitions)"
                    >
                      <span aria-hidden="true">🔁</span>
                      <span>
                        {isShadowing3x && (currentPlayingText === v.ja || currentPlayingText === v.kana)
                          ? `3x (${shadowing3xIteration}/3)`
                          : '🔁 3x Shadowing Loop'}
                      </span>
                    </button>

                    {(replayCount[v.ja] || replayCount[v.kana]) && (
                      <span className="text-[11px] text-muted-foreground font-mono">
                        ဖွင့်ပြီး: {replayCount[v.ja] || replayCount[v.kana]} ကြိမ်
                      </span>
                    )}
                  </div>

                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (blindListeningMode && !blindRevealed) setBlindRevealed(true);
                      if (maskState.hideBurmese) toggleRevealItem(v.id, 'burmese');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (blindListeningMode && !blindRevealed) setBlindRevealed(true);
                        if (maskState.hideBurmese) toggleRevealItem(v.id, 'burmese');
                      }
                    }}
                    className={`pt-4 border-t border-border space-y-2 transition duration-300 ${
                      (blindListeningMode && !blindRevealed) || (maskState.hideBurmese && !revealedItems[v.id]?.burmese)
                        ? 'filter blur-md select-none cursor-pointer'
                        : ''
                    }`}
                    title={maskState.hideBurmese && !revealedItems[v.id]?.burmese ? 'Tap to reveal Burmese meaning' : undefined}
                  >
                    <p className="text-xl font-bold text-foreground font-myanmar leading-relaxed py-0.5">
                      {v.meaningMyanmar || v.my || v.meaningMy || v.en}
                    </p>
                    {v.en && (v.meaningMyanmar || v.my) && (
                      <p className="text-xs sm:text-sm text-muted-foreground">{v.en}</p>
                    )}
                    <StatusBadge tone="neutral" size="xs" uppercase className="font-mono tracking-wider">
                      စကားပြောအပိုင်း: {v.pos}
                    </StatusBadge>
                  </div>
                </m.div>
              </AnimatePresence>
            );
          })()}

          <div className="flex items-center justify-between pt-2 gap-3">
            <button
              type="button"
              onClick={() => {
                const prev = Math.max(0, vocabIndex - 1);
                setVocabIndex(prev);
                setActivePartIndex(Math.floor(prev / 15));
              }}
              disabled={vocabIndex === 0}
              className="px-4 py-2.5 rounded-xl bg-card hover:bg-muted border border-border disabled:opacity-30 text-foreground text-xs font-medium transition cursor-pointer flex items-center gap-1.5 shadow-2xs font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title="ရှေ့ဝေါဟာရ [←]"
            >
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-muted-foreground">
                {getDisplayBadge('PREV_ITEM')}
              </kbd>
              <span>ရှေ့ဝေါဟာရ</span>
            </button>
            {vocabIndex < pack.vocabularies.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  const next = vocabIndex + 1;
                  setVocabIndex(next);
                  setActivePartIndex(Math.floor(next / 15));
                }}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold transition shadow-2xs cursor-pointer flex items-center gap-2 font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                title={`နောက်ဝေါဟာရ [${getDisplayBadge('NEXT_ITEM')}]`}
              >
                <span>နောက်ဝေါဟာရ ({vocabIndex + 1}/{pack.vocabularies.length})</span>
                <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-primary-foreground">
                  {getDisplayBadge('NEXT_ITEM')}
                </kbd>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCurrentStage(3)}
                className="px-5 py-2.5 rounded-xl bg-success hover:brightness-95 text-success-foreground text-xs font-semibold transition shadow-2xs cursor-pointer flex items-center gap-2 font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                title={`ကန်ဂျီသို့ ဆက်သွားမည် [${getDisplayBadge('NEXT_ITEM')}]`}
              >
                <span>ကန်ဂျီသို့ ဆက်သွားမည် →</span>
                <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-success-foreground">
                  {getDisplayBadge('NEXT_ITEM')}
                </kbd>
              </button>
            )}
          </div>
        </PaperCard>
      )}

      {/* STAGE 3: KANJI IN CONTEXT */}
      {currentStage === 3 && (
        <PaperCard variant="default" radius="3xl" padding="lg" accent="indigo" className="space-y-6">
          <div className="space-y-1.5">
            <StatusBadge tone="indigo" size="xs" uppercase className="font-mono font-semibold">
              အဆင့် ၃ • အကြောင်းအရာနှင့် ကန်ဂျီ (Kanji)
            </StatusBadge>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground font-myanmar">
              အခြေခံ ကန်ဂျီစာလုံးများ
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground font-myanmar leading-relaxed py-0.5">
              ကန်ဂျီကို သီးသန့်မဟုတ်ဘဲ စကားလုံးတွဲများနှင့် အတူတကွ လက်တွေ့လေ့လာပါမည်။
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pack.kanjis.map((k) => (
              <PaperCard
                key={k.id}
                variant="subtle"
                radius="2xl"
                padding="md"
                className="space-y-3.5 transition-colors hover:border-[var(--border-strong)]"
              >
                <div className="text-center space-y-1.5">
                  {onSelectKanji ? (
                    <button
                      type="button"
                      onClick={() => onSelectKanji(k.char, k.exampleVocab[0]?.word || k.char)}
                      aria-label={`Inspect Kanji ${k.char} stroke order`}
                      title="Click to inspect stroke order & details"
                      className="text-5xl font-bold font-japanese text-primary leading-none py-1 px-2 rounded-2xl hover:bg-[var(--tone-indigo-bg)] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {k.char}
                    </button>
                  ) : (
                    <div className="text-5xl font-bold font-japanese text-primary leading-none py-1">
                      {k.char}
                    </div>
                  )}
                  <div className="text-sm font-semibold text-foreground font-myanmar leading-relaxed">
                    {k.meaningMyanmar || k.meaningMy || k.meaning}
                  </div>
                  <StatusBadge tone="neutral" size="xs" className="font-mono">
                    ဆွဲချက်: {k.strokes} ချက်
                  </StatusBadge>
                </div>

                <div className="border-t border-border pt-3 text-xs space-y-1.5">
                  <div className="flex flex-wrap justify-between gap-1">
                    <span className="text-muted-foreground font-myanmar">အွန်းယောမိ (Onyomi):</span>
                    <span className="font-japanese text-foreground font-medium">{k.onyomi.join(', ')}</span>
                  </div>
                  <div className="flex flex-wrap justify-between gap-1">
                    <span className="text-muted-foreground font-myanmar">ကွန်းယောမိ (Kunyomi):</span>
                    <span className="font-japanese text-foreground font-medium">{k.kunyomi.join(', ')}</span>
                  </div>
                </div>

                <div className="border-t border-border pt-3 space-y-1.5">
                  <span className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider block">
                    စကားလုံးတွဲ အသုံးအနှုန်းများ:
                  </span>
                  {k.exampleVocab.map((ev, i) => (
                    <div
                      key={i}
                      className="text-xs flex justify-between items-baseline gap-2 bg-card px-2.5 py-1.5 rounded-lg border border-border"
                    >
                      <span className="font-japanese text-foreground font-medium shrink-0">{ev.word}</span>
                      <span className="text-muted-foreground text-[11px] font-myanmar text-right leading-relaxed">
                        {ev.meaningMyanmar || ev.meaningMy || ev.meaning}
                      </span>
                    </div>
                  ))}
                </div>
              </PaperCard>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCurrentStage(4)}
            className="w-full py-4 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 transition shadow-xs cursor-pointer font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>သဒ္ဒါပုံစံများသို့ ဆက်သွားမည် →</span>
            <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-primary-foreground">
              Enter ↵
            </kbd>
            <ArrowRight className="w-4 h-4" />
          </button>
        </PaperCard>
      )}

      {/* STAGE 4: GRAMMAR */}
      {currentStage === 4 && (
        <PaperCard variant="default" radius="3xl" padding="lg" accent="indigo" className="space-y-6">
          <div className="space-y-1.5">
            <StatusBadge tone="indigo" size="xs" uppercase className="font-mono font-semibold">
              အဆင့် ၄ • သဒ္ဒါပုံစံများ (Grammar)
            </StatusBadge>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground font-myanmar">
              အဓိက သဒ္ဒါပုံစံများ
            </h2>
          </div>

          <div className="space-y-4">
            {pack.grammars.map((g) => (
              <PaperCard
                key={g.id}
                variant="subtle"
                radius="2xl"
                padding="md"
                className="space-y-3.5"
              >
                <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-1.5 md:gap-4">
                  <h3 className="text-lg sm:text-xl font-bold font-japanese text-primary shrink-0 break-words">
                    {onSelectKanji ? (
                      <InteractiveKanjiText
                        text={g.pattern}
                        sentenceContext={g.pattern}
                        onInspectKanji={onSelectKanji}
                        kanjiClassName="hover:underline"
                      />
                    ) : (
                      g.pattern
                    )}
                  </h3>
                  <span className="text-xs sm:text-sm text-foreground font-semibold font-myanmar leading-relaxed py-0.5 md:text-right">
                    {g.meaningMyanmar || g.meaningMy || g.meaning}
                  </span>
                </div>

                <div className="bg-card px-3.5 py-2.5 rounded-xl border border-border border-l-2 border-l-primary text-xs font-mono text-foreground break-words">
                  <span className="text-muted-foreground font-myanmar">ဝါကျတည်ဆောက်ပုံ: </span>
                  {g.formation}
                </div>

                {(() => {
                  const headerMeaning = (g.meaningMyanmar || g.meaningMy || g.meaning || '').trim();
                  const primaryExplanation = (g.explanation.my || g.explanationMy || g.explanation.en || '').trim();
                  const englishFallbackExpl = (g.explanation.en || '').trim();
                  const showPrimary =
                    Boolean(primaryExplanation) && primaryExplanation !== headerMeaning;
                  const displayedPrimary = showPrimary
                    ? primaryExplanation
                    : (englishFallbackExpl && englishFallbackExpl !== headerMeaning ? englishFallbackExpl : '');
                  const rawNuance = (g.nuanceExplanationMy || '').trim();
                  const isBoilerplateNuance =
                    rawNuance === `${g.pattern} ၏ သဒ္ဒါအသုံးအနှုန်းနှင့် သတိပြုရမည့် အချက်များ။`;
                  const showNuance =
                    Boolean(rawNuance) &&
                    !isBoilerplateNuance &&
                    rawNuance !== primaryExplanation &&
                    rawNuance !== headerMeaning;
                  return (
                    <>
                      {displayedPrimary && (
                        <p className="text-xs sm:text-sm text-foreground font-myanmar leading-relaxed py-0.5">
                          {displayedPrimary}
                        </p>
                      )}
                      {showNuance && (
                        <p className="text-xs text-[var(--tone-amber-fg)] font-myanmar leading-relaxed py-0.5">
                          {rawNuance}
                        </p>
                      )}
                    </>
                  );
                })()}

                {(() => {
                  const contrastMatch = findMatchingGrammarContrastPair(g.pattern);
                  if (!contrastMatch || !onOpenGrammarContrast) return null;
                  return (
                    <button
                      type="button"
                      data-testid="compare-grammar-btn"
                      onClick={() => onOpenGrammarContrast(contrastMatch.id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-mono bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] hover:brightness-95 transition cursor-pointer"
                    >
                      <span>{`Compare: ${contrastMatch.leftPattern} vs ${contrastMatch.rightPattern}`}</span>
                    </button>
                  );
                })()}

                {g.commonMistakes.length > 0 && (
                  <div className="bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] rounded-xl p-3.5 text-xs text-[var(--tone-amber-fg)] space-y-1.5">
                    <span className="font-semibold block font-myanmar">အမှားဖြစ်လေ့ရှိသော အချက်:</span>
                    {g.commonMistakes.map((m, idx) => (
                      <p key={idx} className="leading-relaxed">• {m}</p>
                    ))}
                  </div>
                )}
              </PaperCard>
            ))}
          </div>

          {(() => {
            const matchingTraps = getMatchingMistakes(pack);
            if (matchingTraps.length === 0) return null;
            return (
              <div className="bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[var(--tone-amber-fg)] font-bold text-xs font-myanmar">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>⚠️ သတိပြုရန် (Common Learner Trap / 言わない!)</span>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenTrapsReference}
                    className="text-[11px] text-[var(--tone-amber-fg)] hover:underline font-mono flex items-center gap-1 cursor-pointer"
                  >
                    <span>All Traps</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                <div className="space-y-3">
                  {matchingTraps.slice(0, 2).map((m) => (
                    <div key={m.id} className="bg-card border border-[var(--tone-amber-border)] rounded-xl p-3.5 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold font-japanese text-[var(--tone-rose-fg)] bg-[var(--tone-rose-bg)] px-2 py-0.5 rounded border border-[var(--tone-rose-border)] line-through">
                          {m.incorrect}
                        </span>
                        <span className="text-xs font-bold font-japanese text-[var(--tone-emerald-fg)] bg-[var(--tone-emerald-bg)] px-2 py-0.5 rounded border border-[var(--tone-emerald-border)]">
                          {m.correct}
                        </span>
                      </div>
                      <p className="text-xs text-foreground font-myanmar leading-relaxed py-0.5">
                        {m.warningBurmese}
                      </p>
                      <p className="text-[11px] text-muted-foreground font-myanmar leading-relaxed py-0.5">
                        {m.detailedExplanationMy}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          <button
            type="button"
            onClick={() => setCurrentStage(5)}
            className="w-full py-4 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 transition shadow-xs cursor-pointer font-myanmar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>နမူနာဝါကျများသို့ ဆက်သွားမည် →</span>
            <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-primary-foreground">
              Enter ↵
            </kbd>
            <ArrowRight className="w-4 h-4" />
          </button>
        </PaperCard>
      )}
    </>
  );
};
