import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Home,
  BookOpen,
  Play,
  Layers,
  CheckSquare,
  BarChart2,
  Settings,
  Sparkles,
  Clock,
  Database,
  Search,
  Menu,
  ChevronRight,
  Mic,
  Flame,
  Library,
  Award,
  Bot,
  TrendingUp,
  PanelLeft,
  PanelLeftClose,
  FileText,
} from 'lucide-react';
import { UserProfile } from '../../domain/models/types';
import { ModalShell } from './ui/ModalShell';
import { PaperCard } from './ui/PaperCard';
import { StatusBadge } from './ui/StatusBadge';

export const SIDEBAR_COLLAPSED_STORAGE_KEY = 'nihongo_sidebar_collapsed_v1';
export const AITUTOR_SIDEBAR_COLLAPSED_STORAGE_KEY = 'nihongo_aitutor_sidebar_collapsed_v1';

interface NavigationProps {
  currentView: string;
  onNavigate: (view: string) => void;
  dueSrsCount: number;
  hasActiveSession?: boolean;
  isTestActive?: boolean;
  focusMode?: boolean;
  todayMinutes?: number;
  goalMinutes?: number;
  profile?: UserProfile | null;
  activeLevel?: string;
  onOpenDiagnostics?: () => void;
  onOpenSearch?: () => void;
  onOpenNotesHub?: () => void;
}

interface NavItemConfig {
  id: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  isAction?: boolean;
  badge?: string | number;
  mobileDescription?: string;
  mobileIconClass?: string;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentView,
  onNavigate,
  dueSrsCount,
  hasActiveSession,
  isTestActive = false,
  focusMode = false,
  todayMinutes = 0,
  goalMinutes = 360,
  profile,
  activeLevel,
  onOpenDiagnostics,
  onOpenSearch,
  onOpenNotesHub,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isGeneralCollapsed, setIsGeneralCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') return false;
    try {
      return window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isFocusCollapsed, setIsFocusCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') return true;
    try {
      const saved = window.localStorage.getItem(AITUTOR_SIDEBAR_COLLAPSED_STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const isSidebarCollapsed = focusMode ? isFocusCollapsed : isGeneralCollapsed;

  const handleToggleSidebarCollapse = () => {
    if (focusMode) {
      setIsFocusCollapsed((prev) => {
        const next = !prev;
        if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
          try {
            window.localStorage.setItem(AITUTOR_SIDEBAR_COLLAPSED_STORAGE_KEY, String(next));
          } catch {
            // Ignore storage quota issues
          }
        }
        return next;
      });
    } else {
      setIsGeneralCollapsed((prev) => {
        const next = !prev;
        if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
          try {
            window.localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, String(next));
          } catch {
            // Ignore storage quota issues
          }
        }
        return next;
      });
    }
  };

  // Group 1: Core Daily Learning
  const coreNavItems: NavItemConfig[] = [
    { id: 'home', label: 'Dashboard', icon: Home, shortLabel: 'Home' },
    { id: 'curriculum', label: 'Curriculum (174)', icon: BookOpen, shortLabel: 'Curriculum' },
    {
      id: 'player',
      label: hasActiveSession ? 'Continue Lesson' : 'Study Room',
      shortLabel: hasActiveSession ? 'Continue' : 'Study',
      icon: Play,
      isAction: true,
      badge: hasActiveSession ? 'Active' : undefined,
    },
    {
      id: 'srs',
      label: 'SRS Flashcards',
      shortLabel: 'SRS',
      icon: Layers,
      badge: dueSrsCount > 0 ? dueSrsCount : undefined,
    },
  ];

  // Group 2: Mastery, Analytics & System
  const secondaryNavItems: NavItemConfig[] = [
    {
      id: 'ai-tutor',
      label: 'AI Japanese Tutor',
      shortLabel: 'AI Tutor',
      icon: Bot,
      mobileDescription: 'Interactive AI practice',
      mobileIconClass: 'text-[var(--tone-indigo-fg)]',
    },
    {
      id: 'my-learning',
      label: 'My Learning (AI 分析)',
      shortLabel: 'Advisor',
      icon: TrendingUp,
      mobileDescription: 'Weekly report & focus',
      mobileIconClass: 'text-[var(--tone-emerald-fg)]',
    },
    {
      id: 'level-bulk-study',
      label: 'Level Decks (単語帳)',
      shortLabel: 'Decks',
      icon: Library,
      mobileDescription: 'N5–N2 bulk vocabulary',
      mobileIconClass: 'text-[var(--tone-indigo-fg)]',
    },
    {
      id: 'mock-exam',
      label: 'JLPT Mock Exam (模試)',
      shortLabel: 'Mock',
      icon: Award,
      mobileDescription: 'Timed JLPT simulation',
      mobileIconClass: 'text-[var(--tone-rose-fg)]',
    },
    {
      id: 'shadowing',
      label: 'Shadowing (発音)',
      shortLabel: 'Shadow',
      icon: Mic,
      mobileDescription: 'Audio pitch & speech',
      mobileIconClass: 'text-[var(--tone-sky-fg)]',
    },
    {
      id: 'quarantine',
      label: 'Ghost Cards (鬼)',
      shortLabel: 'Quarantine',
      icon: Flame,
      mobileDescription: 'Leech recovery drills',
      mobileIconClass: 'text-[var(--tone-amber-fg)]',
    },
    { id: 'tests', label: 'Mock & Tests', shortLabel: 'Tests', icon: CheckSquare },
    {
      id: 'progress',
      label: 'Progress & Radar',
      shortLabel: 'Progress',
      icon: BarChart2,
      mobileDescription: 'Skill mastery analytics',
      mobileIconClass: 'text-[var(--tone-indigo-fg)]',
    },
    {
      id: 'kana',
      label: 'Kana Trainer',
      shortLabel: 'Kana',
      icon: Sparkles,
      mobileDescription: 'Hiragana & Katakana',
      mobileIconClass: 'text-[var(--tone-amber-fg)]',
    },
    {
      id: 'settings',
      label: 'Settings',
      shortLabel: 'Settings',
      icon: Settings,
      mobileDescription: 'Anki, audio & profile',
      mobileIconClass: 'text-muted-foreground',
    },
  ];

  // Mobile bottom bar tabs (5 touch-friendly anchors + More menu)
  const mobileBottomTabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'curriculum', label: 'Curriculum', icon: BookOpen },
    {
      id: 'player',
      label: hasActiveSession ? 'Continue' : 'Study',
      icon: Play,
      isAction: true,
    },
    {
      id: 'srs',
      label: 'SRS',
      icon: Layers,
      badge: dueSrsCount > 0 ? dueSrsCount : undefined,
    },
    { id: 'tests', label: 'Tests', icon: CheckSquare },
  ];

  // All existing views not directly anchored on the 5-tab mobile bar
  const mobileMoreItems = secondaryNavItems.filter((item) => item.id !== 'tests');
  const isMoreViewActive = mobileMoreItems.some((item) => item.id === currentView);

  const progressPercent = Math.min(100, Math.round((todayMinutes / goalMinutes) * 100));

  // Auto-hide during formal test or mock exam session to maximize screen focus
  if (isTestActive) {
    return null;
  }

  const handleMobileSelect = (viewId: string) => {
    onNavigate(viewId);
    setIsMobileMenuOpen(false);
  };

  const hasDomEvents =
    typeof window !== 'undefined' && typeof window.addEventListener === 'function';

  const renderDesktopNavItem = (item: NavItemConfig) => {
    const Icon = item.icon;
    const active = currentView === item.id;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onNavigate(item.id)}
        aria-current={active ? 'page' : undefined}
        title={isSidebarCollapsed ? item.label : undefined}
        aria-label={isSidebarCollapsed ? item.label : undefined}
        className={`w-full group relative flex items-center ${
          isSidebarCollapsed ? 'justify-center px-1.5 py-2' : 'justify-between gap-2 px-3 py-2'
        } rounded-xl text-xs transition-colors duration-150 cursor-pointer border ${
          active
            ? 'text-[var(--tone-indigo-fg)] border-[var(--tone-indigo-border)] font-semibold'
            : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted font-medium'
        }`}
      >
        {active &&
          (hasDomEvents ? (
            <motion.span
              layoutId="desktop-nav-active-pill"
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              aria-hidden="true"
              className="absolute inset-0 rounded-xl bg-card shadow-2xs"
            />
          ) : (
            <span aria-hidden="true" className="absolute inset-0 rounded-xl bg-card shadow-2xs" />
          ))}
        <div
          className={`relative z-10 flex items-center ${
            isSidebarCollapsed ? 'justify-center' : 'space-x-2.5 min-w-0'
          }`}
        >
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors shrink-0 ${
              active
                ? item.isAction
                  ? 'bg-primary text-primary-foreground shadow-2xs'
                  : 'bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)]'
                : item.isAction
                ? 'bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)] opacity-85 group-hover:opacity-100'
                : 'bg-muted text-muted-foreground group-hover:text-foreground'
            }`}
          >
            <Icon className="w-4 h-4" />
          </div>
          {!isSidebarCollapsed && (
            <span className="tracking-tight leading-normal text-left truncate">{item.label}</span>
          )}
        </div>

        {!isSidebarCollapsed && item.badge !== undefined && (
          <StatusBadge
            tone={typeof item.badge === 'number' ? 'indigo' : 'amber'}
            size="xs"
            className="relative z-10 font-mono font-bold tabular-nums shrink-0"
          >
            {item.badge}
          </StatusBadge>
        )}

        {isSidebarCollapsed && item.badge !== undefined && (
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary"
          />
        )}

        {active && (
          <motion.div
            layoutId="activeDesktopNavBorder"
            className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-primary rounded-r-full"
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          />
        )}
      </button>
    );
  };

  return (
    <>
      {/* =========================================================================
          1. PERSISTENT DESKTOP SIDEBAR (md:flex, 256px expanded / 64px icon-only)
          ========================================================================= */}
      <aside
        data-testid="desktop-sidebar"
        data-collapsed={isSidebarCollapsed}
        className={`hidden md:flex flex-col justify-between ${
          isSidebarCollapsed ? 'w-16 p-2' : 'w-64 p-4'
        } shrink-0 h-screen sticky top-0 bg-sidebar-background border-r border-border text-sidebar-foreground z-30 select-none transition-[width,padding] duration-200`}
      >
        <div className="space-y-3 overflow-y-auto no-scrollbar">
          {/* Brand Emblem & Icon-Only Mode Toggle */}
          <div
            className={`flex ${
              isSidebarCollapsed ? 'flex-col items-center gap-1.5' : 'items-center justify-between gap-1.5'
            }`}
          >
            <button
              type="button"
              onClick={() => onNavigate('home')}
              title={isSidebarCollapsed ? 'NIHONGO N2 — Home' : undefined}
              className={`flex items-center cursor-pointer group rounded-xl hover:bg-muted/60 transition-colors text-left ${
                isSidebarCollapsed ? 'justify-center p-1.5 w-10 h-10' : 'space-x-2.5 px-1.5 py-1.5 min-w-0 flex-1'
              }`}
            >
              <div className="w-8 h-8 rounded-xl bg-primary border border-primary/25 flex items-center justify-center font-bold text-primary-foreground shadow-xs shrink-0">
                <span className="font-japanese font-semibold text-sm">日</span>
              </div>
              {!isSidebarCollapsed && (
                <div className="min-w-0 flex-1">
                  <div className="flex items-center space-x-1.5">
                    <span className="font-bold text-sm text-foreground tracking-tight font-sans truncate">
                      NIHONGO N2
                    </span>
                    <StatusBadge tone="indigo" size="xs" className="font-mono font-bold">
                      {activeLevel || profile?.level || 'N2'}
                    </StatusBadge>
                  </div>
                  <span className="text-[11px] text-muted-foreground font-sans block truncate">
                    JLPT OS • 174 Lessons
                  </span>
                </div>
              )}
            </button>

            <button
              type="button"
              data-testid="sidebar-collapse-toggle"
              onClick={handleToggleSidebarCollapse}
              aria-expanded={!isSidebarCollapsed}
              aria-label={isSidebarCollapsed ? 'Expand navigation sidebar' : 'Collapse sidebar to 64px icon-only mode'}
              title={isSidebarCollapsed ? 'Expand Sidebar (256px)' : 'Icon-only Sidebar (64px)'}
              className="p-1.5 rounded-lg border border-transparent hover:border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
            >
              {isSidebarCollapsed ? (
                <PanelLeft className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Quick Search Shortcut Trigger */}
          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              title="Search curriculum (⌘K)"
              aria-label="Search curriculum"
              className={`w-full flex items-center ${
                isSidebarCollapsed ? 'justify-center p-2' : 'justify-between px-3 py-2'
              } rounded-xl bg-card hover:bg-muted/60 border border-border text-xs text-muted-foreground hover:text-foreground transition-colors group cursor-pointer shadow-2xs`}
            >
              <div className={`flex items-center ${isSidebarCollapsed ? '' : 'space-x-2'}`}>
                <Search className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                {!isSidebarCollapsed && <span>Search curriculum...</span>}
              </div>
              {!isSidebarCollapsed && (
                <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border text-[10px] font-mono text-muted-foreground">
                  ⌘K
                </kbd>
              )}
            </button>
          )}

          {/* Navigation Groups */}
          <nav aria-label="Primary sidebar navigation" className="space-y-3">
            <div className="space-y-1">
              {!isSidebarCollapsed && (
                <span className="text-[10px] uppercase font-mono font-semibold tracking-wider text-muted-foreground px-3 py-1 block">
                  Daily Study
                </span>
              )}
              {coreNavItems.map(renderDesktopNavItem)}
            </div>

            <div className="space-y-1 pt-2.5 border-t border-border">
              {!isSidebarCollapsed && (
                <span className="text-[10px] uppercase font-mono font-semibold tracking-wider text-muted-foreground px-3 py-1 block">
                  Mastery &amp; Tools
                </span>
              )}
              {secondaryNavItems.map(renderDesktopNavItem)}
            </div>
          </nav>
        </div>

        {/* Bottom Sidebar Utility: Daily Target Meter & Storage Status */}
        <div className="space-y-2.5 pt-2.5 border-t border-border">
          {isSidebarCollapsed ? (
            <div className="flex flex-col items-center gap-2">
              <div
                title={`Daily Target: ${todayMinutes}m / ${goalMinutes}m (${progressPercent}%)`}
                className="w-10 py-1.5 rounded-xl bg-card border border-border flex flex-col items-center gap-1"
              >
                <Clock className="w-3.5 h-3.5 text-primary" />
                <span className="text-[10px] font-mono font-bold text-[var(--tone-indigo-fg)] tabular-nums">
                  {progressPercent}%
                </span>
              </div>
              {onOpenNotesHub && (
                <button
                  type="button"
                  data-testid="nav-notes-hub-btn"
                  onClick={onOpenNotesHub}
                  className="text-muted-foreground hover:text-foreground transition-colors p-2 hover:bg-muted rounded-lg cursor-pointer"
                  title="Open Notes & Bookmarks Hub"
                  aria-label="Open Notes & Bookmarks Hub"
                >
                  <FileText className="w-3.5 h-3.5" />
                </button>
              )}
              {onOpenDiagnostics && (
                <button
                  type="button"
                  onClick={onOpenDiagnostics}
                  className="text-muted-foreground hover:text-foreground transition-colors p-2 hover:bg-muted rounded-lg cursor-pointer"
                  title="Offline DB Primed — Open Storage & Sync Diagnostics"
                  aria-label="Open Storage and Sync Diagnostics"
                >
                  <Database className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            <>
              <PaperCard padding="none" radius="xl" className="p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-foreground font-medium flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-primary" /> Daily Target
                  </span>
                  <span className="font-mono text-[var(--tone-indigo-fg)] font-bold text-[11px] tabular-nums">
                    {progressPercent}%
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-primary h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-muted-foreground font-mono tabular-nums">
                  <span>{todayMinutes}m studied</span>
                  <span>{goalMinutes}m goal</span>
                </div>
              </PaperCard>

              {onOpenNotesHub && (
                <button
                  type="button"
                  data-testid="nav-notes-hub-btn"
                  onClick={onOpenNotesHub}
                  className="w-full py-2 px-3 rounded-xl bg-card hover:bg-muted border border-border flex items-center justify-between text-xs text-foreground transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2 font-medium">
                    <FileText className="w-3.5 h-3.5 text-[var(--tone-indigo-fg)]" />
                    <span>Notes &amp; Bookmarks</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              )}

              <div className="flex items-center justify-between px-1 text-[11px]">
                <div className="flex items-center space-x-2 text-[var(--tone-emerald-fg)] font-medium">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
                  </span>
                  <span className="text-[11px] text-muted-foreground">Offline DB Primed</span>
                </div>
                {onOpenDiagnostics && (
                  <button
                    type="button"
                    onClick={onOpenDiagnostics}
                    className="text-muted-foreground hover:text-foreground transition-colors p-1.5 hover:bg-muted rounded-lg cursor-pointer"
                    title="Open Storage & Sync Diagnostics"
                    aria-label="Open Storage and Sync Diagnostics"
                  >
                    <Database className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </aside>

      {/* =========================================================================
          2. MOBILE DOCKED BOTTOM NAVIGATION (md:hidden)
          ========================================================================= */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-xl border-t border-border px-2 pt-1.5 safe-area-bottom flex items-center justify-around select-none shadow-lg text-foreground"
      >
        {mobileBottomTabs.map((item) => {
          const Icon = item.icon;
          const active = currentView === item.id;

          if (item.isAction) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleMobileSelect(item.id)}
                className="relative -top-3 p-3 rounded-full bg-primary hover:brightness-110 text-primary-foreground shadow-md active:scale-95 transition cursor-pointer border-2 border-surface"
                aria-label={item.label}
              >
                <Icon className="w-5 h-5 fill-current" />
              </button>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleMobileSelect(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center py-1 px-2 rounded-xl text-[10px] font-medium transition-colors cursor-pointer min-w-[52px] min-h-[44px] ${
                active ? 'text-[var(--tone-indigo-fg)] font-semibold' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <div className="relative">
                <Icon className="w-[18px] h-[18px]" />
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2 px-1 py-0.5 leading-none rounded-full bg-primary text-primary-foreground text-[9px] font-bold font-mono tabular-nums">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="mt-0.5 tracking-tight">{item.label}</span>
              {active && (
                <motion.div
                  layoutId="activeMobileDot"
                  className="w-1 h-1 rounded-full bg-primary mt-0.5"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          );
        })}

        {/* Mobile "More" Drawer Trigger */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(true)}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl text-[10px] font-medium transition-colors cursor-pointer min-w-[52px] min-h-[44px] ${
            isMoreViewActive ? 'text-[var(--tone-indigo-fg)] font-semibold' : 'text-muted-foreground hover:text-foreground'
          }`}
          aria-label="More navigation options"
          aria-expanded={isMobileMenuOpen}
        >
          <div className="relative">
            <Menu className="w-[18px] h-[18px]" />
            {isMoreViewActive && (
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-primary" />
            )}
          </div>
          <span className="mt-0.5 tracking-tight">More</span>
        </button>
      </nav>

      {/* =========================================================================
          3. MOBILE "MORE" DRAWER MODAL
          ========================================================================= */}
      <ModalShell
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        placement="bottom-sheet"
        containerClassName="md:hidden"
        title="Quick Navigation & Tools"
        icon={
          <div className="w-6 h-6 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-xs font-japanese">
            日
          </div>
        }
        closeLabel="Close navigation drawer"
        bodyClassName="space-y-4"
      >
        <div className="grid grid-cols-2 gap-2.5">
          {mobileMoreItems.map((item) => {
            const Icon = item.icon;
            const active = currentView === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleMobileSelect(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`p-3.5 rounded-2xl border flex flex-col items-start space-y-2 transition-colors cursor-pointer text-left min-h-[44px] ${
                  active
                    ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] text-foreground shadow-2xs'
                    : 'bg-card border-border text-card-foreground hover:bg-muted'
                }`}
              >
                <Icon className={`w-5 h-5 ${item.mobileIconClass || 'text-primary'}`} />
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold block text-foreground leading-snug">
                    {item.label}
                  </span>
                  {item.mobileDescription && (
                    <span className="text-[11px] text-muted-foreground block leading-snug">
                      {item.mobileDescription}
                    </span>
                  )}
                </div>
              </button>
            );
          })}

          {onOpenNotesHub && (
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenNotesHub();
              }}
              className="p-3.5 rounded-2xl border bg-card border-border text-card-foreground hover:bg-muted flex flex-col items-start space-y-2 transition-colors cursor-pointer text-left min-h-[44px]"
            >
              <FileText className="w-5 h-5 text-[var(--tone-indigo-fg)]" />
              <div className="space-y-0.5">
                <span className="text-xs font-semibold block text-foreground leading-snug">
                  Notes &amp; Bookmarks
                </span>
                <span className="text-[11px] text-muted-foreground block leading-snug">
                  Saved AI &amp; lesson notes
                </span>
              </div>
            </button>
          )}

          {onOpenDiagnostics && (
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenDiagnostics();
              }}
              className="p-3.5 rounded-2xl border bg-card border-border text-card-foreground hover:bg-muted flex flex-col items-start space-y-2 transition-colors cursor-pointer text-left min-h-[44px]"
            >
              <Database className="w-5 h-5 text-[var(--tone-emerald-fg)]" />
              <div className="space-y-0.5">
                <span className="text-xs font-semibold block text-foreground leading-snug">
                  Storage &amp; Sync
                </span>
                <span className="text-[11px] text-muted-foreground block leading-snug">
                  Offline DB diagnostics
                </span>
              </div>
            </button>
          )}
        </div>

        {onOpenSearch && (
          <button
            type="button"
            onClick={() => {
              setIsMobileMenuOpen(false);
              onOpenSearch();
            }}
            className="w-full py-3 px-4 rounded-xl bg-card hover:bg-muted border border-border flex items-center justify-between text-xs text-card-foreground transition-colors cursor-pointer"
          >
            <div className="flex items-center space-x-2">
              <Search className="w-4 h-4 text-primary" />
              <span>Quick Search Curriculum...</span>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        )}
      </ModalShell>
    </>
  );
};
