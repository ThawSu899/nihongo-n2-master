import React, { useRef, useState, useEffect, useCallback } from 'react';
import { PenTool, Eye, EyeOff, Undo2, Trash2, Play } from 'lucide-react';
import { KanjiStrokePlayer } from './KanjiStrokePlayer';
import { Button } from './ui/Button';
import { SegmentedControl } from './ui/SegmentedControl';

export interface KanjiHandwritingPadProps {
  char: string;
  strokeCount: number;
  size?: 'sm' | 'md' | 'lg';
}

interface StrokeSegment {
  points: Array<{ x: number; y: number }>;
}

const CANVAS_SIZE_PX = 200;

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
      ctx.strokeStyle = isDark ? '#a5b4fc' : '#312e81';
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
    setDrawnStrokes((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setDrawnStrokes([]);
    activeStrokeRef.current = null;
    isDrawingRef.current = false;
    redrawCanvas([], null);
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
        </div>
      )}
    </div>
  );
};
