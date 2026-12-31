import StatusBar from '../components/StatusBar'
import ShaderPillButton from '../components/ShaderPillButton'
import Reveal from '../components/Reveal'
import Photo from '../components/Photo'
import { Smartphone } from 'lucide-react'
import { ArrowRightIcon, CameraIcon, MailIcon } from '../components/icons'
import { milestones, owners, quote } from '../data/about'
import { withBase } from '../lib/url'

const display = { fontFamily: 'var(--font-display)' }

export default function About() {
  return (
    <>
      {/* 1. Page header (no shader) */}
      <section className="tgwm-section py-8 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-4xl">
              <span className="tgwm-kicker">About Us</span>
              <h1 id="about-title" className="tgwm-h2 mt-3">
                Built by family. <br />
                <em className="not-italic text-[var(--text-accent)]">Rooted in West Milton.</em>
              </h1>
              <p className="tgwm-lead mt-4 max-w-2xl">
                A family-owned, all-purpose gym built to honor a legacy and help our neighbors stay strong.
              </p>
            </div>
            <p className="tgwm-plate tgwm-plate--subpage hidden md:inline-flex self-start">
              <span className="tgwm-plate__display">Est. June 2012</span>
            </p>
          </div>
          <div className="mt-5 md:mt-8">
            <StatusBar />
          </div>
        </div>
      </section>

      {/* 2. Our story */}
      <section className="tgwm-section tgwm-section--surface py-14 sm:py-20" aria-labelledby="story-title">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <Reveal>
            <span className="tgwm-kicker">Our Story</span>
            <h2 id="story-title" className="tgwm-h2 mt-3">
              How It Started
            </h2>
            <p className="tgwm-lead mt-5">
              Our family has always been physically active, participating in a variety of sports. In their teens and
              twenties, Todd &amp; Tim had a home gym in our parents&apos; basement. It became a dream of theirs to open
              a small-town gym. When our father, Ted Hoover, passed away in 2011, the drive to open a gym as a way to
              honor him took hold. The GYM of West Milton opened its doors in June of 2012.
            </p>
          </Reveal>

          <ol className="grid gap-5">
            {milestones.map((m, i) => (
              <Reveal as="li" key={m.when} delay={i * 100} className="list-none">
                <article className="tgwm-card flex gap-5 p-5 sm:p-6">
                  <p
                    className="w-24 shrink-0 text-2xl font-extrabold uppercase leading-none text-[var(--text-accent)] sm:w-28 sm:text-3xl"
                    style={display}
                  >
                    {m.when.endsWith('s') ? (
                      <>
                        {m.when.slice(0, -1)}
                        <span className="lowercase">s</span>
                      </>
                    ) : (
                      m.when
                    )}
                  </p>
                  <div>
                    <h3 id={m.id} className="tgwm-card__title !text-2xl">{m.title}</h3>
                    <p className="tgwm-card__text mt-2">{m.text}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. Owners */}
      <section className="tgwm-section py-14 sm:py-20" aria-labelledby="owners-title">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-3xl">
            <span className="tgwm-kicker">Leadership</span>
            <h2 id="owners-title" className="tgwm-h2 mt-3">
              The People That Bring You The GYM
            </h2>
          </Reveal>

          <ul className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-7">
            {owners.map((o, i) => (
              <Reveal as="li" key={o.id} delay={i * 100} className="h-full list-none">
                <article className="tgwm-card flex h-full flex-col overflow-hidden">
                  <Photo
                    ratio="4x3"
                    tone="light"
                    src={withBase(`/images/photo-${o.id}.avif`)}
                    alt={o.name}
                    label={o.name}
                  />
                  <div className="flex flex-1 flex-col p-6 sm:p-8">
                    <h3 id={`owner-${o.id}`} className="tgwm-plan__name text-center">{o.name}</h3>
                    <p className="tgwm-kicker mt-1 text-center">{o.role}</p>
                    <blockquote className="relative mt-6 border-l-2 border-[var(--accent-graphic)] pl-4 space-y-4">
                      <span
                        aria-hidden="true"
                        className="block font-serif text-5xl leading-none text-[var(--accent-graphic)] select-none -mb-3"
                      >
                        &ldquo;
                      </span>
                      {o.bio.map((paragraph, idx) => (
                        <p key={idx} className="tgwm-card__text">
                          {paragraph}
                        </p>
                      ))}
                    </blockquote>

                    <div className="mt-auto pt-6">
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                        <p className="text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]" style={display}>
                          Contact {o.first}
                        </p>
                        <ul className="mt-3 grid gap-2">
                          <li>
                            <a href={o.tel} className="tgwm-link tel-link !text-base">
                              <Smartphone size={18} aria-hidden="true" />
                              {o.phone}
                            </a>
                          </li>
                          <li>
                            <a href={o.mailto} className="tgwm-link !text-base">
                              <MailIcon size={18} />
                              Email
                            </a>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Attitude */}
      <section className="tgwm-section tgwm-section--surface py-14 sm:py-20" aria-labelledby="attitude-title">
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="tgwm-card p-6 sm:p-10 lg:p-12">
              <div className="grid gap-10 lg:grid-cols-[1fr_20rem] lg:items-start lg:gap-12">
                <div>
                  <span className="tgwm-kicker">Our Philosophy</span>
                  <h2 id="attitude-title" className="tgwm-h2 mt-3">
                    Attitude!
                  </h2>
                  <p className="tgwm-lead mt-4">
                    Author Charles Swindoll has a great quote we&apos;ve always considered for everything we do for
                    the GYM and in our lives:
                  </p>
                  <blockquote className="relative m-0 mt-8 grid gap-5 border-l-2 border-[var(--accent-graphic)] pl-4 text-base leading-relaxed text-[var(--text-primary)] sm:text-lg">
                    <span
                      aria-hidden="true"
                      className="block font-serif text-5xl leading-none text-[var(--accent-graphic)] select-none -mb-3"
                    >
                      &ldquo;
                    </span>
                    {quote.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                    <footer className="text-lg font-bold text-[var(--text-accent)]" style={display}>
                      <strong>- Charles Swindoll</strong>
                    </footer>
                  </blockquote>
                </div>

                <figure className="m-0 mx-auto w-full max-w-xs lg:max-w-none">
                  <div
                    className="aspect-[3/4] w-full overflow-hidden border border-[var(--border-subtle)] bg-[var(--accent-soft)]"
                    style={{ borderRadius: 'var(--radius-card)', outline: '1px solid var(--accent-graphic)', outlineOffset: 6 }}
                  >
                    <img
                      src={withBase('/images/photo-charles-swindoll.avif')}
                      alt="Charles Swindoll"
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <figcaption
                    className="mt-4 text-center text-sm font-bold uppercase tracking-[0.16em] text-[var(--text-accent)]"
                    style={display}
                  >
                    Author: Charles Swindoll
                  </figcaption>
                </figure>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Conversion callout */}
      <section className="py-14 sm:py-20" aria-labelledby="about-cta-title">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="tgwm-banner flex flex-col items-start gap-6 px-6 py-10 sm:px-12 sm:py-12 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative max-w-2xl">
              <h2 id="about-cta-title" className="tgwm-banner__title text-[length:var(--text-4xl)]">Come train with family</h2>
              <p className="tgwm-banner__text mt-3">
                Explore our membership options, or reach out directly. We will get back to you within 24 hours.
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
    </>
  )
}
