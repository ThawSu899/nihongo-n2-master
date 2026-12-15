import 'fake-indexeddb/auto';
import fs from 'fs';
import path from 'path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ContentLoader } from '../src/data/content/content-loader';
import { LessonPlayerScreen } from '../src/presentation/screens/LessonPlayerScreen';
import { MockExamScreen } from '../src/presentation/screens/MockExamScreen';
import { OfficialMockExamScreen } from '../src/presentation/screens/OfficialMockExamScreen';
import { TestsScreen } from '../src/presentation/screens/TestsScreen';
import { AITutorScreen } from '../src/presentation/screens/AITutorScreen';
import { DokkaiReaderWorkbench } from '../src/presentation/components/DokkaiReaderWorkbench';
import { ChoukaiWorkbench } from '../src/presentation/components/ChoukaiWorkbench';
import { StarScrambleTrainer } from '../src/presentation/components/StarScrambleTrainer';
import { GrammarCramLab } from '../src/presentation/components/GrammarCramLab';
import { PitchContrastTrainer } from '../src/presentation/components/PitchContrastTrainer';
import { GlobalShortcutProvider } from '../src/presentation/context/GlobalShortcutContext';
import { UserProfile } from '../src/domain/models/types';

const SRC_ROOT = path.resolve(process.cwd(), 'src');

function readRel(relPath: string): string {
  return fs.readFileSync(path.join(SRC_ROOT, relPath), 'utf-8');
}

const mockProfile: UserProfile = {
  name: 'Learner',
  level: 'N5',
  currentLessonId: 'n5.l01',
  dailyTargetMinutes: 90,
  dayRolloverHour: 4,
  showRomaji: false,
  furiganaMode: 'always',
  explanationLang: 'my',
  targetRetention: 0.9,
  dailyNewCap: 30,
  dailyReviewCap: 200,
  notificationSettings: {
    inApp: true,
    browser: false,
    calendarPopup: false,
    quietHoursStart: '22:00',
    quietHoursEnd: '07:00',
  },
};

describe('Phase 3 Selective Keep-Alive + Exam Protection', () => {
  it('mounts ai-tutor, player, mock-exam, tests lazily with hidden/inert keep-alive wrappers and isViewActive in App.tsx', () => {
    const appSrc = readRel('App.tsx');

    // Lazy selective mount booleans
    expect(appSrc).toContain('shouldMountAITutor = currentView === \'ai-tutor\' || hasVisitedAITutor');
    expect(appSrc).toContain('shouldMountPlayer = currentView === \'player\' || hasActiveLessonSession');
    expect(appSrc).toContain('shouldMountMockExam = currentView === \'mock-exam\' || isMockExamRunning');
    expect(appSrc).toContain('shouldMountTests =');
    expect(appSrc).toContain('hasVisitedAITutor, setHasVisitedAITutor] = useState<boolean>(false)');
    expect(appSrc).toContain('hasActiveLessonSession, setHasActiveLessonSession] = useState<boolean>(false)');

    // hidden + inert + aria-hidden + isViewActive prop on all 4 keep-alive slots
    for (const viewKey of ['ai-tutor', 'player', 'mock-exam', 'tests']) {
      expect(appSrc).toContain(`data-testid="keepalive-${viewKey}"`);
      expect(appSrc).toContain(`hidden={currentView !== '${viewKey}'}`);
      expect(appSrc).toContain(`inert={currentView !== '${viewKey}' ? true : undefined}`);
      expect(appSrc).toContain(`aria-hidden={currentView !== '${viewKey}'}`);
      expect(appSrc).toContain(`isViewActive={currentView === '${viewKey}'}`);
    }

    // Regular views are gated outside keep-alive layer so all 14 screens are NOT mounted at boot
    expect(appSrc).toContain('{!isKeepAliveView && (');
  });

  it('guards every useScopedShortcuts call and hotkey listener with isViewActive when inactive', () => {
    const guardedComponents: Array<[string, RegExp]> = [
      ['presentation/screens/LessonPlayerScreen.tsx', /enabled:\s*isViewActive\s*&&/],
      ['presentation/screens/TestsScreen.tsx', /enabled:\s*\n?\s*isViewActive\s*&&/],
      ['presentation/screens/OfficialMockExamScreen.tsx', /enabled:\s*\n?\s*isViewActive\s*&&/],
      ['presentation/components/DokkaiReaderWorkbench.tsx', /enabled:\s*isViewActive\s*&&/],
      ['presentation/components/ChoukaiWorkbench.tsx', /enabled:\s*isViewActive/],
      ['presentation/components/StarScrambleTrainer.tsx', /enabled:\s*isViewActive/],
      ['presentation/components/GrammarCramLab.tsx', /enabled:\s*isViewActive\s*&&/],
      ['presentation/components/ShadowingPracticeScreen.tsx', /enabled:\s*isViewActive/],
    ];

    for (const [rel, pattern] of guardedComponents) {
      expect(readRel(rel)).toMatch(pattern);
    }

    const mockExamSrc = readRel('presentation/screens/MockExamScreen.tsx');
    expect(mockExamSrc).toContain("if (!isViewActive || examState !== 'exam' || questions.length === 0) return;");
  });

  it('auto-pauses/stops audio and speechSynthesis when isViewActive becomes false', () => {
    const lessonSrc = readRel('presentation/screens/LessonPlayerScreen.tsx');
    expect(lessonSrc).toContain('if (isViewActive) return;');
    expect(lessonSrc).toContain('stopSentenceAutoPlay(true)');
    expect(lessonSrc).toContain('stopShadowingLoop()');

    const officialSrc = readRel('presentation/screens/OfficialMockExamScreen.tsx');
    expect(officialSrc).toContain('if (!isViewActive)');
    expect(officialSrc).toContain('audioEngineRef.current.pause()');

    const choukaiSrc = readRel('presentation/components/ChoukaiWorkbench.tsx');
    expect(choukaiSrc).toContain('if (isPlaying)');
    expect(choukaiSrc).toContain('pause()');

    const shadowingSrc = readRel('presentation/components/ShadowingPracticeScreen.tsx');
    expect(shadowingSrc).toContain('if (isViewActive) return;');
    expect(shadowingSrc).toContain('stopShadowingLoop?.()');

    const dokkaiSrc = readRel('presentation/components/DokkaiReaderWorkbench.tsx');
    expect(dokkaiSrc).toContain('if (!isViewActive)');

    const pitchSrc = readRel('presentation/components/PitchContrastTrainer.tsx');
    expect(pitchSrc).toContain('if (isViewActive) return;');
    expect(pitchSrc).toContain('window.speechSynthesis.cancel()');
  });

  it('uses wall-clock targetEndTimeMs timestamps in MockExamScreen and OfficialMockExamScreen without pausing when inactive', () => {
    const mockExamSrc = readRel('presentation/screens/MockExamScreen.tsx');
    expect(mockExamSrc).toContain('targetEndTimeMsRef');
    expect(mockExamSrc).toContain('targetEndTimeMsRef.current = Date.now() + duration * 1000');
    expect(mockExamSrc).toContain('targetEndTimeMsRef.current - now');
    expect(mockExamSrc).toContain('finalizeExam(answersRef.current)');

    const officialSrc = readRel('presentation/screens/OfficialMockExamScreen.tsx');
    expect(officialSrc).toContain('sectionTargetEndTimeMsRef');
    expect(officialSrc).toContain('examStartTimeMsRef');
    expect(officialSrc).toContain('sectionTargetEndTimeMsRef.current - now');
    expect(officialSrc).toContain("document.addEventListener('visibilitychange', handleVisibility)");
  });

  it('preserves scroll positions and triggers lightweight stats refresh when returning to views', () => {
    const appSrc = readRel('App.tsx');
    expect(appSrc).toContain('scrollPositionsRef');
    expect(appSrc).toContain('refreshLightweightStats');
    expect(appSrc).toContain('window.scrollTo({ top: targetTop, left: 0');

    const aiTutorSrc = readRel('presentation/screens/AITutorScreen.tsx');
    expect(aiTutorSrc).toContain('messagesScrollRef');
    expect(aiTutorSrc).toContain('savedMessagesScrollTopRef');

    const testsSrc = readRel('presentation/screens/TestsScreen.tsx');
    expect(testsSrc).toContain('loadAssessmentData().catch(() => {})');
  });

  it('renders all Phase 3 screens safely with isViewActive=false and isViewActive=true during SSR', async () => {
    const pack = await ContentLoader.getLessonPack('n5.l01');
    expect(pack).toBeTruthy();

    for (const activeFlag of [false, true]) {
      expect(
        renderToString(
          React.createElement(
            GlobalShortcutProvider,
            null,
            React.createElement(LessonPlayerScreen, {
              pack: pack!,
              profile: mockProfile,
              onMasteryUpdated: () => {},
              onExit: () => {},
              isViewActive: activeFlag,
            })
          )
        )
      ).toContain('n5');

      expect(
        renderToString(
          React.createElement(
            GlobalShortcutProvider,
            null,
            React.createElement(MockExamScreen, {
              onExit: () => {},
              isViewActive: activeFlag,
            })
          )
        )
      ).toBeTruthy();

      expect(
        renderToString(
          React.createElement(
            GlobalShortcutProvider,
            null,
            React.createElement(OfficialMockExamScreen, {
              onExit: () => {},
              isViewActive: activeFlag,
            })
          )
        )
      ).toContain('JLPT N2 HONBAN MOCK');

      expect(
        renderToString(
          React.createElement(
            GlobalShortcutProvider,
            null,
            React.createElement(TestsScreen, {
              profile: mockProfile,
              onStartLessonTest: () => {},
              isViewActive: activeFlag,
            })
          )
        )
      ).toBeTruthy();

      expect(
        renderToString(
          React.createElement(
            GlobalShortcutProvider,
            null,
            React.createElement(AITutorScreen, {
              profile: mockProfile,
              isViewActive: activeFlag,
            })
          )
        )
      ).toContain('data-testid="aitutor-fullscreen-panel"');

      expect(
        renderToString(
          React.createElement(
            GlobalShortcutProvider,
            null,
            React.createElement(DokkaiReaderWorkbench, { isViewActive: activeFlag })
          )
        )
      ).toBeTruthy();

      expect(
        renderToString(
          React.createElement(
            GlobalShortcutProvider,
            null,
            React.createElement(ChoukaiWorkbench, { isViewActive: activeFlag })
          )
        )
      ).toBeTruthy();

      expect(
        renderToString(
          React.createElement(
            GlobalShortcutProvider,
            null,
            React.createElement(StarScrambleTrainer, { isViewActive: activeFlag })
          )
        )
      ).toBeTruthy();

      expect(
        renderToString(
          React.createElement(
            GlobalShortcutProvider,
            null,
            React.createElement(GrammarCramLab, { profile: mockProfile, isViewActive: activeFlag })
          )
        )
      ).toBeTruthy();

      expect(
        renderToString(
          React.createElement(
            GlobalShortcutProvider,
            null,
            React.createElement(PitchContrastTrainer, { isViewActive: activeFlag })
          )
        )
      ).toBeTruthy();
    }
  });
});
