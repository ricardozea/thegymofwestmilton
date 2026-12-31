import { useState, type CSSProperties } from 'react'
import { formatHours } from './GymHours'
import HeroShader from './HeroShader'
import Photo from './Photo'
import ShaderPillButton from './ShaderPillButton'
import Reveal from './Reveal'
import StatusBar from './StatusBar'
import { ArrowRightIcon, MailIcon } from './icons'
import { withBase } from '../lib/url'

const STATS = [
  { value: formatHours('range'), label: 'Daily Hours' },
  { value: 'From $25/mo', label: 'No Contract' },
  { value: '24/7', label: 'Security & Key Fob Access' },
  { value: 'Since 2012', label: 'Family-Owned' },
]

export default function Hero({ onReplayLoader }: { onReplayLoader?: () => void }) {
  const [panX, setPanX] = useState(50)

  return (
    <section className="tgwm-hero" aria-labelledby="hero-title">
      <div className="tgwm-hero__bg" aria-hidden="true">
        <HeroShader />
        <div className="tgwm-hero__veil" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 pb-8 pt-6 sm:px-6 sm:pt-14 lg:px-8 lg:pb-20 lg:pt-20">
        <div className="grid items-center gap-6 md:gap-10 lg:grid-cols-[1.12fr_1fr] lg:gap-8">
          <div>
            <Reveal>
              <StatusBar />
            </Reveal>

            <h1 id="hero-title" className="tgwm-hero__title mt-4 md:mt-6">
              Serious Equipment. <br /><em>{'Small\u2011Town Roots.'}</em><br /> Right Here, <br />in West Milton.
            </h1>

            <Reveal delay={160}>
              <p className="tgwm-hero__lead mt-6 max-w-2xl">
                Stop driving 20 miles to Tipp City or Troy. Train on your schedule with automated key fob access,
                plate-loaded and selectorized machines, and no-contract memberships starting at $25/mo.
              </p>
            </Reveal>

            <Reveal delay={240} className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ShaderPillButton href={withBase('/contact')}>
                Join / Contact
                <MailIcon size={20} className="tgwm-arrow" />
              </ShaderPillButton>
              <a href={withBase('/memberships')} className="tgwm-btn tgwm-btn--secondary">
                View Memberships
                <ArrowRightIcon size={20} />
              </a>
            </Reveal>

            {onReplayLoader && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={onReplayLoader}
                  className="cursor-pointer text-xs font-medium underline opacity-65 hover:opacity-100"
                >
                  Preview Barbell Loader
                </button>
              </div>
            )}
          </div>

          <Reveal delay={200}>
            <div style={{ '--hero-pan-x': `${panX}%` } as CSSProperties}>
              <Photo
                ratio="4x3"
                tone="dark"
                src={withBase('/images/panoramic-gym.avif')}
                alt="Main weight floor at The Gym of West Milton"
                label="Main weight floor"
                caption={'Main Weight Floor'}
                priority
                className="tgwm-photo--hero"
              />
              <div className="tgwm-pan-control mt-4">
                <label htmlFor="hero-pan-slider" className="tgwm-pan-control__label">
                  Slide to pan panoramic view
                </label>
                <input
                  id="hero-pan-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={panX}
                  onChange={(e) => setPanX(Number(e.target.value))}
                  aria-label="Pan gym panoramic photo left and right"
                  aria-valuetext={`${panX}%`}
                  className="tgwm-pan-slider"
                />
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={320}>
          <ul className="mt-12 grid grid-cols-2 gap-3 lg:mt-16 lg:grid-cols-4 lg:gap-4" aria-label="Quick facts">
            {STATS.map((s) => (
              <li key={s.label} className="tgwm-stat">
                <span className="tgwm-stat__value">{s.value}</span>
                <span className="tgwm-stat__label">{s.label}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
