import { useEffect, useRef } from "react";

type Rect = { x: number; y: number; w: number; h: number };

export interface FrostOverlayProps {
  /** Color of the ice. Any CSS color. */
  ice?: string;
  /** How far the frost grows in from the edges, in growth units (about 1 covers everything). */
  reach?: number;
  /** Seconds the frost takes to grow once the section is in view. */
  duration?: number;
  className?: string;
}

/* ------------------------------------------------------------------ */
/* Ice renderer: one WebGL layer that grows fern frost in from the     */
/* edges of a rectangle.                                               */
/* ------------------------------------------------------------------ */

const EDGE_A = 0.3; // when the edges start to freeze, in growth units
const EDGE_B = 0.85; // how fast frost creeps in from the edges

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Corner reach scale: the half diagonal, capped so tall narrow sections get small corners. */
function cornerScale(w: number, h: number) {
  return Math.min(Math.hypot(w, h) / 2, Math.min(w, h) * 0.8);
}

/** Growth units at which the haze reaches a point (no noise). Same formula as the shader. */
function arrival(x: number, y: number, w: number, h: number) {
  const hd = cornerScale(w, h);
  const hm = Math.min(w, h) / 2;
  const dc = Math.min(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y));
  const de = Math.max(0, Math.min(x, y, w - x, h - y));
  return Math.min(dc / hd, EDGE_A + (EDGE_B * de) / hm);
}

/**
 * Lays out fern frost as line segments: x0, y0, x1, y1, width, alpha, arrival time.
 * The GPU draws them into a texture (see IceLayer.bake).
 */
function frostSegments(w: number, h: number, seed: number) {
  const r = rng(seed);
  const hd = cornerScale(w, h);
  const hm = Math.min(w, h) / 2;
  const k = 1.05 / hd;
  const segs: number[] = [];

  const add = (x0: number, y0: number, x1: number, y1: number, t: number, width: number, alpha: number) => {
    segs.push(x0, y0, x1, y1, width, alpha, Math.min(254 / 255, Math.max(0, t)));
  };

  // A fern: a wandering stem with feathers on both sides, and smaller feathers on those.
  const grow = (x: number, y: number, ang: number, len: number, depth: number, t0: number, w0: number, a0: number) => {
    const step = depth === 0 ? 2 : 1.5;
    const curl = (r() - 0.5) * (depth === 0 ? 0.035 : 0.06);
    let t = t0;
    let dist = 0;
    let side = r() < 0.5 ? 1 : -1;
    let next = 1.5 + r() * 3;
    while (dist < len) {
      ang += curl + (r() - 0.5) * (depth === 0 ? 0.11 : 0.16);
      const nx = x + Math.cos(ang) * step;
      const ny = y + Math.sin(ang) * step;
      const f = 1 - dist / len;
      add(x, y, nx, ny, t, w0 * (0.35 + 0.65 * f), a0 * (0.35 + 0.65 * f));
      x = nx;
      y = ny;
      dist += step;
      t += step * k;
      if (x < -6 || y < -6 || x > w + 6 || y > h + 6) break;
      if (depth === 0 && r() < 0.01 && len - dist > 30) {
        grow(x, y, ang + (r() < 0.5 ? -1 : 1) * (0.3 + r() * 0.25), (len - dist) * 0.75, 0, t, w0 * 0.85, a0 * 0.9);
      }
      if (depth < 2 && dist >= next) {
        const rest = len - dist;
        const both = r() < (depth === 0 ? 0.55 : 0.25);
        for (const s of both ? [side, -side] : [side]) {
          const sl = rest * (depth === 0 ? 0.3 : 0.42) * (0.45 + r() * 0.75);
          if (sl > 2) grow(x, y, ang + s * (0.85 + r() * 0.4), sl, depth + 1, t + 0.004, w0 * 0.62, a0 * 0.72);
        }
        side = -side;
        next += (depth === 0 ? 2.2 : 1.7) + r() * (depth === 0 ? 3.4 : 2.4);
      }
    }
  };

  const size = Math.min(2.05, Math.max(0.65, hd / 230));
  const corners: [number, number, number][] = [
    [0, 0, Math.PI / 4],
    [w, 0, (3 * Math.PI) / 4],
    [0, h, -Math.PI / 4],
    [w, h, (-3 * Math.PI) / 4],
  ];
  for (const [cx, cy, bis] of corners) {
    const n = Math.round(8 * Math.sqrt(size));
    for (let i = 0; i < n; i++) {
      const a = bis + (r() - 0.5) * 1.5;
      const off = r() * 8;
      grow(cx + Math.cos(a) * off, cy + Math.sin(a) * off, a, hd * (0.08 + Math.pow(r(), 1.4) * 0.2), 0, 0.004 + r() * 0.06, 0.95, 0.8);
    }
  }
  const edges: [number, number, number, number, number][] = [
    [0, 0, w, 0, Math.PI / 2],
    [0, h, w, h, -Math.PI / 2],
    [0, 0, 0, h, 0],
    [w, 0, w, h, Math.PI],
  ];
  for (const [x0, y0, x1, y1, inward] of edges) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    for (let d = 22 + r() * 16; d < len - 22; d += 14 + r() * 26) {
      const px = x0 + ((x1 - x0) * d) / len;
      const py = y0 + ((y1 - y0) * d) / len;
      grow(px, py, inward + (r() - 0.5) * 1.3, hm * (0.06 + Math.pow(r(), 1.6) * 0.26), 0, arrival(px, py, w, h) + r() * 0.05, 0.8, 0.65);
    }
  }
  // Short ferns near the edges, sparse enough that the frame stays lace and not a sheet.
  const fill = Math.round((w * h) / 2600);
  for (let i = 0; i < fill; i++) {
    const x = r() * w;
    const y = r() * h;
    const de = Math.min(x, y, w - x, h - y);
    const edge = 1 - de / hm;
    if (edge < 0.35 || r() > edge * edge) continue;
    const inward = Math.atan2(h / 2 - y, w / 2 - x) + (r() - 0.5) * 1.6;
    grow(x, y, inward, 8 + Math.pow(r(), 2) * 30, 0, arrival(x, y, w, h) + 0.02 + r() * 0.1, 0.6, 0.45 + r() * 0.25);
  }
  // A few loose star crystals inside, as on a real window.
  const stars = Math.round((w * h) / 12000);
  for (let i = 0; i < stars; i++) {
    const x = 8 + r() * (w - 16);
    const y = 8 + r() * (h - 16);
    const t0 = arrival(x, y, w, h) + 0.03 + r() * 0.05;
    const rot = r() * Math.PI;
    const arm = 1.5 + r() * 3;
    for (let j = 0; j < 6; j++) grow(x, y, rot + (j * Math.PI) / 3, arm, 1, t0, 0.6, 0.5);
  }

  return new Float32Array(segs);
}

const VERT = `
attribute vec2 aPos;
uniform vec2 uView;
varying vec2 vOrig;
void main(){
  vOrig = aPos;
  gl_Position = vec4(aPos / uView * 2. - 1., 0., 1.);
  gl_Position.y = -gl_Position.y;
}`;

const FRAG = `
precision highp float;
uniform vec4 uRegion; uniform float uT; uniform float uTime; uniform float uSeed;
uniform float uBase; uniform float uAlpha; uniform float uSparkle;
uniform vec3 uIce; uniform sampler2D uTex;
varying vec2 vOrig;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.03 + 17.1; a *= .5; } return v; }
vec2 vor(vec2 p){ vec2 n = floor(p), f = fract(p); float d1 = 8., d2 = 8.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++){ vec2 g = vec2(float(i), float(j));
    vec2 o = vec2(hash(n + g), hash(n + g + 19.7)); vec2 r = g + o - f; float d = dot(r, r);
    if (d < d1){ d2 = d1; d1 = d; } else if (d < d2){ d2 = d; } }
  return vec2(sqrt(d1), sqrt(d2)); }
void main(){
  vec2 sz = uRegion.zw; vec2 q = vOrig - uRegion.xy;
  float hm = min(sz.x, sz.y) * .5; float hd = min(length(sz) * .5, hm * 1.6);
  vec2 e2 = min(q, sz - q); float de = max(0., min(e2.x, e2.y));
  float dc = min(min(length(q), length(q - vec2(sz.x, 0.))), min(length(q - vec2(0., sz.y)), length(q - sz)));
  float n1 = fbm(q * .011 + uSeed);
  float n2 = fbm(q * .05 + uSeed * 1.7);
  float arr = min(dc / hd, ${EDGE_A.toFixed(3)} + ${EDGE_B.toFixed(3)} * de / hm) + (n1 - .5) * .3 + (n2 - .5) * .16;
  float grow = uT - arr;
  float cover = smoothstep(-.02, .11, grow);
  float age = smoothstep(0., .5, grow);
  float near = 1. - smoothstep(0., hm * 1.15, de);
  float dens = (.13 + .58 * pow(near, 1.5)) * (.3 + 1.15 * pow(n2, 1.3));
  float light = .9 + .25 * (1. - (q.x / sz.x + q.y / sz.y) * .5);
  vec2 vr = vor(q / 15. + uSeed);
  float facet = 1. - smoothstep(0., .08, vr.y - vr.x);
  float haze = cover * dens * (.3 + .7 * age) * (.95 + .10 * vr.x);
  vec4 tx = texture2D(uTex, q / sz);
  float since = uT - tx.g;
  float on = smoothstep(-.003, .006, since) * step(tx.g, .995);
  float tip = on * (1. - smoothstep(0., .035, since));
  float fern = on * tx.r;
  float glow = on * tx.b;
  float front = cover * (1. - smoothstep(0., .035, grow)) * .22 * (.4 + near);
  vec2 sg = q / 14.; vec2 sid = floor(sg); float sh = hash(sid + uSeed);
  vec2 sp = .3 + .4 * vec2(hash(sid + 3.7), hash(sid + 9.1)); vec2 sv = (fract(sg) - sp) * 14.;
  float tw = pow(.5 + .5 * sin(uTime * (1.3 + 2.2 * sh) + sh * 50.), 8.);
  float arm = 2.5 + 2.5 * hash(sid + 5.3);
  vec2 av = abs(sv);
  float star = max((1. - smoothstep(0., arm, av.x)) * (1. - smoothstep(0., .8, av.y)), (1. - smoothstep(0., arm, av.y)) * (1. - smoothstep(0., .8, av.x)));
  star = max(star, 1. - smoothstep(0., 1.4, length(sv)));
  float sparkle = step(.96, sh) * tw * star * age * uSparkle;
  // Thinner haze than a frozen window, so the frame reads as lace over the section.
  float a = haze * .2 + facet * cover * age * .015 + fern * .9 + glow * .5 + tip * .6 * tx.r + front;
  a = clamp(max(a, uBase * (.6 + .8 * n2)), 0., 1.);
  float bright = clamp(fern + glow * .6 + tip, 0., 1.);
  vec3 thin = uIce * vec3(.88, .94, 1.);
  vec3 col = mix(thin, uIce, smoothstep(.1, .6, a)) * light;
  col = mix(col, vec3(1.), bright * .75);
  vec3 pc = col * a;
  vec3 lift = uIce * (glow * .25 + haze * .04);
  pc += vec3(sparkle) * .9; a = clamp(a + sparkle * .6, 0., 1.);
  gl_FragColor = vec4((min(pc, vec3(a)) + lift) * uAlpha, a * uAlpha);
}`;

// Draws the frost segments into the layer's texture on the GPU: one capsule per segment.
const BAKE_VERT = `
attribute vec2 aCorner; attribute vec4 aSeg; attribute vec3 aInfo;
uniform vec2 uSize; uniform float uK; uniform float uExtra; uniform float uPass;
varying vec2 vL; varying float vLen; varying vec3 vInfo;
void main(){
  vec2 a = aSeg.xy * uK, b = aSeg.zw * uK;
  vec2 d = b - a; float L = length(d);
  vec2 t = L > 0. ? d / L : vec2(1., 0.); vec2 n = vec2(-t.y, t.x);
  float rad = aInfo.x * uK * .5 + uExtra + 1.;
  float cap = uPass < .5 ? 0. : rad;
  float u = mix(-cap, L + cap, aCorner.x); float v = aCorner.y * rad;
  vL = vec2(u, v); vLen = L; vInfo = vec3(aInfo.x * uK, aInfo.yz);
  gl_Position = vec4((a + t * u + n * v) / uSize * 2. - 1., 0., 1.);
}`;
const BAKE_FRAG = `
precision highp float;
uniform float uPass; uniform float uK;
varying vec2 vL; varying float vLen; varying vec3 vInfo;
void main(){
  if (uPass < .5) {
    float dist = abs(vL.y);
    float hw = max(vInfo.x * .5, .5);
    float core = vInfo.y * min(vInfo.x, 1.) * (1. - smoothstep(hw - .5, hw + .5, dist));
    float glow = vInfo.y * .16 * (1. - smoothstep(hw + 1.2 * uK - .5, hw + 1.2 * uK + .5, dist));
    gl_FragColor = vec4(core, 0., glow, 0.);
  } else {
    float dist = length(vec2(max(abs(vL.x - vLen * .5) - vLen * .5, 0.), vL.y));
    if (dist > 1.7 * uK) discard;
    gl_FragColor = vec4(0., vInfo.z, 0., 0.);
  }
}`;

type Uniforms = {
  T: number;
  time: number;
  base: number;
  alpha: number;
  sparkle: number;
  ice: [number, number, number];
};

class IceLayer {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  prog: WebGLProgram;
  bakeProg: WebGLProgram;
  buf: WebGLBuffer;
  tex: WebGLTexture;
  inst: ANGLE_instanced_arrays;
  minmax: EXT_blend_minmax | null;
  rect: Rect = { x: 0, y: 0, w: 1, h: 1 };
  seed = 1;
  view: [number, number] = [1, 1];
  loc: Record<string, WebGLUniformLocation | null> = {};

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: true });
    if (!gl) throw new Error("no webgl");
    this.gl = gl;
    const inst = gl.getExtension("ANGLE_instanced_arrays");
    if (!inst) throw new Error("no instancing");
    this.inst = inst;
    this.minmax = gl.getExtension("EXT_blend_minmax");
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
      return s;
    };
    const link = (vs: string, fs: string) => {
      const p = gl.createProgram()!;
      gl.attachShader(p, sh(gl.VERTEX_SHADER, vs));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "link");
      return p;
    };
    this.prog = link(VERT, FRAG);
    this.bakeProg = link(BAKE_VERT, BAKE_FRAG);
    this.buf = gl.createBuffer()!;
    this.tex = gl.createTexture()!;
    gl.useProgram(this.prog);
    for (const u of ["uView", "uRegion", "uT", "uTime", "uSeed", "uBase", "uAlpha", "uSparkle", "uIce", "uTex"])
      this.loc[u] = gl.getUniformLocation(this.prog, u);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  resize(w: number, h: number, dpr: number) {
    this.view = [w, h];
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  setRegion(rect: Rect, seed: number, texScale: number) {
    this.rect = rect;
    this.seed = seed;
    const { gl } = this;
    const max = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    const k = Math.min(texScale, max / rect.w, max / rect.h);
    const tw = Math.max(2, Math.round(rect.w * k));
    const th = Math.max(2, Math.round(rect.h * k));
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.bake(frostSegments(rect.w, rect.h, seed), tw, th, k);
    const { x, y, w, h } = rect;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([x, y, x + w, y, x, y + h, x + w, y, x + w, y + h, x, y + h]), gl.STATIC_DRAW);
  }

  /** Draws the frost into the texture: R = crystal, G = when it grows there, B = soft glow. */
  bake(segs: Float32Array, tw: number, th: number, k: number) {
    const { gl, inst, bakeProg: p } = this;
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tex, 0);
    gl.viewport(0, 0, tw, th);
    gl.colorMask(true, true, true, true);
    gl.clearColor(0, 1, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(p);
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, -1, 1, 1, 0, 1]), gl.STATIC_DRAW);
    const lc = gl.getAttribLocation(p, "aCorner");
    gl.enableVertexAttribArray(lc);
    gl.vertexAttribPointer(lc, 2, gl.FLOAT, false, 0, 0);
    inst.vertexAttribDivisorANGLE(lc, 0);
    const data = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, data);
    gl.bufferData(gl.ARRAY_BUFFER, segs, gl.STATIC_DRAW);
    const ls = gl.getAttribLocation(p, "aSeg");
    const li = gl.getAttribLocation(p, "aInfo");
    for (const [l, size, off] of [
      [ls, 4, 0],
      [li, 3, 4],
    ]) {
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, size, gl.FLOAT, false, 28, off * 4);
      inst.vertexAttribDivisorANGLE(l, 1);
    }
    gl.uniform2f(gl.getUniformLocation(p, "uSize"), tw, th);
    gl.uniform1f(gl.getUniformLocation(p, "uK"), k);
    const n = segs.length / 7;
    // Crystal and glow add up where branches cross.
    gl.colorMask(true, false, true, false);
    gl.blendEquation(gl.FUNC_ADD);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform1f(gl.getUniformLocation(p, "uPass"), 0);
    gl.uniform1f(gl.getUniformLocation(p, "uExtra"), 1.2 * k);
    inst.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, n);
    // Each pixel keeps the earliest time a branch reaches it.
    gl.colorMask(false, true, false, false);
    if (this.minmax) gl.blendEquation(this.minmax.MIN_EXT);
    else gl.disable(gl.BLEND);
    gl.uniform1f(gl.getUniformLocation(p, "uPass"), 1);
    gl.uniform1f(gl.getUniformLocation(p, "uExtra"), 1.7 * k);
    inst.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, n);
    for (const l of [ls, li]) {
      inst.vertexAttribDivisorANGLE(l, 0);
      gl.disableVertexAttribArray(l);
    }
    gl.disableVertexAttribArray(lc);
    gl.deleteBuffer(quad);
    gl.deleteBuffer(data);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fb);
    gl.colorMask(true, true, true, true);
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.FUNC_ADD);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  draw(u: Uniforms) {
    const { gl, loc, prog, rect } = this;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    const lp = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(lp);
    this.inst.vertexAttribDivisorANGLE(lp, 0);
    gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.uniform1i(loc.uTex, 0);
    gl.uniform2f(loc.uView, this.view[0], this.view[1]);
    gl.uniform4f(loc.uRegion, rect.x, rect.y, rect.w, rect.h);
    gl.uniform1f(loc.uT, u.T);
    gl.uniform1f(loc.uTime, u.time);
    gl.uniform1f(loc.uSeed, (this.seed % 97) * 0.37);
    gl.uniform1f(loc.uBase, u.base);
    gl.uniform1f(loc.uAlpha, u.alpha);
    gl.uniform1f(loc.uSparkle, u.sparkle);
    gl.uniform3f(loc.uIce, u.ice[0], u.ice[1], u.ice[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  clear() {
    const { gl } = this;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  dispose() {
    const { gl } = this;
    gl.deleteProgram(this.prog);
    gl.deleteProgram(this.bakeProg);
    gl.deleteBuffer(this.buf);
    gl.deleteTexture(this.tex);
    // StrictMode runs the cleanup on a canvas that stays, and a lost context cannot be taken back.
    if (!this.canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}

/* ------------------------------------------------------------------ */

const ease = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

function toRgb(color: string): [number, number, number] {
  // The element resolves CSS variables, the canvas turns any color space into sRGB bytes.
  const el = document.createElement("span");
  el.style.color = color;
  el.style.display = "none";
  document.body.appendChild(el);
  const resolved = getComputedStyle(el).color;
  el.remove();
  const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!c) return [0.92, 0.96, 1];
  c.fillStyle = "white";
  c.fillStyle = resolved;
  c.fillRect(0, 0, 1, 1);
  const d = c.getImageData(0, 0, 1, 1).data;
  return [d[0] / 255, d[1] / 255, d[2] / 255];
}

/** Decorative frost that grows in from the edges of its positioned parent once it scrolls into view. */
export function FrostOverlay({ ice = "#eaf4ff", reach = 0.55, duration = 4, className = "" }: FrostOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    let layer: IceLayer;
    try {
      layer = new IceLayer(canvas);
    } catch {
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const iceRgb = toRgb(ice);
    const seed = 1 + Math.floor(Math.random() * 9000);
    let ready = false;
    let visible = false;
    let startedAt = reduced ? 0 : -1;
    let raf = 0;
    let lastDraw = 0;

    const draw = (now: number) => {
      if (!ready) return;
      if (startedAt < 0) {
        layer.clear();
        return;
      }
      const T = reduced ? reach : 0.02 + (reach - 0.02) * ease((now - startedAt) / 1000 / duration);
      layer.draw({
        T,
        time: now / 1000,
        base: Math.min(0.05, 0.015 + T * 0.04),
        alpha: 0.9,
        sparkle: reduced ? 0 : 1,
        ice: iceRgb,
      });
    };

    const tick = (now: number) => {
      raf = visible ? requestAnimationFrame(tick) : 0;
      // Once grown, only the sparkles move, so 30 frames a second is plenty.
      const growing = now - startedAt < duration * 1000;
      if (!growing && now - lastDraw < 33) return;
      lastDraw = now;
      draw(now);
    };

    const measure = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      layer.resize(w, h, dpr);
      layer.setRegion({ x: 0, y: 0, w, h }, seed, dpr);
      ready = true;
      draw(performance.now());
    };
    measure();

    let resizeTimer = 0;
    const resizeObserver = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(measure, 150);
    });
    resizeObserver.observe(host);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) {
          cancelAnimationFrame(raf);
          raf = 0;
          return;
        }
        if (startedAt < 0) startedAt = performance.now();
        if (reduced) draw(performance.now());
        else if (!raf) raf = requestAnimationFrame(tick);
      },
      { rootMargin: "0px 0px -30% 0px" },
    );
    intersectionObserver.observe(host);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      layer.dispose();
    };
  }, [ice, reach, duration]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 size-full ${className}`} />;
}
