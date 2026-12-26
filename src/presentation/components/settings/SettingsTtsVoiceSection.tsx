import React from 'react';
import { BookOpen, Volume2 } from 'lucide-react';
import { JapaneseVoiceDiagnostics } from '../../../services/audio-resiliency';
import { PaperCard } from '../ui/PaperCard';
import { SectionHeader } from '../ui/SectionHeader';
import { Button } from '../ui/Button';

export interface SettingsTtsVoiceSectionProps {
  ttsDiag: JapaneseVoiceDiagnostics | null;
  ttsTesting: boolean;
  ttsTestResult: string | null;
  onOpenVoiceGuide: () => void;
  onTestVoice: () => void;
}

export const SettingsTtsVoiceSection: React.FC<SettingsTtsVoiceSectionProps> = ({
  ttsDiag,
  ttsTesting,
  ttsTestResult,
  onOpenVoiceGuide,
  onTestVoice,
}) => {
  return (
    <PaperCard className="space-y-4">
      <SectionHeader
        title="Japanese Speech Synthesis (TTS) & Voice Health"
        titleAs="h2"
        icon={<Volume2 className="w-4 h-4 text-primary" />}
        actions={
          <span className="text-xs text-muted-foreground font-myanmar leading-relaxed">
            အသံထွက် အခြေအနေ
          </span>
        }
      />

      <PaperCard variant="subtle" padding="sm" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  ttsDiag?.hasJaVoice ? 'bg-success' : 'bg-warning'
                }`}
              />
              <span className="text-xs font-bold text-foreground font-mono">
                {ttsDiag?.hasJaVoice
                  ? `Native Japanese Voice Detected: ${ttsDiag.defaultVoiceName || 'Default ja-JP'}`
                  : 'No Native Japanese Voice Found — Fallback Visual Phonetics Active'}
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5">
              {ttsDiag?.hasJaVoice
                ? `စက်အတွင်း ဂျပန်အသံထွက် (${ttsDiag.japaneseVoices.length} ခု) အဆင်သင့်ရှိပါသည်။ Shadowing နှင့် Listening များတွင် အလိုအလျောက် သုံးစွဲမည်။`
                : 'စက်တွင် ဂျပန်အသံထွက် မရှိသေးပါသဖြင့် Romaji ဖတ်နည်းနှင့် Pitch Accent အသံအတက်အကျ မျဉ်းကွေးများဖြင့် အထောက်အကူပြုထားပါသည်။'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <Button
              data-testid="settings-voice-guide-btn"
              type="button"
              variant="secondary"
              size="sm"
              onClick={onOpenVoiceGuide}
              leftIcon={<BookOpen className="w-3.5 h-3.5 text-[var(--tone-indigo-fg)]" />}
            >
              <span className="font-myanmar">Voice Setup Guide</span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={onTestVoice}
              disabled={ttsTesting}
              leftIcon={<Volume2 className="w-3.5 h-3.5" />}
            >
              <span className="font-myanmar leading-[1.68] py-0.5">
                {ttsTesting ? 'စမ်းသပ်နေသည်...' : 'Test Voice (အသံ စမ်းသပ်မည်)'}
              </span>
            </Button>
          </div>
        </div>

        {ttsDiag && !ttsDiag.hasJaVoice && (
          <div
            data-testid="tts-missing-voice-guide-callout"
            className="p-3 rounded-xl bg-[var(--tone-amber-bg)] border border-[var(--tone-amber-border)] text-xs text-[var(--tone-amber-fg)] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
          >
            <span className="font-myanmar leading-[1.68] py-0.5">
              စက်တွင် Native Japanese Voice မတွေ့ရသေးပါ — Windows / macOS / Android / iOS တွင် ဂျပန်အသံထွက် ထည့်သွင်းနည်းကို ကြည့်ရှုနိုင်ပါသည်။
            </span>
            <Button
              type="button"
              variant="tint-amber"
              size="xs"
              onClick={onOpenVoiceGuide}
              className="shrink-0 self-start sm:self-auto"
            >
              Open Voice Guide
            </Button>
          </div>
        )}

        {ttsTestResult && (
          <div className="text-xs font-myanmar leading-relaxed p-2.5 rounded-lg bg-card border border-border text-foreground">
            {ttsTestResult}
          </div>
        )}
      </PaperCard>
    </PaperCard>
  );
};
