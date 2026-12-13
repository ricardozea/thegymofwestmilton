import { useEffect, useRef, useState } from 'react'

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`

/*
  Frosted capsule-tread glass (Hex Glass style) with Dot-Background cursor inflation.
  - Pattern: one uniform-width capsule (straight sides, round ends) per cell; neighbouring cells interlace at 90/180 degrees and the whole grid is rotated 45 degrees.
  - Rest: beveled glass edges, fine film grain and soft green subsurface light drifting slowly beneath the glass.
  - Pointer: treads near the cursor inflate in a smooth radial wave and catch more light; they settle back when idle.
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
uniform vec3 uBg;
uniform vec3 uFrost;
uniform vec3 uShade;
uniform vec3 uSpec;
uniform vec3 uAccent;
uniform vec3 uSub;
uniform float uRelief;
uniform float uBevel;
uniform float uShine;
uniform float uSubAmt;
uniform float uRim;
uniform float uGrain;
uniform float uAdd;        // 1 = additive light (dark glass), 0 = tint toward colour (light glass)
uniform float uInflate;    // cursor inflation amount
uniform float uCursorMix;  // how far inflated treads shift to the cursor colour
uniform float uEdgeLit;    // edge light on inflated bevels
uniform float uHalo;
uniform float uFlow;
uniform float uPop;        // neutral specular boost inside the cursor zone
uniform float uReliefPop;  // extra bevel relief inside the cursor zone
uniform float uPopShadow;  // local shadow in the glass around inflated treads
uniform float uRimHover;   // neutral rim light inside the cursor zone
uniform float uFaceTint;   // how much aura colour reaches the tread faces       // aura speed multiplier
uniform vec3 uCursor;
uniform vec3 uEdge;

const float CELL = 60.0;   // tread cell size (css px)
const float RADIUS = 270.0; // cursor inflation radius (css px)
const mat2 ROT = mat2(0.70710678, -0.70710678, 0.70710678, 0.70710678);   // screen -> grid (45deg)
const mat2 UNROT = mat2(0.70710678, 0.70710678, -0.70710678, 0.70710678); // grid -> screen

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
  float d = capsule(f, 0.285 * (1.0 + (sc - 1.0) * 0.3), 0.085 * sc);
  // bevel band is ~2.5px at BEVEL 0.25 (CELL is 60px)
  return smoothstep(0.0, 1.0, clamp(-d / (uBevel * 0.17), 0.0, 1.0));
}

void main(){
  vec2 q = gl_FragCoord.xy / uDpr;
  vec2 res = uRes / uDpr;
  float t = uTime;

  // interlaced single-tread grid, rotated 45deg
  vec2 c = (ROT * q) / CELL;
  vec2 id = floor(c);
  vec2 f = fract(c) - 0.5;
  vec2 e = vec2(1.0 / CELL, 0.0);
  float odd = mod(id.x + id.y, 2.0);
  float flip = mod(id.x, 2.0);
  mat2 orient = mat2(1.0);
  if (odd > 0.5) orient = mat2(0.0, 1.0, 1.0, 0.0);           // 90deg: swap axes
  float sgn = flip > 0.5 ? -1.0 : 1.0;                          // 180deg: reverse taper
  vec2 fa = sgn * (orient * f);
  vec2 fx = sgn * (orient * (f + e.xy));
  vec2 fy = sgn * (orient * (f + e.yx));

  // cursor inflation: radial falloff measured at the cell centre (dot-grid style wave)
  vec2 centre = UNROT * ((id + 0.5) * CELL);
  vec2 dm = centre - uMouse;
  // mostly round, with a hint of diamond (L1) in the falloff to echo the 45deg grid
  float r = mix(length(dm), (abs(dm.x) + abs(dm.y)) * 0.70710678, 0.35);
  float near = 1.0 - smoothstep(0.0, RADIUS, r);
  near = near * near * (3.0 - 2.0 * near) ;
  float infl = near * uHover * (0.86 + 0.14 * sin(r * 0.045 - t * 2.6));
  float sc = 1.0 + uInflate * infl;

  float h0 = treadH(fa, sc);
  vec2 gRot = vec2(treadH(fx, sc) - h0, treadH(fy, sc) - h0);
  // gradient is taken against the cell axes, so only the 45deg grid rotation needs undoing
  vec2 gScr = UNROT * gRot;

  // calmer behind the copy (left), a touch richer to the right
  float mask = mix(0.6, 1.0, smoothstep(0.0, 0.85, q.x / res.x));

  // flowing aura ribbons: domain-warped light that morphs like silk beneath the glass
  float ft = t * uFlow;
  vec2 u = q / 520.0;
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

  // bevels + shine
  col = mix(col, uShade, clamp(-bev, 0.0, 1.0) * 0.9 * mask);
  float lit = clamp(bev, 0.0, 1.0);
  col += uSpec * lit * lit * uShine * 8.0 * (1.0 + infl * uPop) * mask;

  // edge refraction
  float rim = clamp(length(gScr) * 5.0, 0.0, 1.0);
  col = tint(col, uAccent, rim * uRim * (0.35 + glow) * mask);
  col = tint(col, uEdge, rim * infl * uRimHover);

  // cursor light response on inflated treads + a faint halo
  col = mix(col, uShade, (1.0 - h0) * infl * uPopShadow);   // deeper glass between inflated treads
  col = mix(col, uCursor, clamp(h0 * infl * uCursorMix, 0.0, 1.0));
  col = tint(col, uEdge, lit * infl * uEdgeLit);
  col = mix(col, uSub, near * uHover * uHalo);

  // fine film grain, strongest on the frosted faces
  col += (hash(floor(gl_FragCoord.xy)) - 0.5) * uGrain * 0.12 * (0.7 + 0.6 * h0);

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
function resolveColor(probe: HTMLElement, cssVar: string): [number, number, number] {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim()
  probe.style.color = raw || '#888'
  const computed = getComputedStyle(probe).color
  const n = (computed.match(/-?[\d.]+(?:e-?\d+)?/g) || ['136', '136', '136']).map(Number)
  const scale = computed.startsWith('color(') ? 1 : 255
  return [n[0] / scale, n[1] / scale, n[2] / scale]
}

function readNumber(cssVar: string, fallback: number) {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(cssVar))
  return Number.isFinite(v) ? v : fallback
}

const IDLE_MS = 900 // pointer considered idle after this long without movement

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
    const uBg = u('uBg'), uFrost = u('uFrost'), uShade = u('uShade'), uSpec = u('uSpec')
    const uAccent = u('uAccent'), uSub = u('uSub')
    const uRelief = u('uRelief'), uBevel = u('uBevel'), uShine = u('uShine'), uSubAmt = u('uSubAmt'), uRim = u('uRim'), uGrain = u('uGrain')
    const uAdd = u('uAdd'), uInflate = u('uInflate'), uCursorMix = u('uCursorMix'), uEdgeLit = u('uEdgeLit')
    const uPop = u('uPop'), uReliefPop = u('uReliefPop'), uPopShadow = u('uPopShadow'), uRimHover = u('uRimHover'), uFaceTint = u('uFaceTint')
    const uHalo = u('uHalo'), uFlow = u('uFlow'), uCursor = u('uCursor'), uEdge = u('uEdge')

    const probe = document.createElement('span')
    probe.style.display = 'none'
    canvas.parentElement?.appendChild(probe)

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let raf = 0
    let visible = true
    let disposed = false
    let dpr = 1
    const t0 = performance.now()

    // pointer state in css px relative to the canvas, y up; smoothed toward the target each frame
    const target = { x: 0, y: 0, inside: false, last: -Infinity }
    const cur = { x: 0, y: 0, hover: 0 }

    const applyTheme = () => {
      gl.uniform3fv(uBg, resolveColor(probe, '--shader-bg'))
      gl.uniform3fv(uFrost, resolveColor(probe, '--shader-frost'))
      gl.uniform3fv(uShade, resolveColor(probe, '--shader-shade'))
      gl.uniform3fv(uSpec, resolveColor(probe, '--shader-spec'))
      gl.uniform3fv(uAccent, resolveColor(probe, '--shader-accent'))
      gl.uniform3fv(uSub, resolveColor(probe, '--shader-sub'))
      gl.uniform1f(uRelief, readNumber('--shader-relief', 0.6))
      gl.uniform1f(uBevel, readNumber('--shader-bevel', 0.25))
      gl.uniform1f(uShine, readNumber('--shader-shine', 0.05))
      gl.uniform1f(uSubAmt, readNumber('--shader-sub-amt', 0.1))
      gl.uniform1f(uRim, readNumber('--shader-rim', 0.1))
      gl.uniform1f(uGrain, readNumber('--shader-grain', 0.45))
      gl.uniform3fv(uCursor, resolveColor(probe, '--shader-cursor'))
      gl.uniform3fv(uEdge, resolveColor(probe, '--shader-edge'))
      gl.uniform1f(uAdd, readNumber('--shader-additive', 1))
      gl.uniform1f(uInflate, readNumber('--shader-inflate', 0.7))
      gl.uniform1f(uCursorMix, readNumber('--shader-cursor-mix', 0.28))
      gl.uniform1f(uEdgeLit, readNumber('--shader-edge-lit', 0.85))
      gl.uniform1f(uHalo, readNumber('--shader-halo', 0.09))
      gl.uniform1f(uPop, readNumber('--shader-pop', 10))
      gl.uniform1f(uReliefPop, readNumber('--shader-relief-pop', 2.5))
      gl.uniform1f(uPopShadow, readNumber('--shader-pop-shadow', 0.3))
      gl.uniform1f(uRimHover, readNumber('--shader-rim-hover', 1))
      gl.uniform1f(uFaceTint, readNumber('--shader-face-tint', 1.5))
      gl.uniform1f(uFlow, readNumber('--shader-flow', 1))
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

    const draw = (time: number) => {
      gl.uniform1f(uTime, time)
      gl.uniform2f(uMouse, cur.x, cur.y)
      gl.uniform1f(uHover, cur.hover)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const frame = () => {
      raf = 0
      if (disposed || !visible || reduced.matches || document.hidden) return
      const active = target.inside && performance.now() - target.last < IDLE_MS
      const goal = active ? 1 : 0
      // snap the position when the pyramid is invisible so it never streaks in from afar
      const k = cur.hover < 0.01 ? 1 : 0.16
      cur.x += (target.x - cur.x) * k
      cur.y += (target.y - cur.y) * k
      cur.hover += (goal - cur.hover) * (goal > cur.hover ? 0.12 : 0.04)
      if (cur.hover < 0.001 && goal === 0) cur.hover = 0
      draw((performance.now() - t0) / 1000)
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

    applyTheme()
    resize()
    draw(24)
    setReady(true)
    start()

    // Pointer: listen on window (canvas has pointer-events: none) and map to the canvas rect
    const track = (clientX: number, clientY: number) => {
      if (reduced.matches) return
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

    const mo = new MutationObserver(() => {
      applyTheme()
      if (!raf) draw(reduced.matches ? 24 : (performance.now() - t0) / 1000)
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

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
      io.disconnect()
      ro.disconnect()
      mo.disconnect()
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
