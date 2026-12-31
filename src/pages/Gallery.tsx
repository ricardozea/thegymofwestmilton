import ImageFootnote from '../components/ImageFootnote'
import { useCallback, useEffect, useRef, useState } from 'react'
import StatusBar from '../components/StatusBar'
import ShaderPillButton from '../components/ShaderPillButton'
import { withBase } from '../lib/url'
import Reveal from '../components/Reveal'
import GalleryLightbox from '../components/GalleryLightbox'
import { ArrowRightIcon, CameraIcon, FacebookIcon, InstagramIcon, MailIcon, PlayIcon } from '../components/icons'
import { featuredItems, galleryItems, PAGE_GRID_COUNT } from '../lib/gallery'

const EMAIL = 'thegym22@thegymofwestmilton.com'
const INSTAGRAM_URL = 'https://www.instagram.com/thegymofwestmilton/'
const FACEBOOK_URL = 'https://www.facebook.com/thegymofwestmilton'

export default function Gallery() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  // The exact control that opened the viewer, so focus can return to it
  const opener = useRef<HTMLButtonElement | null>(null)
  const total = galleryItems.length

  const open = (i: number, trigger: HTMLButtonElement) => {
    opener.current = trigger
    setOpenIndex(i)
  }

  const close = useCallback(() => setOpenIndex(null), [])

  // After the dialog unmounts, hand focus back to the exact thumbnail that opened it
  useEffect(() => {
    if (openIndex === null) opener.current?.focus()
  }, [openIndex])

  return (
    <>
      {/* 1. Page header (no shader) */}
      <section className="tgwm-section py-8 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-4xl">
              <span className="tgwm-kicker">Gallery</span>
              <h1 id="gallery-title" className="tgwm-h2 mt-3">Inside the GYM</h1>
              <p className="tgwm-lead mt-4 max-w-2xl">
                Check out some of the photos and clips we&apos;ve gathered throughout the years!
              </p>
            </div>
            <p className="tgwm-plate tgwm-plate--subpage hidden md:inline-flex self-start">
              <span className="tgwm-plate__display">Est. 2012</span>
            </p>
          </div>
          <div className="mt-5 md:mt-8">
            <StatusBar />
          </div>
        </div>
      </section>

      {/* 2. Gallery grid */}
      <section className="tgwm-section tgwm-section--surface py-12 sm:py-16" aria-label="Gym Photo and Video Gallery">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          {total === 0 ? (
            <p className="tgwm-lead gallery-empty">
              New photos/videos are on the way. Add images or videos to <code>public/images/gallery/</code> to show them here.
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {featuredItems.map((item, i) => {
                const isVideo = item.kind === 'video'
                return (
                  <li key={item.id} className="gallery-card">
                    <button
                      type="button"
                      className="gallery-card-trigger relative block aspect-[4/3] w-full overflow-hidden"
                      aria-label={`${isVideo ? 'Play video' : 'Open photo'} ${i + 1} of ${total}: ${item.title}`}
                      aria-haspopup="dialog"
                      onClick={(e) => open(i, e.currentTarget)}
                    >
                      {isVideo ? (
                        <>
                          <video
                            src={`${item.src}#t=0.1`}
                            muted
                            playsInline
                            preload="metadata"
                            aria-hidden="true"
                            tabIndex={-1}
                            className="gallery-card-media h-full w-full object-cover"
                          />
                          <span
                            className="gallery-play-badge absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center"
                            aria-hidden="true"
                          >
                            <PlayIcon size={28} />
                          </span>
                        </>
                      ) : (
                        <img
                          src={item.src}
                          alt={item.alt}
                          loading="lazy"
                          decoding="async"
                          className="gallery-card-media h-full w-full object-cover"
                        />
                      )}
                      <ImageFootnote className="absolute bottom-3 left-3" aria-hidden="true">
                        {item.title}
                      </ImageFootnote>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          {total > 0 && (
            <div className="mt-10 flex items-center justify-center">
              <button
                type="button"
                className="gallery-browse-all-btn inline-flex items-center justify-center gap-2"
                aria-haspopup="dialog"
                onClick={(e) => open(0, e.currentTarget)}
              >
                <CameraIcon size={20} />
                {total > PAGE_GRID_COUNT
                  ? `Browse All ${total} Photos in Lightbox`
                  : 'Browse All Photos in Lightbox'}
              </button>
            </div>
          )}

          {/* 3. Member submissions + Social */}
          <Reveal className="gallery-callout-card mt-12 grid sm:mt-16 lg:grid-cols-2">
            <div className="gallery-callout-col flex flex-col items-start gap-4 p-6 sm:p-10">
              <span className="tgwm-tile" aria-hidden="true">
                <CameraIcon size={24} />
              </span>
              <h2 id="gallery-get-featured" className="gallery-callout-title">Get featured</h2>
              <p className="tgwm-card__text">
                Want your photo featured? Just send it to us at{' '}
                <a href={`mailto:${EMAIL}`} className="gallery-callout-link break-all">
                  {EMAIL}
                </a>
                .
              </p>
            </div>
            <div className="gallery-callout-col gallery-callout-col--divided flex flex-col items-start gap-4 p-6 sm:p-10">
              <div className="flex items-center gap-2.5" aria-hidden="true">
                <span className="tgwm-tile">
                  <InstagramIcon size={24} />
                </span>
                <span className="tgwm-tile">
                  <FacebookIcon size={24} />
                </span>
              </div>
              <h2 id="gallery-follow-along" className="gallery-callout-title">Follow along</h2>
              <p className="tgwm-card__text">See more updates and photos on our Instagram and Facebook pages!</p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tgwm-link !text-base"
                  aria-label="Follow The GYM of West Milton on Instagram (opens in a new tab)"
                >
                  <InstagramIcon size={18} />
                  Follow on Instagram
                </a>
                <a
                  href={FACEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tgwm-link !text-base"
                  aria-label="Follow The GYM of West Milton on Facebook (opens in a new tab)"
                >
                  <FacebookIcon size={18} />
                  Follow on Facebook
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Conversion callout */}
      <section className="py-14 sm:py-20" aria-labelledby="gallery-cta-title">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="tgwm-banner flex flex-col items-start gap-6 px-6 py-10 sm:px-12 sm:py-12 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative max-w-2xl">
              <h2 id="gallery-cta-title" className="tgwm-banner__title text-[length:var(--text-4xl)]">Like what you see?</h2>
              <p className="tgwm-banner__text mt-3">
                If you like the gym floor, come see what membership costs. Rates are simple and there are options for
                everyone.
              </p>
            </div>
            <div className="relative flex flex-col gap-3 sm:flex-row shrink-0">
              <ShaderPillButton href={withBase('/contact')}>
                Join / Contact
                <MailIcon size={20} className="tgwm-arrow" />
              </ShaderPillButton>
              <a href={withBase('/memberships')} className="tgwm-btn tgwm-btn--outline-inverse">
                View Memberships
                <ArrowRightIcon size={20} />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {openIndex !== null && <GalleryLightbox items={galleryItems} startIndex={openIndex} onClose={close} />}
    </>
  )
}
