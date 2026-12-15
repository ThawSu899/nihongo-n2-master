import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserProfile,
  MasteryRecord,
  DailyPlan,
  LessonPack,
  CurriculumMapItem,
  SRSCard,
} from './domain/models/types';
import { ensureInitialProfile, db } from './data/db/dexie-db';
import { ContentLoader } from './data/content/content-loader';
import { buildDailyPlan } from './domain/scheduler/daily-scheduler';
import { getCardsDueToday, calculateTrueRetention } from './domain/srs/srs-scheduler';
import { syncUserStudyStreak } from './domain/analytics/streak-calculator';
import { get14DayRollingAccuracy, Rolling14DayMetrics } from './domain/analytics/rolling-accuracy';
import { SystemClock } from './domain/common/clock';
import { BackupManager } from './data/backup/backup-manager';
import { useTimer } from './presentation/hooks/useTimer';
import { ankiSyncService } from './services/anki-sync';
import { googleDriveAutoBackup } from './services/google-drive-auto-backup';
import { initTheme } from './services/theme';

import { Header } from './presentation/components/Header';
import { Navigation } from './presentation/components/Navigation';
import { TimerWidget } from './presentation/components/TimerWidget';
import { StorageDiagnosticsModal } from './presentation/components/StorageDiagnosticsModal';
import { CommandPaletteModal } from './presentation/components/CommandPaletteModal';
import { KanjiDrawer } from './presentation/components/KanjiDrawer';
import { PWAInstallBanner } from './presentation/components/PWAInstallBanner';
import { PWAUpdateBanner } from './presentation/components/PWAUpdateBanner';
import { N5ReferenceWorkbench } from './presentation/components/N5ReferenceWorkbench';
import { ErrorBoundary } from './presentation/components/ErrorBoundary';
import { KanjiDetail } from './domain/dictionary/kanji-catalog';
import { useGlobalShortcuts, useScopedShortcuts } from './presentation/context/GlobalShortcutContext';
import { AppSessionProvider, useAppSessionOptional } from './presentation/context/AppSessionContext';

import { HomeScreen } from './presentation/screens/HomeScreen';
import { CurriculumScreen } from './presentation/screens/CurriculumScreen';
import { LessonPlayerScreen } from './presentation/screens/LessonPlayerScreen';
import { SRSReviewScreen } from './presentation/screens/SRSReviewScreen';
import { TestsScreen } from './presentation/screens/TestsScreen';
import { ProgressScreen } from './presentation/screens/ProgressScreen';
import { SettingsScreen } from './presentation/screens/SettingsScreen';
import { KanaTrainerScreen } from './presentation/screens/KanaTrainerScreen';
import { ShadowingScreen } from './presentation/screens/ShadowingScreen';
import { QuarantineDrillScreen } from './presentation/screens/QuarantineDrillScreen';
import { LevelBulkStudyScreen } from './presentation/screens/LevelBulkStudyScreen';
import { MockExamScreen } from './presentation/screens/MockExamScreen';
import { AITutorScreen } from './presentation/screens/AITutorScreen';
import { MyLearningDashboardScreen } from './presentation/screens/MyLearningDashboardScreen';

function getNextActiveLessonId(
  curriculum: CurriculumMapItem[],
  records: Record<string, MasteryRecord>,
  preferredLessonId?: string
): string {
  if (preferredLessonId) {
    const savedRecord = records[preferredLessonId];
    // If the saved lesson is not yet mastered/retained, keep it as focus!
    if (!savedRecord || (savedRecord.state !== 'mastered' && savedRecord.state !== 'retained')) {
      return preferredLessonId;
    }
    // If it is mastered, advance to the next sequential published lesson
    const savedIndex = curriculum.findIndex((item) => item.id === preferredLessonId);
    if (savedIndex !== -1) {
      for (let i = savedIndex + 1; i < curriculum.length; i++) {
        if (curriculum[i].status === 'published') {
          return curriculum[i].id;
        }
      }
    }
  }
  // Otherwise, find the first unmastered published lesson
  const firstUnmastered = curriculum.find(
    (item) =>
      item.status === 'published' &&
      (!records[item.id] || (records[item.id].state !== 'mastered' && records[item.id].state !== 'retained'))
  );
  return firstUnmastered?.id || 'n5.l01';
}

function AppShell() {
  const appSession = useAppSessionOptional();
  const clock = useMemo(() => new SystemClock(), []);
  const [currentView, setCurrentView] = useState<string>('home');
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
  const [hasActiveLessonSession, setHasActiveLessonSession] = useState<boolean>(false);

  const currentViewRef = useRef<string>('home');
  const scrollPositionsRef = useRef<Record<string, number>>({});
  const hasBootedRef = useRef<boolean>(false);
  const prevPackIdRef = useRef<string | undefined>(undefined);

  const [isDiagnosticsOpen, setIsDiagnosticsOpen] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [paletteSelectedKanji, setPaletteSelectedKanji] = useState<KanjiDetail | null>(null);
  const [isReferenceModalOpen, setIsReferenceModalOpen] = useState<boolean>(false);
  const [referenceWorkbenchTab, setReferenceWorkbenchTab] = useState<'counters' | 'expressions' | 'mistakes'>('counters');
  const [loading, setLoading] = useState<boolean>(true);

  const { registerModal, unregisterModal } = useGlobalShortcuts();

  // Initialize and apply persisted theme mode (light/dark)
  useEffect(() => {
    initTheme();
  }, []);

  // Track lazy keep-alive visit/active session state & preserve scroll per view
  useEffect(() => {
    currentViewRef.current = currentView;
    if (currentView === 'ai-tutor') {
      setHasVisitedAITutor(true);
    }
    if (currentView === 'player') {
      setHasActiveLessonSession(true);
    }
  }, [currentView]);

  const navigateToView = useCallback((nextView: string) => {
    if (typeof window !== 'undefined' && currentViewRef.current !== 'ai-tutor') {
      scrollPositionsRef.current[currentViewRef.current] = window.scrollY;
    }
    setCurrentView(nextView);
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

  // Secondary Ctrl+K handler
  useEffect(() => {
    const handleCtrlK = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleCtrlK);
    return () => window.removeEventListener('keydown', handleCtrlK);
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
    const due = getCardsDueToday(allCards, clock, rolloverHour);
    setDueSrsCount(due.length);

    // Calculate today's studied minutes
    const todayIso = clock.nowIso().substring(0, 10);
    const sessions = await db.study_sessions.toArray();
    const todaySessions = sessions.filter((s) => s.startedAt?.startsWith(todayIso));
    const totalTodaySec = todaySessions.reduce((sum, s) => sum + (s.durationSeconds || 0), 0);
    setTodayStudiedMinutes(Math.round(totalTodaySec / 60));

    setLoading(false);
    hasBootedRef.current = true;
    ankiSyncService.refreshCounts().catch(() => {});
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
      setDueSrsCount(getCardsDueToday(allCards, clock, rolloverHour).length);

      const todayIso = clock.nowIso().substring(0, 10);
      const sessions = await db.study_sessions.toArray();
      const totalTodaySec = sessions
        .filter((s) => s.startedAt?.startsWith(todayIso))
        .reduce((sum, s) => sum + (s.durationSeconds || 0), 0);
      setTodayStudiedMinutes(Math.round(totalTodaySec / 60));
    } catch (err) {
      console.warn('[App] Lightweight stats refresh failed:', err);
    }
  }, [clock]);

  useEffect(() => {
    if (!hasBootedRef.current) return;
    refreshLightweightStats();
  }, [currentView, refreshLightweightStats]);

  useEffect(() => {
    refreshAppData();
    if (ankiSyncService.config.autoSyncEnabled) {
      ankiSyncService.startAutoSync();
    }
    googleDriveAutoBackup.init();
    return () => {
      ankiSyncService.stopAutoSync();
      googleDriveAutoBackup.destroy();
    };
  }, [refreshAppData]);

  // Compute adaptive daily plan
  const dailyPlan: DailyPlan = useMemo(() => {
    return buildDailyPlan(
      {
        level: profile?.level || 'N5',
        currentLessonId: profile?.currentLessonId || 'n5.l01',
        targetDailyMinutes: profile?.dailyTargetMinutes || 360,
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
  }, [profile, dueSrsCount, rollingMetrics, clock]);

  const curriculumMap = useMemo(() => ContentLoader.getCurriculumMap(), []);
  const activeLessonId = profile?.currentLessonId || 'n5.l01';
  const focusedLesson = useMemo(() => {
    return curriculumMap.find((m) => m.id === activeLessonId) || curriculumMap[0];
  }, [curriculumMap, activeLessonId]);

  const currentMastery = focusedLesson ? masteryRecords[focusedLesson.id] : masteryRecords['n5.l01'];

  const handleStartStudy = useCallback(async (lessonId?: string) => {
    const targetId = lessonId || profile?.currentLessonId || 'n5.l01';
    let targetPack = pack;
    if (!targetPack || targetPack.id !== targetId) {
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
    if (timerState.state === 'idle') {
      startBlock('block_vocab_srs', 60);
    }
    setHasActiveLessonSession(true);
    navigateToView('player');
  }, [profile, pack, timerState.state, startBlock, navigateToView]);

  const handleSelectLesson = useCallback(async (lessonId: string) => {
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
      if (timerState.state === 'idle') {
        startBlock('block_vocab_srs', 60);
      }
      setHasActiveLessonSession(true);
      navigateToView('player');
    } else {
      console.error(`[App] Failed to load pack for ${lessonId}`);
    }
  }, [profile, timerState.state, startBlock, navigateToView]);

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
  }, [refreshAppData]);

  const handleStartLessonTest = useCallback(async (lessonId?: string) => {
    if (lessonId) {
      await handleStartStudy(lessonId);
    } else {
      if (timerState.state === 'idle') {
        startBlock('block_test', 60);
      }
      setHasActiveLessonSession(true);
      navigateToView('player');
    }
  }, [handleStartStudy, timerState.state, startBlock, navigateToView]);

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
    currentView === 'player' ||
    currentView === 'mock-exam' ||
    currentView === 'tests';
  const isActiveViewTestFocused =
    (currentView === 'player' && isPlayerTestActive) ||
    (currentView === 'tests' && isTestsFormalActive) ||
    (currentView === 'mock-exam' && isMockExamRunning);
  const hideBottomDock = isActiveViewTestFocused || currentView === 'player';

  const shouldMountAITutor = currentView === 'ai-tutor' || hasVisitedAITutor;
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
      {/* Persistent Desktop Sidebar & Mobile Bottom Navigation */}
      <Navigation
        currentView={currentView}
        onNavigate={navigateToView}
        dueSrsCount={dueSrsCount}
        hasActiveSession={timerState.state === 'running' || timerState.state === 'paused'}
        isTestActive={hideBottomDock}
        focusMode={isAITutorView}
        todayMinutes={todayStudiedMinutes}
        goalMinutes={profile.dailyTargetMinutes || 360}
        profile={profile}
        onOpenDiagnostics={() => setIsDiagnosticsOpen(true)}
        onOpenSearch={() => setIsCommandPaletteOpen(true)}
      />

      {/* Main Content Viewport */}
      <div className={`flex-1 flex flex-col min-w-0 ${isAITutorView ? 'h-full min-h-0 overflow-hidden' : ''}`}>
        {/* Hide global Header & VOCAB SRS Timer bar on AI Tutor tab; show again on other sections */}
        {!isAITutorView && (
          <>
            <Header
              profile={profile}
              todayMinutes={todayStudiedMinutes}
              onNavigate={navigateToView}
              isTestActive={isActiveViewTestFocused}
              onOpenDiagnostics={() => setIsDiagnosticsOpen(true)}
              onOpenSearch={() => setIsCommandPaletteOpen(true)}
            />

            {/* Dedicated Reserved Timer Dock Bar (Outside Content Flow, Zero Floating Overlap) */}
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
          </>
        )}

        {/* Single source of responsive safe-area bottom clearance across views */}
        <main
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
            {/* Selective Lazy Keep-Alive Layer: mounts only on first entry / while active */}
            {shouldMountAITutor && (
              <div
                data-testid="keepalive-ai-tutor"
                data-view-active={currentView === 'ai-tutor'}
                hidden={currentView !== 'ai-tutor'}
                inert={currentView !== 'ai-tutor' ? true : undefined}
                aria-hidden={currentView !== 'ai-tutor'}
                className={
                  currentView === 'ai-tutor' ? 'w-full h-full flex-1 min-h-0 flex flex-col' : 'hidden'
                }
              >
                <AITutorScreen
                  profile={profile}
                  initialLessonId={profile?.currentLessonId}
                  onNavigate={navigateToView}
                  onOpenLesson={handleStartStudy}
                  isViewActive={currentView === 'ai-tutor'}
                />
              </div>
            )}

            {shouldMountPlayer && (
              <div
                data-testid="keepalive-player"
                data-view-active={currentView === 'player'}
                hidden={currentView !== 'player'}
                inert={currentView !== 'player' ? true : undefined}
                aria-hidden={currentView !== 'player'}
                className={currentView === 'player' ? 'w-full' : 'hidden'}
              >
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
              </div>
            )}

            {shouldMountMockExam && (
              <div
                data-testid="keepalive-mock-exam"
                data-view-active={currentView === 'mock-exam'}
                hidden={currentView !== 'mock-exam'}
                inert={currentView !== 'mock-exam' ? true : undefined}
                aria-hidden={currentView !== 'mock-exam'}
                className={currentView === 'mock-exam' ? 'w-full' : 'hidden'}
              >
                <MockExamScreen
                  initialLevel={selectedMockExamLevel}
                  onExit={() => {
                    setIsMockExamRunning(false);
                    scrollPositionsRef.current['mock-exam'] = 0;
                    handleBackToHome();
                  }}
                  onTestActiveChange={setIsMockExamRunning}
                  isViewActive={currentView === 'mock-exam'}
                />
              </div>
            )}

            {shouldMountTests && (
              <div
                data-testid="keepalive-tests"
                data-view-active={currentView === 'tests'}
                hidden={currentView !== 'tests'}
                inert={currentView !== 'tests' ? true : undefined}
                aria-hidden={currentView !== 'tests'}
                className={currentView === 'tests' ? 'w-full' : 'hidden'}
              >
                <TestsScreen
                  profile={profile}
                  masteryRecord={currentMastery}
                  onStartLessonTest={handleStartLessonTest}
                  onTestActiveChange={handleTestsActiveChange}
                  onDrillActiveChange={handleTestsDrillActiveChange}
                  isViewActive={currentView === 'tests'}
                />
              </div>
            )}

            {/* Regular non-keep-alive views */}
            {!isKeepAliveView && (
              <AnimatePresence mode="wait">
                <motion.div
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
                    />
                  )}

                  {currentView === 'curriculum' && (
                    <CurriculumScreen
                      onSelectLesson={handleSelectLesson}
                      masteryRecords={masteryRecords}
                      currentLessonId={profile?.currentLessonId}
                      srsCards={srsCards}
                    />
                  )}

                  {currentView === 'kana' && (
                    <KanaTrainerScreen onBack={handleBackToHome} />
                  )}

                  {currentView === 'srs' && (
                    <SRSReviewScreen
                      onBack={handleBackToHome}
                      onReviewsCompleted={refreshAppData}
                    />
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
                </motion.div>
              </AnimatePresence>
            )}
          </ErrorBoundary>
      </main>
      </div>

      {/* Global PWA Offline Storage & Sync Diagnostics Modal */}
      <StorageDiagnosticsModal
        isOpen={isDiagnosticsOpen}
        onClose={() => setIsDiagnosticsOpen(false)}
        onDataRestored={refreshAppData}
      />

      {/* Global Command Palette & Quick Dictionary Search (Ctrl+K / Cmd+K / Slash) */}
      <CommandPaletteModal
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onInspectKanji={(k) => setPaletteSelectedKanji(k)}
        onOpenReference={(tab) => {
          setReferenceWorkbenchTab(tab);
          setIsReferenceModalOpen(true);
        }}
      />

      {/* Kanji Drawer for Instant Inspection from Command Palette */}
      <KanjiDrawer
        kanji={paletteSelectedKanji}
        isOpen={Boolean(paletteSelectedKanji)}
        onClose={() => setPaletteSelectedKanji(null)}
      />

      {/* N5 Reference Workbench Modal (Counters, Expressions, Common Traps) */}
      <N5ReferenceWorkbench
        isOpen={isReferenceModalOpen}
        onClose={() => setIsReferenceModalOpen(false)}
        initialTab={referenceWorkbenchTab}
      />

      {/* Floating PWA Install Prompt Banner (hidden in full-screen AI Tutor / active test) */}
      <PWAInstallBanner isHidden={isAITutorView || hideBottomDock} />

      {/* Floating PWA Service Worker Update Banner */}
      <PWAUpdateBanner />
    </div>
  );
}

export default function App() {
  return (
    <AppSessionProvider>
      <AppShell />
    </AppSessionProvider>
  );
}
