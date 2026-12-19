import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { ArrowUp } from 'lucide-react'

type Side = 'left' | 'right'
const STORAGE_KEY = 'tgwm-back-to-top-side'
const SHOW_AFTER = 320
const DRAG_THRESHOLD = 6
const FLICK_VELOCITY = 0.5 // px per ms
const SIZE = 44

function readSide(): Side {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'left' ? 'left' : 'right'
  } catch {
    return 'right'
  }
}

const margin = () => (window.matchMedia('(min-width: 768px)').matches ? 32 : 20)
const width = (el: HTMLElement | null) => el?.offsetWidth || SIZE
const dockX = (side: Side, w: number) => (side === 'left' ? margin() : window.innerWidth - w - margin())
const clampX = (x: number, w: number) => Math.min(Math.max(x, 0), Math.max(window.innerWidth - w, 0))

export default function BackToTop() {
  const [side, setSide] = useState<Side>(readSide)
  const [x, setX] = useState(() => dockX(readSide(), SIZE))
  const [visible, setVisible] = useState(false)
  const [dragging, setDragging] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)
  const sideRef = useRef(side)
  const drag = useRef({ id: -1, startPointer: 0, startX: 0, lastX: 0, lastT: 0, vx: 0, moved: 0 })
  const suppressClick = useRef(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY >= SHOW_AFTER)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Keep docked position correct after layout / viewport changes.
  useLayoutEffect(() => {
    const redock = () => {
      if (drag.current.id === -1) setX(dockX(sideRef.current, width(ref.current)))
    }
    redock()
    window.addEventListener('resize', redock)
    return () => window.removeEventListener('resize', redock)
  }, [])

  const snapTo = useCallback((next: Side) => {
    sideRef.current = next
    setSide(next)
    setX(dockX(next, width(ref.current)))
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* storage unavailable */
    }
  }, [])

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = {
      id: e.pointerId,
      startPointer: e.clientX,
      startX: e.currentTarget.getBoundingClientRect().left,
      lastX: e.clientX,
      lastT: e.timeStamp,
      vx: 0,
      moved: 0,
    }
    setDragging(true)
  }

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current
    if (d.id !== e.pointerId) return
    const deltaX = e.clientX - d.startPointer
    d.moved = Math.max(d.moved, Math.abs(deltaX))
    const dt = e.timeStamp - d.lastT
    if (dt > 0) d.vx = 0.7 * d.vx + 0.3 * ((e.clientX - d.lastX) / dt)
    d.lastX = e.clientX
    d.lastT = e.timeStamp
    // 1:1 with the pointer once past the tap threshold; always clamped on-screen.
    if (d.moved >= DRAG_THRESHOLD) setX(clampX(d.startX + deltaX, width(ref.current)))
  }

  const finish = (e: PointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const d = drag.current
    if (d.id !== e.pointerId) return
    d.id = -1
    const el = e.currentTarget
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
    setDragging(false)
    if (cancelled || d.moved < DRAG_THRESHOLD) {
      setX(dockX(sideRef.current, width(el)))
      return
    }
    suppressClick.current = true
    const centre = el.getBoundingClientRect().left + width(el) / 2
    let next: Side = centre < window.innerWidth / 2 ? 'left' : 'right'
    if (Math.abs(d.vx) > FLICK_VELOCITY) next = d.vx < 0 ? 'left' : 'right'
    snapTo(next)
  }

  const onClick = () => {
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      snapTo('left')
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      snapTo('right')
    }
  }

  return (
    <button
      ref={ref}
      type="button"
      aria-label="Back to top"
      aria-describedby="back-to-top-tip"
      tabIndex={visible ? 0 : -1}
      aria-hidden={visible ? undefined : true}
      data-side={side}
      data-visible={visible}
      data-dragging={dragging}
      className="tgwm-back-to-top fixed left-0 z-40 min-w-[44px] min-h-[44px] bottom-5 md:bottom-8 flex items-center justify-center"
      style={{ transform: `translate3d(${x}px, 0, 0)` }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => finish(e, false)}
      onPointerCancel={(e) => finish(e, true)}
      onKeyDown={onKeyDown}
      onClick={onClick}
    >
      <ArrowUp className="tgwm-back-to-top__icon" size={20} strokeWidth={2.5} aria-hidden="true" />
      <span id="back-to-top-tip" role="tooltip" className="tgwm-back-to-top__tip hidden md:block absolute bottom-full mb-2">
        Back to top ↑
      </span>
    </button>
  )
}
