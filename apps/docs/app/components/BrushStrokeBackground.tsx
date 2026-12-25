import { useEffect, useRef } from 'react';

interface Point {
  x: number;
  y: number;
}

interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

// One pull of the brush. Lengths are in brush widths and angles in radians.
interface Leg {
  length: number;
  curve: number; // how far the heading swings over the leg
  pivot?: number; // sharp turn on the spot before the leg begins
}

interface Stroke {
  // Spine in CSS pixels, relative to the viewport centre so it tracks the hero on resize
  spine: Point[];
  centroid: Point;
  gesture: number; // index into GESTURES
  pressure: number[]; // brush width at each spine point, as a multiple of halfWidth
  halfWidth: number;
  length: number;
  drySide: number; // which edge of the brush runs dry: -1 or 1
  dryEdge: number; // how dry that edge is, from 0 (fully inked)
  dryStart: number; // 0..1 along the stroke where the ink begins to run out
  seed: number;
  start: number; // seconds
  paint: number;
  hold: number;
  fade: number;
}

const SLOTS = 4;
const SAMPLES = 240;
const VERTEX_COUNT = (SAMPLES + 1) * 2;
const FLOATS_PER_VERTEX = 4; // x, y, distance along the stroke, position across it
const EDGE_PAD = 1.08; // ribbon overhang that leaves room for ragged edges
const MAX_DPR = 2;
const TEXT_MARGIN = 20;

const VERTEX_SHADER = `#version 300 es
precision highp float;

layout(location = 0) in vec2 a_pos;
layout(location = 1) in vec2 a_brush;

uniform vec2 u_resolution;

out vec2 v_brush;

void main() {
  vec2 clip = a_pos / u_resolution * 2.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_brush = a_brush;
}
`;

// Every pixel is either ink or paper. Streaky noise, stretched along the stroke like
// bristle tracks, is compared with how dry the brush is at that point: a loaded brush
// covers everything, a dry one leaves only the strongest tracks.
const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform float u_halfWidth;
uniform float u_length;
uniform float u_seed;
uniform float u_drySide;
uniform float u_dryEdge;
uniform float u_dryStart;
uniform float u_head;
uniform float u_fade;
uniform float u_ink;

in vec2 v_brush;
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  float along = v_brush.x / u_halfWidth;
  float across = v_brush.y;
  float t = v_brush.x / u_length;
  float side = across * u_drySide;
  float lane = across * u_halfWidth;

  float tracks =
    0.42 * noise(vec2(lane * 0.075 + u_seed, along * 0.3)) +
    0.36 * noise(vec2(lane * 0.23 + u_seed * 1.7, along * 0.55)) +
    0.22 * noise(vec2(lane * 0.4 + u_seed * 2.3, v_brush.x * 0.09));
  tracks = clamp((tracks - 0.5) * 1.5 + 0.5, 0.0, 1.0);

  // Bristles touch down, run out and lead the stroke at slightly different points
  float bristle = noise(vec2(lane * 0.12 + u_seed * 3.1, 7.0));

  float dry = -0.12;

  float ragged =
    0.09 * noise(vec2(along * 1.3, u_seed + sign(across) * 9.0)) +
    0.04 * noise(vec2(v_brush.x * 0.12, u_seed + sign(across) * 5.0));
  dry += 1.3 * smoothstep(0.93, 1.06, abs(across) + ragged);

  float patchy = noise(vec2(along * 0.45, u_seed * 1.3));
  dry += u_dryEdge * smoothstep(0.1, 1.0, side) * smoothstep(0.15, 0.75, patchy + t * 0.4);

  dry += 0.55 * u_dryEdge * smoothstep(0.55, 0.9, noise(vec2(along * 0.28, u_seed * 2.9)));

  dry += 1.3 * smoothstep(u_dryStart, 1.0, t + side * 0.1 + (bristle - 0.5) * 0.12);
  dry += 1.3 * (1.0 - smoothstep(0.0, 0.16, along - bristle * 0.14));
  dry += 1.3 * smoothstep(-0.9, 0.0, along - u_head / u_halfWidth + bristle * 0.5);
  dry += 1.1 * u_fade;

  float ink = tracks - dry;
  float a = clamp(ink / max(fwidth(ink), 0.0001) + 0.5, 0.0, 1.0);
  a *= 1.0 - smoothstep(0.35, 1.0, u_fade);
  outColor = vec4(vec3(u_ink) * a, a);
}
`;

const UNIFORMS = [
  'u_resolution',
  'u_halfWidth',
  'u_length',
  'u_seed',
  'u_drySide',
  'u_dryEdge',
  'u_dryStart',
  'u_head',
  'u_fade',
  'u_ink',
] as const;

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const range = (min: number, max: number) => min + Math.random() * (max - min);
const randomSign = () => (Math.random() < 0.5 ? -1 : 1);

// Strokes are built from a few calligraphic gestures, mirrored at random
const GESTURES: Array<() => Leg[]> = [
  // Broad arc
  () => [{ length: range(5.5, 8), curve: range(1.3, 2.3) }],
  // S-curve
  () => [
    { length: range(3, 4.5), curve: range(1.3, 2.2) },
    { length: range(3.5, 5), curve: -range(1.5, 2.5) },
  ],
  // Long sweep that doubles back, then rolls over into a second sweep
  () => [
    { length: range(3.5, 5), curve: range(0.3, 0.8) },
    { length: range(1.8, 2.6), curve: range(0.2, 0.5), pivot: -range(2.3, 2.7) },
    { length: range(3.5, 5), curve: range(0.8, 1.4), pivot: range(1.2, 1.8) },
  ],
  // Zig-zag
  () => {
    const count = Math.random() < 0.5 ? 3 : 4;
    return Array.from({ length: count }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      return {
        length: range(1.8, 3.2) * (i === count - 1 ? 1.4 : 1),
        curve: range(0.2, 0.8) * side,
        pivot: i ? range(1.7, 2.5) * side : 0,
      };
    });
  },
  // Open circle
  () => [{ length: range(8.5, 11), curve: range(4.3, 5.3) }],
  // Short bar, turned down into a curling tail
  () => [
    { length: range(2, 3), curve: -range(0.2, 0.5) },
    { length: range(4, 5.5), curve: range(1, 1.8), pivot: range(1.4, 2.1) },
  ],
  // Long curve finished with a hook
  () => [
    { length: range(4.5, 6), curve: range(0.9, 1.6) },
    { length: range(1.6, 2.4), curve: -range(0.4, 0.9), pivot: -range(1.7, 2.3) },
  ],
];

const PIVOT_LENGTH = 0.7;

// Smoothly interpolates between [position, value] knots
function interpolate(knots: Array<[number, number]>, at: number): number {
  const next = knots.findIndex(knot => knot[0] >= at);
  if (next < 0) return knots[knots.length - 1][1];
  if (next === 0) return knots[0][1];
  const [a, from] = knots[next - 1];
  const [b, to] = knots[next];
  return from + (to - from) * smoothstep(a, b, at);
}

function createStroke(width: number, height: number, gesture: number, scale: number): Stroke {
  const legs = GESTURES[gesture]();
  const mirror = randomSign();
  const seed = range(10, 200);

  // Lay the legs end to end, in brush widths, noting where to turn and how hard to press
  const turns: Array<{ from: number; to: number; angle: number }> = [];
  const pivots: number[] = [];
  const knots: Array<[number, number]> = [[0, range(0.75, 1.05)]];
  let total = 0;
  // Alternate between leaning on the brush and easing off, so legs swell and thin out
  let heavy = Math.random() < 0.5;
  for (const leg of legs) {
    if (leg.pivot) {
      turns.push({ from: total, to: total + PIVOT_LENGTH, angle: leg.pivot * mirror });
      pivots.push(total + PIVOT_LENGTH / 2);
      knots.push([total + PIVOT_LENGTH / 2, range(0.8, 1.2)]);
      total += PIVOT_LENGTH;
    }
    turns.push({ from: total, to: total + leg.length, angle: leg.curve * mirror });
    knots.push([
      total + leg.length * range(0.35, 0.65),
      heavy ? range(1.05, 1.35) : range(0.5, 0.8),
    ]);
    heavy = !heavy;
    total += leg.length;
  }
  knots.push([total, range(0.3, 0.75)]);

  // Longer gestures use a finer brush
  const brush =
    clamp(Math.min(width, height) * range(0.13, 0.25) * Math.sqrt(6 / total), 40, 210) * scale;
  const length = brush * total;

  // Walk the path one step at a time, steering as we go
  const heading = Math.random() * Math.PI * 2;
  const step = length / SAMPLES;
  const spine: Point[] = [{ x: 0, y: 0 }];
  const centroid = { x: 0, y: 0 };
  for (let i = 1; i <= SAMPLES; i++) {
    const at = ((i - 0.5) / SAMPLES) * total;
    let angle = heading;
    for (const turn of turns) {
      angle += turn.angle * clamp((at - turn.from) / (turn.to - turn.from), 0, 1);
    }
    const prev = spine[i - 1];
    const next = { x: prev.x + Math.cos(angle) * step, y: prev.y + Math.sin(angle) * step };
    spine.push(next);
    centroid.x += next.x / SAMPLES;
    centroid.y += next.y / SAMPLES;
  }

  const target = { x: range(-0.45, 0.45) * width, y: range(-0.42, 0.42) * height };
  for (const point of spine) {
    point.x += target.x - centroid.x;
    point.y += target.y - centroid.y;
  }

  // Pivots are lumpy: bristles bunch up and splay rather than sweep a clean arc
  const pressure = spine.map((_, i) => {
    const at = (i / SAMPLES) * total;
    return pivots.reduce(
      (press, pivot) => {
        const away = (at - pivot) * 2;
        return press + Math.exp(-(away ** 2)) * 0.13 * Math.sin(away * 7 + seed);
      },
      interpolate(knots, at),
    );
  });

  return {
    gesture,
    spine,
    centroid: target,
    pressure,
    halfWidth: brush / 2,
    length,
    drySide: randomSign(),
    dryEdge: range(0.5, 1.1),
    dryStart: range(0.35, 0.7),
    seed,
    start: 0,
    paint: range(1.2, 1.8) * Math.sqrt(total / 6),
    hold: range(3, 5),
    fade: range(0.5, 0.9),
  };
}

// Strokes may run off the page, but not so far that their shape is lost
function isVisible(stroke: Stroke, width: number, height: number): boolean {
  const inside = stroke.spine.filter(
    ({ x, y }) => Math.abs(x) < width / 2 && Math.abs(y) < height / 2,
  );
  return inside.length > stroke.spine.length * 0.75;
}

function isClear(stroke: Stroke, blocked: Rect[]): boolean {
  return blocked.every(rect =>
    stroke.spine.every(({ x, y }, i) => {
      const reach = stroke.halfWidth * stroke.pressure[i] * EDGE_PAD + TEXT_MARGIN;
      const dx = Math.max(rect.left - x, 0, x - rect.right);
      const dy = Math.max(rect.top - y, 0, y - rect.bottom);
      return dx * dx + dy * dy > reach * reach;
    }),
  );
}

// Try a handful of strokes that miss the text and keep the one with the most space around it
function placeStroke(
  width: number,
  height: number,
  blocked: Rect[],
  others: Stroke[],
  start: number,
): Stroke | null {
  // Never show the same gesture twice at once
  const gestures = GESTURES.map((_, i) => i).filter(i => others.every(o => o.gesture !== i));
  let best: Stroke | null = null;
  let bestSpace = -1;
  let found = 0;

  for (let attempt = 0; attempt < 240 && found < 8; attempt++) {
    const gesture = gestures[Math.floor(Math.random() * gestures.length)];
    const stroke = createStroke(width, height, gesture, 1 - 0.5 * (attempt / 240));
    if (!isVisible(stroke, width, height) || !isClear(stroke, blocked)) continue;
    found++;
    const space = Math.min(
      ...others.map(other =>
        Math.hypot(
          (other.centroid.x - stroke.centroid.x) / width,
          (other.centroid.y - stroke.centroid.y) / height,
        ),
      ),
      2,
    );
    if (space > bestSpace) {
      best = stroke;
      bestSpace = space;
    }
  }

  if (best) best.start = start;
  return best;
}

function buildRibbon(stroke: Stroke): Float32Array {
  const { spine, pressure, halfWidth, length } = stroke;
  const data = new Float32Array(VERTEX_COUNT * FLOATS_PER_VERTEX);
  let o = 0;

  for (let i = 0; i <= SAMPLES; i++) {
    const t = i / SAMPLES;
    const prev = spine[Math.max(0, i - 1)];
    const next = spine[Math.min(SAMPLES, i + 1)];
    const len = Math.hypot(next.x - prev.x, next.y - prev.y) || 1;
    const nx = -(next.y - prev.y) / len;
    const ny = (next.x - prev.x) / len;

    // Rounded touch-down
    const entry = 1 - (1 - clamp((t * length) / (halfWidth * 0.9), 0, 1)) ** 2;
    const reach = halfWidth * (0.6 + 0.4 * entry) * pressure[i];

    for (const side of [-EDGE_PAD, EDGE_PAD]) {
      data[o++] = spine[i].x + nx * reach * side;
      data[o++] = spine[i].y + ny * reach * side;
      data[o++] = t * length;
      data[o++] = side;
    }
  }

  return data;
}

function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
  });
  if (!gl) return null;

  let uniforms = {} as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
  let buffers: WebGLBuffer[] = [];
  let uploaded: Array<Stroke | null> = [];

  const init = (): boolean => {
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX_SHADER],
      [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return false;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;

    // biome-ignore lint/correctness/useHookAtTopLevel: WebGL's useProgram is not a React hook
    gl.useProgram(program);
    uniforms = Object.fromEntries(
      UNIFORMS.map(name => [name, gl.getUniformLocation(program, name)]),
    ) as typeof uniforms;
    buffers = Array.from({ length: SLOTS }, () => gl.createBuffer());
    uploaded = Array.from({ length: SLOTS }, () => null);

    gl.enableVertexAttribArray(0);
    gl.enableVertexAttribArray(1);
    // Overlapping ink merges into one shape instead of stacking up
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX);
    gl.viewport(0, 0, canvas.width, canvas.height);
    return true;
  };

  if (!init()) return null;

  return {
    init,

    resize(width: number, height: number, dpr: number) {
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    },

    begin(width: number, height: number, isDark: boolean) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uniforms.u_resolution, width, height);
      gl.uniform1f(uniforms.u_ink, isDark ? 0.9 : 0.07);
    },

    // `head` is how much has been painted and `fade` how much has worn away, both 0..1
    draw(slot: number, stroke: Stroke, head: number, fade: number) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[slot]);
      if (uploaded[slot] !== stroke) {
        gl.bufferData(gl.ARRAY_BUFFER, buildRibbon(stroke), gl.STATIC_DRAW);
        uploaded[slot] = stroke;
      }
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, FLOATS_PER_VERTEX * 4, 0);
      gl.vertexAttribPointer(1, 2, gl.FLOAT, false, FLOATS_PER_VERTEX * 4, 8);

      gl.uniform1f(uniforms.u_halfWidth, stroke.halfWidth);
      gl.uniform1f(uniforms.u_length, stroke.length);
      gl.uniform1f(uniforms.u_seed, stroke.seed);
      gl.uniform1f(uniforms.u_drySide, stroke.drySide);
      gl.uniform1f(uniforms.u_dryEdge, stroke.dryEdge);
      gl.uniform1f(uniforms.u_dryStart, stroke.dryStart);
      gl.uniform1f(uniforms.u_head, head * (stroke.length + stroke.halfWidth * 1.5));
      gl.uniform1f(uniforms.u_fade, fade);

      // Skip the part of the ribbon the brush hasn't reached
      const painted = Math.min(SAMPLES, Math.ceil(head * (SAMPLES + 20)));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, (painted + 1) * 2);
    },

    destroy() {
      for (const buffer of buffers) gl.deleteBuffer(buffer);
      const program = gl.getParameter(gl.CURRENT_PROGRAM);
      if (program) gl.deleteProgram(program);
    },
  };
}

function getThemeIsDark(): boolean {
  return (
    document.documentElement.getAttribute('data-theme') === 'dark' ||
    document.documentElement.classList.contains('dark')
  );
}

// The hero copy and footer, relative to the viewport centre
function getTextRects(width: number, height: number): Rect[] {
  return Array.from(document.querySelectorAll('.zen-home-content > *, footer a'), element => {
    const rect = element.getBoundingClientRect();
    return {
      left: rect.left - width / 2,
      top: rect.top - height / 2,
      right: rect.right - width / 2,
      bottom: rect.bottom - height / 2,
    };
  });
}

export function BrushStrokeBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    // Purely decorative: without WebGL 2 the page keeps its CSS backdrop
    const renderer = canvas && createRenderer(canvas);
    if (!renderer) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMotionQuery.matches;
    let isDark = getThemeIsDark();
    let width = 0;
    let height = 0;
    let blocked: Rect[] = [];
    let needsResize = true;
    let needsDraw = true;
    let rafId = 0;
    let startTime = performance.now();
    let pausedAt = 0;

    const strokes: Array<Stroke | null> = Array.from({ length: SLOTS }, () => null);

    const place = (slot: number, start: number) => {
      const others = strokes.filter((s, i): s is Stroke => s !== null && i !== slot);
      strokes[slot] = placeStroke(width, height, blocked, others, start);
    };

    const applyResize = (time: number) => {
      const isFirst = width === 0;
      needsResize = false;
      needsDraw = true;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (width === 0 || height === 0) return;
      renderer.resize(width, height, Math.min(window.devicePixelRatio || 1, MAX_DPR));
      blocked = getTextRects(width, height);

      for (let s = 0; s < SLOTS; s++) {
        const stroke = strokes[s];
        // Stagger the first strokes so the page paints itself in on load
        if (isFirst) place(s, 0.2 + s * 0.9);
        else if (!stroke || !isClear(stroke, blocked)) place(s, time + s * 0.3);
      }
    };

    const drawFrame = (time: number) => {
      if (needsResize) applyResize(time);
      if (width === 0 || height === 0) return;

      const frames = strokes.map((stroke, slot) => {
        if (stroke && time > stroke.start + stroke.paint + stroke.hold + stroke.fade) {
          place(slot, time + range(0.2, 1.4));
          needsDraw = true;
          return null;
        }
        if (!stroke || time <= stroke.start) return null;
        const t = time - stroke.start;
        const fadeTime = t - stroke.paint - stroke.hold;
        // Finished strokes just sit there, so only redraw while one is changing
        if (t < stroke.paint + 0.1 || fadeTime > 0) needsDraw = true;
        return {
          stroke,
          head: easeInOut(clamp(t / stroke.paint, 0, 1)),
          fade: clamp(fadeTime / stroke.fade, 0, 1),
        };
      });

      if (!needsDraw) return;
      needsDraw = false;
      renderer.begin(width, height, isDark);
      frames.forEach((frame, slot) => {
        if (frame) renderer.draw(slot, frame.stroke, frame.head, frame.fade);
      });
    };

    const drawStatic = () => {
      if (needsResize) applyResize(0);
      if (width === 0 || height === 0) return;
      renderer.begin(width, height, isDark);
      strokes.forEach((stroke, slot) => {
        if (stroke) renderer.draw(slot, stroke, 1, 0);
      });
    };

    const tick = (now: number) => {
      drawFrame((now - startTime) * 0.001);
      rafId = window.requestAnimationFrame(tick);
    };

    const pause = () => {
      window.cancelAnimationFrame(rafId);
      pausedAt ||= performance.now();
    };

    const resume = () => {
      window.cancelAnimationFrame(rafId);
      if (pausedAt) {
        startTime += performance.now() - pausedAt;
        pausedAt = 0;
      }
      needsDraw = true;
      if (reducedMotion) drawStatic();
      else rafId = window.requestAnimationFrame(tick);
    };

    const handleResize = () => {
      needsResize = true;
      if (reducedMotion) drawStatic();
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      pause();
    };

    const handleContextRestored = () => {
      if (renderer.init()) resume();
    };

    const handleVisibility = () => {
      if (document.hidden) pause();
      else resume();
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      resume();
    };

    const themeObserver = new MutationObserver(() => {
      isDark = getThemeIsDark();
      needsDraw = true;
      if (reducedMotion) drawStatic();
    });

    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });

    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);
    reducedMotionQuery.addEventListener('change', handleMotionChange);

    resume();

    return () => {
      window.cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      reducedMotionQuery.removeEventListener('change', handleMotionChange);
      renderer.destroy();
    };
  }, []);

  return (
    <div className="zen-brush-backdrop" aria-hidden="true">
      <div className="zen-brush-wash" />
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
