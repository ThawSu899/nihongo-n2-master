import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Mic,
  MicOff,
  RotateCcw,
  Shuffle,
  Target,
  Trash2,
  Volume2,
  XCircle,
} from 'lucide-react';
import { ContentLoader } from '../../data/content/content-loader';
import { compareDictation } from '../../services/dictation-diff';
import {
  RecallExercise,
  WeaknessStore,
  buildRecallPracticeSession,
  clearWeaknessStore,
  getSectionWeaknessStats,
  getWeakestItems,
  loadWeaknessStore,
  markDailyTaskDone,
  recordPracticeAttempt,
} from '../../services/learning-loop';
import { Button } from './ui/Button';
import { EmptyStateCard } from './ui/EmptyStateCard';
import { LoadingState } from './ui/LoadingState';
import { PaperCard } from './ui/PaperCard';
import { SectionHeader } from './ui/SectionHeader';
import { emitAudioWarning, formatTtsErrorMessage } from '../../services/audio-warning';
import { StatusBadge } from './ui/StatusBadge';

type JLPTLevel = 'N5' | 'N4' | 'N3' | 'N2';
type RecallMode = 'interleaved' | 'context' | 'weakness';

interface ActiveRecallLabProps {
  initialLevel?: JLPTLevel;
  isViewActive?: boolean;
  onExit?: () => void;
}

const LEVELS: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2'];

function getPreviousLevel(level: JLPTLevel): JLPTLevel | null {
  switch (level) {
    case 'N2':
      return 'N3';
    case 'N3':
      return 'N4';
    case 'N4':
      return 'N5';
    case 'N5':
    default:
      return null;
  }
}

export const ActiveRecallLab: React.FC<ActiveRecallLabProps> = ({
  initialLevel = 'N3',
  isViewActive = true,
  onExit,
}) => {
  const [level, setLevel] = useState<JLPTLevel>(initialLevel);
  const [mode, setMode] = useState<RecallMode>('interleaved');
  const [exercises, setExercises] = useState<RecallExercise[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [userInput, setUserInput] = useState<string>('');
  const [feedback, setFeedback] = useState<{
    score: number;
    isCorrect: boolean;
    messageMy: string;
    usedAnswer: string;
  } | null>(null);
  const [sessionStats, setSessionStats] = useState({ right: 0, wrong: 0 });
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [weaknessStore, setWeaknessStore] = useState<WeaknessStore>(() => loadWeaknessStore());

  const recognitionRef = useRef<any>(null);

  const stopAudioAndSpeech = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  useEffect(() => {
    if (!isViewActive) stopAudioAndSpeech();
  }, [isViewActive, stopAudioAndSpeech]);

  useEffect(() => {
    return () => stopAudioAndSpeech();
  }, [stopAudioAndSpeech]);

  const loadSession = useCallback(
    async (targetLevel: JLPTLevel, targetMode: RecallMode) => {
      stopAudioAndSpeech();
      setIsLoading(true);
      setFeedback(null);
      setUserInput('');
      setSpeechNotice(null);
      setCurrentIdx(0);
      setSessionStats({ right: 0, wrong: 0 });

      try {
        const currentPacks = await ContentLoader.getPacksForLevel(targetLevel);
        const prevLvl = getPreviousLevel(targetLevel);
        const earlierPacks = prevLvl
          ? await ContentLoader.getPacksForLevel(prevLvl)
          : currentPacks.slice(0, 6);
        const currentSlice = currentPacks.slice(0, 12);
        const oldSlice = prevLvl ? earlierPacks.slice(-10) : currentPacks.slice(0, 6);
        const store = loadWeaknessStore();
        setWeaknessStore(store);

        const built = buildRecallPracticeSession({
          currentPacks: targetMode === 'weakness' ? currentPacks : currentSlice,
          oldPacks: targetMode === 'weakness' ? earlierPacks : oldSlice,
          weaknessStore: store,
          mode: targetMode,
          maxItems: 10,
        });
        setExercises(built);
      } catch {
        setExercises([]);
      } finally {
        setIsLoading(false);
      }
    },
    [stopAudioAndSpeech]
  );

  useEffect(() => {
    void loadSession(level, mode);
  }, [level, mode, loadSession]);

  const activeEx = exercises[currentIdx] || null;
  const isFinished = exercises.length > 0 && currentIdx >= exercises.length;

  const evaluateAnswer = (rawInput: string) => {
    if (!activeEx) return;
    const trimmed = rawInput.trim();
    if (!trimmed) {
      setFeedback({
        score: 0,
        isCorrect: false,
        usedAnswer: '',
        messageMy: 'အဖြေကို အရင်ရိုက်ထည့်ပါ သို့မဟုတ် အသံဖြင့် ပြောပါ။',
      });
      return;
    }

    let bestScore = 0;
    let isExact = false;
    for (const candidate of activeEx.acceptedAnswers) {
      const check = compareDictation(trimmed, candidate);
      if (check.score > bestScore) bestScore = check.score;
      if (check.isExact) isExact = true;
    }

    const isCorrect = isExact || bestScore >= 90;
    const messageMy = isExact
      ? 'တိကျမှန်ကန်ပါသည်။ အလွန်ကောင်းပါသည်။'
      : isCorrect
      ? `မှန်ကန်နီးစပ်ပါသည် (${bestScore}%)။ အသေးစိတ် စာလုံးပေါင်းကို အောက်တွင် ပြန်ကြည့်ပါ။`
      : `ထပ်မံလေ့ကျင့်ပါ (${bestScore}%)။ အဖြေမှန်ကို ကြည့်ပြီး နောက်တစ်ကြိမ် ပြန်ဖော်ထုတ်ပါ။`;

    const updated = recordPracticeAttempt({
      itemId: activeEx.itemId,
      label: activeEx.targetAnswerJa,
      reading: activeEx.targetAnswerKana,
      section: activeEx.section,
      level: activeEx.level,
      lessonId: activeEx.lessonId,
      isCorrect,
    });
    setWeaknessStore(updated);
    setSessionStats((prev) => ({
      right: prev.right + (isCorrect ? 1 : 0),
      wrong: prev.wrong + (isCorrect ? 0 : 1),
    }));
    setFeedback({ score: bestScore, isCorrect, messageMy, usedAnswer: trimmed });
  };

  const handleStartSpeak = () => {
    setSpeechNotice(null);
    if (typeof window === 'undefined') {
      setSpeechNotice('ဤ Browser တွင် အသံဖမ်းစနစ် (Speech Recognition) မရရှိပါ။ စာရိုက်၍ ဖြေဆိုနိုင်ပါသည်။');
      return;
    }
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechNotice(
        'ဤ Browser တွင် အသံဖြင့် ဖြေဆိုခြင်း (Speech Recognition) မပံ့ပိုးပါ။ Desktop/Android Chrome သုံးပါ သို့မဟုတ် စာရိုက်၍ ဖြေဆိုပါ။'
      );
      return;
    }
    if (isListening) {
      stopAudioAndSpeech();
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = 'ja-JP';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onstart = () => setIsListening(true);
      rec.onresult = (event: any) => {
        const transcript = event?.results?.[0]?.[0]?.transcript || '';
        setUserInput(transcript);
        setSpeechNotice(`ဖမ်းယူရရှိသော အသံ: ${transcript}`);
        evaluateAnswer(transcript);
      };
      rec.onerror = (event: any) => {
        const err = event?.error;
        setSpeechNotice(
          err === 'not-allowed'
            ? 'Microphone ခွင့်ပြုချက်ကို Browser မှ ပိတ်ထားပါသည်။ စာရိုက်၍ ဖြေဆိုနိုင်ပါသည်။'
            : 'အသံဖမ်းယူရာတွင် အဆင်မပြေပါ။ ထပ်ကြိုးစားပါ သို့မဟုတ် စာရိုက်၍ ဖြေဆိုပါ။'
        );
        setIsListening(false);
      };
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
      rec.start();
    } catch {
      setSpeechNotice('အသံဖမ်းစနစ် စတင်၍ မရပါ။ စာရိုက်၍ ဖြေဆိုနိုင်ပါသည်။');
      setIsListening(false);
    }
  };

  const handlePlayExampleTts = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      emitAudioWarning(formatTtsErrorMessage('unsupported'));
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = 0.95;
    u.onerror = (e) => {
      if (e.error !== 'canceled' && e.error !== 'interrupted') {
        emitAudioWarning(formatTtsErrorMessage(e.error));
      }
    };
    window.speechSynthesis.speak(u);
  };

  const handleNext = () => {
    stopAudioAndSpeech();
    setFeedback(null);
    setUserInput('');
    setSpeechNotice(null);
    const nextIdx = currentIdx + 1;
    setCurrentIdx(nextIdx);
    if (nextIdx >= exercises.length && mode === 'weakness') {
      markDailyTaskDone('mistake_review');
    }
  };

  const weakestItems = getWeakestItems(weaknessStore, 8);
  const weakSections = getSectionWeaknessStats(weaknessStore);

  return (
    <div data-testid="active-recall-lab" className="space-y-5">
      <PaperCard padding="md" radius="2xl" className="space-y-4">
        <SectionHeader
          title="တက်ကြွ လေ့ကျင့်ခန်း (Active Recall · Context · Interleaving)"
          titleAs="h2"
          subtitle="ရွေးချယ်ဖြေဆိုမှုသာမက စာရိုက်ခြင်း/အသံထွက်ခြင်းဖြင့် ဝေါဟာရကို စာကြောင်းထဲတွင် အသစ်+အဟောင်း ရောနှော၍ လေ့ကျင့်ပြီး အားနည်းချက်များကို အလိုအလျောက် စုစည်းလေ့ကျင့်ပါ။"
          icon={<Shuffle className="w-4 h-4 text-primary" />}
          actions={
            onExit ? (
              <Button variant="secondary" size="xs" onClick={onExit}>
                <span className="font-myanmar leading-[1.68] py-0.5">နောက်သို့</span>
              </Button>
            ) : undefined
          }
        />

        {/* Level Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                data-testid={`recall-level-${lvl}`}
                onClick={() => setLevel(lvl)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border cursor-pointer transition ${
                  level === lvl
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-[var(--surface-subtle)] text-muted-foreground border-border hover:text-foreground'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <Button
              data-testid="recall-mode-interleaved"
              type="button"
              size="xs"
              variant={mode === 'interleaved' ? 'primary' : 'secondary'}
              onClick={() => setMode('interleaved')}
            >
              <span className="font-myanmar leading-[1.68] py-0.5">အဟောင်း+အသစ် ရောနှော</span>
            </Button>
            <Button
              data-testid="recall-mode-context"
              type="button"
              size="xs"
              variant={mode === 'context' ? 'primary' : 'secondary'}
              onClick={() => setMode('context')}
            >
              <span className="font-myanmar leading-[1.68] py-0.5">စာကြောင်းထဲက ဝေါဟာရ</span>
            </Button>
            <Button
              data-testid="recall-mode-weakness"
              type="button"
              size="xs"
              variant={mode === 'weakness' ? 'primary' : 'secondary'}
              onClick={() => setMode('weakness')}
            >
              <span className="font-myanmar leading-[1.68] py-0.5">
                အားနည်းချက် ({weakestItems.length})
              </span>
            </Button>
          </div>
        </div>
      </PaperCard>

      {/* Main Exercise Area */}
      {isLoading ? (
        <LoadingState label="လေ့ကျင့်ခန်းများ ပြင်ဆင်နေပါသည်..." className="min-h-[24vh]" />
      ) : exercises.length === 0 ? (
        <EmptyStateCard
          icon={<Target className="w-5 h-5" />}
          title="လေ့ကျင့်ခန်း မတွေ့ပါ"
          description="အခြား Level သို့မဟုတ် Mode တစ်ခုကို ရွေးချယ်ကြည့်ပါ။"
        />
      ) : isFinished ? (
        <PaperCard padding="lg" radius="2xl" className="text-center space-y-4">
          <CheckCircle2 className="w-10 h-10 text-[var(--tone-emerald-fg)] mx-auto" />
          <h3 className="text-lg font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
            လေ့ကျင့်ခန်း အပိုင်း ပြီးဆုံးပါပြီ။
          </h3>
          <div className="text-sm font-mono text-foreground">
            မှန်: <span className="text-[var(--tone-emerald-fg)] font-bold">{sessionStats.right}</span> · မှား:{' '}
            <span className="text-[var(--tone-rose-fg)] font-bold">{sessionStats.wrong}</span>
          </div>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => void loadSession(level, mode)}
              leftIcon={<RotateCcw className="w-4 h-4" />}
            >
              <span className="font-myanmar leading-[1.68] py-0.5">ထပ်မံလေ့ကျင့်မည်</span>
            </Button>
            {weakestItems.length > 0 && mode !== 'weakness' && (
              <Button
                type="button"
                variant="tint-amber"
                size="sm"
                onClick={() => setMode('weakness')}
              >
                <span className="font-myanmar leading-[1.68] py-0.5">
                  အားနည်းချက်များ ပြန်လေ့ကျင့်မည်
                </span>
              </Button>
            )}
          </div>
        </PaperCard>
      ) : activeEx ? (
        <PaperCard padding="md" radius="2xl" className="space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <StatusBadge
                tone={activeEx.isOld ? 'amber' : 'emerald'}
                size="xs"
                className="font-myanmar font-bold"
              >
                {activeEx.isOld ? 'ပြန်လေ့ကျင့် (OLD)' : 'အသစ် (NEW)'}
              </StatusBadge>
              <StatusBadge tone="neutral" size="xs" className="font-mono">
                {activeEx.level} · {activeEx.lessonId}
              </StatusBadge>
              <StatusBadge tone="indigo" size="xs" className="font-myanmar">
                {activeEx.kind === 'context_cloze'
                  ? 'စာကြောင်းကွက်လပ်'
                  : activeEx.kind === 'dialogue_speak'
                  ? 'စကားပြော'
                  : 'ဝေါဟာရ'}
              </StatusBadge>
            </div>
            <span className="text-xs font-mono text-muted-foreground">
              {currentIdx + 1} / {exercises.length}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-foreground font-myanmar leading-[1.68] py-0.5">
            {activeEx.promptMy}
          </p>

          {activeEx.contextSentence && (
            <div className="p-4 rounded-2xl bg-[var(--surface-subtle)] border border-border text-base sm:text-lg font-japanese text-foreground leading-relaxed">
              {activeEx.contextSentence}
            </div>
          )}

          <div className="p-3 rounded-xl bg-card border border-border space-y-0.5">
            {activeEx.meaningMy && (
              <div className="text-xs text-foreground font-myanmar leading-[1.68] py-0.5">
                {activeEx.meaningMy}
              </div>
            )}
            {activeEx.meaningEn && (
              <div className="text-[11px] text-muted-foreground">{activeEx.meaningEn}</div>
            )}
          </div>

          {/* Typing + Speaking Production Controls */}
          <div className="space-y-2.5">
            <input
              data-testid="recall-input"
              aria-label="Type Japanese answer (Kanji or Kana)"
              type="text"
              value={userInput}
              disabled={Boolean(feedback)}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !feedback) {
                  evaluateAnswer(userInput);
                }
              }}
              placeholder="ဂျပန်စာ (Kanji သို့ Kana) ရိုက်ထည့်ပါ..."
              className="w-full bg-[var(--surface-subtle)] border border-border rounded-xl px-3.5 py-2.5 text-sm font-japanese text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 disabled:opacity-70"
            />

            <div className="flex flex-wrap items-center gap-2">
              {!feedback ? (
                <>
                  <Button
                    data-testid="recall-check-btn"
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => evaluateAnswer(userInput)}
                    leftIcon={<CheckCircle2 className="w-4 h-4" />}
                  >
                    <span className="font-myanmar leading-[1.68] py-0.5">စစ်ဆေးမည်</span>
                  </Button>
                  <Button
                    data-testid="recall-speak-btn"
                    type="button"
                    variant={isListening ? 'urgent' : 'secondary'}
                    size="sm"
                    onClick={handleStartSpeak}
                    leftIcon={isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  >
                    <span className="font-myanmar leading-[1.68] py-0.5">
                      {isListening ? 'ရပ်မည်...' : 'အသံဖြင့် ဖြေမည်'}
                    </span>
                  </Button>
                </>
              ) : (
                <Button
                  data-testid="recall-next-btn"
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleNext}
                >
                  <span className="font-myanmar leading-[1.68] py-0.5">နောက်တစ်ခု</span>
                </Button>
              )}

              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => handlePlayExampleTts(activeEx.fullSentence)}
                leftIcon={<Volume2 className="w-4 h-4" />}
              >
                <span className="font-myanmar leading-[1.68] py-0.5">နားထောင်မည်</span>
              </Button>
            </div>

            {speechNotice && (
              <div className="text-[11px] text-[var(--tone-amber-fg)] font-myanmar leading-[1.68] py-0.5">
                {speechNotice}
              </div>
            )}
          </div>

          {/* Immediate Feedback Panel */}
          {feedback && (
            <div
              data-testid="recall-feedback"
              className={`p-4 rounded-2xl border space-y-2 ${
                feedback.isCorrect
                  ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)]'
                  : 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)]'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold font-myanmar leading-[1.68] py-0.5">
                {feedback.isCorrect ? (
                  <CheckCircle2 className="w-4 h-4 text-[var(--tone-emerald-fg)] shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-[var(--tone-rose-fg)] shrink-0" />
                )}
                <span
                  className={
                    feedback.isCorrect
                      ? 'text-[var(--tone-emerald-fg)]'
                      : 'text-[var(--tone-rose-fg)]'
                  }
                >
                  {feedback.messageMy}
                </span>
              </div>
              <div className="text-sm font-japanese text-foreground font-bold">
                အဖြေမှန်: {activeEx.targetAnswerJa}
                {activeEx.targetAnswerKana && activeEx.targetAnswerKana !== activeEx.targetAnswerJa
                  ? ` (${activeEx.targetAnswerKana})`
                  : ''}
              </div>
              <div className="text-xs font-japanese text-foreground leading-relaxed bg-card/80 p-2.5 rounded-xl border border-border">
                {activeEx.fullSentence}
              </div>
            </div>
          )}
        </PaperCard>
      ) : null}

      {/* Tracked Weakness Summary */}
      <PaperCard padding="md" radius="2xl" className="space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-xs font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
            <Target className="w-4 h-4 text-[var(--tone-rose-fg)]" />
            <span>အားနည်းချက် မှတ်တမ်း (Local Weakness Tracker)</span>
          </div>
          {weakestItems.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => {
                clearWeaknessStore();
                setWeaknessStore({});
              }}
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            >
              <span className="font-myanmar leading-[1.68] py-0.5">ရှင်းလင်းမည်</span>
            </Button>
          )}
        </div>

        {weakSections.length === 0 ? (
          <p className="text-xs text-muted-foreground font-myanmar leading-[1.68] py-0.5">
            မှတ်တမ်း မရှိသေးပါ။ အထက်ပါ လေ့ကျင့်ခန်းများ ဖြေဆိုလိုက်လျှင် အားနည်းသော အပိုင်းနှင့် စကားလုံးများကို အလိုအလျောက် စုစည်းပြပေးပါမည်။
          </p>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {weakSections.map((sec) => (
                <StatusBadge
                  key={sec.section}
                  tone={sec.accuracyPct < 70 ? 'rose' : sec.accuracyPct < 85 ? 'amber' : 'emerald'}
                  size="sm"
                  className="font-myanmar"
                >
                  {sec.labelMy}: {sec.accuracyPct}% (မှား {sec.wrong})
                </StatusBadge>
              ))}
            </div>
            {weakestItems.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {weakestItems.map((w) => (
                  <span
                    key={w.itemId}
                    className="px-2.5 py-1 rounded-xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] text-xs font-japanese text-[var(--tone-rose-fg)]"
                  >
                    {w.label} · မှား {w.wrongCount}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </PaperCard>
    </div>
  );
};
