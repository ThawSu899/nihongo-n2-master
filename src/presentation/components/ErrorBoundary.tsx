import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';
import { Button } from './ui/Button';
import { PaperCard } from './ui/PaperCard';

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
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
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
    console.error(
      `[ErrorBoundary] Caught error in ${this.props.componentName || 'component'}:`,
      error,
      errorInfo.componentStack
    );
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
                type="button"
                variant="secondary"
                size="sm"
                onClick={this.handleReload}
                leftIcon={<Home className="w-3.5 h-3.5" />}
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
