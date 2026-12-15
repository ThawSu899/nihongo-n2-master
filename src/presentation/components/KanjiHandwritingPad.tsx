import React, { useRef, useState, useEffect, useCallback } from 'react';
import { PenTool, Eye, EyeOff, Undo2, Trash2, Play, CheckCircle2, AlertCircle } from 'lucide-react';
import { KanjiStrokePlayer } from './KanjiStrokePlayer';
import { loadKanjiStrokes } from '../utils/kanji-stroke-loader';
import { Button } from './ui/Button';
import { SegmentedControl } from './ui/SegmentedControl';

export interface KanjiHandwritingPadProps {
  char: string;
  strokeCount: number;
  size?: 'sm' | 'md' | 'lg';
}

export interface StrokeSegment {
  points: Array<{ x: number; y: number }>;
}

export interface StrokeCheckResult {
  passed: boolean;
  score: number;
  drawnCount: number;
  expectedCount: number;
  messageEn: string;
  messageMy: string;
}

const CANVAS_SIZE_PX = 200;
const KANJIVG_VIEWBOX_SIZE = 109;

/**
 * Extracts starting (x, y) anchor from a KanjiVG SVG path command ("M 22.5,18.2 ...").
 */
export function extractSvgPathStart(pathD: string): { x: number; y: number } | null {
  const m = pathD.match(/M\s*([-+]?\d*\.?\d+)[\s,]+([-+]?\d*\.?\d+)/i);
  if (!m) return null;
  const x = parseFloat(m[1]);
  const y = parseFloat(m[2]);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x, y };
}

/**
 * Pure stroke-order and count evaluator comparing learner strokes against KanjiVG anchors.
 */
export function evaluateKanjiDrawing(
  drawnStrokes: StrokeSegment[],
  expectedSvgPaths: string[] | null | undefined,
  fallbackStrokeCount: number,
  canvasSize = CANVAS_SIZE_PX
): StrokeCheckResult {
  const expectedCount =
    Array.isArray(expectedSvgPaths) && expectedSvgPaths.length > 0
      ? expectedSvgPaths.length
      : Math.max(1, fallbackStrokeCount || 1);
  const drawnCount = drawnStrokes.length;

  if (drawnCount === 0) {
    return {
      passed: false,
      score: 0,
      drawnCount,
      expectedCount,
      messageEn: 'Draw the Kanji strokes first before checking.',
      messageMy: 'စစ်ဆေးရန် ခန်ဂျီစုတ်ချက်များကို အရင်ရေးဆွဲပါ။',
    };
  }

  if (drawnCount !== expectedCount) {
    return {
      passed: false,
      score: Math.max(20, Math.round((Math.min(drawnCount, expectedCount) / Math.max(drawnCount, expectedCount)) * 75)),
      drawnCount,
      expectedCount,
      messageEn: `Stroke count mismatch: drew ${drawnCount}, expected ${expectedCount}.`,
      messageMy: `စုတ်ချက်အရေအတွက် မကိုက်ညီပါ (${drawnCount} ချက်ဆွဲထား · ${expectedCount} ချက်လိုအပ်)။`,
    };
  }

  if (!Array.isArray(expectedSvgPaths) || expectedSvgPaths.length === 0) {
    return {
      passed: true,
      score: 100,
      drawnCount,
      expectedCount,
      messageEn: `Correct stroke count (${drawnCount}/${expectedCount})!`,
      messageMy: `စုတ်ချက်အရေအတွက် မှန်ကန်ပါသည် (${drawnCount}/${expectedCount})!`,
    };
  }

  const scale = canvasSize / KANJIVG_VIEWBOX_SIZE;
  const maxAllowedDistance = canvasSize * 0.42;
  let matchedCount = 0;
  let firstBadIdx = -1;

  for (let i = 0; i < expectedSvgPaths.length; i++) {
    const anchor = extractSvgPathStart(expectedSvgPaths[i]);
    const userStart = drawnStrokes[i]?.points[0];
    if (!anchor || !userStart) {
      matchedCount += 1;
      continue;
    }
    const targetX = anchor.x * scale;
    const targetY = anchor.y * scale;
    const dist = Math.hypot(userStart.x - targetX, userStart.y - targetY);
    if (dist <= maxAllowedDistance) {
      matchedCount += 1;
    } else if (firstBadIdx === -1) {
      firstBadIdx = i + 1;
    }
  }

  const score = Math.round((matchedCount / expectedCount) * 100);
  const passed = score >= 75;

  if (passed) {
    return {
      passed: true,
      score,
      drawnCount,
      expectedCount,
      messageEn: `Great! ${matchedCount}/${expectedCount} strokes matched order (${score}%).`,
      messageMy: `ကောင်းမွန်ပါသည်! စုတ်ချက် ${matchedCount}/${expectedCount} ချက် မှန်ကန်ပါသည် (${score}%)။`,
    };
  }

  return {
    passed: false,
    score,
    drawnCount,
    expectedCount,
    messageEn: `Check stroke #${firstBadIdx > 0 ? firstBadIdx : 1} starting position (${score}% match).`,
    messageMy: `စုတ်ချက် #${firstBadIdx > 0 ? firstBadIdx : 1} စတင်သည့်နေရာကို Animation တွင် ပြန်ကြည့်ပြီး လေ့ကျင့်ပါ (${score}%)။`,
  };
}

/**
 * Combines KanjiStrokePlayer (Play/Pause/Replay stroke order) with an interactive
 * HTML5 pointer-drawing handwriting practice canvas (Trace Guide, Undo, Clear).
 */
export const KanjiHandwritingPad: React.FC<KanjiHandwritingPadProps> = ({
  char,
  strokeCount,
  size = 'md',
}) => {
  const [mode, setMode] = useState<'stroke' | 'write'>('stroke');
  const [showTraceGuide, setShowTraceGuide] = useState<boolean>(true);
  const [drawnStrokes, setDrawnStrokes] = useState<StrokeSegment[]>([]);
  const [checkResult, setCheckResult] = useState<StrokeCheckResult | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeStrokeRef = useRef<StrokeSegment | null>(null);
  const isDrawingRef = useRef<boolean>(false);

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

  // Reset drawing when inspected kanji changes
  useEffect(() => {
    setDrawnStrokes([]);
    setCheckResult(null);
    activeStrokeRef.current = null;
    isDrawingRef.current = false;
    redrawCanvas([], null);
  }, [char, redrawCanvas]);

  useEffect(() => {
    redrawCanvas(drawnStrokes, null);
  }, [drawnStrokes, mode, redrawCanvas]);

  const getPointerCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? canvas.width / rect.width : 1;
    const scaleY = rect.height > 0 ? canvas.height / rect.height : 1;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore synthetic event errors
    }
    const pt = getPointerCoords(e);
    isDrawingRef.current = true;
    activeStrokeRef.current = { points: [pt, pt] };
    redrawCanvas(drawnStrokes, activeStrokeRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    const pt = getPointerCoords(e);
    activeStrokeRef.current.points.push(pt);
    redrawCanvas(drawnStrokes, activeStrokeRef.current);
  };

  const finalizeStroke = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    if (finished && finished.points.length > 0) {
      setDrawnStrokes((prev) => [...prev, finished]);
    }
  };

  const handleUndo = () => {
    setCheckResult(null);
    setDrawnStrokes((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setCheckResult(null);
    setDrawnStrokes([]);
    activeStrokeRef.current = null;
    isDrawingRef.current = false;
    redrawCanvas([], null);
  };

  const handleCheckStrokes = async () => {
    const svgPaths = await loadKanjiStrokes(char);
    const result = evaluateKanjiDrawing(drawnStrokes, svgPaths, strokeCount, CANVAS_SIZE_PX);
    setCheckResult(result);
  };

  const canvasOverlay =
    mode === 'write' ? (
      <div className="relative w-full h-full">
        {showTraceGuide && (
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-15"
          >
            <span className="text-7xl font-japanese-serif font-bold leading-none text-foreground">
              {char}
            </span>
          </div>
        )}
        <canvas
          ref={canvasRef}
          data-testid="kanji-handwriting-canvas"
          width={CANVAS_SIZE_PX}
          height={CANVAS_SIZE_PX}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finalizeStroke}
          onPointerCancel={finalizeStroke}
          aria-label={`Handwriting practice canvas for ${char}`}
          className="relative z-10 w-full h-full touch-none cursor-crosshair"
        />
      </div>
    ) : undefined;

  return (
    <div className="space-y-3" data-testid="kanji-handwriting-pad">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <SegmentedControl<'stroke' | 'write'>
          ariaLabel="Kanji study pad mode"
          variant="primary"
          size="sm"
          value={mode}
          onChange={setMode}
          options={[
            {
              value: 'stroke',
              label: 'Animation',
              icon: <Play className="w-3 h-3" />,
            },
            {
              value: 'write',
              label: 'Practice Writing (手書き)',
              icon: <PenTool className="w-3 h-3" />,
            },
          ]}
        />

        {mode === 'write' && (
          <span
            data-testid="kanji-handwriting-stroke-count"
            className="text-[11px] font-mono text-muted-foreground tabular-nums"
          >
            Drawn: <strong className="text-foreground">{drawnStrokes.length}</strong> / {strokeCount} 画
          </span>
        )}
      </div>

      <KanjiStrokePlayer
        char={char}
        strokeCount={strokeCount}
        size={size}
        showControls={mode === 'stroke'}
        showStepPills={false}
        overlay={canvasOverlay}
        hideStrokesForOverlay={mode === 'write'}
      />

      {mode === 'write' && (
        <div className="space-y-2.5">
          <div
            data-testid="kanji-handwriting-controls"
            className="flex items-center justify-center gap-2 flex-wrap"
          >
            <Button
              type="button"
              variant={showTraceGuide ? 'tint-indigo' : 'secondary'}
              size="xs"
              onClick={() => setShowTraceGuide((prev) => !prev)}
              leftIcon={showTraceGuide ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            >
              {showTraceGuide ? 'Guide: On' : 'Guide: Blank'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={handleUndo}
              disabled={drawnStrokes.length === 0}
              leftIcon={<Undo2 className="w-3.5 h-3.5" />}
            >
              Undo
            </Button>
            <Button
              type="button"
              variant="tint-rose"
              size="xs"
              onClick={handleClear}
              disabled={drawnStrokes.length === 0}
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Clear
            </Button>
            <Button
              data-testid="kanji-handwriting-check-btn"
              type="button"
              variant="primary"
              size="xs"
              onClick={handleCheckStrokes}
              leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
            >
              Check
            </Button>
          </div>

          {checkResult && (
            <div
              data-testid="kanji-handwriting-feedback"
              className={`p-2.5 rounded-xl border text-xs flex items-start gap-2 ${
                checkResult.passed
                  ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]'
                  : 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)] text-[var(--tone-amber-fg)]'
              }`}
            >
              {checkResult.passed ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                <div className="font-semibold">{checkResult.messageEn}</div>
                <div className="font-myanmar leading-[1.68] py-0.5 text-[11px]">
                  {checkResult.messageMy}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
