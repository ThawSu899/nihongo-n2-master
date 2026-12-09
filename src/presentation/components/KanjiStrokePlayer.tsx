import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from './ui/Button';
import { getCachedKanjiStrokes, loadKanjiStrokes } from '../utils/kanji-stroke-loader';

export interface KanjiStrokePlayerProps {
  /** Single Kanji character to display and animate. */
  char: string;
  /** Optional fallback stroke count metadata when SVG paths are unavailable or still loading. */
  strokeCount?: number;
  /** Controlled active stroke step (1-based). */
  activeStep?: number;
  /** Callback invoked when the active stroke step changes. */
  onStepChange?: (step: number) => void;
  /** Controlled playback state. */
  isPlaying?: boolean;
  /** Callback invoked when playback state changes. */
  onPlayingChange?: (playing: boolean) => void;
  /** Optional explicit SVG path array (pass `null` or `[]` to test missing-stroke fallback). */
  strokesOverride?: string[] | null;
  /** Label shown on the Play button when paused (defaults to `'Play'`). */
  playLabel?: string;
  /** Box size preset inside the calligraphy frame. */
  size?: 'sm' | 'md' | 'lg';
  /** Whether to render inline Play / Pause / Replay controls below the calligraphy box. */
  showControls?: boolean;
  /** Whether to show numbered step pills below controls. */
  showStepPills?: boolean;
  /** Optional overlay (e.g., handwriting trace canvas) rendered above the grid. */
  overlay?: React.ReactNode;
  /** When true, conceals the main glyph/SVG ink so only the overlay & faint guide remain. */
  hideStrokesForOverlay?: boolean;
  /** Optional stroke duration in milliseconds (defaults to 650ms). */
  stepDurationMs?: number;
  className?: string;
}

const SIZE_BOX_CLASSES: Record<NonNullable<KanjiStrokePlayerProps['size']>, string> = {
  sm: 'w-28 h-28',
  md: 'w-36 h-36',
  lg: 'w-44 h-44',
};

const GLYPH_SIZE_CLASSES: Record<NonNullable<KanjiStrokePlayerProps['size']>, string> = {
  sm: 'text-5xl',
  md: 'text-6xl',
  lg: 'text-7xl',
};

/**
 * Self-contained offline KanjiVG SVG stroke-order animator using CSS stroke-dashoffset.
 * Lazy-loads filtered KanjiVG paths on mount and falls back cleanly when paths are absent.
 */
export const KanjiStrokePlayer: React.FC<KanjiStrokePlayerProps> = ({
  char,
  strokeCount,
  activeStep: controlledStep,
  onStepChange,
  isPlaying: controlledPlaying,
  onPlayingChange,
  strokesOverride,
  playLabel = 'Play',
  size = 'lg',
  showControls = true,
  showStepPills = false,
  overlay,
  hideStrokesForOverlay = false,
  stepDurationMs = 650,
  className = '',
}) => {
  const [loadedStrokes, setLoadedStrokes] = useState<string[] | null | undefined>(() => {
    if (strokesOverride !== undefined) return strokesOverride;
    return getCachedKanjiStrokes(char);
  });

  const [internalStep, setInternalStep] = useState<number>(1);
  const [internalPlaying, setInternalPlaying] = useState<boolean>(false);
  const [playbackRun, setPlaybackRun] = useState<number>(0);

  const strokes = strokesOverride !== undefined ? strokesOverride : loadedStrokes;
  const hasSvgStrokes = Array.isArray(strokes) && strokes.length > 0;
  const totalStrokes = hasSvgStrokes
    ? strokes.length
    : Math.max(1, strokeCount ?? 1);

  const currentStep = Math.min(Math.max(1, controlledStep ?? internalStep), totalStrokes);
  const isPlaying = controlledPlaying ?? internalPlaying;

  const setStep = useCallback(
    (nextStep: number) => {
      const clamped = Math.min(Math.max(1, nextStep), totalStrokes);
      if (controlledStep === undefined) {
        setInternalStep(clamped);
      }
      onStepChange?.(clamped);
    },
    [controlledStep, onStepChange, totalStrokes]
  );

  const setPlaying = useCallback(
    (nextPlaying: boolean) => {
      if (controlledPlaying === undefined) {
        setInternalPlaying(nextPlaying);
      }
      onPlayingChange?.(nextPlaying);
    },
    [controlledPlaying, onPlayingChange]
  );

  // Lazy-load filtered KanjiVG data when char changes (unless overridden in props)
  useEffect(() => {
    if (strokesOverride !== undefined) {
      setLoadedStrokes(strokesOverride);
      return;
    }

    const cached = getCachedKanjiStrokes(char);
    if (cached !== undefined) {
      setLoadedStrokes(cached);
      return;
    }

    let cancelled = false;
    setLoadedStrokes(undefined);

    loadKanjiStrokes(char).then((paths) => {
      if (!cancelled) {
        setLoadedStrokes(paths);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [char, strokesOverride]);

  // Reset internal playback when char changes
  useEffect(() => {
    if (controlledStep === undefined) {
      setInternalStep(1);
    }
    if (controlledPlaying === undefined) {
      setInternalPlaying(false);
    }
    setPlaybackRun((prev) => prev + 1);
  }, [char, controlledStep, controlledPlaying]);

  // Keep a ref for currentStep to advance smoothly without re-creating interval listeners unnecessarily
  const stepRef = useRef(currentStep);
  stepRef.current = currentStep;

  useEffect(() => {
    if (!isPlaying) return;
    if (totalStrokes <= 1) {
      const finishTimer = setTimeout(() => {
        setPlaying(false);
      }, stepDurationMs);
      return () => clearTimeout(finishTimer);
    }

    const timer = setInterval(() => {
      if (stepRef.current >= totalStrokes) {
        setPlaying(false);
      } else {
        setStep(stepRef.current + 1);
      }
    }, stepDurationMs);

    return () => clearInterval(timer);
  }, [isPlaying, totalStrokes, stepDurationMs, setStep, setPlaying]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setPlaying(false);
      return;
    }
    if (currentStep >= totalStrokes) {
      setStep(1);
    }
    setPlaybackRun((prev) => prev + 1);
    setPlaying(true);
  };

  const handleReplay = () => {
    setStep(1);
    setPlaybackRun((prev) => prev + 1);
    setPlaying(true);
  };

  const handleSelectStep = (step: number) => {
    setPlaying(false);
    setStep(step);
  };

  const isMissingData = strokes === null || (Array.isArray(strokes) && strokes.length === 0);

  return (
    <div
      className={`flex flex-col items-center ${className}`.trim()}
      data-testid="kanji-stroke-player"
    >
      {/* 4-Quadrant Japanese Calligraphy Frame */}
      <div
        className={`relative ${SIZE_BOX_CLASSES[size]} rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-strong)] shadow-inner flex items-center justify-center overflow-hidden`}
      >
        {/* Crosshair Calligraphy Guide */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none select-none text-muted-foreground/25"
          viewBox="0 0 100 100"
        >
          <line
            x1="50"
            y1="0"
            x2="50"
            y2="100"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <line
            x1="0"
            y1="50"
            x2="100"
            y2="50"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <rect
            x="2"
            y="2"
            width="96"
            height="96"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
        </svg>

        {/* Active KanjiVG Vector Strokes */}
        {hasSvgStrokes && !hideStrokesForOverlay && (
          <svg
            viewBox="0 0 109 109"
            role="img"
            aria-label={`Stroke order diagram for ${char}`}
            data-testid="kanji-stroke-svg"
            className="relative z-10 w-[86%] h-[86%] overflow-visible"
          >
            {/* Subtle complete ghost skeleton */}
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="4.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-muted-foreground/20"
            >
              {strokes.map((d, idx) => (
                <path key={`ghost-${idx}`} d={d} />
              ))}
            </g>

            {/* Drawn & currently animating strokes up to currentStep */}
            <g fill="none" strokeWidth="4.75" strokeLinecap="round" strokeLinejoin="round">
              {strokes.slice(0, currentStep).map((d, idx) => {
                const isActiveStroke = idx === currentStep - 1;
                const shouldAnimate = isActiveStroke && isPlaying;
                return (
                  <path
                    key={shouldAnimate ? `stroke-${idx}-step-${currentStep}-run-${playbackRun}` : `stroke-${idx}`}
                    d={d}
                    pathLength={1}
                    strokeDasharray={1}
                    strokeDashoffset={shouldAnimate ? undefined : 0}
                    data-stroke-index={idx + 1}
                    className={`${
                      isActiveStroke ? 'text-[var(--primary)]' : 'text-foreground'
                    } ${shouldAnimate ? 'kanji-stroke-animate' : ''}`.trim()}
                    stroke="currentColor"
                  />
                );
              })}
            </g>
          </svg>
        )}

        {/* Fallback Serif Glyph when loading, missing offline SVG data, or overlay trace mode */}
        {(!hasSvgStrokes || hideStrokesForOverlay) && (
          <span
            data-testid="kanji-stroke-fallback-glyph"
            className={`relative z-10 ${GLYPH_SIZE_CLASSES[size]} font-japanese-serif font-bold select-none transition-opacity duration-200 ${
              hideStrokesForOverlay ? 'text-muted-foreground/20' : 'text-foreground'
            }`}
          >
            {char}
          </span>
        )}

        {overlay}
      </div>

      {/* Missing Stroke Data Notice */}
      {isMissingData && !hideStrokesForOverlay && (
        <p
          data-testid="kanji-stroke-missing-notice"
          className="mt-2 text-[11px] font-mono text-muted-foreground text-center"
        >
          筆順データ未登録 · Offline stroke path unavailable
        </p>
      )}

      {/* Playback Controls */}
      {showControls && (
        <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
          <Button
            type="button"
            variant={isPlaying ? 'tint-amber' : 'tint-indigo'}
            size="xs"
            onClick={handleTogglePlay}
            disabled={!hasSvgStrokes || hideStrokesForOverlay}
            data-testid="kanji-stroke-play-btn"
            aria-label={isPlaying ? `Pause ${char} stroke animation` : `${playLabel} ${char} stroke animation`}
            leftIcon={isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            className="font-mono"
          >
            <span>{isPlaying ? 'Pause' : playLabel}</span>
          </Button>

          <Button
            type="button"
            variant="subtle"
            size="xs"
            onClick={handleReplay}
            disabled={!hasSvgStrokes || hideStrokesForOverlay}
            data-testid="kanji-stroke-replay-btn"
            aria-label={`Replay ${char} stroke animation`}
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            className="font-mono"
          >
            <span>Replay</span>
          </Button>
        </div>
      )}

      {/* Optional Step Selector Pills */}
      {showStepPills && hasSvgStrokes && (
        <div className="mt-2.5 flex items-center justify-center gap-1 flex-wrap">
          {strokes.map((_, idx) => {
            const step = idx + 1;
            const isSelected = currentStep === step;
            return (
              <button
                key={step}
                type="button"
                onClick={() => handleSelectStep(step)}
                className={`w-6 h-6 rounded-lg text-[10px] font-mono font-bold flex items-center justify-center transition cursor-pointer ${
                  isSelected
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'bg-card text-muted-foreground hover:bg-muted border border-border'
                }`}
              >
                {step}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
