import { useEffect, useState, type MouseEvent } from 'react'
import hours from '../data/hours.json'
import { formatHours } from './GymHours'
import { currentRoutePath, withBase } from '../lib/url'

const ADDRESS = '176 Front St., West Milton, Ohio'
const MAIL_HASH = '#mailing-address'

// The site uses plain path routing, so a link to another page is a normal navigation.
// When already on /contact, scroll to the card in place instead of reloading.
function onAddressClick(e: MouseEvent<HTMLAnchorElement>) {
  if (currentRoutePath() !== '/contact') return
  const el = document.getElementById('mailing-address')
  if (!el) return
  e.preventDefault()
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
  history.pushState(null, '', withBase(`/contact${MAIL_HASH}`))
}

// West Milton, OH observes US Eastern time regardless of where the visitor is.
const hourFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: hours.timezone,
  hour: 'numeric',
  minute: 'numeric',
  hourCycle: 'h23',
})

/** Open 4:00 AM - 10:59 PM Eastern, daily. */
export function isOpenNow(date = new Date()) {
  const parts = hourFormat.formatToParts(date)
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  const now = get('hour') * 60 + get('minute')
  return now >= hours.openHour * 60 + hours.openMinute && now < hours.closeHour * 60 + hours.closeMinute
}

export default function StatusBar() {
  const [open, setOpen] = useState(() => isOpenNow())
  const [forceClosed, setForceClosed] = useState(false)
  const effectiveOpen = forceClosed ? false : open

  useEffect(() => {
    const tick = () => setOpen(isOpenNow())
    tick()
    const id = window.setInterval(tick, 30_000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <p className="tgwm-status" data-open={effectiveOpen} role="status" aria-live="polite">
      <span className="tgwm-status__dot" aria-hidden="true" />
      <span className="flex flex-col">
        <span className="tgwm-status__line1">
          {effectiveOpen ? (
            <>
              <strong>Gym is Open!</strong>
              <span> - (Get your butt in here! {'\u{1F601}'})</span>
            </>
          ) : (
            <strong>Gym currently closed.</strong>
          )}
        </span>
        <span className="tgwm-status__line2 hidden md:block">
          {formatHours('range')} Daily
          {effectiveOpen && (
            <>
              {' \u2022 '}
              <a href={withBase(`/contact${MAIL_HASH}`)} className="tgwm-status__addr" onClick={onAddressClick}>
                {ADDRESS}
              </a>
            </>
          )}
        </span>
      </span>
      <button
        type="button"
        onClick={() => setForceClosed((v) => !v)}
        className="ml-auto shrink-0 cursor-pointer text-xs font-medium underline opacity-60 hover:opacity-100"
      >
        {forceClosed ? 'Live' : 'Preview Closed'}
      </button>
    </p>
  )
}
