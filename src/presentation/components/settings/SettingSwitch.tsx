import React from 'react';

export interface SettingSwitchProps {
  checked: boolean;
  label: string;
  onToggle: () => void;
  'data-testid'?: string;
}

export const SettingSwitch: React.FC<SettingSwitchProps> = ({
  checked,
  label,
  onToggle,
  'data-testid': dataTestId,
}) => (
  <button
    type="button"
    role="switch"
    data-testid={dataTestId}
    aria-checked={checked}
    aria-label={label}
    onClick={onToggle}
    className={`w-11 h-6 flex items-center rounded-full p-1 transition duration-200 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
      checked ? 'bg-primary justify-end' : 'bg-[var(--border-strong)] justify-start'
    }`}
  >
    <span className="bg-white w-4 h-4 rounded-full shadow-xs" />
  </button>
);
