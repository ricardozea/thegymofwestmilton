import type { ReactNode } from 'react'
import StatusBar from '../components/StatusBar'
import GymHours from '../components/GymHours'
import ShaderPillButton from '../components/ShaderPillButton'
import { ArrowRightIcon, MailIcon } from '../components/icons'
import { withBase } from '../lib/url'

const EMAIL = 'thegym22@thegymofwestmilton.com'

const link = (href: string, text: string) => (
  <a href={withBase(href)} className="faq-inline-link">
    {text}
    <ArrowRightIcon size={18} className="faq-inline-link__icon" />
  </a>
)

const faqs: { id: string; q: string; a: ReactNode; block?: boolean; link?: ReactNode }[] = [
  {
    id: 'faq-hours',
    q: 'What are the hours of the GYM?',
    a: (
      <>
        The GYM is open to members from <GymHours format="full" /> daily.
      </>
    ),
  },
  { id: 'faq-key-fob-entry', q: 'How do I get in?', a: 'Members are given an automated key fob.' },
  {
    id: 'faq-sign-up',
    q: 'How do I sign up and get my key fob?',
    a: 'Since doors are key fob-controlled, reach out through our Contact form, email, or phone to schedule your registration. We will get back to you within 24 hours to get you signed up and set up your automated key fob.',
    link: link('/contact', 'Contact us to get started'),
  },
  {
    id: 'faq-membership-types',
    q: 'What types of membership are there?',
    a: 'We offer monthly and yearly memberships.',
    link: link('/memberships', 'See all our membership plans here'),
  },
  {
    id: 'faq-membership-cost',
    q: 'What is the cost of a monthly membership?',
    a: "We have multiple plans to fit your needs and budget - whether you prefer month-to-month flexibility or annual savings. We're here to help you find the right fit. Yes, pun intended 😆.",
    link: link('/memberships', 'See all our membership plans here'),
  },
  {
    id: 'faq-contracts',
    q: 'Do you have contracts for membership?',
    block: true,
    a: (
      <>
        <p>All payments are made in person at the gym office. We do not have an automated payment system or online billing.</p>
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
    id: 'faq-payment-methods',
    q: 'What payment methods do you accept?',
    block: true,
    a: (
      <ul className="faq-answer-list">
        <li><strong>Cash or Check:</strong> Accepted with no convenience fee.</li>
        <li><strong>Credit Card:</strong> Accepted with a $5.00 convenience fee on Month-to-Month payments or a 3% convenience fee on Pay-In-Full Year payments. Credit Card not accepted for the 1-Year Plan Paid Monthly.</li>
      </ul>
    ),
  },
  {
    id: 'faq-personal-training',
    q: 'Do you offer personal training?',
    block: true,
    a: (
      <>
        <p>Yes! We offer flexible, no-contract personal fitness training and custom plans built around your goals:</p>
        <ul className="faq-answer-list mt-3">
          <li><strong>1 Session:</strong> $40.</li>
          <li><strong>10-Session Package:</strong> $30 / session.</li>
          <li><strong>20-Session Package:</strong> $25 / session.</li>
          <li><strong>Custom Workout Plan:</strong> $50.</li>
          <li><strong>Custom Diet Plan:</strong> $50.</li>
        </ul>
        <p className="mt-3">
          Our goal is to help you learn how to exercise and eat healthy so you feel confident working out on your own - and if you ever just need a quick pointer, Tim, Todd, or Gaye are always happy to help.
        </p>
      </>
    ),
    link: link('/contact', 'Contact us to get started'),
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
              <h1 id="faq-title" className="tgwm-h2 mt-3">Frequently Asked Questions</h1>
              <p className="tgwm-lead mt-4">
                Here&apos;s a list of the most common questions about hours, key fob access, memberships, and getting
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
                    <h2 id={f.id} className="faq-question">{f.q}</h2>
                  </div>
                  {f.a && (f.block ? <div className="faq-answer">{f.a}</div> : <p className="faq-answer">{f.a}</p>)}
                  {f.link && <p className="faq-answer">{f.link}</p>}
                </article>
              </li>
            ))}
          </ul>

          <div className="faq-callout-card mt-10 grid grid-cols-1 items-center gap-6 p-6 sm:p-8 md:grid-cols-2 md:gap-10">
            <div>
              <h2 id="faq-more-questions" className="faq-callout-title">Don&apos;t see your question here?</h2>
              <p className="faq-answer mt-3">
                Send us an email or reach out through our contact form - we&apos;ll gladly give you the answers you
                need and add your question to this list.
              </p>
            </div>
            <div className="flex flex-col items-start gap-3">
              <a href={`mailto:${EMAIL}`} className="faq-inline-link faq-email">
                {EMAIL}
              </a>
              <a href={withBase('/contact')} className="faq-inline-link">
                Use our Contact Form
                <ArrowRightIcon size={18} className="faq-inline-link__icon" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16" aria-label="Join">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="tgwm-banner flex flex-col items-center gap-5 px-6 py-10 sm:px-10 md:flex-row md:items-center md:justify-between">
            <p className="tgwm-banner__text text-center text-xl font-bold min-[901px]:text-left">Ready to join? Check out our membership rates and get started today.</p>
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
          </div>
        </div>
      </section>
    </>
  )
}
