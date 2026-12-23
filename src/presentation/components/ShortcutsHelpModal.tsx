import React, { useEffect, useRef } from 'react';
import { Keyboard } from 'lucide-react';
import { SHORTCUT_REGISTRY } from '../context/GlobalShortcutContext';
import { ModalShell } from './ui/ModalShell';
import { Button } from './ui/Button';
import { StatusBadge } from './ui/StatusBadge';

interface ShortcutsHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShortcutsHelpModal: React.FC<ShortcutsHelpModalProps> = ({ isOpen, onClose }) => {
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      prevFocusRef.current = document.activeElement as HTMLElement | null;
    } else if (prevFocusRef.current && typeof prevFocusRef.current.focus === 'function') {
      prevFocusRef.current.focus();
      prevFocusRef.current = null;
    }
  }, [isOpen]);

  const items = Object.values(SHORTCUT_REGISTRY);

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      icon={<Keyboard className="w-4 h-4 text-[var(--tone-indigo-fg)]" />}
      title="ကီးဘုတ် ဖြတ်လမ်းခလုတ်များ (Keyboard Shortcuts)"
      subtitle="Press ? or Ctrl+/ anywhere to toggle this quick reference"
      footer={
        <div className="flex justify-end w-full">
          <Button type="button" variant="secondary" size="xs" onClick={onClose}>
            Close (Esc)
          </Button>
        </div>
      }
    >
      <div data-testid="shortcuts-help-modal" className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[60vh] overflow-y-auto pr-1">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-2.5 rounded-xl bg-[var(--surface-subtle)] border border-border flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <span className="text-xs font-semibold text-foreground block truncate">
                {item.nameEn}
              </span>
              <span className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5 block break-words">
                {item.nameMy}
              </span>
            </div>
            <StatusBadge tone="indigo" size="xs" className="font-mono font-bold shrink-0">
              {item.defaultBadge}
            </StatusBadge>
          </div>
        ))}
        <div className="p-2.5 rounded-xl bg-[var(--tone-indigo-bg)] border border-[var(--tone-indigo-border)] flex items-center justify-between gap-2 sm:col-span-2">
          <span className="text-xs font-semibold text-foreground">
            Open Keyboard Shortcuts Cheatsheet
          </span>
          <StatusBadge tone="indigo" size="xs" className="font-mono font-bold shrink-0">
            ? / Ctrl+/
          </StatusBadge>
        </div>
      </div>
    </ModalShell>
  );
};
