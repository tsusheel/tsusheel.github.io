import { useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";

interface TrailPoint {
  x: number;
  y: number;
  time: number;
}

const TRAIL_LIFETIME_MS = 950;
const MIN_DISTANCE_SQ = 1.5;
const MAX_POINTS = 140;
const PASSES = 6;

/**
 * Subtle, GPU-friendly canvas mouse trail scoped to its positioned parent container.
 * Uses two-stage pointer smoothing and nested continuous quadratic Bezier passes
 * for a silky, seam-free line that idles at 0% CPU when stationary.
 */
export function MouseTrail() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointsRef = useRef<TrailPoint[]>([]);
  const targetRef = useRef<{ x: number; y: number } | null>(null);
  const midRef = useRef<{ x: number; y: number } | null>(null);
  const headRef = useRef<{ x: number; y: number } | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const { theme } = useTheme();
  const isDarkRef = useRef(theme === "dark");

  useEffect(() => {
    isDarkRef.current = theme === "dark";
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    if (!canvas || !container) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (prefersReducedMotion || !hasFinePointer) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = container.clientWidth;
    let height = container.clientHeight;

    const updateSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = container.clientWidth;
      height = container.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    const strokeContinuousCurve = (pts: TrailPoint[], startIdx: number) => {
      const endIdx = pts.length - 1;
      if (endIdx - startIdx < 1) return;

      ctx.beginPath();
      ctx.moveTo(pts[startIdx].x, pts[startIdx].y);

      if (endIdx - startIdx === 1) {
        ctx.lineTo(pts[endIdx].x, pts[endIdx].y);
      } else {
        for (let i = startIdx + 1; i < endIdx; i++) {
          const p0 = pts[i];
          const p1 = pts[i + 1];
          const midX = (p0.x + p1.x) * 0.5;
          const midY = (p0.y + p1.y) * 0.5;
          ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
        }
        ctx.lineTo(pts[endIdx].x, pts[endIdx].y);
      }

      ctx.stroke();
    };

    const draw = (now: number) => {
      const dt = lastFrameRef.current
        ? Math.min((now - lastFrameRef.current) / 1000, 0.05)
        : 1 / 60;
      lastFrameRef.current = now;

      const points = pointsRef.current;
      const target = targetRef.current;
      const mid = midRef.current;
      const head = headRef.current;

      // Two-stage exponential smoothing eliminates pointer jitter & sharp kinks
      if (target && mid && head) {
        const f1 = 1 - Math.exp(-dt * 26);
        mid.x += (target.x - mid.x) * f1;
        mid.y += (target.y - mid.y) * f1;

        const f2 = 1 - Math.exp(-dt * 22);
        const nextX = head.x + (mid.x - head.x) * f2;
        const nextY = head.y + (mid.y - head.y) * f2;
        const dx = nextX - head.x;
        const dy = nextY - head.y;

        if (dx * dx + dy * dy >= MIN_DISTANCE_SQ) {
          head.x = nextX;
          head.y = nextY;
          points.push({ x: nextX, y: nextY, time: now });
          if (points.length > MAX_POINTS) {
            points.shift();
          }
        }
      }

      // Prune expired points
      while (points.length > 0 && now - points[0].time > TRAIL_LIFETIME_MS) {
        points.shift();
      }

      ctx.clearRect(0, 0, width, height);

      if (points.length < 2) {
        const settled =
          !target ||
          !head ||
          (Math.abs(target.x - head.x) < 0.5 && Math.abs(target.y - head.y) < 0.5);
        if (settled) {
          rafRef.current = null;
          lastFrameRef.current = 0;
          return;
        }
        rafRef.current = requestAnimationFrame(draw);
        return;
      }

      const isDark = isDarkRef.current;
      const newestPoint = points[points.length - 1];
      const headLife = Math.max(0, 1 - (now - newestPoint.time) / TRAIL_LIFETIME_MS);
      const fadeOut = Math.pow(headLife, 1.25);

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const passAlpha = (isDark ? 0.044 : 0.032) * fadeOut;

      for (let p = 0; p < PASSES; p++) {
        const startIdx = Math.floor((p / PASSES) * (points.length - 1));
        if (points.length - 1 - startIdx < 1) continue;

        const t = (p + 1) / PASSES;
        ctx.lineWidth = 1.0 + 1.25 * t;
        ctx.strokeStyle = isDark
          ? `rgba(45, 212, 191, ${passAlpha.toFixed(4)})`
          : `rgba(13, 148, 136, ${passAlpha.toFixed(4)})`;

        // Apply subtle glow only on the base pass so blur never beads up
        if (p === 0) {
          ctx.shadowBlur = 12;
          ctx.shadowColor = isDark
            ? `rgba(45, 212, 191, ${(0.24 * fadeOut).toFixed(4)})`
            : `rgba(20, 184, 166, ${(0.16 * fadeOut).toFixed(4)})`;
        } else {
          ctx.shadowBlur = 0;
        }

        strokeContinuousCurve(points, startIdx);
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    const startLoop = () => {
      if (rafRef.current === null) {
        lastFrameRef.current = performance.now();
        rafRef.current = requestAnimationFrame(draw);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;

      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (x < 0 || x > rect.width || y < 0 || y > rect.height) {
        targetRef.current = null;
        return;
      }

      const now = performance.now();
      const wasOutside = targetRef.current === null;
      targetRef.current = { x, y };

      if (wasOutside || !headRef.current || !midRef.current || pointsRef.current.length === 0) {
        midRef.current = { x, y };
        headRef.current = { x, y };
        pointsRef.current.push({ x, y, time: now });
      }

      startLoop();
    };

    const handlePointerLeave = () => {
      targetRef.current = null;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    container.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      resizeObserver.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 z-0 w-full h-full pointer-events-none"
    />
  );
}
