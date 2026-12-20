import type React from 'react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform float u_time;
uniform vec2 u_resolution;
uniform float u_hover;
uniform vec3 u_color;
uniform float u_dpr;
uniform vec2 u_mouse; // device px, y up

float hash(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Signed distance to a pill (rounded box with radius = half height)
float sdPill(vec2 p, vec2 half_, float r){
  vec2 q = abs(p) - (half_ - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main(){
  vec2 res = u_resolution;
  vec2 p = gl_FragCoord.xy - 0.5 * res;
  float r = res.y * 0.5;
  float d = sdPill(p, 0.5 * res, r);
  float px = u_dpr; // exactly one css pixel in device pixels
  float shape = 1.0 - smoothstep(-1.0, 0.5, d);

  // Resting state: high-contrast base with a beam travelling the perimeter
  vec3 base = vec3(0.06, 0.07, 0.055);
  // crisp 1 css px band hugging the inner edge of the pill
  float edge = 1.0 - smoothstep(0.5 * px, 0.5 * px + 1.0, abs(d + 0.5 * px));
  // Arc-length parameter of this pixel along the capsule outline, measured clockwise from top centre.
  // Straight edges are length 2s each, end caps are pi*r each, so the beam moves at constant speed.
  float s = max(0.5 * res.x - r, 0.0);
  float L = 4.0 * s + 6.28318 * r;
  float t;
  if (abs(p.x) <= s) {
    t = p.y >= 0.0 ? p.x : 2.0 * s + 3.14159 * r - p.x;
  } else if (p.x > 0.0) {
    t = s + r * atan(p.x - s, p.y);
  } else {
    t = 3.0 * s + 3.14159 * r + r * atan(-(p.x + s), -p.y);
  }
  float head = u_time * 44.0 * px; // ~44 css px per second (about 10s per loop on a typical button)
  float a = (mod(t - head + 0.5 * L, L) - 0.5 * L) / L * 6.28318; // signed arc behind the head, in radians-equivalent
  float tail = a < 0.0 ? exp(a * 0.9) : exp(-a * 10.0);
  float beam = edge * (0.22 + 2.4 * tail);
  vec3 rest = base + u_color * 0.07 + u_color * beam + vec3(0.9) * edge * pow(tail, 4.0) * 0.5;
  rest += u_color * exp(-max(-d, 0.0) / (7.0 * px)) * tail * 0.4; // soft inner glow

  // Hover state: illuminated green surface with a shimmering dot matrix
  float cell = 4.0 * px;
  vec2 g = gl_FragCoord.xy / cell;
  vec2 id = floor(g);
  float n = hash(id);
  float pulse = 0.5 + 0.5 * sin(u_time * 2.2 + n * 6.2831 + id.x * 0.12);
  float flick = step(0.93, hash(id + floor(u_time * 6.0))) * 0.6;
  float dotMask = smoothstep(0.52, 0.28, length(fract(g) - 0.5));
  // Lit dots ride a sweep that travels across the pill; gaps stay darker so the matrix reads clearly.
  // Surface never drops below ~60% of the brand colour so the dark label keeps AA contrast.
  float sweep = 0.5 + 0.5 * sin((gl_FragCoord.x / res.x) * 7.0 - u_time * 4.0 + n * 1.5);
  // Dark green-tinted surface lit by a spotlight that follows the pointer.
  float md = length(gl_FragCoord.xy - u_mouse) / (px * 70.0);
  float spot = exp(-md * md * 1.6);
  vec3 dark = vec3(0.045, 0.06, 0.04) + u_color * 0.10;
  float dots = dotMask * (0.30 * pulse + 0.70 * sweep) + 0.25 * flick * dotMask;
  vec3 lit = dark + u_color * spot * 0.34;                 // soft pool of light
  lit += u_color * dotMask * (0.10 + 0.75 * spot) * (0.35 + 0.65 * dots) * 0.9; // dots brighten near the pointer
  lit += u_color * edge * 0.2;

  vec3 col = mix(rest, lit, smoothstep(0.0, 1.0, u_hover));
  gl_FragColor = vec4(col * shape, shape);
}
`

function hexToRgb(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}
const LIGHT = hexToRgb('#6BB322')
const DARK = hexToRgb('#85D830')

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function ShaderPillButton({
  href,
  type,
  children,
  small = false,
  className = '',
  'aria-label': ariaLabel,
}: {
  /** Renders a link when provided; otherwise a native <button>. */
  href?: string
  type?: 'button' | 'submit' | 'reset'
  children: ReactNode
  small?: boolean
  className?: string
  'aria-label'?: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const target = useRef(0)
  const pointer = useRef({ x: 0, y: 0 })
  const snap = useRef(true) // jump the light to the entry point instead of flying in from the old spot
  const releaseTimer = useRef<number | null>(null)
  const [lit, setLit] = useState(false)
  const [fallback, setFallback] = useState(() => reducedMotion())
  const [canvasKey, setCanvasKey] = useState(0)

  const set = (v: boolean) => {
    if (releaseTimer.current) {
      window.clearTimeout(releaseTimer.current)
      releaseTimer.current = null
    }
    target.current = v ? 1 : 0
    setLit(v)
  }

  useEffect(() => {
    return () => {
      if (releaseTimer.current) window.clearTimeout(releaseTimer.current)
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || fallback) return

    let cancelled = false
    let cleanup: (() => void) | null = null

    const boot = () => {
      if (cancelled) return
      const coarseOrMobile = window.matchMedia('(pointer: coarse), (hover: none), (max-width: 767px)')
      const getDpr = () => (coarseOrMobile.matches ? 1 : Math.min(window.devicePixelRatio || 1, 2))

      let disposed = false
      let gl: WebGLRenderingContext | null = null
      let prog: WebGLProgram | null = null
      let vs: WebGLShader | null = null
      let fs: WebGLShader | null = null
      let buf: WebGLBuffer | null = null
      let uTime: WebGLUniformLocation | null = null
      let uRes: WebGLUniformLocation | null = null
      let uHover: WebGLUniformLocation | null = null
      let uColor: WebGLUniformLocation | null = null
      let uDpr: WebGLUniformLocation | null = null
      let uMouse: WebGLUniformLocation | null = null

      let w = 0
      let h = 0
      let visible = false
      let hover = 0
      let mx = 0
      let my = 0
      let last = performance.now()
      let lastDraw = 0
      let raf = 0
      const start = performance.now()

      const initGl = () => {
        if (gl || disposed) return true
        const opts: WebGLContextAttributes = { alpha: true, premultipliedAlpha: true, antialias: true }
        gl = (canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts)) as WebGLRenderingContext | null
        if (!gl) {
          setFallback(true)
          return false
        }
        if (gl.isContextLost()) {
          if (canvasKey < 3) setCanvasKey((k) => k + 1)
          else setFallback(true)
          return false
        }
        const compile = (shaderType: number, src: string) => {
          const s = gl!.createShader(shaderType)!
          gl!.shaderSource(s, src)
          gl!.compileShader(s)
          return s
        }
        vs = compile(gl.VERTEX_SHADER, VERT)
        fs = compile(gl.FRAGMENT_SHADER, FRAG)
        prog = gl.createProgram()!
        gl.attachShader(prog, vs)
        gl.attachShader(prog, fs)
        gl.linkProgram(prog)
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          console.warn('ShaderPillButton: shader failed to build', gl.getShaderInfoLog(fs))
          setFallback(true)
          return false
        }
        gl.useProgram(prog)
        buf = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buf)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        const loc = gl.getAttribLocation(prog, 'p')
        gl.enableVertexAttribArray(loc)
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
        uTime = gl.getUniformLocation(prog, 'u_time')
        uRes = gl.getUniformLocation(prog, 'u_resolution')
        uHover = gl.getUniformLocation(prog, 'u_hover')
        uColor = gl.getUniformLocation(prog, 'u_color')
        uDpr = gl.getUniformLocation(prog, 'u_dpr')
        uMouse = gl.getUniformLocation(prog, 'u_mouse')
        return true
      }

      const stop = () => {
        if (raf) {
          cancelAnimationFrame(raf)
          raf = 0
        }
      }

      const frame = () => {
        raf = 0
        if (disposed || !gl || !visible || document.hidden || w <= 1 || h <= 1) return
        const now = performance.now()
        if (coarseOrMobile.matches && now - lastDraw < 32) {
          raf = requestAnimationFrame(frame)
          return
        }
        lastDraw = now
        const dprNow = getDpr()
        const tx = pointer.current.x * dprNow
        const ty = h - pointer.current.y * dprNow
        const dt = Math.min((now - last) / 1000, 0.1)
        last = now
        if (snap.current) {
          mx = tx
          my = ty
          snap.current = false
        } else {
          // frame-rate independent damping, tau ~0.11s (~0.14 per 60fps frame)
          const k = 1 - Math.exp(-dt / 0.11)
          mx += (tx - mx) * k
          my += (ty - my) * k
        }
        hover += (target.current - hover) * 0.14
        if (Math.abs(target.current - hover) < 0.001) hover = target.current
        const dark = document.documentElement.getAttribute('data-theme') === 'dark'
        const c = dark ? DARK : LIGHT
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.uniform1f(uTime, (now - start) / 1000)
        gl.uniform2f(uRes, w, h)
        gl.uniform1f(uHover, hover)
        gl.uniform2f(uMouse, mx, my)
        gl.uniform1f(uDpr, dprNow)
        gl.uniform3f(uColor, c[0], c[1], c[2])
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        raf = requestAnimationFrame(frame)
      }

      const kick = () => {
        if (!raf && !disposed && gl && visible && !document.hidden && w > 1 && h > 1) {
          last = performance.now()
          raf = requestAnimationFrame(frame)
        }
      }

      const resize = () => {
        if (!visible) return
        const r = canvas.getBoundingClientRect()
        // Skip allocating a WebGL context for hidden responsive buttons (e.g. hidden lg:flex on mobile)
        if (r.width < 2 || r.height < 2) {
          w = 0
          h = 0
          return
        }
        if (!initGl() || !gl) return
        const dpr = getDpr()
        w = Math.round(r.width * dpr)
        h = Math.round(r.height * dpr)
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w
          canvas.height = h
        }
        gl.viewport(0, 0, w, h)
        kick()
      }

      const ro = new ResizeObserver(resize)
      ro.observe(canvas)

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting
        if (visible) resize()
        else stop()
      })
      io.observe(canvas)

      const onVis = () => {
        if (document.hidden) stop()
        else kick()
      }
      document.addEventListener('visibilitychange', onVis)

      cleanup = () => {
        disposed = true
        stop()
        ro.disconnect()
        io.disconnect()
        document.removeEventListener('visibilitychange', onVis)
        if (gl) {
          if (buf) gl.deleteBuffer(buf)
          if (prog) gl.deleteProgram(prog)
          if (vs) gl.deleteShader(vs)
          if (fs) gl.deleteShader(fs)
        }
      }
    }

    let idleId: number | null = null
    let timerId: number | null = null
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(() => {
        idleId = null
        boot()
      }, { timeout: 200 })
    } else {
      timerId = window.setTimeout(() => {
        timerId = null
        boot()
      }, 200)
    }

    return () => {
      cancelled = true
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId)
      }
      if (timerId !== null) window.clearTimeout(timerId)
      cleanup?.()
    }
  }, [fallback, canvasKey])

  const track = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const shared = {
    className: `tgwm-btn tgwm-shaderbtn${small ? ' tgwm-btn--sm' : ''}${fallback ? ' tgwm-shaderbtn--static' : ''} ${className}`,
    'aria-label': ariaLabel,
    'data-lit': lit,
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => {
      track(e)
      snap.current = true
      set(true)
    },
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      track(e)
      snap.current = true
      set(true)
    },
    onPointerMove: track,
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== 'mouse') {
        releaseTimer.current = window.setTimeout(() => set(false), 280)
      }
    },
    onPointerCancel: () => set(false),
    onPointerLeave: () => set(false),
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      const r = e.currentTarget.getBoundingClientRect()
      pointer.current = { x: r.width / 2, y: r.height / 2 }
      snap.current = true
      set(true)
    },
    onBlur: () => set(false),
  }
  const content = (
    <>
      {!fallback && (
        <canvas
          key={canvasKey}
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full rounded-full"
        />
      )}
      <span className="tgwm-shaderbtn__label">{children}</span>
    </>
  )

  return href !== undefined ? (
    <a href={href} {...shared}>
      {content}
    </a>
  ) : (
    <button type={type ?? 'button'} {...shared}>
      {content}
    </button>
  )
}
