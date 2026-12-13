import ShaderPillButton from '../components/ShaderPillButton'
import { useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, Mail, Smartphone } from 'lucide-react'
import StatusBar from '../components/StatusBar'
import GymHours from '../components/GymHours'

const people = [
  { first: 'Tim', email: 'tim@thegymofwestmilton.com', tel: '9376030794', phone: '(937) 603-0794' },
  { first: 'Todd', email: 'todd@thegymofwestmilton.com', tel: '9378770101', phone: '(937) 877-0101' },
  { first: 'Gaye', email: 'thegym22@thegymofwestmilton.com', tel: '9372393134', phone: '(937) 239-3134' },
]

const MAP_QUERY = '176+Front+St,+West+Milton,+OH+45383'

type Field = 'name' | 'email' | 'phone' | 'message'
type Errors = Partial<Record<Field, string>>

function validate(data: FormData): Errors {
  const get = (k: Field) => String(data.get(k) ?? '').trim()
  const errors: Errors = {}
  if (!get('name')) errors.name = 'Please enter your name.'
  if (!get('email')) errors.email = 'Please enter your email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get('email'))) errors.email = 'Please enter a valid email address.'
  if (!get('message')) errors.message = 'Please enter a message.'
  return errors
}

export default function Contact() {
  const [errors, setErrors] = useState<Errors>({})
  const [sent, setSent] = useState(false)

  // Arriving from another page with #mailing-address: the content renders client-side, so scroll once mounted
  useEffect(() => {
    if (window.location.hash !== '#mailing-address') return
    const id = window.setTimeout(() => {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      document.getElementById('mailing-address')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
    }, 350)
    return () => window.clearTimeout(id)
  }, [])

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const found = validate(new FormData(form))
    setErrors(found)
    if (Object.keys(found).length) {
      setSent(false)
      const first = (['name', 'email', 'message'] as Field[]).find((k) => found[k])
      if (first) form.querySelector<HTMLElement>(`#${first}`)?.focus()
      return
    }
    // Prototype: the markup posts the same name/email/phone/message fields as the live PHP handler.
    setSent(true)
    form.reset()
  }

  const clear = (f: Field) => errors[f] && setErrors((prev) => ({ ...prev, [f]: undefined }))

  const fieldProps = (f: Field) => ({
    'aria-invalid': errors[f] ? true : undefined,
    'aria-describedby': errors[f] ? `${f}-error` : undefined,
    onChange: () => clear(f),
  })

  const error = (f: Field) =>
    errors[f] ? (
      <p id={`${f}-error`} className="contact-error">
        {errors[f]}
      </p>
    ) : null

  return (
    <>
      {/* 1. Page header (no shader) */}
      <section className="tgwm-section py-8 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-start justify-between gap-6">
            <div className="max-w-3xl">
              <span className="tgwm-kicker">Contact Us</span>
              <h1 className="tgwm-h2 mt-3">Get in Touch</h1>
              <p className="tgwm-lead mt-4">
                Reach out to schedule your registration, ask a question, or stop by the gym in West Milton.
              </p>
            </div>
            <p className="tgwm-plate tgwm-plate--subpage hidden md:inline-flex shrink-0">
              <span>Open</span>
              <span className="tgwm-plate__display">
                <GymHours format="short" />
              </span>
            </p>
          </div>
          <div className="mt-5 md:mt-8">
            <StatusBar />
          </div>
        </div>
      </section>

      {/* 2. Email, call, or text */}
      <section className="tgwm-section tgwm-section--surface py-12 sm:py-16" aria-labelledby="reach-title">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="reach-title" className="contact-heading">
            Email, Call, or Text
          </h2>
          <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
            {people.map((p) => (
              <li key={p.first} className="h-full">
                <article className="contact-person-card h-full p-4">
                  <h3 className="contact-person-card__label">Contact {p.first}</h3>
                  <ul className="mt-3 grid gap-2">
                    <li>
                      <a href={`tel:${p.tel}`} className="contact-link tel-link">
                        <Smartphone className="contact-icon" aria-hidden="true" />
                        {p.phone}
                      </a>
                    </li>
                    <li>
                      <a href={`mailto:${p.email}`} className="contact-link">
                        <Mail className="contact-icon" aria-hidden="true" />
                        {p.email}
                      </a>
                    </li>
                  </ul>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. Form + location */}
      <section className="tgwm-section py-12 sm:py-16" aria-label="Send a message and find us">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
          <div className="lg:col-span-7">
            <div className="contact-form-card h-full p-6 sm:p-8">
              <h2 id="form-title" className="contact-heading">
                Send Us an Email
              </h2>
              <p className="contact-subcopy mt-2">We&apos;ll reply to you within 24 hours.</p>

              <div className="contact-banner-slot" role="status" aria-live="polite">
                {sent && (
                  <p className="contact-banner">Thanks! Your message was sent. We&apos;ll reply within 24 hours.</p>
                )}
              </div>

              <form
                className="mt-6 flex flex-col items-start gap-5"
                onSubmit={onSubmit}
                noValidate
                aria-labelledby="form-title"
              >
                <div className="contact-field w-full">
                  <label htmlFor="name">Your Name:</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    autoComplete="name"
                    className="contact-input"
                    {...fieldProps('name')}
                  />
                  {error('name')}
                </div>
                <div className="contact-field w-full">
                  <label htmlFor="email">
                    Your Email: <span className="contact-field-note">(We DO NOT share your email with anyone)</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    autoComplete="email"
                    className="contact-input"
                    {...fieldProps('email')}
                  />
                  {error('email')}
                </div>
                <div className="contact-field w-full">
                  <label htmlFor="phone">
                    Your Phone: <span className="contact-field-note">(Optional)</span>
                  </label>
                  <input type="tel" id="phone" name="phone" autoComplete="tel" className="contact-input" />
                </div>
                <div className="contact-field w-full">
                  <label htmlFor="message">Message:</label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    required
                    className="contact-input contact-textarea"
                    {...fieldProps('message')}
                  />
                  {error('message')}
                </div>
                <ShaderPillButton type="submit" className="contact-submit">
                  Send message!
                </ShaderPillButton>
              </form>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div id="mailing-address" className="contact-map-card flex h-full flex-col items-start gap-5 p-6 sm:p-8">
              <h2 className="contact-heading">Mailing Address</h2>
              <address className="contact-address">
                <strong>The GYM of West Milton</strong>
                <span>176 Front St.</span>
                <span>West Milton, OH 45383</span>
              </address>
              <p className="contact-hours">
                Open <GymHours format="full" /> daily
              </p>
              <a
                href={`https://maps.google.com/?q=${MAP_QUERY}`}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link contact-link--lg"
              >
                Open in Google Maps
                <ArrowRight className="contact-link__arrow" aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <div className="contact-map w-full">
                <iframe
                  id="map"
                  title="Map showing The GYM of West Milton at 176 Front St., West Milton, OH 45383"
                  src={`https://www.google.com/maps?q=${MAP_QUERY}&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block aspect-[4/3] min-h-[280px] w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
