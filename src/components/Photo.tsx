import type { ReactNode } from 'react'
import ImageFootnote from './ImageFootnote'
import { CameraIcon } from './icons'

/**
 * Photo frame. Renders a styled placeholder until a real image is supplied:
 * pass `src` (and `alt`) to swap in a photo without changing the layout.
 */
export default function Photo({
  ratio,
  label,
  hint,
  caption,
  tone = 'light',
  src,
  alt = '',
  priority = false,
  className = '',
  children,
}: {
  ratio: '16x9' | '4x3'
  label: string
  hint?: string
  caption?: string
  tone?: 'light' | 'dark'
  src?: string
  alt?: string
  priority?: boolean
  className?: string
  children?: ReactNode
}) {
  return (
    <figure className={`tgwm-photo tgwm-photo--${ratio} tgwm-photo--${tone} ${className}`}>
      {src ? (
        <img
          src={src}
          alt={alt}
          className="tgwm-photo__img"
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : undefined}
        />
      ) : (
        <div className="tgwm-photo__placeholder" role="img" aria-label={`Photo placeholder: ${label}`}>
          <CameraIcon size={30} />
          <span className="tgwm-photo__label">{label}</span>
          <span className="tgwm-photo__hint">
            {hint ?? 'Photo placeholder'} &middot; {ratio === '16x9' ? '16:9' : '4:3'}
          </span>
        </div>
      )}
      {caption && <ImageFootnote as="figcaption" className="absolute bottom-3 left-3">
          {caption}
        </ImageFootnote>}
      {children}
    </figure>
  )
}
