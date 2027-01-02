import React, { useEffect, useRef } from 'react';
import { m } from 'framer-motion';
import { Headphones } from 'lucide-react';
import { LessonPack } from '../../../domain/models/types';
import { TTS_SPEED_PRESETS } from '../../../domain/audio/tts-engine';
import { PaperCard } from '../ui/PaperCard';
import { InteractiveKanjiText } from '../InteractiveKanjiText';

export function getNextLessonAudioSpeed(currentRate: number): number {
  const idx = TTS_SPEED_PRESETS.findIndex((p) => p.rate === currentRate);
  if (idx === -1) return TTS_SPEED_PRESETS[0].rate;
  return TTS_SPEED_PRESETS[(idx + 1) % TTS_SPEED_PRESETS.length].rate;
}

export interface Stage9ListeningPanelProps {
  listening: LessonPack['listening'];
  isPlaying: boolean;
  isShadowing3x: boolean;
  shadowing3xIteration: number;
  currentPlayingText: string | null;
  hasPlayedAudio?: boolean;
  hasAnsweredListening: boolean;
  showTranscript: boolean;
  showKana: boolean;
  playbackRate?: number;
  onCycleSpeed?: () => void;
  onToggleTranscript: () => void;
  onToggleKana: () => void;
  onPlay: (text: string, audio?: LessonPack['listening']['audio']) => void;
  onPlay3xLoop: (text: string, audio?: LessonPack['listening']['audio']) => void;
  onStop: () => void;
  onInspectKanji?: (char: string, contextText: string) => void;
}

export const Stage9ListeningPanel: React.FC<Stage9ListeningPanelProps> = ({
  listening,
  isPlaying,
  isShadowing3x,
  shadowing3xIteration,
  currentPlayingText,
  hasPlayedAudio = true,
  hasAnsweredListening,
  showTranscript,
  showKana,
  playbackRate,
  onCycleSpeed,
  onToggleTranscript,
  onToggleKana,
  onPlay,
  onPlay3xLoop,
  onStop,
  onInspectKanji,
}) => {
  const canViewTranscript = hasPlayedAudio || hasAnsweredListening;
  const onCycleSpeedRef = useRef(onCycleSpeed);
  onCycleSpeedRef.current = onCycleSpeed;
  const hasCycleSpeed = Boolean(onCycleSpeed);

  useEffect(() => {
    if (!hasCycleSpeed) return;
    const handleKeyS = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key !== 's' && e.key !== 'S') return;
      const target = document.activeElement as HTMLElement | null;
      const tag = (target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      e.preventDefault();
      onCycleSpeedRef.current?.();
    };
    window.addEventListener('keydown', handleKeyS);
    return () => window.removeEventListener('keydown', handleKeyS);
  }, [hasCycleSpeed]);
  return (
    <PaperCard variant="subtle" radius="2xl" padding="md" className="text-center space-y-3 mb-4">
      <span className="text-[11px] text-muted-foreground uppercase font-mono block">
        စကားပြောခန်း: {listening.titleMy || listening.title}
      </span>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            if (isPlaying && currentPlayingText === listening.transcript) {
              onStop();
            } else {
              onPlay(listening.transcript, listening.audio);
            }
          }}
          className={`px-6 py-3 rounded-2xl text-primary-foreground text-xs font-semibold inline-flex items-center gap-2 transition shadow-2xs cursor-pointer font-myanmar ${
            isPlaying && currentPlayingText === listening.transcript
              ? 'bg-primary ring-4 ring-primary/30 animate-pulse'
              : 'bg-primary hover:bg-primary/90'
          }`}
          title="စကားပြောအသံ ဖွင့်မည် [Space]"
        >
          <Headphones className="w-4 h-4" />
          <span>
            {isPlaying && currentPlayingText === listening.transcript
              ? 'စကားပြောအသံ ဖွင့်နေသည်...'
              : 'စကားပြောအသံ ဖွင့်မည်'}
          </span>
          <kbd className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-black/20 border border-white/25 font-mono text-primary-foreground">
            Space
          </kbd>
        </button>

        <button
          type="button"
          onClick={() => {
            if (isShadowing3x && currentPlayingText === listening.transcript) {
              onStop();
            } else {
              onPlay3xLoop(listening.transcript, listening.audio);
            }
          }}
          className={`px-4 py-3 rounded-2xl text-xs font-semibold inline-flex items-center gap-1.5 transition shadow-2xs cursor-pointer border font-myanmar ${
            isShadowing3x && currentPlayingText === listening.transcript
              ? 'bg-warning text-warning-foreground border-warning ring-4 ring-warning/30 animate-pulse'
              : 'bg-[var(--tone-amber-bg)] hover:brightness-95 text-[var(--tone-amber-fg)] border-[var(--tone-amber-border)]'
          }`}
          title="🔁 3x Shadowing Loop (1.5-second pause between repetitions)"
        >
          <span aria-hidden="true">🔁</span>
          <span>
            {isShadowing3x && currentPlayingText === listening.transcript
              ? `3x Loop (${shadowing3xIteration}/3)`
              : '🔁 3x Shadowing Loop'}
          </span>
        </button>
        {onCycleSpeed && (
          <button
            type="button"
            data-testid="listening-speed-cycle-btn"
            onClick={onCycleSpeed}
            title="Cycle playback speed [S]"
            aria-label={`Cycle playback speed, current ${playbackRate ?? 1}x`}
            className="px-3.5 py-3 rounded-2xl text-xs font-mono font-semibold inline-flex items-center gap-1.5 transition shadow-2xs cursor-pointer border bg-card hover:bg-muted text-foreground border-border"
          >
            <span>{playbackRate ?? 1}x</span>
            <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-foreground">
              S
            </kbd>
          </button>
        )}
        <button
          type="button"
          data-testid="listening-transcript-toggle"
          disabled={!canViewTranscript}
          onClick={onToggleTranscript}
          className="px-4 py-3 rounded-2xl text-xs font-semibold inline-flex items-center gap-1.5 transition shadow-2xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border bg-card hover:bg-muted text-foreground border-border font-myanmar"
          title={
            canViewTranscript
              ? 'စကားပြောစာသား၊ Kana နှင့် English ဘာသာပြန် ကြည့်မည်'
              : 'စာသားကြည့်ရန် အသံကို အရင်နားထောင်ပါ (Audio first)'
          }
        >
          <span>
            {!canViewTranscript
              ? '🔒 စာသား/Kana/EN ပြရန် (ဦးစွာနားထောင်ပါ)'
              : showTranscript || hasAnsweredListening
              ? 'စာသား/Kana/EN ပိတ်မည်'
              : 'စာသား/Kana/EN ပြရန်'}
          </span>
        </button>
      </div>
      <div className="text-[11px] text-muted-foreground font-mono flex flex-wrap items-center justify-center gap-1.5 pt-0.5">
        <span className="font-myanmar">ကီးဘုတ်:</span>
        <kbd className="bg-card px-1.5 py-0.5 rounded border border-border text-foreground">Space</kbd>
        <span>/</span>
        <kbd className="bg-card px-1.5 py-0.5 rounded border border-border text-foreground">R</kbd>
        {onCycleSpeed && (
          <>
            <span>/</span>
            <kbd className="bg-card px-1.5 py-0.5 rounded border border-border text-foreground">S</kbd>
          </>
        )}
      </div>
      {canViewTranscript && (hasAnsweredListening || showTranscript) && (
        <m.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-4 pt-3 border-t border-border text-left text-xs bg-card p-4 rounded-xl border shadow-2xs space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] text-muted-foreground uppercase font-mono font-sans">
              စကားပြောစာသား (ဖွင့်ပြထားသည်):
            </span>
            {Array.isArray(listening.turns) && listening.turns.length > 0 && (
              <button
                type="button"
                data-testid="listening-kana-toggle"
                onClick={onToggleKana}
                className="px-2 py-0.5 rounded-lg border border-border bg-[var(--surface-subtle)] hover:bg-muted text-[10px] font-mono text-foreground cursor-pointer transition"
              >
                {showKana ? 'Kana: ON' : 'Kana: OFF'}
              </button>
            )}
          </div>

          {Array.isArray(listening.turns) && listening.turns.length > 0 ? (
            <div className="space-y-2.5">
              {listening.turns.map((turn, tIdx) => {
                const turnMy = turn.myanmar || turn.translationMy || turn.my;
                return (
                  <div
                    key={tIdx}
                    data-testid={`listening-turn-${tIdx}`}
                    className="rounded-lg bg-[var(--surface-subtle)] border border-border p-2.5 space-y-1"
                  >
                    <div className="font-mono text-[10px] font-bold text-primary">
                      {turn.speaker}
                    </div>
                    <div className="font-japanese text-xs sm:text-sm text-foreground leading-relaxed">
                      {onInspectKanji ? (
                        <InteractiveKanjiText
                          text={turn.ja}
                          sentenceContext={turn.ja}
                          onInspectKanji={onInspectKanji}
                          kanjiClassName="hover:text-primary"
                        />
                      ) : (
                        turn.ja
                      )}
                    </div>
                    {showKana && turn.kana && turn.kana !== turn.ja && (
                      <div
                        data-testid={`listening-turn-kana-${tIdx}`}
                        className="font-japanese text-[11px] text-[var(--tone-indigo-fg)] leading-relaxed"
                      >
                        {turn.kana}
                      </div>
                    )}
                    {turn.en && (
                      <div
                        data-testid={`listening-turn-en-${tIdx}`}
                        className="font-sans text-[11px] text-muted-foreground leading-relaxed"
                      >
                        {turn.en}
                      </div>
                    )}
                    {turnMy && (
                      <div className="font-myanmar text-[11px] text-muted-foreground leading-[1.68] py-0.5">
                        {turnMy}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="font-japanese text-foreground whitespace-pre-line leading-relaxed">
              {onInspectKanji ? (
                <InteractiveKanjiText
                  text={listening.transcript}
                  sentenceContext={listening.transcript}
                  onInspectKanji={onInspectKanji}
                  kanjiClassName="hover:text-primary"
                />
              ) : (
                listening.transcript
              )}
            </div>
          )}
        </m.div>
      )}
    </PaperCard>
  );
};
