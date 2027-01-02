import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Check, X, Layers, Zap } from 'lucide-react';
import { KANA_DATASET, KanaEngine, RawKanaDef } from '../../domain/kana/kana-engine';
import { KanaRecord } from '../../domain/models/types';
import { db } from '../../data/db/dexie-db';
import { SystemClock } from '../../domain/common/clock';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { fisherYatesShuffle } from '../../domain/assessment/shuffler';
import { useScopedShortcuts } from '../context/GlobalShortcutContext';
import { PageContainer } from '../components/ui/PageContainer';
import { PaperCard } from '../components/ui/PaperCard';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useUIFeedbackOptional } from '../context/UIFeedbackContext';

interface KanaTrainerScreenProps {
  onBack: () => void;
}

const KANA_ROW_DEFS: Array<{ rowKey: string; label: string; prefixes: string[] }> = [
  { rowKey: 'a', label: 'あ行 (a–o)', prefixes: ['a', 'i', 'u', 'e', 'o'] },
  { rowKey: 'k', label: 'か行 (k/g)', prefixes: ['ka', 'ki', 'ku', 'ke', 'ko', 'ga', 'gi', 'gu', 'ge', 'go'] },
  { rowKey: 's', label: 'さ行 (s/z)', prefixes: ['sa', 'shi', 'su', 'se', 'so', 'za', 'ji', 'zu', 'ze', 'zo'] },
  { rowKey: 't', label: 'た行 (t/d)', prefixes: ['ta', 'chi', 'tsu', 'te', 'to', 'da', 'de', 'do'] },
  { rowKey: 'n', label: 'な行 (n)', prefixes: ['na', 'ni', 'nu', 'ne', 'no'] },
  { rowKey: 'h', label: 'は行 (h/b/p)', prefixes: ['ha', 'hi', 'fu', 'he', 'ho', 'ba', 'bi', 'bu', 'be', 'bo', 'pa', 'pi', 'pu', 'pe', 'po'] },
  { rowKey: 'm', label: 'ま行 (m)', prefixes: ['ma', 'mi', 'mu', 'me', 'mo'] },
  { rowKey: 'y', label: 'や行 (y)', prefixes: ['ya', 'yu', 'yo'] },
  { rowKey: 'r', label: 'ら行 (r)', prefixes: ['ra', 'ri', 'ru', 're', 'ro'] },
  { rowKey: 'w', label: 'わ行 (w/n)', prefixes: ['wa', 'wo', 'n'] },
];

export interface KatakanaLoanwordItem {
  katakana: string;
  romaji: string;
  meaningMy: string;
  level: 'N5' | 'N4' | 'N3' | 'N2';
}

export const KATAKANA_LOANWORD_DRILLS: KatakanaLoanwordItem[] = [
  { katakana: 'パソコン', romaji: 'pasokon', meaningMy: 'ကွန်ပျူတာ (Personal Computer)', level: 'N5' },
  { katakana: 'アルバイト', romaji: 'arubaito', meaningMy: 'အချိန်ပိုင်းအလုပ် (Part-time job)', level: 'N5' },
  { katakana: 'レストラン', romaji: 'resutoran', meaningMy: 'စားသောက်ဆိုင် (Restaurant)', level: 'N5' },
  { katakana: 'デパート', romaji: 'depaato', meaningMy: 'ကုန်တိုက်ကြီး (Department store)', level: 'N5' },
  { katakana: 'インターネット', romaji: 'intaanetto', meaningMy: 'အင်တာနက် (Internet)', level: 'N4' },
  { katakana: 'スケジュール', romaji: 'sukejuuru', meaningMy: 'အချိန်ဇယား (Schedule)', level: 'N4' },
  { katakana: 'アンケート', romaji: 'ankeeto', meaningMy: 'စစ်တမ်း/မေးခွန်းလွှာ (Survey)', level: 'N3' },
  { katakana: 'キャンセル', romaji: 'kyanseru', meaningMy: 'ပယ်ဖျက်ခြင်း (Cancel)', level: 'N3' },
  { katakana: 'アドバイス', romaji: 'adobaisu', meaningMy: 'အကြံဉာဏ် (Advice)', level: 'N3' },
  { katakana: 'コミュニケーション', romaji: 'komyunikeeshon', meaningMy: 'ဆက်သွယ်ပြောဆိုမှု (Communication)', level: 'N2' },
  { katakana: 'インターンシップ', romaji: 'intaan shippu', meaningMy: 'အလုပ်သင် (Internship)', level: 'N2' },
  { katakana: 'プレゼンテーション', romaji: 'purezenteeshon', meaningMy: 'တင်ဆက်ရှင်းလင်းမှု (Presentation)', level: 'N2' },
];

export function computeKanaRowAccuracy(
  dataset: RawKanaDef[],
  records: Record<string, KanaRecord>
): Array<{ rowKey: string; label: string; attempts: number; accuracyPct: number | null }> {
  return KANA_ROW_DEFS.map((row) => {
    const matching = dataset.filter((k) => row.prefixes.includes(k.romaji[0]));
    let totalAttempts = 0;
    let weightedCorrect = 0;
    for (const k of matching) {
      const rec = records[k.char];
      if (rec && rec.attempts > 0) {
        totalAttempts += rec.attempts;
        weightedCorrect += rec.recognitionAccuracy * rec.attempts;
      }
    }
    return {
      rowKey: row.rowKey,
      label: row.label,
      attempts: totalAttempts,
      accuracyPct: totalAttempts > 0 ? Math.round((weightedCorrect / totalAttempts) * 100) : null,
    };
  });
}

export const KanaTrainerScreen: React.FC<KanaTrainerScreenProps> = ({ onBack }) => {
  const uiFeedback = useUIFeedbackOptional();
  const [selectedScript, setSelectedScript] = useState<'hiragana' | 'katakana'>('hiragana');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'basic' | 'dakuten' | 'combo'>('basic');
  const [mode, setMode] = useState<'practice' | 'chart' | 'loanwords'>('practice');
  const [loanIdx, setLoanIdx] = useState(0);
  const [loanTyped, setLoanTyped] = useState('');
  const [loanChecked, setLoanChecked] = useState<boolean | null>(null);

  const [records, setRecords] = useState<Record<string, KanaRecord>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userTyped, setUserTyped] = useState('');
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; answer: string } | null>(null);
  const [questionStartMs, setQuestionStartMs] = useState<number>(Date.now());
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [audioOnlyMode, setAudioOnlyMode] = useState(false);
  const [stats, setStats] = useState({ mastered: 0, learning: 0, total: 0 });

  const autoAdvanceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const clock = new SystemClock();
  const engine = new KanaEngine(clock);
  const { play, stop, isPlaying, currentPlayingText } = useAudioPlayer();

  const loadKanaRecords = async () => {
    const existing = await db.kana_records.toArray();
    const map: Record<string, KanaRecord> = {};
    existing.forEach((r) => {
      map[r.character] = r;
    });

    if (existing.length === 0) {
      const initial = engine.createInitialRecords();
      await db.kana_records.bulkAdd(initial);
      initial.forEach((r) => {
        map[r.character] = r;
      });
    }

    setRecords(map);

    const values = Object.values(map);
    const mastered = values.filter((v) => v.masteryState === 'mastered').length;
    const learning = values.filter((v) => v.masteryState === 'learning').length;
    setStats({ mastered, learning, total: values.length });
  };

  useEffect(() => {
    loadKanaRecords();
  }, []);

  // Cleanup auto-advance timer on unmount
  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
      }
    };
  }, []);

  const filteredKana = KANA_DATASET.filter((k) => {
    const scriptMatch = k.script === selectedScript;
    const categoryMatch =
      selectedCategory === 'all'
        ? true
        : selectedCategory === 'dakuten'
        ? k.category === 'dakuten' || k.category === 'handakuten'
        : k.category === selectedCategory;
    return scriptMatch && categoryMatch;
  });

  const totalKana = Math.max(1, filteredKana.length);
  const currentKana: RawKanaDef | undefined = filteredKana[currentIndex % totalKana];

  // Options for multiple choice
  const options = React.useMemo(() => {
    if (!currentKana) return [];
    const correct = currentKana.romaji[0];
    const pool = filteredKana
      .filter((k) => k.char !== currentKana.char)
      .map((k) => k.romaji[0]);
    const shuffledPool = fisherYatesShuffle([...new Set(pool)]).slice(0, 3);
    return fisherYatesShuffle([correct, ...shuffledPool]);
  }, [currentKana, filteredKana]);

  const handleNext = () => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setFeedback(null);
    setSelectedOption(null);
    setUserTyped('');
    setQuestionStartMs(Date.now());
    setCurrentIndex((prev) => (prev + 1) % totalKana);
  };

  const rowAccuracyList = React.useMemo(
    () => computeKanaRowAccuracy(KANA_DATASET.filter((k) => k.script === selectedScript), records),
    [selectedScript, records]
  );

  useEffect(() => {
    if (audioOnlyMode && mode === 'practice' && currentKana && !feedback) {
      play(currentKana.char);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioOnlyMode, mode, currentIndex, selectedScript]);

  const handleCheck = async (answerToCheck: string) => {
    if (!currentKana || feedback) return;

    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }

    const isCorrect = engine.checkKanaAnswer(answerToCheck, currentKana);
    const elapsed = Date.now() - questionStartMs;

    setFeedback({
      isCorrect,
      answer: currentKana.romaji[0],
    });

    const existingRec = records[currentKana.char] || {
      character: currentKana.char,
      romaji: currentKana.romaji,
      script: currentKana.script,
      category: currentKana.category,
      recognitionAccuracy: 0,
      productionAccuracy: 0,
      responseTime: 0,
      attempts: 0,
      masteryState: 'new',
    };

    const updated = engine.updateRecord(existingRec, isCorrect, false, elapsed);
    await db.kana_records.put(updated);
    setRecords((prev) => ({ ...prev, [updated.character]: updated }));

    // Auto-advance if enabled: quick 750ms transition on correct, 1400ms on incorrect so user can see correct answer
    if (autoAdvance) {
      const delay = isCorrect ? 750 : 1400;
      autoAdvanceTimerRef.current = setTimeout(() => {
        handleNext();
      }, delay);
    }
  };

  // Centralized scoped keyboard shortcuts (1-4 for choices, Enter for next)
  useScopedShortcuts({
    scopeId: 'kana_trainer',
    enabled: Boolean(currentKana) && mode === 'practice',
    priority: 15,
    handlers: {
      SELECT_CHOICE_1: () => {
        if (!feedback && options[0]) {
          setSelectedOption(options[0]);
          handleCheck(options[0]);
        }
      },
      SELECT_CHOICE_2: () => {
        if (!feedback && options[1]) {
          setSelectedOption(options[1]);
          handleCheck(options[1]);
        }
      },
      SELECT_CHOICE_3: () => {
        if (!feedback && options[2]) {
          setSelectedOption(options[2]);
          handleCheck(options[2]);
        }
      },
      SELECT_CHOICE_4: () => {
        if (!feedback && options[3]) {
          setSelectedOption(options[3]);
          handleCheck(options[3]);
        }
      },
      SUBMIT_ANSWER: () => {
        if (feedback) {
          handleNext();
        }
      },
      NEXT_ITEM: () => {
        if (feedback) {
          handleNext();
        }
      },
      PLAY_AUDIO: () => {
        if (currentKana) {
          play(currentKana.char);
        }
      },
    },
  });

  const handleAddAllToSRS = async () => {
    for (const k of filteredKana) {
      const rec = records[k.char];
      if (rec) {
        const card = engine.createSRSCard(rec);
        await db.srs_cards.put(card);
      }
    }
    const msg = `Added ${filteredKana.length} ${selectedScript} cards to your SRS review queue!`;
    uiFeedback?.showToast(msg, 'success');
  };

  const handleSwitchScript = (script: 'hiragana' | 'katakana') => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setSelectedScript(script);
    setCurrentIndex(0);
    setFeedback(null);
    setSelectedOption(null);
    setUserTyped('');
  };

  const handleSwitchCategory = (cat: 'all' | 'basic' | 'dakuten' | 'combo') => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setSelectedCategory(cat);
    setCurrentIndex(0);
    setFeedback(null);
    setSelectedOption(null);
    setUserTyped('');
  };

  return (
    <PageContainer size="standard" className="pb-28">
      {/* Header */}
      <div className="space-y-2 border-b border-border pb-4">
        <button
          type="button"
          onClick={onBack}
          className="text-xs text-muted-foreground hover:text-foreground transition cursor-pointer inline-flex items-center gap-1"
        >
          ← Back to Dashboard
        </button>

        <SectionHeader
          title="Kana Mastery Trainer"
          titleAs="h1"
          subtitle="Gojūon, Dakuten, Handakuten, and Yōon combinations for Hiragana and Katakana."
          actions={
            <div className="flex items-center flex-wrap gap-2">
              {stats.total > 0 && (
                <StatusBadge tone="emerald" size="sm" className="font-mono">
                  {stats.mastered}/{stats.total} Mastered
                </StatusBadge>
              )}
              <SegmentedControl
                ariaLabel="Select Kana script"
                variant="primary"
                size="sm"
                options={[
                  { value: 'hiragana' as const, label: 'Hiragana (ひらがな)' },
                  { value: 'katakana' as const, label: 'Katakana (カタカナ)' },
                ]}
                value={selectedScript}
                onChange={handleSwitchScript}
              />
            </div>
          }
        />
      </div>

      {/* Progress & Category Filter */}
      <PaperCard padding="sm" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['basic', 'dakuten', 'combo', 'all'] as const).map((cat) => {
            const scriptItems = KANA_DATASET.filter((k) => k.script === selectedScript);
            const catCount =
              cat === 'all'
                ? scriptItems.length
                : cat === 'dakuten'
                ? scriptItems.filter((k) => k.category === 'dakuten' || k.category === 'handakuten').length
                : scriptItems.filter((k) => k.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleSwitchCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  selectedCategory === cat
                    ? 'bg-[var(--tone-indigo-bg)] text-[var(--tone-indigo-fg)] border-[var(--tone-indigo-border)] font-semibold shadow-2xs'
                    : 'text-muted-foreground hover:text-foreground hover:bg-[var(--surface-subtle)] border-transparent'
                }`}
              >
                {cat === 'basic'
                  ? `Basic Gojūon (${catCount})`
                  : cat === 'dakuten'
                  ? `Dakuten / Handakuten (${catCount})`
                  : cat === 'combo'
                  ? `Combos (Yōon) (${catCount})`
                  : `All Characters (${catCount})`}
              </button>
            );
          })}
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <Button
            data-testid="kana-dictation-toggle"
            variant={audioOnlyMode ? 'tint-indigo' : 'subtle'}
            size="xs"
            onClick={() => setAudioOnlyMode((prev) => !prev)}
            leftIcon={<Volume2 className="w-3.5 h-3.5" />}
            title="Audio-Only Dictation: hide visual kana until answered"
          >
            {audioOnlyMode ? 'Dictation: ON' : 'Dictation: OFF'}
          </Button>

          <Button
            variant={autoAdvance ? 'tint-amber' : 'subtle'}
            size="xs"
            onClick={() => setAutoAdvance(!autoAdvance)}
            leftIcon={<Zap className="w-3.5 h-3.5" />}
            title="Auto-advance immediately to the next character after answering"
          >
            Auto Advance {autoAdvance ? 'ON' : 'OFF'}
          </Button>

          <Button
            variant="secondary"
            size="xs"
            onClick={() => setMode(mode === 'practice' ? 'chart' : 'practice')}
          >
            {mode === 'practice' ? 'View Kana Chart' : 'Switch to Practice'}
          </Button>

          <Button
            data-testid="kana-loanword-tab"
            variant={mode === 'loanwords' ? 'tint-indigo' : 'secondary'}
            size="xs"
            onClick={() => setMode(mode === 'loanwords' ? 'practice' : 'loanwords')}
          >
            外来語 Loanwords
          </Button>

          <Button
            variant="primary"
            size="xs"
            onClick={handleAddAllToSRS}
            leftIcon={<Layers className="w-3.5 h-3.5" />}
          >
            Send to SRS
          </Button>
        </div>
      </PaperCard>

      {/* Mode 1: Interactive Practice Card */}
      {mode === 'practice' && currentKana && (
        <PaperCard accent="indigo" padding="lg" className="max-w-xl mx-auto text-center space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs text-muted-foreground font-mono">
              <span className="tabular-nums">Character {currentIndex + 1} of {filteredKana.length}</span>
              <div className="flex items-center space-x-2">
                <StatusBadge tone="neutral" size="xs" uppercase className="font-mono">
                  {currentKana.category}
                </StatusBadge>
                <button
                  type="button"
                  onClick={handleNext}
                  className="text-[var(--tone-indigo-fg)] hover:underline font-sans font-semibold text-xs cursor-pointer"
                >
                  Skip →
                </button>
              </div>
            </div>
            <ProgressBar value={currentIndex + 1} max={filteredKana.length} size="xs" tone="indigo" />
          </div>

          <div className="py-4 space-y-4">
            <div className="text-7xl font-bold font-japanese text-foreground">
              {audioOnlyMode && !feedback ? '🎧' : currentKana.char}
            </div>
            {audioOnlyMode && !feedback && (
              <p className="text-xs text-muted-foreground font-myanmar">
                အသံကို နားထောင်ပြီး မှန်ကန်သော Romaji ကို ရွေးချယ်ပါ
              </p>
            )}

            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => {
                  if (isPlaying && currentPlayingText === currentKana.char) {
                    stop();
                  } else {
                    play(currentKana.char);
                  }
                }}
                className={`p-3 rounded-full transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isPlaying && currentPlayingText === currentKana.char
                    ? 'bg-primary text-primary-foreground ring-4 ring-ring/20 animate-pulse shadow-sm'
                    : 'bg-[var(--surface-subtle)] border border-border hover:border-[var(--border-strong)] text-foreground'
                }`}
                title={isPlaying && currentPlayingText === currentKana.char ? 'Stop audio' : 'Play pronunciation'}
                aria-label={isPlaying && currentPlayingText === currentKana.char ? 'Stop audio' : 'Play pronunciation'}
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 2x2 Tile Answer Grid */}
          <div className="grid grid-cols-2 gap-3">
            {options.map((opt, i) => {
              const isSelected = selectedOption === opt;
              const isCorrectAnswer = currentKana.romaji.includes(opt);

              let buttonStyle =
                'bg-card border-border text-foreground hover:bg-[var(--surface-subtle)] hover:border-[var(--border-strong)] shadow-2xs';
              if (feedback) {
                if (isSelected && feedback.isCorrect) {
                  buttonStyle = 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] font-bold shadow-2xs';
                } else if (isSelected && !feedback.isCorrect) {
                  buttonStyle = 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] shadow-2xs';
                } else if (!isSelected && isCorrectAnswer && !feedback.isCorrect) {
                  buttonStyle = 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]';
                } else {
                  buttonStyle = 'bg-[var(--surface-subtle)] border-border text-muted-foreground opacity-60';
                }
              }

              return (
                <button
                  key={`${currentKana.char}_${opt}_${i}`}
                  type="button"
                  onClick={() => {
                    if (!feedback) {
                      setSelectedOption(opt);
                      handleCheck(opt);
                    }
                  }}
                  disabled={Boolean(feedback)}
                  className={`py-3.5 px-4 rounded-xl border text-sm font-semibold transition flex items-center justify-between cursor-pointer active:scale-98 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${buttonStyle}`}
                >
                  <span className="flex items-center">
                    <span className="w-5 h-5 rounded-full bg-[var(--surface-subtle)] text-muted-foreground text-[10px] flex items-center justify-center mr-2 font-mono border border-border">
                      {i + 1}
                    </span>
                    <span>{opt}</span>
                  </span>
                  {feedback && isSelected && (
                    <span>
                      {feedback.isCorrect ? (
                        <Check className="w-4 h-4 text-[var(--tone-emerald-fg)]" />
                      ) : (
                        <X className="w-4 h-4 text-[var(--tone-rose-fg)]" />
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Direct typing alternative */}
          <div className="pt-1">
            <input
              type="text"
              aria-label="Type romaji or kana character"
              value={userTyped}
              onChange={(e) => setUserTyped(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (feedback) {
                    handleNext();
                  } else if (userTyped.trim()) {
                    setSelectedOption(userTyped.trim());
                    handleCheck(userTyped.trim());
                  }
                }
              }}
              placeholder="Or type romaji / character and press Enter..."
              disabled={Boolean(feedback)}
              className="w-full bg-[var(--surface-subtle)] border border-border rounded-xl px-4 py-2.5 text-xs text-foreground text-center focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 placeholder:text-muted-foreground shadow-2xs"
            />
          </div>

          {/* Feedback & manual Next button */}
          {feedback && (
            <div
              className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-2 transition-all duration-300 ${
                feedback.isCorrect
                  ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                  : 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'
              }`}
            >
              <div className="flex items-center space-x-2">
                {feedback.isCorrect ? <Check className="w-4 h-4 shrink-0" /> : <X className="w-4 h-4 shrink-0" />}
                <span className="font-medium font-myanmar">
                  {feedback.isCorrect ? 'အဖြေမှန် (Correct!)' : `အဖြေမှန်: ${feedback.answer}`}
                </span>
                {autoAdvance && (
                  <span className="text-[10px] text-muted-foreground font-mono">
                    (advancing...)
                  </span>
                )}
              </div>
              <Button variant="primary" size="xs" onClick={handleNext}>
                <span className="font-myanmar">နောက်မေးခွန်းသို့ (Next) →</span>
              </Button>
            </div>
          )}
        </PaperCard>
      )}

      {/* Mode 2: Katakana Loanword Typing & Audio Drill (外来語) */}
      {mode === 'loanwords' && (
        <PaperCard accent="sky" padding="lg" className="max-w-xl mx-auto text-center space-y-5" data-testid="kana-loanwords-panel">
          {(() => {
            const item = KATAKANA_LOANWORD_DRILLS[loanIdx % KATAKANA_LOANWORD_DRILLS.length];
            return (
              <>
                <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
                  <StatusBadge tone="sky" size="xs">{item.level} 外来語</StatusBadge>
                  <span>{loanIdx + 1} / {KATAKANA_LOANWORD_DRILLS.length}</span>
                </div>
                <div className="space-y-2 py-2">
                  <div className="text-4xl sm:text-5xl font-bold font-japanese text-foreground">{item.katakana}</div>
                  <p className="text-xs font-myanmar text-muted-foreground leading-[1.68] py-0.5">{item.meaningMy}</p>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="xs"
                    onClick={() => play(item.katakana)}
                    leftIcon={<Volume2 className="w-3.5 h-3.5" />}
                  >
                    Listen
                  </Button>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const clean = loanTyped.trim().toLowerCase().replace(/\s+/g, '');
                    const expected = item.romaji.toLowerCase().replace(/\s+/g, '');
                    setLoanChecked(clean === expected);
                  }}
                  className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto"
                >
                  <input
                    data-testid="kana-loanword-input"
                    aria-label="Type katakana loanword romaji"
                    type="text"
                    value={loanTyped}
                    onChange={(e) => setLoanTyped(e.target.value)}
                    placeholder="Type romaji (e.g. sukejuuru)..."
                    className="flex-1 px-3 py-2 rounded-xl border border-border bg-[var(--surface-subtle)] text-xs font-mono text-foreground"
                  />
                  <Button type="submit" variant="primary" size="sm">Check</Button>
                </form>
                {loanChecked !== null && (
                  <div className={`text-xs font-mono p-2 rounded-xl border ${loanChecked ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]' : 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]'}`}>
                    {loanChecked ? `✓ Correct (${item.romaji})` : `Expected: ${item.romaji}`}
                  </div>
                )}
                <div className="flex justify-center pt-1">
                  <Button
                    type="button"
                    variant="secondary"
                    size="xs"
                    onClick={() => {
                      setLoanIdx((p) => (p + 1) % KATAKANA_LOANWORD_DRILLS.length);
                      setLoanTyped('');
                      setLoanChecked(null);
                    }}
                  >
                    Next Loanword →
                  </Button>
                </div>
              </>
            );
          })()}
        </PaperCard>
      )}

      {/* Mode 3: Full Kana Grid Chart */}
      {mode === 'chart' && (
        <PaperCard padding="lg" className="space-y-4">
          <SectionHeader
            title={`${selectedScript} Grid Table (${filteredKana.length} characters)`}
            titleAs="h2"
            className="capitalize"
          />
          <div
            data-testid="kana-row-heatmap"
            className="flex flex-wrap gap-1.5 pb-1"
          >
            {rowAccuracyList.map((row) => (
              <StatusBadge
                key={row.rowKey}
                tone={
                  row.accuracyPct === null
                    ? 'neutral'
                    : row.accuracyPct >= 80
                    ? 'emerald'
                    : row.accuracyPct >= 60
                    ? 'amber'
                    : 'rose'
                }
                size="xs"
                className="font-mono"
              >
                {row.label}: {row.accuracyPct === null ? '—' : `${row.accuracyPct}%`}
              </StatusBadge>
            ))}
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2.5">
            {filteredKana.map((k) => {
              const rec = records[k.char];
              const isMastered = rec?.masteryState === 'mastered';
              const isActiveAudio = isPlaying && currentPlayingText === k.char;
              return (
                <button
                  key={k.char}
                  type="button"
                  onClick={() => {
                    if (isActiveAudio) {
                      stop();
                    } else {
                      play(k.char);
                    }
                  }}
                  className={`p-2.5 rounded-xl border text-center cursor-pointer transition shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isActiveAudio
                      ? 'bg-primary border-transparent text-primary-foreground ring-2 ring-ring/40'
                      : isMastered
                      ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                      : 'bg-[var(--surface-subtle)] border-border text-foreground hover:bg-muted hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="text-xl font-bold font-japanese">{k.char}</div>
                  <div className={`text-[10px] font-mono ${isActiveAudio ? 'text-white/90' : 'text-muted-foreground'}`}>
                    {k.romaji[0]}
                  </div>
                </button>
              );
            })}
          </div>
        </PaperCard>
      )}
    </PageContainer>
  );
};
