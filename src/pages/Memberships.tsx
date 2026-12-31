import { useCallback, useEffect, useRef, useState } from 'react'
import prices from '../data/prices.json'
import StatusBar from '../components/StatusBar'
import ShaderPillButton from '../components/ShaderPillButton'
import { withBase } from '../lib/url'
import { Cap, ChevronDown, ChevronUp, GraduationCap, HeartHandshake, Medal, Shield, User, Users } from 'lucide-react'
import { ArrowRightIcon } from '../components/icons'
import IconTile from '../components/IconTile'
import MembershipPlans from '../components/MembershipPlans'

const PROFILE_BUTTON_ICON_SIZE = 24
const PROFILE_HEADING_ICON_SIZE = 26

const PROFILE_ICONS: Record<string, typeof User> = {
  adult: User,
  'high-school': Cap,
  highschool: Cap,
  college: GraduationCap,
  family: Users,
  senior: HeartHandshake,
  veteran: Medal,
  'law-enforcement': Shield,
  law: Shield,
}

const PROFILE_SLUGS: Record<string, string> = {
  adult: 'adult',
  'high-school': 'high-school-student',
  college: 'college-student',
  family: 'family',
  senior: 'sr-citizen',
  veteran: 'veteran',
  'law-enforcement': 'law-enforcement',
}

type Mode = 'choose' | 'single' | 'all'
const KEY = 'tgwm-memberships-view'
const HASH_CHOOSE = '#help-me-choose'
const HASH_ALL = '#all-plans'
const { rates, profiles, training } = prices
type RateKey = keyof typeof rates

function profileIdFromHash(hash: string): string | null {
  const slug = hash.replace(/^#/, '').toLowerCase()
  if (!slug) return null
  for (const p of profiles) {
    if (p.id === slug || PROFILE_SLUGS[p.id] === slug) return p.id
  }
  return null
}

function stateFromUrl(): { mode: Mode; profile: string | null } | null {
  const hash = window.location.hash
  if (hash === HASH_CHOOSE) return { mode: 'choose', profile: null }
  if (hash === HASH_ALL) return { mode: 'all', profile: null }
  const profileId = profileIdFromHash(hash)
  if (profileId) return { mode: 'single', profile: profileId }
  return null
}

const SCROLL_DURATION_MS = 400
const SCROLL_GAP_PX = 16
const ACCORDION_CLOSE_MS = 260

function animateScrollToElement(el: HTMLElement): () => void {
  const headerHeight =
    document.querySelector<HTMLElement>('.tgwm-header')?.getBoundingClientRect().height ?? 73
  const targetY = Math.max(0, Math.round(window.scrollY + el.getBoundingClientRect().top - headerHeight - SCROLL_GAP_PX))

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo({ top: targetY, behavior: 'auto' })
    return () => {}
  }

  const startY = window.scrollY
  const delta = targetY - startY
  if (Math.abs(delta) < 2) return () => {}

  let rafId = 0
  let cancelled = false
  const startTime = performance.now()

  const cancel = () => {
    if (cancelled) return
    cancelled = true
    window.cancelAnimationFrame(rafId)
    window.removeEventListener('wheel', cancel)
    window.removeEventListener('touchstart', cancel)
  }

  window.addEventListener('wheel', cancel, { passive: true })
  window.addEventListener('touchstart', cancel, { passive: true })

  const step = (now: number) => {
    if (cancelled) return
    const progress = Math.min(1, (now - startTime) / SCROLL_DURATION_MS)
    const eased = 1 - Math.pow(1 - progress, 3)
    window.scrollTo(0, startY + delta * eased)
    if (progress < 1) {
      rafId = window.requestAnimationFrame(step)
    } else {
      cancel()
    }
  }

  rafId = window.requestAnimationFrame(step)
  return cancel
}

function scrollProfileIntoView(profileId: string): () => void {
  const isDesktop = window.matchMedia('(min-width: 1024px)').matches
  const targetId = isDesktop ? 'profile-tabs' : `accordion-item-${profileId}`
  const el = document.getElementById(targetId)
  if (!el) return () => {}
  return animateScrollToElement(el)
}

function load(): { mode: Mode; profile: string | null } {
  const fromUrl = stateFromUrl()
  if (fromUrl) return fromUrl
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (s && (s.mode === 'all' || s.mode === 'choose')) return { mode: s.mode, profile: null }
    if (s && s.mode === 'single' && profiles.some((p) => p.id === s.profile)) return s
  } catch {
    /* ignore */
  }
  return { mode: 'choose', profile: null }
}

export default function Memberships() {
  const [state, setState] = useState(load)
  const [closingProfile, setClosingProfile] = useState<string | null>(null)
  const cancelScrollRef = useRef<(() => void) | null>(null)
  const closeTimerRef = useRef<number | null>(null)

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }, [])

  const cancelActiveScroll = useCallback(() => {
    cancelScrollRef.current?.()
    cancelScrollRef.current = null
  }, [])

  const scheduleAccordionScroll = useCallback(
    (profileId: string) => {
      cancelActiveScroll()
      let raf2 = 0
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          const el = document.getElementById(`accordion-item-${profileId}`)
          if (el) {
            cancelScrollRef.current = animateScrollToElement(el)
          }
        })
      })
      cancelScrollRef.current = () => {
        window.cancelAnimationFrame(raf1)
        window.cancelAnimationFrame(raf2)
      }
    },
    [cancelActiveScroll],
  )

  useEffect(() => () => {
    cancelActiveScroll()
    clearCloseTimer()
  }, [cancelActiveScroll, clearCloseTimer])

  const navigateView = (mode: 'choose' | 'all') => {
    cancelActiveScroll()
    clearCloseTimer()
    setClosingProfile(null)
    setState({ mode, profile: null })
    const hash = mode === 'all' ? HASH_ALL : HASH_CHOOSE
    if (window.location.hash !== hash) {
      window.history.pushState(null, '', withBase(`/memberships${hash}`))
    }
  }

  const selectProfile = (profileId: string) => {
    clearCloseTimer()
    setClosingProfile(null)
    setState({ mode: 'single', profile: profileId })
    const slug = PROFILE_SLUGS[profileId] ?? profileId
    const hash = `#${slug}`
    if (window.location.hash !== hash) {
      window.history.replaceState(null, '', withBase(`/memberships${hash}`))
    }
  }

  const collapseAccordion = (profileId: string) => {
    cancelActiveScroll()
    clearCloseTimer()
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!calm) {
      setClosingProfile(profileId)
      closeTimerRef.current = window.setTimeout(() => {
        setClosingProfile(null)
        closeTimerRef.current = null
      }, ACCORDION_CLOSE_MS)
    } else {
      setClosingProfile(null)
    }
    setState({ mode: 'choose', profile: null })
    if (window.location.hash !== HASH_CHOOSE) {
      window.history.replaceState(null, '', withBase(`/memberships${HASH_CHOOSE}`))
    }
    const listEl = document.getElementById('profile-accordion')
    if (listEl) {
      cancelScrollRef.current = animateScrollToElement(listEl)
    }
  }

  const toggleAccordionProfile = (profileId: string) => {
    if (state.mode === 'single' && state.profile === profileId) {
      collapseAccordion(profileId)
      return
    }
    selectProfile(profileId)
    scheduleAccordionScroll(profileId)
  }

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* ignore */
    }
  }, [state])

  useEffect(() => {
    const initialProfileId = profileIdFromHash(window.location.hash)
    if (initialProfileId) {
      const id = window.setTimeout(() => scrollProfileIntoView(initialProfileId), 100)
      return () => window.clearTimeout(id)
    }
  }, [])

  useEffect(() => {
    const onUrlChange = () => {
      const next = stateFromUrl() ?? { mode: 'choose', profile: null }
      setState(next)
      if (next.mode === 'single' && next.profile) {
        const pid = next.profile
        window.requestAnimationFrame(() => scrollProfileIntoView(pid))
      }
    }
    window.addEventListener('popstate', onUrlChange)
    window.addEventListener('hashchange', onUrlChange)
    return () => {
      window.removeEventListener('popstate', onUrlChange)
      window.removeEventListener('hashchange', onUrlChange)
    }
  }, [])

  const profile = profiles.find((p) => p.id === state.profile)
  const linkCls = 'tgwm-text-btn'

  const desktopTabs = (
    <div id="profile-tabs" role="group" aria-label="Choose your profile" className="hidden flex-wrap gap-2 lg:flex">
      {profiles.map((p) => {
        const active = state.mode === 'single' && state.profile === p.id
        const Icon = PROFILE_ICONS[p.id] ?? User
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={active}
            onClick={() => selectProfile(p.id)}
            className={`flex-auto inline-flex items-center justify-center whitespace-nowrap border-2 gap-1.5 px-2 py-3 text-center text-sm font-bold uppercase leading-tight tracking-wider transition-colors ${active
              ? 'border-[color-mix(in_srgb,var(--accent-primary)_45%,#0b0b0b)] bg-[var(--accent-primary)] text-[var(--text-inverse)]'
              : 'border-[var(--text-primary)] bg-transparent text-[var(--text-primary)] hover:border-[var(--accent-graphic)] hover:bg-[var(--accent-soft)]'
              }`}
            style={{ borderRadius: 2, fontFamily: 'var(--font-display)' }}
          >
            <Icon size={PROFILE_BUTTON_ICON_SIZE} strokeWidth={2} className="shrink-0" aria-hidden="true" />
            <span>{p.label}</span>
          </button>
        )
      })}
    </div>
  )

  const mobileAccordion = (
    <div id="profile-accordion" className="tgwm-accordion lg:hidden">
      {profiles.map((p) => {
        const isOpen = state.mode === 'single' && state.profile === p.id
        const isClosing = closingProfile === p.id && !isOpen
        const isVisible = isOpen || isClosing
        const Icon = PROFILE_ICONS[p.id] ?? User
        const panelId = `accordion-panel-${p.id}`
        const triggerId = `accordion-trigger-${p.id}`
        return (
          <div key={p.id} id={`accordion-item-${p.id}`} className="tgwm-accordion__item">
            <button
              id={triggerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggleAccordionProfile(p.id)}
              className="tgwm-accordion__trigger"
            >
              <span className="flex items-center gap-2.5">
                <Icon size={PROFILE_BUTTON_ICON_SIZE} strokeWidth={2} className="shrink-0" aria-hidden="true" />
                <span>
                  {p.label}
                  {'detail' in p && p.detail ? ` (${p.detail})` : ''}
                </span>
              </span>
              <ChevronDown size={20} strokeWidth={2.25} className="tgwm-accordion__chevron" aria-hidden="true" />
            </button>
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              data-open={isOpen}
              hidden={!isVisible}
              className="tgwm-accordion__panel"
            >
              <div className="tgwm-accordion__panel-inner">
                {isVisible && (
                  <div className="p-4 sm:p-6">
                    <MembershipPlans
                      rateKey={p.rate as RateKey}
                      single
                      featuredFirstOnMobile
                      idPrefix="mobile-plan"
                    />
                    {'addOn' in rates[p.rate as RateKey] && (
                      <p className="mt-6 font-semibold text-[var(--text-secondary)]">
                        {(rates[p.rate as RateKey] as { addOn?: string }).addOn}
                      </p>
                    )}
                    <div className="mt-6">
                      <button
                        type="button"
                        aria-controls={panelId}
                        onClick={() => {
                          collapseAccordion(p.id)
                          window.requestAnimationFrame(() => {
                            document.getElementById(triggerId)?.focus({ preventScroll: true })
                          })
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-3.5 py-2 text-sm font-bold leading-none text-[var(--text-inverse)] transition-colors hover:bg-[var(--accent-primary-hover)]"
                      >
                        Collapse accordion
                        <ChevronUp size={16} strokeWidth={2.25} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )

  return (
    <>
      <section className="tgwm-section py-8 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <span className="tgwm-kicker">Memberships</span>
              <h1 id="memberships-title" className="tgwm-h2 mt-3">Simple, Transparent Memberships</h1>
              <p className="tgwm-lead mt-4">
                Pick who is joining to see your exact rates, or view all plans side by side.
              </p>
            </div>
            <p className="tgwm-plate tgwm-plate--subpage hidden md:inline-flex self-start">
              <span className="tgwm-plate__display">From {prices.fromPrice}</span>
            </p>
          </div>
          <div className="mt-5 md:mt-8">
            <StatusBar />
          </div>
        </div>
      </section>

      <section className="tgwm-section tgwm-section--surface py-12 sm:py-16" aria-label="Plans and rates">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="tgwm-card p-4 sm:p-6 lg:p-8">
            {state.mode === 'all' && (
              <div className="mb-5 flex items-center justify-between gap-4">
                <button
                  type="button"
                  className={linkCls}
                  aria-controls="choose-plan-panel"
                  onClick={() => navigateView('choose')}
                >
                  Help Me Choose
                </button>
              </div>
            )}

            <div id="choose-plan-panel" hidden={state.mode === 'all'}>
              <div className="flex items-start justify-between gap-4">
                <h2 id="help-choose-plan" className="tgwm-plan__name">Help Me Choose a Plan</h2>
                <button
                  type="button"
                  className={`${linkCls} shrink-0`}
                  aria-controls="all-plans-panel"
                  onClick={() => navigateView('all')}
                >
                  See all plans
                </button>
              </div>
              <p className="tgwm-lead mt-3">
                Pick a profile. See prices and plans for that profile.
              </p>
              <div className="mt-6">
                {desktopTabs}
                {mobileAccordion}
              </div>
            </div>

            {state.mode === 'single' && profile && (() => {
              const ActiveIcon = PROFILE_ICONS[profile.id] ?? User
              return (
                <div key={profile.id} className="tgwm-profile-panel mt-5 hidden p-4 sm:p-6 lg:mt-2.5 lg:block lg:p-8">
                  <h2
                    id={`profile-${profile.id}`}
                    className="mb-6 flex items-center gap-3.5 text-2xl font-bold uppercase leading-none text-[var(--text-primary)] sm:mb-8 sm:text-3xl"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    <IconTile
                      icon={ActiveIcon}
                      size={PROFILE_HEADING_ICON_SIZE}
                      strokeWidth={2}
                      className="tgwm-tile--profile"
                    />
                    <span>
                      {profile.label}
                      {'detail' in profile && profile.detail ? ` (${profile.detail})` : ''}
                    </span>
                  </h2>
                  <MembershipPlans
                    rateKey={profile.rate as RateKey}
                    single
                    featuredFirstOnMobile
                    idPrefix="selected-plan"
                  />
                  {'addOn' in rates[profile.rate as RateKey] && (
                    <p className="mt-6 font-semibold text-[var(--text-secondary)]">
                      {(rates[profile.rate as RateKey] as { addOn?: string }).addOn}
                    </p>
                  )}
                </div>
              )
            })()}

            <div id="all-plans-panel" className="mt-4" hidden={state.mode !== 'all'}>
              <MembershipPlans featuredFirstOnMobile idPrefix="plan" />
            </div>

            <div className="tgwm-register mt-10 flex flex-col items-start gap-5 pt-8 sm:flex-row sm:items-center sm:justify-between">
              <p className="tgwm-register__text text-xl font-bold">
                Contact us to arrange your registration, we will get back to you within 24 hours.
              </p>
              <ShaderPillButton href={withBase('/contact')} className="shrink-0">
                Join / Contact
                <ArrowRightIcon size={20} />
              </ShaderPillButton>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16 pt-6 sm:pb-24" aria-labelledby="pt-title">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8">
          <span className="tgwm-kicker">{training.eyebrow}</span>
          <h2 id="pt-title" className="mt-2 text-3xl font-extrabold uppercase text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
            {training.title}
          </h2>
          <p className="mt-2 text-[var(--text-secondary)]">{training.subtext}</p>
          <dl className="mt-6">
            {training.items.map((i) => (
              <div key={i.label} className="flex items-baseline justify-between gap-4 border-t border-[var(--border-subtle)] py-3">
                <dt className="font-semibold text-[var(--text-primary)]">{i.label}</dt>
                <dd className="font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
                  {i.price}
                  {'unit' in i && <span className="ml-1 text-sm font-medium text-[var(--text-muted)]">{i.unit}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  )
}
