import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle, Download, Keyboard, RotateCcw, Upload } from 'lucide-react';
import {
  exportUiPreferencesJson,
  importUiPreferencesJson,
} from '../../../services/storage';
import {
  useGlobalShortcuts,
  SHORTCUT_REGISTRY,
  ShortcutAction,
} from '../../context/GlobalShortcutContext';
import { PaperCard } from '../ui/PaperCard';
import { SectionHeader } from '../ui/SectionHeader';
import { StatusBadge } from '../ui/StatusBadge';
import { Button } from '../ui/Button';
import { SegmentedControl } from '../ui/SegmentedControl';

export interface SettingsShortcutsSectionProps {
  onPreferencesImported?: () => void;
}

export const SettingsShortcutsSection: React.FC<SettingsShortcutsSectionProps> = ({
  onPreferencesImported,
}) => {
  const {
    keyBindings,
    updateKeyBinding,
    resetAllBindings,
    getDisplayBadge,
    registerModal,
    unregisterModal,
  } = useGlobalShortcuts();

  const [recordingAction, setRecordingAction] = useState<ShortcutAction | null>(null);
  const [selectedShortcutCategory, setSelectedShortcutCategory] = useState<
    'all' | 'study' | 'choices' | 'srs' | 'shadowing' | 'dokkai' | 'global'
  >('all');
  const [shortcutFeedbackMsg, setShortcutFeedbackMsg] = useState<string | null>(null);

  const isMountedRef = useRef<boolean>(true);
  const shortcutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (shortcutTimerRef.current) {
        clearTimeout(shortcutTimerRef.current);
        shortcutTimerRef.current = null;
      }
    };
  }, []);

  const showShortcutFeedback = (msg: string) => {
    if (!isMountedRef.current) return;
    setShortcutFeedbackMsg(msg);
    if (shortcutTimerRef.current) {
      clearTimeout(shortcutTimerRef.current);
    }
    shortcutTimerRef.current = setTimeout(() => {
      shortcutTimerRef.current = null;
      if (isMountedRef.current) {
        setShortcutFeedbackMsg(null);
      }
    }, 3500);
  };

  // Global key capture listener when remapping an action
  useEffect(() => {
    if (!recordingAction) return;

    registerModal('shortcut_key_recorder');

    const handleKeyCapture = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (e.key === 'Escape') {
        setRecordingAction(null);
        unregisterModal('shortcut_key_recorder');
        return;
      }

      const newKey = e.code || e.key;
      updateKeyBinding(recordingAction, [newKey]);
      showShortcutFeedback(`"${SHORTCUT_REGISTRY[recordingAction]?.nameMy}" အတွက် ခလုတ်ပြောင်းလဲပြီးပါပြီ`);
      setRecordingAction(null);
      unregisterModal('shortcut_key_recorder');
    };

    window.addEventListener('keydown', handleKeyCapture, { capture: true });
    return () => {
      window.removeEventListener('keydown', handleKeyCapture, { capture: true });
      unregisterModal('shortcut_key_recorder');
    };
  }, [recordingAction, updateKeyBinding, registerModal, unregisterModal]);

  return (
    <PaperCard className="space-y-4">
      <SectionHeader
        title="ကီးဘုတ် ဖြတ်လမ်းခလုတ်များ (Keyboard Shortcuts)"
        titleAs="h2"
        subtitle="လေ့ကျင့်ခန်း၊ အသံဖွင့်ခြင်းနှင့် SRS ကတ်များအတွက် မိမိစိတ်ကြိုက် ကီးဘုတ်ခလုတ်များကို သတ်မှတ်နိုင်ပါသည်"
        icon={<Keyboard className="w-5 h-5 text-primary" />}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              data-testid="settings-export-prefs-btn"
              variant="secondary"
              size="xs"
              onClick={() => {
                const rawJson = exportUiPreferencesJson();
                const blob = new Blob([rawJson], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `nihongo-preferences-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
                showShortcutFeedback('UI နှင့် ကီးဘုတ်ဆက်တင်များကို JSON အဖြစ် သိမ်းဆည်းပြီးပါပြီ');
              }}
              leftIcon={<Download className="w-3.5 h-3.5 text-muted-foreground" />}
            >
              Export Preferences
            </Button>
            <label className="inline-flex items-center cursor-pointer">
              <input
                data-testid="settings-import-prefs-input"
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const text = await file.text();
                  const res = importUiPreferencesJson(text);
                  if (res.ok) {
                    onPreferencesImported?.();
                    showShortcutFeedback('UI နှင့် ကီးဘုတ်ဆက်တင်များကို ပြန်လည်တင်သွင်းပြီးပါပြီ');
                  } else {
                    showShortcutFeedback(res.message);
                  }
                  e.target.value = '';
                }}
              />
              <span
                data-testid="settings-import-prefs-btn"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-border bg-card hover:bg-muted text-foreground text-xs font-medium transition shadow-2xs"
              >
                <Upload className="w-3.5 h-3.5 text-muted-foreground" />
                Import Preferences
              </span>
            </label>
            <Button
              variant="secondary"
              size="xs"
              onClick={() => {
                resetAllBindings();
                showShortcutFeedback('မူလဖြတ်လမ်းခလုတ်များအတိုင်း အားလုံးပြန်လည်သတ်မှတ်ပြီးပါပြီ');
              }}
              leftIcon={<RotateCcw className="w-3.5 h-3.5 text-muted-foreground" />}
            >
              <span className="font-myanmar leading-[1.68] py-0.5">မူလအတိုင်း ပြန်ထားမည် (Reset Defaults)</span>
            </Button>
          </div>
        }
      />

      {shortcutFeedbackMsg && (
        <div className="p-2.5 rounded-xl bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] text-xs flex items-center space-x-2 font-myanmar leading-relaxed">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{shortcutFeedbackMsg}</span>
        </div>
      )}

      {recordingAction && (
        <div className="p-3.5 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] text-xs text-[var(--tone-indigo-fg)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-primary animate-ping shrink-0" />
            <span className="font-myanmar leading-relaxed">
              <strong>{SHORTCUT_REGISTRY[recordingAction]?.nameMy}</strong> ({SHORTCUT_REGISTRY[recordingAction]?.nameEn}) အတွက် ကီးဘုတ်ခလုတ်အသစ်ကို နှိပ်ပါ...
            </span>
          </div>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => setRecordingAction(null)}
            className="self-end sm:self-auto"
          >
            <span className="font-myanmar">ပယ်ဖျက်ရန် (Esc)</span>
          </Button>
        </div>
      )}

      {/* Category Filter Pills */}
      <SegmentedControl
        ariaLabel="Keyboard shortcut categories"
        variant="primary"
        size="sm"
        layout="scroll"
        value={selectedShortcutCategory}
        onChange={(val) => setSelectedShortcutCategory(val)}
        options={[
          { value: 'all', label: 'အားလုံး (All)' },
          { value: 'study', label: 'လေ့ကျင့်ခန်း (Study)' },
          { value: 'choices', label: 'ရွေးချယ်မှု (Choices)' },
          { value: 'srs', label: 'SRS ကတ်များ' },
          { value: 'shadowing', label: 'လိုက်ဆိုမှု (Shadowing)' },
          { value: 'dokkai', label: 'စာဖတ် (Dokkai)' },
          { value: 'global', label: 'အထွေထွေ (Global)' },
        ]}
        className="font-myanmar py-0.5"
      />

      {/* Shortcut Action Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
        {Object.values(SHORTCUT_REGISTRY)
          .filter((s) => selectedShortcutCategory === 'all' || s.category === selectedShortcutCategory)
          .map((s) => {
            const isRecording = recordingAction === s.id;
            const currentBadge = getDisplayBadge(s.id);
            const isCustomized =
              keyBindings[s.id] &&
              JSON.stringify(keyBindings[s.id]) !== JSON.stringify(s.defaultKeys);

            return (
              <div
                key={s.id}
                className={`p-3 rounded-xl border transition flex items-center justify-between gap-3 ${
                  isRecording
                    ? 'border-primary ring-2 ring-ring/20 bg-[var(--tone-indigo-bg)]'
                    : 'bg-[var(--surface-subtle)] border-border hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold text-foreground font-myanmar leading-[1.68] py-0.5 break-words">
                      {s.nameMy}
                    </span>
                    {isCustomized && (
                      <StatusBadge tone="amber" size="xs" className="font-mono">
                        စိတ်ကြိုက်
                      </StatusBadge>
                    )}
                  </div>
                  <div className="text-[10px] text-muted-foreground truncate">
                    {s.nameEn} &bull; {s.descriptionMy}
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 shrink-0">
                  <Button
                    type="button"
                    variant={isRecording ? 'primary' : 'secondary'}
                    size="xs"
                    onClick={() => setRecordingAction(s.id)}
                    className="min-w-[58px] font-mono"
                    title="ကလစ်နှိပ်၍ ခလုတ်ပြောင်းလဲနိုင်ပါသည်"
                  >
                    {isRecording ? 'နှိပ်ပါ...' : currentBadge}
                  </Button>

                  {isCustomized && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => updateKeyBinding(s.id, s.defaultKeys)}
                      title="မူလခလုတ်အတိုင်း ပြန်ထားမည်"
                      aria-label={`Reset shortcut for ${s.nameEn}`}
                      className="px-1.5"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
      </div>
    </PaperCard>
  );
};
