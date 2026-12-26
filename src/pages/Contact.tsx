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

  // Arriving from another page with #mailing-address or #contact-form: scroll once mounted
  useEffect(() => {
    const hash = window.location.hash
    if (hash !== '#mailing-address' && hash !== '#contact-form') return
    const id = window.setTimeout(() => {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
    }, 350)
    return () => window.clearTimeout(id)
  }, [])

  const [result, setResult] = useState<string | null>(null)
  const [showBanner, setShowBanner] = useState(false)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const found = validate(new FormData(form))
    setErrors(found)
    if (Object.keys(found).length) {
      setShowBanner(false)
      setResult(null)
      const first = (['name', 'email', 'message'] as Field[]).find((k) => found[k])
      if (first) form.querySelector<HTMLElement>(`#${first}`)?.focus()
      return
    }

    const formData = new FormData(form)
    const object = Object.fromEntries(formData)
    const json = JSON.stringify(object)
    setResult('Please wait...')
    setShowBanner(true)

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: json,
      })
      const data = await response.json()
      if (response.status === 200) {
        setResult("🙌🏽Thank you for contacting us! We'll get back to you within 24 hours.")
      } else {
        setResult(data.message || 'Something went wrong!')
      }
    } catch {
      setResult('Something went wrong!')
    } finally {
      form.reset()
      window.setTimeout(() => {
        setShowBanner(false)
        window.setTimeout(() => setResult(null), 300)
      }, 10000)
    }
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
              <h1 id="contact-title" className="tgwm-h2 mt-3">Get in Touch</h1>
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
                  <h3 id={`contact-${p.first.toLowerCase()}`} className="contact-person-card__label">Contact {p.first}</h3>
                  <ul className="mt-3 grid gap-2">
                    <li>
                      <a href={`tel:${p.tel}`} className="contact-link tel-link">
                        <Smartphone className="contact-icon" aria-hidden="true" />
                        {p.phone}
                      </a>
                    </li>
                    <li>
                      <a
                        href={`mailto:thegym22@thegymofwestmilton.com?subject=Message%20for%20${p.first}`}
                        className="contact-link"
                      >
                        <Mail className="contact-icon" aria-hidden="true" />
                        Email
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
            <div id="contact-form" className="contact-form-card h-full p-6 sm:p-8">
              <h2 id="form-title" className="contact-heading">
                Send Us an Email
              </h2>
              <p className="contact-subcopy mt-2">We&apos;ll reply to you within 24 hours.</p>

              <div
                className={`contact-banner-slot grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                  showBanner ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
                role="status"
                aria-live="polite"
              >
                <div className="overflow-hidden">
                  {result && <p className="contact-banner">{result}</p>}
                </div>
              </div>

              <form
                id="form"
                method="POST"
                className="mt-6 flex flex-col items-start gap-5"
                onSubmit={onSubmit}
                noValidate
                aria-labelledby="form-title"
              >
                {/* <input type="hidden" name="access_key" value="37dc37a5-ac0b-4c11-bbc0-360b89fdbdc8" /> */}
                <input type="hidden" name="access_key" value="1f2886ec-513e-46af-b21f-d509210c29ab" />
                <input type="hidden" name="subject" value="New message from The Gym of West Milton website" />
                <input type="checkbox" name="botcheck" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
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
                <button type="submit" className="tgwm-btn tgwm-btn--secondary contact-submit">
                  Send message!
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div id="mailing-address" className="contact-map-card flex h-full flex-col items-start gap-5 p-6 sm:p-8">
              <h2 id="mailing-address-title" className="contact-heading">Mailing Address</h2>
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
