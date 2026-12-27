import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export type ModalShellSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';
export type ModalShellPlacement = 'center' | 'bottom-sheet';

export interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  headerExtra?: React.ReactNode;
  footer?: React.ReactNode;
  size?: ModalShellSize;
  placement?: ModalShellPlacement;
  closeLabel?: string;
  ariaLabel?: string;
  closeOnBackdropClick?: boolean;
  closeOnEscape?: boolean;
  containerClassName?: string;
  panelClassName?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}

const SIZE_CLASSES: Record<ModalShellSize, string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-6xl',
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Accessible dialog & mobile bottom-sheet container with consistent Stone & Paper framing.
 */
export const ModalShell: React.FC<ModalShellProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  headerExtra,
  footer,
  size = 'md',
  placement = 'center',
  closeLabel = 'Close dialog',
  ariaLabel,
  closeOnBackdropClick = true,
  closeOnEscape = true,
  containerClassName = '',
  panelClassName = '',
  bodyClassName = '',
  children,
}) => {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen || !closeOnEscape || typeof window === 'undefined') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeOnEscape]);

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const prevFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;

    if (panel && !panel.contains(document.activeElement)) {
      const firstFocusable = panel.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      (firstFocusable || panel).focus();
    }

    const handleTabTrap = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);

      if (focusables.length === 0) {
        event.preventDefault();
        panelRef.current.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !panelRef.current.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !panelRef.current.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleTabTrap);
    return () => {
      document.removeEventListener('keydown', handleTabTrap);
      if (prevFocused && prevFocused.isConnected) {
        prevFocused.focus();
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isBottomSheet = placement === 'bottom-sheet';
  const containerAlignment = isBottomSheet
    ? 'items-end sm:items-center justify-center p-0 sm:p-4'
    : 'items-center justify-center p-4';
  const panelShape = isBottomSheet
    ? `w-full ${SIZE_CLASSES[size]} rounded-t-3xl sm:rounded-2xl max-h-[88vh] pb-[env(safe-area-inset-bottom)] sm:pb-0`
    : `w-full ${SIZE_CLASSES[size]} rounded-2xl max-h-[90vh]`;

  return (
    <div
      className={`fixed inset-0 z-50 flex ${containerAlignment} ${containerClassName}`.trim()}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-label={!title ? ariaLabel || 'Dialog' : undefined}
    >
      <div
        aria-hidden="true"
        onClick={closeOnBackdropClick ? onClose : undefined}
        className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-xs"
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        className={`relative z-10 flex flex-col bg-popover text-popover-foreground border border-border shadow-2xl overflow-hidden focus:outline-none ${panelShape} ${panelClassName}`.trim()}
      >
        {(title || headerExtra) && (
          <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-border shrink-0">
            <div className="flex items-start gap-2.5 min-w-0">
              {icon && <div className="shrink-0 mt-0.5">{icon}</div>}
              <div className="min-w-0">
                {title && (
                  <h2 id={titleId} className="text-sm sm:text-base font-bold text-foreground leading-snug">
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {headerExtra}
              <button
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <div className={`flex-1 overflow-y-auto p-5 ${bodyClassName}`.trim()}>{children}</div>

        {footer && (
          <div className="px-5 py-3.5 border-t border-border bg-[var(--surface-subtle)] shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
