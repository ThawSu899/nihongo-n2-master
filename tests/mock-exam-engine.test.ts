import 'fake-indexeddb/auto';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, it, expect, beforeEach } from 'vitest';
import {
  JLPT_EXAM_CONFIGS,
  synthesizeChoices,
  generateMockExam,
  calculateScaledScore,
  quarantineMissedExamQuestions,
  persistExamResult,
  ExamQuestion,
  JLPTLevel,
} from '../src/domain/exam/exam-engine';
import { db } from '../src/data/db/dexie-db';
import { ExamResultModal } from '../src/presentation/components/ExamResultModal';
import { MockExamScreen } from '../src/presentation/screens/MockExamScreen';

describe('Multi-Level (N5–N2) JLPT Timed Mock Exam Simulator Suite', () => {
  beforeEach(async () => {
    await db.exam_results.clear();
    await db.quarantined_cards.clear();
  });

  describe('1. Official JLPT Exam Configuration Constants', () => {
    it('accurately specifies N5 official parameters', () => {
      const n5 = JLPT_EXAM_CONFIGS.N5;
      expect(n5.durationMinutes).toBe(90);
      expect(n5.durationSeconds).toBe(5400);
      expect(n5.totalQuestions).toBe(65);
      expect(n5.passThreshold).toBe(80);
      expect(n5.sectionMinimumScore).toBe(19);
      expect(n5.sectionTimings.map((t) => t.durationMinutes)).toEqual([20, 40, 30]);
      expect(n5.sectionDistribution).toEqual({
        vocabulary: 25,
        grammar: 16,
        reading: 9,
        listening: 15,
      });
      expect(
        n5.sectionDistribution.vocabulary +
          n5.sectionDistribution.grammar +
          n5.sectionDistribution.reading +
          n5.sectionDistribution.listening
      ).toBe(65);
    });

    it('accurately specifies N4 official parameters', () => {
      const n4 = JLPT_EXAM_CONFIGS.N4;
      expect(n4.durationMinutes).toBe(115);
      expect(n4.durationSeconds).toBe(6900);
      expect(n4.totalQuestions).toBe(70);
      expect(n4.passThreshold).toBe(90);
      expect(n4.sectionMinimumScore).toBe(19);
      expect(n4.sectionTimings.map((t) => t.durationMinutes)).toEqual([25, 55, 35]);
      expect(n4.sectionDistribution).toEqual({
        vocabulary: 26,
        grammar: 18,
        reading: 10,
        listening: 16,
      });
      expect(
        n4.sectionDistribution.vocabulary +
          n4.sectionDistribution.grammar +
          n4.sectionDistribution.reading +
          n4.sectionDistribution.listening
      ).toBe(70);
    });

    it('accurately specifies N3 official parameters', () => {
      const n3 = JLPT_EXAM_CONFIGS.N3;
      expect(n3.durationMinutes).toBe(140);
      expect(n3.durationSeconds).toBe(8400);
      expect(n3.totalQuestions).toBe(80);
      expect(n3.passThreshold).toBe(95);
      expect(n3.sectionMinimumScore).toBe(19);
      expect(n3.sectionTimings.map((t) => t.durationMinutes)).toEqual([30, 70, 40]);
      expect(n3.sectionDistribution).toEqual({
        vocabulary: 30,
        grammar: 20,
        reading: 12,
        listening: 18,
      });
      expect(
        n3.sectionDistribution.vocabulary +
          n3.sectionDistribution.grammar +
          n3.sectionDistribution.reading +
          n3.sectionDistribution.listening
      ).toBe(80);
    });

    it('accurately specifies N2 official parameters', () => {
      const n2 = JLPT_EXAM_CONFIGS.N2;
      expect(n2.durationMinutes).toBe(155);
      expect(n2.durationSeconds).toBe(9300);
      expect(n2.totalQuestions).toBe(90);
      expect(n2.passThreshold).toBe(90);
      expect(n2.sectionMinimumScore).toBe(19);
      expect(n2.sectionTimings.map((t) => t.durationMinutes)).toEqual([105, 50]);
      expect(n2.sectionDistribution).toEqual({
        vocabulary: 28,
        grammar: 24,
        reading: 18,
        listening: 20,
      });
      expect(
        n2.sectionDistribution.vocabulary +
          n2.sectionDistribution.grammar +
          n2.sectionDistribution.reading +
          n2.sectionDistribution.listening
      ).toBe(90);
    });
  });

  describe('2. Choice Synthesizer Engine', () => {
    it('produces exactly 4 unique choices containing the correct answer', () => {
      const correct = '食べる';
      const pool = ['飲む', '寝る', '話す', '歩く', '走る'];
      const choices = synthesizeChoices(correct, pool);

      expect(choices.length).toBe(4);
      expect(new Set(choices).size).toBe(4);
      expect(choices.includes(correct)).toBe(true);
    });

    it('gracefully handles small or empty distractor pools with filler synthesis', () => {
      const correct = '勉強する';
      const choices = synthesizeChoices(correct, []);

      expect(choices.length).toBe(4);
      expect(new Set(choices).size).toBe(4);
      expect(choices.includes(correct)).toBe(true);
    });
  });

  describe('3. Dynamic Mock Exam Generation (N5–N2)', () => {
    it('generates 65 verified questions for N5 (incl. 15 listening) with valid 4 choices each', async () => {
      const questions = await generateMockExam('N5');
      expect(questions.length).toBe(65);

      const vocabCount = questions.filter((q) => q.section === 'vocabulary').length;
      const grammarCount = questions.filter((q) => q.section === 'grammar').length;
      const readingCount = questions.filter((q) => q.section === 'reading').length;
      const listeningCount = questions.filter((q) => q.section === 'listening').length;

      expect(vocabCount).toBe(25);
      expect(grammarCount).toBe(16);
      expect(readingCount).toBe(9);
      expect(listeningCount).toBe(15);

      for (const q of questions) {
        expect(q.choices.length).toBe(4);
        expect(new Set(q.choices).size).toBe(4);
        expect(q.choices.includes(q.correctAnswer)).toBe(true);
        expect(q.prompt.length).toBeGreaterThan(0);
        expect(q.level).toBe('N5');
      }
      expect(questions.some((q) => q.section === 'listening' && Boolean(q.audioScript))).toBe(true);
      expect(questions.some((q) => q.section === 'reading' && Boolean(q.passageText))).toBe(true);
    }, 25000);

    it('generates 70 questions for N4 and 80 questions for N3 including listening', async () => {
      const n4Questions = await generateMockExam('N4');
      expect(n4Questions.length).toBe(70);
      expect(n4Questions.filter((q) => q.section === 'vocabulary').length).toBe(26);
      expect(n4Questions.filter((q) => q.section === 'grammar').length).toBe(18);
      expect(n4Questions.filter((q) => q.section === 'reading').length).toBe(10);
      expect(n4Questions.filter((q) => q.section === 'listening').length).toBe(16);

      const n3Questions = await generateMockExam('N3');
      expect(n3Questions.length).toBe(80);
      expect(n3Questions.filter((q) => q.section === 'vocabulary').length).toBe(30);
      expect(n3Questions.filter((q) => q.section === 'grammar').length).toBe(20);
      expect(n3Questions.filter((q) => q.section === 'reading').length).toBe(12);
      expect(n3Questions.filter((q) => q.section === 'listening').length).toBe(18);
    }, 25000);

    it('generates 90 questions for N2 with strict JLPT distribution including listening', async () => {
      const n2Questions = await generateMockExam('N2');
      expect(n2Questions.length).toBe(90);
      expect(n2Questions.filter((q) => q.section === 'vocabulary').length).toBe(28);
      expect(n2Questions.filter((q) => q.section === 'grammar').length).toBe(24);
      expect(n2Questions.filter((q) => q.section === 'reading').length).toBe(18);
      expect(n2Questions.filter((q) => q.section === 'listening').length).toBe(20);

      for (const q of n2Questions) {
        expect(q.choices.length).toBe(4);
        expect(new Set(q.choices).size).toBe(4);
        expect(q.choices.includes(q.correctAnswer)).toBe(true);
      }
    }, 25000);
  });

  describe('4. Scaled Scoring & Section Breakdown', () => {
    it('scores 180/180 (60 each band) when all answers are correct', async () => {
      const questions = await generateMockExam('N5');
      const answers: Record<string, string> = {};
      for (const q of questions) {
        answers[q.id] = q.correctAnswer;
      }

      const report = calculateScaledScore(answers, questions, 'N5');
      expect(report.scaledScore).toBe(180);
      expect(report.sections.vocabulary.scaledScore).toBe(60);
      expect(report.sections.grammar.scaledScore).toBe(60);
      expect(report.sections.reading.scaledScore).toBe(60);
      expect(report.sections.listening?.scaledScore).toBe(60);
      expect(report.passed).toBe(true);
      expect(report.isSectionalDisqualified).toBe(false);
      expect(report.missedQuestions.length).toBe(0);
      expect(report.correctQuestions).toBe(65);
    });

    it('scores 0/180 when all answers are wrong or unanswered', async () => {
      const questions = await generateMockExam('N5');
      const answers: Record<string, string> = {};
      for (const q of questions) {
        answers[q.id] = 'WRONG_ANSWER';
      }

      const report = calculateScaledScore(answers, questions, 'N5');
      expect(report.scaledScore).toBe(0);
      expect(report.passed).toBe(false);
      expect(report.missedQuestions.length).toBe(65);
      expect(report.correctQuestions).toBe(0);
    });

    it('enforces sectional minimum (>=19/60) disqualification even when total >= pass threshold', async () => {
      const questions = await generateMockExam('N5'); // Pass threshold: 80/180, min 19/60 per band
      const answers: Record<string, string> = {};
      // 100% vocab (60) + 100% grammar+reading (60) + 0% listening (0) = 120 >= 80, but listening < 19!
      for (const q of questions) {
        answers[q.id] = q.section === 'listening' ? 'INCORRECT' : q.correctAnswer;
      }

      const report = calculateScaledScore(answers, questions, 'N5');
      expect(report.scaledScore).toBe(120);
      expect(report.sections.listening?.scaledScore).toBe(0);
      expect(report.isSectionalDisqualified).toBe(true);
      expect(report.passed).toBe(false);
    });

    it('determines pass when meeting both total threshold and >=19/60 per band', async () => {
      const questions = await generateMockExam('N5'); // Pass threshold: 80/180
      const answers: Record<string, string> = {};
      let vCount = 0;
      let gCount = 0;
      let rCount = 0;
      let lCount = 0;

      for (const q of questions) {
        if (q.section === 'vocabulary' && vCount < 13) {
          answers[q.id] = q.correctAnswer;
          vCount++;
        } else if (q.section === 'grammar' && gCount < 8) {
          answers[q.id] = q.correctAnswer;
          gCount++;
        } else if (q.section === 'reading' && rCount < 5) {
          answers[q.id] = q.correctAnswer;
          rCount++;
        } else if (q.section === 'listening' && lCount < 8) {
          answers[q.id] = q.correctAnswer;
          lCount++;
        } else {
          answers[q.id] = 'INCORRECT';
        }
      }

      const report = calculateScaledScore(answers, questions, 'N5');
      expect(report.scaledScore).toBeGreaterThanOrEqual(80);
      expect(report.isSectionalDisqualified).toBe(false);
      expect(report.passed).toBe(true);
    });
  });

  describe('5. FSRS Quarantine Bridge & Dexie Persistence', () => {
    it('quarantines missed questions with MOCK_TEST_REPEATED_MISS into quarantined_cards table', async () => {
      const mockMissedQuestions: ExamQuestion[] = [
        {
          id: 'mock-n5-q01',
          originalId: 'n5.l01.v001',
          level: 'N5',
          section: 'vocabulary',
          sectionTitleJa: '文字・語彙',
          sectionTitleMy: 'စာလုံးနှင့် ဝေါဟာရ',
          prompt: 'おはようございます',
          promptMy: 'မင်္ဂလာနံနက်ခင်းပါ',
          choices: ['おはよう', 'こんにちは', 'こんばんは', 'さようなら'],
          correctAnswer: 'おはよう',
          wordOrPattern: 'おはようございます',
          reading: 'おはようございます',
          meaningBurmese: 'မင်္ဂလာနံနက်ခင်းပါ',
          itemType: 'vocabulary',
        },
        {
          id: 'mock-n5-q02',
          originalId: 'n5.l01.g001',
          level: 'N5',
          section: 'grammar',
          sectionTitleJa: '文法',
          sectionTitleMy: 'သဒ္ဒါ',
          prompt: '私は学生（　★　）。',
          promptMy: 'ကျွန်တော်သည် ကျောင်းသားဖြစ်ပါသည်။',
          choices: ['です', 'ます', 'でした', 'ません'],
          correctAnswer: 'です',
          wordOrPattern: '〜です',
          meaningBurmese: 'ဖြစ်ပါသည်',
          itemType: 'grammar',
        },
      ];

      const count = await quarantineMissedExamQuestions(mockMissedQuestions);
      expect(count).toBe(2);

      const inDb = await db.quarantined_cards.toArray();
      expect(inDb.length).toBe(2);
      expect(inDb.every((c) => c.quarantineReason === 'MOCK_TEST_REPEATED_MISS')).toBe(true);
      expect(inDb.some((c) => c.wordOrPattern === 'おはようございます')).toBe(true);
      expect(inDb.some((c) => c.wordOrPattern === '〜です')).toBe(true);
    });

    it('persists exam score report into db.exam_results table and retrieves it', async () => {
      const questions = await generateMockExam('N5');
      const answers: Record<string, string> = {};
      for (const q of questions) {
        answers[q.id] = q.correctAnswer;
      }
      const report = calculateScaledScore(answers, questions, 'N5');

      await persistExamResult(report);

      const history = await db.getExamResults('N5');
      expect(history.length).toBe(1);
      expect(history[0].id).toBe(report.id);
      expect(history[0].scaledScore).toBe(180);
      expect(history[0].passed).toBe(true);
      expect(history[0].level).toBe('N5');
      expect(history[0].sections.vocabulary.scaledScore).toBe(60);
    });
  });

  describe('6. Component Rendering & UI Smoke Tests', () => {
    it('renders ExamResultModal in passed state', () => {
      const mockReport = {
        id: 'exam_test_01',
        level: 'N5' as JLPTLevel,
        completedAt: new Date().toISOString(),
        durationSeconds: 3000,
        totalQuestions: 30,
        correctQuestions: 25,
        scaledScore: 150,
        passed: true,
        passThreshold: 80,
        sections: {
          vocabulary: { correct: 10, total: 12, scaledScore: 50 },
          grammar: { correct: 8, total: 10, scaledScore: 48 },
          reading: { correct: 7, total: 8, scaledScore: 52 },
        },
        answers: {},
        missedQuestions: [],
        quarantinedCount: 0,
      };

      const html = renderToString(
        React.createElement(ExamResultModal, {
          report: mockReport,
          quarantinedCount: 0,
          onRetake: () => {},
          onExit: () => {},
        })
      );

      expect(html).toContain('စာမေးပွဲ အောင်မြင်ပါသည်');
      expect(html).toContain('150');
      expect(html).toContain('/ 180 မှတ်');
    });

    it('renders MockExamScreen in lobby mode defaulting to active studying level (e.g. N3)', () => {
      const html = renderToString(
        React.createElement(MockExamScreen, {
          initialLevel: 'N3',
          onExit: () => {},
        })
      );

      expect(html).toContain('JLPT ပုံစံတူ စာမေးပွဲ (Mock Exam)');
      expect(html).toContain('JLPT N3 တရားဝင် ပုံစံတူ စာမေးပွဲ');
      expect(html).toContain('စာမေးပွဲ စတင်မည်');
      expect(html).toContain('N5');
      expect(html).toContain('N4');
      expect(html).toContain('N3');
      expect(html).toContain('N2');
    });
  });
});
