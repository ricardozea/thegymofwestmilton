import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, PlayIcon } from './icons'
import type { GalleryItem } from '../lib/gallery'

const FOCUSABLE = 'button:not([disabled]), video[controls], a[href], [tabindex]:not([tabindex="-1"])'
/** Must match the fade-out duration of .gallery-lightbox in tgwmv2.css */
const FADE_OUT_MS = 500
const SLIDE_MS = 280
const SWIPE_THRESHOLD_PX = 50

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

type Props = {
  /** Every item in the folder (up to 30), not just the 12 shown on the page */
  items: GalleryItem[]
  startIndex: number
  /** Called after the fade-out; the page restores focus to the control that opened the viewer. */
  onClose: () => void
}

export default function GalleryLightbox({ items, startIndex, onClose }: Props) {
  const [index, setIndex] = useState(startIndex)
  const [trackShift, setTrackShift] = useState(0) // -1 = sliding to prev, 0 = resting at center, 1 = sliding to next
  const [animateTrack, setAnimateTrack] = useState(false)
  const [dragX, setDragX] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [closing, setClosing] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([])
  const closingRef = useRef(false)
  const slideTimerRef = useRef<number | null>(null)
  const swipeRef = useRef<{ pointerId: number; startX: number; startY: number; locked: 'x' | 'y' | null } | null>(null)

  const total = items.length
  const item = items[index]
  const prevItem = items[(index - 1 + total) % total]
  const nextItem = items[(index + 1) % total]

  useEffect(() => {
    return () => {
      if (slideTimerRef.current) window.clearTimeout(slideTimerRef.current)
    }
  }, [])

  const go = useCallback(
    (delta: number) => {
      if (total <= 1) return
      videoRef.current?.pause()
      if (slideTimerRef.current) {
        window.clearTimeout(slideTimerRef.current)
        slideTimerRef.current = null
      }
      if (prefersReducedMotion()) {
        setAnimateTrack(false)
        setDragX(0)
        setTrackShift(0)
        setIndex((i) => (i + delta + total) % total)
        return
      }
      const dir = delta > 0 ? 1 : -1
      setAnimateTrack(true)
      setDragX(0)
      setTrackShift(dir)
      slideTimerRef.current = window.setTimeout(() => {
        slideTimerRef.current = null
        setAnimateTrack(false)
        setIndex((i) => (i + dir + total) % total)
        setTrackShift(0)
      }, SLIDE_MS)
    },
    [total],
  )

  const onStagePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (total <= 1 || item.kind === 'video') return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    if (slideTimerRef.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    swipeRef.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, locked: null }
    setAnimateTrack(false)
    setIsDragging(true)
    setDragX(0)
  }

  const onStagePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = swipeRef.current
    if (!s || s.pointerId !== e.pointerId) return
    const dx = e.clientX - s.startX
    const dy = e.clientY - s.startY
    if (!s.locked && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      s.locked = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y'
    }
    if (s.locked === 'x') {
      setDragX(dx)
    }
  }

  const finishSwipe = (e: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const s = swipeRef.current
    if (!s || s.pointerId !== e.pointerId) return
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    const dx = e.clientX - s.startX
    const wasHorizontal = s.locked === 'x'
    swipeRef.current = null
    setIsDragging(false)
    if (!cancelled && wasHorizontal && Math.abs(dx) >= SWIPE_THRESHOLD_PX) {
      go(dx < 0 ? 1 : -1)
    } else {
      setAnimateTrack(true)
      setDragX(0)
    }
  }

  const close = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    videoRef.current?.pause()
    if (prefersReducedMotion()) {
      onClose()
      return
    }
    setClosing(true)
    window.setTimeout(onClose, FADE_OUT_MS)
  }, [onClose])

  // Initial focus + body scroll lock
  useEffect(() => {
    closeRef.current?.focus()
    const { overflow, paddingRight } = document.body.style
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`
    return () => {
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
    }
  }, [])

  // Screen reader announcement on open and on every slide change
  useEffect(() => {
    setAnnouncement(`Showing item ${index + 1} of ${total}: ${item.title}`)
  }, [index, total, item.title])

  // Keep the active thumbnail centered in the strip
  useEffect(() => {
    thumbRefs.current[index]?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      inline: 'center',
      block: 'nearest',
    })
  }, [index])

  // Keyboard: Esc, arrows, and a strict Tab focus trap
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        close()
        return
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        // Leave arrow keys alone while a video's seek/volume control has focus
        if (document.activeElement === videoRef.current) return
        e.preventDefault()
        go(e.key === 'ArrowLeft' ? -1 : 1)
        return
      }
      if (e.key !== 'Tab') return
      const nodes = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
      if (nodes.length === 0) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      const active = document.activeElement as HTMLElement | null
      const inside = !!active && !!dialogRef.current?.contains(active)
      if (e.shiftKey && (!inside || active === first)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (!inside || active === last)) {
        e.preventDefault()
        first.focus()
      }
    }
    // If focus ever lands outside (pointer or assistive tech), pull it back in
    const onFocusIn = (e: FocusEvent) => {
      if (dialogRef.current && !dialogRef.current.contains(e.target as Node)) closeRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown, true)
    document.addEventListener('focusin', onFocusIn)
    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      document.removeEventListener('focusin', onFocusIn)
    }
  }, [close, go])

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Gallery media viewer"
      data-closing={closing}
      className="gallery-lightbox fixed inset-0 z-[300] flex flex-col overflow-y-auto"
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.backdrop) close()
      }}
    >
      <div className="flex shrink-0 items-center justify-end p-3 sm:p-4">
        <button
          ref={closeRef}
          type="button"
          className="gallery-lightbox-btn"
          aria-label="Close media viewer"
          onClick={close}
        >
          <CloseIcon size={24} />
        </button>
      </div>

      <div
        data-backdrop="true"
        className="flex min-h-0 flex-1 items-center justify-center gap-2 px-2 pb-3 sm:gap-4 sm:px-4"
      >
        <button
          type="button"
          className="gallery-lightbox-btn gallery-lightbox-btn--side"
          aria-label="Previous item"
          onClick={() => go(-1)}
        >
          <ChevronLeftIcon size={26} />
        </button>

        <figure className="m-0 flex min-w-0 flex-1 flex-col items-center justify-center">
          <div className="flex w-full max-w-5xl flex-col items-start gap-2">
            <div className="flex w-full flex-col items-start px-6 text-left sm:px-10">
              <p className="gallery-lightbox-counter" aria-hidden="true">
                Photo {index + 1} of {total}
              </p>
              <figcaption className="gallery-lightbox-caption text-left">{item.title}</figcaption>
            </div>

            <div
              className="gallery-lightbox-stage w-full overflow-hidden"
              onPointerDown={onStagePointerDown}
              onPointerMove={onStagePointerMove}
              onPointerUp={(e) => finishSwipe(e, false)}
              onPointerCancel={(e) => finishSwipe(e, true)}
              style={{
                touchAction: 'pan-y',
                cursor: total > 1 && item.kind === 'photo' ? (isDragging ? 'grabbing' : 'grab') : undefined,
              }}
            >
              <div
                className="flex w-full items-center"
                style={{
                  transform: `translate3d(calc(${-(1 + trackShift) * 100}% + ${dragX}px), 0, 0)`,
                  transition: !animateTrack || isDragging
                    ? 'none'
                    : `transform ${SLIDE_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
                }}
              >
                {[
                  { media: prevItem, slot: 'prev' as const },
                  { media: item, slot: 'current' as const },
                  { media: nextItem, slot: 'next' as const },
                ].map(({ media, slot }) => {
                  const isCurrent = slot === 'current'
                  return (
                    <div
                      key={`${slot}-${media.id}`}
                      className="flex w-full shrink-0 items-center justify-center px-6 sm:px-10"
                      aria-hidden={!isCurrent || undefined}
                    >
                      {media.kind === 'video' ? (
                        <video
                          ref={isCurrent ? videoRef : undefined}
                          src={media.src}
                          controls={isCurrent}
                          muted={!isCurrent}
                          playsInline
                          preload="metadata"
                          tabIndex={isCurrent ? undefined : -1}
                          aria-label={isCurrent ? media.alt : undefined}
                          className="gallery-lightbox-media max-h-[55vh] max-w-full object-contain sm:max-h-[60vh]"
                        />
                      ) : (
                        <img
                          src={media.src}
                          alt={isCurrent ? media.alt : ''}
                          draggable={false}
                          className="gallery-lightbox-media max-h-[55vh] max-w-full select-none object-contain sm:max-h-[60vh]"
                        />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </figure>

        <button
          type="button"
          className="gallery-lightbox-btn gallery-lightbox-btn--side"
          aria-label="Next item"
          onClick={() => go(1)}
        >
          <ChevronRightIcon size={26} />
        </button>
      </div>

      <div className="mx-auto w-full max-w-5xl shrink-0 px-3 pb-4 sm:px-4">
        <ul
          className="gallery-thumb-strip flex items-center gap-2 overflow-x-auto p-2"
          aria-label="Gallery thumbnails"
        >
          {items.map((t, i) => (
            <li key={t.id} className="shrink-0">
              <button
                ref={(el) => {
                  thumbRefs.current[i] = el
                }}
                type="button"
                className="gallery-thumb-item relative block h-14 w-20 overflow-hidden"
                aria-label={`View ${t.kind === 'video' ? 'video' : 'photo'} ${i + 1} of ${total}: ${t.title}`}
                aria-current={i === index ? 'true' : undefined}
                onClick={() => {
                  if (i === index) return
                  if (slideTimerRef.current) {
                    window.clearTimeout(slideTimerRef.current)
                    slideTimerRef.current = null
                  }
                  videoRef.current?.pause()
                  setDragX(0)
                  setTrackShift(0)
                  setIndex(i)
                }}
              >
                {t.kind === 'video' ? (
                  <video
                    src={`${t.src}#t=0.1`}
                    muted
                    playsInline
                    preload="metadata"
                    aria-hidden="true"
                    tabIndex={-1}
                    className="gallery-thumb-media h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={t.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="gallery-thumb-media h-full w-full object-cover"
                  />
                )}
                {t.kind === 'video' && (
                  <span className="gallery-thumb-play absolute bottom-1 right-1 grid place-items-center" aria-hidden="true">
                    <PlayIcon size={10} />
                  </span>
                )}
                <span className="gallery-thumb-number absolute left-1 top-1" aria-hidden="true">
                  {i + 1}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </div>,
    document.body,
  )
}
