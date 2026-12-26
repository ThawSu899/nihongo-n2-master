import React from 'react';
import { Headphones } from 'lucide-react';
import { TTS_SPEED_PRESETS } from '../../../domain/audio/tts-engine';

export interface LessonAudioToolbarProps {
  blindListeningMode: boolean;
  isSpeakingTts: boolean;
  isLooping3x: boolean;
  playbackRate: number;
  onToggleBlindMode: () => void;
  onPlayCurrent: () => void;
  onToggle3xLoop: () => void;
  onOpenNotebookLm: () => void;
  onSelectSpeed: (rate: number) => void;
}

export const LessonAudioToolbar: React.FC<LessonAudioToolbarProps> = ({
  blindListeningMode,
  isSpeakingTts,
  isLooping3x,
  playbackRate,
  onToggleBlindMode,
  onPlayCurrent,
  onToggle3xLoop,
  onOpenNotebookLm,
  onSelectSpeed,
}) => {
  return (
    <div className="pt-2.5 border-t border-border flex flex-wrap items-center justify-between gap-2 text-xs">
      <div className="flex items-center flex-wrap gap-1.5">
        {/* Blind Listening Mode Toggle */}
        <button
          type="button"
          onClick={onToggleBlindMode}
          className={`px-3 py-1.5 rounded-xl border font-medium flex items-center gap-1.5 transition cursor-pointer font-myanmar leading-[1.68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            blindListeningMode
              ? 'bg-primary text-primary-foreground border-primary shadow-2xs font-semibold'
              : 'bg-[var(--surface-subtle)] hover:bg-muted text-foreground border-border'
          }`}
          title="Blind Listening Mode: Blurs/hides Japanese and Burmese text until audio completes or clicked"
        >
          <span aria-hidden="true">🎧</span>
          <span>Blind Listening Mode (အသံအရင်နားထောင်မည်)</span>
          {blindListeningMode && (
            <span className="ml-1 text-[10px] bg-black/25 text-white px-1.5 py-0.5 rounded-md font-sans">
              ON
            </span>
          )}
        </button>

        {/* Play Button */}
        <button
          type="button"
          onClick={onPlayCurrent}
          className={`px-3 py-1.5 rounded-xl border font-medium flex items-center gap-1.5 transition cursor-pointer font-myanmar leading-[1.68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            isSpeakingTts && !isLooping3x
              ? 'bg-primary text-primary-foreground border-primary shadow-2xs animate-pulse'
              : 'bg-[var(--surface-subtle)] hover:bg-muted text-foreground border-border'
          }`}
          title="🔊 Play Japanese Audio for current stage (Keyboard shortcut: R)"
        >
          <span aria-hidden="true">🔊</span>
          <span>အသံနားထောင်မည် (Play)</span>
          <kbd className="hidden sm:inline-block ml-1 px-1.5 py-0.5 rounded bg-muted text-foreground border border-border font-mono text-[10px]">
            R
          </kbd>
        </button>

        {/* 3x Loop Button */}
        <button
          type="button"
          onClick={onToggle3xLoop}
          className={`px-3 py-1.5 rounded-xl border font-medium flex items-center gap-1.5 transition cursor-pointer font-myanmar leading-[1.68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            isLooping3x
              ? 'bg-success text-success-foreground border-success shadow-2xs animate-pulse'
              : 'bg-[var(--surface-subtle)] hover:bg-muted text-foreground border-border'
          }`}
          title="🔁 3x Loop: Plays Japanese text 3 times with a 1200ms pause between repetitions"
        >
          <span className={isLooping3x ? 'animate-spin' : ''} aria-hidden="true">🔁</span>
          <span>{isLooping3x ? '3x Looping...' : '3x Loop'}</span>
        </button>

        {/* NotebookLM One-Click Bridge Button */}
        <button
          type="button"
          data-testid="open-notebooklm-bridge"
          onClick={onOpenNotebookLm}
          className="px-3 py-1.5 rounded-xl border font-medium flex items-center gap-1.5 transition cursor-pointer bg-[var(--tone-indigo-bg)] hover:brightness-95 text-[var(--tone-indigo-fg)] border-[var(--tone-indigo-border)] font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title="Open NotebookLM Audio Overview Bridge"
        >
          <Headphones className="w-3.5 h-3.5 shrink-0" />
          <span>NotebookLM</span>
        </button>
      </div>

      {/* Speed Presets */}
      <div className="flex items-center gap-1 bg-[var(--surface-subtle)] px-2 py-1 rounded-xl border border-border">
        <span className="text-[10px] text-muted-foreground font-mono mr-1">Speed:</span>
        {TTS_SPEED_PRESETS.map((preset) => (
          <button
            key={preset.rate}
            type="button"
            onClick={() => onSelectSpeed(preset.rate)}
            className={`px-2.5 py-1 rounded-lg text-[11px] transition cursor-pointer font-myanmar leading-[1.68] whitespace-nowrap ${
              playbackRate === preset.rate
                ? 'bg-primary text-primary-foreground font-bold shadow-2xs'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
            title={preset.labelBurmese}
          >
            {preset.labelBurmese}
          </button>
        ))}
      </div>
    </div>
  );
};
