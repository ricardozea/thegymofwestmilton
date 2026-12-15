import { useEffect, useRef, useState } from 'react'

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`

/*
  Frosted capsule-tread glass (Hex Glass style) with Dot-Background cursor inflation.
  All 5 layers are controlled globally via --shader-* tokens in src/styles/tokens.css:
  1. Capsule-tread pattern
  2. Tread interstice / diamond cells
  3. Fine glass grain
  4. Aura background
  5. Interactive cursor effect (tread hover & light falloff)
*/
const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;       // device px
uniform float uDpr;
uniform float uTime;
uniform vec2 uMouse;     // css px, y up (relative to canvas)
uniform float uHover;    // 0..1

// 1. Capsule-tread pattern
uniform float uTreadOpacity;
uniform float uTreadLen;
uniform float uTreadRad;
uniform vec3 uFrost;
uniform vec3 uShade;
uniform vec3 uSpec;
uniform vec3 uAccent;
uniform float uRelief;
uniform float uBevel;
uniform float uShine;
uniform float uRim;
uniform float uFaceTint;

// 2. Tread interstice / diamond cells
const int TRAIL_COUNT = 24;
uniform float uCell;
uniform vec2 uRotCS;       // (cos(angle), sin(angle))
uniform float uCellStep;   // 1 = stepped diamond cells, 0 = smooth radial
uniform vec3 uCellColor;   // color of diamond-cell interstice & seams
uniform float uPopShadow;  // intensity of diamond-cell interstice tint/shadow around hovered treads
uniform vec3 uTrail[TRAIL_COUNT]; // xy = css px, z = remaining life (1..0)
uniform float uTrailStrength;
uniform float uTrailRadius;
uniform float uTrailTaper;
uniform float uTrailMinScale;
uniform float uTrailFeather;
uniform float uCellSeam;   // resting diamond-cell grid line opacity
uniform float uCellSeamWidth;

// 3. Fine glass grain
uniform float uGrain;
uniform float uGrainScale;
uniform float uGrainFace;

// 4. Aura background
uniform vec3 uBg;
uniform vec3 uSub;
uniform float uSubAmt;
uniform float uFlow;
uniform float uAuraScale;
uniform float uLeftCalm;
uniform float uAdd;        // 1 = additive light (dark glass), 0 = tint toward colour (light glass)

// 5. Interactive cursor effect (tread hover & light falloff)
uniform float uRadius;
uniform float uCursorDiamond;
uniform float uCursorRipple;
uniform float uInflate;    // cursor inflation amount
uniform vec3 uCursor;
uniform float uCursorMix;  // how far inflated treads shift to the cursor colour
uniform vec3 uEdge;
uniform float uEdgeLit;    // edge light on inflated bevels
uniform float uRimHover;   // neutral rim light inside the cursor zone
uniform float uPop;        // neutral specular boost inside the cursor zone
uniform float uReliefPop;  // extra bevel relief inside the cursor zone
uniform float uHalo;

float hash(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// uniform-width capsule along y: straight sides, equal semicircular ends
float capsule(vec2 p, float L, float r){
  return length(vec2(p.x, p.y - clamp(p.y, -L, L))) - r;
}

vec3 tint(vec3 col, vec3 c, float w){
  return uAdd > 0.5 ? col + c * w : mix(col, c, clamp(w, 0.0, 1.0));
}

// bevelled height (0..1) of one tread; f is cell-local (-0.5..0.5), sc inflates it
float treadH(vec2 f, float sc){
  // length grows far less than width when inflating so long treads stay inside their cell
  float d = capsule(f, uTreadLen * (1.0 + (sc - 1.0) * 0.3), uTreadRad * sc);
  return smoothstep(0.0, 1.0, clamp(-d / max(uBevel * 0.17, 0.001), 0.0, 1.0));
}

void main(){
  vec2 q = gl_FragCoord.xy / uDpr;
  vec2 res = uRes / uDpr;
  float t = uTime;

  float cell = max(uCell, 4.0);
  mat2 rot = mat2(uRotCS.x, -uRotCS.y, uRotCS.y, uRotCS.x);   // screen -> grid
  mat2 unrot = mat2(uRotCS.x, uRotCS.y, -uRotCS.y, uRotCS.x); // grid -> screen

  // interlaced single-tread grid
  vec2 c = (rot * q) / cell;
  vec2 id = floor(c);
  vec2 f = fract(c) - 0.5;
  vec2 e = vec2(1.0 / cell, 0.0);
  float odd = mod(id.x + id.y, 2.0);
  float flip = mod(id.x, 2.0);
  mat2 orient = mat2(1.0);
  if (odd > 0.5) orient = mat2(0.0, 1.0, 1.0, 0.0);           // 90deg: swap axes
  float sgn = flip > 0.5 ? -1.0 : 1.0;                        // 180deg: reverse taper
  vec2 fa = sgn * (orient * f);
  vec2 fx = sgn * (orient * (f + e.xy));
  vec2 fy = sgn * (orient * (f + e.yx));

  // cursor inflation & light falloff
  float radius = max(uRadius, 1.0);
  float diamondMix = clamp(uCursorDiamond, 0.0, 1.0);

  // per-cell falloff (keeps each capsule uniformly inflated & creates diamond-cell facets)
  vec2 centre = unrot * ((id + 0.5) * cell);
  vec2 dmCell = centre - uMouse;
  float rCell = mix(length(dmCell), (abs(dmCell.x) + abs(dmCell.y)) * 0.70710678, diamondMix);
  float nearCell = 1.0 - smoothstep(0.0, radius, rCell);
  nearCell = nearCell * nearCell * (3.0 - 2.0 * nearCell);
  float waveCell = (1.0 - uCursorRipple) + uCursorRipple * sin(rCell * 0.045 - t * 2.6);
  float infl = nearCell * uHover * waveCell;
  float sc = 1.0 + uInflate * infl;

  // smooth per-pixel falloff (blended via uCellStep for interstice & halo)
  vec2 dmPix = q - uMouse;
  float rPix = mix(length(dmPix), (abs(dmPix.x) + abs(dmPix.y)) * 0.70710678, diamondMix);
  float nearPix = 1.0 - smoothstep(0.0, radius, rPix);
  nearPix = nearPix * nearPix * (3.0 - 2.0 * nearPix);
  float wavePix = (1.0 - uCursorRipple) + uCursorRipple * sin(rPix * 0.045 - t * 2.6);
  float inflPix = nearPix * uHover * wavePix;

  float stepAmt = clamp(uCellStep, 0.0, 1.0);
  float nearField = mix(nearPix, nearCell, stepAmt);
  float inflField = mix(inflPix, infl, stepAmt);

  // comet-style trailing diamonds: tail narrows with age & each diamond cell shrinks toward its center
  vec2 diamondPos = mix(q, centre, stepAmt);
  float trailAlpha = 0.0;
  float trailScale = 0.0;
  if (uTrailStrength > 0.001) {
    float tRad = max(uTrailRadius, 1.0);
    float taper = clamp(uTrailTaper, 0.05, 1.0);
    for (int i = 0; i < TRAIL_COUNT; i++) {
      vec3 tp = uTrail[i];
      if (tp.z > 0.001) {
        float sampleRad = max(tRad * mix(taper, 1.0, tp.z), 4.0);
        vec2 dt = diamondPos - tp.xy;
        float rt = mix(length(dt), (abs(dt.x) + abs(dt.y)) * 0.70710678, diamondMix);
        float nt = 1.0 - smoothstep(0.0, sampleRad, rt);
        nt = nt * nt * (3.0 - 2.0 * nt);
        trailScale = max(trailScale, nt * tp.z);
        trailAlpha = max(trailAlpha, nt * tp.z * tp.z);
      }
    }
  }
  float headScale = clamp(inflField * 1.45, 0.0, 1.0);
  float diamondScale = max(headScale, trailScale);
  float diamondAlpha = max(inflField, trailAlpha * uTrailStrength);

  float featherPx = max(0.85, uTrailFeather * (1.0 - diamondScale * 0.6));
  float minScale = clamp(uTrailMinScale, 0.02, 1.0);
  float halfSizePx = mix(0.5 * cell * minScale, 0.5 * cell + 0.85, diamondScale);
  float boxDistPx = max(abs(f.x), abs(f.y)) * cell;
  float shrunkDiamond = 1.0 - smoothstep(halfSizePx - featherPx, halfSizePx + featherPx, boxDistPx);
  float diamondShape = mix(1.0, shrunkDiamond, stepAmt);

  float rawH0 = treadH(fa, sc);
  float h0 = clamp(rawH0 * uTreadOpacity, 0.0, 1.0);
  vec2 gRot = vec2(treadH(fx, sc) - rawH0, treadH(fy, sc) - rawH0) * uTreadOpacity;
  vec2 gScr = unrot * gRot;

  // calmer behind the copy (left), richer to the right
  float mask = mix(uLeftCalm, 1.0, smoothstep(0.0, 0.85, q.x / res.x));

  // flowing aura ribbons: domain-warped light that morphs like silk beneath the glass
  float ft = t * uFlow;
  vec2 u = q / max(uAuraScale, 10.0);
  vec2 wp = u + 0.55 * vec2(sin(u.y * 1.7 + ft * 0.42), sin(u.x * 1.5 - ft * 0.36));
  wp += 0.35 * vec2(sin(wp.y * 2.9 - ft * 0.6), cos(wp.x * 2.6 + ft * 0.5));
  float ribbon = sin(wp.x * 2.2 + wp.y * 1.6 + ft * 0.4);
  float band = exp(-ribbon * ribbon * 2.6);
  float w1 = sin(wp.x * 1.4 + ft * 0.3);
  float w2 = sin(wp.y * 1.6 - ft * 0.26);
  float wash = smoothstep(-0.2, 1.4, (w1 + w2 + ribbon) * 0.5 + 0.35);
  float glow = clamp(0.55 * band + 0.45 * wash * wash, 0.0, 1.0);

  vec2 L = normalize(vec2(-0.6, 0.8));
  float bev = dot(gScr, L) * 2.2 * uRelief * (1.0 + infl * uReliefPop);

  // glass surface + subsurface light (capsule faces focus it a little more)
  float sub = glow * uSubAmt * mask;
  vec3 base = mix(uBg, uSub, sub);
  vec3 face = mix(uFrost, uSub, clamp(sub * uFaceTint, 0.0, 1.0));
  vec3 col = mix(base, face, h0 * 0.9);

  // optional resting diamond-cell grid seams in the interstice
  if (uCellSeam > 0.0001) {
    float edgeDistPx = (0.5 - max(abs(f.x), abs(f.y))) * cell;
    float seam = (1.0 - smoothstep(0.0, max(uCellSeamWidth, 0.25), edgeDistPx)) * uCellSeam;
    col = mix(col, uCellColor, clamp(seam * (1.0 - h0), 0.0, 1.0) * mask);
  }

  // bevels + shine
  col = mix(col, uShade, clamp(-bev, 0.0, 1.0) * 0.9 * mask);
  float lit = clamp(bev, 0.0, 1.0);
  col += uSpec * lit * lit * uShine * 8.0 * (1.0 + infl * uPop) * mask;

  // edge refraction
  float rim = clamp(length(gScr) * 5.0, 0.0, 1.0);
  col = tint(col, uAccent, rim * uRim * (0.35 + glow) * mask);
  col = tint(col, uEdge, rim * infl * uRimHover);

  // cursor light response on inflated treads + resizing comet diamond cells + faint halo
  float treadMask = 1.0 - h0 * mix(0.62, 1.0, clamp(infl * 1.5, 0.0, 1.0));
  col = mix(col, uCellColor, clamp(treadMask * diamondShape * diamondAlpha * uPopShadow, 0.0, 1.0));
  col = mix(col, uCursor, clamp(h0 * infl * uCursorMix, 0.0, 1.0));
  col = tint(col, uEdge, lit * infl * uEdgeLit);
  col = mix(col, uSub, nearField * uHover * uHalo);

  // fine film grain, strongest on the frosted faces
  vec2 grainCoord = floor(gl_FragCoord.xy / max(uGrainScale, 0.25));
  col += (hash(grainCoord) - 0.5) * uGrain * 0.12 * (0.7 + uGrainFace * h0);

  gl_FragColor = vec4(col, 1.0);
}`

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader')
  return s
}

/** Resolve any CSS color (hex, rgb, color(srgb ...)) to 0-1 RGB via the browser. */
function resolveColor(probe: HTMLElement, rootStyle: CSSStyleDeclaration, cssVar: string): [number, number, number] {
  const raw = rootStyle.getPropertyValue(cssVar).trim()
  probe.style.color = raw || '#888'
  const computed = getComputedStyle(probe).color
  const n = (computed.match(/-?[\d.]+(?:e-?\d+)?/g) || ['136', '136', '136']).map(Number)
  const scale = computed.startsWith('color(') ? 1 : 255
  return [n[0] / scale, n[1] / scale, n[2] / scale]
}

function readNumber(rootStyle: CSSStyleDeclaration, cssVar: string, fallback: number) {
  const v = parseFloat(rootStyle.getPropertyValue(cssVar))
  return Number.isFinite(v) ? v : fallback
}

export default function HeroShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl) return // CSS gradient fallback stays visible

    let program: WebGLProgram
    try {
      program = gl.createProgram()!
      gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT))
      gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG))
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('link')
    } catch {
      return
    }
    gl.useProgram(program)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const u = (n: string) => gl.getUniformLocation(program, n)
    const uRes = u('uRes'), uDpr = u('uDpr'), uTime = u('uTime'), uMouse = u('uMouse'), uHover = u('uHover')

    // 1. Capsule-tread pattern
    const uTreadOpacity = u('uTreadOpacity'), uTreadLen = u('uTreadLen'), uTreadRad = u('uTreadRad')
    const uFrost = u('uFrost'), uShade = u('uShade'), uSpec = u('uSpec'), uAccent = u('uAccent')
    const uRelief = u('uRelief'), uBevel = u('uBevel'), uShine = u('uShine'), uRim = u('uRim'), uFaceTint = u('uFaceTint')

    // 2. Tread interstice / diamond cells
    const uCell = u('uCell'), uRotCS = u('uRotCS'), uCellStep = u('uCellStep'), uCellColor = u('uCellColor')
    const uPopShadow = u('uPopShadow'), uCellSeam = u('uCellSeam'), uCellSeamWidth = u('uCellSeamWidth')
    const uTrail = u('uTrail') ?? u('uTrail[0]')
    const uTrailStrength = u('uTrailStrength'), uTrailRadius = u('uTrailRadius')
    const uTrailTaper = u('uTrailTaper'), uTrailMinScale = u('uTrailMinScale'), uTrailFeather = u('uTrailFeather')

    // 3. Fine glass grain
    const uGrain = u('uGrain'), uGrainScale = u('uGrainScale'), uGrainFace = u('uGrainFace')

    // 4. Aura background
    const uBg = u('uBg'), uSub = u('uSub'), uSubAmt = u('uSubAmt'), uFlow = u('uFlow')
    const uAuraScale = u('uAuraScale'), uLeftCalm = u('uLeftCalm'), uAdd = u('uAdd')

    // 5. Interactive cursor effect
    const uRadius = u('uRadius'), uCursorDiamond = u('uCursorDiamond'), uCursorRipple = u('uCursorRipple')
    const uInflate = u('uInflate'), uCursor = u('uCursor'), uCursorMix = u('uCursorMix')
    const uEdge = u('uEdge'), uEdgeLit = u('uEdgeLit'), uRimHover = u('uRimHover')
    const uPop = u('uPop'), uReliefPop = u('uReliefPop'), uHalo = u('uHalo')

    const probe = document.createElement('span')
    probe.style.display = 'none'
    canvas.parentElement?.appendChild(probe)

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    let themeRaf = 0
    let visible = true
    let disposed = false
    let dpr = 1
    const t0 = performance.now()

    // pointer state in css px relative to the canvas, y up; smoothed toward the target each frame
    const TRAIL_COUNT = 24
    const target = { x: 0, y: 0, inside: false, last: -Infinity }
    const cur = { x: 0, y: 0, hover: 0 }
    const cfg = {
      cursorEnabled: 1,
      cursorFollow: 0.16,
      cursorIdleMs: 900,
      trailStrength: 0.85,
      trailFadeMs: 1100,
      trailRadius: 200,
    }
    const trail = Array.from({ length: TRAIL_COUNT }, () => ({ x: 0, y: 0, born: -Infinity, alpha: 0 }))
    const trailData = new Float32Array(TRAIL_COUNT * 3)
    const lastDrop = { x: 0, y: 0, initialized: false }
    let trailWrite = 0

    const pushTrailPoint = (x: number, y: number, now: number, alpha: number) => {
      const slot = trail[trailWrite]
      slot.x = x
      slot.y = y
      slot.born = now
      slot.alpha = Math.min(1, alpha)
      trailWrite = (trailWrite + 1) % TRAIL_COUNT
    }

    const applyTheme = () => {
      const rootStyle = getComputedStyle(document.documentElement)

      // 1. Capsule-tread pattern
      gl.uniform1f(uTreadOpacity, readNumber(rootStyle, '--shader-tread-opacity', 1))
      gl.uniform1f(uTreadLen, readNumber(rootStyle, '--shader-tread-length', 0.285))
      gl.uniform1f(uTreadRad, readNumber(rootStyle, '--shader-tread-radius', 0.085))
      gl.uniform3fv(uFrost, resolveColor(probe, rootStyle, '--shader-frost'))
      gl.uniform3fv(uShade, resolveColor(probe, rootStyle, '--shader-shade'))
      gl.uniform3fv(uSpec, resolveColor(probe, rootStyle, '--shader-spec'))
      gl.uniform3fv(uAccent, resolveColor(probe, rootStyle, '--shader-accent'))
      gl.uniform1f(uRelief, readNumber(rootStyle, '--shader-relief', 0.6))
      gl.uniform1f(uBevel, readNumber(rootStyle, '--shader-bevel', 0.25))
      gl.uniform1f(uShine, readNumber(rootStyle, '--shader-shine', 0.05))
      gl.uniform1f(uRim, readNumber(rootStyle, '--shader-rim', 0.1))
      gl.uniform1f(uFaceTint, readNumber(rootStyle, '--shader-face-tint', 1.5))

      // 2. Tread interstice / diamond cells
      gl.uniform1f(uCell, readNumber(rootStyle, '--shader-cell-size', 60))
      const angleRad = (readNumber(rootStyle, '--shader-grid-angle', 45) * Math.PI) / 180
      gl.uniform2f(uRotCS, Math.cos(angleRad), Math.sin(angleRad))
      gl.uniform1f(uCellStep, readNumber(rootStyle, '--shader-cell-step', 1))
      gl.uniform3fv(uCellColor, resolveColor(probe, rootStyle, '--shader-cell-color'))
      gl.uniform1f(uPopShadow, readNumber(rootStyle, '--shader-pop-shadow', 0.3))
      cfg.trailStrength = Math.max(0, readNumber(rootStyle, '--shader-trail-strength', 0.85))
      cfg.trailFadeMs = Math.max(50, readNumber(rootStyle, '--shader-trail-fade-ms', 1100))
      cfg.trailRadius = Math.max(10, readNumber(rootStyle, '--shader-trail-radius', 200))
      gl.uniform1f(uTrailStrength, cfg.trailStrength)
      gl.uniform1f(uTrailRadius, cfg.trailRadius)
      gl.uniform1f(uTrailTaper, readNumber(rootStyle, '--shader-trail-taper', 0.25))
      gl.uniform1f(uTrailMinScale, readNumber(rootStyle, '--shader-trail-min-scale', 0.15))
      gl.uniform1f(uTrailFeather, readNumber(rootStyle, '--shader-trail-feather', 10))
      gl.uniform1f(uCellSeam, readNumber(rootStyle, '--shader-cell-seam', 0))
      gl.uniform1f(uCellSeamWidth, readNumber(rootStyle, '--shader-cell-seam-width', 1.25))

      // 3. Fine glass grain
      gl.uniform1f(uGrain, readNumber(rootStyle, '--shader-grain', 0.45))
      gl.uniform1f(uGrainScale, readNumber(rootStyle, '--shader-grain-scale', 1))
      gl.uniform1f(uGrainFace, readNumber(rootStyle, '--shader-grain-face', 0.6))

      // 4. Aura background
      gl.uniform3fv(uBg, resolveColor(probe, rootStyle, '--shader-bg'))
      gl.uniform3fv(uSub, resolveColor(probe, rootStyle, '--shader-sub'))
      gl.uniform1f(uSubAmt, readNumber(rootStyle, '--shader-sub-amt', 0.1))
      gl.uniform1f(uFlow, readNumber(rootStyle, '--shader-flow', 1))
      gl.uniform1f(uAuraScale, readNumber(rootStyle, '--shader-aura-scale', 520))
      gl.uniform1f(uLeftCalm, readNumber(rootStyle, '--shader-left-calm', 0.6))
      gl.uniform1f(uAdd, readNumber(rootStyle, '--shader-additive', 1))

      // 5. Interactive cursor effect
      cfg.cursorEnabled = Math.max(0, readNumber(rootStyle, '--shader-cursor-enabled', 1))
      cfg.cursorFollow = Math.min(1, Math.max(0.01, readNumber(rootStyle, '--shader-cursor-follow', 0.16)))
      cfg.cursorIdleMs = Math.max(50, readNumber(rootStyle, '--shader-cursor-idle-ms', 900))
      gl.uniform1f(uRadius, readNumber(rootStyle, '--shader-cursor-radius', 270))
      gl.uniform1f(uCursorDiamond, readNumber(rootStyle, '--shader-cursor-diamond', 0.35))
      gl.uniform1f(uCursorRipple, readNumber(rootStyle, '--shader-cursor-ripple', 0.14))
      gl.uniform1f(uInflate, readNumber(rootStyle, '--shader-inflate', 0.7))
      gl.uniform3fv(uCursor, resolveColor(probe, rootStyle, '--shader-cursor'))
      gl.uniform1f(uCursorMix, readNumber(rootStyle, '--shader-cursor-mix', 0.28))
      gl.uniform3fv(uEdge, resolveColor(probe, rootStyle, '--shader-edge'))
      gl.uniform1f(uEdgeLit, readNumber(rootStyle, '--shader-edge-lit', 0.85))
      gl.uniform1f(uRimHover, readNumber(rootStyle, '--shader-rim-hover', 1))
      gl.uniform1f(uPop, readNumber(rootStyle, '--shader-pop', 10))
      gl.uniform1f(uReliefPop, readNumber(rootStyle, '--shader-relief-pop', 2.5))
      gl.uniform1f(uHalo, readNumber(rootStyle, '--shader-halo', 0.09))
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr))
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      gl.viewport(0, 0, w, h)
      gl.uniform2f(uRes, w, h)
      gl.uniform1f(uDpr, dpr)
    }

    const draw = (time: number, now = performance.now()) => {
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const tp = trail[i]
        const age = now - tp.born
        if (cfg.trailStrength > 0 && age >= 0 && age < cfg.trailFadeMs) {
          const life = 1 - age / cfg.trailFadeMs
          trailData[i * 3] = tp.x
          trailData[i * 3 + 1] = tp.y
          trailData[i * 3 + 2] = life * tp.alpha
        } else {
          trailData[i * 3 + 2] = 0
        }
      }
      if (uTrail) gl.uniform3fv(uTrail, trailData)
      gl.uniform1f(uTime, time)
      gl.uniform2f(uMouse, cur.x, cur.y)
      gl.uniform1f(uHover, cur.hover)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const frame = () => {
      raf = 0
      if (disposed || !visible || reduced.matches || document.hidden) return
      const now = performance.now()
      const active = cfg.cursorEnabled > 0 && target.inside && now - target.last < cfg.cursorIdleMs
      const goal = active ? cfg.cursorEnabled : 0
      // snap the position when the pyramid is invisible so it never streaks in from afar
      const k = cur.hover < 0.01 ? 1 : cfg.cursorFollow
      cur.x += (target.x - cur.x) * k
      cur.y += (target.y - cur.y) * k
      cur.hover += (goal - cur.hover) * (goal > cur.hover ? 0.012 : 0.004)
      if (cur.hover < 0.001 && goal === 0) cur.hover = 0

      if (cur.hover > 0.02 && cfg.trailStrength > 0) {
        if (!lastDrop.initialized) {
          lastDrop.x = cur.x
          lastDrop.y = cur.y
          lastDrop.initialized = true
          pushTrailPoint(cur.x, cur.y, now, cur.hover)
        } else {
          const dx = cur.x - lastDrop.x
          const dy = cur.y - lastDrop.y
          const dist = Math.hypot(dx, dy)
          const spacing = Math.max(16, cfg.trailRadius * 0.11)
          if (dist >= spacing) {
            const steps = Math.min(TRAIL_COUNT, Math.floor(dist / spacing))
            const ux = dx / dist
            const uy = dy / dist
            for (let s = 1; s <= steps; s++) {
              const px = lastDrop.x + ux * spacing * s
              const py = lastDrop.y + uy * spacing * s
              pushTrailPoint(px, py, now, cur.hover)
            }
            lastDrop.x += ux * spacing * steps
            lastDrop.y += uy * spacing * steps
          }
        }
      } else if (cur.hover <= 0.02) {
        lastDrop.initialized = false
      }

      draw((now - t0) / 1000, now)
      raf = requestAnimationFrame(frame)
    }
    const start = () => {
      if (!raf && visible && !reduced.matches && !document.hidden) raf = requestAnimationFrame(frame)
    }
    const stop = () => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    }
    const still = () => {
      cur.hover = 0
      resize()
      draw(24) // static frame
    }

    const scheduleThemeRefresh = () => {
      if (themeRaf || disposed) return
      themeRaf = requestAnimationFrame(() => {
        themeRaf = 0
        if (disposed) return
        applyTheme()
        if (!raf) draw(reduced.matches ? 24 : (performance.now() - t0) / 1000)
      })
    }

    applyTheme()
    resize()
    draw(24)
    setReady(true)
    start()

    // Pointer: listen on window (canvas has pointer-events: none) and map to the canvas rect
    const track = (clientX: number, clientY: number) => {
      if (reduced.matches || cfg.cursorEnabled <= 0) return
      const r = canvas.getBoundingClientRect()
      const inside = clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom
      target.inside = inside
      if (!inside) return
      target.x = clientX - r.left
      target.y = r.height - (clientY - r.top)
      target.last = performance.now()
    }
    const onPointer = (e: PointerEvent) => track(e.clientX, e.clientY)
    const onMouse = (e: MouseEvent) => track(e.clientX, e.clientY)
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0]
      if (t) track(t.clientX, t.clientY)
    }
    const onLeaveDoc = () => {
      target.inside = false
    }
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('mousemove', onMouse, { passive: true })
    window.addEventListener('touchmove', onTouch, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeaveDoc)

    // Pause when scrolled out of view
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    io.observe(canvas)

    const ro = new ResizeObserver(() => {
      resize()
      if (!raf) draw((performance.now() - t0) / 1000)
    })
    ro.observe(canvas)

    // Re-read tokens on theme switch, DevTools :root edits, or Vite CSS HMR updates
    const mo = new MutationObserver(scheduleThemeRefresh)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] })
    const headMo = new MutationObserver(scheduleThemeRefresh)
    headMo.observe(document.head, { childList: true, subtree: true, characterData: true })

    const onVis = () => (document.hidden ? stop() : start())
    const onMotion = () => {
      if (reduced.matches) {
        stop()
        still()
      } else start()
    }
    const onLost = (e: Event) => {
      e.preventDefault()
      stop()
      setReady(false)
    }
    document.addEventListener('visibilitychange', onVis)
    reduced.addEventListener('change', onMotion)
    canvas.addEventListener('webglcontextlost', onLost)

    return () => {
      disposed = true
      stop()
      if (themeRaf) cancelAnimationFrame(themeRaf)
      io.disconnect()
      ro.disconnect()
      mo.disconnect()
      headMo.disconnect()
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('mousemove', onMouse)
      window.removeEventListener('touchmove', onTouch)
      document.documentElement.removeEventListener('mouseleave', onLeaveDoc)
      document.removeEventListener('visibilitychange', onVis)
      reduced.removeEventListener('change', onMotion)
      canvas.removeEventListener('webglcontextlost', onLost)
      probe.remove()
    }
  }, [])

  return <canvas ref={canvasRef} className={`tgwm-hero__canvas${ready ? ' is-ready' : ''}`} aria-hidden="true" />
}
