import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
  ReactNode,
} from 'react';
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
} from 'lucide-react';
import { ModalShell } from '../components/ui/ModalShell';
import { Button } from '../components/ui/Button';

export type ToastTone = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface PendingConfirm extends ConfirmOptions {
  resolve: (accepted: boolean) => void;
}

interface UIFeedbackContextValue {
  showToast: (message: string, tone?: ToastTone, durationMs?: number) => void;
  dismissToast: (id: string) => void;
  confirmAction: (options: ConfirmOptions) => Promise<boolean>;
}

const UIFeedbackContext = createContext<UIFeedbackContextValue | null>(null);

const TOAST_TONE_CLASSES: Record<ToastTone, string> = {
  success:
    'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]',
  error:
    'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]',
  warning:
    'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)]',
  info: 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)]',
};

function ToastIcon({ tone }: { tone: ToastTone }) {
  switch (tone) {
    case 'success':
      return <CheckCircle2 className="w-4 h-4 shrink-0" />;
    case 'error':
      return <AlertCircle className="w-4 h-4 shrink-0" />;
    case 'warning':
      return <AlertTriangle className="w-4 h-4 shrink-0" />;
    case 'info':
    default:
      return <Info className="w-4 h-4 shrink-0" />;
  }
}

export const UIFeedbackProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    const existing = timersRef.current.get(id);
    if (existing) {
      clearTimeout(existing);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastTone = 'info', durationMs = 4000) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);

      if (durationMs > 0) {
        const timer = setTimeout(() => {
          dismissToast(id);
        }, durationMs);
        timersRef.current.set(id, timer);
      }
    },
    [dismissToast]
  );

  const confirmAction = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      setPendingConfirm((prev) => {
        if (prev) {
          prev.resolve(false);
        }
        return { ...options, resolve };
      });
    });
  }, []);

  // Global non-intrusive audio playback warning toast listener
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleAudioWarning = (event: Event) => {
      const detail = (event as CustomEvent<{ message?: string }>).detail;
      if (detail?.message) {
        showToast(detail.message, 'warning', 4500);
      }
    };
    window.addEventListener('nihongo-audio-warning', handleAudioWarning);
    return () => {
      window.removeEventListener('nihongo-audio-warning', handleAudioWarning);
    };
  }, [showToast]);

  const handleConfirmDecision = (accepted: boolean) => {
    setPendingConfirm((current) => {
      if (current) {
        current.resolve(accepted);
      }
      return null;
    });
  };

  return (
    <UIFeedbackContext.Provider value={{ showToast, dismissToast, confirmAction }}>
      {children}

      {/* Global Stone & Paper Toast Notifications (always mounted for ARIA live region) */}
      <div
        data-testid="ui-feedback-toast-region"
        aria-live="polite"
        className="fixed bottom-20 md:bottom-6 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl border shadow-lg text-xs font-medium ${TOAST_TONE_CLASSES[toast.tone]}`}
          >
            <div className="flex items-start gap-2 min-w-0">
              <span className="mt-0.5">
                <ToastIcon tone={toast.tone} />
              </span>
              <span className="font-myanmar leading-[1.68] py-0.5 break-words text-foreground">
                {toast.message}
              </span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="relative p-0.5 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer shrink-0 after:content-[''] after:absolute after:-inset-2.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Global In-App Confirmation Modal (replaces native browser confirm()) */}
      <ModalShell
        isOpen={Boolean(pendingConfirm)}
        onClose={() => handleConfirmDecision(false)}
        size="sm"
        icon={
          pendingConfirm?.destructive ? (
            <AlertTriangle className="w-5 h-5 text-[var(--tone-rose-fg)]" />
          ) : (
            <Info className="w-5 h-5 text-[var(--tone-indigo-fg)]" />
          )
        }
        title={pendingConfirm?.title || 'Confirm Action'}
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              data-testid="ui-confirm-cancel-btn"
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => handleConfirmDecision(false)}
            >
              {pendingConfirm?.cancelLabel || 'Cancel'}
            </Button>
            <Button
              data-testid="ui-confirm-accept-btn"
              type="button"
              variant={pendingConfirm?.destructive ? 'danger' : 'primary'}
              size="sm"
              onClick={() => handleConfirmDecision(true)}
            >
              {pendingConfirm?.confirmLabel || 'Confirm'}
            </Button>
          </div>
        }
      >
        <div
          data-testid="ui-feedback-confirm-modal"
          className="text-xs sm:text-sm text-muted-foreground font-myanmar leading-[1.68] py-0.5"
        >
          {pendingConfirm?.message}
        </div>
      </ModalShell>
    </UIFeedbackContext.Provider>
  );
};

export function useUIFeedbackOptional(): UIFeedbackContextValue | null {
  return useContext(UIFeedbackContext);
}
