import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  PenTool,
  Undo2,
  Trash2,
  Eye,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { KanjiCardItem } from '../../domain/curriculum/kanji-extractor';
import {
  evaluateKanjiDrawing,
  StrokeCheckResult,
  StrokeSegment,
} from './KanjiHandwritingPad';
import { KanjiStrokePlayer } from './KanjiStrokePlayer';
import { loadKanjiStrokes } from '../utils/kanji-stroke-loader';
import { ModalShell } from './ui/ModalShell';
import { PaperCard } from './ui/PaperCard';
import { StatusBadge } from './ui/StatusBadge';
import { ProgressBar } from './ui/ProgressBar';
import { Button } from './ui/Button';
import { EmptyStateCard } from './ui/EmptyStateCard';

const CANVAS_SIZE_PX = 200;

export function buildKanjiRecallDeck(
  pool: KanjiCardItem[],
  maxCount = 10
): KanjiCardItem[] {
  const seen = new Set<string>();
  const unique: KanjiCardItem[] = [];
  for (const item of pool) {
    if (!item?.literal || seen.has(item.literal)) continue;
    seen.add(item.literal);
    unique.push(item);
  }
  const withMeaning = unique.filter((k) => Boolean(k.meaningBurmese?.trim()));
  const chosen = withMeaning.length > 0 ? withMeaning : unique;
  return chosen.slice(0, Math.max(1, maxCount));
}

export interface KanjiRecallQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  kanjiPool: KanjiCardItem[];
  level: 'N5' | 'N4' | 'N3' | 'N2';
}

/**
 * Active-recall Kanji writing quiz: shows Burmese meaning + readings while hiding
 * the Kanji glyph, lets learners draw on a blank canvas, checks stroke order via
 * KanjiVG anchors, then reveals animated strokes for self-grading.
 */
export const KanjiRecallQuizModal: React.FC<KanjiRecallQuizModalProps> = ({
  isOpen,
  onClose,
  kanjiPool,
  level,
}) => {
  const deck = useMemo(() => buildKanjiRecallDeck(kanjiPool, 10), [kanjiPool]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [goodCount, setGoodCount] = useState(0);
  const [retryItems, setRetryItems] = useState<string[]>([]);
  const [completed, setCompleted] = useState(false);
  const [drawnStrokes, setDrawnStrokes] = useState<StrokeSegment[]>([]);
  const [checkResult, setCheckResult] = useState<StrokeCheckResult | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeStrokeRef = useRef<StrokeSegment | null>(null);
  const isDrawingRef = useRef(false);

  const current = deck[index];

  const redrawCanvas = useCallback(
    (strokes: StrokeSegment[], activeStroke: StrokeSegment | null = null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const isDark =
        typeof document !== 'undefined' &&
        document.documentElement.classList.contains('dark');
      const primaryCss =
        typeof document !== 'undefined' && typeof getComputedStyle === 'function'
          ? getComputedStyle(document.documentElement).getPropertyValue('--primary').trim()
          : '';
      ctx.strokeStyle = primaryCss || (isDark ? '#818cf8' : '#4f46e5');
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const all = activeStroke ? [...strokes, activeStroke] : strokes;
      for (const seg of all) {
        if (seg.points.length === 0) continue;
        ctx.beginPath();
        ctx.moveTo(seg.points[0].x, seg.points[0].y);
        for (let i = 1; i < seg.points.length; i++) {
          ctx.lineTo(seg.points[i].x, seg.points[i].y);
        }
        ctx.stroke();
      }
    },
    []
  );

  const resetCanvas = useCallback(() => {
    setDrawnStrokes([]);
    setCheckResult(null);
    activeStrokeRef.current = null;
    isDrawingRef.current = false;
    redrawCanvas([], null);
  }, [redrawCanvas]);

  const restartQuiz = useCallback(() => {
    setIndex(0);
    setRevealed(false);
    setGoodCount(0);
    setRetryItems([]);
    setCompleted(false);
    resetCanvas();
  }, [resetCanvas]);

  useEffect(() => {
    if (isOpen) {
      restartQuiz();
    }
  }, [isOpen, level, restartQuiz]);

  const getPointerCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const pt = getPointerCoords(e);
    activeStrokeRef.current = { points: [pt] };
    isDrawingRef.current = true;
    redrawCanvas(drawnStrokes, activeStrokeRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    const pt = getPointerCoords(e);
    activeStrokeRef.current.points.push(pt);
    redrawCanvas(drawnStrokes, activeStrokeRef.current);
  };

  const finishStroke = () => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    isDrawingRef.current = false;
    setDrawnStrokes((prev) => {
      const next = [...prev, finished];
      redrawCanvas(next, null);
      return next;
    });
    setCheckResult(null);
  };

  const handleUndo = () => {
    setDrawnStrokes((prev) => {
      const next = prev.slice(0, -1);
      redrawCanvas(next, null);
      return next;
    });
    setCheckResult(null);
  };

  const handleCheckStrokes = async () => {
    if (!current || isChecking) return;
    setIsChecking(true);
    try {
      const expected = await loadKanjiStrokes(current.literal).catch(() => null);
      setCheckResult(evaluateKanjiDrawing(drawnStrokes, expected, current.strokeCount, CANVAS_SIZE_PX));
    } finally {
      setIsChecking(false);
    }
  };

  const handleGrade = (remembered: boolean) => {
    if (!current) return;
    if (remembered) {
      setGoodCount((c) => c + 1);
    } else {
      setRetryItems((prev) => (prev.includes(current.literal) ? prev : [...prev, current.literal]));
    }
    if (index + 1 >= deck.length) {
      setCompleted(true);
    } else {
      setIndex((i) => i + 1);
      setRevealed(false);
      resetCanvas();
    }
  };

  if (!isOpen) return null;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={`Kanji Writing Recall (${level})`}
      subtitle="အဓိပ္ပာယ်ကို ဖတ်ပြီး ကန်ဂျီကို ကိုယ်တိုင်ရေးဆွဲ ဖြေဆိုပါ"
      ariaLabel={`Kanji Writing Recall Quiz ${level}`}
    >
      <div data-testid="kanji-recall-quiz-modal" className="space-y-4">
        {deck.length === 0 ? (
          <EmptyStateCard
            icon={<PenTool className="w-6 h-6" />}
            title="ကန်ဂျီစာလုံး မရှိသေးပါ"
            description="No Kanji found in the current filter. Clear filters to start the Writing Recall Quiz."
          />
        ) : completed ? (
          <PaperCard
            variant="subtle"
            radius="2xl"
            padding="lg"
            accent="emerald"
            data-testid="kanji-recall-summary"
            className="text-center space-y-4"
          >
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] flex items-center justify-center">
              <Trophy className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold font-myanmar text-foreground leading-[1.68] py-0.5">
                ရေးဆွဲလေ့ကျင့်မှု ပြီးမြောက်ပါပြီ!
              </h3>
              <p className="text-sm font-mono text-foreground">
                Recalled: <strong>{goodCount}</strong> / {deck.length} (
                {Math.round((goodCount / deck.length) * 100)}%)
              </p>
            </div>
            {retryItems.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[11px] font-mono text-muted-foreground block">
                  Review again:
                </span>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {retryItems.map((ch) => (
                    <span
                      key={ch}
                      className="px-3 py-1 rounded-xl bg-card border border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)] font-japanese text-xl font-bold"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={restartQuiz}
                leftIcon={<RotateCcw className="w-4 h-4" />}
              >
                Retry Quiz
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={onClose}>
                Close
              </Button>
            </div>
          </PaperCard>
        ) : current ? (
          <>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
                <span>
                  Card {index + 1} / {deck.length}
                </span>
                <StatusBadge tone="indigo" size="xs" className="font-mono">
                  {`画数: ${current.strokeCount}`}
                </StatusBadge>
              </div>
              <ProgressBar value={((index + 1) / deck.length) * 100} size="sm" />
            </div>

            {/* Prompt Card (Kanji hidden until Reveal) */}
            <PaperCard variant="subtle" radius="2xl" padding="md" className="text-center space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground block">
                Draw the Kanji for this meaning
              </span>
              <p className="text-xl sm:text-2xl font-bold font-myanmar text-foreground leading-[1.68] py-0.5">
                {current.meaningBurmese || '—'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-japanese text-foreground">
                <span>
                  <strong className="text-[var(--tone-rose-fg)] font-mono mr-1">音:</strong>
                  {current.onyomi?.length ? current.onyomi.join('、') : '—'}
                </span>
                <span>
                  <strong className="text-[var(--tone-sky-fg)] font-mono mr-1">訓:</strong>
                  {current.kunyomi?.length ? current.kunyomi.join('、') : '—'}
                </span>
              </div>
            </PaperCard>

            {/* Blank Drawing Pad + Optional Revealed Stroke Player */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <div className="flex flex-col items-center space-y-2.5">
                <div className="relative w-[200px] h-[200px] rounded-2xl border-2 border-border bg-card shadow-2xs overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 border-dashed border-border"
                  >
                    <div className="absolute left-1/2 top-0 bottom-0 border-l border-dashed border-border" />
                    <div className="absolute top-1/2 left-0 right-0 border-t border-dashed border-border" />
                  </div>
                  <canvas
                    ref={canvasRef}
                    width={CANVAS_SIZE_PX}
                    height={CANVAS_SIZE_PX}
                    aria-label="Kanji recall drawing canvas"
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={finishStroke}
                    onPointerLeave={finishStroke}
                    onPointerCancel={finishStroke}
                    className="relative z-10 w-full h-full touch-none cursor-crosshair"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <Button
                    type="button"
                    variant="secondary"
                    size="xs"
                    disabled={drawnStrokes.length === 0}
                    onClick={handleUndo}
                    leftIcon={<Undo2 className="w-3.5 h-3.5" />}
                  >
                    Undo
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="xs"
                    disabled={drawnStrokes.length === 0}
                    onClick={resetCanvas}
                    leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                  >
                    Clear
                  </Button>
                  <Button
                    type="button"
                    data-testid="kanji-recall-check-btn"
                    variant="tint-indigo"
                    size="xs"
                    disabled={drawnStrokes.length === 0 || isChecking}
                    onClick={handleCheckStrokes}
                  >
                    {isChecking ? 'Checking...' : `Check (${drawnStrokes.length})`}
                  </Button>
                </div>
                {checkResult && (
                  <div
                    className={`w-full rounded-xl border px-3 py-2 text-xs space-y-0.5 ${
                      checkResult.passed
                        ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                        : 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-semibold">
                      {checkResult.passed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{checkResult.messageEn}</span>
                    </div>
                    <p className="font-myanmar text-[11px] leading-[1.68] py-0.5">
                      {checkResult.messageMy}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col items-center justify-center min-h-[200px] rounded-2xl border border-border bg-[var(--surface-subtle)] p-4 text-center space-y-3">
                {revealed ? (
                  <>
                    <span className="text-3xl font-japanese font-bold text-primary leading-none">
                      {current.literal}
                    </span>
                    <KanjiStrokePlayer char={current.literal} strokeCount={current.strokeCount} />
                  </>
                ) : (
                  <div className="space-y-3">
                    <div
                      aria-hidden="true"
                      className="w-16 h-16 mx-auto rounded-2xl bg-card border border-dashed border-border flex items-center justify-center text-3xl text-muted-foreground font-mono"
                    >
                      ?
                    </div>
                    <Button
                      type="button"
                      data-testid="kanji-recall-reveal-btn"
                      variant="primary"
                      size="sm"
                      onClick={() => setRevealed(true)}
                      leftIcon={<Eye className="w-4 h-4" />}
                    >
                      Reveal &amp; Stroke Order
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {revealed && (
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <Button
                  type="button"
                  data-testid="kanji-recall-again-btn"
                  variant="tint-rose"
                  size="sm"
                  onClick={() => handleGrade(false)}
                >
                  Again (ပြန်လေ့ကျင့်မည်)
                </Button>
                <Button
                  type="button"
                  data-testid="kanji-recall-good-btn"
                  variant="primary"
                  size="sm"
                  onClick={() => handleGrade(true)}
                >
                  Good (မှတ်မိသည်)
                </Button>
              </div>
            )}
          </>
        ) : null}
      </div>
    </ModalShell>
  );
};
