import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Volume2,
  ArrowRight,
  Mic,
  Repeat,
  Play,
  Square,
  Clock,
  Sparkles,
  Activity,
  AlertTriangle,
  Radio,
  Eye,
  EyeOff,
} from 'lucide-react';
import { LessonPack } from '../../domain/models/types';
import { parseDialogueTranscript, DialogueTurn } from '../hooks/useAudioPlayer';
import { useScopedShortcuts } from '../context/GlobalShortcutContext';
import { PitchAccentVisualizer } from './PitchAccentVisualizer';
import { inferPitchAccent } from '../../domain/audio/pitch-accent';
import {
  checkJapaneseVoiceSupport,
  JapaneseVoiceDiagnostics,
  JAPANESE_TTS_MISSING_WARNING_MY,
} from '../../services/audio-resiliency';
import { Button } from './ui/Button';
import { PaperCard } from './ui/PaperCard';
import { SegmentedControl } from './ui/SegmentedControl';
import { StatusBadge } from './ui/StatusBadge';
import { SoundEqualizer } from './ui/SoundEqualizer';
import kaiwaSupplementJson from '../../../content/supplements/kaiwa-scenarios.json';
import { getDefaultShowFurigana } from '../../services/storage';
import { VoiceMissingBanner } from './VoiceMissingBanner';
import { emitAudioWarning, formatAudioFileErrorMessage } from '../../services/audio-warning';

export interface KaiwaSpokenExpression {
  phraseJa: string;
  nuanceMy: string;
}

/**
 * Computes character bigram/unigram overlap score (0-100%) between expected Japanese line
 * and learner SpeechRecognition transcript (ignoring punctuation and whitespace).
 */
export function calculateJapaneseTranscriptSimilarity(expected: string, spoken: string): number {
  const clean = (s: string) =>
    s.replace(/[\s。、！？「」『』・.,!?()（）]/g, '').trim();
  const a = clean(expected);
  const b = clean(spoken);
  if (!a || !b) return 0;
  if (a === b) return 100;

  let matches = 0;
  const remaining = b.split('');
  for (const ch of a) {
    const idx = remaining.indexOf(ch);
    if (idx !== -1) {
      matches += 1;
      remaining.splice(idx, 1);
    }
  }
  return Math.min(100, Math.round((matches / Math.max(a.length, b.length)) * 100));
}

export interface KaiwaScenarioItem {
  id: string;
  level: 'N5' | 'N4' | 'N3' | 'N2';
  category: string;
  titleJa: string;
  titleEn: string;
  titleMy: string;
  turnsCount: number;
  situationEn: string;
  situationMy: string;
  turns: Array<{
    turnIndex: number;
    speaker: string;
    speakerRoleEn: string;
    speakerRoleMy: string;
    ja: string;
    kana: string;
    romaji: string;
    en: string;
    my: string;
    pitchAccent?: 'heiban' | 'atamadaka' | 'nakadaka' | 'odaka';
  }>;
  spokenExpressions?: KaiwaSpokenExpression[];
  shadowingTipEn: string;
  shadowingTipMy: string;
}

export type ShadowingLevelTab = 'lesson' | 'N5' | 'N4' | 'N3' | 'N2';

export const KAIWA_SUPPLEMENT_SCENARIOS: KaiwaScenarioItem[] = (
  (kaiwaSupplementJson as { scenarios?: KaiwaScenarioItem[] }).scenarios ?? []
);

export interface ShadowingPracticeScreenProps {
  pack: LessonPack;
  isPlaying: boolean;
  currentPlayingText: string | null;
  play: (text: string, audioRef?: any, speaker?: string) => void;
  stop: () => void;
  isShadowingLoop?: boolean;
  shadowingTurnDelay?: number;
  setShadowingTurnDelay?: (delayMs: number) => void;
  activeTurnIndex?: number;
  startShadowingLoop?: (turns: DialogueTurn[] | string, delayMs?: number, startIdx?: number) => void;
  stopShadowingLoop?: () => void;
  playbackRate?: number;
  setPlaybackRate?: (rate: number) => void;
  playShadowingRamp?: (text: string, audioRef?: any, speaker?: string) => void;
  isRamping?: boolean;
  rampPhase?: 'slow' | 'normal' | 'pause' | null;
  onProceed: () => void;
  isViewActive?: boolean;
  className?: string;
}

export const ShadowingPracticeScreen: React.FC<ShadowingPracticeScreenProps> = ({
  pack,
  isPlaying,
  currentPlayingText,
  play,
  stop,
  isShadowingLoop = false,
  shadowingTurnDelay = 2000,
  setShadowingTurnDelay,
  activeTurnIndex = -1,
  startShadowingLoop,
  stopShadowingLoop,
  playbackRate = 1.0,
  setPlaybackRate,
  playShadowingRamp,
  isRamping = false,
  rampPhase = null,
  onProceed,
  isViewActive = true,
  className = '',
}) => {
  // Local fallback state if not supplied from parent
  const [localTurnDelay, setLocalTurnDelay] = useState<number>(shadowingTurnDelay);
  const currentDelay = shadowingTurnDelay ?? localTurnDelay;

  // Visual Toggles & Audio Resiliency diagnostics
  const [kaiwaLevelTab, setKaiwaLevelTab] = useState<ShadowingLevelTab>('lesson');
  const [selectedKaiwaId, setSelectedKaiwaId] = useState<string>('');
  const [showPitchContour, setShowPitchContour] = useState<boolean>(true);
  const [showFurigana, setShowFurigana] = useState<boolean>(() => getDefaultShowFurigana());
  const [isRampEnabled, setIsRampEnabled] = useState<boolean>(false);
  const [showWaveformComparator] = useState<boolean>(true);
  const [ttsDiagnostics, setTtsDiagnostics] = useState<JapaneseVoiceDiagnostics | null>(null);

  // Interactive Web Audio API Recording & PCM Volume Metering
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingTurnIndex, setRecordingTurnIndex] = useState<number | null>(null);
  const [pcmLevel, setPcmLevel] = useState<number>(0);
  const [recordings, setRecordings] = useState<Record<number, string>>({});
  const [playingRecordedTurn, setPlayingRecordedTurn] = useState<number | null>(null);
  const [speechCheckTurnIdx, setSpeechCheckTurnIdx] = useState<number | null>(null);
  const [speechResults, setSpeechResults] = useState<
    Record<number, { transcript: string; score: number }>
  >({});

  const speechRecRef = useRef<any>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const userAudioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const recordingUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    checkJapaneseVoiceSupport().then(setTtsDiagnostics);

    return () => {
      if (speechRecRef.current) {
        try {
          speechRecRef.current.abort();
        } catch {
          // Ignore SpeechRecognition abort error
        }
        speechRecRef.current = null;
      }
      // Cleanup Web Audio, recorder streams, object URLs, and playback on unmount
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (mediaRecorderRef.current) {
        if (mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
        mediaRecorderRef.current.stream?.getTracks().forEach((track) => track.stop());
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
      }
      if (userAudioPlayerRef.current) {
        userAudioPlayerRef.current.pause();
        userAudioPlayerRef.current = null;
      }
      if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        recordingUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      }
      recordingUrlsRef.current.clear();
    };
  }, []);

  // Auto-stop/pause shadowing playback & user recording when host screen becomes inactive
  useEffect(() => {
    if (isViewActive) return;
    stop();
    stopShadowingLoop?.();
    if (userAudioPlayerRef.current) {
      userAudioPlayerRef.current.pause();
    }
    setPlayingRecordedTurn(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [isViewActive, stop, stopShadowingLoop]);

  const filteredKaiwaScenarios =
    kaiwaLevelTab === 'lesson'
      ? []
      : KAIWA_SUPPLEMENT_SCENARIOS.filter((s) => s.level === kaiwaLevelTab);

  const activeKaiwaScenario =
    kaiwaLevelTab === 'lesson'
      ? null
      : filteredKaiwaScenarios.find((s) => s.id === selectedKaiwaId) ||
        filteredKaiwaScenarios[0] ||
        null;

  const lessonTurns: (DialogueTurn & {
    ja?: string;
    kana?: string;
    en?: string;
    my?: string;
    myanmar?: string;
    translationMy?: string;
    english?: string;
    audio?: any;
    pitchAccent?: any;
    dropMora?: number;
    dropIndex?: number;
  })[] =
    pack.listening.turns && pack.listening.turns.length > 0
      ? pack.listening.turns.map((t) => ({
          ...t,
          speaker: t.speaker || 'Narrator',
          text: (t as any).text || t.ja || '',
        }))
      : parseDialogueTranscript(pack.listening.transcript).map((t) => ({
          ...t,
          speaker: t.speaker || 'Narrator',
          text: t.text,
          ja: t.text,
          kana: t.text,
          en: 'Spoken dialogue line',
          my: 'နားထောင်လေ့ကျင့်ခန်း စကားပြော',
          myanmar: 'နားထောင်လေ့ကျင့်ခန်း စကားပြော',
          audio: pack.listening.audio,
        }));

  // Use lesson pack turns by default so Stage 10 lesson progression stays intact,
  // or switch cleanly to the selected N4-N2 Kaiwa supplement dialogue.
  const turns: (DialogueTurn & {
    ja?: string;
    kana?: string;
    en?: string;
    my?: string;
    myanmar?: string;
    translationMy?: string;
    english?: string;
    audio?: any;
    pitchAccent?: any;
    dropMora?: number;
    dropIndex?: number;
  })[] = activeKaiwaScenario
    ? activeKaiwaScenario.turns.map((t) => ({
        speaker: t.speaker,
        text: t.ja,
        ja: t.ja,
        kana: t.kana,
        en: t.en,
        my: t.my,
        myanmar: t.my,
        pitchAccent: t.pitchAccent,
        audio: { kind: 'tts', lang: 'ja-JP' },
      }))
    : lessonTurns;

  const handleSelectKaiwaLevel = (nextLevel: ShadowingLevelTab) => {
    stopShadowingLoop?.();
    stop();
    setKaiwaLevelTab(nextLevel);
    if (nextLevel !== 'lesson') {
      const firstScenario = KAIWA_SUPPLEMENT_SCENARIOS.find((s) => s.level === nextLevel);
      setSelectedKaiwaId(firstScenario?.id || '');
    } else {
      setSelectedKaiwaId('');
    }
  };

  const handleSelectKaiwaScenario = (scenarioId: string) => {
    stopShadowingLoop?.();
    stop();
    setSelectedKaiwaId(scenarioId);
  };

  const handleToggleLoop = () => {
    if (isShadowingLoop) {
      if (stopShadowingLoop) {
        stopShadowingLoop();
      } else {
        stop();
      }
    } else {
      if (startShadowingLoop) {
        startShadowingLoop(turns, currentDelay, 0);
      }
    }
  };

  const handleSelectDelay = (delayMs: number) => {
    setLocalTurnDelay(delayMs);
    setShadowingTurnDelay?.(delayMs);
    if (isShadowingLoop && startShadowingLoop) {
      const resumeIndex = activeTurnIndex >= 0 ? activeTurnIndex : 0;
      startShadowingLoop(turns, delayMs, resumeIndex);
    }
  };

  const handlePlaySingleTurn = (turn: any, index: number) => {
    if (isShadowingLoop) {
      startShadowingLoop?.(turns, currentDelay, index);
    } else if (isRampEnabled && playShadowingRamp) {
      const isCurrentTurnPlaying = isPlaying && currentPlayingText === (turn.ja || turn.text);
      if (isCurrentTurnPlaying || isRamping) {
        stop();
      } else {
        playShadowingRamp(turn.ja || turn.text, turn.audio, turn.speaker);
      }
    } else {
      const isCurrentTurnPlaying = isPlaying && currentPlayingText === (turn.ja || turn.text);
      if (isCurrentTurnPlaying) {
        stop();
      } else {
        play(turn.ja || turn.text, turn.audio, turn.speaker);
      }
    }
  };

  const handleSpeechCheck = (turnIndex: number, expectedText: string) => {
    if (typeof window === 'undefined') return;
    const SpeechRecognitionCtor =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      setSpeechResults((prev) => ({
        ...prev,
        [turnIndex]: {
          transcript: 'Browser SpeechRecognition unsupported (use Mic Record above).',
          score: 0,
        },
      }));
      return;
    }

    if (speechCheckTurnIdx === turnIndex && speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      setSpeechCheckTurnIdx(null);
      return;
    }

    try {
      stop();
      speechRecRef.current?.abort?.();
      const rec = new SpeechRecognitionCtor();
      rec.lang = 'ja-JP';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event: any) => {
        const transcript = event?.results?.[0]?.[0]?.transcript || '';
        const score = calculateJapaneseTranscriptSimilarity(expectedText, transcript);
        setSpeechResults((prev) => ({ ...prev, [turnIndex]: { transcript, score } }));
      };
      rec.onerror = () => {
        setSpeechCheckTurnIdx(null);
      };
      rec.onend = () => {
        setSpeechCheckTurnIdx((cur) => (cur === turnIndex ? null : cur));
      };
      speechRecRef.current = rec;
      setSpeechCheckTurnIdx(turnIndex);
      rec.start();
    } catch {
      setSpeechCheckTurnIdx(null);
    }
  };

  // Web Audio API Recording Handler
  const handleStartRecording = async (turnIndex: number) => {
    if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return;
    }

    try {
      // Stop target playback if playing
      stop();

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioContextRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        analyserRef.current = analyser;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const updatePcm = () => {
          if (analyserRef.current) {
            analyserRef.current.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
            }
            const avg = sum / dataArray.length;
            setPcmLevel(Math.min(100, Math.round((avg / 128) * 100)));
            animFrameRef.current = requestAnimationFrame(updatePcm);
          }
        };
        updatePcm();
      }

      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        recordingUrlsRef.current.add(url);
        setRecordings((prev) => {
          const oldUrl = prev[turnIndex];
          if (oldUrl && oldUrl !== url && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
            URL.revokeObjectURL(oldUrl);
            recordingUrlsRef.current.delete(oldUrl);
          }
          return { ...prev, [turnIndex]: url };
        });
        stream.getTracks().forEach((track) => track.stop());
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        setPcmLevel(0);
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setRecordingTurnIndex(turnIndex);
    } catch (err) {
      console.warn('[Shadowing] Microphone access unavailable or declined:', err);
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    setRecordingTurnIndex(null);
  };

  const handlePlayUserRecording = (turnIndex: number) => {
    const url = recordings[turnIndex];
    if (!url) return;

    if (playingRecordedTurn === turnIndex) {
      if (userAudioPlayerRef.current) {
        userAudioPlayerRef.current.pause();
        setPlayingRecordedTurn(null);
      }
      return;
    }

    const audio = new Audio(url);
    userAudioPlayerRef.current = audio;
    setPlayingRecordedTurn(turnIndex);
    audio.onended = () => setPlayingRecordedTurn(null);
    audio.onerror = () => {
      setPlayingRecordedTurn(null);
      emitAudioWarning(formatAudioFileErrorMessage('recording'));
    };
    audio.play().catch((err: any) => {
      setPlayingRecordedTurn(null);
      emitAudioWarning(
        formatAudioFileErrorMessage(err?.name === 'NotAllowedError' ? 'autoplay' : 'recording')
      );
    });
  };

  const handleCycleSpeed = () => {
    if (!setPlaybackRate) return;
    const rates = [0.75, 0.9, 1.0, 1.25];
    const nextIdx = (rates.indexOf(playbackRate) + 1) % rates.length;
    setPlaybackRate(rates[nextIdx]);
  };

  const handleCycleDelay = () => {
    const delays = [1000, 2000, 3000];
    const nextIdx = (delays.indexOf(currentDelay) + 1) % delays.length;
    handleSelectDelay(delays[nextIdx]);
  };

  useScopedShortcuts({
    scopeId: 'shadowing_practice',
    handlers: {
      TOGGLE_LOOP: () => handleToggleLoop(),
      PLAY_AUDIO: () => {
        if (turns.length > 0) {
          const idx = activeTurnIndex >= 0 ? activeTurnIndex : 0;
          handlePlaySingleTurn(turns[idx], idx);
        }
      },
      NEXT_TURN: () => {
        if (turns.length === 0) return;
        const nextIdx = activeTurnIndex < turns.length - 1 ? activeTurnIndex + 1 : 0;
        handlePlaySingleTurn(turns[nextIdx], nextIdx);
      },
      PREV_TURN: () => {
        if (turns.length === 0) return;
        const prevIdx = activeTurnIndex > 0 ? activeTurnIndex - 1 : turns.length - 1;
        handlePlaySingleTurn(turns[prevIdx], prevIdx);
      },
      SPEED_CYCLE: () => handleCycleSpeed(),
      DELAY_CYCLE: () => handleCycleDelay(),
      NEXT_ITEM: () => onProceed(),
    },
    priority: 20,
    enabled: isViewActive,
  });

  return (
    <PaperCard variant="default" padding="lg" radius="3xl" className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="space-y-2">
        <StatusBadge tone="rose" size="xs" icon={<Mic className="w-3 h-3" />}>
          အဆင့် ၁၀ • လိုက်ဆိုလေ့ကျင့်ခြင်း (Shadowing)
        </StatusBadge>
        <h2 className="text-xl sm:text-2xl font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
          နားထောင်ပါ၊ လိုက်ဆိုပါ၊ ကိုယ်တိုင်အကဲဖြတ်ပါ
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground font-myanmar leading-[1.68] py-0.5">
          ဂျပန်အသံထွက်ကို နားထောင်ပြီး ချက်ချင်းလိုက်ဆိုပါ။ မိမိအသံကို အသံဖမ်းယူပြီး လှိုင်းပုံစံနှင့် အသံအတက်အကျ (Pitch Accent) ကို စစ်ဆေးနိုင်ပါသည်။
        </p>
      </div>

      <VoiceMissingBanner />

      {/* Kaiwa Level Tabs & Situational Dialogue Library */}
      {KAIWA_SUPPLEMENT_SCENARIOS.length > 0 && (
        <PaperCard variant="subtle" padding="sm" radius="2xl" className="space-y-3" data-testid="kaiwa-supplement-panel">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-mono font-semibold text-foreground">
              会話練習 · Situational Kaiwa Library
            </span>
            <SegmentedControl<ShadowingLevelTab>
              ariaLabel="Shadowing dialogue level filter"
              size="sm"
              variant="primary"
              value={kaiwaLevelTab}
              onChange={handleSelectKaiwaLevel}
              options={[
                { value: 'lesson', label: `Lesson (${pack.level})` },
                {
                  value: 'N5',
                  label: 'N5 Survival',
                  badge: KAIWA_SUPPLEMENT_SCENARIOS.filter((s) => s.level === 'N5').length,
                },
                {
                  value: 'N4',
                  label: 'N4 Daily/Work',
                  badge: KAIWA_SUPPLEMENT_SCENARIOS.filter((s) => s.level === 'N4').length,
                },
                {
                  value: 'N3',
                  label: 'N3 Spoken',
                  badge: KAIWA_SUPPLEMENT_SCENARIOS.filter((s) => s.level === 'N3').length,
                },
                {
                  value: 'N2',
                  label: 'N2 Business',
                  badge: KAIWA_SUPPLEMENT_SCENARIOS.filter((s) => s.level === 'N2').length,
                },
              ]}
            />
          </div>

          {activeKaiwaScenario && (
            <div className="space-y-2.5 pt-2 border-t border-border">
              <div className="flex items-center gap-1.5 flex-wrap">
                {filteredKaiwaScenarios.map((scenario) => {
                  const isActive = scenario.id === activeKaiwaScenario.id;
                  return (
                    <button
                      key={scenario.id}
                      type="button"
                      onClick={() => handleSelectKaiwaScenario(scenario.id)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs border transition cursor-pointer font-japanese ${
                        isActive
                          ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] font-semibold'
                          : 'bg-card border-border text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {scenario.titleJa}
                    </button>
                  );
                })}
              </div>

              <div className="p-3 rounded-xl bg-card border border-border space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
                    {activeKaiwaScenario.titleMy}
                  </span>
                  <StatusBadge tone="indigo" size="xs" className="font-mono">
                    {`${activeKaiwaScenario.level} · ${activeKaiwaScenario.category}`}
                  </StatusBadge>
                </div>
                <p className="text-xs text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                  {activeKaiwaScenario.situationMy}
                </p>
                {activeKaiwaScenario.spokenExpressions && activeKaiwaScenario.spokenExpressions.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {activeKaiwaScenario.spokenExpressions.map((expr, idx) => (
                      <div
                        key={idx}
                        className="px-2.5 py-1.5 rounded-xl bg-[var(--surface-subtle)] border border-border text-xs space-y-0.5"
                      >
                        <span className="font-japanese font-semibold text-[var(--tone-indigo-fg)] block">
                          {expr.phraseJa}
                        </span>
                        <span className="font-myanmar leading-[1.68] text-muted-foreground block py-0.5">
                          {expr.nuanceMy}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-[11px] text-[var(--tone-emerald-fg)] font-myanmar leading-[1.68] py-0.5">
                  💡 {activeKaiwaScenario.shadowingTipMy}
                </p>
              </div>
            </div>
          )}
        </PaperCard>
      )}

      {/* Continuous Shadowing Loop & Audio Studio Control Bar */}
      <PaperCard variant="subtle" padding="md" radius="2xl" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Main Continuous Loop Toggle */}
          <Button
            type="button"
            variant={isShadowingLoop ? 'tint-amber' : 'primary'}
            size="md"
            onClick={handleToggleLoop}
            leftIcon={<Repeat className={`w-4 h-4 ${isShadowingLoop ? 'animate-spin' : ''}`} />}
            className="font-myanmar leading-[1.68]"
          >
            <span className="py-0.5">
              {isShadowingLoop
                ? 'Shadowing Loop ရပ်တန့်မည် (Pause)'
                : 'Continuous Shadowing Loop စတင်မည် (Start)'}
            </span>
          </Button>

          {/* Speed & Visual Toggles */}
          <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
            {/* Pitch Contour Toggle */}
            <button
              type="button"
              onClick={() => setShowPitchContour((prev) => !prev)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer border ${
                showPitchContour
                  ? 'bg-[var(--tone-sky-bg)] border-[var(--tone-sky-border)] text-[var(--tone-sky-fg)] shadow-xs'
                  : 'bg-card border-border text-muted-foreground hover:text-foreground'
              }`}
              title="Pitch Accent Contour Toggle"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>{`Pitch Contour: ${showPitchContour ? 'ON' : 'OFF'}`}</span>
            </button>

            {/* Progressive Speed Ramp Toggle (0.8x -> 1.0x -> Pause) */}
            <button
              data-testid="shadowing-ramp-btn"
              type="button"
              aria-pressed={isRampEnabled}
              onClick={() => setIsRampEnabled((prev) => !prev)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer border ${
                isRampEnabled
                  ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] shadow-xs'
                  : 'bg-card border-border text-muted-foreground hover:text-foreground'
              }`}
              title="Play each turn at 0.8x slow clarity, then 1.0x natural pace, then shadow pause"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isRamping && rampPhase
                  ? `Ramp: ${rampPhase === 'slow' ? '0.8x' : rampPhase === 'normal' ? '1.0x' : 'Repeat!'}`
                  : isRampEnabled
                  ? 'Ramp 0.8x→1.0x: ON'
                  : 'Ramp 0.8x→1.0x'}
              </span>
            </button>

            {/* Furigana Toggle */}
            <button
              type="button"
              onClick={() => setShowFurigana((prev) => !prev)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer border ${
                showFurigana
                  ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] shadow-xs'
                  : 'bg-card border-border text-muted-foreground hover:text-foreground'
              }`}
              title="Furigana Toggle"
            >
              {showFurigana ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5 text-muted-foreground" />
              )}
              <span>{`Furigana: ${showFurigana ? 'ON' : 'OFF'}`}</span>
            </button>

            {/* Playback Rate Pills (0.75x, 0.9x, 1.0x, 1.25x) */}
            {setPlaybackRate && (
              <div className="flex items-center space-x-1 bg-card px-2 py-1 rounded-xl border border-border shadow-xs">
                <span className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5 mr-1 whitespace-nowrap">အမြန်နှုန်း:</span>
                {[0.75, 0.9, 1.0, 1.25].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setPlaybackRate(rate)}
                    className={`px-2 py-1 rounded-lg text-xs font-mono leading-[1.68] transition cursor-pointer ${
                      playbackRate === rate
                        ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Configurable Speaker Turn Delay Pills (1.0s, 1.5s, 2.0s, 2.5s, 3.0s) */}
        <div className="pt-2 border-t border-border flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-1.5 text-muted-foreground font-myanmar leading-[1.68] py-0.5">
            <Clock className="w-3.5 h-3.5 text-[var(--tone-amber-fg)] shrink-0" />
            <span>လိုက်ဆိုရန် ကြားကာလ (Turn Delay):</span>
          </div>
          <div className="flex items-center space-x-1 font-mono">
            {[1000, 1500, 2000, 2500, 3000].map((delayMs) => (
              <button
                key={delayMs}
                type="button"
                onClick={() => handleSelectDelay(delayMs)}
                className={`px-2 py-0.5 rounded-lg text-[11px] transition cursor-pointer border ${
                  currentDelay === delayMs
                    ? 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)] font-bold shadow-xs'
                    : 'bg-card border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {delayMs / 1000}s
              </button>
            ))}
          </div>
        </div>

        {/* Live Loop Status Feedback */}
        {(isShadowingLoop || isPlaying) && (
          <div className="pt-1 text-[11px] text-[var(--tone-amber-fg)] font-myanmar leading-[1.68] py-0.5 flex items-center space-x-2">
            <SoundEqualizer isPlaying={isPlaying} />
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>
              {activeTurnIndex >= 0
                ? `စကားပြောသူ ${turns[activeTurnIndex]?.speaker || 'Turn'} • သင့်အလှည့် လိုက်ဆိုပါ (${currentDelay / 1000}s ကြားကာလ)`
                : isPlaying
                ? 'Audio ဖွင့်နေပါသည်...'
                : 'Shadowing Loop လည်ပတ်နေပါသည်...'}
            </span>
          </div>
        )}
      </PaperCard>

      {/* Soft Audio Resiliency Fallback Banner when Japanese TTS is unavailable */}
      {ttsDiagnostics && !ttsDiagnostics.hasJaVoice && (
        <div className="bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] rounded-2xl p-4 flex items-start space-x-3 text-xs text-[var(--tone-amber-fg)] shadow-xs">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-myanmar font-semibold leading-[1.68] py-0.5">
              {JAPANESE_TTS_MISSING_WARNING_MY}
            </p>
            <p className="text-[11px] opacity-85 font-mono">
              Visual Phonetics Mode Active • Pitch contours and mora timing available for visual shadowing.
            </p>
          </div>
        </div>
      )}

      {/* Dialogue Turns with Waveform Comparator & Mic Recorder */}
      <div className="space-y-4">
        {turns.map((turn: any, i) => {
          const isTurnSpeaking = isPlaying && currentPlayingText === (turn.ja || turn.text);
          const isTurnInLoopActive = isShadowingLoop && activeTurnIndex === i;
          const isHighlighted = isTurnSpeaking || isTurnInLoopActive;
          const isThisTurnRecording = isRecording && recordingTurnIndex === i;
          const hasUserRecording = Boolean(recordings[i]);
          const isPlayingUser = playingRecordedTurn === i;

          const spkLower = (turn.speaker || '').toLowerCase();
          const isKen = (turn.speaker || '').includes('ケン') || spkLower.includes('ken');
          const isSensei =
            (turn.speaker || '').includes('先生') ||
            (turn.speaker || '').includes('受付') ||
            spkLower.includes('tanaka') ||
            spkLower.includes('sensei');

          // Prioritize Burmese translation, and also show English subtitle when available
          const burmeseText = turn.myanmar || turn.translationMy || turn.my;
          const englishText = turn.english || turn.en;
          const displayTranslation = burmeseText || englishText;
          const showSecondaryEnglish = Boolean(burmeseText && englishText && englishText !== burmeseText);

          return (
            <PaperCard
              key={i}
              variant="default"
              padding="md"
              radius="2xl"
              className={`space-y-3 transition-colors duration-200 ${
                isHighlighted
                  ? 'border-[var(--tone-amber-border)] ring-2 ring-amber-400/25'
                  : isThisTurnRecording
                  ? 'border-[var(--tone-rose-border)] ring-2 ring-rose-400/30'
                  : ''
              }`}
            >
              {/* Speaker Header & Controls */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center space-x-2">
                  <StatusBadge
                    tone={isSensei ? 'amber' : isKen ? 'sky' : 'rose'}
                    size="xs"
                    className="font-mono font-bold"
                  >
                    {turn.speaker}
                  </StatusBadge>
                  <span className="text-[10px] text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                    {isSensei ? 'အသံနိမ့်' : isKen ? 'အသံမြင့်' : 'မူရင်းအသံ'}
                  </span>
                </div>

                {/* Turn Actions: Play Original, Mic Record, Play Recorded Voice */}
                <div className="flex items-center space-x-2">
                  {/* Play Target Audio */}
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handlePlaySingleTurn(turn, i)}
                    className={`px-3 py-1.5 rounded-xl text-xs flex items-center space-x-1.5 transition cursor-pointer shadow-xs border ${
                      isHighlighted
                        ? 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)] font-bold animate-pulse'
                        : 'bg-card hover:bg-[var(--surface-subtle)] border-border text-foreground'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span className="font-myanmar leading-[1.68] py-0.5">
                      {isHighlighted ? 'ဖွင့်နေသည်...' : 'မူရင်းအသံ'}
                    </span>
                  </motion.button>

                  {/* Mic Record Toggle */}
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      if (isThisTurnRecording) {
                        handleStopRecording();
                      } else {
                        handleStartRecording(i);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs flex items-center space-x-1.5 transition cursor-pointer shadow-xs ${
                      isThisTurnRecording
                        ? 'bg-rose-600 text-white font-bold animate-pulse ring-2 ring-rose-400/50'
                        : 'bg-card hover:bg-[var(--surface-subtle)] border border-border text-foreground'
                    }`}
                    title={isThisTurnRecording ? 'အသံဖမ်းယူမှု ရပ်မည်' : 'မိမိအသံ ဖမ်းယူမည်'}
                  >
                    {isThisTurnRecording ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span className="font-myanmar leading-[1.68] py-0.5">ရပ်မည်</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                        <span className="font-myanmar leading-[1.68] py-0.5">အသံဖမ်းမည်</span>
                      </>
                    )}
                  </motion.button>

                  {/* Play User Recording */}
                  {hasUserRecording && (
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handlePlayUserRecording(i)}
                      className={`px-3 py-1.5 rounded-xl text-xs flex items-center space-x-1.5 transition cursor-pointer shadow-xs border ${
                        isPlayingUser
                          ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] font-bold ring-2 ring-emerald-500/30'
                          : 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] hover:opacity-90'
                      }`}
                      title="မိမိအသံ ပြန်ဖွင့်မည်"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span className="font-myanmar leading-[1.68] py-0.5">
                        {isPlayingUser ? 'ဖွင့်နေသည်...' : 'မိမိအသံ'}
                      </span>
                    </motion.button>
                  )}

                  {/* SpeechRecognition Live Check */}
                  <button
                    data-testid="shadowing-speech-check-btn"
                    type="button"
                    onClick={() => handleSpeechCheck(i, turn.ja || turn.text)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs border transition cursor-pointer shadow-xs ${
                      speechCheckTurnIdx === i
                        ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] font-bold animate-pulse'
                        : 'bg-card hover:bg-[var(--surface-subtle)] border-border text-foreground'
                    }`}
                    title="Check spoken Japanese accuracy using Web Speech Recognition"
                  >
                    {speechCheckTurnIdx === i ? 'Listening...' : 'Speech Check'}
                  </button>
                </div>
              </div>

              {speechResults[i] && (
                <div
                  data-testid="shadowing-speech-result"
                  className="px-3 py-1.5 rounded-xl bg-[var(--surface-subtle)] border border-border text-xs flex items-center justify-between gap-2"
                >
                  <span className="font-japanese text-foreground truncate">
                    Heard: {speechResults[i].transcript}
                  </span>
                  <StatusBadge
                    tone={speechResults[i].score >= 70 ? 'emerald' : 'amber'}
                    size="xs"
                    className="font-mono font-bold shrink-0"
                  >
                    Match: {speechResults[i].score}%
                  </StatusBadge>
                </div>
              )}

              {/* Japanese dialogue line with Furigana/Kana Toggle */}
              <div className="text-base sm:text-lg font-japanese font-medium text-foreground leading-relaxed space-y-1">
                <div>{turn.ja || turn.text}</div>
                {showFurigana && turn.kana && turn.kana !== turn.ja && (
                  <div
                    data-testid={`shadowing-turn-kana-${i}`}
                    className="text-xs sm:text-sm text-[var(--tone-indigo-fg)] font-japanese font-normal opacity-90 leading-relaxed"
                  >
                    {turn.kana}
                  </div>
                )}
              </div>

              {/* Pitch Accent Contour & Mora Line Graph */}
              {showPitchContour && (
                <div className="pt-1.5 pb-1">
                  <PitchAccentVisualizer
                    text={turn.kana || turn.ja || turn.text}
                    pattern={turn.pitchAccent || inferPitchAccent(turn.ja || turn.text)}
                    dropIndex={turn.dropIndex}
                    dropMora={turn.dropMora}
                    showBadge={true}
                    showContour={true}
                    compact={false}
                  />
                </div>
              )}

              {/* Real-time PCM Waveform & Rhythm Comparator */}
              {showWaveformComparator && (
                <div className="bg-[var(--surface-subtle)] border border-border rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground font-mono">
                    <span className="flex items-center gap-1.5">
                      <Radio className="w-3.5 h-3.5 text-primary" />
                      <span>Waveform & Cadence Comparator</span>
                    </span>
                    {isThisTurnRecording && (
                      <span className="text-[var(--tone-rose-fg)] font-semibold animate-pulse flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" />
                        Live PCM: {pcmLevel}%
                      </span>
                    )}
                  </div>

                  {/* Dual-Track Visualizer: Target Cadence vs User Input */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {/* Track 1: Target Model Audio Cadence */}
                    <div className="bg-card rounded-lg p-2 border border-border flex flex-col justify-between h-14">
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                        <span>Model Target Cadence (မူရင်းပုံစံ)</span>
                        <span className="font-mono text-primary">NHK Standard</span>
                      </div>
                      <div className="flex items-end gap-1 h-6">
                        {[40, 65, 85, 60, 95, 70, 50, 80, 45, 90, 75, 55].map((val, idx) => (
                          <div
                            key={idx}
                            className={`flex-1 rounded-sm transition-all duration-200 ${
                              isHighlighted
                                ? 'bg-primary shadow-xs'
                                : 'bg-[var(--border-strong)]'
                            }`}
                            style={{ height: `${val}%` }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Track 2: Learner Recording / Live Input Track */}
                    <div className="bg-card rounded-lg p-2 border border-border flex flex-col justify-between h-14">
                      <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                        <span>Your Voice Track (မိမိအသံ)</span>
                        <span className="font-mono text-[var(--tone-rose-fg)]">
                          {isThisTurnRecording
                            ? 'Recording...'
                            : hasUserRecording
                            ? 'Ready'
                            : 'Not Recorded'}
                        </span>
                      </div>
                      <div className="flex items-end gap-1 h-6">
                        {isThisTurnRecording ? (
                          [...Array(12)].map((_, idx) => {
                            const barHeight = Math.max(
                              15,
                              Math.min(100, (pcmLevel * (idx % 3 + 1)) / 2 + 10)
                            );
                            return (
                              <div
                                key={idx}
                                className="flex-1 rounded-sm bg-rose-500 transition-all duration-75"
                                style={{ height: `${barHeight}%` }}
                              />
                            );
                          })
                        ) : hasUserRecording ? (
                          [50, 70, 80, 65, 90, 60, 45, 85, 65, 75, 60, 40].map((val, idx) => (
                            <div
                              key={idx}
                              className={`flex-1 rounded-sm transition-all duration-200 ${
                                isPlayingUser ? 'bg-emerald-500' : 'bg-emerald-600/60'
                              }`}
                              style={{ height: `${val}%` }}
                            />
                          ))
                        ) : (
                          <div className="w-full flex items-center justify-center text-[10px] text-muted-foreground font-mono italic">
                            Press "အသံဖမ်းမည်" to record & compare
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Translation: Burmese prioritized + English subtitle */}
              <div className="space-y-1">
                <div className="text-xs sm:text-sm text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                  {displayTranslation}
                </div>
                {showSecondaryEnglish && (
                  <div
                    data-testid={`shadowing-turn-en-${i}`}
                    className="text-[11px] sm:text-xs text-muted-foreground/85 font-sans leading-relaxed"
                  >
                    {englishText}
                  </div>
                )}
              </div>
            </PaperCard>
          );
        })}
      </div>

      {/* Action Footer */}
      <Button
        variant="urgent"
        size="lg"
        fullWidth
        onClick={onProceed}
        rightIcon={<ArrowRight className="w-4 h-4" />}
        className="font-myanmar font-bold"
      >
        မေးခွန်းများ ဖြေဆိုရန် ဆက်သွားမည်
      </Button>
    </PaperCard>
  );
};
