/**
 * Shared non-intrusive audio/TTS warning dispatcher.
 * Listened to globally by UIFeedbackContext to display a warning toast on any screen.
 */
export const AUDIO_WARNING_EVENT = 'nihongo-audio-warning';

export function emitAudioWarning(message: string): void {
  if (!message) return;
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    try {
      window.dispatchEvent(new CustomEvent(AUDIO_WARNING_EVENT, { detail: { message } }));
    } catch {
      // Ignore CustomEvent failures in restricted environments
    }
  }
}

export function formatTtsErrorMessage(error?: string): string {
  if (error === 'not-allowed') {
    return 'ဘရောက်ဇာက အသံအလိုအလျောက်ဖွင့်ခွင့်ကို ပိတ်ထားပါသည်။ ထပ်မံနှိပ်၍ ဖွင့်ပါ။';
  }
  if (error === 'unsupported') {
    return 'ဤဘရောက်ဇာတွင် အသံဖတ်စနစ် (TTS) မပံ့ပိုးပါ။';
  }
  if (error === 'network' || error === 'audio-hardware' || error === 'audio-busy') {
    return 'အသံထွက်စက်/ကွန်ရက် အခက်အခဲရှိနေပါသည်။ ထပ်မံကြိုးစားပါ။';
  }
  return 'အသံဖွင့်ရာတွင် အခက်အခဲရှိနေပါသည်။ ဂျပန်အသံ (Japanese Voice) ကို စစ်ဆေးပါ။';
}

export function formatAudioFileErrorMessage(reason?: 'missing' | 'autoplay' | 'recording'): string {
  if (reason === 'autoplay') {
    return 'ဘရောက်ဇာက အသံအလိုအလျောက်ဖွင့်ခွင့်ကို ပိတ်ထားပါသည်။ ထပ်မံနှိပ်၍ ဖွင့်ပါ။';
  }
  if (reason === 'recording') {
    return 'အသံသွင်းဖိုင် ဖွင့်မရပါ။ ထပ်မံအသံသွင်းပြီး စမ်းကြည့်ပါ။';
  }
  return 'အသံဖိုင် ဖွင့်မရပါ (မရှိသေးခြင်း သို့မဟုတ် ကွန်ရက်ချို့ယွင်းမှု) — TTS ဖြင့် ပြောင်းဖွင့်နေပါသည်။';
}

/**
 * Attaches safe error reporting to a SpeechSynthesisUtterance so failures
 * never vanish silently.
 */
export function attachTtsWarningHandler(
  utterance: SpeechSynthesisUtterance,
  onErrorDone?: () => void
): void {
  const prevOnError = utterance.onerror;
  utterance.onerror = (event) => {
    const wasCanceled = event.error === 'canceled' || event.error === 'interrupted';
    if (!wasCanceled) {
      console.warn('SpeechSynthesis error:', event.error);
      emitAudioWarning(formatTtsErrorMessage(event.error));
    }
    if (typeof prevOnError === 'function') {
      prevOnError.call(utterance, event);
    } else if (!wasCanceled) {
      onErrorDone?.();
    }
  };
}
