import { useEffect, useState } from 'react'

/** Discretionary timing controls (in milliseconds) for easy tweaking. */
export const CROSSFADE_FADE_DURATION_MS = 1200
export const CROSSFADE_DELAY_MS = 6000

export interface CrossfadeImage {
  src: string
  alt: string
}

export default function CrossfadePhoto({
  images,
  ratio = '16x9',
  tone = 'light',
  fadeDurationMs = CROSSFADE_FADE_DURATION_MS,
  delayMs = CROSSFADE_DELAY_MS,
  className = '',
}: {
  images: CrossfadeImage[]
  ratio?: '16x9' | '4x3'
  tone?: 'light' | 'dark'
  fadeDurationMs?: number
  delayMs?: number
  className?: string
}) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isInstant, setIsInstant] = useState(false)
  const [timerKey, setTimerKey] = useState(0)

  useEffect(() => {
    if (images.length <= 1) return

    const timer = window.setTimeout(() => {
      setIsInstant(false)
      setActiveIndex((prev) => (prev + 1) % images.length)
    }, delayMs)

    return () => window.clearTimeout(timer)
  }, [activeIndex, timerKey, delayMs, images.length])

  const handleSelect = (index: number) => {
    setIsInstant(true)
    setActiveIndex(index)
    setTimerKey((k) => k + 1)
  }

  return (
    <figure className={`tgwm-photo tgwm-photo--${ratio} tgwm-photo--${tone} ${className}`}>
      {images.map((img, i) => (
        <img
          key={img.src}
          src={img.src}
          alt={img.alt}
          className="tgwm-photo__img"
          loading={i === 0 ? 'eager' : 'lazy'}
          style={{
            opacity: i === activeIndex ? 1 : 0,
            transition: isInstant ? 'none' : `opacity ${fadeDurationMs}ms ease-in-out`,
          }}
        />
      ))}

      {images.length > 1 && (
        <div
          className="tgwm-photo__counter"
          role="group"
          aria-label="Select facility photo"
        >
          {images.map((_, i) => {
            const isActive = i === activeIndex
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleSelect(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-pressed={isActive}
                className={`tgwm-photo__counter-btn ${isActive ? 'is-active' : ''}`}
              >
                {i + 1}
              </button>
            )
          })}
        </div>
      )}
    </figure>
  )
}
