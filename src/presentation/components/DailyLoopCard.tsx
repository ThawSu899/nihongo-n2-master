import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  GitCompare,
  Headphones,
  Keyboard,
  Layers,
  Play,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  buildNotebookLmAudioPrompt,
  getNotebookLmDisplayLabel,
  getNotebookLmUrl,
  loadNotebookLmSyncConfig,
} from '../../services/notebooklm-bridge';
import { useUIFeedbackOptional } from '../context/UIFeedbackContext';
import {
  DAILY_TASK_META,
  DAILY_TASK_ORDER,
  DailyLoopState,
  DailyTaskId,
  getWeakestItems,
  loadDailyLoopState,
  loadWeaknessStore,
  pickRecommendedNextTask,
  toggleDailyTask,
} from '../../services/learning-loop';
import { Button } from './ui/Button';
import { PaperCard } from './ui/PaperCard';
import { SectionHeader } from './ui/SectionHeader';
import { StatusBadge } from './ui/StatusBadge';

interface DailyLoopCardProps {
  dueSrsCount: number;
  activeLessonId: string;
  activeLessonLabel: string;
  onStartStudy: (lessonId?: string) => void;
  onOpenSrs: () => void;
  onNavigate: (view: string) => void;
  onOpenTestsTab?: (tab: 'dictation' | 'compare' | 'recall' | 'quarantine') => void;
}

export const DailyLoopCard: React.FC<DailyLoopCardProps> = ({
  dueSrsCount,
  activeLessonId,
  activeLessonLabel,
  onStartStudy,
  onOpenSrs,
  onNavigate,
  onOpenTestsTab,
}) => {
  const feedback = useUIFeedbackOptional();
  const [loopState, setLoopState] = useState<DailyLoopState>(() => loadDailyLoopState());
  const [weakItemCount, setWeakItemCount] = useState<number>(
    () => getWeakestItems(loadWeaknessStore(), 20).length
  );
  const notebookUrl = getNotebookLmUrl();
  const notebookLabel = getNotebookLmDisplayLabel(notebookUrl);

  const handleCopyRecapPrompt = async () => {
    const cfg = loadNotebookLmSyncConfig();
    const levelMatch = activeLessonId.toUpperCase().match(/^(N[2345])/);
    const prompt = buildNotebookLmAudioPrompt(
      activeLessonLabel,
      levelMatch ? levelMatch[1] : 'N3',
      cfg.defaultMode
    );
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(prompt);
        feedback?.showToast('ယနေ့ NotebookLM Audio Recap Prompt ကို ကူးယူပြီးပါပြီ။', 'success');
        return;
      }
    } catch {
      // Fallback toast below
    }
    feedback?.showToast('Clipboard အလိုအလျောက် ကူးမရပါ — Lesson ထဲက NotebookLM မှ ကူးယူပါ။', 'warning');
  };

  const handleOpenNotebookLm = () => {
    if (!notebookUrl) {
      feedback?.showToast(
        'Settings → Cloud & Sync တွင် NotebookLM URL ကို ထည့်သွင်းပါ။',
        'info'
      );
      return;
    }
    if (typeof window !== 'undefined') {
      window.open(notebookUrl, '_blank', 'noopener,noreferrer');
    }
  };

  // Refresh state when calendar day rolls over or tab regains focus
  useEffect(() => {
    const sync = () => {
      setLoopState(loadDailyLoopState());
      setWeakItemCount(getWeakestItems(loadWeaknessStore(), 20).length);
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', sync);
      return () => document.removeEventListener('visibilitychange', sync);
    }
    return undefined;
  }, []);

  const doneCount = DAILY_TASK_ORDER.filter((id) => loopState.completed[id]).length;
  const nextTaskId = pickRecommendedNextTask(loopState, { dueSrsCount, weakItemCount });

  const handleToggle = (taskId: DailyTaskId) => {
    setLoopState(toggleDailyTask(taskId));
  };

  const launchTask = (taskId: DailyTaskId) => {
    switch (taskId) {
      case 'srs_due':
        onOpenSrs();
        break;
      case 'new_lesson':
        onStartStudy(activeLessonId);
        break;
      case 'listening':
        onNavigate('shadowing');
        break;
      case 'dictation_compare':
        if (onOpenTestsTab) onOpenTestsTab('dictation');
        else onNavigate('tests');
        break;
      case 'mistake_review':
        if (onOpenTestsTab) onOpenTestsTab('recall');
        else onNavigate('tests');
        break;
    }
  };

  const getTaskIcon = (taskId: DailyTaskId) => {
    switch (taskId) {
      case 'srs_due':
        return <Layers className="w-4 h-4 text-[var(--tone-indigo-fg)]" />;
      case 'new_lesson':
        return <Play className="w-4 h-4 text-[var(--tone-emerald-fg)]" />;
      case 'listening':
        return <Headphones className="w-4 h-4 text-[var(--tone-sky-fg)]" />;
      case 'dictation_compare':
        return <Keyboard className="w-4 h-4 text-[var(--tone-amber-fg)]" />;
      case 'mistake_review':
        return <Target className="w-4 h-4 text-[var(--tone-rose-fg)]" />;
    }
  };

  const getTaskSubtitle = (taskId: DailyTaskId): string => {
    switch (taskId) {
      case 'srs_due':
        return dueSrsCount > 0
          ? `ပြန်ဖြေရန် ${dueSrsCount} ကတ် ကျန်ရှိနေပါသည်`
          : 'ယနေ့အတွက် SRS ကတ်အားလုံး ပြီးစီးပါပြီ';
      case 'new_lesson':
        return `လက်ရှိသင်ခန်းစာ: ${activeLessonLabel}`;
      case 'listening':
        return 'Shadowing နှင့် Listening အသံဖိုင်များ နားထောင်ပါ';
      case 'dictation_compare':
        return 'နားထောင်ပြီး ရိုက် (Dictation) သို့မဟုတ် သဒ္ဒါနှိုင်းယှဉ်';
      case 'mistake_review':
        return weakItemCount > 0
          ? `အားနည်းချက် ${weakItemCount} ခု အထူးပြန်လေ့ကျင့်ရန် ရှိပါသည်`
          : 'တက်ကြွပြန်ဖော်ထုတ်မှု (Active Recall) ဖြင့် စစ်ဆေးပါ';
    }
  };

  return (
    <PaperCard
      data-testid="home-daily-loop-card"
      variant="default"
      padding="md"
      radius="2xl"
      className="space-y-4"
    >
      <SectionHeader
        title="ယနေ့ လေ့လာရေး အစီအစဉ် (Daily Loop)"
        titleAs="h2"
        subtitle="တစ်နေ့လျှင် အဆင့် ၅ ဆင့် — မနက်ဖြန်တွင် အလိုအလျောက် ပြန်စပါမည်။"
        icon={<Sparkles className="w-4 h-4 text-primary" />}
        actions={
          <StatusBadge
            tone={doneCount === 5 ? 'emerald' : 'indigo'}
            size="sm"
            className="font-mono font-bold"
          >
            {doneCount} / 5 ပြီးစီး
          </StatusBadge>
        }
      />

      {/* One Clear Next Step Banner */}
      <div
        data-testid="daily-loop-next-step"
        className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          nextTaskId
            ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)]'
            : 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)]'
        }`}
      >
        {nextTaskId ? (
          <>
            <div className="space-y-0.5 min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--tone-indigo-fg)] font-myanmar leading-[1.68] py-0.5 block">
                နောက်တစ်ဆင့် (Next Step)
              </span>
              <div className="text-sm font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
                {DAILY_TASK_META[nextTaskId].titleMy}
              </div>
              <div className="text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                {getTaskSubtitle(nextTaskId)}
              </div>
            </div>
            <Button
              data-testid="daily-loop-next-step-btn"
              type="button"
              variant="primary"
              size="sm"
              className="shrink-0"
              onClick={() => launchTask(nextTaskId)}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              <span className="font-myanmar leading-[1.68] py-0.5">
                {DAILY_TASK_META[nextTaskId].ctaMy}
              </span>
            </Button>
          </>
        ) : (
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--tone-emerald-fg)] font-myanmar leading-[1.68] py-0.5">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>ဂုဏ်ယူပါသည်။ ယနေ့ လေ့လာရေး ၅ ဆင့်လုံး ပြီးမြောက်ပါပြီ။</span>
          </div>
        )}
      </div>

      {/* Today's 5 Tappable & Checkable Tasks */}
      <div className="space-y-2">
        {DAILY_TASK_ORDER.map((taskId) => {
          const isDone = loopState.completed[taskId];
          const isRecommended = nextTaskId === taskId;
          const meta = DAILY_TASK_META[taskId];
          return (
            <div
              key={taskId}
              data-testid={`daily-loop-task-${taskId}`}
              className={`flex items-center gap-3 p-3 rounded-xl border transition ${
                isDone
                  ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)]'
                  : isRecommended
                  ? 'bg-card border-primary/50 shadow-2xs'
                  : 'bg-[var(--surface-subtle)] border-border'
              }`}
            >
              <button
                type="button"
                data-testid={`daily-loop-check-${taskId}`}
                onClick={() => handleToggle(taskId)}
                aria-label={`${meta.titleMy} ပြီးစီးကြောင်း မှတ်သားမည်`}
                aria-pressed={isDone}
                className="relative shrink-0 cursor-pointer text-muted-foreground hover:text-primary transition p-0.5 after:content-[''] after:absolute after:-inset-2.5"
              >
                {isDone ? (
                  <CheckCircle2 className="w-5 h-5 text-[var(--tone-emerald-fg)]" />
                ) : (
                  <Circle className="w-5 h-5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => launchTask(taskId)}
                className="flex-1 min-w-0 text-left flex items-center gap-2.5 cursor-pointer group"
              >
                <span className="shrink-0">{getTaskIcon(taskId)}</span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-xs font-semibold font-myanmar leading-[1.68] py-0.5 ${
                      isDone ? 'line-through text-muted-foreground' : 'text-foreground'
                    }`}
                  >
                    {meta.titleMy}
                  </span>
                  <span className="block text-[11px] text-muted-foreground font-myanmar leading-[1.68] py-0.5 break-words">
                    {getTaskSubtitle(taskId)}
                  </span>
                </span>
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                {taskId === 'dictation_compare' && onOpenTestsTab && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="xs"
                    onClick={() => onOpenTestsTab('compare')}
                    title="သဒ္ဒါနှိုင်းယှဉ် ဖွင့်မည်"
                  >
                    <GitCompare className="w-3.5 h-3.5" />
                  </Button>
                )}
                <Button
                  type="button"
                  variant={isRecommended ? 'tint-indigo' : 'secondary'}
                  size="xs"
                  aria-label={`${meta.titleMy} — ${meta.ctaMy}`}
                  onClick={() => launchTask(taskId)}
                >
                  <span className="font-myanmar leading-[1.68] py-0.5 hidden sm:inline">
                    {meta.ctaMy}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 sm:hidden" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Optional NotebookLM Daily Recap Chip */}
      <div
        data-testid="daily-loop-notebooklm-chip"
        className="pt-3 border-t border-border/70 flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Headphones className="w-4 h-4 text-[var(--tone-indigo-fg)] shrink-0" />
          <span className="text-[11px] font-myanmar leading-[1.68] py-0.5 text-muted-foreground min-w-0 break-words">
            သင်ခန်းစာ ပြီးပါက <strong className="text-foreground">{notebookLabel}</strong> တွင် Audio Recap နားထောင်ရန်
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            type="button"
            variant="secondary"
            size="xs"
            data-testid="daily-loop-copy-prompt-btn"
            onClick={handleCopyRecapPrompt}
            leftIcon={<Copy className="w-3 h-3" />}
          >
            Copy Prompt
          </Button>
          <Button
            type="button"
            variant="tint-indigo"
            size="xs"
            data-testid="daily-loop-open-notebooklm-btn"
            onClick={handleOpenNotebookLm}
            rightIcon={<ExternalLink className="w-3 h-3" />}
          >
            Open
          </Button>
        </div>
      </div>
    </PaperCard>
  );
};
