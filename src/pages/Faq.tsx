import type { ReactNode } from 'react'
import StatusBar from '../components/StatusBar'
import GymHours from '../components/GymHours'
import ShaderPillButton from '../components/ShaderPillButton'
import { ArrowRightIcon, MailIcon } from '../components/icons'

const EMAIL = 'thegym22@thegymofwestmilton.com'

const link = (href: string, text: string) => (
  <a href={href} className="faq-inline-link">
    {text}
    <ArrowRightIcon size={18} className="faq-inline-link__icon" />
  </a>
)

const faqs: { q: string; a: ReactNode; link?: ReactNode }[] = [
  {
    q: 'What are the hours of the GYM?',
    a: (
      <>
        The GYM is open to members from <GymHours format="full" /> daily.
      </>
    ),
  },
  { q: 'How do I get in?', a: 'Members are given an automated keycard.' },
  {
    q: 'How do I sign up and get my keycard?',
    a: 'Since doors are keycard-controlled, reach out through our Contact form, email, or phone to schedule your registration. We will get back to you within 24 hours to get you signed up and set up your automated keycard.',
    link: link('/contact', 'Contact us to get started'),
  },
  {
    q: 'What types of membership are there?',
    a: 'We offer monthly and yearly memberships.',
    link: link('/memberships', 'See our memberships here'),
  },
  {
    q: 'What is the cost of a monthly membership?',
    a: "We have multiple plans to fit your needs and budget - whether you prefer month-to-month flexibility or annual savings. We're here to help you find the right fit. Yes, pun intended 😆.",
    link: link('/memberships', 'See all our membership plans here'),
  },
  {
    q: 'Do you have contracts for membership?',
    a: (
      <>
        All payments are made in person at the gym office. We do not have an automated payment system or online billing.
        <ul className="faq-answer-list mt-3">
          <li><strong>Month-to-Month:</strong> No contract; paid in person at the gym office by cash, check, or credit card ($5.00 credit card convenience fee).</li>
          <li><strong>Pay-In-Full Year:</strong> Paid once upfront in person at the gym office by cash, check, or credit card (3% credit card convenience fee).</li>
          <li><strong>1-Year Plan (Paid Monthly):</strong> Paid monthly in person at the gym office by cash or check for 12 months.</li>
        </ul>
      </>
    ),
    link: link('/memberships', 'See all our membership plans here'),
  },
  {
    q: 'What payment methods do you accept?',
    a: (
      <>
        All payments are made in person at the gym office.
        <ul className="faq-answer-list mt-3">
          <li><strong>Month-to-Month:</strong> Cash, check, or credit card ($5.00 convenience fee if using a credit card).</li>
          <li><strong>Pay-In-Full Year:</strong> Cash, check, or credit card (3% convenience fee if using a credit card).</li>
          <li><strong>1-Year Plan (Paid Monthly):</strong> Cash or check only (paid monthly at the office for 12 months).</li>
        </ul>
      </>
    ),
  },
  {
    q: 'Do you offer personal training?',
    a: 'We do not sell formal personal training packages. Our goal is to help you learn how to exercise and eat healthy so you feel confident working out on your own - just ask Tim, Todd, or Gaye if you ever need a pointer.',
  },
]

export default function Faq() {
  return (
    <>
      <section className="tgwm-section py-8 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-start justify-between gap-6">
            <div className="max-w-3xl">
              <span className="tgwm-kicker">FAQ</span>
              <h1 className="tgwm-h2 mt-3">Frequently Asked Questions</h1>
              <p className="tgwm-lead mt-4">
                Here&apos;s a list of the most common questions about hours, keycard access, memberships, and getting
                started.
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

      <section className="tgwm-section tgwm-section--surface py-12 sm:py-16" aria-label="Questions and answers">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {faqs.map((f, i) => (
              <li key={f.q} className="h-full">
                <article className="faq-card flex h-full flex-col items-start gap-4 p-6 sm:p-8">
                  <div className="flex items-start gap-4">
                    <span className="faq-number-badge" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h2 className="faq-question">{f.q}</h2>
                  </div>
                  {f.a && <div className="faq-answer">{f.a}</div>}
                  {f.link && <p className="faq-answer">{f.link}</p>}
                </article>
              </li>
            ))}
          </ul>

          <div className="faq-callout-card mt-10 grid grid-cols-1 items-center gap-6 p-6 sm:p-8 md:grid-cols-2 md:gap-10">
            <div>
              <h2 className="faq-callout-title">Don&apos;t see your question here?</h2>
              <p className="faq-answer mt-3">
                Send us an email or reach out through our contact form - we&apos;ll gladly give you the answers you
                need and add your question to this list.
              </p>
            </div>
            <div className="flex flex-col items-start gap-3">
              <a href={`mailto:${EMAIL}`} className="faq-inline-link faq-email">
                {EMAIL}
              </a>
              <a href="/contact" className="faq-inline-link">
                Use our Contact Form
                <ArrowRightIcon size={18} className="faq-inline-link__icon" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16" aria-label="Join">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="faq-cta flex flex-col items-center gap-5 p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
            <p className="faq-cta__text text-center min-[901px]:text-left">Ready to join? Check out our membership rates and get started today.</p>
            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <ShaderPillButton href="/memberships">
                View Memberships
                <ArrowRightIcon size={20} />
              </ShaderPillButton>
              <a href="contact-us.html" className="tgwm-btn tgwm-btn--secondary">
                Send Us an Email
                <MailIcon size={20} className="tgwm-arrow" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
