import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import fs from 'node:fs';
import path from 'node:path';
import {
  LessonPlayerScreen,
  getListeningQuestions,
  getStage9NextButtonLabel,
  resolveStage9NextStep,
} from '../src/presentation/screens/LessonPlayerScreen';
import { LessonPack, UserProfile } from '../src/domain/models/types';
import { GlobalShortcutProvider } from '../src/presentation/context/GlobalShortcutContext';

const n3l41 = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'content/packs/n3/n3.l41.json'), 'utf8')
) as LessonPack;

const dummyProfile: UserProfile = {
  name: 'Test Learner',
  level: 'N3',
  currentLessonId: 'n3.l41',
  dailyTargetMinutes: 90,
  dayRolloverHour: 4,
  showRomaji: false,
  furiganaMode: 'always',
  explanationLang: 'my',
  targetRetention: 0.9,
  dailyNewCap: 30,
  dailyReviewCap: 200,
  studyStreakDays: 1,
  notificationSettings: {
    inApp: true,
    browser: false,
    calendarPopup: false,
    quietHoursStart: '22:00',
    quietHoursEnd: '07:00',
  },
};

describe('Stage 9 Listening Question Progression & n3.l41 Regression', () => {
  it('steps through all n3.l41 listening questions (q028 -> q029 -> q030) before completing Stage 9 and advancing to Stage 10', () => {
    const listeningQs = getListeningQuestions(n3l41);
    expect(listeningQs.map((q) => q.id)).toEqual(['n3.l41.q028', 'n3.l41.q029', 'n3.l41.q030']);

    // q028 (index 0 -> 1)
    expect(getStage9NextButtonLabel(0, listeningQs.length)).toBe('နောက်မေးခွန်းသို့ (Next) →');
    const step0 = resolveStage9NextStep(0, listeningQs.length);
    expect(step0).toEqual({ completeStage: false, nextStage: null, nextExerciseIndex: 1 });
    expect(listeningQs[step0.nextExerciseIndex]?.id).toBe('n3.l41.q029');

    // q029 (index 1 -> 2)
    expect(getStage9NextButtonLabel(1, listeningQs.length)).toBe('နောက်မေးခွန်းသို့ (Next) →');
    const step1 = resolveStage9NextStep(1, listeningQs.length);
    expect(step1).toEqual({ completeStage: false, nextStage: null, nextExerciseIndex: 2 });
    expect(listeningQs[step1.nextExerciseIndex]?.id).toBe('n3.l41.q030');

    // q030 (last question -> complete Stage 9 and advance to Stage 10)
    expect(getStage9NextButtonLabel(2, listeningQs.length)).toBe('အဆင့် ၁၀: လိုက်ဆိုလေ့ကျင့်ရန် →');
    const step2 = resolveStage9NextStep(2, listeningQs.length);
    expect(step2).toEqual({ completeStage: true, nextStage: 10, nextExerciseIndex: 0 });
  });

  it('does not wrap around or repeat earlier listening questions beyond listening.questionIds length', () => {
    for (const lvl of ['n5', 'n4', 'n3', 'n2']) {
      const dir = path.resolve(process.cwd(), 'content/packs', lvl);
      for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
        const pack = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) as LessonPack;
        const listeningQs = getListeningQuestions(pack);
        expect(listeningQs.length).toBe(pack.listening.questionIds.length);
        // No premature completion before last question
        for (let i = 0; i < listeningQs.length - 1; i++) {
          const mid = resolveStage9NextStep(i, listeningQs.length);
          expect(mid.completeStage).toBe(false);
          expect(mid.nextStage).toBeNull();
          expect(mid.nextExerciseIndex).toBe(i + 1);
        }
        // Last question completes Stage 9 and advances to Stage 10
        const last = resolveStage9NextStep(listeningQs.length - 1, listeningQs.length);
        expect(last).toEqual({ completeStage: true, nextStage: 10, nextExerciseIndex: 0 });
      }
    }
  });

  it('renders Stage 9 counter as 1 / 3 with transcript toggle intact and 0/15 completed initially', () => {
    const html = renderToString(
      React.createElement(
        GlobalShortcutProvider,
        null,
        React.createElement(LessonPlayerScreen, {
          pack: n3l41,
          profile: dummyProfile,
          initialStage: 9,
          onMasteryUpdated: () => {},
          onExit: () => {},
        })
      )
    );
    expect(html).toContain('မေးခွန်း 1 / 3');
    expect(html).toContain('data-testid="listening-transcript-toggle"');
    expect(html).toContain('စာသား/Kana/EN ပြရန်');
    expect(html).toContain('0/15 ပြီးစီး');
    expect(html).toContain('会話によると、駅前のマンションについてBさんはどのように感じていますか。');
  });

  it('confirms n3.l41.q023.promptMy matches its Japanese prompt in pure Unicode Burmese', () => {
    const q023 = n3l41.questions.find((q) => q.id === 'n3.l41.q023');
    expect(q023).toBeDefined();
    expect(q023?.prompt).toBe('会話で「10分くらい歩くのは健康に良い」と述べた理由は？');
    expect(q023?.promptMy).toBeTruthy();
    // Pure Unicode Burmese (contains standard Myanmar block, no Zawgyi-specific code points U+1060..U+1097)
    expect(/[\u1000-\u104F]/.test(q023?.promptMy || '')).toBe(true);
    expect(/[\u1060-\u1097]/.test(q023?.promptMy || '')).toBe(false);
    // Semantic alignment with dialogue prompt (not generic kanji prompt)
    expect(q023?.promptMy).toContain('စကားဝိုင်း');
    expect(q023?.promptMy).toContain('10分くらい歩くのは健康に良い');
    expect(q023?.promptMy).toContain('ကျန်းမာရေး');
    expect(q023?.promptMy).toContain('အကြောင်းရင်း');
    expect(q023?.promptMy).not.toContain('ခန်းဂျီးအဖြေ');
  });
});
