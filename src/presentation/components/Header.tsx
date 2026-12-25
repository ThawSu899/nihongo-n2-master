import React, { useState, useEffect } from 'react';
import { Clock, ShieldCheck, Flame, Database, Search, Sun, Moon, Cloud, CloudOff, Wifi, WifiOff, Palette } from 'lucide-react';
import { UserProfile } from '../../domain/models/types';
import {
  getStoredTheme,
  applyTheme,
  ThemeMode,
  getStoredPalette,
  applyPalette,
  ColorPalette,
  VALID_PALETTES,
  PALETTE_CATALOG,
} from '../../services/theme';
import { isGoogleConnected, auth } from '../../integrations/auth/firebase-auth';
import { StatusBadge } from './ui/StatusBadge';

interface HeaderProps {
  profile: UserProfile;
  todayMinutes: number;
  onNavigate: (view: string) => void;
  activeLevel?: string;
  isTestActive?: boolean;
  onOpenDiagnostics?: () => void;
  onOpenSearch?: () => void;
  timerRemainingSec?: number | null;
  isPomodoroRunning?: boolean;
  isPomodoroSprint?: boolean;
}

function formatMiniCountdown(totalSec: number): string {
  const mins = Math.floor(Math.max(0, totalSec) / 60);
  const secs = Math.max(0, totalSec) % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  todayMinutes,
  onNavigate,
  activeLevel,
  isTestActive = false,
  onOpenDiagnostics,
  onOpenSearch,
  timerRemainingSec = null,
  isPomodoroRunning = false,
  isPomodoroSprint = false,
}) => {
  const displayLevel = activeLevel || profile.level;
  const goalMinutes = profile.dailyTargetMinutes || 360;
  const progressPercent = Math.min(100, Math.round((todayMinutes / goalMinutes) * 100));
  const goalLabel =
    goalMinutes >= 60 && goalMinutes % 60 === 0 ? `${goalMinutes / 60}h` : `${goalMinutes}m`;

  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark') ? 'dark' : getStoredTheme();
    }
    return 'light';
  });
  const [palette, setPalette] = useState<ColorPalette>(() => getStoredPalette());

  const [isGoogleAuthConnected, setIsGoogleAuthConnected] = useState<boolean>(() => isGoogleConnected());
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    setIsGoogleAuthConnected(isGoogleConnected());
    const unsubscribe = auth.onAuthStateChanged(() => {
      setIsGoogleAuthConnected(isGoogleConnected());
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleThemeChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ theme: ThemeMode }>;
      if (customEvent.detail?.theme) {
        setTheme(customEvent.detail.theme);
      }
    };
    const handlePaletteChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ palette: ColorPalette }>;
      if (customEvent.detail?.palette) {
        setPalette(customEvent.detail.palette);
      }
    };
    window.addEventListener('theme-change', handleThemeChange);
    window.addEventListener('palette-change', handlePaletteChange);
    return () => {
      window.removeEventListener('theme-change', handleThemeChange);
      window.removeEventListener('palette-change', handlePaletteChange);
    };
  }, []);

  const handleCyclePalette = () => {
    const idx = VALID_PALETTES.indexOf(palette);
    const next = VALID_PALETTES[(idx + 1) % VALID_PALETTES.length];
    setPalette(next);
    applyPalette(next);
  };

  const handleToggleTheme = () => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    applyTheme(nextTheme);
  };

  return (
    <header className="sticky top-0 z-20 bg-surface md:bg-surface/95 md:backdrop-blur-md border-b border-border px-3 sm:px-6 lg:px-8 py-2.5 transition-colors text-foreground">
      <div className="flex items-center justify-between gap-2 sm:gap-3 max-w-7xl mx-auto">
        {/* Left: Mobile Brand Mon / Desktop Breadcrumb */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {/* Mobile Only Brand Mon */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="md:hidden flex items-center space-x-2 cursor-pointer group text-left min-w-0"
          >
            <div className="w-7 h-7 rounded-lg bg-primary border border-primary/30 flex items-center justify-center font-bold text-primary-foreground shadow-2xs text-xs font-japanese shrink-0">
              日
            </div>
            <div className="flex items-center space-x-1.5 min-w-0">
              <span className="hidden sm:inline font-bold text-xs text-foreground tracking-tight font-sans whitespace-nowrap">
                NIHONGO N2
              </span>
              <StatusBadge tone="indigo" size="xs" className="font-mono font-bold shrink-0 whitespace-nowrap">
                {displayLevel}
              </StatusBadge>
            </div>
          </button>

          {/* Desktop Breadcrumb Status */}
          <div className="hidden md:flex items-center flex-nowrap gap-x-2 text-xs min-w-0">
            <span className="font-semibold text-foreground truncate max-w-[100px] lg:max-w-[120px] xl:max-w-[140px]">
              {profile.name || 'Learner'}
            </span>
            <StatusBadge tone="indigo" size="xs" className="font-mono font-bold shrink-0 whitespace-nowrap">
              {displayLevel} Track
            </StatusBadge>
            <StatusBadge
              data-testid="header-network-status"
              tone={isOnline ? 'emerald' : 'amber'}
              size="xs"
              icon={isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              className="font-mono shrink-0 whitespace-nowrap"
              title={
                isOnline
                  ? 'Connected: Cloud Backup & AI Tutor available'
                  : 'Offline Mode: SRS, Lessons & Cached Packs continue normally'
              }
            >
              {isOnline ? 'Online' : 'Offline Mode'}
            </StatusBadge>
            {timerRemainingSec !== null && timerRemainingSec > 0 && (
              <StatusBadge
                data-testid="header-pomodoro-pill"
                tone={isPomodoroRunning ? 'rose' : 'amber'}
                size="xs"
                pulse={isPomodoroRunning}
                dot={isPomodoroRunning}
                className="font-mono tabular-nums shrink-0 whitespace-nowrap"
                title={
                  isPomodoroSprint
                    ? 'Active 25m Pomodoro focus timer'
                    : 'Active study session timer'
                }
              >
                {`${isPomodoroSprint ? '🍅 ' : '⏱ '}${formatMiniCountdown(timerRemainingSec)}`}
              </StatusBadge>
            )}
            <span className="text-[var(--tone-emerald-fg)] hidden 2xl:inline-flex items-center text-[11px] font-medium shrink-0 whitespace-nowrap">
              <ShieldCheck className="w-3.5 h-3.5 mr-1 shrink-0" /> Offline DB Synced
            </span>
            <span
              className={`hidden 2xl:inline-flex items-center text-[11px] font-medium shrink-0 whitespace-nowrap ${
                isGoogleAuthConnected ? 'text-[var(--tone-indigo-fg)]' : 'text-muted-foreground'
              }`}
            >
              {isGoogleAuthConnected ? (
                <>
                  <Cloud className="w-3.5 h-3.5 mr-1 shrink-0" /> Google Connected
                </>
              ) : (
                <>
                  <CloudOff className="w-3.5 h-3.5 mr-1 shrink-0" /> Google Offline
                </>
              )}
            </span>
          </div>
        </div>

        {/* Center: Daily Progress Meter (hidden in narrow md+sidebar band to prevent tablet overflow) */}
        <div
          className={`hidden sm:flex md:hidden lg:flex items-center space-x-2 bg-muted px-2.5 sm:px-3 py-1.5 rounded-full border border-border shrink-0 ${
            isTestActive ? 'opacity-75' : ''
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
          <div className="w-16 xl:w-20 bg-border rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-primary h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs text-foreground font-medium font-mono tabular-nums whitespace-nowrap">
            {todayMinutes}m / {goalMinutes}m{' '}
            <span className="text-muted-foreground font-normal hidden 2xl:inline">
              {`(${(todayMinutes / 60).toFixed(1)}h / ${goalLabel})`}
            </span>
          </span>
        </div>

        {/* Right Status Actions */}
        <div className="flex items-center gap-1 sm:gap-1.5 xl:gap-2 shrink-0">
          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              title="Global Quick Search (Ctrl+K or /)"
              className="h-8 flex items-center space-x-1.5 px-2 sm:px-2.5 rounded-xl bg-card hover:bg-muted border border-border text-xs text-card-foreground font-medium transition-colors cursor-pointer active:scale-95 group shadow-2xs whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
              <span className="hidden sm:inline text-muted-foreground group-hover:text-foreground">Search</span>
              <kbd className="hidden sm:inline px-1.5 py-0.5 rounded bg-muted border border-border text-[10px] text-muted-foreground font-mono">
                /
              </kbd>
            </button>
          )}

          {profile.studyStreakDays && profile.studyStreakDays > 0 ? (
            <StatusBadge tone="amber" size="sm" icon={<Flame className="w-3.5 h-3.5" />} className="h-8 rounded-xl font-mono font-semibold tabular-nums whitespace-nowrap shrink-0">
              {profile.studyStreakDays}d
            </StatusBadge>
          ) : null}

          {onOpenDiagnostics && (
            <button
              type="button"
              onClick={onOpenDiagnostics}
              title="Inspect PWA Offline Storage & Dexie Sync Diagnostics"
              aria-label="Inspect Offline Storage Diagnostics"
              className="h-8 flex items-center space-x-1.5 px-2 sm:px-2.5 rounded-xl bg-card hover:bg-muted border border-border text-xs text-card-foreground font-medium transition-colors cursor-pointer active:scale-95 group shadow-2xs shrink-0"
            >
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
              </span>
              <Database className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          )}

          {/* Google Sign-In Status Indicator */}
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            title={
              isGoogleAuthConnected
                ? 'Google Account Connected (Cloud Backup Active) - Open Settings'
                : 'Google Account Disconnected (Local Offline Only) - Click to connect in Settings'
            }
            aria-label="Google Account Connection Status"
            className="h-8 flex items-center space-x-1.5 px-2 sm:px-2.5 rounded-xl bg-card hover:bg-muted border border-border text-xs text-card-foreground font-medium transition-colors cursor-pointer active:scale-95 group shadow-2xs whitespace-nowrap shrink-0"
          >
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              {isGoogleAuthConnected && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              )}
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  isGoogleAuthConnected ? 'bg-primary' : 'bg-muted-foreground/40'
                }`}
              />
            </span>
            <Cloud className={`w-3.5 h-3.5 shrink-0 ${isGoogleAuthConnected ? 'text-primary' : 'text-muted-foreground'}`} />
            <span className="hidden xl:inline text-[11px] text-muted-foreground group-hover:text-foreground whitespace-nowrap">
              {isGoogleAuthConnected ? 'Google Sync' : 'Offline'}
            </span>
          </button>

          {/* Color Palette Quick Switcher */}
          <button
            type="button"
            data-testid="header-palette-btn"
            onClick={handleCyclePalette}
            title={`Color Palette: ${PALETTE_CATALOG[palette].label} — Click to switch theme color`}
            aria-label={`Color Palette ${PALETTE_CATALOG[palette].label}`}
            className="h-8 flex items-center space-x-1.5 px-2 sm:px-2.5 rounded-xl bg-card hover:bg-muted border border-border text-xs text-card-foreground font-medium transition-colors cursor-pointer active:scale-95 group shadow-2xs shrink-0"
          >
            <span
              aria-hidden="true"
              className="w-3 h-3 rounded-full shrink-0 border border-black/10 dark:border-white/20"
              style={{ backgroundColor: PALETTE_CATALOG[palette].swatchHex }}
            />
            <Palette className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors sm:hidden" />
          </button>

          {/* Light / Dark Theme Switch Button */}
          <button
            type="button"
            onClick={handleToggleTheme}
            title={theme === 'dark' ? 'Switch to Light Theme (Modern Academic Paper)' : 'Switch to Dark Theme (Obsidian Glass)'}
            aria-label={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            className="h-8 flex items-center space-x-1.5 px-2 sm:px-2.5 rounded-xl bg-card hover:bg-muted border border-border text-xs text-card-foreground font-medium transition-colors cursor-pointer active:scale-95 group shadow-2xs whitespace-nowrap shrink-0"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-[var(--tone-amber-fg)] group-hover:rotate-45 transition-transform shrink-0" />
                <span className="hidden xl:inline text-muted-foreground group-hover:text-foreground">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                <span className="hidden xl:inline text-muted-foreground group-hover:text-foreground">Dark</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
