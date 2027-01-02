import React, { Suspense, lazy, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { m, AnimatePresence, MotionConfig, LazyMotion } from 'framer-motion';

const loadMotionFeatures = () =>
  import('./services/motion-features').then((res) => res.default);
import {
  UserProfile,
  MasteryRecord,
  DailyPlan,
  LessonPack,
  SRSCard,
} from './domain/models/types';
import { ensureInitialProfile, db } from './data/db/dexie-db';
import { getPublishedCurriculumMap } from './presentation/utils/curriculum-map';
import { buildDailyPlan } from './domain/scheduler/daily-scheduler';
import { getCardsDueToday, calculateTrueRetention } from './domain/srs/srs-scheduler';
import { logger } from './utils/logger';
import { getHiddenSrsCardIds } from './services/srs-preferences';
const OfflineStatusPill = lazy(() =>
  import('./presentation/components/OfflineStatusPill').then((m) => ({
    default: m.OfflineStatusPill,
  }))
);
const PlacementDiagnosticModal = lazy(() =>
  import('./presentation/components/PlacementDiagnosticModal').then((m) => ({
    default: m.PlacementDiagnosticModal,
  }))
);
import { syncUserStudyStreak } from './domain/analytics/streak-calculator';
import { get14DayRollingAccuracy, Rolling14DayMetrics } from './domain/analytics/rolling-accuracy';
import { SystemClock } from './domain/common/clock';
import { isGoogleConnected } from './integrations/auth/firebase-auth';
import { useTimer } from './presentation/hooks/useTimer';
import {
  DAILY_TARGET_PRESET_STORAGE_KEY,
  getStoredDailyTargetPreset,
  isValidDailyTargetPreset,
} from './presentation/utils/mission-control-planner';
import {
  buildLessonSyncPayload,
  loadNotebookLmSyncConfig,
  saveNotebookLmSyncConfig,
} from './services/notebooklm-bridge';
import { initTheme, getStoredTheme, applyTheme, getAnimationsEnabled } from './services/theme';
import {
  LessonSessionCheckpoint,
  ExamSessionCheckpoint,
  loadLessonCheckpoint,
  loadExamCheckpoint,
  clearLessonCheckpoint,
  clearExamCheckpoint,
} from './services/session-recovery';
import {
  NOTIFICATION_PREFS_EVENT,
  checkAndSendScheduledReminders,
} from './services/notifications';

import { Header } from './presentation/components/Header';
import { Navigation } from './presentation/components/Navigation';
import { TimerWidget } from './presentation/components/TimerWidget';
import { PWAInstallBanner } from './presentation/components/PWAInstallBanner';
import { PWAUpdateBanner } from './presentation/components/PWAUpdateBanner';
import { ErrorBoundary } from './presentation/components/ErrorBoundary';
import type { KanjiDetail } from './domain/dictionary/kanji-catalog';
import { useGlobalShortcuts, useScopedShortcuts } from './presentation/context/GlobalShortcutContext';
import { AppSessionProvider, useAppSessionOptional } from './presentation/context/AppSessionContext';
import { UIFeedbackProvider, useUIFeedbackOptional } from './presentation/context/UIFeedbackContext';
import { shouldShowBackupNudge, markBackupNudgeShown } from './services/backup-nudge';

import { HomeScreen } from './presentation/screens/HomeScreen';

// Code-split secondary screens & heavy modals so initial boot bundle stays lean
const CurriculumScreen = lazy(() =>
  import('./presentation/screens/CurriculumScreen').then((m) => ({ default: m.CurriculumScreen }))
);
const LessonPlayerScreen = lazy(() =>
  import('./presentation/screens/LessonPlayerScreen').then((m) => ({ default: m.LessonPlayerScreen }))
);
const SRSReviewScreen = lazy(() =>
  import('./presentation/screens/SRSReviewScreen').then((m) => ({ default: m.SRSReviewScreen }))
);
const TestsScreen = lazy(() =>
  import('./presentation/screens/TestsScreen').then((m) => ({ default: m.TestsScreen }))
);
const ProgressScreen = lazy(() =>
  import('./presentation/screens/ProgressScreen').then((m) => ({ default: m.ProgressScreen }))
);
const SettingsScreen = lazy(() =>
  import('./presentation/screens/SettingsScreen').then((m) => ({ default: m.SettingsScreen }))
);
const KanaTrainerScreen = lazy(() =>
  import('./presentation/screens/KanaTrainerScreen').then((m) => ({ default: m.KanaTrainerScreen }))
);
const ShadowingScreen = lazy(() =>
  import('./presentation/screens/ShadowingScreen').then((m) => ({ default: m.ShadowingScreen }))
);
const QuarantineDrillScreen = lazy(() =>
  import('./presentation/screens/QuarantineDrillScreen').then((m) => ({ default: m.QuarantineDrillScreen }))
);
const LevelBulkStudyScreen = lazy(() =>
  import('./presentation/screens/LevelBulkStudyScreen').then((m) => ({ default: m.LevelBulkStudyScreen }))
);
const MockExamScreen = lazy(() =>
  import('./presentation/screens/MockExamScreen').then((m) => ({ default: m.MockExamScreen }))
);
const AITutorScreen = lazy(() =>
  import('./presentation/screens/AITutorScreen').then((m) => ({ default: m.AITutorScreen }))
);
const MyLearningDashboardScreen = lazy(() =>
  import('./presentation/screens/MyLearningDashboardScreen').then((m) => ({
    default: m.MyLearningDashboardScreen,
  }))
);

const StorageDiagnosticsModal = lazy(() =>
  import('./presentation/components/StorageDiagnosticsModal').then((m) => ({
    default: m.StorageDiagnosticsModal,
  }))
);
const CommandPaletteModal = lazy(() =>
  import('./presentation/components/CommandPaletteModal').then((m) => ({
    default: m.CommandPaletteModal,
  }))
);
const KanjiDrawer = lazy(() =>
  import('./presentation/components/KanjiDrawer').then((m) => ({ default: m.KanjiDrawer }))
);
const N5ReferenceWorkbench = lazy(() =>
  import('./presentation/components/N5ReferenceWorkbench').then((m) => ({
    default: m.N5ReferenceWorkbench,
  }))
);
const NotesHubModal = lazy(() =>
  import('./presentation/components/NotesHubModal').then((m) => ({
    default: m.NotesHubModal,
  }))
);
const ShortcutsHelpModal = lazy(() =>
  import('./presentation/components/ShortcutsHelpModal').then((m) => ({
    default: m.ShortcutsHelpModal,
  }))
);
const GrammarContrastModal = lazy(() =>
  import('./presentation/components/GrammarContrastModal').then((m) => ({
    default: m.GrammarContrastModal,
  }))
);

import {
  ACTIVE_VIEW_STORAGE_KEY,
  VALID_APP_VIEWS,
  parseViewFromLocationHash,
  parseCurriculumDeepLinkFromHash,
  resolveInitialAppView,
  persistActiveViewLocation,
  getNextActiveLessonId,
  type CurriculumDeepLinkParams,
} from './presentation/utils/app-routing';

export {
  ACTIVE_VIEW_STORAGE_KEY,
  VALID_APP_VIEWS,
  parseViewFromLocationHash,
  resolveInitialAppView,
};

const ViewLoadingFallback: React.FC = () => {
  const [showIndicator, setShowIndicator] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowIndicator(true), 220);
    return () => window.clearTimeout(timer);
  }, []);

  if (!showIndicator) {
    return <div data-testid="lazy-view-fallback" className="min-h-[45vh] w-full" aria-hidden="true" />;
  }

  return (
    <div
      data-testid="lazy-view-fallback"
      className="min-h-[45vh] w-full flex flex-col items-center justify-center gap-3 text-muted-foreground"
    >
      <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
};

function getKeepAliveTransitionProps(isActive: boolean) {
  return {
    initial: { opacity: 0, y: 8 },
    animate: isActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 },
    transition: { duration: 0.18, ease: 'easeOut' as const },
  };
}

function AppShell() {
  const appSession = useAppSessionOptional();
  const feedback = useUIFeedbackOptional();
  const clock = useMemo(() => new SystemClock(), []);
  const [currentView, setCurrentView] = useState<string>(() => resolveInitialAppView());
  const [curriculumDeepLink, setCurriculumDeepLink] = useState<CurriculumDeepLinkParams>(() =>
    typeof window !== 'undefined'
      ? parseCurriculumDeepLinkFromHash(window.location.hash || '')
      : { lessonId: null, kanji: null }
  );
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [pack, setPack] = useState<LessonPack | null>(null);
  const [masteryRecords, setMasteryRecords] = useState<Record<string, MasteryRecord>>({});
  const [dueSrsCount, setDueSrsCount] = useState<number>(0);
  const [srsCards, setSrsCards] = useState<SRSCard[]>([]);
  const [selectedBulkLevel, setSelectedBulkLevel] = useState<'N5' | 'N4' | 'N3' | 'N2'>('N5');
  const [selectedMockExamLevel] = useState<'N5' | 'N4' | 'N3' | 'N2'>('N5');
  const [todayStudiedMinutes, setTodayStudiedMinutes] = useState<number>(0);
  const [studyStreak, setStudyStreak] = useState<number>(0);
  const [trueRetentionRate, setTrueRetentionRate] = useState<number | null>(null);
  const [rollingMetrics, setRollingMetrics] = useState<Rolling14DayMetrics>({
    rollingAccuracy14d: {
      vocab: { correct: 0, total: 0 },
      kanji: { correct: 0, total: 0 },
      grammar: { correct: 0, total: 0 },
      reading: { correct: 0, total: 0 },
      listening: { correct: 0, total: 0 },
    },
    recentDaysMissed: 0,
    totalQuestions: 0,
    totalCorrect: 0,
  });
  const [isPlayerTestActive, setIsPlayerTestActive] = useState<boolean>(false);
  const [isTestsFormalActive, setIsTestsFormalActive] = useState<boolean>(false);
  const [isTestsDrillActive, setIsTestsDrillActive] = useState<boolean>(false);
  const [isMockExamRunning, setIsMockExamRunning] = useState<boolean>(false);

  // Lazy selective keep-alive flags (mounted only after first visit / while session active)
  const [hasVisitedAITutor, setHasVisitedAITutor] = useState<boolean>(false);
  const [hasVisitedSrs, setHasVisitedSrs] = useState<boolean>(false);
  const [hasActiveLessonSession, setHasActiveLessonSession] = useState<boolean>(false);
  const [isPlacementOpen, setIsPlacementOpen] = useState<boolean>(false);

  const currentViewRef = useRef<string>('home');
  const scrollPositionsRef = useRef<Record<string, number>>({});
  const hasBootedRef = useRef<boolean>(false);
  const prevPackIdRef = useRef<string | undefined>(undefined);

  const [isDiagnosticsOpen, setIsDiagnosticsOpen] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [isNotesHubOpen, setIsNotesHubOpen] = useState<boolean>(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState<boolean>(false);
  const [isGrammarContrastOpen, setIsGrammarContrastOpen] = useState<boolean>(false);
  const [paletteSelectedKanji, setPaletteSelectedKanji] = useState<KanjiDetail | null>(null);
  const [isReferenceModalOpen, setIsReferenceModalOpen] = useState<boolean>(false);
  const [referenceWorkbenchTab, setReferenceWorkbenchTab] = useState<'counters' | 'expressions' | 'mistakes'>('counters');
  const [pendingRecoveryExam, setPendingRecoveryExam] = useState<ExamSessionCheckpoint | null>(null);
  const [pendingRecoveryLesson, setPendingRecoveryLesson] = useState<LessonSessionCheckpoint | null>(null);
  const [isSrsFocusMode, setIsSrsFocusMode] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const { registerModal, unregisterModal } = useGlobalShortcuts();

  // Initialize and apply persisted theme mode (light/dark)
  useEffect(() => {
    initTheme();
  }, []);

  // Track lazy keep-alive visit/active session state & keep URL hash + sessionStorage synced
  useEffect(() => {
    currentViewRef.current = currentView;
    persistActiveViewLocation(currentView);
    if (currentView === 'ai-tutor') {
      setHasVisitedAITutor(true);
    }
    if (currentView === 'srs') {
      setHasVisitedSrs(true);
    }
    if (currentView === 'player') {
      setHasActiveLessonSession(true);
    }
  }, [currentView]);

  // Support browser Back / Forward navigation across hash views (#/settings, #/ai-tutor, #/mock-exam)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleHashChange = () => {
      const rawHash = window.location.hash || '';
      const nextFromHash = parseViewFromLocationHash(rawHash);
      if (nextFromHash === 'curriculum') {
        setCurriculumDeepLink(parseCurriculumDeepLinkFromHash(rawHash));
      }
      if (nextFromHash && nextFromHash !== currentViewRef.current) {
        if (currentViewRef.current !== 'ai-tutor') {
          scrollPositionsRef.current[currentViewRef.current] = window.scrollY;
        }
        setCurrentView(nextFromHash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateToView = useCallback((nextView: string) => {
    const safeView = VALID_APP_VIEWS.has(nextView) ? nextView : 'home';
    if (typeof window !== 'undefined' && currentViewRef.current !== 'ai-tutor') {
      scrollPositionsRef.current[currentViewRef.current] = window.scrollY;
    }
    persistActiveViewLocation(safeView);
    setCurrentView(safeView);
  }, []);

  // Restore saved scroll position for returning keep-alive views; reset for non-keep-alive views or new packs
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isNewPack = prevPackIdRef.current !== undefined && prevPackIdRef.current !== pack?.id;
    prevPackIdRef.current = pack?.id;
    if (isNewPack) {
      scrollPositionsRef.current['player'] = 0;
    }

    const isKeepAliveScrollView =
      currentView === 'player' || currentView === 'mock-exam' || currentView === 'tests';
    const targetTop = isKeepAliveScrollView ? (scrollPositionsRef.current[currentView] ?? 0) : 0;

    window.scrollTo({ top: targetTop, left: 0, behavior: 'instant' });
    if (isKeepAliveScrollView && targetTop > 0) {
      const raf = window.requestAnimationFrame(() => {
        window.scrollTo({ top: targetTop, left: 0, behavior: 'instant' });
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [currentView, pack?.id]);

  // Modal active tracking
  useEffect(() => {
    if (isCommandPaletteOpen) {
      registerModal('command_palette');
    } else {
      unregisterModal('command_palette');
    }
  }, [isCommandPaletteOpen, registerModal, unregisterModal]);

  useEffect(() => {
    if (isDiagnosticsOpen) {
      registerModal('storage_diagnostics');
    } else {
      unregisterModal('storage_diagnostics');
    }
  }, [isDiagnosticsOpen, registerModal, unregisterModal]);

  useEffect(() => {
    if (paletteSelectedKanji) {
      registerModal('kanji_drawer');
    } else {
      unregisterModal('kanji_drawer');
    }
  }, [paletteSelectedKanji, registerModal, unregisterModal]);

  useEffect(() => {
    if (isReferenceModalOpen) {
      registerModal('n5_reference_workbench');
    } else {
      unregisterModal('n5_reference_workbench');
    }
  }, [isReferenceModalOpen, registerModal, unregisterModal]);

  // Scoped global command palette shortcut
  useScopedShortcuts({
    scopeId: 'app_global',
    handlers: {
      COMMAND_PALETTE: () => {
        setIsCommandPaletteOpen((prev) => !prev);
      },
    },
    priority: 1,
  });

  useEffect(() => {
    if (isShortcutsOpen) {
      registerModal('shortcuts_help_modal');
    } else {
      unregisterModal('shortcuts_help_modal');
    }
  }, [isShortcutsOpen, registerModal, unregisterModal]);

  // Global Ctrl+K (Command Palette) & ? / Ctrl+/ (Keyboard Shortcuts Cheatsheet)
  useEffect(() => {
    const handleGlobalKeys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsShortcutsOpen(false);
        setIsNotesHubOpen(false);
        setIsCommandPaletteOpen(false);
        setIsDiagnosticsOpen(false);
        setIsReferenceModalOpen(false);
        setIsGrammarContrastOpen(false);
        setPaletteSelectedKanji(null);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        setIsShortcutsOpen((prev) => !prev);
        return;
      }
      if (
        e.key === '?' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLSelectElement)
      ) {
        e.preventDefault();
        setIsShortcutsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeys);
    return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, []);

  // Timer hook
  const {
    timerState,
    elapsedSec,
    remainingSec,
    isIdlePaused,
    startBlock,
    pauseTimer,
    resumeTimer,
    finishBlock,
    skipBlock,
  } = useTimer((blockId, durationSec) => {
    // When block finishes, recalculate study minutes and refresh app data
    setTodayStudiedMinutes((prev) => prev + Math.round(durationSec / 60));
    refreshAppData();
  });

  // Load database state & integrity check
  const refreshAppData = useCallback(async () => {
    const [{ ContentLoader }, { BackupManager }] = await Promise.all([
      import('./data/content/content-loader'),
      import('./data/backup/backup-manager'),
    ]);
    // Bust stale IndexedDB lesson_packs cache (ONLY lesson_packs, never learner records)
    // when bundled pack content (e.g. N3 L41 listening kana/en/questions or N5 L14 glossary) is updated.
    const CURRICULUM_CACHE_REV = '2026-12-26-n5-turns-v10';
    if (typeof localStorage !== 'undefined') {
      try {
        if (localStorage.getItem('nihongo_curriculum_cache_rev') !== CURRICULUM_CACHE_REV) {
          await db.lesson_packs.clear().catch(() => {});
          ContentLoader.clearCache();
          localStorage.setItem('nihongo_curriculum_cache_rev', CURRICULUM_CACHE_REV);
        }
      } catch {
        // ignore storage errors
      }
    }
    await ContentLoader.autoUpgradeStaleIndexedDB();
    await BackupManager.checkIntegrityAndAutoRecover();
    const prof = await ensureInitialProfile();

    const records = await db.mastery_records.toArray();
    const recordsMap: Record<string, MasteryRecord> = {};
    records.forEach((r) => {
      recordsMap[r.lessonId] = r;
    });
    setMasteryRecords(recordsMap);

    const curriculum = ContentLoader.getCurriculumMap();
    const targetLessonId = getNextActiveLessonId(curriculum, recordsMap, prof.currentLessonId);

    let activeProf = prof;
    if (prof.currentLessonId !== targetLessonId) {
      activeProf = { ...prof, currentLessonId: targetLessonId };
      await db.profile.put({ ...activeProf, id: 'current_user' });
    }

    // Dynamic streak calculation with 04:00 AM rollover & DB persistence
    const rolloverHour = prof.dayRolloverHour || 4;
    const streak = await syncUserStudyStreak(db, rolloverHour, clock.now());
    setStudyStreak(streak);
    if (activeProf.studyStreakDays !== streak) {
      activeProf = { ...activeProf, studyStreakDays: streak };
    }
    setProfile(activeProf);

    // Dynamic 14-day rolling accuracy across all 5 skills & missed days
    const rollingData = await get14DayRollingAccuracy(db, rolloverHour, clock.now());
    setRollingMetrics(rollingData);

    // 30-day true retention metric from review logs
    const logs = await db.review_logs.toArray();
    const retention = calculateTrueRetention(logs, clock);
    setTrueRetentionRate(retention);

    const loadedPack = await ContentLoader.getLessonPack(targetLessonId);
    setPack(loadedPack || (await ContentLoader.getLessonPack('n5.l01')));

    const allCards = await db.srs_cards.toArray();
    setSrsCards(allCards);
    const hiddenSrs = getHiddenSrsCardIds(clock.now());
    const due = getCardsDueToday(
      allCards.filter((c) => !hiddenSrs.has(c.id)),
      clock,
      rolloverHour
    );
    setDueSrsCount(due.length);

    // Calculate today's studied minutes
    const todayIso = clock.nowIso().substring(0, 10);
    const sessions = await db.study_sessions.toArray();
    const todaySessions = sessions.filter((s) => s.startedAt?.startsWith(todayIso));
    const totalTodaySec = todaySessions.reduce((sum, s) => sum + (s.durationSeconds || 0), 0);
    setTodayStudiedMinutes(Math.round(totalTodaySec / 60));

    setLoading(false);
    hasBootedRef.current = true;

    // Check IndexedDB for interrupted exam or lesson session across page refresh
    Promise.all([loadExamCheckpoint(), loadLessonCheckpoint()])
      .then(async ([examCp, lessonCp]) => {
        setPendingRecoveryExam(examCp);
        setPendingRecoveryLesson(lessonCp);
        if (currentViewRef.current === 'player' && lessonCp?.lessonId) {
          const cpPack = await ContentLoader.getLessonPack(lessonCp.lessonId);
          if (cpPack && cpPack.status === 'published') {
            setPack(cpPack);
          }
        }
      })
      .catch(() => {});
  }, [clock]);

  // Lightweight mastery & daily stats refresh when switching views after initial boot
  const refreshLightweightStats = useCallback(async () => {
    if (!hasBootedRef.current) return;
    try {
      const prof = await db.profile.get('current_user');
      const records = await db.mastery_records.toArray();
      const recordsMap: Record<string, MasteryRecord> = {};
      records.forEach((r) => {
        recordsMap[r.lessonId] = r;
      });
      setMasteryRecords(recordsMap);

      const rolloverHour = prof?.dayRolloverHour || 4;
      const streak = await syncUserStudyStreak(db, rolloverHour, clock.now());
      setStudyStreak(streak);

      const rollingData = await get14DayRollingAccuracy(db, rolloverHour, clock.now());
      setRollingMetrics(rollingData);

      const logs = await db.review_logs.toArray();
      setTrueRetentionRate(calculateTrueRetention(logs, clock));

      const allCards = await db.srs_cards.toArray();
      setSrsCards(allCards);
      const hiddenSrs = getHiddenSrsCardIds(clock.now());
      setDueSrsCount(
        getCardsDueToday(
          allCards.filter((c) => !hiddenSrs.has(c.id)),
          clock,
          rolloverHour
        ).length
      );

      const todayIso = clock.nowIso().substring(0, 10);
      const sessions = await db.study_sessions.toArray();
      const totalTodaySec = sessions
        .filter((s) => s.startedAt?.startsWith(todayIso))
        .reduce((sum, s) => sum + (s.durationSeconds || 0), 0);
      setTodayStudiedMinutes(Math.round(totalTodaySec / 60));

      const [examCp, lessonCp] = await Promise.all([
        loadExamCheckpoint(),
        loadLessonCheckpoint(),
      ]);
      setPendingRecoveryExam(examCp);
      setPendingRecoveryLesson(lessonCp);
    } catch (err) {
      logger.warn('App', 'Lightweight stats refresh failed:', err);
    }
  }, [clock]);

  useEffect(() => {
    if (!hasBootedRef.current) return;
    refreshLightweightStats();
  }, [currentView, refreshLightweightStats]);

  useEffect(() => {
    refreshAppData();
    let cancelled = false;
    let cleanupAnki: (() => void) | undefined;
    let cleanupDrive: (() => void) | undefined;
    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const initBackgroundServices = () => {
      if (cancelled) return;
      void Promise.all([
        import('./services/anki-sync'),
        import('./services/google-drive-auto-backup'),
      ])
        .then(([{ ankiSyncService }, { googleDriveAutoBackup }]) => {
          if (cancelled) return;
          ankiSyncService.refreshCounts().catch(() => {});
          if (ankiSyncService.config.autoSyncEnabled) {
            ankiSyncService.startAutoSync();
          }
          cleanupAnki = () => ankiSyncService.stopAutoSync();
          googleDriveAutoBackup.init();
          cleanupDrive = () => googleDriveAutoBackup.destroy();
        })
        .catch(() => {});
    };

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(initBackgroundServices, { timeout: 2500 });
    } else {
      timeoutId = setTimeout(initBackgroundServices, 1200);
    }

    return () => {
      cancelled = true;
      if (idleId !== undefined && typeof window !== 'undefined' && 'cancelIdleCallback' in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
      cleanupAnki?.();
      cleanupDrive?.();
    };
  }, [refreshAppData]);

  // Track planner daily-target preset in presentation layer (synced with Mission Control & Settings)
  const [plannerDailyTarget, setPlannerDailyTarget] = useState<number>(
    () => getStoredDailyTargetPreset() ?? (profile?.dailyTargetMinutes || 90)
  );

  useEffect(() => {
    const syncPreset = (e: Event) => {
      const custom = e as CustomEvent<number>;
      if (isValidDailyTargetPreset(custom.detail)) {
        setPlannerDailyTarget(custom.detail);
      }
    };
    const syncStorage = (e: StorageEvent) => {
      if (e.key === DAILY_TARGET_PRESET_STORAGE_KEY && e.newValue) {
        const parsed = Number(e.newValue);
        if (isValidDailyTargetPreset(parsed)) {
          setPlannerDailyTarget(parsed);
        }
      }
    };
    window.addEventListener('nihongo_planner_target_updated', syncPreset);
    window.addEventListener('storage', syncStorage);
    return () => {
      window.removeEventListener('nihongo_planner_target_updated', syncPreset);
      window.removeEventListener('storage', syncStorage);
    };
  }, []);

  useEffect(() => {
    const stored = getStoredDailyTargetPreset();
    if (stored !== null) {
      setPlannerDailyTarget(stored);
    } else if (profile?.dailyTargetMinutes) {
      setPlannerDailyTarget(profile.dailyTargetMinutes);
    }
  }, [profile?.dailyTargetMinutes]);

  // Compute adaptive daily plan
  const dailyPlan: DailyPlan = useMemo(() => {
    return buildDailyPlan(
      {
        level: profile?.level || 'N5',
        currentLessonId: profile?.currentLessonId || 'n5.l01',
        targetDailyMinutes: plannerDailyTarget,
        srsDueCount: dueSrsCount,
        srsAvgSecondsPerReview: 15,
        srsDailyCap: profile?.dailyReviewCap || 200,
        recentDaysMissed: rollingMetrics.recentDaysMissed,
        rollingAccuracy14d: rollingMetrics.rollingAccuracy14d,
        skillThresholds: { vocab: 0.9, kanji: 0.85, grammar: 0.85, reading: 0.8, listening: 0.8 },
        workHours: profile?.workHours,
      },
      clock
    );
  }, [profile, plannerDailyTarget, dueSrsCount, rollingMetrics, clock]);

  // Local client-side daily study & SRS-due browser/PWA reminders (never requests permission automatically)
  useEffect(() => {
    if (!profile?.notificationSettings?.browser) return;
    if (typeof window === 'undefined') return;

    const runCheck = () => {
      void checkAndSendScheduledReminders({
        browserEnabled: Boolean(profile.notificationSettings.browser),
        quietHoursStart: profile.notificationSettings.quietHoursStart,
        quietHoursEnd: profile.notificationSettings.quietHoursEnd,
        dueSrsCount,
      });
    };

    runCheck();
    const intervalId = window.setInterval(runCheck, 30_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') runCheck();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener(NOTIFICATION_PREFS_EVENT, runCheck);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener(NOTIFICATION_PREFS_EVENT, runCheck);
    };
  }, [
    profile?.notificationSettings?.browser,
    profile?.notificationSettings?.quietHoursStart,
    profile?.notificationSettings?.quietHoursEnd,
    dueSrsCount,
  ]);

  const curriculumMap = useMemo(() => getPublishedCurriculumMap(), []);
  const activeLessonId = profile?.currentLessonId || 'n5.l01';
  const focusedLesson = useMemo(() => {
    return curriculumMap.find((m) => m.id === activeLessonId) || curriculumMap[0];
  }, [curriculumMap, activeLessonId]);

  const currentMastery = focusedLesson ? masteryRecords[focusedLesson.id] : masteryRecords['n5.l01'];

  const handleStartStudy = useCallback(async (lessonId?: string) => {
    const targetId = lessonId || profile?.currentLessonId || 'n5.l01';
    let targetPack = pack;
    if (!targetPack || targetPack.id !== targetId) {
      const { ContentLoader } = await import('./data/content/content-loader');
      let loaded = await ContentLoader.getLessonPack(targetId);
      if (!loaded) {
        loaded = await ContentLoader.getLessonPack(targetId, { forceRefresh: true });
      }
      if (loaded && loaded.status === 'published') {
        targetPack = loaded;
        setPack(loaded);
      }
    }
    if (profile && profile.currentLessonId !== targetId) {
      const updated = { ...profile, currentLessonId: targetId };
      setProfile(updated);
      await db.profile.put({ ...updated, id: 'current_user' });
    }
    setHasActiveLessonSession(true);
    navigateToView('player');
  }, [profile, pack, navigateToView]);

  const handleSelectLesson = useCallback(async (lessonId: string) => {
    const { ContentLoader } = await import('./data/content/content-loader');
    let loaded = await ContentLoader.getLessonPack(lessonId);
    if (!loaded) {
      loaded = await ContentLoader.getLessonPack(lessonId, { forceRefresh: true });
    }
    if (loaded && loaded.status === 'published') {
      setPack(loaded);
      if (profile && profile.currentLessonId !== lessonId) {
        const updated = { ...profile, currentLessonId: lessonId };
        setProfile(updated);
        await db.profile.put({ ...updated, id: 'current_user' });
      }
      setHasActiveLessonSession(true);
      navigateToView('player');
    } else {
      console.error(`[App] Failed to load pack for ${lessonId}`);
    }
  }, [profile, navigateToView]);

  const handleMasteryUpdated = useCallback((rec: MasteryRecord) => {
    setMasteryRecords((prev) => {
      if (prev[rec.lessonId] === rec) return prev;
      return { ...prev, [rec.lessonId]: rec };
    });
  }, []);

  const handleExitPlayer = useCallback(() => {
    setHasActiveLessonSession(false);
    setIsPlayerTestActive(false);
    scrollPositionsRef.current['player'] = 0;
    navigateToView('home');
  }, [navigateToView]);

  const handleBackToHome = useCallback(() => {
    navigateToView('home');
  }, [navigateToView]);

  const handleBlockProgress = useCallback((mins: number) => {
    setTodayStudiedMinutes((prev) => prev + mins);
  }, []);

  const handlePlayerTestActiveChange = useCallback((active: boolean) => {
    setIsPlayerTestActive(active);
  }, []);

  const handleTestsActiveChange = useCallback((active: boolean) => {
    setIsTestsFormalActive(active);
  }, []);

  const handleTestsDrillActiveChange = useCallback((active: boolean) => {
    setIsTestsDrillActive(active);
  }, []);

  const handleLessonCompleted = useCallback(async (lessonId: string) => {
    const { ContentLoader } = await import('./data/content/content-loader');
    const curriculum = ContentLoader.getCurriculumMap();
    const currentIndex = curriculum.findIndex((m) => m.id === lessonId);
    let nextLessonId: string | null = null;

    if (currentIndex !== -1) {
      for (let i = currentIndex + 1; i < curriculum.length; i++) {
        if (curriculum[i].status === 'published') {
          nextLessonId = curriculum[i].id;
          break;
        }
      }
    }

    // Fallback: search for first unmastered published lesson
    if (!nextLessonId) {
      const records = await db.mastery_records.toArray();
      const masteredMap = new Set(
        records.filter((r) => r.state === 'mastered' || r.state === 'retained').map((r) => r.lessonId)
      );
      const unmastered = curriculum.find(
        (m) => m.status === 'published' && !masteredMap.has(m.id) && m.id !== lessonId
      );
      if (unmastered) {
        nextLessonId = unmastered.id;
      }
    }

    if (nextLessonId) {
      setProfile((prev) => {
        if (!prev) return prev;
        if (prev.currentLessonId === nextLessonId) return prev;
        const updated = { ...prev, currentLessonId: nextLessonId };
        db.profile.put({ ...updated, id: 'current_user' }).catch(console.error);
        return updated;
      });
      const nextPack = await ContentLoader.getLessonPack(nextLessonId);
      if (nextPack) {
        setPack((prev) => (prev?.id === nextPack.id ? prev : nextPack));
      }
    }
    await refreshAppData();

    // Opt-in 4A: Direct Google Drive Active Lesson Hub Doc auto-update on lesson complete
    void (async () => {
      try {
        const syncCfg = loadNotebookLmSyncConfig();
        if (!syncCfg.autoDriveSyncOnComplete || !isGoogleConnected()) return;
        const { GoogleDriveService } = await import('./integrations/drive/google-drive-service');
        const completedPack = await ContentLoader.getLessonPack(lessonId);
        if (!completedPack) return;
        const built = buildLessonSyncPayload(completedPack, syncCfg, { mode: syncCfg.defaultMode });
        const hubText = `${built.payload.lessonMarkdown}\n\n---\n\n## Audio Overview Prompt (${syncCfg.defaultMode})\n\n${built.payload.audioPrompt}`;
        const result = await GoogleDriveService.upsertNotebookLmHubDoc(hubText);
        saveNotebookLmSyncConfig({
          rollingHistory: built.updatedHistory,
          lastSyncedAt: new Date().toISOString(),
          lastDocUrl: result.webViewLink,
        });
        if (typeof localStorage !== 'undefined') {
          try {
            localStorage.setItem('google_drive_notebooklm_hub_doc_url', result.webViewLink);
          } catch {
            // ignore storage errors
          }
        }
        feedback?.showToast(
          'Active Lesson Hub Google Doc ကို အလိုအလျောက် Update လုပ်ပြီးပါပြီ။',
          'success',
          4500
        );
      } catch (err) {
        logger.warn('App', 'Auto Drive Doc sync failed on lesson complete:', err);
      }
    })();

    if (shouldShowBackupNudge()) {
      markBackupNudgeShown();
      feedback?.showToast(
        'Lesson complete! Reminder: Consider exporting a backup or syncing Google Drive in Settings.',
        'info',
        6000
      );
    }
  }, [refreshAppData, feedback]);

  const handleStartLessonTest = useCallback(async (lessonId?: string) => {
    if (lessonId) {
      await handleStartStudy(lessonId);
    } else {
      setHasActiveLessonSession(true);
      navigateToView('player');
    }
  }, [handleStartStudy, navigateToView]);

  if (loading || !profile || !pack) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-foreground space-y-3 px-4">
        <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-mono tracking-wider text-muted-foreground">BOOTING NIHONGO N2 MASTER...</span>
      </div>
    );
  }

  const isAITutorView = currentView === 'ai-tutor';
  const isKeepAliveView =
    currentView === 'ai-tutor' ||
    currentView === 'srs' ||
    currentView === 'player' ||
    currentView === 'mock-exam' ||
    currentView === 'tests';
  const isActiveViewTestFocused =
    (currentView === 'player' && isPlayerTestActive) ||
    (currentView === 'tests' && isTestsFormalActive) ||
    (currentView === 'mock-exam' && isMockExamRunning);
  const isSrsFocusedView = currentView === 'srs' && isSrsFocusMode;
  const hideBottomDock = isActiveViewTestFocused || isSrsFocusedView;

  const shouldMountAITutor = currentView === 'ai-tutor' || hasVisitedAITutor;
  const shouldMountSrs = currentView === 'srs' || hasVisitedSrs;
  const shouldMountPlayer = currentView === 'player' || hasActiveLessonSession;
  const shouldMountMockExam = currentView === 'mock-exam' || isMockExamRunning;
  const shouldMountTests =
    currentView === 'tests' || isTestsDrillActive || isTestsFormalActive;

  return (
    <div
      className={`${
        isAITutorView ? 'h-[100dvh] md:h-screen overflow-hidden' : 'min-h-screen'
      } bg-background text-foreground bg-pattern-asanoha flex flex-col md:flex-row font-sans selection:bg-primary/20 selection:text-primary`}
    >
      <a
        href="#main-content"
        data-testid="skip-to-main-link"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-3.5 focus:py-2 focus:rounded-xl focus:bg-primary focus:text-primary-foreground focus:text-xs focus:font-semibold shadow-lg"
      >
        Skip to main content
      </a>
      {/* Persistent Desktop Sidebar & Mobile Bottom Navigation */}
      <Navigation
        currentView={currentView}
        onNavigate={navigateToView}
        dueSrsCount={dueSrsCount}
        hasActiveSession={timerState.state === 'running' || timerState.state === 'paused'}
        isTestActive={hideBottomDock}
        focusMode={isAITutorView}
        todayMinutes={todayStudiedMinutes}
        goalMinutes={plannerDailyTarget}
        profile={{ ...profile, dailyTargetMinutes: plannerDailyTarget }}
        activeLevel={focusedLesson?.level}
        onOpenDiagnostics={() => setIsDiagnosticsOpen(true)}
        onOpenSearch={() => setIsCommandPaletteOpen(true)}
        onOpenNotesHub={() => setIsNotesHubOpen(true)}
      />

      {/* Main Content Viewport */}
      <div className={`flex-1 flex flex-col min-w-0 ${isAITutorView ? 'h-full min-h-0 overflow-hidden' : ''}`}>
        {/* Hide global Header & VOCAB SRS Timer bar on AI Tutor or SRS Focus Mode; show again on other sections */}
        {!isSrsFocusedView && (
          <React.Fragment>
            {!isAITutorView && (
              <>
                <Header
                  profile={{ ...profile, dailyTargetMinutes: plannerDailyTarget }}
                  activeLevel={focusedLesson?.level}
                  todayMinutes={todayStudiedMinutes}
                  onNavigate={navigateToView}
                  isTestActive={isActiveViewTestFocused}
                  onOpenDiagnostics={() => setIsDiagnosticsOpen(true)}
                  onOpenSearch={() => setIsCommandPaletteOpen(true)}
                  timerRemainingSec={
                    (currentView === 'player' ||
                      currentView === 'srs' ||
                      currentView === 'shadowing' ||
                      currentView === 'level-bulk-study' ||
                      currentView === 'quarantine' ||
                      currentView === 'mock-exam' ||
                      (currentView === 'tests' && (isTestsDrillActive || isTestsFormalActive))) &&
                    (timerState.state === 'running' || timerState.state === 'paused')
                      ? remainingSec
                      : null
                  }
                  isPomodoroRunning={timerState.state === 'running'}
                  isPomodoroSprint={
                    timerState.targetMinutes === 25 || Boolean(timerState.blockId?.includes('pomodoro'))
                  }
                />

                {/* Dedicated Reserved Timer Dock Bar (Study screens only; hidden on Home/Settings/Curriculum) */}
                {(currentView === 'player' ||
                  currentView === 'srs' ||
                  currentView === 'shadowing' ||
                  currentView === 'level-bulk-study' ||
                  currentView === 'quarantine' ||
                  currentView === 'mock-exam' ||
                  (currentView === 'tests' && (isTestsDrillActive || isTestsFormalActive))) && (
                  <TimerWidget
                    timerState={timerState}
                    elapsedSec={elapsedSec}
                    remainingSec={remainingSec}
                    isIdlePaused={isIdlePaused}
                    onPause={pauseTimer}
                    onResume={resumeTimer}
                    onFinish={finishBlock}
                    onSkip={skipBlock}
                    todayStudiedMinutes={todayStudiedMinutes}
                    onStartPomodoro={(duration = 25) => startBlock('block_pomodoro_sprint', duration)}
                  />
                )}
              </>
            )}
          </React.Fragment>
        )}

        {/* Single source of responsive safe-area bottom clearance across views */}
        <main
          id="main-content"
          tabIndex={-1}
          className={
            isAITutorView
              ? 'flex-1 min-h-0 w-full p-0 overflow-hidden flex flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0'
              : `flex-1 px-4 sm:px-6 lg:px-8 py-5 sm:py-6 max-w-7xl w-full mx-auto ${
                  hideBottomDock
                    ? 'pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-12'
                    : 'pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-12'
                }`
          }
        >
          <ErrorBoundary componentName="MainView" onReset={() => navigateToView('home')}>
            {/* Refresh Recovery Banner when an interrupted Exam or Lesson checkpoint exists in IndexedDB (only relevant views) */}
            {!isAITutorView &&
              ((pendingRecoveryExam && (currentView === 'home' || currentView === 'tests')) ||
                (!pendingRecoveryExam &&
                  pendingRecoveryLesson &&
                  (currentView === 'home' || currentView === 'curriculum'))) && (
                <div
                  data-testid="app-recovery-banner"
                  className="mb-4 p-3.5 rounded-2xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] text-foreground flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                >
                  <div className="space-y-0.5 min-w-0">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--tone-amber-fg)] block">
                      {pendingRecoveryExam ? 'INTERRUPTED MOCK EXAM RECOVERY' : 'INTERRUPTED LESSON RECOVERY'}
                    </span>
                    <p className="text-xs font-myanmar leading-[1.68] py-0.5">
                      {pendingRecoveryExam
                        ? `${pendingRecoveryExam.level} Mock Exam ဖြေဆိုမှု ကျန်ရှိနေပါသည် (${Object.values(pendingRecoveryExam.answers).filter((a) => a.selectedChoice !== null).length}/${pendingRecoveryExam.questions.length} answered)`
                        : `${pendingRecoveryLesson!.lessonId.toUpperCase()} · ${pendingRecoveryLesson!.lessonTitle} (Stage ${pendingRecoveryLesson!.currentStage}/15) မှ ဆက်လက်သင်ယူနိုင်ပါသည်။`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      data-testid="app-recovery-dismiss-btn"
                      onClick={async () => {
                        if (pendingRecoveryExam) {
                          await clearExamCheckpoint();
                          setPendingRecoveryExam(null);
                        } else if (pendingRecoveryLesson) {
                          await clearLessonCheckpoint();
                          setPendingRecoveryLesson(null);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-card border border-border text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      Dismiss
                    </button>
                    <button
                      type="button"
                      data-testid="app-recovery-resume-btn"
                      onClick={() => {
                        if (pendingRecoveryExam) {
                          setPendingRecoveryExam(null);
                          navigateToView('mock-exam');
                        } else if (pendingRecoveryLesson) {
                          const targetLessonId = pendingRecoveryLesson.lessonId;
                          setPendingRecoveryLesson(null);
                          handleStartStudy(targetLessonId);
                        }
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-primary hover:brightness-95 text-primary-foreground text-xs font-semibold cursor-pointer shadow-xs"
                    >
                      Resume Session
                    </button>
                  </div>
                </div>
              )}

            <Suspense fallback={<ViewLoadingFallback />}>
            {/* Selective Lazy Keep-Alive Layer: mounts only on first entry / while active */}
            {shouldMountAITutor && (
              <m.div
                data-testid="keepalive-ai-tutor"
                data-view-active={currentView === 'ai-tutor'}
                hidden={currentView !== 'ai-tutor'}
                inert={currentView !== 'ai-tutor' ? true : undefined}
                aria-hidden={currentView !== 'ai-tutor'}
                {...getKeepAliveTransitionProps(currentView === 'ai-tutor')}
                className={
                  currentView === 'ai-tutor' ? 'w-full h-full flex-1 min-h-0 flex flex-col' : 'hidden'
                }
              >
                <ErrorBoundary componentName="AITutorPanel" onReset={() => navigateToView('home')}>
                  <AITutorScreen
                    profile={profile}
                    initialLessonId={profile?.currentLessonId}
                    onNavigate={navigateToView}
                    onOpenLesson={handleStartStudy}
                    onOpenNotesHub={() => setIsNotesHubOpen(true)}
                    isViewActive={currentView === 'ai-tutor'}
                  />
                </ErrorBoundary>
              </m.div>
            )}

            {shouldMountPlayer && (
              <m.div
                data-testid="keepalive-player"
                data-view-active={currentView === 'player'}
                hidden={currentView !== 'player'}
                inert={currentView !== 'player' ? true : undefined}
                aria-hidden={currentView !== 'player'}
                {...getKeepAliveTransitionProps(currentView === 'player')}
                className={currentView === 'player' ? 'w-full' : 'hidden'}
              >
                <ErrorBoundary componentName="LessonPlayerPanel" onReset={handleExitPlayer}>
                  <LessonPlayerScreen
                    key={pack.id}
                    pack={pack}
                    profile={profile}
                    masteryRecord={currentMastery}
                    onMasteryUpdated={handleMasteryUpdated}
                    onExit={handleExitPlayer}
                    onLessonCompleted={handleLessonCompleted}
                    onBlockProgress={handleBlockProgress}
                    onTestActiveChange={handlePlayerTestActiveChange}
                    isViewActive={currentView === 'player'}
                  />
                </ErrorBoundary>
              </m.div>
            )}

            {shouldMountMockExam && (
              <m.div
                data-testid="keepalive-mock-exam"
                data-view-active={currentView === 'mock-exam'}
                hidden={currentView !== 'mock-exam'}
                inert={currentView !== 'mock-exam' ? true : undefined}
                aria-hidden={currentView !== 'mock-exam'}
                {...getKeepAliveTransitionProps(currentView === 'mock-exam')}
                className={currentView === 'mock-exam' ? 'w-full' : 'hidden'}
              >
                <ErrorBoundary componentName="MockExamPanel" onReset={handleBackToHome}>
                  <MockExamScreen
                    initialLevel={
                      (focusedLesson?.level as 'N5' | 'N4' | 'N3' | 'N2') || selectedMockExamLevel
                    }
                    onExit={() => {
                      setIsMockExamRunning(false);
                      scrollPositionsRef.current['mock-exam'] = 0;
                      handleBackToHome();
                    }}
                    onTestActiveChange={setIsMockExamRunning}
                    isViewActive={currentView === 'mock-exam'}
                  />
                </ErrorBoundary>
              </m.div>
            )}

            {shouldMountTests && (
              <m.div
                data-testid="keepalive-tests"
                data-view-active={currentView === 'tests'}
                hidden={currentView !== 'tests'}
                inert={currentView !== 'tests' ? true : undefined}
                aria-hidden={currentView !== 'tests'}
                {...getKeepAliveTransitionProps(currentView === 'tests')}
                className={currentView === 'tests' ? 'w-full' : 'hidden'}
              >
                <ErrorBoundary componentName="TestsPanel" onReset={handleBackToHome}>
                  <TestsScreen
                    profile={profile}
                    masteryRecord={currentMastery}
                    onStartLessonTest={handleStartLessonTest}
                    onTestActiveChange={handleTestsActiveChange}
                    onDrillActiveChange={handleTestsDrillActiveChange}
                    isViewActive={currentView === 'tests'}
                  />
                </ErrorBoundary>
              </m.div>
            )}

            {shouldMountSrs && (
              <m.div
                data-testid="keepalive-srs"
                data-view-active={currentView === 'srs'}
                hidden={currentView !== 'srs'}
                inert={currentView !== 'srs' ? true : undefined}
                aria-hidden={currentView !== 'srs'}
                {...getKeepAliveTransitionProps(currentView === 'srs')}
                className={currentView === 'srs' ? 'w-full' : 'hidden'}
              >
                <ErrorBoundary componentName="SRSPanel" onReset={handleBackToHome}>
                  <SRSReviewScreen
                    profile={profile}
                    onBack={handleBackToHome}
                    onReviewsCompleted={refreshAppData}
                    isFocusMode={isSrsFocusMode}
                    onToggleFocusMode={() => setIsSrsFocusMode((prev) => !prev)}
                    isViewActive={currentView === 'srs'}
                  />
                </ErrorBoundary>
              </m.div>
            )}

            {/* Regular non-keep-alive views */}
            {!isKeepAliveView && (
              <ErrorBoundary componentName={`View:${currentView}`} onReset={handleBackToHome}>
              <AnimatePresence mode="wait">
                <m.div
                  key={currentView}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="w-full"
                >
                  {currentView === 'home' && (
                    <HomeScreen
                      profile={profile}
                      masteryRecord={currentMastery}
                      masteryRecords={masteryRecords}
                      srsCards={srsCards}
                      dailyPlan={dailyPlan}
                      dueSrsCount={dueSrsCount}
                      todayMinutes={todayStudiedMinutes}
                      timerState={timerState}
                      onStartStudy={handleStartStudy}
                      onOpenSrs={() => navigateToView('srs')}
                      onOpenTests={() => navigateToView('tests')}
                      onOpenTestsTab={(tab) => {
                        appSession?.setTestsFilter((prev) => ({
                          ...prev,
                          activeTab: tab,
                        }));
                        navigateToView('tests');
                      }}
                      onStartWeakSpotFix={() => {
                        appSession?.setTestsFilter((prev) => ({
                          ...prev,
                          activeTab: 'cram',
                        }));
                        navigateToView('tests');
                      }}
                      onNavigate={navigateToView}
                      onSelectLevel={(lvl) => {
                        setSelectedBulkLevel(lvl);
                        appSession?.setLevelDecksFilter((prev) => ({
                          ...prev,
                          selectedLevel: lvl,
                        }));
                        navigateToView('level-bulk-study');
                      }}
                      onOpenReference={(tab) => {
                        setReferenceWorkbenchTab(tab || 'counters');
                        setIsReferenceModalOpen(true);
                      }}
                      focusedLesson={focusedLesson}
                      streakDays={studyStreak}
                      trueRetention={trueRetentionRate}
                      onOpenPlacement={() => setIsPlacementOpen(true)}
                      onUpdateDailyTarget={(minutes) => {
                        setPlannerDailyTarget(minutes);
                        setProfile((prev) => {
                          if (!prev) return prev;
                          const updated = { ...prev, dailyTargetMinutes: minutes };
                          db.profile.put({ ...updated, id: 'current_user' }).catch(console.error);
                          return updated;
                        });
                      }}
                    />
                  )}

                  {currentView === 'curriculum' && (
                    <CurriculumScreen
                      onSelectLesson={handleSelectLesson}
                      masteryRecords={masteryRecords}
                      currentLessonId={profile?.currentLessonId}
                      srsCards={srsCards}
                      deepLinkLessonId={curriculumDeepLink.lessonId}
                      deepLinkKanji={curriculumDeepLink.kanji}
                      onInspectKanji={async (char) => {
                        const { getOrDecomposeKanji } = await import('./domain/dictionary/kanji-catalog');
                        setPaletteSelectedKanji(getOrDecomposeKanji(char));
                      }}
                      onClearDeepLink={() => {
                        setCurriculumDeepLink({ lessonId: null, kanji: null });
                        if (typeof window !== 'undefined' && window.location.hash.includes('?')) {
                          window.location.hash = '#/curriculum';
                        }
                      }}
                    />
                  )}

                  {currentView === 'kana' && (
                    <KanaTrainerScreen onBack={handleBackToHome} />
                  )}

                  {currentView === 'progress' && (
                    <ProgressScreen
                      profile={profile}
                      onNavigate={navigateToView}
                    />
                  )}

                  {currentView === 'settings' && (
                    <SettingsScreen
                      profile={profile}
                      onUpdateProfile={setProfile}
                      onDataRestored={refreshAppData}
                      onOpenDiagnosticsModal={() => setIsDiagnosticsOpen(true)}
                    />
                  )}

                  {currentView === 'shadowing' && (
                    <ShadowingScreen
                      pack={pack}
                      onBack={handleBackToHome}
                    />
                  )}

                  {currentView === 'quarantine' && (
                    <QuarantineDrillScreen
                      onBack={() => {
                        refreshAppData();
                        navigateToView('home');
                      }}
                    />
                  )}

                  {currentView === 'level-bulk-study' && (
                    <LevelBulkStudyScreen
                      initialLevel={selectedBulkLevel}
                      onBack={handleBackToHome}
                    />
                  )}

                  {currentView === 'my-learning' && (
                    <MyLearningDashboardScreen
                      profile={profile}
                      dueSrsCount={dueSrsCount}
                      onNavigate={navigateToView}
                      onOpenLesson={handleStartStudy}
                    />
                  )}
                </m.div>
              </AnimatePresence>
              </ErrorBoundary>
            )}
            </Suspense>
          </ErrorBoundary>
      </main>
      </div>

      {/* Global PWA Offline Storage & Sync Diagnostics Modal (lazy on demand) */}
      {isDiagnosticsOpen && (
        <Suspense fallback={null}>
          <StorageDiagnosticsModal
            isOpen={isDiagnosticsOpen}
            onClose={() => setIsDiagnosticsOpen(false)}
            onDataRestored={refreshAppData}
          />
        </Suspense>
      )}

      {/* Global Command Palette & Quick Dictionary Search (Ctrl+K / Cmd+K / Slash) */}
      {isCommandPaletteOpen && (
        <Suspense fallback={null}>
          <CommandPaletteModal
            isOpen={isCommandPaletteOpen}
            onClose={() => setIsCommandPaletteOpen(false)}
            onInspectKanji={(k) => setPaletteSelectedKanji(k)}
            onOpenReference={(tab) => {
              setReferenceWorkbenchTab(tab);
              setIsReferenceModalOpen(true);
            }}
            onNavigate={navigateToView}
            onSelectLesson={handleSelectLesson}
            onOpenNotesHub={() => setIsNotesHubOpen(true)}
            onOpenDiagnostics={() => setIsDiagnosticsOpen(true)}
            onOpenGrammarContrast={() => setIsGrammarContrastOpen(true)}
            onToggleTheme={() => {
              const nextTheme = getStoredTheme() === 'dark' ? 'light' : 'dark';
              applyTheme(nextTheme);
            }}
          />
        </Suspense>
      )}

      {/* Unified Notes & Bookmarks Hub Modal */}
      {isNotesHubOpen && (
        <Suspense fallback={null}>
          <NotesHubModal
            isOpen={isNotesHubOpen}
            onClose={() => setIsNotesHubOpen(false)}
            onOpenLesson={(lessonId) => {
              setIsNotesHubOpen(false);
              handleStartStudy(lessonId);
            }}
          />
        </Suspense>
      )}

      {/* Kanji Drawer for Instant Inspection from Command Palette */}
      {Boolean(paletteSelectedKanji) && (
        <Suspense fallback={null}>
          <KanjiDrawer
            kanji={paletteSelectedKanji}
            isOpen={Boolean(paletteSelectedKanji)}
            onClose={() => setPaletteSelectedKanji(null)}
            lessonId={curriculumDeepLink.lessonId ?? profile?.currentLessonId}
          />
        </Suspense>
      )}

      {/* N5 Reference Workbench Modal (Counters, Expressions, Common Traps) */}
      {isReferenceModalOpen && (
        <Suspense fallback={null}>
          <N5ReferenceWorkbench
            isOpen={isReferenceModalOpen}
            onClose={() => setIsReferenceModalOpen(false)}
            initialTab={referenceWorkbenchTab}
          />
        </Suspense>
      )}

      {/* Global Keyboard Shortcuts Help Overlay (? / Ctrl+/) */}
      {isShortcutsOpen && (
        <Suspense fallback={null}>
          <ShortcutsHelpModal
            isOpen={isShortcutsOpen}
            onClose={() => setIsShortcutsOpen(false)}
          />
        </Suspense>
      )}

      {/* Side-by-Side Grammar Contrast Comparison Modal */}
      {isGrammarContrastOpen && (
        <Suspense fallback={null}>
          <GrammarContrastModal
            isOpen={isGrammarContrastOpen}
            onClose={() => setIsGrammarContrastOpen(false)}
          />
        </Suspense>
      )}

      {isPlacementOpen && (
        <Suspense fallback={null}>
          <PlacementDiagnosticModal
            isOpen={isPlacementOpen}
            onClose={() => setIsPlacementOpen(false)}
            onApplyRecommendation={async (level, lessonId) => {
              if (profile) {
                const updated: UserProfile = {
                  ...profile,
                  level,
                  currentLessonId: lessonId,
                };
                setProfile(updated);
                await db.profile.put({ ...updated, id: 'current_user' });
                await refreshAppData();
              }
              await handleStartStudy(lessonId);
            }}
          />
        </Suspense>
      )}

      <Suspense fallback={null}>
        <OfflineStatusPill
          visibleInDistractionFreeMode={isAITutorView || isSrsFocusedView || currentView === 'player'}
        />
      </Suspense>

      {/* Floating PWA Install Prompt Banner (hidden in full-screen AI Tutor / active test) */}
      <PWAInstallBanner isHidden={isAITutorView || hideBottomDock} />

      {/* Floating PWA Service Worker Update Banner */}
      <PWAUpdateBanner />
    </div>
  );
}

export default function App() {
  const [animationsEnabled, setAnimationsEnabled] = useState<boolean>(() =>
    getAnimationsEnabled()
  );

  useEffect(() => {
    const onAnimChange = (e: Event) => {
      const ce = e as CustomEvent<{ enabled: boolean }>;
      if (typeof ce.detail?.enabled === 'boolean') {
        setAnimationsEnabled(ce.detail.enabled);
      }
    };
    window.addEventListener('animations-change', onAnimChange);
    return () => window.removeEventListener('animations-change', onAnimChange);
  }, []);

  return (
    <MotionConfig reducedMotion={animationsEnabled ? 'user' : 'always'}>
      <LazyMotion features={loadMotionFeatures} strict>
        <UIFeedbackProvider>
          <AppSessionProvider>
            <AppShell />
          </AppSessionProvider>
        </UIFeedbackProvider>
      </LazyMotion>
    </MotionConfig>
  );
}
