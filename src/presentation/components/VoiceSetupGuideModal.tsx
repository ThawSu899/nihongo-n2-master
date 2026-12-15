import React, { useState } from 'react';
import { Volume2, Monitor, Smartphone, Apple, RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';
import { ModalShell } from './ui/ModalShell';
import { SegmentedControl } from './ui/SegmentedControl';
import { PaperCard } from './ui/PaperCard';
import { StatusBadge } from './ui/StatusBadge';
import { Button } from './ui/Button';
import type { JapaneseVoiceDiagnostics } from '../../services/audio-resiliency';

export type VoiceGuidePlatform = 'windows' | 'macos' | 'android' | 'ios';

interface VoiceSetupGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  ttsDiag: JapaneseVoiceDiagnostics | null;
  onRecheckVoices?: () => void;
  onTestVoice?: () => void;
  isTesting?: boolean;
}

interface PlatformGuide {
  title: string;
  stepsEn: string[];
  stepsMy: string[];
  tip: string;
}

const PLATFORM_GUIDES: Record<VoiceGuidePlatform, PlatformGuide> = {
  windows: {
    title: 'Windows 10 / 11 (Chrome · Edge)',
    stepsEn: [
      'Open Windows Settings -> Time & language -> Language & region.',
      'Click "Add a language" and search for Japanese (日本語).',
      'Check "Text-to-speech" option and finish downloading.',
      'Restart Chrome or Edge (Microsoft Edge also provides natural Nanami / Keita online voices).',
    ],
    stepsMy: [
      'Windows Settings -> Time & language -> Language & region သို့ ဝင်ပါ။',
      '"Add a language" ကိုနှိပ်ပြီး Japanese (日本語) ကို ရှာ၍ ထည့်သွင်းပါ။',
      'Install လုပ်စဉ် "Text-to-speech" အမှန်ခြစ် ထည့်သွင်းပြီး ဒေါင်းလုဒ်ဆွဲပါ။',
      'ပြီးလျှင် Browser ကို ပိတ်၍ ပြန်ဖွင့်ပါ (Edge တွင် Nanami / Keita အသံများ အလိုအလျောက် ရနိုင်ပါသည်)။',
    ],
    tip: 'Microsoft Edge on Windows often includes Japanese voices immediately even without installing OS packs.',
  },
  macos: {
    title: 'macOS (Safari · Chrome)',
    stepsEn: [
      'Open System Settings -> Accessibility -> Spoken Content.',
      'Click System Voice -> Manage Voices... and look under Japanese.',
      'Download Kyoko or Otoya (Enhanced recommended for clear pitch).',
      'Click "Recheck Voices" below after the download finishes.',
    ],
    stepsMy: [
      'System Settings -> Accessibility -> Spoken Content သို့ ဝင်ပါ။',
      'System Voice -> Manage Voices... မှ Japanese အောက်ရှိ Kyoko သို့မဟုတ် Otoya ကို ဒေါင်းလုဒ်ဆွဲပါ။',
      'ဒေါင်းလုဒ်ပြီးလျှင် အောက်ပါ "Recheck Voices" ခလုတ်ကို နှိပ်၍ ပြန်စစ်ပါ။',
    ],
    tip: 'Safari and Chrome on macOS share the system Kyoko/Otoya voice automatically.',
  },
  android: {
    title: 'Android (Chrome PWA)',
    stepsEn: [
      'Open Android Settings -> System -> Languages & input -> Text-to-speech output.',
      'Select Speech Services by Google and tap the Settings gear icon.',
      'Tap "Install voice data" -> Japanese (Japan) and download.',
      'Reload this app to activate instant offline & online pronunciation.',
    ],
    stepsMy: [
      'ဖုန်း Settings -> System -> Languages & input -> Text-to-speech output သို့ ဝင်ပါ။',
      'Speech Services by Google ဘေးရှိ Settings (စက်သွား) ကို နှိပ်ပါ။',
      '"Install voice data" -> Japanese (Japan) ကို ရွေးချယ်၍ ဒေါင်းလုဒ်ဆွဲပါ။',
      'ထို့နောက် App ကို Reload လုပ်ပါ။',
    ],
    tip: 'Once installed, Google Japanese TTS works smoothly offline inside Chrome PWA.',
  },
  ios: {
    title: 'iPhone / iPad (Safari PWA)',
    stepsEn: [
      'Open iOS Settings -> Accessibility -> Spoken Content -> Voices.',
      'Tap Japanese and download Kyoko or Hattori.',
      'Make sure Silent Mode switch on the side is not muting web media audio.',
    ],
    stepsMy: [
      'iOS Settings -> Accessibility -> Spoken Content -> Voices သို့ ဝင်ပါ။',
      'Japanese ကို နှိပ်ပြီး Kyoko သို့မဟုတ် Hattori အသံကို ဒေါင်းလုဒ်ဆွဲပါ။',
      'ဖုန်းဘေးခလုတ် Silent Mode ပိတ်ထားကြောင်း စစ်ဆေးပါ။',
    ],
    tip: 'iOS requires one initial user tap before SpeechSynthesis audio plays cleanly.',
  },
};

export const VoiceSetupGuideModal: React.FC<VoiceSetupGuideModalProps> = ({
  isOpen,
  onClose,
  ttsDiag,
  onRecheckVoices,
  onTestVoice,
  isTesting = false,
}) => {
  const [platform, setPlatform] = useState<VoiceGuidePlatform>('windows');
  const guide = PLATFORM_GUIDES[platform];

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title="Japanese Voice Setup Guide · ဂျပန်အသံထွက် ထည့်သွင်းနည်း"
      subtitle="Install native ja-JP speech voices on your device for clear Vocab, Shadowing & AI Reply playback"
      icon={<Volume2 className="w-5 h-5 text-[var(--tone-indigo-fg)]" />}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <div className="flex items-center gap-2">
            {onRecheckVoices && (
              <Button
                data-testid="voice-guide-recheck-btn"
                type="button"
                variant="secondary"
                size="sm"
                onClick={onRecheckVoices}
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              >
                Re-check Voices
              </Button>
            )}
            {onTestVoice && (
              <Button
                data-testid="voice-guide-test-btn"
                type="button"
                variant="primary"
                size="sm"
                disabled={isTesting}
                onClick={onTestVoice}
                leftIcon={<Volume2 className="w-3.5 h-3.5" />}
              >
                {isTesting ? 'Testing...' : 'Test Voice'}
              </Button>
            )}
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Live Voice Status Pill */}
        <PaperCard variant="subtle" padding="sm" className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            {ttsDiag?.hasJaVoice ? (
              <CheckCircle2 className="w-4 h-4 text-[var(--tone-emerald-fg)] shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-[var(--tone-amber-fg)] shrink-0" />
            )}
            <span className="text-xs font-semibold text-foreground">
              {ttsDiag?.hasJaVoice
                ? `Detected ${ttsDiag.japaneseVoices.length} Japanese voice(s): ${ttsDiag.defaultVoiceName || 'ja-JP'}`
                : 'No native ja-JP voice detected yet on this browser'}
            </span>
          </div>
          <StatusBadge tone={ttsDiag?.hasJaVoice ? 'emerald' : 'amber'} size="xs" className="font-mono">
            {ttsDiag?.hasJaVoice ? 'ja-JP Ready' : 'Needs OS Voice'}
          </StatusBadge>
        </PaperCard>

        {/* Platform Switcher */}
        <div data-testid="voice-guide-platform-tabs">
          <SegmentedControl<VoiceGuidePlatform>
            ariaLabel="Device operating system"
            variant="primary"
            size="sm"
            layout="scroll"
            value={platform}
            onChange={setPlatform}
            options={[
              { value: 'windows', label: 'Windows', icon: <Monitor className="w-3.5 h-3.5" /> },
              { value: 'macos', label: 'macOS', icon: <Apple className="w-3.5 h-3.5" /> },
              { value: 'android', label: 'Android', icon: <Smartphone className="w-3.5 h-3.5" /> },
              { value: 'ios', label: 'iPhone / iOS', icon: <Smartphone className="w-3.5 h-3.5" /> },
            ]}
          />
        </div>

        {/* Instructions Panel */}
        <PaperCard variant="subtle" padding="md" className="space-y-3" data-testid="voice-guide-steps">
          <h3 className="text-sm font-bold text-foreground">{guide.title}</h3>

          <div className="space-y-1.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-semibold block">
              Step-by-Step Setup (Burmese)
            </span>
            <ol className="list-decimal pl-5 space-y-1.5 text-xs text-foreground font-myanmar leading-[1.68] py-0.5">
              {guide.stepsMy.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-border">
            <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-semibold block">
              English Quick Reference
            </span>
            <ol className="list-decimal pl-5 space-y-1 text-xs text-muted-foreground leading-relaxed">
              {guide.stepsEn.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          <p className="text-[11px] px-3 py-2 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)]">
            💡 {guide.tip}
          </p>
        </PaperCard>
      </div>
    </ModalShell>
  );
};
