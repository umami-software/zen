import { useEffect, useRef } from 'react';

interface Point {
  x: number;
  y: number;
}

interface Bristle {
  offset: number; // -0.5..0.5 across the brush
  width: number; // fraction of brush width
  alpha: number;
  tone: number; // 0 = darkest ink, 1 = lightest
  uStart: number;
  uEnd: number;
  wobbleFreq: number;
  wobbleAmp: number;
  wobblePhase: number;
  gaps: Array<[number, number]>; // dry-brush breaks along the stroke
}

interface Geometry {
  w: number;
  h: number;
  brushWidth: number;
  xs: Float32Array[];
  ys: Float32Array[];
  washL: Point[];
  washR: Point[];
}

interface Stroke {
  p: [Point, Point, Point, Point]; // normalized 0..1 control points
  widthRatio: number;
  opacity: number;
  pressureSeed: number;
  bristles: Bristle[];
  start: number; // seconds
  paint: number;
  hold: number;
  fade: number;
  geometry?: Geometry;
}

const SAMPLES = 72;
const SLOTS = 7;

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const range = (min: number, max: number) => min + Math.random() * (max - min);

function cubicPoint(p: Stroke['p'], u: number): Point {
  const inv = 1 - u;
  const a = inv * inv * inv;
  const b = 3 * inv * inv * u;
  const c = 3 * inv * u * u;
  const d = u * u * u;
  return {
    x: a * p[0].x + b * p[1].x + c * p[2].x + d * p[3].x,
    y: a * p[0].y + b * p[1].y + c * p[2].y + d * p[3].y,
  };
}

function cubicTangent(p: Stroke['p'], u: number): Point {
  const inv = 1 - u;
  return {
    x: 3 * inv * inv * (p[1].x - p[0].x) + 6 * inv * u * (p[2].x - p[1].x) + 3 * u * u * (p[3].x - p[2].x),
    y: 3 * inv * inv * (p[1].y - p[0].y) + 6 * inv * u * (p[2].y - p[1].y) + 3 * u * u * (p[3].y - p[2].y),
  };
}

// Brush touches down blunt, swells slightly, then lifts off into a thin tail.
function pressure(u: number, seed: number): number {
  const entry = 0.7 + 0.3 * smoothstep(0, 0.09, u);
  const tail = u > 0.5 ? Math.max(0.05, ((1 - u) / 0.5) ** 0.85) : 1;
  const swell = 1 + 0.12 * Math.sin(u * Math.PI * 1.6 + seed);
  return entry * tail * swell;
}

function createBristles(dryness: number): Bristle[] {
  const count = Math.round(range(26, 40));
  const bristles: Bristle[] = [];

  for (let i = 0; i < count; i++) {
    const base = i / (count - 1) - 0.5;
    const offset = clamp(base + (Math.random() - 0.5) * (0.8 / count), -0.5, 0.5);
    const edge = Math.abs(offset) * 2;

    const gaps: Array<[number, number]> = [];
    const gapCount = Math.floor(Math.random() * (1 + dryness * (2 + edge * 4)));
    for (let g = 0; g < gapCount; g++) {
      // Ink runs out toward the end of the stroke and on the outer bristles
      const at = 0.3 + Math.random() ** 0.6 * 0.68;
      gaps.push([at, at + range(0.01, 0.04 + dryness * 0.08)]);
    }

    bristles.push({
      offset,
      width: range(0.02, 0.07) * (1 - edge * 0.4),
      alpha: range(0.35, 1) * (1 - edge * 0.45),
      tone: Math.random(),
      uStart: Math.random() * 0.012 + edge * edge * range(0.03, 0.09),
      uEnd: 1 - edge * range(0.12, 0.42) - Math.random() * 0.04,
      wobbleFreq: range(1.5, 5),
      wobbleAmp: range(0.008, 0.03),
      wobblePhase: Math.random() * Math.PI * 2,
      gaps,
    });
  }

  return bristles;
}

function spawnStroke(start: number): Stroke {
  const r = Math.random();
  // Mostly horizontal sweeps, some diagonals, a few vertical arcs
  let angle =
    r < 0.55 ? range(-0.25, 0.25) : r < 0.85 ? range(0.35, 0.75) * Math.sign(Math.random() - 0.5) : Math.PI / 2 + range(-0.3, 0.3);
  if (Math.random() < 0.5) angle += Math.PI;

  // Keep the stroke's centre out of the middle of the hero
  const ring = range(0.2, 0.42);
  const theta = Math.random() * Math.PI * 2;
  const c = { x: 0.5 + Math.cos(theta) * ring, y: 0.5 + Math.sin(theta) * ring };

  const len = range(0.45, 0.95);
  const dir = { x: Math.cos(angle), y: Math.sin(angle) };
  const n = { x: -dir.y, y: dir.x };
  const bend = range(-0.22, 0.22);
  const p0 = { x: c.x - (dir.x * len) / 2, y: c.y - (dir.y * len) / 2 };
  const at = (t: number, b: number) => ({
    x: p0.x + dir.x * len * t + n.x * b,
    y: p0.y + dir.y * len * t + n.y * b,
  });

  const dryness = Math.random();

  return {
    p: [p0, at(0.3, bend * range(0.6, 1.4)), at(0.7, bend * range(-0.4, 1.2)), at(1, range(-0.04, 0.04))],
    widthRatio: range(0.05, 0.14),
    opacity: range(0.14, 0.26),
    pressureSeed: Math.random() * Math.PI * 2,
    bristles: createBristles(dryness),
    start,
    paint: range(1.4, 2.6),
    hold: range(3.5, 7),
    fade: range(2.5, 4.5),
  };
}

function buildGeometry(stroke: Stroke, w: number, h: number): Geometry {
  const pts = stroke.p.map((pt) => ({ x: pt.x * w, y: pt.y * h })) as Stroke['p'];
  const brushWidth = clamp(Math.min(w, h) * stroke.widthRatio, 28, 190);

  const spine: Point[] = [];
  const normals: Point[] = [];
  const press: number[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const u = i / SAMPLES;
    const tan = cubicTangent(pts, u);
    const len = Math.hypot(tan.x, tan.y) || 1;
    spine.push(cubicPoint(pts, u));
    normals.push({ x: -tan.y / len, y: tan.x / len });
    press.push(pressure(u, stroke.pressureSeed));
  }

  const xs: Float32Array[] = [];
  const ys: Float32Array[] = [];
  for (const b of stroke.bristles) {
    const bx = new Float32Array(SAMPLES + 1);
    const by = new Float32Array(SAMPLES + 1);
    for (let i = 0; i <= SAMPLES; i++) {
      const u = i / SAMPLES;
      const splay = 1 + 0.35 * u * u; // bristles fan out as the brush dries
      const wobble = Math.sin(u * Math.PI * b.wobbleFreq + b.wobblePhase) * b.wobbleAmp;
      const d = (b.offset * splay + wobble) * brushWidth * press[i];
      bx[i] = spine[i].x + normals[i].x * d;
      by[i] = spine[i].y + normals[i].y * d;
    }
    xs.push(bx);
    ys.push(by);
  }

  const washL: Point[] = [];
  const washR: Point[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const u = i / SAMPLES;
    // Tucked under the bristles, rounded at touch-down
    const half = brushWidth * 0.42 * press[i] * (0.25 + 0.75 * smoothstep(0, 0.07, u));
    washL.push({ x: spine[i].x + normals[i].x * half, y: spine[i].y + normals[i].y * half });
    washR.push({ x: spine[i].x - normals[i].x * half, y: spine[i].y - normals[i].y * half });
  }

  return { w, h, brushWidth, xs, ys, washL, washR };
}

function inGap(gaps: Bristle['gaps'], u: number) {
  for (let g = 0; g < gaps.length; g++) {
    if (u >= gaps[g][0] && u <= gaps[g][1]) return true;
  }
  return false;
}

function drawStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  head: number,
  alpha: number,
  isDark: boolean,
  w: number,
  h: number,
) {
  if (head <= 0 || alpha <= 0) return;
  if (!stroke.geometry || stroke.geometry.w !== w || stroke.geometry.h !== h) {
    stroke.geometry = buildGeometry(stroke, w, h);
  }
  const g = stroke.geometry;
  const headPos = head * SAMPLES;
  const headIdx = Math.floor(headPos);
  const headFrac = headPos - headIdx;

  // Soft ink body beneath the bristles
  ctx.globalAlpha = stroke.opacity * 0.22 * alpha;
  ctx.fillStyle = isDark ? 'rgb(225,225,225)' : 'rgb(24,24,24)';
  ctx.beginPath();
  ctx.moveTo(g.washL[0].x, g.washL[0].y);
  for (let i = 1; i <= headIdx; i++) ctx.lineTo(g.washL[i].x, g.washL[i].y);
  for (let i = headIdx; i >= 0; i--) ctx.lineTo(g.washR[i].x, g.washR[i].y);
  ctx.closePath();
  ctx.fill();

  for (let b = 0; b < stroke.bristles.length; b++) {
    const bristle = stroke.bristles[b];
    const endPos = Math.min(bristle.uEnd * SAMPLES, headPos);
    const startIdx = Math.ceil(bristle.uStart * SAMPLES);
    if (endPos <= startIdx + 1) continue;

    const gray = isDark ? Math.round(240 - bristle.tone * 70) : Math.round(14 + bristle.tone * 60);
    ctx.strokeStyle = `rgb(${gray},${gray},${gray})`;
    ctx.globalAlpha = stroke.opacity * bristle.alpha * alpha;
    ctx.lineWidth = Math.max(0.8, g.brushWidth * bristle.width);

    const bx = g.xs[b];
    const by = g.ys[b];
    const endIdx = Math.floor(endPos);
    let pen = false;

    ctx.beginPath();
    for (let i = startIdx; i <= endIdx; i++) {
      if (inGap(bristle.gaps, i / SAMPLES)) {
        pen = false;
        continue;
      }
      if (pen) ctx.lineTo(bx[i], by[i]);
      else ctx.moveTo(bx[i], by[i]);
      pen = true;
    }
    // Interpolate the leading tip so the brush head moves smoothly
    if (pen && endPos === headPos && headFrac > 0 && endIdx < SAMPLES) {
      ctx.lineTo(
        bx[endIdx] + (bx[endIdx + 1] - bx[endIdx]) * headFrac,
        by[endIdx] + (by[endIdx + 1] - by[endIdx]) * headFrac,
      );
    }
    ctx.stroke();
  }
}

function getThemeIsDark(): boolean {
  if (typeof document === 'undefined') return false;
  return (
    document.documentElement.getAttribute('data-theme') === 'dark' ||
    document.documentElement.classList.contains('dark')
  );
}

export function BrushStrokeBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMotionQuery.matches;
    let isDark = getThemeIsDark();
    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let startTime = performance.now();
    let pausedAt = 0;

    // Stagger the first strokes so the page paints itself in on load
    const strokes: Stroke[] = Array.from({ length: SLOTS }, (_, i) => spawnStroke(0.2 + i * 1.1));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.parentElement?.getBoundingClientRect();
      width = rect?.width || window.innerWidth;
      height = rect?.height || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawVeil = () => {
      // Keep the centred typography crisp whatever is painted behind it
      const cx = width * 0.5;
      const cy = height * 0.5;
      const veil = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * 0.36);
      const c = isDark ? '10, 10, 10' : '255, 255, 255';
      veil.addColorStop(0, `rgba(${c}, 0.7)`);
      veil.addColorStop(0.5, `rgba(${c}, 0.3)`);
      veil.addColorStop(1, `rgba(${c}, 0)`);
      ctx.globalAlpha = 1;
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, width, height);
    };

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let s = 0; s < strokes.length; s++) {
        let stroke = strokes[s];
        const life = stroke.paint + stroke.hold + stroke.fade;
        if (time > stroke.start + life) {
          stroke = spawnStroke(time + range(0.2, 1.6));
          strokes[s] = stroke;
        }

        const t = time - stroke.start;
        if (t <= 0) continue;
        const head = easeInOutCubic(clamp(t / stroke.paint, 0, 1));
        const fadeT = clamp((t - stroke.paint - stroke.hold) / stroke.fade, 0, 1);
        drawStroke(ctx, stroke, head, 1 - easeInOutCubic(fadeT), isDark, width, height);
      }

      drawVeil();
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const stroke of strokes.slice(0, 5)) drawStroke(ctx, stroke, 1, 1, isDark, width, height);
      drawVeil();
    };

    const tick = (now: number) => {
      drawFrame((now - startTime) * 0.001);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      window.cancelAnimationFrame(rafId);
      if (reducedMotion) drawStatic();
      else rafId = window.requestAnimationFrame(tick);
    };

    resize();
    startLoop();

    const handleResize = () => {
      resize();
      if (reducedMotion) drawStatic();
    };

    const handleVisibility = () => {
      if (reducedMotion) return;
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
        pausedAt = performance.now();
      } else {
        if (pausedAt) {
          startTime += performance.now() - pausedAt;
          pausedAt = 0;
        }
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      startLoop();
    };

    const themeObserver = new MutationObserver(() => {
      isDark = getThemeIsDark();
      if (reducedMotion) drawStatic();
    });

    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });

    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);
    reducedMotionQuery.addEventListener('change', handleMotionChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      reducedMotionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <div className="zen-brush-backdrop" aria-hidden="true">
      <div className="zen-brush-wash" />
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
