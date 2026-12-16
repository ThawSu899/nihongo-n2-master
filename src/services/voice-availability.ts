import { useState, useEffect } from 'react';

export interface JapaneseVoiceCheckResult {
  supported: boolean;
  hasJapaneseVoice: boolean;
  voiceCount: number;
}

/** Inspects browser SpeechSynthesis API for installed ja / ja-JP voices safely in SSR & browsers. */
export function inspectJapaneseTtsVoices(): JapaneseVoiceCheckResult {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { supported: false, hasJapaneseVoice: true, voiceCount: 0 };
  }
  try {
    const voices = window.speechSynthesis.getVoices?.() ?? [];
    if (voices.length === 0) {
      // Browsers often populate getVoices asynchronously after initial tick
      return { supported: true, hasJapaneseVoice: false, voiceCount: 0 };
    }
    const jaVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('ja'));
    return {
      supported: true,
      hasJapaneseVoice: jaVoices.length > 0,
      voiceCount: jaVoices.length,
    };
  } catch {
    return { supported: false, hasJapaneseVoice: true, voiceCount: 0 };
  }
}

/** Reactive hook tracking whether at least one Japanese TTS voice is available. */
export function useJapaneseVoiceStatus(): JapaneseVoiceCheckResult {
  const [status, setStatus] = useState<JapaneseVoiceCheckResult>(() => inspectJapaneseTtsVoices());

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const refresh = () => setStatus(inspectJapaneseTtsVoices());
    refresh();
    const synth = window.speechSynthesis;
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', refresh);
      return () => synth.removeEventListener('voiceschanged', refresh);
    }
    return undefined;
  }, []);

  return status;
}
