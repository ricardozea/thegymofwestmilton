import { useEffect, useRef, useState } from 'react'
import ShaderPillButton from './ShaderPillButton'
import Lifter from './Lifter'
import ThemeToggle from './ThemeToggle'
import TgwmLogo from './TgwmLogo'
import { MailIcon, PhoneIcon, SunIcon, MoonIcon } from './icons'
import { useTheme } from '../lib/theme'
import { currentRoutePath, withBase } from '../lib/url'

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Memberships', href: '/memberships' },
  { label: 'About Us', href: '/about' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact Us', href: '/contact' },
]

const isCurrent = (href: string) => currentRoutePath() === href.replace(/\/$/, '')

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <a href={withBase('/')} className="tgwm-brand" aria-label="The GYM of West Milton - home">
      <span className="tgwm-brand__mark">
        <Lifter size={28} />
      </span>
      <span className="tgwm-brand__text">
        The GYM
        <small className={compact ? 'hidden sm:block' : undefined}>of West Milton</small>
      </span>
    </a>
  )
}

export default function Header() {
  const { theme, toggle } = useTheme()
  const [open, setOpen] = useState(false)
  const [logoShake, setLogoShake] = useState<'idle' | 'in' | 'out'>('idle')
  const headerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const onDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpen(false)
    }
    const mq = window.matchMedia('(min-width: 1024px)')
    const onMq = () => mq.matches && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    mq.addEventListener('change', onMq)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
      mq.removeEventListener('change', onMq)
    }
  }, [open])

  return (
    <header ref={headerRef} className="tgwm-header">
        <div className="tgwm-header__inner mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:gap-6 lg:px-8 xl:gap-8">
          <a
            href={withBase('/')}
            className="tgwm-logo-link flex shrink-0 items-center"
            aria-label="The GYM of West Milton - home"
            data-shake={logoShake}
            onMouseEnter={() => setLogoShake('in')}
            onMouseLeave={() => setLogoShake('out')}
            onAnimationEnd={(e) => {
              if ((e.target as Element).classList.contains('tgwm-logo-plates-right')) {
                setLogoShake('idle')
              }
            }}
          >
            <TgwmLogo className="block h-14 aspect-[464/292] lg:h-[84px]" />
          </a>

          {/* Desktop navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex xl:gap-8">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={withBase(l.href)}
                className="tgwm-nav-link"
                aria-current={isCurrent(l.href) ? 'page' : undefined}
              >
                {l.label}
              </a>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden shrink-0 items-center justify-end gap-3 lg:flex">
            <ThemeToggle theme={theme} onToggle={toggle} />
            <ShaderPillButton href={withBase('/contact')} small className="whitespace-nowrap">
              Join / Contact
            </ShaderPillButton>
          </div>

          {/* Mobile action bar */}
          <div className="flex items-center gap-1.5 lg:hidden">
              <div className="hidden items-center gap-1.5 sm:flex">
                <ShaderPillButton href="sms:9372393134" small className="whitespace-nowrap" aria-label="Text The GYM">
                  Text Us
                  <PhoneIcon size={18} />
                </ShaderPillButton>
                <a
                  href={withBase('/contact#contact-form')}
                  className="tgwm-action tgwm-action--message"
                  onClick={(e) => {
                    if (currentRoutePath() !== '/contact') return
                    const el = document.getElementById('contact-form')
                    if (!el) return
                    e.preventDefault()
                    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
                    el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
                    history.pushState(null, '', withBase('/contact#contact-form'))
                  }}
                >
                  Email Us
                  <MailIcon size={18} />
                </a>
              </div>
              <button
                type="button"
                className="tgwm-icon-btn shrink-0"
                aria-expanded={open}
                aria-controls="tgwm-mobile-menu"
                aria-label={open ? 'Close menu' : 'Open menu'}
                onClick={() => setOpen((v) => !v)}
              >
                <span className="tgwm-hamburger" aria-hidden="true">
                  <span className="tgwm-hamburger__bar" />
                  <span className="tgwm-hamburger__bar" />
                  <span className="tgwm-hamburger__bar" />
                </span>
              </button>
          </div>
        </div>

        {/* Always mounted so the 300ms slide-out is visible; hidden from AT/focus while closed */}
        {(
          <div id="tgwm-mobile-menu" className="tgwm-menu lg:hidden" data-open={open} aria-hidden={!open}>
            <div className="tgwm-menu__panel">
              <nav aria-label="Mobile" className="mx-auto flex w-full max-w-7xl flex-col px-4 pb-4 pt-2 sm:px-6">
                <div className="grid grid-cols-2 gap-2.5 border-b border-[var(--header-border)] pb-3 pt-2 sm:hidden">
                  <ShaderPillButton
                    href="sms:9372393134"
                    small
                    className="w-full justify-center whitespace-nowrap !px-3 !text-[0.9375rem]"
                    aria-label="Text The GYM"
                  >
                    Text Us
                    <PhoneIcon size={18} />
                  </ShaderPillButton>
                  <a
                    href={withBase('/contact#contact-form')}
                    className="tgwm-action tgwm-action--message w-full justify-center whitespace-nowrap !px-3"
                    onClick={(e) => {
                      setOpen(false)
                      if (currentRoutePath() !== '/contact') return
                      const el = document.getElementById('contact-form')
                      if (!el) return
                      e.preventDefault()
                      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
                      el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
                      history.pushState(null, '', withBase('/contact#contact-form'))
                    }}
                  >
                    Email Us
                    <MailIcon size={18} />
                  </a>
                </div>
                {NAV_LINKS.map((l) => (
                  <a
                    key={l.href}
                    href={withBase(l.href)}
                    className="tgwm-menu__link"
                    aria-current={isCurrent(l.href) ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {l.label}
                  </a>
                ))}
                <button type="button" className="tgwm-menu__theme" onClick={() => {
                  toggle()
                  setOpen(false)
                }} aria-pressed={theme === 'dark'}>
                  <span>{theme === 'dark' ? 'Dark mode on' : 'Light mode on'}</span>
                  <span className="tgwm-icon-btn" aria-hidden="true">
                    <span className="tgwm-theme-icons">
                      <span className="tgwm-theme-icon tgwm-theme-icon--moon" data-active={theme === 'dark'}>
                        <MoonIcon />
                      </span>
                      <span className="tgwm-theme-icon tgwm-theme-icon--sun" data-active={theme === 'light'}>
                        <SunIcon />
                      </span>
                    </span>
                  </span>
                </button>
              </nav>
            </div>
          </div>
        )}
    </header>
  )
}
