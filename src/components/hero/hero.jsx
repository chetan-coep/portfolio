// DitherVeil, single-file version. Only needs: react, ogl
import { useEffect, useRef, useState } from 'react';
import { Geometry, Mesh, Program, Renderer, RenderTarget, Texture, Triangle } from 'ogl';

/* ----------------------------------------------------------------------
   Styles (was DitherVeil.css)
   ---------------------------------------------------------------------- */

const STYLE_ID = 'dither-veil-styles';
if (typeof document !== 'undefined' && !document.getElementById(STYLE_ID)) {
  const tag = document.createElement('style');
  tag.id = STYLE_ID;
  tag.textContent = `
.dither-veil {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  // cursor: crosshair;
  touch-action: pan-y;
}
`;
  document.head.prepend(tag); // first in <head>, so your own CSS can override it
}

/* ----------------------------------------------------------------------
   Shaders (was shaders.js)
   ---------------------------------------------------------------------- */

const VERTEX_SHADER = `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const TRAIL_SHADER = `#version 300 es
precision highp float;

uniform sampler2D tPrev;
uniform vec2 uSize;
uniform vec2 uFrom;
uniform vec2 uTo;
uniform float uRadius;
uniform float uSoftness;
uniform float uStrength;
uniform float uFade;
uniform float uHold;

in vec2 vUv;
out vec4 fragColor;

float strokeDistance(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 0.0001), 0.0, 1.0);
  return length(p - a - ab * h);
}

void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  float trail = max(texture(tPrev, vUv).r - uFade, 0.0);
  float band = max(uRadius * uSoftness, 1.0) * uHold;
  float d = strokeDistance(p, uFrom, uTo);
  trail = max(trail, clamp((uRadius - d) / band, 0.0, 1.0) * uStrength);
  fragColor = vec4(trail, 0.0, 0.0, 1.0);
}
`;

const DITHER_SHADER = `#version 300 es
precision highp float;
precision highp int;

uniform sampler2D tImage;
uniform sampler2D tMask;
uniform sampler2D tNoise;
uniform sampler2D tDiffused;
uniform vec2 uResolution;
uniform vec2 uCover;
uniform float uLod;
uniform float uCell;
uniform int uPattern;
uniform int uPalette;
uniform float uLevels;
uniform vec3 uInk;
uniform vec3 uPaper;
uniform vec3 uRimColor;
uniform float uRim;
uniform float uContrast;
uniform float uBrightness;
uniform float uReverse;
uniform float uIntro;
uniform float uHold;
uniform vec3 uMatte;
uniform float uKey;
uniform vec2 uSize;
uniform vec4 uBursts[4];
uniform float uBurstWidth;

in vec2 vUv;
out vec4 fragColor;

float bayer(vec2 cell) {
  ivec2 p = ivec2(mod(cell, 8.0));
  int v = p.x ^ p.y;
  int m = ((v & 1) << 5) | ((p.y & 1) << 4) | ((v & 2) << 2) | ((p.y & 2) << 1) | ((v & 4) >> 1) | ((p.y & 4) >> 2);
  return (float(m) + 0.5) / 64.0;
}

float blueNoise(vec2 cell) {
  return (texelFetch(tNoise, ivec2(mod(cell, 64.0)), 0).r * 255.0 + 0.5) / 256.0;
}

float engraving(vec2 cell) {
  float period = 6.0;
  float f = (mod(cell.x + cell.y, period) + 0.5) / period;
  return clamp(abs(f * 2.0 - 1.0) + (bayer(cell) - 0.5) * (2.0 / period), 0.0, 1.0);
}

vec2 imageUv(vec2 uv) {
  return (uv - 0.5) * uCover + 0.5;
}

float within(vec2 p) {
  vec2 s = step(vec2(0.0), p) * step(p, vec2(1.0));
  return s.x * s.y;
}

vec3 grade(vec3 c) {
  return pow(clamp((c - 0.5) * uContrast + 0.5 + uBrightness, 0.0, 1.0), vec3(1.6));
}

float shockwave(vec2 p) {
  float value = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 burst = uBursts[i];
    if (burst.w <= 0.0) continue;
    float offset = distance(p, burst.xy) - burst.z;
    float edge = offset > 0.0 ? offset / (uBurstWidth * 0.35) : -offset / uBurstWidth;
    value = max(value, clamp(1.0 - edge, 0.0, 1.0) * burst.w);
  }
  return value;
}

vec3 toned(vec3 c) {
  return uPalette == 1 ? grade(c) : grade(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))));
}

vec3 quantize(vec3 v, float t) {
  float steps = max(uLevels - 1.0, 1.0);
  vec3 s = v * steps;
  vec3 base = floor(s);
  return min(base + step(vec3(t), s - base), vec3(steps)) / steps;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 cell = floor(px / uCell);
  vec2 center = (cell + 0.5) * uCell;
  vec2 cellUv = vec2(center.x / uResolution.x, 1.0 - center.y / uResolution.y);

  vec2 sampleUv = imageUv(cellUv);
  float framed = within(sampleUv);
  vec3 level;
  if (uPattern == 3) {
    level = texelFetch(tDiffused, ivec2(cell), 0).rgb;
  } else {
    vec3 c = mix(uMatte, textureLod(tImage, sampleUv, uLod).rgb, framed);
    float t = uPattern == 1 ? blueNoise(cell) : (uPattern == 2 ? engraving(cell) : bayer(cell));
    level = quantize(toned(c), t);
  }

  vec3 color = mix(uInk, mix(uInk, uPaper, level), max(framed, uKey));
  vec3 backdrop = mix(uInk, uPaper, toned(uMatte));
  vec2 photoUv = imageUv(vUv);
  vec4 rawTex = texture(tImage, photoUv);
  vec3 raw = rawTex.rgb;
  float plain = uKey * (1.0 - smoothstep(0.05, 0.22, distance(raw, uMatte)));
  vec3 photo = mix(mix(uInk, backdrop, uKey), mix(raw, backdrop, plain), within(photoUv));
  float ditherBg = uKey * (1.0 - smoothstep(0.05, 0.22, distance(textureLod(tImage, sampleUv, uLod).rgb, uMatte)));
  float ditherAlpha = framed * (1.0 - ditherBg) * textureLod(tImage, sampleUv, uLod).a;
  float photoAlpha = within(photoUv) * (1.0 - plain) * rawTex.a;

  vec2 point = vec2(cellUv.x, 1.0 - cellUv.y) * uSize;
  float mask = max(clamp(texture(tMask, cellUv).r * uHold, 0.0, 1.0), shockwave(point));
  float shown = mix(mask, 1.0 - mask, uReverse);
  float order = bayer(cell.yx);
  float low = order * (1.0 - uRim);
  float revealed = step(low + uRim, shown);
  color = mix(color, uRimColor, step(low, shown) * step(0.001, uRim));
  color = mix(color, photo, revealed);

  vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
  float spread = length((cellUv - 0.5) * aspect) / length(aspect * 0.5);
  float appear = step(spread * 0.72 + bayer(cell + vec2(3.0, 5.0)) * 0.28, uIntro * 1.001);
  float alpha = mix(ditherAlpha, photoAlpha, revealed) * appear;
  fragColor = vec4(color * alpha, alpha);
}
`;

/* ----------------------------------------------------------------------
   Particles (was particles.js)
   ---------------------------------------------------------------------- */

const INK_THRESHOLD = 20; // luminance above this counts as "not background"
const MAX_SPECK_AREA = 90; // bigger blobs belong to the portrait
const MAX_SPECK_DISTANCE = 70; // farther dots are background stars: left alone
const EDGE_EMITTERS = 320;

// Seeded PRNG: the same image always produces the same particle system.
const mulberry32 = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

function findComponents(mask, w, h) {
  const seen = new Uint8Array(w * h);
  const components = [];
  for (let start = 0; start < w * h; start++) {
    if (!mask[start] || seen[start]) continue;
    const pixels = [start];
    seen[start] = 1;
    for (let i = 0; i < pixels.length; i++) {
      const x = pixels[i] % w;
      const y = (pixels[i] - x) / w;
      for (let ny = Math.max(0, y - 1); ny <= Math.min(h - 1, y + 1); ny++) {
        for (let nx = Math.max(0, x - 1); nx <= Math.min(w - 1, x + 1); nx++) {
          const n = ny * w + nx;
          if (mask[n] && !seen[n]) {
            seen[n] = 1;
            pixels.push(n);
          }
        }
      }
    }
    components.push(pixels);
  }
  return components;
}

/**
 * Runs once per image load. Finds the right-hand outline of the portrait, lifts the
 * dots painted outside it out of the bitmap, and returns their positions so they can
 * be animated instead. Pixels inside the silhouette are never touched.
 * Assumes a dark background.
 */
function prepareParticles(image) {
  const w = image.naturalWidth;
  const h = image.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  const frame = ctx.getImageData(0, 0, w, h);
  const data = frame.data;

  const mask = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const lum = 0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2];
    mask[i] = lum > INK_THRESHOLD ? 1 : 0;
  }
  const components = findComponents(mask, w, h);

  // Rightmost pixel of the large shapes on every row = the silhouette edge.
  const rawEdge = new Int32Array(h);
  for (const pixels of components) {
    if (pixels.length <= MAX_SPECK_AREA) continue;
    for (const p of pixels) {
      const x = p % w;
      const y = (p - x) / w;
      rawEdge[y] = Math.max(rawEdge[y], x);
    }
  }
  const edge = rawEdge.map((_, y) => Math.max(...rawEdge.subarray(Math.max(0, y - 3), y + 4)));

  const specks = [];
  const erased = new Uint8Array(w * h);
  for (const pixels of components) {
    if (pixels.length > MAX_SPECK_AREA) continue;
    let sx = 0;
    let sy = 0;
    let outside = true;
    for (const p of pixels) {
      const x = p % w;
      const y = (p - x) / w;
      sx += x;
      sy += y;
      // Rows above the head have no edge, so require the right half there.
      if (x <= Math.max(edge[y], w * 0.6)) outside = false;
    }
    if (!outside) continue;
    const x = sx / pixels.length;
    const y = sy / pixels.length;
    const row = Math.round(y);
    let near = false;
    for (let r = Math.max(0, row - 40); r <= Math.min(h - 1, row + 40); r++) {
      if (edge[r] && Math.hypot(x - edge[r], y - r) < MAX_SPECK_DISTANCE) near = true;
    }
    if (!near) continue;
    specks.push({ x, y, size: Math.min(3, Math.max(1.2, Math.sqrt(pixels.length))) });

    // Erase the baked-in dot (plus its soft halo), never crossing the edge.
    for (const p of pixels) {
      const px = p % w;
      const py = (p - px) / w;
      for (let ny = Math.max(0, py - 2); ny <= Math.min(h - 1, py + 2); ny++) {
        for (let nx = Math.max(0, px - 2); nx <= Math.min(w - 1, px + 2); nx++) {
          if (nx <= edge[ny]) continue;
          erased[ny * w + nx] = 1;
          data.fill(0, (ny * w + nx) * 4, (ny * w + nx) * 4 + 3);
        }
      }
    }
  }
  ctx.putImageData(frame, 0, 0);

  const rows = [];
  for (let y = 0; y < h; y++) if (edge[y] > w * 0.62) rows.push(y);

  return { canvas, erased, edge, specks, rows, width: w, height: h };
}

const PARTICLE_VERTEX = `#version 300 es
in vec2 aHome;      // start position, image pixels (y down)
in vec2 aVelocity;  // image pixels per second; x is never negative
in vec4 aParams;    // lifetime, phase, size, seed

uniform sampler2D tEdge;
uniform vec2 uImageSize;
uniform vec2 uCover;
uniform float uScale;
uniform float uTime;

out float vAlpha;

float hash(float n) { return fract(sin(n) * 43758.5453123); }

void main() {
  float life = aParams.x;
  float seed = aParams.w;
  float t = uTime / life + aParams.y;
  float age = fract(t);
  float cycle = floor(t);

  // A new, repeatable heading each time the particle is reborn.
  float j1 = hash(seed + cycle * 17.0);
  float j2 = hash(seed * 1.7 + cycle * 31.0);
  vec2 velocity = vec2(aVelocity.x * (0.6 + 0.8 * j1), aVelocity.y + (j2 - 0.5) * 5.0);

  vec2 wobble = vec2(
    sin(uTime * (0.4 + hash(seed + 1.0)) + seed),
    cos(uTime * (0.3 + hash(seed + 2.0)) + seed * 1.7)
  ) * vec2(1.6, 2.4) * (0.3 + age);

  vec2 pos = aHome + velocity * age * life + wobble;

  // Hide anything that would cross back over the portrait.
  int row = int(clamp(pos.y, 0.0, uImageSize.y - 1.0));
  vec2 e = texelFetch(tEdge, ivec2(0, row), 0).rg * 255.0;
  float edgeX = e.r + e.g * 256.0;
  float clear = smoothstep(-0.5, 2.0, pos.x - edgeX);

  vAlpha = smoothstep(0.0, 0.18, age) * (1.0 - smoothstep(0.55, 1.0, age)) * clear
         * (0.45 + 0.5 * hash(seed + 3.0));

  vec2 uv = vec2(pos.x / uImageSize.x, 1.0 - pos.y / uImageSize.y);
  gl_Position = vec4(((uv - 0.5) / uCover) * 2.0, 0.0, 1.0);
  gl_PointSize = max(aParams.z * uScale * (1.0 - 0.35 * age), 1.5);
}
`;

const PARTICLE_FRAGMENT = `#version 300 es
precision highp float;

uniform vec3 uColor;
uniform float uIntro;

in float vAlpha;
out vec4 fragColor;

void main() {
  float d = length(gl_PointCoord - 0.5);
  float alpha = (1.0 - smoothstep(0.3, 0.5, d)) * vAlpha * uIntro;
  fragColor = vec4(uColor * alpha, alpha);
}
`;

function createParticles(gl, prepared) {
  const { edge, specks, rows, width, height } = prepared;
  const random = mulberry32(1337);
  const homes = [];
  // Where the painted dots were...
  for (const s of specks) homes.push([s.x, s.y, s.size]);
  // ...plus fragments breaking off the outline itself.
  for (let i = 0; rows.length && i < EDGE_EMITTERS; i++) {
    const y = rows[Math.floor(((i + random()) / EDGE_EMITTERS) * rows.length)];
    homes.push([edge[y] + 1 + random() * 3, y, 0.9 + random() * random() * 1.8]);
  }

  const count = homes.length;
  const home = new Float32Array(count * 2);
  const velocity = new Float32Array(count * 2);
  const params = new Float32Array(count * 4);
  homes.forEach(([x, y, size], i) => {
    home.set([x, y], i * 2);
    // Most creep outwards; a few travel noticeably farther. Negative y is upward.
    const outward = 1 + random() * 5 + (random() < 0.12 ? 6 : 0);
    velocity.set([outward, (random() - 0.62) * 7], i * 2);
    params.set([3.5 + random() * 6, random(), size, random() * 100], i * 4);
  });

  const edgeData = new Uint8Array(height * 4);
  edge.forEach((x, y) => edgeData.set([x & 255, x >> 8, 0, 255], y * 4));
  const edgeTexture = new Texture(gl, {
    image: edgeData, width: 1, height, generateMipmaps: false, flipY: false,
    minFilter: gl.NEAREST, magFilter: gl.NEAREST,
  });

  const uniforms = {
    tEdge: { value: edgeTexture },
    uImageSize: { value: [width, height] },
    uCover: { value: [1, 1] },
    uScale: { value: 1 },
    uTime: { value: 0 },
    uIntro: { value: 0 },
    uColor: { value: [1, 1, 1] },
  };
  const geometry = new Geometry(gl, {
    aHome: { size: 2, data: home },
    aVelocity: { size: 2, data: velocity },
    aParams: { size: 4, data: params },
  });
  const program = new Program(gl, {
    vertex: PARTICLE_VERTEX, fragment: PARTICLE_FRAGMENT, uniforms,
    transparent: true, depthTest: false, depthWrite: false,
  });
  program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return { mesh: new Mesh(gl, { mode: gl.POINTS, geometry, program }), uniforms, count };
}

/* ----------------------------------------------------------------------
   Component (was DitherVeil.jsx)
   ---------------------------------------------------------------------- */

const DEFAULT_SRC =
  'https://images.unsplash.com/photo-1737071371043-761e02b1ef95?q=80&w=1400&auto=format&fit=crop';

const PATTERNS = { bayer: 0, noise: 1, lines: 2 };

const DIFFUSION = {
  atkinson: [[1, 0, 1 / 8], [2, 0, 1 / 8], [-1, 1, 1 / 8], [0, 1, 1 / 8], [1, 1, 1 / 8], [0, 2, 1 / 8]],
  floyd: [[1, 0, 7 / 16], [-1, 1, 3 / 16], [0, 1, 5 / 16], [1, 1, 1 / 16]],
};

const TRAIL_SCALE = 0.5;
const MAX_BURSTS = 4;
const BURST_SECONDS = 1.2;
const TRAIL_HOLD = 1.6;
const INTRO_MS = 1100;

const hexToRgb = hex => {
  let value = String(hex || '').replace('#', '');
  if (value.length === 3) value = value.replace(/./g, c => c + c);
  const n = parseInt(value.slice(0, 6), 16);
  return Number.isNaN(n) ? [0, 0, 0] : [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const coverScale = (width, height, imageWidth, imageHeight, contain) => {
  const ratio = width / height / (imageWidth / imageHeight);
  if (contain) return ratio > 1 ? [ratio, 1] : [1, 1 / ratio];
  return ratio > 1 ? [1, 1 / ratio] : [ratio, 1];
};

const wanderPoint = (t, width, height) => [
  width * (0.5 + 0.33 * Math.sin(t * 0.53) + 0.08 * Math.sin(t * 1.31 + 0.6)),
  height * (0.5 + 0.28 * Math.sin(t * 0.71 + 1.1) + 0.07 * Math.cos(t * 1.57)),
];

// Average colour of the image border, and whether that border is flat.
const readMatte = (ctx, image) => {
  ctx.canvas.width = 32;
  ctx.canvas.height = 32;
  ctx.drawImage(image, 0, 0, 32, 32);
  const data = ctx.getImageData(0, 0, 32, 32).data;
  const sum = [0, 0, 0];
  const squares = [0, 0, 0];
  let count = 0;
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      if (x > 0 && y > 0 && x < 31 && y < 31) continue;
      for (let c = 0; c < 3; c++) {
        const v = data[(y * 32 + x) * 4 + c] / 255;
        sum[c] += v;
        squares[c] += v * v;
      }
      count++;
    }
  }
  const matte = sum.map(v => v / count);
  const deviation =
    matte.reduce((acc, m, c) => acc + Math.sqrt(Math.max(0, squares[c] / count - m * m)), 0) / 3;
  return { matte, plain: deviation < 0.06 };
};

// Void-and-cluster blue noise, seeded, built once and cached.
let blueNoiseCache = null;
const buildBlueNoise = () => {
  if (blueNoiseCache) return blueNoiseCache;
  const size = 64;
  const total = size * size;
  const wrap = size - 1;
  const kernel = [];
  for (let dy = -6; dy <= 6; dy++)
    for (let dx = -6; dx <= 6; dx++) kernel.push(dx, dy, Math.exp(-(dx * dx + dy * dy) / 4.5));
  const energy = new Float32Array(total);
  const bits = new Uint8Array(total);
  const splat = (index, sign) => {
    const x = index % size;
    const y = (index - x) / size;
    for (let k = 0; k < kernel.length; k += 3)
      energy[((y + kernel[k + 1]) & wrap) * size + ((x + kernel[k]) & wrap)] += sign * kernel[k + 2];
  };
  const extreme = (bit, wantMax) => {
    let best = 0;
    let bestValue = wantMax ? -Infinity : Infinity;
    for (let i = 0; i < total; i++)
      if (bits[i] === bit && (wantMax ? energy[i] > bestValue : energy[i] < bestValue)) {
        bestValue = energy[i];
        best = i;
      }
    return best;
  };
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const ones = Math.round(total * 0.1);
  for (let placed = 0; placed < ones; ) {
    const i = Math.floor(random() * total);
    if (!bits[i]) {
      bits[i] = 1;
      splat(i, 1);
      placed++;
    }
  }
  for (let i = 0; i < total; i++) {
    const cluster = extreme(1, true);
    bits[cluster] = 0;
    splat(cluster, -1);
    const gap = extreme(0, false);
    bits[gap] = 1;
    splat(gap, 1);
    if (gap === cluster) break;
  }
  const savedBits = bits.slice();
  const savedEnergy = energy.slice();
  const rank = new Uint16Array(total);
  for (let i = ones - 1; i >= 0; i--) {
    const cluster = extreme(1, true);
    bits[cluster] = 0;
    splat(cluster, -1);
    rank[cluster] = i;
  }
  bits.set(savedBits);
  energy.set(savedEnergy);
  for (let i = ones; i < total; i++) {
    const gap = extreme(0, false);
    bits[gap] = 1;
    splat(gap, 1);
    rank[gap] = i;
  }
  const out = new Uint8Array(total * 4);
  for (let i = 0; i < total; i++) {
    const v = Math.floor((rank[i] / total) * 256);
    out.set([v, v, v, 255], i * 4);
  }
  blueNoiseCache = out;
  return out;
};

// Serpentine error diffusion.
const diffuse = (data, width, height, weights, levels, color, tone) => {
  const channels = color ? 3 : 1;
  const work = new Float32Array(width * height * channels);
  for (let i = 0; i < width * height; i++) {
    const r = data[i * 4] / 255;
    const g = data[i * 4 + 1] / 255;
    const b = data[i * 4 + 2] / 255;
    if (color) {
      work[i * 3] = tone(r);
      work[i * 3 + 1] = tone(g);
      work[i * 3 + 2] = tone(b);
    } else work[i] = tone(0.2126 * r + 0.7152 * g + 0.0722 * b);
  }
  const steps = levels - 1;
  const out = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const dir = y & 1 ? -1 : 1;
    for (let i = 0; i < width; i++) {
      const x = dir > 0 ? i : width - 1 - i;
      const index = y * width + x;
      for (let c = 0; c < channels; c++) {
        const value = work[index * channels + c];
        const q = Math.min(steps, Math.max(0, Math.round(value * steps))) / steps;
        const error = value - q;
        const byte = Math.round(q * 255);
        if (color) out[index * 4 + c] = byte;
        else out[index * 4] = out[index * 4 + 1] = out[index * 4 + 2] = byte;
        for (let w = 0; w < weights.length; w++) {
          const nx = x + weights[w][0] * dir;
          const ny = y + weights[w][1];
          if (nx < 0 || nx >= width || ny >= height) continue;
          work[(ny * width + nx) * channels + c] += error * weights[w][2];
        }
      }
      out[index * 4 + 3] = 255;
    }
  }
  return out;
};

export default function DitherVeil({
  src = DEFAULT_SRC,
  fit = 'contain',
  pattern = 'floyd',
  pixelSize = 2,
  levels = 2,
  palette = 'duotone',
  inkColor = '#120f17',
  paperColor = '#f4f1ea',
  contrast = 1.15,
  brightness = 0,
  revealRadius = 200,
  softness = 0.6,
  linger = 1,
  rimColor = '#a78bfa',
  rim = 0,
  reverse = false,
  wander = false,
  clickBurst = true,
  particles = false,
  className = '',
  style,
}) {
  const containerRef = useRef(null);
  const settingsRef = useRef(null);
  const wakeRef = useRef(() => {});
  const [contextEpoch, setContextEpoch] = useState(0);

  useEffect(() => {
    settingsRef.current = {
      fit, pattern, pixelSize, levels, palette, inkColor, paperColor, contrast, brightness,
      revealRadius, softness, linger, rimColor, rim, reverse, wander, clickBurst,
    };
    wakeRef.current();
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const renderer = new Renderer({
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
    });
    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    const canvas = gl.canvas;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const floatTargets = renderer.isWebgl2 && !!renderer.getExtension('EXT_color_buffer_float');
    const triangle = new Triangle(gl);
    const dataTexture = () =>
      new Texture(gl, {
        image: new Uint8Array(4), width: 1, height: 1, generateMipmaps: false, flipY: false,
        minFilter: gl.NEAREST, magFilter: gl.NEAREST,
      });
    const imageTexture = new Texture(gl, { minFilter: gl.LINEAR_MIPMAP_LINEAR, magFilter: gl.LINEAR });
    const noiseTexture = dataTexture();
    const diffusedTexture = dataTexture();
    const createTarget = (width, height) =>
      new RenderTarget(gl, {
        width, height, depth: false,
        type: floatTargets ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
        internalFormat: floatTargets ? gl.RGBA16F : gl.RGBA,
        minFilter: gl.LINEAR, magFilter: gl.LINEAR,
      });
    const deleteTarget = target => {
      gl.deleteFramebuffer(target.buffer);
      gl.deleteTexture(target.texture.texture);
    };
    let targets = [createTarget(2, 2), createTarget(2, 2)];

    const trail = {
      tPrev: { value: targets[0].texture }, uSize: { value: [1, 1] }, uFrom: { value: [0, 0] },
      uTo: { value: [0, 0] }, uRadius: { value: 1 }, uSoftness: { value: 0.5 },
      uStrength: { value: 0 }, uFade: { value: 1 }, uHold: { value: TRAIL_HOLD },
    };
    const dither = {
      tImage: { value: imageTexture }, tMask: { value: targets[0].texture },
      tNoise: { value: noiseTexture }, tDiffused: { value: diffusedTexture },
      uResolution: { value: [1, 1] }, uCover: { value: [1, 1] }, uLod: { value: 0 },
      uCell: { value: 3 }, uPattern: { value: 0 }, uPalette: { value: 0 }, uLevels: { value: 2 },
      uInk: { value: [0, 0, 0] }, uPaper: { value: [1, 1, 1] }, uRimColor: { value: [1, 1, 1] },
      uRim: { value: 0 }, uContrast: { value: 1 }, uBrightness: { value: 0 },
      uReverse: { value: 0 }, uIntro: { value: 0 }, uHold: { value: TRAIL_HOLD },
      uMatte: { value: [0, 0, 0] }, uKey: { value: 0 }, uSize: { value: [1, 1] },
      uBursts: { value: Array.from({ length: MAX_BURSTS * 4 }, () => 0) },
      uBurstWidth: { value: 60 },
    };
    const createProgram = (fragment, uniforms) =>
      new Program(gl, { vertex: VERTEX_SHADER, fragment, uniforms, depthTest: false, depthWrite: false });
    const trailMesh = new Mesh(gl, { geometry: triangle, program: createProgram(TRAIL_SHADER, trail) });
    const ditherMesh = new Mesh(gl, { geometry: triangle, program: createProgram(DITHER_SHADER, dither) });

    const scratch = document.createElement('canvas');
    const scratchCtx = scratch.getContext('2d', { willReadFrequently: true });

    let source = null; // the untouched image: it alone feeds the error diffusion
    let erased = null; // image pixels where painted dots were lifted out
    let dust = null;
    let loadedAt = 0;
    let diffusedKey = '';
    let diffusionFailed = false;
    let width = 1;
    let height = 1;
    let visible = true;
    let frameId = 0;
    let lastTime = performance.now();
    let dustTime = 0;
    let trailLeft = 0; // seconds of trail still fading
    let presence = 0;
    let wanderMix = 0;
    let needsResize = false;
    const pointer = { x: 0, y: 0, inside: false, fresh: true, placed: false };
    const brush = { x: 0, y: 0, px: 0, py: 0 };
    const bursts = [];

    const resize = () => {
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      renderer.dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setSize(width, height);
      dither.uResolution.value = [canvas.width, canvas.height];
      trail.uSize.value = [width, height];
      dither.uSize.value = [width, height];
      const tw = Math.max(2, Math.round(width * TRAIL_SCALE));
      const th = Math.max(2, Math.round(height * TRAIL_SCALE));
      if (tw !== targets[0].width || th !== targets[0].height) {
        const old = targets;
        targets = [createTarget(tw, th), createTarget(tw, th)];
        trail.tPrev.value = old[0].texture;
        trail.uStrength.value = 0;
        trail.uFade.value = 0;
        renderer.render({ scene: trailMesh, target: targets[0] });
        old.forEach(deleteTarget);
      }
      if (!pointer.placed) {
        pointer.x = width / 2;
        pointer.y = height / 2;
      }
    };

    const updateDiffusion = (cellSize, s) => {
      if (!source || !scratchCtx) return;
      const cols = Math.ceil(canvas.width / cellSize);
      const rows = Math.ceil(canvas.height / cellSize);
      const key = [s.pattern, s.levels, s.palette, s.contrast, s.brightness, s.fit, cols, rows,
        canvas.width, canvas.height].join('|');
      if (key === diffusedKey) return; // only recomputed when something real changes
      diffusedKey = key;
      const [cx, cy] = dither.uCover.value;
      const iw = source.width;
      const ih = source.height;
      scratch.width = cols;
      scratch.height = rows;
      scratchCtx.imageSmoothingEnabled = true;
      scratchCtx.imageSmoothingQuality = 'high';
      const [mr, mg, mb] = dither.uMatte.value;
      scratchCtx.fillStyle = `rgb(${mr * 255}, ${mg * 255}, ${mb * 255})`;
      scratchCtx.fillRect(0, 0, cols, rows);
      const x0 = (0.5 - 0.5 * cx) * iw;
      const y0 = (0.5 - 0.5 * cy) * ih;
      const sw = ((cols * cellSize) / canvas.width) * cx * iw;
      const sh = ((rows * cellSize) / canvas.height) * cy * ih;
      const left = Math.max(x0, 0);
      const top = Math.max(y0, 0);
      const right = Math.min(x0 + sw, iw);
      const bottom = Math.min(y0 + sh, ih);
      if (right > left && bottom > top) {
        scratchCtx.drawImage(source, left, top, right - left, bottom - top,
          ((left - x0) / sw) * cols, ((top - y0) / sh) * rows,
          ((right - left) / sw) * cols, ((bottom - top) / sh) * rows);
      }
      const tone = v =>
        Math.pow(Math.min(1, Math.max(0, (v - 0.5) * s.contrast + 0.5 + s.brightness)), 1.6);
      const pixels = scratchCtx.getImageData(0, 0, cols, rows).data;
      diffusedTexture.image = diffuse(pixels, cols, rows, DIFFUSION[s.pattern], s.levels,
        s.palette === 'rgb', tone);
      // Blank the lifted dots AFTER diffusing: editing the input instead would
      // carry a different error downward and reshuffle the dots across the face.
      if (erased) {
        const out = diffusedTexture.image;
        for (let row = 0; row < rows; row++) {
          const iy = Math.floor(y0 + ((row + 0.5) / rows) * sh);
          if (iy < 0 || iy >= ih) continue;
          for (let col = 0; col < cols; col++) {
            const ix = Math.floor(x0 + ((col + 0.5) / cols) * sw);
            if (ix >= 0 && ix < iw && erased[iy * iw + ix])
              out.fill(0, (row * cols + col) * 4, (row * cols + col) * 4 + 3);
          }
        }
      }
      diffusedTexture.width = cols;
      diffusedTexture.height = rows;
      diffusedTexture.needsUpdate = true;
    };

    const frame = now => {
      frameId = 0;
      if (needsResize) {
        needsResize = false;
        resize();
      }
      const s = settingsRef.current;
      if (!s) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const wandering = s.wander && !reducedMotion;
      let targetX = pointer.x;
      let targetY = pointer.y;
      if (!pointer.inside && wandering) {
        wanderMix = Math.min(1, wanderMix + dt / 1.2);
        const [wx, wy] = wanderPoint(now / 1000, width, height);
        const ease = wanderMix * wanderMix * (3 - 2 * wanderMix);
        targetX += (wx - targetX) * ease;
        targetY += (wy - targetY) * ease;
      } else wanderMix = 0;

      presence += ((pointer.inside || wandering ? 1 : 0) - presence) * (1 - Math.exp(-dt / 0.16));
      if (pointer.fresh) {
        brush.x = brush.px = targetX;
        brush.y = brush.py = targetY;
        pointer.fresh = false;
      } else {
        const k = 1 - Math.exp(-dt / 0.035);
        brush.x += (targetX - brush.x) * k;
        brush.y += (targetY - brush.y) * k;
      }

      const burstValues = dither.uBursts.value;
      burstValues.fill(0);
      for (let i = bursts.length - 1; i >= 0; i--)
        if ((now - bursts[i].start) / 1000 >= BURST_SECONDS) bursts.splice(i, 1);
      bursts.forEach((burst, i) => {
        const p = Math.max(0, (now - burst.start) / 1000 / BURST_SECONDS);
        const reach = Math.hypot(Math.max(burst.x, width - burst.x), Math.max(burst.y, height - burst.y))
          + dither.uBurstWidth.value;
        burstValues[i * 4] = burst.x;
        burstValues[i * 4 + 1] = burst.y;
        burstValues[i * 4 + 2] = reach * Math.sin((p * Math.PI) / 2);
        burstValues[i * 4 + 3] = 1 - p * p * p;
      });

      // The trail pass only runs while there is a trail to draw or fade.
      if (presence > 0.002) trailLeft = s.linger * 1.2 + 0.15;
      if (trailLeft > 0) {
        trailLeft -= dt;
        const minFade = floatTargets ? 0 : 1.5 / 255;
        const fade = s.linger > 0 ? dt / s.linger : 1;
        trail.tPrev.value = targets[0].texture;
        trail.uFrom.value = [brush.px, brush.py];
        trail.uTo.value = [brush.x, brush.y];
        trail.uRadius.value = s.revealRadius * (0.45 + 0.55 * presence);
        trail.uSoftness.value = s.softness;
        trail.uStrength.value = presence > 0.002 ? presence : 0;
        trail.uFade.value = Math.max(fade, minFade);
        renderer.render({ scene: trailMesh, target: targets[1] });
        targets.reverse();
      }
      dither.uBurstWidth.value = Math.max(60, s.revealRadius * 0.9);
      brush.px = brush.x;
      brush.py = brush.y;

      const cellSize = Math.max(1, Math.round(s.pixelSize * renderer.dpr));
      if (source)
        dither.uCover.value = coverScale(canvas.width, canvas.height, source.width, source.height,
          s.fit === 'contain');
      let patternId = PATTERNS[s.pattern] ?? 0;
      if (DIFFUSION[s.pattern]) {
        patternId = 0;
        if (source && !diffusionFailed) {
          try {
            updateDiffusion(cellSize, s);
            patternId = 3;
          } catch {
            diffusionFailed = true;
          }
        }
      }
      if (patternId === 1 && noiseTexture.width !== 64) {
        noiseTexture.image = buildBlueNoise();
        noiseTexture.width = 64;
        noiseTexture.height = 64;
        noiseTexture.needsUpdate = true;
      }
      const texelsPerPixel = source ? (dither.uCover.value[0] * source.width) / canvas.width : 1;
      dither.tMask.value = targets[0].texture;
      dither.uCell.value = cellSize;
      dither.uLod.value = Math.log2(Math.max(cellSize * texelsPerPixel, 1));
      dither.uPattern.value = patternId;
      dither.uPalette.value = s.palette === 'rgb' ? 1 : 0;
      dither.uLevels.value = Math.max(2, Math.round(s.levels));
      dither.uInk.value = hexToRgb(s.inkColor);
      dither.uPaper.value = hexToRgb(s.paperColor);
      dither.uRimColor.value = hexToRgb(s.rimColor);
      dither.uRim.value = Math.min(Math.max(s.rim, 0), 0.95);
      dither.uContrast.value = s.contrast;
      dither.uBrightness.value = s.brightness;
      dither.uReverse.value = s.reverse ? 1 : 0;
      const intro = source ? Math.min(1, (now - loadedAt) / INTRO_MS) : 0;
      dither.uIntro.value = 1 - Math.pow(1 - intro, 2);
      renderer.render({ scene: ditherMesh });

      // Particles: drawn on top, with their own clock, unaffected by the pointer.
      if (dust) {
        if (!reducedMotion) dustTime += dt;
        dust.uniforms.uTime.value = dustTime;
        dust.uniforms.uCover.value = dither.uCover.value;
        dust.uniforms.uScale.value = canvas.width / (dither.uCover.value[0] * source.width);
        dust.uniforms.uIntro.value = dither.uIntro.value;
        dust.uniforms.uColor.value = dither.uPaper.value;
        renderer.render({ scene: dust.mesh, clear: false });
      }

      const busy = pointer.inside || wandering || presence > 0.002 || bursts.length > 0
        || trailLeft > 0 || (source && intro < 1) || (dust && !reducedMotion);
      if (busy && visible) frameId = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (frameId || !visible) return;
      lastTime = performance.now();
      frameId = requestAnimationFrame(frame);
    };
    wakeRef.current = wake;

    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    image.onload = () => {
      source = image;
      try {
        if (scratchCtx) {
          const { matte, plain } = readMatte(scratchCtx, image);
          dither.uMatte.value = matte;
          dither.uKey.value = plain ? 1 : 0;
        }
      } catch {
        /* cross-origin image without CORS: keep the defaults */
      }
      let shown = image;
      if (particles) {
        try {
          const prepared = prepareParticles(image);
          dust = createParticles(gl, prepared);
          shown = prepared.canvas;
          erased = prepared.erased;
        } catch (error) {
          console.warn('DitherVeil: particles disabled.', error);
        }
      }
      imageTexture.image = shown;
      loadedAt = performance.now();
      wake();
    };
    image.src = src;

    const track = event => {
      const rect = container.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.placed = true;
    };
    const onMove = event => {
      track(event);
      if (!pointer.inside) {
        pointer.inside = true;
        pointer.fresh = true;
      }
      wake();
    };
    const onLeave = () => {
      pointer.inside = false;
      wake();
    };
    const onDown = event => {
      onMove(event);
      if (!settingsRef.current?.clickBurst || (event.pointerType === 'mouse' && event.button !== 0)) return;
      bursts.push({ x: pointer.x, y: pointer.y, start: performance.now() });
      if (bursts.length > MAX_BURSTS) bursts.shift();
    };
    const onResize = () => {
      needsResize = true;
      wake();
    };
    const onContextLost = event => {
      event.preventDefault(); // without this the browser never restores it
      cancelAnimationFrame(frameId);
      frameId = 0;
      visible = false;
    };
    const onContextRestored = () => setContextEpoch(n => n + 1);

    const listeners = [
      ['pointermove', onMove], ['pointerenter', onMove], ['pointerdown', onDown],
      ['pointerleave', onLeave], ['pointercancel', onLeave],
    ];
    listeners.forEach(([type, fn]) => container.addEventListener(type, fn, { passive: true }));
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('resize', onResize); // catches zoom / monitor DPR changes

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);
    const intersectionObserver = new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].isIntersecting;
      wake();
    });
    intersectionObserver.observe(container);
    onResize();

    return () => {
      cancelAnimationFrame(frameId);
      wakeRef.current = () => {};
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      image.onload = null;
      listeners.forEach(([type, fn]) => container.removeEventListener(type, fn));
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      gl.getExtension('WEBGL_lose_context')?.loseContext(); // frees every GPU resource
      canvas.remove();
    };
  }, [src, particles, contextEpoch]);

  return <div ref={containerRef} className={`dither-veil ${className}`.trim()} style={style} />;
}