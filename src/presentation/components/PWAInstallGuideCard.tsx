import React, { useState, useEffect, useRef } from 'react';
import {
  Smartphone,
  Copy,
  Check,
  Share2,
  Download,
  CheckCircle,
  Apple,
  Laptop,
} from 'lucide-react';
import { Button } from './ui/Button';
import { PaperCard } from './ui/PaperCard';
import { SegmentedControl } from './ui/SegmentedControl';
import { StatusBadge } from './ui/StatusBadge';

export const LIVE_APP_URL = 'https://nihongo-n2-master-rewv.vercel.app';

interface PWAInstallGuideCardProps {
  isInstalled?: boolean;
  deferredPrompt?: any;
  onInstall?: () => void;
}

export const PWAInstallGuideCard: React.FC<PWAInstallGuideCardProps> = ({
  isInstalled,
  deferredPrompt,
  onInstall,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [activePlatform, setActivePlatform] = useState<'ios' | 'android' | 'desktop'>('android');
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, []);

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(LIVE_APP_URL);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = LIVE_APP_URL;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 3000);
    } catch {
      // ignore
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Nihongo N2 Master - JLPT Study OS',
          text: 'ဂျပန်စာ JLPT စာမေးပွဲ အောင်မြင်ရန် အပြည့်စုံဆုံး မြန်မာဘာသာဖြင့် လေ့လာနိုင်သော App',
          url: LIVE_APP_URL,
        });
      } catch {
        // user cancelled share
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <PaperCard variant="default" padding="md" radius="2xl" className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <div className="flex items-center flex-wrap gap-2">
            <StatusBadge tone="indigo" size="xs" icon={<Smartphone className="w-3.5 h-3.5" />} uppercase>
              PWA Install &amp; Share Hub
            </StatusBadge>
            <StatusBadge tone="emerald" size="xs">
              100% Offline Ready
            </StatusBadge>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-foreground tracking-tight mt-1.5 font-myanmar py-0.5">
            📲 ဖုန်းနှင့် ကွန်ပျူတာတွင် App သွင်းနည်း (PWA Setup Guide)
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5 font-myanmar py-0.5">
            App Store သို့မဟုတ် Play Store သွားစရာမလိုဘဲ ဖုန်းနှင့် ကွန်ပျူတာပေါ်တွင် တိုက်ရိုက် Native App အဖြစ် သွင်းယူအသုံးပြုနိုင်ပါသည်။
          </p>
        </div>

        {/* Status Badge */}
        {isInstalled && (
          <StatusBadge
            tone="emerald"
            size="md"
            icon={<CheckCircle className="w-4 h-4" />}
            className="shrink-0"
          >
            Installed as Standalone App
          </StatusBadge>
        )}
      </div>

      {/* 1-Click Live App Link Copy Bar */}
      <PaperCard variant="subtle" padding="sm" radius="xl" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider font-semibold font-myanmar py-0.5">
            Official Live Production URL (တရားဝင် လင့်ခ်):
          </div>
          <div className="font-mono text-xs sm:text-sm font-bold text-[var(--tone-indigo-fg)] truncate select-all">
            {LIVE_APP_URL}
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <Button
            type="button"
            variant={copied ? 'tint-emerald' : 'secondary'}
            size="sm"
            onClick={handleCopyLink}
            leftIcon={copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            title="Copy Live App Link"
          >
            <span className="font-myanmar py-0.5 text-[11px]">
              {copied ? '✓ Link Copied! (ကူးယူပြီးပါပြီ)' : 'Copy Live App Link'}
            </span>
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleNativeShare}
            title="Share app with friends"
            aria-label="Share app with friends"
            className="px-2.5"
          >
            <Share2 className="w-4 h-4" />
          </Button>
        </div>
      </PaperCard>

      {/* Platform Switcher Tabs */}
      <div className="space-y-3">
        <SegmentedControl
          ariaLabel="Select platform for PWA installation guide"
          variant="surface"
          size="sm"
          value={activePlatform}
          onChange={setActivePlatform}
          className="w-full"
          options={[
            { value: 'android', label: 'Android (Chrome)', icon: <Smartphone className="w-3.5 h-3.5" /> },
            { value: 'ios', label: 'iPhone / iPad (Safari)', icon: <Apple className="w-3.5 h-3.5" /> },
            { value: 'desktop', label: 'Windows / Mac (PC)', icon: <Laptop className="w-3.5 h-3.5" /> },
          ]}
        />

        {/* Step-by-Step Instructions in Burmese */}
        <PaperCard variant="subtle" padding="md" radius="xl">
          {activePlatform === 'android' && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-foreground flex items-center space-x-1.5 font-myanmar py-0.5">
                <span>🤖 Android ဖုန်းများတွင် သွင်းနည်း (Samsung, Xiaomi, Vivo, Oppo စသည်)</span>
              </h3>
              <ol className="space-y-2.5 text-xs text-foreground font-myanmar leading-relaxed">
                <li className="flex items-start space-x-2">
                  <span className="w-5 h-5 rounded-full bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                    ၁
                  </span>
                  <span>
                    <strong>Google Chrome</strong> သို့မဟုတ် <strong>Samsung Internet</strong> ဖြင့် အထက်ပါ လင့်ခ်ကို ဖွင့်ပါ။
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="w-5 h-5 rounded-full bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                    ၂
                  </span>
                  <span>
                    မျက်နှာပြင် ညာဘက်အပေါ်ထောင့်ရှိ အစက်သုံးစက် မီနူး (<strong>⋮</strong>) ကို နှိပ်ပါ။
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="w-5 h-5 rounded-full bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                    ၃
                  </span>
                  <span>
                    <strong>"Install app"</strong> သို့မဟုတ် <strong>"Add to Home screen (ပင်မစခရင်သို့ ထည့်ရန်)"</strong> ကို ရွေးချယ်ပါ။
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="w-5 h-5 rounded-full bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                    ၄
                  </span>
                  <span>
                    <strong>"Install"</strong> ကို အတည်ပြုလိုက်ပါက သင့်ဖုန်းတွင် သီးသန့် App အဖြစ် ထည့်သွင်းပြီးစီးပြီး အင်တာနက်မရှိချိန်တွင်လည်း အပြည့်အဝ အသုံးပြုနိုင်ပါပြီ။
                  </span>
                </li>
              </ol>
            </div>
          )}

          {activePlatform === 'ios' && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-foreground flex items-center space-x-1.5 font-myanmar py-0.5">
                <span>🍏 iPhone &amp; iPad များတွင် သွင်းနည်း (iOS Safari)</span>
              </h3>
              <ol className="space-y-2.5 text-xs text-foreground font-myanmar leading-relaxed">
                <li className="flex items-start space-x-2">
                  <span className="w-5 h-5 rounded-full bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                    ၁
                  </span>
                  <span>
                    iPhone ၏ မူရင်း <strong>Safari Browser</strong> ဖြင့် လင့်ခ်ကို ဖွင့်ပါ (Chrome ထက် Safari ဖြင့် သွင်းခြင်းက ပိုမို အဆင်ပြေပါသည်)။
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="w-5 h-5 rounded-full bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                    ၂
                  </span>
                  <span>
                    မျက်နှာပြင် အောက်ခြေ အလယ်ရှိ <strong>Share ခလုတ်</strong> (ထောင့်မှန်စတုဂံထဲမှ မြှား အပေါ်ထွက်နေသောပုံ ⎋) ကို နှိပ်ပါ။
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="w-5 h-5 rounded-full bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                    ၃
                  </span>
                  <span>
                    မီနူးတွင် အောက်သို့ အနည်းငယ်ဆွဲချပြီး <strong>"Add to Home Screen (ပင်မစာမျက်နှာသို့ ထည့်မည်)"</strong> ကို ရွေးပါ။
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="w-5 h-5 rounded-full bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                    ၄
                  </span>
                  <span>
                    ညာဘက်အပေါ်ထောင့်ရှိ <strong>"Add"</strong> ကို နှိပ်လိုက်ပါက သင့် iPhone မျက်နှာပြင်တွင် App icon အဖြစ် ပေါ်လာပါမည်။
                  </span>
                </li>
              </ol>
            </div>
          )}

          {activePlatform === 'desktop' && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-foreground flex items-center space-x-1.5 font-myanmar py-0.5">
                <span>💻 Windows PC &amp; Mac ကွန်ပျူတာများတွင် သွင်းနည်း (Edge / Chrome)</span>
              </h3>
              <ol className="space-y-2.5 text-xs text-foreground font-myanmar leading-relaxed">
                <li className="flex items-start space-x-2">
                  <span className="w-5 h-5 rounded-full bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                    ၁
                  </span>
                  <span>
                    <strong>Google Chrome</strong> သို့မဟုတ် <strong>Microsoft Edge</strong> ဖြင့် လင့်ခ်ကို ဖွင့်ပါ။
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="w-5 h-5 rounded-full bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                    ၂
                  </span>
                  <span>
                    Address Bar (လိပ်စာဘား) ၏ ညာဘက်အစွန်တွင် ပေါ်နေသော <strong>Install Icon (🖥️ ကွန်ပျူတာပုံ သို့မဟုတ် + ပုံ)</strong> ကို နှိပ်ပါ။
                  </span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="w-5 h-5 rounded-full bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                    ၃
                  </span>
                  <span>
                    <strong>"Install"</strong> ကို နှိပ်လိုက်ပါက Desktop ပေါ်တွင် Shortcut icon အဖြစ် ရောက်ရှိပြီး သီးသန့် Desktop Software ကဲ့သို့ ဖွင့်လှစ် အသုံးပြုနိုင်ပါပြီ။
                  </span>
                </li>
              </ol>
            </div>
          )}
        </PaperCard>

        {/* Direct Install prompt button if available */}
        {deferredPrompt && !isInstalled && onInstall && (
          <div className="pt-1 flex justify-end">
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={onInstall}
              leftIcon={<Download className="w-4 h-4" />}
            >
              <span className="font-myanmar py-0.5">📲 ဤစက်ထဲသို့ App ချက်ချင်း ထည့်သွင်းမည် (Install App)</span>
            </Button>
          </div>
        )}
      </div>
    </PaperCard>
  );
};
