import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw, RefreshCw, Home, Copy, Check } from 'lucide-react';
import { Button } from './ui/Button';
import { PaperCard } from './ui/PaperCard';
import { logger } from '../../utils/logger';
import { attemptGuardedChunkReload, isStaleChunkError } from '../../services/chunk-recovery';

export interface ErrorBoundaryProps {
  children?: ReactNode;
  fallback?: ReactNode;
  onReset?: () => void;
  componentName?: string;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  copiedReport?: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private copyTimerId: ReturnType<typeof setTimeout> | null = null;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    logger.error(
      'ErrorBoundary',
      `Caught error in ${this.props.componentName || 'component'}:`,
      error,
      errorInfo.componentStack
    );
    if (isStaleChunkError(error)) {
      attemptGuardedChunkReload();
    }
  }

  componentWillUnmount() {
    if (this.copyTimerId) {
      clearTimeout(this.copyTimerId);
      this.copyTimerId = null;
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    this.props.onReset?.();
  };

  handleReload = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  handleGoHome = () => {
    if (typeof window !== 'undefined') {
      window.location.hash = '#/home';
    }
    this.handleReset();
  };

  handleCopyReport = async () => {
    const diagnostic = {
      component: this.props.componentName || 'unknown',
      route: typeof window !== 'undefined' ? window.location.hash || '#/' : '#/',
      errorName: this.state.error?.name,
      errorMessage: this.state.error?.message,
      timestamp: new Date().toISOString(),
    };
    try {
      await navigator.clipboard?.writeText(JSON.stringify(diagnostic, null, 2));
      this.setState({ copiedReport: true });
      if (this.copyTimerId) clearTimeout(this.copyTimerId);
      this.copyTimerId = setTimeout(() => {
        this.setState({ copiedReport: false });
        this.copyTimerId = null;
      }, 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <PaperCard
          variant="subtle"
          padding="lg"
          radius="3xl"
          accent="rose"
          className="min-h-[320px] flex items-center justify-center my-4 text-center select-none"
        >
          <div className="max-w-md space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--tone-rose-bg)] border border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] flex items-center justify-center shadow-xs">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-foreground font-myanmar py-0.5">
                အမှားတစ်ခု ဖြစ်ပေါ်ခဲ့သည် (Error Encountered)
              </h3>
              <p className="text-xs text-muted-foreground mt-1 font-myanmar py-0.5 leading-relaxed">
                စနစ်တွင် မမျှော်လင့်ထားသော ပြဿနာတစ်ခု ကြုံတွေ့ခဲ့ရပါသည်။ အောက်ပါ ခလုတ်ကို နှိပ်၍ ပြန်လည်ကြိုးစားနိုင်ပါသည်။
              </p>
            </div>

            {this.state.error && (
              <div className="p-3 bg-card rounded-xl border border-border text-left text-xs font-mono text-foreground max-h-28 overflow-y-auto">
                <span className="font-semibold text-[var(--tone-rose-fg)]">
                  {this.state.error.name}:{' '}
                </span>
                {this.state.error.message}
              </div>
            )}

            <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={this.handleReset}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                <span className="font-myanmar py-0.5">ပြန်လည်ကြိုးစားမည် (Retry)</span>
              </Button>

              <Button
                data-testid="error-boundary-copy-btn"
                type="button"
                variant="secondary"
                size="sm"
                onClick={this.handleCopyReport}
                leftIcon={
                  this.state.copiedReport ? (
                    <Check className="w-3.5 h-3.5 text-[var(--tone-emerald-fg)]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )
                }
              >
                {this.state.copiedReport ? 'Copied Report' : 'Copy Debug Info'}
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={this.handleGoHome}
                leftIcon={<Home className="w-3.5 h-3.5" />}
              >
                Safe Home
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={this.handleReload}
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              >
                Reload Page
              </Button>
            </div>
          </div>
        </PaperCard>
      );
    }

    return this.props.children;
  }
}
