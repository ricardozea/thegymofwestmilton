import { useEffect, useState } from 'react'
import prices from '../data/prices.json'
import StatusBar from '../components/StatusBar'
import ShaderPillButton from '../components/ShaderPillButton'
import { withBase } from '../lib/url'
import { Cap, GraduationCap, HeartHandshake, Medal, Shield, User, Users } from 'lucide-react'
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

type Mode = 'choose' | 'single' | 'all'
const KEY = 'tgwm-memberships-view'
const { rates, profiles, training } = prices
type RateKey = keyof typeof rates

function load(): { mode: Mode; profile: string | null } {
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
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* ignore */
    }
  }, [state])

  const profile = profiles.find((p) => p.id === state.profile)
  const linkCls = 'tgwm-text-btn'

  const buttons = (
    <div role="group" aria-label="Choose your profile" className="flex flex-wrap gap-2">
      {profiles.map((p) => {
        const active = state.mode === 'single' && state.profile === p.id
        const Icon = PROFILE_ICONS[p.id] ?? User
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={active}
            onClick={() => setState({ mode: 'single', profile: p.id })}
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
            <div className="mb-5 flex items-center justify-between gap-4">
              {state.mode === 'choose' ? (
                <span />
              ) : state.mode === 'all' ? (
                <button type="button" className={linkCls} onClick={() => setState({ mode: 'choose', profile: null })}>
                  Help Me Choose
                </button>
              ) : (
                <button type="button" className={linkCls} onClick={() => setState({ mode: 'choose', profile: null })}>
                  Choose Again
                </button>
              )}
              {state.mode !== 'all' && (
                <button type="button" className={linkCls} onClick={() => setState({ mode: 'all', profile: null })}>
                  See all plans
                </button>
              )}
            </div>

            {state.mode === 'single' && buttons}

            {state.mode === 'choose' && (
              <div>
                <h2 id="help-choose-plan" className="tgwm-plan__name">Help Me Choose a Plan</h2>
                <p className="tgwm-lead mt-3 max-w-2xl">
                  Not sure which price applies to you? Tap your profile below to see your 3 payment options.
                </p>
                <div className="mt-6">{buttons}</div>
              </div>
            )}

            {state.mode === 'single' && profile && (() => {
              const ActiveIcon = PROFILE_ICONS[profile.id] ?? User
              return (
                <div className="mt-10">
                  <h2 id={`profile-${profile.id}`} className="mb-8 flex items-center gap-3 text-2xl font-bold uppercase text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
                    <IconTile icon={ActiveIcon} size={PROFILE_HEADING_ICON_SIZE} />
                    <span>
                      {profile.label}
                      {'detail' in profile && profile.detail ? ` (${profile.detail})` : ''}
                    </span>
                  </h2>
                  <MembershipPlans rateKey={profile.rate as RateKey} single featuredFirstOnMobile />
                  {'addOn' in rates[profile.rate as RateKey] && (
                    <p className="mt-6 font-semibold text-[var(--text-secondary)]">
                      {(rates[profile.rate as RateKey] as { addOn?: string }).addOn}
                    </p>
                  )}
                </div>
              )
            })()}

            {state.mode === 'all' && (
              <div className="mt-4">
                <MembershipPlans featuredFirstOnMobile />
              </div>
            )}

            <div className="tgwm-register mt-10 flex flex-col items-start gap-5 pt-8 sm:flex-row sm:items-center sm:justify-between">
              <p className="tgwm-register__text text-xl font-bold">
                Contact us to arrange your registration, we will get back to you within 24 hours.
              </p>
              <ShaderPillButton href={withBase('/contact')} className="shrink-0">
                Join/Contact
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
