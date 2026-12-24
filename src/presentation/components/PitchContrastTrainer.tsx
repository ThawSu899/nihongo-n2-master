import React, { useState } from 'react';
import { Volume2, Play, Sparkles, CheckCircle2, XCircle, Info, RefreshCw } from 'lucide-react';
import { PitchPattern } from '../../domain/audio/pitch-accent';
import { PitchAccentVisualizer } from './PitchAccentVisualizer';
import { emitAudioWarning, formatTtsErrorMessage } from '../../services/audio-warning';
import { filterJapaneseVoices } from '../../services/audio-resiliency';
import { Button } from './ui/Button';
import { PaperCard } from './ui/PaperCard';
import { SegmentedControl } from './ui/SegmentedControl';
import { StatusBadge } from './ui/StatusBadge';
import {
  loadDrillStats,
  recordDrillAttempt,
  DrillLifetimeStats,
} from '../../services/drill-stats';

export interface PitchPairWord {
  kanji: string;
  reading: string;
  pattern: PitchPattern;
  dropIndex?: number;
  meaningEn: string;
  meaningMy: string;
  exampleSentence?: string;
}

export interface PitchMinimalPair {
  id: string;
  title: string;
  note: string;
  words: PitchPairWord[];
}

export const MINIMAL_PAIRS_CATALOG: PitchMinimalPair[] = [
  {
    id: 'ame',
    title: '雨 (Rain) vs 飴 (Candy)',
    note: 'Classic [1] 頭高 (Atamadaka) vs [0] 平板 (Heiban) contrast. Notice the high pitch on the first mora for rain.',
    words: [
      {
        kanji: '雨',
        reading: 'あめ',
        pattern: 'atamadaka',
        dropIndex: 1,
        meaningEn: 'Rain',
        meaningMy: 'မိုး',
        exampleSentence: '雨が降っています。 (It is raining.)',
      },
      {
        kanji: '飴',
        reading: 'あめ',
        pattern: 'heiban',
        dropIndex: 0,
        meaningEn: 'Candy',
        meaningMy: 'သကြားလုံး',
        exampleSentence: '飴を食べます。 (I eat candy.)',
      },
    ],
  },
  {
    id: 'hashi',
    title: '箸 (Chopsticks) vs 橋 (Bridge) vs 端 (Edge)',
    note: 'Three-way distinction: [1] 頭高 (Atamadaka) vs [2] 尾高 (Odaka) vs [0] 平板 (Heiban). With particle が: は↗し↘が (chopsticks), は↗しが↘ (bridge), は↗しが (edge).',
    words: [
      {
        kanji: '箸',
        reading: 'はし',
        pattern: 'atamadaka',
        dropIndex: 1,
        meaningEn: 'Chopsticks',
        meaningMy: 'တူ',
        exampleSentence: '箸でご飯を食べます。',
      },
      {
        kanji: '橋',
        reading: 'はし',
        pattern: 'odaka',
        dropIndex: 2,
        meaningEn: 'Bridge',
        meaningMy: 'တံတား',
        exampleSentence: '長い橋を渡ります。',
      },
      {
        kanji: '端',
        reading: 'はし',
        pattern: 'heiban',
        dropIndex: 0,
        meaningEn: 'Edge / Corner',
        meaningMy: 'အစွန်း',
        exampleSentence: '道の端を歩きます。',
      },
    ],
  },
  {
    id: 'kaki',
    title: '牡蠣 (Oyster) vs 柿 (Persimmon)',
    note: 'Food homophone contrast: [1] 頭高 (Atamadaka) for oyster vs [0] 平板 (Heiban) for persimmon fruit.',
    words: [
      {
        kanji: '牡蠣',
        reading: 'かき',
        pattern: 'atamadaka',
        dropIndex: 1,
        meaningEn: 'Oyster',
        meaningMy: 'ကမာ',
        exampleSentence: '新鮮な牡蠣を注文します。',
      },
      {
        kanji: '柿',
        reading: 'かき',
        pattern: 'heiban',
        dropIndex: 0,
        meaningEn: 'Persimmon',
        meaningMy: 'တည်သီး',
        exampleSentence: '秋に甘い柿を収穫します。',
      },
    ],
  },
  {
    id: 'shiro',
    title: '白 (White) vs 城 (Castle)',
    note: '[1] 頭高 (Atamadaka) adjective stem / color vs [0] 平板 (Heiban) architectural fortress.',
    words: [
      {
        kanji: '白',
        reading: 'しろ',
        pattern: 'atamadaka',
        dropIndex: 1,
        meaningEn: 'White (Color)',
        meaningMy: 'အဖြူရောင်',
        exampleSentence: '白のシャツを選びました。',
      },
      {
        kanji: '城',
        reading: 'しろ',
        pattern: 'heiban',
        dropIndex: 0,
        meaningEn: 'Castle',
        meaningMy: 'ရဲတိုက်',
        exampleSentence: '古い城を見学しました。',
      },
    ],
  },
  {
    id: 'hana',
    title: '鼻 (Nose) vs 花 (Flower)',
    note: '[0] 平板 (Heiban) flat vs [2] 尾高 (Odaka) drop after particle が.',
    words: [
      {
        kanji: '鼻',
        reading: 'はな',
        pattern: 'heiban',
        dropIndex: 0,
        meaningEn: 'Nose',
        meaningMy: 'နှာခေါင်း',
        exampleSentence: '鼻がむずむずします。',
      },
      {
        kanji: '花',
        reading: 'はな',
        pattern: 'odaka',
        dropIndex: 2,
        meaningEn: 'Flower',
        meaningMy: 'ပန်း',
        exampleSentence: '綺麗な花が咲きました。',
      },
    ],
  },
  {
    id: 'kumo',
    title: '雲 (Cloud) vs 蜘蛛 (Spider)',
    note: '[1] 頭高 (Atamadaka) weather vs [0] 平板 (Heiban) arachnid.',
    words: [
      {
        kanji: '雲',
        reading: 'くも',
        pattern: 'atamadaka',
        dropIndex: 1,
        meaningEn: 'Cloud',
        meaningMy: 'တိမ်',
        exampleSentence: '空に白い雲が浮かんでいます。',
      },
      {
        kanji: '蜘蛛',
        reading: 'くも',
        pattern: 'heiban',
        dropIndex: 0,
        meaningEn: 'Spider',
        meaningMy: 'ပင့်ကူ',
        exampleSentence: '蜘蛛が巣を作っています。',
      },
    ],
  },
  {
    id: 'sake',
    title: '鮭 (Salmon) vs 酒 (Sake / Alcohol)',
    note: '[1] 頭高 (Atamadaka) fish vs [0] 平板 (Heiban) traditional beverage.',
    words: [
      {
        kanji: '鮭',
        reading: 'さけ',
        pattern: 'atamadaka',
        dropIndex: 1,
        meaningEn: 'Salmon (Fish)',
        meaningMy: 'ဆယ်လ်မွန်ငါး',
        exampleSentence: '朝食に焼き鮭を食べます。',
      },
      {
        kanji: '酒',
        reading: 'さけ',
        pattern: 'heiban',
        dropIndex: 0,
        meaningEn: 'Sake / Alcohol',
        meaningMy: 'အရက် / ဂျပန်အရက်',
        exampleSentence: 'お酒を一杯飲みましょう。',
      },
    ],
  },
];

export interface PitchContrastTrainerProps {
  className?: string;
  onClose?: () => void;
  isViewActive?: boolean;
}

export const PitchContrastTrainer: React.FC<PitchContrastTrainerProps> = ({
  className = '',
  onClose,
  isViewActive = true,
}) => {
  const [selectedPairIndex, setSelectedPairIndex] = useState<number>(0);
  const [quizMode, setQuizMode] = useState<boolean>(false);
  const [quizTargetWord, setQuizTargetWord] = useState<PitchPairWord | null>(null);
  const [quizSelectedWord, setQuizSelectedWord] = useState<PitchPairWord | null>(null);
  const [quizScore, setQuizScore] = useState<{ correct: number; total: number }>({ correct: 0, total: 0 });
  const [lifetimeStats, setLifetimeStats] = useState<DrillLifetimeStats>(() =>
    loadDrillStats('pitch')
  );
  const [isPlayingSeq, setIsPlayingSeq] = useState<boolean>(false);
  const isMountedRef = React.useRef<boolean>(true);
  const seqDelayTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const seqDelayResolveRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (seqDelayTimerRef.current) {
        clearTimeout(seqDelayTimerRef.current);
        seqDelayTimerRef.current = null;
      }
      if (seqDelayResolveRef.current) {
        seqDelayResolveRef.current();
        seqDelayResolveRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  React.useEffect(() => {
    if (isViewActive) return;
    if (seqDelayTimerRef.current) {
      clearTimeout(seqDelayTimerRef.current);
      seqDelayTimerRef.current = null;
    }
    if (seqDelayResolveRef.current) {
      seqDelayResolveRef.current();
      seqDelayResolveRef.current = null;
    }
    setIsPlayingSeq(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [isViewActive]);

  const currentPair = MINIMAL_PAIRS_CATALOG[selectedPairIndex];

  const playWordAudio = (word: PitchPairWord, overrideRate = 0.95): Promise<void> => {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve();
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(word.reading);
        utterance.lang = 'ja-JP';
        utterance.rate = overrideRate;

        // Slight pitch differentiation hint for synthetic voices
        if (word.pattern === 'atamadaka') {
          utterance.pitch = 1.15;
        } else if (word.pattern === 'heiban') {
          utterance.pitch = 0.95;
        } else {
          utterance.pitch = 1.05;
        }

        const jaVoices = filterJapaneseVoices(window.speechSynthesis.getVoices());
        if (jaVoices.length > 0) {
          utterance.voice = jaVoices[0];
        }

        utterance.onend = () => resolve();
        utterance.onerror = (e) => {
          if (e.error !== 'canceled' && e.error !== 'interrupted') {
            emitAudioWarning(formatTtsErrorMessage(e.error));
          }
          resolve();
        };
        window.speechSynthesis.speak(utterance);
      } catch {
        emitAudioWarning(formatTtsErrorMessage());
        resolve();
      }
    });
  };

  const playContrastSequence = async (words: PitchPairWord[]) => {
    if (isPlayingSeq) return;
    setIsPlayingSeq(true);
    for (let i = 0; i < words.length; i++) {
      if (!isMountedRef.current) break;
      await playWordAudio(words[i]);
      if (!isMountedRef.current) break;
      if (i < words.length - 1) {
        await new Promise<void>((r) => {
          seqDelayResolveRef.current = r;
          seqDelayTimerRef.current = setTimeout(() => {
            seqDelayTimerRef.current = null;
            seqDelayResolveRef.current = null;
            r();
          }, 650);
        });
      }
    }
    if (isMountedRef.current) {
      setIsPlayingSeq(false);
    }
  };

  const startQuiz = () => {
    setQuizMode(true);
    setQuizSelectedWord(null);
    const words = currentPair.words;
    const randomWord = words[Math.floor(Math.random() * words.length)];
    setQuizTargetWord(randomWord);
    playWordAudio(randomWord);
  };

  const handleQuizAnswer = (word: PitchPairWord) => {
    if (quizSelectedWord || !quizTargetWord) return;
    setQuizSelectedWord(word);
    const isCorrect = word.kanji === quizTargetWord.kanji && word.pattern === quizTargetWord.pattern;
    setQuizScore((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }));
    setLifetimeStats(recordDrillAttempt('pitch', isCorrect));
  };

  return (
    <PaperCard variant="default" padding="md" radius="2xl" className={className}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)]">
              <Sparkles className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-foreground">
              Pitch Accent Contrast Trainer (アクセント対比訓練)
            </h2>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Auditory minimal pair distinction across Tokyo Standard Accent patterns (NHK日本語発音アクセント新辞典準拠)
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge data-testid="pitch-lifetime-stats" tone="neutral" size="xs" className="font-mono">
            Lifetime: {lifetimeStats.totalCorrect}/{lifetimeStats.totalAnswered} · Best {lifetimeStats.bestStreak}
          </StatusBadge>
          <Button
            type="button"
            variant={quizMode ? 'tint-amber' : 'secondary'}
            size="sm"
            onClick={() => {
              if (quizMode) {
                setQuizMode(false);
                setQuizSelectedWord(null);
              } else {
                startQuiz();
              }
            }}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            {quizMode ? 'Exit Ear Quiz' : 'Ear Quiz Mode'}
          </Button>

          {onClose && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
            >
              Close
            </Button>
          )}
        </div>
      </div>

      {/* TTS Disclaimer Notice */}
      <div className="mt-4 p-3 bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] rounded-xl flex items-start gap-2.5 text-xs text-[var(--tone-amber-fg)]">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold">Phonological Note:</span> Browser TTS audio synthesis provides an approximate auditory guide. Always rely on the visual NHK Tokyo pitch accent contour diagrams below for definitive morae pitch contours (頭高, 中高, 尾高, 平板).
        </div>
      </div>

      {/* Pair Selector Tabs */}
      <div className="mt-5">
        <SegmentedControl
          ariaLabel="Minimal pair contrast presets"
          variant="primary"
          size="sm"
          layout="scroll"
          value={String(selectedPairIndex)}
          onChange={(val) => {
            setSelectedPairIndex(Number(val));
            setQuizMode(false);
            setQuizSelectedWord(null);
          }}
          options={MINIMAL_PAIRS_CATALOG.map((pair, idx) => ({
            value: String(idx),
            label: pair.title.split(' ')[0],
          }))}
        />
      </div>

      {/* Pair Explanation */}
      <PaperCard variant="subtle" padding="sm" radius="xl" className="mt-4">
        <h3 className="text-sm font-semibold text-foreground">
          {currentPair.title}
        </h3>
        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
          {currentPair.note}
        </p>
      </PaperCard>

      {/* Quiz Mode Banner if active */}
      {quizMode && quizTargetWord && (
        <div className="mt-5 p-4 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)]">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-[var(--tone-indigo-fg)]">
                Listening Discrimination Drill: Which word did you hear?
              </span>
              <Button
                type="button"
                variant="primary"
                size="xs"
                onClick={() => playWordAudio(quizTargetWord)}
                title="Replay Audio"
                aria-label="Replay Audio"
                className="px-2"
              >
                <Volume2 className="w-4 h-4" />
              </Button>
            </div>
            <StatusBadge tone="indigo" size="sm" className="font-semibold">
              Score: {quizScore.correct} / {quizScore.total}
            </StatusBadge>
          </div>
          {quizSelectedWord && (
            <div className="mt-3 flex items-center gap-2 flex-wrap">
              {quizSelectedWord.kanji === quizTargetWord.kanji && quizSelectedWord.pattern === quizTargetWord.pattern ? (
                <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--tone-emerald-fg)]">
                  <CheckCircle2 className="w-4 h-4" /> Correct! You recognized {quizTargetWord.kanji} ({quizTargetWord.pattern}).
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--tone-rose-fg)]">
                  <XCircle className="w-4 h-4" /> Not quite! The spoken word was {quizTargetWord.kanji} ({quizTargetWord.pattern}).
                </div>
              )}
              <Button
                type="button"
                variant="primary"
                size="xs"
                onClick={startQuiz}
                className="ml-auto"
              >
                Next Drill
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Side-by-Side Word Cards */}
      <div className={`mt-5 grid grid-cols-1 ${currentPair.words.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4`}>
        {currentPair.words.map((word) => {
          const isTargetQuizOption = quizMode;
          const isSelectedInQuiz = quizSelectedWord?.kanji === word.kanji && quizSelectedWord?.pattern === word.pattern;

          return (
            <PaperCard
              key={`${word.kanji}-${word.pattern}`}
              variant="default"
              padding="sm"
              radius="2xl"
              className={
                isSelectedInQuiz
                  ? 'border-primary bg-[var(--tone-indigo-bg)]'
                  : ''
              }
            >
              {/* Word Top Header */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-2xl font-black text-foreground font-japanese">
                    {word.kanji}
                  </div>
                  <div className="text-sm font-medium text-muted-foreground mt-0.5 font-japanese">
                    {word.reading}
                  </div>
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  onClick={() => playWordAudio(word)}
                  title={`Play ${word.kanji}`}
                  aria-label={`Play ${word.kanji}`}
                  className="px-2"
                >
                  <Volume2 className="w-4 h-4" />
                </Button>
              </div>

              {/* Pitch Visualizer */}
              <div className="mt-4 pt-3 border-t border-border">
                <PitchAccentVisualizer
                  text={word.reading}
                  pattern={word.pattern}
                  dropIndex={word.dropIndex}
                  showBadge={true}
                  showContour={true}
                />
              </div>

              {/* Meanings */}
              <div className="mt-4 space-y-1 text-sm">
                <div className="text-foreground font-medium">
                  {word.meaningEn}
                </div>
                <div className="text-muted-foreground text-xs font-myanmar py-0.5">
                  {word.meaningMy}
                </div>
              </div>

              {/* Example sentence */}
              {word.exampleSentence && (
                <div className="mt-3 p-2.5 bg-[var(--surface-subtle)] rounded-lg border border-border text-xs text-muted-foreground font-japanese">
                  {word.exampleSentence}
                </div>
              )}

              {/* Quiz Selection Button */}
              {isTargetQuizOption && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  fullWidth
                  onClick={() => handleQuizAnswer(word)}
                  disabled={quizSelectedWord !== null}
                  className="mt-4"
                >
                  Select {word.kanji}
                </Button>
              )}
            </PaperCard>
          );
        })}
      </div>

      {/* Play Contrast Button */}
      {!quizMode && (
        <div className="mt-5 flex justify-end">
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={isPlayingSeq}
            onClick={() => playContrastSequence(currentPair.words)}
            leftIcon={<Play className="w-4 h-4 fill-current" />}
          >
            {isPlayingSeq ? 'Playing Contrast...' : 'Play Auditory Contrast (Back-to-Back)'}
          </Button>
        </div>
      )}
    </PaperCard>
  );
};
