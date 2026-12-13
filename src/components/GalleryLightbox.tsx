import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, PlayIcon } from './icons'
import type { GalleryItem } from '../lib/gallery'

const FOCUSABLE = 'button:not([disabled]), video[controls], a[href], [tabindex]:not([tabindex="-1"])'
/** Must match the fade-out duration of .gallery-lightbox in tgwmv2.css */
const FADE_OUT_MS = 500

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
  const [closing, setClosing] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([])
  const closingRef = useRef(false)

  const total = items.length
  const item = items[index]

  const go = useCallback(
    (delta: number) => {
      videoRef.current?.pause()
      setIndex((i) => (i + delta + total) % total)
    },
    [total],
  )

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

        <figure className="m-0 flex min-w-0 flex-1 flex-col items-center justify-center gap-3">
          <p className="gallery-lightbox-counter" aria-hidden="true">
            <span className="gallery-lightbox-counter__current">Photo {index + 1}</span>{' '}
            <span className="gallery-lightbox-counter__total">of {total}</span>
          </p>
          {item.kind === 'video' ? (
            <video
              key={item.id}
              ref={videoRef}
              src={item.src}
              controls
              playsInline
              preload="metadata"
              aria-label={item.alt}
              className="gallery-lightbox-media max-h-[55vh] max-w-full object-contain sm:max-h-[60vh]"
            />
          ) : (
            <img
              key={item.id}
              src={item.src}
              alt={item.alt}
              className="gallery-lightbox-media max-h-[55vh] max-w-full object-contain sm:max-h-[60vh]"
            />
          )}
          <figcaption className="gallery-lightbox-caption text-center">{item.title}</figcaption>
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
                  videoRef.current?.pause()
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
