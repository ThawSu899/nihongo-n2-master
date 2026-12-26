import React, { useState } from 'react';
import { Palette, Sparkles } from 'lucide-react';
import {
  getStoredPalette,
  applyPalette,
  getStoredTheme,
  applyTheme,
  getAnimationsEnabled,
  applyAnimationsPreference,
  PALETTE_CATALOG,
  VALID_PALETTES,
  ColorPalette,
  ThemeMode,
} from '../../../services/theme';
import { PaperCard } from '../ui/PaperCard';
import { SectionHeader } from '../ui/SectionHeader';
import { SettingSwitch } from './SettingSwitch';

export const SettingsAppearanceSection: React.FC = () => {
  const [selectedPalette, setSelectedPalette] = useState<ColorPalette>(() => getStoredPalette());
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => getStoredTheme());
  const [animationsEnabled, setAnimationsEnabled] = useState<boolean>(() =>
    getAnimationsEnabled()
  );

  return (
    <PaperCard className="space-y-4">
      <SectionHeader
        title="Color Theme & Motion Accessibility"
        titleAs="h2"
        subtitle="Choose a vibrant Japanese palette (WCAG AA compliant) or toggle UI motion for comfort."
        icon={<Palette className="w-4 h-4 text-primary" />}
      />

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {VALID_PALETTES.map((pid) => {
          const pMeta = PALETTE_CATALOG[pid];
          const isSelected = selectedPalette === pid;
          return (
            <button
              key={pid}
              type="button"
              data-testid={`settings-palette-${pid}`}
              aria-pressed={isSelected}
              onClick={() => {
                setSelectedPalette(pid);
                applyPalette(pid);
              }}
              className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col gap-1.5 ${
                isSelected
                  ? 'bg-[var(--surface-subtle)] border-primary ring-2 ring-ring/20 shadow-xs'
                  : 'bg-card border-border hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: pMeta.swatchHex }}
                />
                {isSelected && (
                  <span className="text-[10px] font-mono font-bold text-primary">ACTIVE</span>
                )}
              </div>
              <div className="text-xs font-bold text-foreground truncate">{pMeta.label}</div>
              <div className="text-[10px] text-muted-foreground font-myanmar leading-[1.68] py-0.5 break-words">
                {pMeta.labelMy}
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border">
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-foreground block">
              Dark Mode (Obsidian / Night)
            </span>
            <span className="text-[11px] text-muted-foreground block">
              Applies dark surface contrast for your active palette
            </span>
          </div>
          <SettingSwitch
            data-testid="settings-darkmode-toggle"
            checked={themeMode === 'dark'}
            label="Toggle Dark Mode"
            onToggle={() => {
              const nextTheme: ThemeMode = themeMode === 'dark' ? 'light' : 'dark';
              setThemeMode(nextTheme);
              applyTheme(nextTheme);
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-border">
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span>Animations &amp; Motion</span>
            </span>
            <span className="text-[11px] text-muted-foreground block font-myanmar">
              Animation များ ပိတ်ထားလိုပါက OFF လုပ်နိုင်ပါသည် (Low-end mobile / motion sensitivity)
            </span>
          </div>
          <SettingSwitch
            data-testid="settings-animations-toggle"
            checked={animationsEnabled}
            label="Toggle UI Animations"
            onToggle={() => {
              const next = !animationsEnabled;
              setAnimationsEnabled(next);
              applyAnimationsPreference(next);
            }}
          />
        </div>
      </div>
    </PaperCard>
  );
};
