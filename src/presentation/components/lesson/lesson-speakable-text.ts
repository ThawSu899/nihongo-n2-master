import { LessonPack, Question } from '../../../domain/models/types';
import {
  extractPureJapaneseText,
  extractSpeakableJapaneseFromQuestion,
} from '../../../domain/audio/tts-engine';
import type { IncorrectQuestionSummary } from './Stage14OutcomeSection';

export interface SpeakableStageInput {
  currentStage: number;
  pack: LessonPack;
  vocabIndex: number;
  exerciseIndex: number;
  currentQuestion: Question | null;
  dokkaiFullText?: string;
  testIncorrectQuestions: IncorrectQuestionSummary[];
}

/**
 * Pure helper extracting speakable Japanese text for Stages 1–15.
 */
export function extractSpeakableJapaneseForStage({
  currentStage,
  pack,
  vocabIndex,
  exerciseIndex,
  currentQuestion,
  dokkaiFullText,
  testIncorrectQuestions,
}: SpeakableStageInput): string {
  // Stage 1: Goals & Introduction
  if (currentStage === 1) {
    const fromTitle = extractPureJapaneseText(pack.title);
    if (fromTitle) return fromTitle;
    const firstGrammar = pack.grammars?.[0]?.pattern;
    if (firstGrammar) return extractPureJapaneseText(firstGrammar);
    const firstVocab = pack.vocabularies?.[0];
    return firstVocab ? (firstVocab.kana || firstVocab.ja) : '日本語';
  }

  // Stage 2: Vocabulary
  if (currentStage === 2) {
    const v = pack.vocabularies[vocabIndex] || pack.vocabularies[0];
    return v ? (v.kana || v.ja) : '';
  }

  // Stage 3: Kanji
  if (currentStage === 3) {
    const k = pack.kanjis?.[0];
    if (k) {
      const reading = k.onyomi?.[0] || k.kunyomi?.[0] || '';
      return reading ? `${k.char}、${reading}` : k.char;
    }
    return '';
  }

  // Stage 4: Grammar
  if (currentStage === 4) {
    const g = pack.grammars?.[0];
    if (g) {
      if (g.examples?.[0]?.sentenceId) {
        const sent = pack.sentences.find((s) => s.id === g.examples[0].sentenceId);
        if (sent) return sent.kana || sent.ja;
      }
      return extractPureJapaneseText(g.pattern) || g.pattern;
    }
    return '';
  }

  // Stage 5: Example Sentences
  if (currentStage === 5) {
    const s = pack.sentences[exerciseIndex % Math.max(1, pack.sentences.length)] || pack.sentences[0];
    return s ? (s.kana || s.ja) : '';
  }

  // Stages with questions: Guided Practice (6), Active Recall (7), Mastery Questions (11), Lesson Test (13)
  if ([6, 7, 11, 13].includes(currentStage)) {
    const extracted = extractSpeakableJapaneseFromQuestion(currentQuestion);
    if (extracted) return extracted;
  }

  // Stage 8: Reading Comprehension
  if (currentStage === 8) {
    const qText = extractSpeakableJapaneseFromQuestion(currentQuestion);
    if (qText) return qText;
    return extractPureJapaneseText(dokkaiFullText || pack.reading?.text || '') || pack.reading?.kanaText || '';
  }

  // Stage 9: Listening Comprehension
  if (currentStage === 9) {
    const qText = extractSpeakableJapaneseFromQuestion(currentQuestion);
    if (qText) return qText;
    return pack.listening?.transcript || '';
  }

  // Stage 10: Shadowing
  if (currentStage === 10) {
    const s = pack.sentences?.[0];
    return s ? (s.kana || s.ja) : pack.listening?.transcript || '';
  }

  // Stage 12: SRS Cards
  if (currentStage === 12) {
    const v = pack.vocabularies[0];
    return v ? (v.kana || v.ja) : '';
  }

  // Stage 14: Remediation
  if (currentStage === 14) {
    if (testIncorrectQuestions.length > 0) {
      const q = testIncorrectQuestions[0];
      const extracted = extractPureJapaneseText(q.prompt || q.promptMy || q.questionMy || '') || extractPureJapaneseText(q.answer);
      if (extracted) return extracted;
    }
    return extractPureJapaneseText(pack.title) || '復習しましょう';
  }

  // Stage 15: Progress Update
  if (currentStage === 15) {
    return extractPureJapaneseText(pack.title) || 'お疲れ様でした';
  }

  return extractSpeakableJapaneseFromQuestion(currentQuestion) || pack.vocabularies?.[0]?.ja || '';
}
