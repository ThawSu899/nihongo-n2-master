import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Headphones, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { ContentLoader } from '../../data/content/content-loader';
import { LessonPack } from '../../domain/models/types';
import {
  DictationCheckResult,
  compareDictation,
  stripSpeakerPrefix,
} from '../../services/dictation-diff';
import { Button } from './ui/Button';
import { EmptyStateCard } from './ui/EmptyStateCard';
import { LoadingState } from './ui/LoadingState';
import { PaperCard } from './ui/PaperCard';
import { SectionHeader } from './ui/SectionHeader';
import { StatusBadge } from './ui/StatusBadge';
import {
  emitAudioWarning,
  formatAudioFileErrorMessage,
  formatTtsErrorMessage,
} from '../../services/audio-warning';

type JLPTLevel = 'N5' | 'N4' | 'N3' | 'N2';

interface DictationLine {
  id: string;
  speaker?: string;
  ja: string;
  kana?: string;
  en?: string;
  my?: string;
}

interface DictationLabProps {
  initialLevel?: JLPTLevel;
  isViewActive?: boolean;
  onExit?: () => void;
}

const LEVELS: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2'];
const SPEEDS = [0.75, 1.0, 1.25] as const;

export const DictationLab: React.FC<DictationLabProps> = ({
  initialLevel = 'N3',
  isViewActive = true,
  onExit,
}) => {
  const [level, setLevel] = useState<JLPTLevel>(initialLevel);
  const [packs, setPacks] = useState<LessonPack[]>([]);
  const [selectedPackId, setSelectedPackId] = useState<string>('');
  const [mode, setMode] = useState<'full' | 'sentence'>('sentence');
  const [turnIdx, setTurnIdx] = useState<number>(0);
  const [speed, setSpeed] = useState<number>(1.0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [audioStatus, setAudioStatus] = useState<string | null>(null);
  const [userInput, setUserInput] = useState<string>('');
  const [result, setResult] = useState<DictationCheckResult | null>(null);
  const [showKanaHint, setShowKanaHint] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.onerror = null;
      audioRef.current.onended = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (!isViewActive) {
      stopPlayback();
    }
  }, [isViewActive, stopPlayback]);

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, [stopPlayback]);

  useEffect(() => {
    let isCancelled = false;
    stopPlayback();
    setIsLoading(true);
    setResult(null);
    setUserInput('');
    setAudioStatus(null);

    ContentLoader.getPacksForLevel(level)
      .then((loaded) => {
        if (isCancelled) return;
        const sorted = [...loaded].sort((a, b) => a.id.localeCompare(b.id));
        setPacks(sorted);
        if (sorted[0]) setSelectedPackId(sorted[0].id);
        setTurnIdx(0);
      })
      .catch(() => {
        if (!isCancelled) setPacks([]);
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [level, stopPlayback]);

  const activePack = useMemo(
    () => packs.find((p) => p.id === selectedPackId) || packs[0] || null,
    [packs, selectedPackId]
  );

  const lines = useMemo<DictationLine[]>(() => {
    if (!activePack?.listening) return [];
    const { turns, transcript } = activePack.listening;
    if (Array.isArray(turns) && turns.length > 0) {
      return turns
        .map((t, idx) => ({
          id: `${activePack.id}-turn-${idx}`,
          speaker: t.speaker,
          ja: (t.ja || '').trim(),
          kana: t.kana,
          en: t.en,
          my: t.my || t.translationMy || t.myanmar,
        }))
        .filter((l) => l.ja.length > 0);
    }
    if (typeof transcript === 'string' && transcript.trim()) {
      return transcript
        .split('\n')
        .map((raw, idx) => ({
          id: `${activePack.id}-line-${idx}`,
          ja: stripSpeakerPrefix(raw),
        }))
        .filter((l) => l.ja.length > 0);
    }
    return [];
  }, [activePack]);

  const safeTurnIdx = Math.min(turnIdx, Math.max(0, lines.length - 1));
  const activeLine = lines[safeTurnIdx] || null;
  const fullTargetText = useMemo(() => lines.map((l) => l.ja).join('\n'), [lines]);
  const targetText = mode === 'full' ? fullTargetText : activeLine?.ja || '';
  const mp3Url =
    activePack?.listening?.audio?.kind === 'file' ? activePack.listening.audio.fileId : undefined;

  const speakTts = useCallback(
    (text: string, fallbackNotice?: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setIsPlaying(false);
        const msg = formatTtsErrorMessage('unsupported');
        setAudioStatus(msg);
        emitAudioWarning(msg);
        return;
      }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ja-JP';
      u.rate = speed;
      u.onstart = () => {
        setIsPlaying(true);
        if (fallbackNotice) setAudioStatus(fallbackNotice);
      };
      u.onend = () => setIsPlaying(false);
      u.onerror = (e) => {
        setIsPlaying(false);
        if (e.error !== 'canceled' && e.error !== 'interrupted') {
          const msg = formatTtsErrorMessage(e.error);
          setAudioStatus(msg);
          emitAudioWarning(msg);
        }
      };
      window.speechSynthesis.speak(u);
    },
    [speed]
  );

  const handlePlayLessonMp3 = useCallback(() => {
    stopPlayback();
    setAudioStatus(null);

    const fallbackText = fullTargetText || targetText;
    if (!mp3Url || typeof Audio === 'undefined') {
      emitAudioWarning(formatAudioFileErrorMessage('missing'));
      speakTts(fallbackText, 'MP3 ဖိုင် မတွေ့သဖြင့် Browser TTS ဖြင့် ဖွင့်နေပါသည်။');
      return;
    }

    let fellBack = false;
    const fallback = (reason: 'missing' | 'autoplay' = 'missing') => {
      if (fellBack) return;
      fellBack = true;
      emitAudioWarning(formatAudioFileErrorMessage(reason));
      speakTts(
        fallbackText,
        reason === 'autoplay'
          ? 'ဘရောက်ဇာက အသံအလိုအလျောက်ဖွင့်ခွင့် ပိတ်ထားသဖြင့် Browser TTS ဖြင့် ပြောင်းဖွင့်နေပါသည်။'
          : 'MP3 ဖွင့်မရသဖြင့် Browser TTS ဖြင့် ပြောင်းဖွင့်နေပါသည်။'
      );
    };

    try {
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const elem = audioRef.current;
      elem.src = mp3Url;
      elem.playbackRate = speed;
      elem.onended = () => {
        elem.onerror = null;
        elem.onended = null;
        setIsPlaying(false);
      };
      elem.onerror = () => fallback('missing');
      setIsPlaying(true);
      setAudioStatus(`MP3 ဖိုင် ဖွင့်နေပါသည် (${mp3Url}) · ${speed}x`);
      elem.play().catch((err: unknown) => {
        const isNotAllowed =
          err && typeof err === 'object' && 'name' in err && (err as { name?: string }).name === 'NotAllowedError';
        fallback(isNotAllowed ? 'autoplay' : 'missing');
      });
    } catch {
      fallback('missing');
    }
  }, [fullTargetText, mp3Url, speakTts, speed, stopPlayback, targetText]);

  const handlePlayActiveSentenceTts = useCallback(() => {
    stopPlayback();
    if (!activeLine?.ja) return;
    setAudioStatus(`ဝါကျ ${safeTurnIdx + 1} ကို TTS ဖြင့် ဖွင့်နေပါသည် (${speed}x)။`);
    speakTts(activeLine.ja);
  }, [activeLine, safeTurnIdx, speakTts, speed, stopPlayback]);

  const handleCheck = () => {
    setResult(compareDictation(userInput, targetText));
  };

  const handleReset = () => {
    setUserInput('');
    setResult(null);
    setShowKanaHint(false);
  };

  const handleChangePack = (nextId: string) => {
    stopPlayback();
    setSelectedPackId(nextId);
    setTurnIdx(0);
    setAudioStatus(null);
    handleReset();
  };

  const handleChangeTurn = (idx: number) => {
    stopPlayback();
    setTurnIdx(idx);
    setAudioStatus(null);
    handleReset();
  };

  return (
    <div data-testid="dictation-lab" className="space-y-5">
      <PaperCard padding="md" radius="2xl" className="space-y-4">
        <SectionHeader
          title="နားထောင်ပြီး ရိုက်လေ့ကျင့်ခန်း (Listen & Write)"
          titleAs="h2"
          subtitle="သင်ခန်းစာ Listening MP3 အသံဖိုင်ကို နားထောင်၍ ကြားရသည့်အတိုင်း ရိုက်ထည့်ပါ — Transcript နှင့် တိုက်ဆိုင်စစ်ဆေးပြီး ရမှတ်နှင့် မတူညီသော အပိုင်းများကို မြန်မာဘာသာဖြင့် ပြပေးပါမည်။"
          icon={<Headphones className="w-4 h-4 text-primary" />}
          actions={
            onExit ? (
              <Button variant="secondary" size="xs" onClick={onExit}>
                <span className="font-myanmar leading-[1.68] py-0.5">နောက်သို့</span>
              </Button>
            ) : undefined
          }
        />

        {/* Level Tabs & Lesson Selector */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-1.5 flex-wrap shrink-0">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                data-testid={`dictation-level-${lvl}`}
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

          <select
            data-testid="dictation-lesson-select"
            value={selectedPackId}
            onChange={(e) => handleChangePack(e.target.value)}
            aria-label="Select lesson for dictation"
            className="flex-1 min-w-0 bg-[var(--surface-subtle)] border border-border rounded-xl px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20"
          >
            {packs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id.toUpperCase()} — {p.titleMy || p.title}
              </option>
            ))}
          </select>
        </div>

        {/* Mode Toggle & Speed */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <Button
              type="button"
              size="xs"
              data-testid="dictation-mode-sentence"
              variant={mode === 'sentence' ? 'primary' : 'secondary'}
              onClick={() => {
                setMode('sentence');
                handleReset();
              }}
            >
              <span className="font-myanmar leading-[1.68] py-0.5">ဝါကျတစ်ကြောင်းချင်း</span>
            </Button>
            <Button
              type="button"
              size="xs"
              data-testid="dictation-mode-full"
              variant={mode === 'full' ? 'primary' : 'secondary'}
              onClick={() => {
                setMode('full');
                handleReset();
              }}
            >
              <span className="font-myanmar leading-[1.68] py-0.5">စကားပြောအပြည့် (MP3)</span>
            </Button>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5">
              အမြန်နှုန်း:
            </span>
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`px-2 py-1 rounded-lg text-[11px] font-mono border cursor-pointer ${
                  speed === s
                    ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] font-bold'
                    : 'bg-[var(--surface-subtle)] border-border text-muted-foreground'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </PaperCard>

      {isLoading ? (
        <LoadingState label="သင်ခန်းစာ အသံဖိုင်များ ဖတ်ယူနေပါသည်..." className="min-h-[24vh]" />
      ) : !activePack || lines.length === 0 ? (
        <EmptyStateCard
          icon={<Headphones className="w-5 h-5" />}
          title="ဤသင်ခန်းစာတွင် Listening Transcript မရှိပါ"
          description="အခြားသင်ခန်းစာတစ်ခုကို ရွေးချယ်ပြီး လေ့ကျင့်ပါ။"
        />
      ) : (
        <PaperCard padding="md" radius="2xl" className="space-y-4">
          {/* Sentence Selector in Sentence Mode */}
          {mode === 'sentence' && (
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                စာကြောင်း ရွေးချယ်ရန် ({safeTurnIdx + 1} / {lines.length})
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {lines.map((l, idx) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => handleChangeTurn(idx)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono border cursor-pointer ${
                      idx === safeTurnIdx
                        ? 'bg-primary text-primary-foreground border-primary font-bold'
                        : 'bg-[var(--surface-subtle)] border-border text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    #{idx + 1}
                    {l.speaker ? ` · ${l.speaker}` : ''}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Audio Controls */}
          <div className="p-4 rounded-2xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-[var(--tone-indigo-fg)] flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4" />
                  <span className="font-myanmar leading-[1.68] py-0.5">
                    {activePack.listening.titleMy || activePack.listening.title}
                  </span>
                </div>
                <div className="text-[11px] text-muted-foreground font-mono">
                  {mp3Url ? `Audio: ${mp3Url}` : 'Audio: Browser TTS fallback'}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  data-testid="dictation-play-mp3-btn"
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => (isPlaying ? stopPlayback() : handlePlayLessonMp3())}
                  leftIcon={isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                >
                  <span className="font-myanmar leading-[1.68] py-0.5">
                    {isPlaying ? 'ရပ်မည်' : 'သင်ခန်းစာ MP3 ဖွင့်မည်'}
                  </span>
                </Button>

                {mode === 'sentence' && activeLine && (
                  <Button
                    data-testid="dictation-play-sentence-btn"
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handlePlayActiveSentenceTts}
                    leftIcon={<Headphones className="w-3.5 h-3.5" />}
                  >
                    <span className="font-myanmar leading-[1.68] py-0.5">
                      ဤဝါကျတည်း (TTS)
                    </span>
                  </Button>
                )}
              </div>
            </div>

            {audioStatus && (
              <div className="text-[11px] text-[var(--tone-indigo-fg)] font-myanmar leading-[1.68] py-0.5">
                {audioStatus}
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label
                htmlFor="dictation-input"
                className="text-xs font-bold text-foreground font-myanmar leading-[1.68] py-0.5"
              >
                ကြားရသည့်အတိုင်း ရိုက်ထည့်ပါ (ဂျပန်စာ)
              </label>
              {mode === 'sentence' && activeLine?.kana && (
                <button
                  type="button"
                  onClick={() => setShowKanaHint((prev) => !prev)}
                  className="text-[11px] text-primary hover:underline cursor-pointer font-myanmar leading-[1.68] py-0.5"
                >
                  {showKanaHint ? 'Kana အရိပ်အမြွက် ဖျောက်မည်' : 'Kana အရိပ်အမြွက် ပြမည်'}
                </button>
              )}
            </div>

            {showKanaHint && mode === 'sentence' && activeLine?.kana && (
              <div className="p-2.5 rounded-xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] text-xs font-japanese text-[var(--tone-amber-fg)] leading-relaxed">
                {activeLine.kana}
              </div>
            )}

            <textarea
              id="dictation-input"
              data-testid="dictation-input"
              rows={mode === 'full' ? 5 : 3}
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="ဥပမာ — 佐々木さん、来月の新商品発表会に関する準備の進捗はどうですか。"
              className="w-full bg-[var(--surface-subtle)] border border-border rounded-2xl p-3.5 text-sm font-japanese text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-ring/20 leading-relaxed"
            />

            <div className="flex items-center gap-2 flex-wrap">
              <Button
                data-testid="dictation-check-btn"
                type="button"
                variant="primary"
                size="md"
                onClick={handleCheck}
                leftIcon={<CheckCircle2 className="w-4 h-4" />}
              >
                <span className="font-myanmar leading-[1.68] py-0.5">စစ်ဆေးမည် (Check)</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={handleReset}
                leftIcon={<RotateCcw className="w-4 h-4" />}
              >
                <span className="font-myanmar leading-[1.68] py-0.5">ရှင်းလင်းမည်</span>
              </Button>
            </div>
          </div>

          {/* Result & Burmese Diff Breakdown */}
          {result && (
            <div
              data-testid="dictation-result"
              className="space-y-4 pt-4 border-t border-border"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusBadge
                      tone={result.score >= 85 ? 'emerald' : result.score >= 60 ? 'amber' : 'rose'}
                      size="sm"
                      className="font-mono font-bold"
                    >
                      ရမှတ်: {result.score}%
                    </StatusBadge>
                    {result.isExact && (
                      <StatusBadge tone="emerald" size="xs" className="font-myanmar">
                        တိကျမှန်ကန်
                      </StatusBadge>
                    )}
                  </div>
                  <p className="text-xs text-foreground font-myanmar leading-[1.68] py-0.5">
                    {result.feedbackMy}
                  </p>
                </div>
              </div>

              {/* Diff Highlights */}
              {result.segments.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                    နှိုင်းယှဉ်ချက် (အစိမ်း=မှန်၊ အဝါ=လွတ်ကျန်၊ အနီ=ပို/မှားရိုက်)
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[var(--surface-subtle)] border border-border text-sm font-japanese leading-loose whitespace-pre-wrap break-words">
                    {result.segments.map((seg, idx) =>
                      seg.type === 'same' ? (
                        <span key={idx} className="text-[var(--tone-emerald-fg)]">
                          {seg.text}
                        </span>
                      ) : seg.type === 'missing' ? (
                        <mark
                          key={idx}
                          className="bg-[var(--tone-amber-bg)] text-[var(--tone-amber-fg)] px-0.5 rounded border border-[var(--tone-amber-border)]"
                        >
                          {seg.text}
                        </mark>
                      ) : (
                        <mark
                          key={idx}
                          className="bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)] px-0.5 rounded border border-[var(--tone-rose-border)] line-through"
                        >
                          {seg.text}
                        </mark>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Explicit Missing / Extra Word Lists in Burmese */}
              {(result.missingParts.length > 0 || result.extraParts.length > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] space-y-1">
                    <div className="font-bold text-[var(--tone-amber-fg)] font-myanmar leading-[1.68] py-0.5">
                      လွတ်ကျန်ခဲ့သော စာလုံးများ ({result.missingParts.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5 font-japanese text-foreground">
                      {result.missingParts.length === 0 ? (
                        <span className="font-myanmar text-muted-foreground">မရှိပါ</span>
                      ) : (
                        result.missingParts.map((w, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-card border border-[var(--tone-amber-border)]">
                            {w}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] space-y-1">
                    <div className="font-bold text-[var(--tone-rose-fg)] font-myanmar leading-[1.68] py-0.5">
                      ပို/မှားရိုက်ထားသော စာလုံးများ ({result.extraParts.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5 font-japanese text-foreground">
                      {result.extraParts.length === 0 ? (
                        <span className="font-myanmar text-muted-foreground">မရှိပါ</span>
                      ) : (
                        result.extraParts.map((w, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-card border border-[var(--tone-rose-border)]">
                            {w}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Original Transcript Answer */}
              <div className="p-3.5 rounded-xl bg-card border border-border space-y-1.5">
                <div className="text-[11px] font-bold text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                  မူရင်း Transcript အမှန်
                </div>
                <div className="text-sm font-japanese text-foreground whitespace-pre-wrap leading-relaxed">
                  {targetText}
                </div>
                {mode === 'sentence' && activeLine?.my && (
                  <div className="text-xs text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                    {activeLine.my}
                  </div>
                )}
              </div>
            </div>
          )}
        </PaperCard>
      )}
    </div>
  );
};
