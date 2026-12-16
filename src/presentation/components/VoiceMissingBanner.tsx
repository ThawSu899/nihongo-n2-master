import React, { useState, Suspense, lazy } from 'react';
import { VolumeX, Settings } from 'lucide-react';
import { useJapaneseVoiceStatus } from '../../services/voice-availability';
import { Button } from './ui/Button';

const VoiceSetupGuideModal = lazy(() =>
  import('./VoiceSetupGuideModal').then((m) => ({ default: m.VoiceSetupGuideModal }))
);

interface VoiceMissingBannerProps {
  className?: string;
}

/**
 * Pre-flight Japanese TTS voice notice surfaced on audio-heavy listening/shadowing screens.
 * Renders only in browser environments where speechSynthesis exists and no ja-JP voice is detected.
 */
export const VoiceMissingBanner: React.FC<VoiceMissingBannerProps> = ({ className = '' }) => {
  const voiceStatus = useJapaneseVoiceStatus();
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  if (!voiceStatus.supported || voiceStatus.hasJapaneseVoice) {
    return null;
  }

  return (
    <>
      <div
        data-testid="voice-missing-banner"
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] text-xs ${className}`.trim()}
      >
        <div className="flex items-start sm:items-center gap-2 min-w-0">
          <VolumeX className="w-4 h-4 text-[var(--tone-amber-fg)] shrink-0 mt-0.5 sm:mt-0" />
          <span className="font-myanmar text-foreground leading-[1.68] py-0.5">
            သင့် browser တွင် <strong>ဂျပန်စာ TTS အသံ (ja-JP Voice)</strong> မတွေ့ရသေးပါ — အသံမထွက်ပါက Voice Setup Guide ကို ဖွင့်ကြည့်ပါ။
          </span>
        </div>
        <Button
          type="button"
          data-testid="voice-guide-open-btn"
          variant="secondary"
          size="xs"
          onClick={() => setIsGuideOpen(true)}
          leftIcon={<Settings className="w-3.5 h-3.5" />}
          className="shrink-0 self-start sm:self-auto"
        >
          <span>Voice Setup Guide</span>
        </Button>
      </div>

      {isGuideOpen && (
        <Suspense fallback={null}>
          <VoiceSetupGuideModal
            isOpen={isGuideOpen}
            onClose={() => setIsGuideOpen(false)}
            ttsDiag={{
              isWebSpeechAvailable: voiceStatus.supported,
              hasJaVoice: voiceStatus.hasJapaneseVoice,
              japaneseVoices: [],
              totalVoicesCount: voiceStatus.voiceCount,
            }}
          />
        </Suspense>
      )}
    </>
  );
};
