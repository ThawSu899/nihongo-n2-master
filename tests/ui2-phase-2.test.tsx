import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import { MotionConfig } from 'framer-motion';
import { LoadingState } from '../src/presentation/components/ui/LoadingState';
import { LevelBulkKanjiSection } from '../src/presentation/components/LevelBulkKanjiSection';
import { HomeScreen } from '../src/presentation/screens/HomeScreen';
import { UserProfile, DailyPlan, StudyTimerState } from '../src/domain/models/types';

describe('Round 2 Phase 2: Kanji 3D Flip, SRS Focus Mode, LoadingState, Home Top Bar & Burmese Spacing', () => {
  it('#5 LoadingState renders accessible spinner with reduced-motion-safe class', () => {
    const html = renderToString(
      <LoadingState
        testId="shared-loading"
        size="lg"
        label="Loading JLPT N2 Deck..."
      />
    );
    expect(html).toContain('role="status"');
    expect(html).toContain('data-testid="shared-loading"');
    expect(html).toContain('border-primary');
    expect(html).toContain('animate-spin');
    expect(html).toContain('Loading JLPT N2 Deck...');
  });

  it('#3 LevelBulkKanjiSection wraps kanji flashcard in perspective-1000 3D flip motion', () => {
    const sampleKanji = {
      id: 'kanji_n2_sakura',
      literal: '桜',
      jlptLevel: 'N2' as const,
      strokeCount: 10,
      onyomi: ['オウ'],
      kunyomi: ['さくら'],
      meaningEn: 'cherry blossom',
      meaningBurmese: 'ချယ်ရီပန်း',
      examples: [{ word: '桜色', reading: 'さくらいろ', meaningBurmese: 'ပန်းရောင်' }],
    };

    const html = renderToString(
      <MotionConfig reducedMotion="always">
        <LevelBulkKanjiSection
          selectedLevel="N2"
          kanjiLoading={false}
          kanjiList={[sampleKanji]}
          filteredKanji={[sampleKanji]}
          kanjiSearchQuery=""
          kanjiFilter="all"
          selectedLessonFilter="all"
          kanjiViewMode="flashcard"
          masteredKanji={new Set()}
          kanjiDrillIndex={0}
          isKanjiRevealed={true}
          isKanjiShuffled={false}
          kanjiDrillDeck={[sampleKanji]}
          currentKanjiDrill={sampleKanji}
          kanjiQuizQuestions={[]}
          kanjiQuizCurrentIndex={0}
          kanjiQuizScore={0}
          kanjiQuizSelectedOption={null}
          isKanjiQuizSubmitted={false}
          isKanjiQuizCompleted={false}
          missedKanjiList={[]}
          currentKanjiQuizQ={undefined}
          formatKanjiReadings={() => 'オウ / さくら'}
          onClearFilters={() => {}}
          onSetKanjiViewMode={() => {}}
          onToggleKanjiShuffle={() => {}}
          onToggleKanjiReveal={() => {}}
          onPrevKanjiDrill={() => {}}
          onNextKanjiDrill={() => {}}
          onToggleMastery={() => {}}
          onSelectKanji={() => {}}
          onRetryMissedKanji={() => {}}
          onStartNewKanjiQuiz={() => {}}
          onSelectKanjiQuizOption={() => {}}
          onNextKanjiQuizQuestion={() => {}}
          onPlayAudio={() => {}}
        />
      </MotionConfig>
    );

    expect(html).toContain('perspective-1000');
    expect(html).toContain('data-testid="bulk-kanji-flashcard"');
    expect(html).toContain('桜');
    expect(html).toContain('ချယ်ရီပန်း');
  });

  it('#4 SRS Focus Mode hides Navigation & Header, adds srs to hideBottomDock, and includes visible exit/toggle buttons', () => {
    const appSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
    const srsSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/screens/SRSReviewScreen.tsx'),
      'utf8'
    );

    expect(appSrc).toContain("currentView === 'srs' && isSrsFocusMode");
    expect(appSrc).toContain('hideBottomDock');
    expect(appSrc).toContain('!isSrsFocusedView');
    expect(srsSrc).toContain('data-testid="srs-exit-btn"');
    expect(srsSrc).toContain('data-testid="srs-focus-toggle"');
  });

  it('#6 HomeScreen top bar displays compact streak flame and daily-goal ProgressRing', () => {
    const profile: UserProfile = {
      name: 'Min',
      level: 'N4',
      currentLessonId: 'n4.l01',
      dailyTargetMinutes: 90,
      dayRolloverHour: 4,
      showRomaji: false,
      furiganaMode: 'always',
      explanationLang: 'my',
      targetRetention: 0.9,
      dailyNewCap: 30,
      dailyReviewCap: 200,
      studyStreakDays: 12,
      notificationSettings: {
        inApp: true,
        browser: false,
        calendarPopup: false,
        quietHoursStart: '22:00',
        quietHoursEnd: '07:00',
      },
    };
    const dailyPlan: DailyPlan = {
      date: '2026-12-15',
      targetMinutes: 90,
      blocks: [],
      explanations: [],
      isRecoveryDay: false,
      weakSkills: [],
      strongSkills: [],
    };
    const timerState: StudyTimerState = {
      blockId: null,
      state: 'idle',
      startedAt: null,
      accumulatedMs: 0,
      targetMinutes: 25,
      lastInteractionAt: 0,
    };

    const html = renderToString(
      <HomeScreen
        profile={profile}
        dailyPlan={dailyPlan}
        dueSrsCount={5}
        todayMinutes={45}
        timerState={timerState}
        onStartStudy={() => {}}
        onOpenSrs={() => {}}
        onOpenTests={() => {}}
        onNavigate={() => {}}
        streakDays={12}
      />
    );

    expect(html).toContain('data-testid="home-top-goal-streak"');
    expect(html).toContain('data-testid="home-top-streak-pill"');
    expect(html).toContain('data-testid="home-top-goal-ring"');
    expect(html).toContain('12d');
    expect(html).toContain('50%');
  });

  it('#7 Compact .font-myanmar labels include py-0.5 and leading-[1.68]', () => {
    const testsSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/screens/TestsScreen.tsx'),
      'utf8'
    );
    const analyticsSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/presentation/screens/TestAnalyticsScreen.tsx'),
      'utf8'
    );
    expect(testsSrc).toContain('font-myanmar leading-[1.68] py-0.5');
    expect(analyticsSrc).toContain('font-myanmar leading-[1.68] py-0.5');
  });
});
