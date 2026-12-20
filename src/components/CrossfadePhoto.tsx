import { useState } from 'react'

export interface CrossfadeImage {
  src: string
  alt: string
}

export default function CrossfadePhoto({
  images,
  ratio = '16x9',
  tone = 'light',
  className = '',
}: {
  images: CrossfadeImage[]
  ratio?: '16x9' | '4x3'
  tone?: 'light' | 'dark'
  className?: string
}) {
  const [activeIndex, setActiveIndex] = useState(0)

  return (
    <figure className={`tgwm-photo tgwm-photo--${ratio} tgwm-photo--${tone} ${className}`}>
      {images.map((img, i) => (
        <img
          key={img.src}
          src={img.src}
          alt={img.alt}
          className="tgwm-photo__img"
          loading="lazy"
          decoding="async"
          style={{
            opacity: i === activeIndex ? 1 : 0,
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
                onClick={() => setActiveIndex(i)}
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
