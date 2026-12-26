import React, { useState } from 'react';
import {
  Play,
  Pause,
  CheckCircle,
  SkipForward,
  ChevronUp,
  ChevronDown,
  Flame,
  Minimize2,
  Maximize2,
} from 'lucide-react';
import { StudyTimerState } from '../../domain/models/types';
import {
  PomodoroFocusEngine,
  PomodoroMilestone,
} from '../../domain/timer/pomodoro-focus-engine';
import { StatusBadge } from './ui/StatusBadge';

export interface TimerWidgetProps {
  timerState: StudyTimerState;
  elapsedSec: number;
  remainingSec: number;
  isIdlePaused: boolean;
  onPause: () => void;
  onResume: () => void;
  onFinish: () => void;
  onSkip: () => void;
  todayStudiedMinutes: number;
  onStartPomodoro?: (durationMinutes?: number) => void;
}

export const TimerWidget: React.FC<TimerWidgetProps> = ({
  timerState,
  elapsedSec,
  remainingSec,
  isIdlePaused,
  onPause,
  onResume,
  onFinish,
  onSkip,
  todayStudiedMinutes,
  onStartPomodoro,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [celebration, setCelebration] = useState<PomodoroMilestone | null>(null);
  const [todayStreak, setTodayStreak] = useState<number>(() =>
    PomodoroFocusEngine.getTodayStreak()
  );

  if (timerState.state === 'idle') {
    return null;
  }

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const targetSec = timerState.targetMinutes * 60;
  const progressRatio = Math.min(1, Math.max(0, elapsedSec / (targetSec || 1)));

  // SVG circular countdown metrics (r = 14, C ~ 87.96)
  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - progressRatio * circumference;

  const isRunning = timerState.state === 'running' && !isIdlePaused;
  const blockTitle =
    timerState.blockId?.replace('block_', '').replace('_', ' ').toUpperCase() || 'STUDY BLOCK';

  const isPomodoroSprint =
    timerState.targetMinutes === 25 || timerState.blockId?.includes('pomodoro');

  const handleFinish = () => {
    const res = PomodoroFocusEngine.logCompletedSession(
      timerState.targetMinutes,
      timerState.blockId || 'block_pomodoro_sprint'
    );
    setTodayStreak(res.streakCount);
    setCelebration(res.milestone);
    onFinish();
  };

  const currentMilestone = celebration || PomodoroFocusEngine.getMilestoneCelebration(todayStreak);

  // Minimized Mode: Ultra-compact, single-line docked focus strip
  if (isMinimized) {
    return (
      <aside
        aria-label="Active Study Timer Dock (Minimized)"
        className="w-full bg-surface md:bg-surface/95 md:backdrop-blur-md border-b border-border shadow-2xs z-20 transition-all select-none"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-3">
          {/* Left: Mini Ring + Time + Title */}
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="relative w-7 h-7 flex items-center justify-center shrink-0">
              <svg aria-hidden="true" className="w-7 h-7 transform -rotate-90" viewBox="0 0 36 36">
                <circle
                  cx="18"
                  cy="18"
                  r={radius}
                  className="stroke-muted"
                  strokeWidth="3"
                  fill="transparent"
                />
                <circle
                  cx="18"
                  cy="18"
                  r={radius}
                  stroke={isPomodoroSprint ? 'var(--destructive)' : isRunning ? 'var(--success)' : 'var(--warning)'}
                  strokeWidth="3.2"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-300"
                />
              </svg>
              <button
                type="button"
                onClick={isRunning ? onPause : onResume}
                className="absolute inset-0 m-auto w-5 h-5 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground transition cursor-pointer after:content-[''] after:absolute after:-inset-3"
                title={isRunning ? 'Pause Timer' : 'Resume Timer'}
                aria-label={isRunning ? 'Pause Timer' : 'Resume Timer'}
              >
                {isRunning ? (
                  <Pause className="w-2.5 h-2.5 fill-current" />
                ) : (
                  <Play className="w-2.5 h-2.5 ml-0.5 fill-current" />
                )}
              </button>
            </div>

            <span className="text-xs font-bold font-mono tracking-wider tabular-nums text-foreground shrink-0">
              {formatTime(remainingSec)}
            </span>

            <span className="text-[11px] font-semibold text-muted-foreground truncate hidden sm:inline">
              {blockTitle}
            </span>

            {isPomodoroSprint && (
              <StatusBadge tone="rose" size="xs" className="font-mono font-bold hidden xs:inline-flex shrink-0">
                🍅 25m
              </StatusBadge>
            )}

            {isIdlePaused && (
              <StatusBadge tone="amber" size="xs" className="font-mono shrink-0">
                PAUSED
              </StatusBadge>
            )}
          </div>

          {/* Right: Streak & Expand Controls */}
          <div className="flex items-center space-x-2 shrink-0">
            {todayStreak > 0 && (
              <span className="text-[11px] text-[var(--tone-amber-fg)] font-mono font-bold hidden sm:inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" /> {todayStreak}d
              </span>
            )}

            <button
              type="button"
              onClick={handleFinish}
              className="py-1 px-2.5 rounded-lg bg-[var(--tone-emerald-bg)] hover:brightness-95 border border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] text-xs font-semibold flex items-center gap-1 transition cursor-pointer active:scale-95"
              title="Complete Current Study Block"
            >
              <CheckCircle className="w-3 h-3" />
              <span className="hidden sm:inline">Complete</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMinimized(false)}
              className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer flex items-center gap-1 text-xs"
              title="Expand Timer Controls"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden md:inline text-[11px] font-medium">Expand</span>
            </button>
          </div>
        </div>
      </aside>
    );
  }

  // Standard Mode: Dedicated Dock Bar (In document flow below Header, 100% non-overlapping)
  return (
    <aside
      aria-label="Active Study Timer Dock"
      className="w-full bg-surface md:bg-surface/95 md:backdrop-blur-md border-b border-border shadow-2xs z-20 transition-all select-none"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        {/* Main Dock Row */}
        <div className="flex items-center justify-between gap-3">
          {/* Left: Progress Ring + Time + Block Info */}
          <div className="flex items-center space-x-3 min-w-0">
            <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
              <svg aria-hidden="true" className="w-8 h-8 transform -rotate-90" viewBox="0 0 36 36">
                <circle
                  cx="18"
                  cy="18"
                  r={radius}
                  className="stroke-muted"
                  strokeWidth="3"
                  fill="transparent"
                />
                <circle
                  cx="18"
                  cy="18"
                  r={radius}
                  stroke={isPomodoroSprint ? 'var(--destructive)' : isRunning ? 'var(--success)' : 'var(--warning)'}
                  strokeWidth="3.2"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-300"
                />
              </svg>

              <button
                type="button"
                onClick={isRunning ? onPause : onResume}
                className="absolute inset-0 m-auto w-6 h-6 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground transition cursor-pointer after:content-[''] after:absolute after:-inset-2.5"
                title={isRunning ? 'Pause Timer' : 'Resume Timer'}
                aria-label={isRunning ? 'Pause Timer' : 'Resume Timer'}
              >
                {isRunning ? (
                  <Pause className="w-3 h-3 fill-current" />
                ) : (
                  <Play className="w-3 h-3 ml-0.5 fill-current" />
                )}
              </button>
            </div>

            <div className="flex items-center space-x-2 min-w-0">
              <span className="text-sm font-bold text-foreground font-mono tracking-wider tabular-nums shrink-0">
                {formatTime(remainingSec)}
              </span>

              <span className="text-xs font-semibold text-foreground truncate max-w-[120px] sm:max-w-[200px]">
                {blockTitle}
              </span>

              {isPomodoroSprint && (
                <StatusBadge tone="rose" size="xs" className="font-mono font-bold hidden xs:inline-flex shrink-0">
                  🍅 25m Sprint
                </StatusBadge>
              )}

              {isIdlePaused && (
                <StatusBadge tone="amber" size="xs" className="font-mono shrink-0">
                  PAUSED
                </StatusBadge>
              )}
            </div>
          </div>

          {/* Right: Quick Actions + Details Toggle + Minimize */}
          <div className="flex items-center space-x-2 shrink-0">
            <button
              type="button"
              onClick={handleFinish}
              className="py-1 px-2.5 rounded-lg bg-[var(--tone-emerald-bg)] hover:brightness-95 border border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] text-xs font-semibold flex items-center gap-1 transition cursor-pointer active:scale-95"
              title="Complete Study Block"
              aria-label="Complete Study Block"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Complete</span>
            </button>

            <button
              type="button"
              onClick={onSkip}
              className="py-1 px-2 rounded-lg bg-muted hover:bg-muted/80 border border-border text-foreground text-xs font-medium flex items-center transition cursor-pointer active:scale-95"
              title="Skip Block"
              aria-label="Skip Block"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer"
              title={isExpanded ? 'Collapse Details' : 'Expand Details'}
              aria-label={isExpanded ? 'Collapse Details' : 'Expand Details'}
              aria-expanded={isExpanded}
            >
              {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              className="p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer"
              title="Minimize to Compact Bar"
              aria-label="Minimize to Compact Bar"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Expandable Details Pane (In Document Flow) */}
        {isExpanded && (
          <div className="mt-2.5 pt-2.5 border-t border-border space-y-2 text-xs animate-in fade-in duration-150">
            {/* Pomodoro Focus Sprint Milestone Celebration in Burmese */}
            <div className="bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] rounded-xl p-2.5 space-y-1">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-bold text-[var(--tone-rose-fg)] flex items-center space-x-1">
                  <Flame className="w-3.5 h-3.5 shrink-0" />
                  <span>၂၅ မိနစ် Pomodoro Sprint</span>
                </span>
                <StatusBadge tone="rose" size="xs" className="font-mono font-bold tabular-nums">
                  {todayStreak} Sessions
                </StatusBadge>
              </div>
              <p className="text-[11px] text-[var(--tone-rose-fg)] leading-relaxed font-myanmar">
                {currentMilestone.burmese}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between text-muted-foreground text-[11px] font-mono tabular-nums gap-2">
              <span>Elapsed: {formatTime(elapsedSec)}</span>
              <span>Target: {timerState.targetMinutes}m</span>
              <span>Today Total: {todayStudiedMinutes}m</span>
            </div>

            {/* Start Next Pomodoro sprint shortcut if provided */}
            {onStartPomodoro && (
              <button
                type="button"
                onClick={() => onStartPomodoro(25)}
                className="w-full py-1.5 px-2 rounded-lg bg-[var(--tone-rose-bg)] hover:brightness-95 border border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] text-[11px] font-bold font-myanmar leading-relaxed flex items-center justify-center space-x-1 transition cursor-pointer"
              >
                <span>🍅 ၂၅ မိနစ် Pomodoro အသစ်စတင်မည်</span>
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
