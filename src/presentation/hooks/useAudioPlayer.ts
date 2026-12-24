import { useState, useEffect, useCallback, useRef } from 'react';
import { AudioRef } from '../../domain/models/types';
import {
  sanitizePhoneticText,
  selectOptimalJapaneseVoice,
  AUDIO_SPEED_STORAGE_KEY,
} from '../../domain/audio/tts-engine';

export interface SpeakerAcoustics {
  pitch: number;
  rateMultiplier: number;
  genderPreference: 'male' | 'female' | 'neutral';
}

export interface DialogueTurn {
  speaker?: string;
  text: string;
}

/**
 * Extracts pure Japanese text from question prompts, quotes, or conversational brackets.
 * If input contains Japanese in brackets 「...」 or 『...』, extracts the inner content.
 * If input has a speaker prefix like "ケン：...", extracts the spoken utterance.
 * Strips leading/trailing English prefixes if quotation marks surround Japanese content.
 */
export function cleanJapanesePrompt(text: string): string {
  if (!text) return '';
  const trimmed = text.trim();

  // 1. Japanese quotation brackets 「...」 or 『...』
  const bracketMatch = trimmed.match(/[「『]([^」』]+)[」』]/);
  if (bracketMatch) {
    return bracketMatch[1].trim();
  }

  // 2. Dialogue speaker prefix: "ケン：..." or "Ken: ..."
  const colonMatch = trimmed.match(/^[^：:\n]{1,25}[：:]\s*(.+)$/s);
  if (colonMatch && /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(colonMatch[1])) {
    return colonMatch[1].trim();
  }

  // 3. Western quotation marks enclosing Japanese text: "..." or “...”
  const quoteMatch = trimmed.match(/["“]([^"”]+)["”]/);
  if (quoteMatch && /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/.test(quoteMatch[1])) {
    return quoteMatch[1].trim();
  }

  return trimmed;
}

/**
 * Parses full dialogue transcripts into speaker turns for turn-by-turn playback.
 */
export function parseDialogueTranscript(transcript: string): DialogueTurn[] {
  if (!transcript) return [];
  const lines = transcript.split('\n').map((l) => l.trim()).filter(Boolean);
  const turns: DialogueTurn[] = [];

  for (const line of lines) {
    const sepIdx = line.indexOf('：') !== -1 ? line.indexOf('：') : line.indexOf(':');
    if (sepIdx !== -1) {
      const spk = line.slice(0, sepIdx).trim();
      const txt = line.slice(sepIdx + 1).trim();
      if (txt) {
        turns.push({ speaker: spk, text: txt });
        continue;
      }
    }
    turns.push({ speaker: undefined, text: line });
  }

  return turns;
}

/**
 * Resolves acoustic parameters (pitch, rate multiplier, gender preference)
 * based on speaker name, character role, or honorific tags.
 * e.g., Tanaka-sensei (authoritative, deeper pitch, male), Ken (youthful learner, higher pitch, male),
 * female characters (higher pitch, female voice preference).
 */
export function resolveSpeakerAcoustics(speaker?: string): SpeakerAcoustics {
  if (!speaker) {
    return { pitch: 1.0, rateMultiplier: 1.0, genderPreference: 'neutral' };
  }

  const s = speaker.trim().toLowerCase();

  // Sensei / Professor / Senior Teachers (e.g. Tanaka-sensei, Kawaguchi-sensei, Mori-kyouju)
  if (
    s.includes('先生') ||
    s.includes('sensei') ||
    s.includes('教授') ||
    s.includes('tanaka') ||
    s.includes('たなか') ||
    s.includes('田中') ||
    s.includes('川口') ||
    s.includes('部長') ||
    s.includes('課長')
  ) {
    return { pitch: 0.88, rateMultiplier: 0.96, genderPreference: 'male' };
  }

  // Female characters / roles (e.g., Kyoko, Karina, Lisa, Yumi, Maya, Emi, Anna, female clerks)
  if (
    s.includes('kyoko') ||
    s.includes('きょうこ') ||
    s.includes('京子') ||
    s.includes('女性') ||
    s.includes('女') ||
    s.includes('カリナ') ||
    s.includes('リサ') ||
    s.includes('ユミ') ||
    s.includes('マヤ') ||
    s.includes('エミ') ||
    s.includes('アンナ') ||
    s.includes('ユキ') ||
    s.includes('エミリー') ||
    s.includes('マナ') ||
    s.includes('母') ||
    s.includes('姉') ||
    s.includes('妹')
  ) {
    return { pitch: 1.18, rateMultiplier: 1.0, genderPreference: 'female' };
  }

  // Young learners / students / energetic speakers (e.g., Ken, Takeshi, Mike, Carlos)
  if (
    s.includes('ケン') ||
    s.includes('ken') ||
    s.includes('マイク') ||
    s.includes('タケシ') ||
    s.includes('カルロス') ||
    s.includes('生徒') ||
    s.includes('後輩')
  ) {
    return { pitch: 1.12, rateMultiplier: 1.02, genderPreference: 'male' };
  }

  // Dialogue Turn A vs B default separation if only generic letters are provided
  if (speaker === 'A' || speaker === 'Person A') {
    return { pitch: 1.08, rateMultiplier: 1.0, genderPreference: 'female' };
  }
  if (speaker === 'B' || speaker === 'Person B') {
    return { pitch: 0.92, rateMultiplier: 0.98, genderPreference: 'male' };
  }

  return { pitch: 1.0, rateMultiplier: 1.0, genderPreference: 'neutral' };
}

export function useAudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPlayingText, setCurrentPlayingText] = useState<string | null>(null);
  const [activeSpeaker, setActiveSpeaker] = useState<string | null>(null);
  const [playbackRate, setPlaybackRateState] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(AUDIO_SPEED_STORAGE_KEY);
        if (saved) {
          const val = parseFloat(saved);
          if (!isNaN(val) && val >= 0.5 && val <= 2.0) {
            return val;
          }
        }
      } catch {
        // Fallback to default
      }
    }
    return 1.0;
  });

  const setPlaybackRate = useCallback((rate: number) => {
    setPlaybackRateState(rate);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(AUDIO_SPEED_STORAGE_KEY, String(rate));
      } catch {
        // Ignore storage error
      }
    }
  }, []);

  const [hasJaVoice, setHasJaVoice] = useState(false);
  const [voiceName, setVoiceName] = useState<string>('');
  const [replayCount, setReplayCount] = useState<Record<string, number>>({});
  const [isShadowingLoop, setIsShadowingLoop] = useState<boolean>(false);
  const [shadowingTurnDelay, setShadowingTurnDelayState] = useState<number>(2000); // 1s - 3s (1000 - 3000ms)
  const [activeTurnIndex, setActiveTurnIndex] = useState<number>(-1);

  // 3x vocal shadowing practice state
  const [isShadowing3x, setIsShadowing3x] = useState<boolean>(false);
  const [shadowing3xIteration, setShadowing3xIteration] = useState<number>(0);
  const isShadowing3xRef = useRef<boolean>(false);
  const shadowing3xTimeoutRef = useRef<any>(null);

  // Progressive Speed Ramp state (0.8x slow -> 1.0x natural -> silent shadow pause)
  const [isRamping, setIsRamping] = useState<boolean>(false);
  const [rampPhase, setRampPhase] = useState<'slow' | 'normal' | 'pause' | null>(null);
  const isRampingRef = useRef<boolean>(false);
  const rampTimeoutRef = useRef<any>(null);

  const audioElemRef = useRef<HTMLAudioElement | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const isPlayingRef = useRef(false);
  const isShadowingLoopRef = useRef(false);
  const loopTimeoutRef = useRef<any>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const audioErrorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAudioError = useCallback(() => {
    setAudioError(null);
    if (audioErrorTimerRef.current) {
      clearTimeout(audioErrorTimerRef.current);
      audioErrorTimerRef.current = null;
    }
  }, []);

  const emitAudioWarning = useCallback((message: string) => {
    setAudioError(message);
    if (audioErrorTimerRef.current) clearTimeout(audioErrorTimerRef.current);
    audioErrorTimerRef.current = setTimeout(() => {
      setAudioError(null);
      audioErrorTimerRef.current = null;
    }, 5000);
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      try {
        window.dispatchEvent(new CustomEvent('nihongo-audio-warning', { detail: { message } }));
      } catch {
        // Ignore CustomEvent failures in constrained environments
      }
    }
  }, []);

  // Sync ref with state for event callbacks
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    isShadowingLoopRef.current = isShadowingLoop;
  }, [isShadowingLoop]);

  // Load and cache voices reliably across browser engines (Chrome, Safari, Firefox, Edge)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const checkVoices = () => {
      try {
        const voices = window.speechSynthesis.getVoices();
        voicesRef.current = voices;

        // Find primary Japanese voice
        const jaVoice = voices.find(
          (v) =>
            v.lang.toLowerCase().startsWith('ja') ||
            v.lang.toLowerCase().replace('_', '-').startsWith('ja-jp')
        );

        if (jaVoice) {
          setHasJaVoice(true);
          setVoiceName(jaVoice.name);
        } else {
          // If no explicitly tagged ja voice, check if any voice has Japanese in its name
          const namedJaVoice = voices.find((v) => /japanese|nihongo/i.test(v.name));
          if (namedJaVoice) {
            setHasJaVoice(true);
            setVoiceName(namedJaVoice.name);
          } else {
            setHasJaVoice(false);
            setVoiceName('');
          }
        }
      } catch {
        setHasJaVoice(false);
      }
    };

    checkVoices();

    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = checkVoices;
    }

    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  const selectBestVoice = useCallback(
    (genderPreference: 'male' | 'female' | 'neutral'): SpeechSynthesisVoice | undefined => {
      const allVoices = voicesRef.current.length > 0
        ? voicesRef.current
        : (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis.getVoices() : []);
      return selectOptimalJapaneseVoice(allVoices, genderPreference);
    },
    []
  );

  const speakTts = useCallback(
    (
      text: string,
      speaker?: string,
      phoneticReading?: string,
      onComplete?: () => void,
      rateOverride?: number
    ) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setIsPlaying(false);
        setCurrentPlayingText(null);
        setActiveSpeaker(null);
        emitAudioWarning('ဤဘရောက်ဇာတွင် အသံဖတ်စနစ် (TTS) မပံ့ပိုးပါ။');
        onComplete?.();
        return;
      }

      try {
        // Cancel prior speech cleanly
        window.speechSynthesis.cancel();

        // Resume in case speech synthesis was paused by the browser engine
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }

        const utteranceText = phoneticReading
          ? sanitizePhoneticText(phoneticReading)
          : sanitizePhoneticText(text);

        const utterance = new SpeechSynthesisUtterance(utteranceText || text);
        utterance.lang = 'ja-JP';

        const acoustics = resolveSpeakerAcoustics(speaker);
        utterance.pitch = acoustics.pitch;
        const baseRate = rateOverride !== undefined ? rateOverride : playbackRate;
        utterance.rate = Math.max(0.5, Math.min(2.0, baseRate * acoustics.rateMultiplier));

        const matchedVoice = selectBestVoice(acoustics.genderPreference);
        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }

        utterance.onstart = () => {
          setIsPlaying(true);
          setCurrentPlayingText(text);
          setActiveSpeaker(speaker || null);
        };

        utterance.onend = () => {
          setIsPlaying(false);
          setCurrentPlayingText(null);
          setActiveSpeaker(null);
          onComplete?.();
        };

        utterance.onerror = (e) => {
          // 'canceled' or 'interrupted' is expected when stopping or starting a new sound
          const wasCanceled = e.error === 'canceled' || e.error === 'interrupted';
          if (!wasCanceled) {
            console.warn('SpeechSynthesis error:', e.error);
            emitAudioWarning(
              e.error === 'not-allowed'
                ? 'ဘရောက်ဇာက အသံအလိုအလျောက်ဖွင့်ခွင့်ကို ပိတ်ထားပါသည်။ ထပ်မံနှိပ်၍ ဖွင့်ပါ။'
                : 'အသံဖွင့်ရာတွင် အခက်အခဲရှိနေပါသည်။ ဂျပန်အသံ (Japanese Voice) ကို စစ်ဆေးပါ။'
            );
          }
          setIsPlaying(false);
          setCurrentPlayingText(null);
          setActiveSpeaker(null);
          if (!wasCanceled) {
            onComplete?.();
          }
        };

        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn('SpeechSynthesis invocation failed:', err);
        emitAudioWarning('အသံဖွင့်မရပါ။ ဘရောက်ဇာ အသံဆက်တင်ကို စစ်ဆေးပါ။');
        setIsPlaying(false);
        setCurrentPlayingText(null);
        setActiveSpeaker(null);
        onComplete?.();
      }
    },
    [playbackRate, selectBestVoice, emitAudioWarning]
  );

  const playDialogue = useCallback(
    (transcript: string, onComplete?: () => void) => {
      if (typeof window === 'undefined') return;

      const turns = parseDialogueTranscript(transcript);
      if (turns.length === 0) {
        setIsPlaying(false);
        setCurrentPlayingText(null);
        setActiveSpeaker(null);
        return;
      }

      // Cancel any prior speech
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (audioElemRef.current) {
        audioElemRef.current.pause();
        audioElemRef.current.currentTime = 0;
      }

      let currentTurnIdx = 0;

      const playNextTurn = () => {
        if (currentTurnIdx >= turns.length) {
          setIsPlaying(false);
          setCurrentPlayingText(null);
          setActiveSpeaker(null);
          if (onComplete) onComplete();
          return;
        }

        const turn = turns[currentTurnIdx];
        currentTurnIdx++;

        if (!('speechSynthesis' in window)) {
          emitAudioWarning('ဤဘရောက်ဇာတွင် အသံဖတ်စနစ် (TTS) မပံ့ပိုးပါ။');
          setIsPlaying(false);
          return;
        }

        try {
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }

          const utterance = new SpeechSynthesisUtterance(turn.text);
          utterance.lang = 'ja-JP';

          const acoustics = resolveSpeakerAcoustics(turn.speaker);
          utterance.pitch = acoustics.pitch;
          utterance.rate = Math.max(0.5, Math.min(2.0, playbackRate * acoustics.rateMultiplier));

          const matchedVoice = selectBestVoice(acoustics.genderPreference);
          if (matchedVoice) {
            utterance.voice = matchedVoice;
          }

          utterance.onstart = () => {
            setIsPlaying(true);
            setCurrentPlayingText(turn.text);
            setActiveSpeaker(turn.speaker || null);
          };

          utterance.onend = () => {
            // Small pause between speakers
            setTimeout(() => {
              playNextTurn();
            }, 350);
          };

          utterance.onerror = (e) => {
            if (e.error !== 'canceled' && e.error !== 'interrupted') {
              console.warn('SpeechSynthesis turn error:', e.error);
              emitAudioWarning(
                e.error === 'not-allowed'
                  ? 'ဘရောက်ဇာက အသံအလိုအလျောက်ဖွင့်ခွင့်ကို ပိတ်ထားပါသည်။ ထပ်မံနှိပ်၍ ဖွင့်ပါ။'
                  : 'အသံဖွင့်ရာတွင် အခက်အခဲရှိနေပါသည်။ ဂျပန်အသံ (Japanese Voice) ကို စစ်ဆေးပါ။'
              );
            }
            setIsPlaying(false);
            setCurrentPlayingText(null);
            setActiveSpeaker(null);
          };

          window.speechSynthesis.speak(utterance);
        } catch {
          emitAudioWarning('အသံဖွင့်မရပါ။ ဘရောက်ဇာ အသံဆက်တင်ကို စစ်ဆေးပါ။');
          setIsPlaying(false);
        }
      };

      playNextTurn();
    },
    [playbackRate, selectBestVoice, emitAudioWarning]
  );

  const play = useCallback(
    (
      text: string,
      audioRef?: AudioRef,
      speaker?: string,
      phoneticReading?: string,
      onComplete?: () => void
    ) => {
      if (typeof window === 'undefined') return;

      // Extract spoken Japanese text accurately if embedded in prompts or quotes
      const spokenText = cleanJapanesePrompt(text);
      if (!spokenText && !phoneticReading) return;

      // Update replay count for the requested item
      setReplayCount((prev) => ({
        ...prev,
        [text]: (prev[text] || 0) + 1,
      }));

      // Cancel any ongoing speech or audio
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (audioElemRef.current) {
        audioElemRef.current.onerror = null;
        audioElemRef.current.onended = null;
        audioElemRef.current.pause();
        audioElemRef.current.currentTime = 0;
      }

      // If audio file is provided and valid, prefer HTML5 Audio and fall back cleanly to browser TTS
      if (audioRef?.kind === 'file' && audioRef.fileId) {
        const isMultiLineDialogue =
          text.includes('\n') && (text.includes('：') || text.includes(':'));
        let fellBack = false;
        const fallbackToTts = (reason?: 'missing' | 'autoplay') => {
          if (fellBack) return;
          fellBack = true;
          if (audioElemRef.current) {
            audioElemRef.current.onerror = null;
            audioElemRef.current.onended = null;
          }
          emitAudioWarning(
            reason === 'autoplay'
              ? 'ဘရောက်ဇာက အသံအလိုအလျောက်ဖွင့်ခွင့်ကို ပိတ်ထားပါသည်။ TTS ဖြင့် ပြောင်းဖွင့်နေပါသည်။'
              : 'အသံဖိုင် ဖွင့်မရပါ (မရှိသေးခြင်း သို့မဟုတ် ကွန်ရက်ချို့ယွင်းမှု) — TTS ဖြင့် ပြောင်းဖွင့်နေပါသည်။'
          );
          if (isMultiLineDialogue) {
            playDialogue(text, onComplete);
          } else {
            speakTts(spokenText, speaker || audioRef.speaker, phoneticReading, onComplete);
          }
        };

        try {
          if (!audioElemRef.current) {
            audioElemRef.current = new Audio();
          }

          const elem = audioElemRef.current;
          elem.src = audioRef.fileId;
          elem.playbackRate = playbackRate;

          elem.onended = () => {
            setIsPlaying(false);
            setCurrentPlayingText(null);
            setActiveSpeaker(null);
            onComplete?.();
          };

          elem.onerror = () => {
            // Smoothly degrade to Japanese TTS on file missing / 404 / format error
            fallbackToTts('missing');
          };

          setIsPlaying(true);
          setCurrentPlayingText(text);
          setActiveSpeaker(speaker || audioRef.speaker || null);

          elem.play().catch((err: any) => {
            // Audio element play failed (e.g. autoplay policy or unreachable URL) -> degrade to TTS
            const isAutoplayBlocked = err?.name === 'NotAllowedError';
            fallbackToTts(isAutoplayBlocked ? 'autoplay' : 'missing');
          });
          return;
        } catch {
          // Degradation path
          fallbackToTts('missing');
          return;
        }
      }

      // If text looks like a multi-speaker dialogue transcript and has no specific audio file,
      // use multi-speaker dialogue playback with correct pitch switches!
      if (text.includes('\n') && (text.includes('：') || text.includes(':'))) {
        playDialogue(text, onComplete);
        return;
      }

      // Default or TTS kind - pass verified phonetic reading if provided
      speakTts(spokenText, speaker || audioRef?.speaker, phoneticReading, onComplete);
    },
    [playbackRate, speakTts, playDialogue, emitAudioWarning]
  );

  const playVocabulary = useCallback(
    (
      vocab: { ja?: string; word?: string; kana?: string; reading?: string; audio?: AudioRef },
      speaker?: string
    ) => {
      const promptText = vocab.ja || vocab.word || '';
      const readingText = vocab.kana || vocab.reading || '';
      play(promptText || readingText, vocab.audio, speaker, readingText);
    },
    [play]
  );

  const setShadowingTurnDelay = useCallback((delayMs: number) => {
    const clamped = Math.max(1000, Math.min(3000, delayMs));
    setShadowingTurnDelayState(clamped);
  }, []);

  const stopShadowingLoop = useCallback(() => {
    isShadowingLoopRef.current = false;
    setIsShadowingLoop(false);
    setActiveTurnIndex(-1);
    if (loopTimeoutRef.current) {
      clearTimeout(loopTimeoutRef.current);
      loopTimeoutRef.current = null;
    }
    if (audioErrorTimerRef.current) {
      clearTimeout(audioErrorTimerRef.current);
      audioErrorTimerRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    isShadowing3xRef.current = false;
    setIsShadowing3x(false);
    setShadowing3xIteration(0);
    if (shadowing3xTimeoutRef.current) {
      clearTimeout(shadowing3xTimeoutRef.current);
      shadowing3xTimeoutRef.current = null;
    }
    isRampingRef.current = false;
    setIsRamping(false);
    setRampPhase(null);
    if (rampTimeoutRef.current) {
      clearTimeout(rampTimeoutRef.current);
      rampTimeoutRef.current = null;
    }
    stopShadowingLoop();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (audioElemRef.current) {
      audioElemRef.current.onerror = null;
      audioElemRef.current.onended = null;
      audioElemRef.current.pause();
      audioElemRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentPlayingText(null);
    setActiveSpeaker(null);
  }, [stopShadowingLoop]);

  // Cancel all active TTS, HTMLAudio, and shadowing loop timers when the host unmounts
  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  /**
   * Replays a Japanese sentence or item 3 times with a 1.5-second pause between repetitions
   * for vocal shadowing practice.
   */
  const play3xShadowingLoop = useCallback(
    (
      text: string,
      audioRef?: AudioRef,
      speaker?: string,
      phoneticReading?: string,
      onComplete?: () => void
    ) => {
      if (typeof window === 'undefined') return;

      const spokenText = cleanJapanesePrompt(text);
      if (!spokenText && !phoneticReading) return;

      stop();
      isShadowing3xRef.current = true;
      setIsShadowing3x(true);
      setShadowing3xIteration(1);

      const runTurn = (iter: number) => {
        if (!isShadowing3xRef.current) return;
        setShadowing3xIteration(iter);

        play(text, audioRef, speaker, phoneticReading, () => {
          if (!isShadowing3xRef.current) return;
          if (iter < 3) {
            // 1.5-second pause between repetitions for vocal shadowing practice
            shadowing3xTimeoutRef.current = setTimeout(() => {
              if (!isShadowing3xRef.current) return;
              runTurn(iter + 1);
            }, 1500);
          } else {
            // Completed 3 repetitions
            isShadowing3xRef.current = false;
            setIsShadowing3x(false);
            setShadowing3xIteration(0);
            setIsPlaying(false);
            setCurrentPlayingText(null);
            setActiveSpeaker(null);
            onComplete?.();
          }
        });
      };

      runTurn(1);
    },
    [play, stop]
  );

  /**
   * Progressive shadowing ramp: 0.8x slow clarity -> 1.0x natural -> 1.6s silent shadow pause.
   */
  const playShadowingRamp = useCallback(
    (
      text: string,
      _audioRef?: AudioRef,
      speaker?: string,
      phoneticReading?: string,
      onComplete?: () => void
    ) => {
      if (typeof window === 'undefined') return;
      const spokenText = cleanJapanesePrompt(text);
      if (!spokenText && !phoneticReading) return;

      stop();
      isRampingRef.current = true;
      setIsRamping(true);
      setRampPhase('slow');

      speakTts(spokenText, speaker, phoneticReading, () => {
        if (!isRampingRef.current) return;
        rampTimeoutRef.current = setTimeout(() => {
          if (!isRampingRef.current) return;
          setRampPhase('normal');
          speakTts(spokenText, speaker, phoneticReading, () => {
            if (!isRampingRef.current) return;
            setRampPhase('pause');
            rampTimeoutRef.current = setTimeout(() => {
              isRampingRef.current = false;
              setIsRamping(false);
              setRampPhase(null);
              onComplete?.();
            }, 1600);
          }, 1.0);
        }, 500);
      }, 0.8);
    },
    [speakTts, stop]
  );

  const startShadowingLoop = useCallback(
    (
      turnsInput: DialogueTurn[] | string,
      customDelayMs?: number,
      startIdx: number = 0
    ) => {
      if (typeof window === 'undefined') return;

      const delay =
        customDelayMs !== undefined
          ? Math.max(1000, Math.min(3000, customDelayMs))
          : shadowingTurnDelay;

      const parsedTurns: DialogueTurn[] = Array.isArray(turnsInput)
        ? turnsInput
        : parseDialogueTranscript(turnsInput);

      if (parsedTurns.length === 0) return;

      stop();
      isShadowingLoopRef.current = true;
      setIsShadowingLoop(true);

      let currentIdx = Math.max(0, Math.min(startIdx, parsedTurns.length - 1));

      const playCurrentTurn = () => {
        if (!isShadowingLoopRef.current) return;

        setActiveTurnIndex(currentIdx);
        const turn = parsedTurns[currentIdx];

        if (!('speechSynthesis' in window)) {
          setIsPlaying(false);
          setIsShadowingLoop(false);
          return;
        }

        try {
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }

          const utterance = new SpeechSynthesisUtterance(cleanJapanesePrompt(turn.text));
          utterance.lang = 'ja-JP';

          const acoustics = resolveSpeakerAcoustics(turn.speaker);
          utterance.pitch = acoustics.pitch;
          utterance.rate = Math.max(0.5, Math.min(2.0, playbackRate * acoustics.rateMultiplier));

          const matchedVoice = selectBestVoice(acoustics.genderPreference);
          if (matchedVoice) {
            utterance.voice = matchedVoice;
          }

          utterance.onstart = () => {
            setIsPlaying(true);
            setCurrentPlayingText(turn.text);
            setActiveSpeaker(turn.speaker || null);
          };

          utterance.onend = () => {
            setIsPlaying(false);
            if (!isShadowingLoopRef.current) return;

            // Wait for the configured speaker turn delay (1s-3s) for the learner to shadow
            loopTimeoutRef.current = setTimeout(() => {
              if (!isShadowingLoopRef.current) return;
              currentIdx = (currentIdx + 1) % parsedTurns.length;
              playCurrentTurn();
            }, delay);
          };

          utterance.onerror = (e) => {
            if (e.error !== 'canceled' && e.error !== 'interrupted') {
              console.warn('SpeechSynthesis turn error in shadowing loop:', e.error);
              emitAudioWarning(
                e.error === 'not-allowed'
                  ? 'ဘရောက်ဇာက အသံအလိုအလျောက်ဖွင့်ခွင့်ကို ပိတ်ထားပါသည်။ ထပ်မံနှိပ်၍ ဖွင့်ပါ။'
                  : 'အသံဖွင့်ရာတွင် အခက်အခဲရှိနေပါသည်။ ဂျပန်အသံ (Japanese Voice) ကို စစ်ဆေးပါ။'
              );
            }
            if (isShadowingLoopRef.current) {
              loopTimeoutRef.current = setTimeout(() => {
                if (!isShadowingLoopRef.current) return;
                currentIdx = (currentIdx + 1) % parsedTurns.length;
                playCurrentTurn();
              }, delay);
            } else {
              setIsPlaying(false);
              setActiveTurnIndex(-1);
            }
          };

          window.speechSynthesis.speak(utterance);
        } catch {
          emitAudioWarning('အသံဖွင့်မရပါ။ ဘရောက်ဇာ အသံဆက်တင်ကို စစ်ဆေးပါ။');
          setIsPlaying(false);
          setIsShadowingLoop(false);
        }
      };

      playCurrentTurn();
    },
    [playbackRate, selectBestVoice, shadowingTurnDelay, stop, emitAudioWarning]
  );

  return {
    play,
    playVocabulary,
    playDialogue,
    play3xShadowingLoop,
    isShadowing3x,
    shadowing3xIteration,
    playShadowingRamp,
    isRamping,
    rampPhase,
    stop,
    isPlaying,
    currentPlayingText,
    activeSpeaker,
    playbackRate,
    setPlaybackRate,
    hasJaVoice,
    voiceName,
    replayCount,
    isShadowingLoop,
    shadowingTurnDelay,
    setShadowingTurnDelay,
    activeTurnIndex,
    startShadowingLoop,
    stopShadowingLoop,
    audioError,
    clearAudioError,
  };
}
