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
}

interface Canvas2DGeometry {
  w: number;
  h: number;
  brushWidth: number;
  xs: Float32Array[];
  ys: Float32Array[];
  washL: Point[];
  washR: Point[];
}

interface Renderer {
  resize: (width: number, height: number, dpr: number) => void;
  invalidateSlot: (index: number) => void;
  invalidateAll: () => void;
  beginFrame: (width: number, height: number, isDark: boolean) => void;
  drawStroke: (
    slotIndex: number,
    stroke: Stroke,
    head: number,
    alpha: number,
    isDark: boolean,
    width: number,
    height: number,
    dpr: number,
  ) => void;
  destroy: () => void;
}

const SAMPLES = 72;
const SLOTS = 7;
const FLOATS_PER_VERTEX = 7; // x, y, u, edge, alpha, tone, aaStart
const HEAD_FEATHER = 0.03;

const VERTEX_SHADER_SRC = `
precision highp float;
attribute vec2 a_pos;
attribute vec2 a_uv;
attribute vec3 a_style;

uniform vec2 u_resolution;

varying float v_u;
varying float v_edge;
varying float v_alpha;
varying float v_tone;
varying float v_aaStart;

void main() {
  vec2 clip = (a_pos / u_resolution) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_u = a_uv.x;
  v_edge = a_uv.y;
  v_alpha = a_style.x;
  v_tone = a_style.y;
  v_aaStart = a_style.z;
}
`;

const FRAGMENT_SHADER_SRC = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform float u_head;
uniform float u_alpha;
uniform float u_isDark;

varying float v_u;
varying float v_edge;
varying float v_alpha;
varying float v_tone;
varying float v_aaStart;

void main() {
  if (v_u > u_head) discard;
  float tip = 1.0 - smoothstep(u_head - ${HEAD_FEATHER.toFixed(3)}, u_head, v_u);
  float edge = 1.0 - smoothstep(v_aaStart, 1.0, abs(v_edge));
  float a = v_alpha * u_alpha * tip * edge;
  if (a <= 0.001) discard;
  float lum = mix(
    (14.0 + v_tone * 60.0) / 255.0,
    (240.0 - v_tone * 70.0) / 255.0,
    u_isDark
  );
  gl_FragColor = vec4(vec3(lum) * a, a);
}
`;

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
    x:
      3 * inv * inv * (p[1].x - p[0].x) +
      6 * inv * u * (p[2].x - p[1].x) +
      3 * u * u * (p[3].x - p[2].x),
    y:
      3 * inv * inv * (p[1].y - p[0].y) +
      6 * inv * u * (p[2].y - p[1].y) +
      3 * u * u * (p[3].y - p[2].y),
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
    r < 0.55
      ? range(-0.25, 0.25)
      : r < 0.85
        ? range(0.35, 0.75) * Math.sign(Math.random() - 0.5)
        : Math.PI / 2 + range(-0.3, 0.3);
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
    p: [
      p0,
      at(0.3, bend * range(0.6, 1.4)),
      at(0.7, bend * range(-0.4, 1.2)),
      at(1, range(-0.04, 0.04)),
    ],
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

function inGap(gaps: Bristle['gaps'], u: number): boolean {
  for (let g = 0; g < gaps.length; g++) {
    if (u >= gaps[g][0] && u <= gaps[g][1]) return true;
  }
  return false;
}

class MeshBuilder {
  data = new Float32Array(12288 * FLOATS_PER_VERTEX);
  vertexCount = 0;

  // Reusable per-sample scratch arrays to avoid heap allocations during builds
  private spineX = new Float32Array(SAMPLES + 1);
  private spineY = new Float32Array(SAMPLES + 1);
  private tanX = new Float32Array(SAMPLES + 1);
  private tanY = new Float32Array(SAMPLES + 1);
  private normX = new Float32Array(SAMPLES + 1);
  private normY = new Float32Array(SAMPLES + 1);
  private press = new Float32Array(SAMPLES + 1);
  private bx = new Float32Array(SAMPLES + 1);
  private by = new Float32Array(SAMPLES + 1);

  private ensureCapacity(extraVertices: number) {
    const needed = (this.vertexCount + extraVertices) * FLOATS_PER_VERTEX;
    if (needed <= this.data.length) return;
    let nextLen = this.data.length * 2;
    while (nextLen < needed) nextLen *= 2;
    const next = new Float32Array(nextLen);
    next.set(this.data.subarray(0, this.vertexCount * FLOATS_PER_VERTEX));
    this.data = next;
  }

  private pushVertex(
    x: number,
    y: number,
    u: number,
    edge: number,
    alpha: number,
    tone: number,
    aaStart: number,
  ) {
    this.ensureCapacity(1);
    const o = this.vertexCount * FLOATS_PER_VERTEX;
    this.data[o] = x;
    this.data[o + 1] = y;
    this.data[o + 2] = u;
    this.data[o + 3] = edge;
    this.data[o + 4] = alpha;
    this.data[o + 5] = tone;
    this.data[o + 6] = aaStart;
    this.vertexCount++;
  }

  private joinStrip(
    firstX: number,
    firstY: number,
    firstU: number,
    firstEdge: number,
    firstAlpha: number,
    firstTone: number,
    firstAaStart: number,
  ) {
    if (this.vertexCount === 0) return;
    this.ensureCapacity(2);
    const prevO = (this.vertexCount - 1) * FLOATS_PER_VERTEX;
    const o = this.vertexCount * FLOATS_PER_VERTEX;
    for (let k = 0; k < FLOATS_PER_VERTEX; k++) {
      this.data[o + k] = this.data[prevO + k];
    }
    this.vertexCount++;
    this.pushVertex(firstX, firstY, firstU, firstEdge, firstAlpha, firstTone, firstAaStart);
  }

  build(stroke: Stroke, w: number, h: number, dpr: number): Float32Array {
    this.vertexCount = 0;

    const pts: Stroke['p'] = [
      { x: stroke.p[0].x * w, y: stroke.p[0].y * h },
      { x: stroke.p[1].x * w, y: stroke.p[1].y * h },
      { x: stroke.p[2].x * w, y: stroke.p[2].y * h },
      { x: stroke.p[3].x * w, y: stroke.p[3].y * h },
    ];
    const brushWidth = clamp(Math.min(w, h) * stroke.widthRatio, 28, 190);

    for (let i = 0; i <= SAMPLES; i++) {
      const u = i / SAMPLES;
      const pt = cubicPoint(pts, u);
      const tan = cubicTangent(pts, u);
      const len = Math.hypot(tan.x, tan.y) || 1;
      const tx = tan.x / len;
      const ty = tan.y / len;
      this.spineX[i] = pt.x;
      this.spineY[i] = pt.y;
      this.tanX[i] = tx;
      this.tanY[i] = ty;
      this.normX[i] = -ty;
      this.normY[i] = tx;
      this.press[i] = pressure(u, stroke.pressureSeed);
    }

    // 1. Soft ink wash ribbon beneath the bristles
    const washAlpha = stroke.opacity * 0.22;
    const washTone = 0.2;
    const washAaStart = 0.72;
    const half0 = brushWidth * 0.42 * this.press[0] * 0.25;
    const startCap = Math.min(half0 * 0.5, 8);
    const sx0 = this.spineX[0] - this.tanX[0] * startCap;
    const sy0 = this.spineY[0] - this.tanY[0] * startCap;

    this.pushVertex(
      sx0 + this.normX[0] * half0,
      sy0 + this.normY[0] * half0,
      0,
      -1,
      0,
      washTone,
      washAaStart,
    );
    this.pushVertex(
      sx0 - this.normX[0] * half0,
      sy0 - this.normY[0] * half0,
      0,
      1,
      0,
      washTone,
      washAaStart,
    );

    for (let i = 0; i <= SAMPLES; i++) {
      const u = i / SAMPLES;
      const half = brushWidth * 0.42 * this.press[i] * (0.25 + 0.75 * smoothstep(0, 0.07, u));
      const nx = this.normX[i] * half;
      const ny = this.normY[i] * half;
      this.pushVertex(
        this.spineX[i] + nx,
        this.spineY[i] + ny,
        u,
        -1,
        washAlpha,
        washTone,
        washAaStart,
      );
      this.pushVertex(
        this.spineX[i] - nx,
        this.spineY[i] - ny,
        u,
        1,
        washAlpha,
        washTone,
        washAaStart,
      );
    }

    const halfEnd = brushWidth * 0.42 * this.press[SAMPLES];
    const endCap = Math.min(halfEnd * 0.5, 8);
    const exEnd = this.spineX[SAMPLES] + this.tanX[SAMPLES] * endCap;
    const eyEnd = this.spineY[SAMPLES] + this.tanY[SAMPLES] * endCap;
    this.pushVertex(
      exEnd + this.normX[SAMPLES] * halfEnd,
      eyEnd + this.normY[SAMPLES] * halfEnd,
      1,
      -1,
      0,
      washTone,
      washAaStart,
    );
    this.pushVertex(
      exEnd - this.normX[SAMPLES] * halfEnd,
      eyEnd - this.normY[SAMPLES] * halfEnd,
      1,
      1,
      0,
      washTone,
      washAaStart,
    );

    // 2. Individual bristle ribbons (split across dry-brush gaps)
    const aaPad = 0.65 / dpr;

    for (let b = 0; b < stroke.bristles.length; b++) {
      const bristle = stroke.bristles[b];
      const startIdx = Math.ceil(bristle.uStart * SAMPLES);
      const endIdx = Math.min(SAMPLES, Math.floor(bristle.uEnd * SAMPLES));
      if (endIdx <= startIdx + 1) continue;

      const lineWidth = Math.max(0.8, brushWidth * bristle.width);
      const halfW = lineWidth * 0.5 + aaPad;
      const aaStart = clamp(1 - 1.3 / dpr / halfW, 0, 0.92);
      const alpha = stroke.opacity * bristle.alpha * clamp(lineWidth, 0.72, 1);
      const tone = bristle.tone;
      const capLen = Math.min(halfW * 1.1, 6);

      for (let i = startIdx; i <= endIdx; i++) {
        const u = i / SAMPLES;
        const splay = 1 + 0.35 * u * u;
        const wobble =
          Math.sin(u * Math.PI * bristle.wobbleFreq + bristle.wobblePhase) * bristle.wobbleAmp;
        const d = (bristle.offset * splay + wobble) * brushWidth * this.press[i];
        this.bx[i] = this.spineX[i] + this.normX[i] * d;
        this.by[i] = this.spineY[i] + this.normY[i] * d;
      }

      let i = startIdx;
      while (i <= endIdx) {
        while (i <= endIdx && inGap(bristle.gaps, i / SAMPLES)) i++;
        const runStart = i;
        while (i <= endIdx && !inGap(bristle.gaps, i / SAMPLES)) i++;
        const runEnd = i - 1;
        if (runEnd <= runStart) continue;

        // Compute start tangent/normal for tapered touch-down cap
        let stx = this.bx[runStart + 1] - this.bx[runStart];
        let sty = this.by[runStart + 1] - this.by[runStart];
        const slen = Math.hypot(stx, sty);
        if (slen > 1e-4) {
          stx /= slen;
          sty /= slen;
        } else {
          stx = this.tanX[runStart];
          sty = this.tanY[runStart];
        }
        const snx = -sty * halfW;
        const sny = stx * halfW;
        const capStartX = this.bx[runStart] - stx * capLen;
        const capStartY = this.by[runStart] - sty * capLen;
        const u0 = runStart / SAMPLES;

        this.joinStrip(capStartX + snx, capStartY + sny, u0, -1, 0, tone, aaStart);
        this.pushVertex(capStartX + snx, capStartY + sny, u0, -1, 0, tone, aaStart);
        this.pushVertex(capStartX - snx, capStartY - sny, u0, 1, 0, tone, aaStart);

        let lastTx = stx;
        let lastTy = sty;

        for (let k = runStart; k <= runEnd; k++) {
          let tx: number;
          let ty: number;
          if (k === runStart) {
            tx = this.bx[runStart + 1] - this.bx[runStart];
            ty = this.by[runStart + 1] - this.by[runStart];
          } else if (k === runEnd) {
            tx = this.bx[runEnd] - this.bx[runEnd - 1];
            ty = this.by[runEnd] - this.by[runEnd - 1];
          } else {
            tx = this.bx[k + 1] - this.bx[k - 1];
            ty = this.by[k + 1] - this.by[k - 1];
          }
          const len = Math.hypot(tx, ty);
          if (len > 1e-4) {
            tx /= len;
            ty /= len;
          } else {
            tx = this.tanX[k];
            ty = this.tanY[k];
          }
          lastTx = tx;
          lastTy = ty;

          const nx = -ty * halfW;
          const ny = tx * halfW;
          const u = k / SAMPLES;
          this.pushVertex(this.bx[k] + nx, this.by[k] + ny, u, -1, alpha, tone, aaStart);
          this.pushVertex(this.bx[k] - nx, this.by[k] - ny, u, 1, alpha, tone, aaStart);
        }

        const enx = -lastTy * halfW;
        const eny = lastTx * halfW;
        const capEndX = this.bx[runEnd] + lastTx * capLen;
        const capEndY = this.by[runEnd] + lastTy * capLen;
        const u1 = runEnd / SAMPLES;
        this.pushVertex(capEndX + enx, capEndY + eny, u1, -1, 0, tone, aaStart);
        this.pushVertex(capEndX - enx, capEndY - eny, u1, 1, 0, tone, aaStart);
      }
    }

    return this.data.subarray(0, this.vertexCount * FLOATS_PER_VERTEX);
  }
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createWebGLRenderer(canvas: HTMLCanvasElement): Renderer | null {
  const contextOptions: WebGLContextAttributes = {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: 'low-power',
  };

  const gl =
    canvas.getContext('webgl', contextOptions) ||
    (canvas.getContext('experimental-webgl', contextOptions) as WebGLRenderingContext | null);
  if (!gl) return null;

  const builder = new MeshBuilder();
  const stride = FLOATS_PER_VERTEX * Float32Array.BYTES_PER_ELEMENT;

  let program: WebGLProgram | null = null;
  let vShader: WebGLShader | null = null;
  let fShader: WebGLShader | null = null;
  let aPos = -1;
  let aUv = -1;
  let aStyle = -1;
  let uResolution: WebGLUniformLocation | null = null;
  let uHead: WebGLUniformLocation | null = null;
  let uAlpha: WebGLUniformLocation | null = null;
  let uIsDark: WebGLUniformLocation | null = null;

  const bindProgram = (nextProgram: WebGLProgram) => {
    // biome-ignore lint/correctness/useHookAtTopLevel: WebGLRenderingContext.useProgram is not a React hook
    gl.useProgram(nextProgram);
  };

  const slots: Array<{ buffer: WebGLBuffer | null; vertexCount: number; dirty: boolean }> =
    Array.from({ length: SLOTS }, () => ({ buffer: null, vertexCount: 0, dirty: true }));

  const initResources = (): boolean => {
    vShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    fShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vShader || !fShader) return false;

    program = gl.createProgram();
    if (!program) return false;
    gl.attachShader(program, vShader);
    gl.attachShader(program, fShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      program = null;
      return false;
    }

    aPos = gl.getAttribLocation(program, 'a_pos');
    aUv = gl.getAttribLocation(program, 'a_uv');
    aStyle = gl.getAttribLocation(program, 'a_style');
    uResolution = gl.getUniformLocation(program, 'u_resolution');
    uHead = gl.getUniformLocation(program, 'u_head');
    uAlpha = gl.getUniformLocation(program, 'u_alpha');
    uIsDark = gl.getUniformLocation(program, 'u_isDark');

    for (let i = 0; i < SLOTS; i++) {
      slots[i].buffer = gl.createBuffer();
      slots[i].vertexCount = 0;
      slots[i].dirty = true;
    }

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    bindProgram(program);
    if (aPos >= 0) gl.enableVertexAttribArray(aPos);
    if (aUv >= 0) gl.enableVertexAttribArray(aUv);
    if (aStyle >= 0) gl.enableVertexAttribArray(aStyle);

    return true;
  };

  if (!initResources()) {
    if (vShader) gl.deleteShader(vShader);
    if (fShader) gl.deleteShader(fShader);
    return null;
  }

  const handleContextRestored = () => {
    initResources();
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  canvas.addEventListener('webglcontextrestored', handleContextRestored);

  return {
    resize(width, height, dpr) {
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      if (!gl.isContextLost()) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
      for (let i = 0; i < SLOTS; i++) slots[i].dirty = true;
    },

    invalidateSlot(index) {
      slots[index].dirty = true;
    },

    invalidateAll() {
      for (let i = 0; i < SLOTS; i++) slots[i].dirty = true;
    },

    beginFrame(width, height, isDark) {
      if (gl.isContextLost() || !program) return;
      gl.clear(gl.COLOR_BUFFER_BIT);
      bindProgram(program);
      gl.uniform2f(uResolution, width, height);
      gl.uniform1f(uIsDark, isDark ? 1 : 0);
    },

    drawStroke(slotIndex, stroke, head, alpha, _isDark, width, height, dpr) {
      if (gl.isContextLost() || head <= 0 || alpha <= 0) return;
      const slot = slots[slotIndex];
      if (!slot.buffer) return;

      gl.bindBuffer(gl.ARRAY_BUFFER, slot.buffer);

      if (slot.dirty) {
        const vertices = builder.build(stroke, width, height, dpr);
        slot.vertexCount = builder.vertexCount;
        slot.dirty = false;
        if (slot.vertexCount > 0) {
          gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
        }
      }

      if (slot.vertexCount === 0) return;

      if (aPos >= 0) gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, stride, 0);
      if (aUv >= 0) gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, stride, 8);
      if (aStyle >= 0) gl.vertexAttribPointer(aStyle, 3, gl.FLOAT, false, stride, 16);

      gl.uniform1f(uHead, head * (1 + HEAD_FEATHER));
      gl.uniform1f(uAlpha, alpha);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, slot.vertexCount);
    },

    destroy() {
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      if (gl.isContextLost()) return;
      for (let i = 0; i < SLOTS; i++) {
        if (slots[i].buffer) {
          gl.deleteBuffer(slots[i].buffer);
          slots[i].buffer = null;
        }
      }
      if (program) {
        gl.deleteProgram(program);
        program = null;
      }
      if (vShader) {
        gl.deleteShader(vShader);
        vShader = null;
      }
      if (fShader) {
        gl.deleteShader(fShader);
        fShader = null;
      }
    },
  };
}

// Fallback Canvas 2D renderer used only when WebGL is unavailable
function buildCanvas2DGeometry(stroke: Stroke, w: number, h: number): Canvas2DGeometry {
  const pts = stroke.p.map(pt => ({ x: pt.x * w, y: pt.y * h })) as Stroke['p'];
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
      const splay = 1 + 0.35 * u * u;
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
    const half = brushWidth * 0.42 * press[i] * (0.25 + 0.75 * smoothstep(0, 0.07, u));
    washL.push({ x: spine[i].x + normals[i].x * half, y: spine[i].y + normals[i].y * half });
    washR.push({ x: spine[i].x - normals[i].x * half, y: spine[i].y - normals[i].y * half });
  }

  return { w, h, brushWidth, xs, ys, washL, washR };
}

function createCanvas2DRenderer(canvas: HTMLCanvasElement): Renderer | null {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return null;

  const geometries: Array<Canvas2DGeometry | null> = Array.from({ length: SLOTS }, () => null);

  return {
    resize(width, height, dpr) {
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      geometries.fill(null);
    },

    invalidateSlot(index) {
      geometries[index] = null;
    },

    invalidateAll() {
      geometries.fill(null);
    },

    beginFrame(width, height) {
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    },

    drawStroke(slotIndex, stroke, head, alpha, isDark, width, height) {
      if (head <= 0 || alpha <= 0) return;
      let g = geometries[slotIndex];
      if (!g || g.w !== width || g.h !== height) {
        g = buildCanvas2DGeometry(stroke, width, height);
        geometries[slotIndex] = g;
      }

      const headPos = head * SAMPLES;
      const headIdx = Math.floor(headPos);
      const headFrac = headPos - headIdx;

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

        const gray = isDark
          ? Math.round(240 - bristle.tone * 70)
          : Math.round(14 + bristle.tone * 60);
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
        if (pen && endPos === headPos && headFrac > 0 && endIdx < SAMPLES) {
          ctx.lineTo(
            bx[endIdx] + (bx[endIdx + 1] - bx[endIdx]) * headFrac,
            by[endIdx] + (by[endIdx + 1] - by[endIdx]) * headFrac,
          );
        }
        ctx.stroke();
      }
    },

    destroy() {
      geometries.fill(null);
    },
  };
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

    const renderer = createWebGLRenderer(canvas) ?? createCanvas2DRenderer(canvas);
    if (!renderer) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMotionQuery.matches;
    let isDark = getThemeIsDark();
    let width = 0;
    let height = 0;
    let dpr = 1;
    let needsResize = true;
    let rafId = 0;
    let startTime = performance.now();
    let pausedAt = 0;

    // Stagger the first strokes so the page paints itself in on load
    const strokes: Stroke[] = Array.from({ length: SLOTS }, (_, i) => spawnStroke(0.2 + i * 1.1));

    const applyResize = () => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.parentElement?.getBoundingClientRect();
      const nextWidth = Math.round(rect?.width || window.innerWidth);
      const nextHeight = Math.round(rect?.height || window.innerHeight);
      if (nextWidth === width && nextHeight === height && nextDpr === dpr) {
        needsResize = false;
        return;
      }
      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;
      needsResize = false;
      renderer.resize(width, height, dpr);
    };

    const drawFrame = (time: number) => {
      if (needsResize) applyResize();
      if (width <= 0 || height <= 0) return;

      renderer.beginFrame(width, height, isDark);

      for (let s = 0; s < strokes.length; s++) {
        let stroke = strokes[s];
        const life = stroke.paint + stroke.hold + stroke.fade;
        if (time > stroke.start + life) {
          stroke = spawnStroke(time + range(0.2, 1.6));
          strokes[s] = stroke;
          renderer.invalidateSlot(s);
        }

        const t = time - stroke.start;
        if (t <= 0) continue;
        const head = easeInOutCubic(clamp(t / stroke.paint, 0, 1));
        const fadeT = clamp((t - stroke.paint - stroke.hold) / stroke.fade, 0, 1);
        renderer.drawStroke(s, stroke, head, 1 - easeInOutCubic(fadeT), isDark, width, height, dpr);
      }
    };

    const drawStatic = () => {
      applyResize();
      if (width <= 0 || height <= 0) return;
      renderer.beginFrame(width, height, isDark);
      for (let s = 0; s < 5; s++) {
        renderer.drawStroke(s, strokes[s], 1, 1, isDark, width, height, dpr);
      }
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

    applyResize();
    startLoop();

    const handleResize = () => {
      needsResize = true;
      if (reducedMotion) drawStatic();
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      window.cancelAnimationFrame(rafId);
      pausedAt = performance.now();
    };

    const handleContextRestored = () => {
      if (pausedAt) {
        startTime += performance.now() - pausedAt;
        pausedAt = 0;
      }
      renderer.invalidateAll();
      startLoop();
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (!reducedMotion) {
          window.cancelAnimationFrame(rafId);
          pausedAt = performance.now();
        }
        return;
      }
      if (reducedMotion) {
        drawStatic();
        return;
      }
      if (pausedAt) {
        startTime += performance.now() - pausedAt;
        pausedAt = 0;
      }
      rafId = window.requestAnimationFrame(tick);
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

    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);
    reducedMotionQuery.addEventListener('change', handleMotionChange);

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
      <div className="zen-brush-veil" />
    </div>
  );
}
