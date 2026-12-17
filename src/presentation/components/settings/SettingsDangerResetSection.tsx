import React from 'react';
import { AlertTriangle, RefreshCw, Trash2 } from 'lucide-react';
import { PaperCard } from '../ui/PaperCard';
import { SectionHeader } from '../ui/SectionHeader';
import { Button } from '../ui/Button';
import { ModalShell } from '../ui/ModalShell';
import { PWAInstallGuideCard } from '../PWAInstallGuideCard';

export interface SettingsDangerResetSectionProps {
  activeTab: string;
  isInstalled: boolean;
  deferredPrompt: Event | null;
  onInstallApp: () => void;
  isResetModalOpen: boolean;
  setIsResetModalOpen: (open: boolean) => void;
  isResetting: boolean;
  onConfirmReset: () => void;
}

/**
 * Renders the System tab (PWA install guide + Danger Zone) and reset confirmation modal.
 */
export const SettingsDangerResetSection: React.FC<SettingsDangerResetSectionProps> = ({
  activeTab,
  isInstalled,
  deferredPrompt,
  onInstallApp,
  isResetModalOpen,
  setIsResetModalOpen,
  isResetting,
  onConfirmReset,
}) => (
  <>
    <div
      role="tabpanel"
      data-testid="settings-panel-system"
      hidden={activeTab !== 'system'}
      aria-hidden={activeTab !== 'system'}
      className={activeTab === 'system' ? 'space-y-6' : 'hidden'}
    >
      <PWAInstallGuideCard
        isInstalled={isInstalled}
        deferredPrompt={deferredPrompt}
        onInstall={onInstallApp}
      />

      <PaperCard variant="danger" accent="rose" className="space-y-4">
        <SectionHeader
          title="Danger Zone · အန္တရာယ်ဇုန် (Reset Application)"
          titleAs="h2"
          subtitle="လေ့ကျင့်ထားသော တိုးတက်မှုများ၊ စာမေးပွဲရလဒ်များနှင့် ဆက်တင်အားလုံးကို အပြီးတိုင် ဖျက်ပစ်ပြီး ပထမနေ့အတိုင်း အသစ်ပြန်စတင်ပါမည်"
          icon={<AlertTriangle className="w-5 h-5 text-[var(--tone-rose-fg)]" />}
        />

        <div className="p-4 rounded-xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold text-foreground block">
              Reset App Progress (New Game)
            </span>
            <p className="text-[11px] text-muted-foreground max-w-xl leading-relaxed">
              Permanently wipes all SRS review intervals, mastery records, grammar cram logs, customized keyboard shortcuts, and local storage. The app will immediately reload into a fresh, Day 1 state.
            </p>
          </div>

          <Button
            variant="danger"
            size="sm"
            onClick={() => setIsResetModalOpen(true)}
            leftIcon={<Trash2 className="w-4 h-4" />}
            className="shrink-0"
          >
            Reset App Progress (New Game)
          </Button>
        </div>
      </PaperCard>
    </div>

    <ModalShell
      isOpen={isResetModalOpen}
      onClose={() => !isResetting && setIsResetModalOpen(false)}
      size="md"
      title="Are you sure you want to completely wipe all learning progress and start from zero?"
      subtitle="This action cannot be undone. (ဤလုပ်ဆောင်ချက်ကို ပြန်လည်ပြင်ဆင်၍ မရနိုင်ပါ။)"
      icon={<AlertTriangle className="w-5 h-5 text-[var(--tone-rose-fg)]" />}
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            disabled={isResetting}
            onClick={() => setIsResetModalOpen(false)}
          >
            <span className="font-myanmar">မဖျက်တော့ပါ (Cancel)</span>
          </Button>

          <Button
            variant="danger"
            size="sm"
            disabled={isResetting}
            onClick={onConfirmReset}
            leftIcon={
              isResetting ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )
            }
          >
            <span className="font-myanmar">
              {isResetting
                ? 'အချက်အလက်များ ရှင်းလင်းနေပါသည်...'
                : 'ဟုတ်ကဲ့၊ အကုန်ဖျက်ပြီး အသစ်ပြန်စမည် (Wipe & Restart)'}
            </span>
          </Button>
        </div>
      }
    >
      <div className="p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border space-y-2 text-xs text-foreground">
        <span className="text-[11px] font-semibold text-muted-foreground block uppercase tracking-wider font-myanmar">
          အောက်ပါ အချက်အလက်များ အားလုံး အပြီးတိုင် ပျက်ပြယ်သွားပါမည်:
        </span>
        <ul className="space-y-1.5 text-[11px] text-muted-foreground font-myanmar leading-relaxed">
          <li className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />
            <span>All SRS Flashcards &amp; Repetition Intervals (SRS ကတ်များ)</span>
          </li>
          <li className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />
            <span>Grammar Cram, Star Scramble &amp; Choukai Drills (လေ့ကျင့်ခန်းမှတ်တမ်းများ)</span>
          </li>
          <li className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />
            <span>Official Mock Exam Scores &amp; Readiness Tests (စာမေးပွဲရလဒ်များ)</span>
          </li>
          <li className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />
            <span>Custom Keyboard Shortcuts &amp; Preferences (စိတ်ကြိုက်ဆက်တင်များ)</span>
          </li>
        </ul>
      </div>
    </ModalShell>
  </>
);
