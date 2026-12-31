import GymHours, { formatHours } from './GymHours'
import Photo from './Photo'
import CrossfadePhoto from './CrossfadePhoto'
import IconTile from './IconTile'

const FACILITY_ICON_SIZE = 26
import ShaderPillButton from './ShaderPillButton'
import Reveal from './Reveal'
import MembershipPlans from './MembershipPlans'
import { withBase } from '../lib/url'
import {
  ArrowRightIcon,
  CheckIcon,
  CoachIcon,
  DumbbellIcon,
  HeartPulseIcon,
  KeyIcon,
  MailIcon,
  PhoneIcon,
  StarIcon,
} from './icons'

/* ---------- Section 2: Facility ---------- */
const PERKS = [
  {
    id: 'facility-cardio-conditioning',
    icon: HeartPulseIcon,
    title: 'Cardio & Conditioning',
    text: '4 treadmills, 2 rowing machines, stationary bikes, and 2 ellipticals to build your engine.',
    chips: ['4 Treadmills', '2 Rowers', '2 Ellipticals'],
    photo: 'Cardio floor: treadmills, rowers & ellipticals',
    photos: [
      {
        src: withBase('/images/gym-cardio-floor-1.avif'),
        alt: 'Cardio & conditioning floor — treadmills and ellipticals',
      },
      {
        src: withBase('/images/gym-cardio-floor-2.avif'),
        alt: 'Cardio & conditioning floor — rowing machines and bikes',
      },
    ],
    tone: 'light' as const,
  },
  {
    id: 'facility-strength-plate-loaded',
    icon: DumbbellIcon,
    title: 'Strength & Plate-Loaded',
    text: 'A full lineup of plate-loaded machines, selectorized resistance equipment, and free weights.',
    chips: ['Plate-Loaded', 'Selectorized', 'Free Weights'],
    photo: 'Plate-loaded machines & free-weight area',
    photos: [
      {
        src: withBase('/images/gym-strength-and-plates.avif'),
        alt: 'Strength & plate-loaded machines',
      },
      {
        src: withBase('/images/gym-main-weight-cardio-floor.avif'),
        alt: 'Main weight & free-weight floor',
      },
    ],
    tone: 'dark' as const,
  },
  {
    id: 'facility-key-fob-access',
    icon: KeyIcon,
    title: 'Safe, Flexible Key Fob Access',
    text: `Open ${formatHours('full')} every day with automated key fob entry, clean showers, and full security camera coverage.`,
    chips: [formatHours('short'), 'Showers', 'Security Cameras'],
    photo: 'Key fob entry, showers & security cameras',
    photos: [
      {
        src: withBase('/images/key-fob-on-hand.avif'),
        alt: '24/7 gym access key fob',
      },
      {
        src: withBase('/images/key-fob-on-key-chain.avif'),
        alt: 'Member key fob for gym access',
      },
    ],
    tone: 'dark' as const,
  },
  {
    id: 'facility-coaching-nutrition',
    icon: CoachIcon,
    title: '1-on-1 Coaching & Nutrition',
    text: 'Experienced local trainers (Tim & Todd Hoover) offering personalized workout and diet plans with zero long-term training contracts.',
    chips: ['Workout Plans', 'Diet Plans', 'No Contracts'],
    photo: 'Tim & Todd Hoover coaching a member',
    photos: [
      {
        src: withBase('/images/gym-tim-training-a-gym-member.avif'),
        alt: 'Tim Hoover training a gym member',
      },
    ],
    tone: 'light' as const,
  },
]

export function Facility() {
  return (
    <section id="facility" className="tgwm-section py-16 sm:py-20 lg:py-28" aria-labelledby="facility-title">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-3xl">
          <span className="tgwm-kicker">The Facility</span>
          <h2 id="facility-title" className="tgwm-h2 mt-3">
            Built for Every Lifter
          </h2>
          <p className="tgwm-lead mt-4">
            Real iron, clean floors, and the hours to match your life, all within a few minutes of home.
          </p>
        </Reveal>

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {PERKS.map(({ id, icon: Icon, title, text, chips, photo, photos, tone }, i) => (
            <Reveal as="li" key={title} delay={i * 80}>
              <article className="tgwm-card tgwm-card--hover flex h-full flex-col overflow-hidden">
                {photos ? (
                  <CrossfadePhoto ratio="16x9" tone={tone} images={photos} />
                ) : (
                  <Photo ratio="16x9" tone={tone} label={photo} hint={title} />
                )}
                <div className="flex flex-1 flex-col gap-4 p-6">
                  <IconTile icon={Icon} size={FACILITY_ICON_SIZE} />
                  <h3 id={id} className="tgwm-card__title">{title}</h3>
                  <p className="tgwm-card__text flex-1">{text}</p>
                  <ul className="flex flex-wrap gap-2" aria-label={`${title} highlights`}>
                    {chips.map((c) => (
                      <li key={c} className="tgwm-chip">
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------- Section 3: Memberships ---------- */
export function Memberships() {
  return (
    <section id="memberships" className="tgwm-section tgwm-section--surface py-16 sm:py-20 lg:py-28" aria-labelledby="plans-title">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <span className="tgwm-kicker">Memberships</span>
            <h2 id="plans-title" className="tgwm-h2 mt-3">
              Simple, Transparent Memberships
            </h2>
            <p className="tgwm-lead mt-4">Three straightforward ways to join. No hidden fees, no long-term traps.</p>
          </div>
          <p className="tgwm-plate tgwm-fromcall self-start">
            <span className="tgwm-fromcall__from">From</span>
            <span className="tgwm-plate__display tgwm-fromcall__price">$25/mo</span>
          </p>
        </Reveal>

        <div className="mt-14">
          <MembershipPlans />
        </div>

        <Reveal className="mt-12 flex justify-center">
          <ShaderPillButton href={withBase('/memberships')}>
            Compare All Plans
            <ArrowRightIcon size={20} />
          </ShaderPillButton>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- Section 4: Legacy ---------- */
export function Legacy() {
  return (
    <section id="about" className="tgwm-section py-16 sm:py-20 lg:py-28" aria-labelledby="legacy-title">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <Reveal>
          <span className="tgwm-kicker">Our Story</span>
          <h2 id="legacy-title" className="tgwm-h2 mt-3">
            A Family-Owned Legacy
          </h2>
          <p className="tgwm-lead mt-5">
            Brothers Tim and Todd Hoover opened The GYM in June 2012 to honor their late father, Ted Hoover. Alongside
            administrative partner Gaye Hoover Gabel, they built a place where West Milton can train hard without
            leaving town.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="tgwm-milestone">
              <strong>June 2012</strong>
              <p>Doors opened on Front St. in West Milton, OH</p>
            </div>
            <div className="tgwm-milestone">
              <strong>In honor of Ted Hoover</strong>
              <p>Built on family, discipline, and community.</p>
            </div>
          </div>
          <a href={withBase('/about')} className="tgwm-link mt-10">
            Meet Tim, Todd &amp; Gaye
            <ArrowRightIcon size={20} />
          </a>
        </Reveal>

        <Reveal delay={120}>
          <article className="tgwm-card flex flex-col overflow-hidden">
            <Photo
              ratio="4x3"
              tone="light"
              src={withBase('/images/tim-gaye-todd-in-office.avif')}
              alt="Tim, Gaye, and Todd Hoover in the office at The GYM of West Milton"
              label="Tim, Gaye, and Todd Hoover"
              caption="The Hoover family, owners since 2012"
            />
            <figure className="tgwm-legacy-card m-0 !rounded-none p-8 sm:p-12">
              <p className="tgwm-legacy-card__quote mb-4">We really connect with Charles Swindoll's message on attitude and believe it rings true.</p>
              <p className="tgwm-legacy-card__big text-center">&ldquo;Attitude affects<br />your altitude&rdquo;</p>
              <blockquote className="tgwm-legacy-card__quote m-0 mt-8">
                &ldquo;Attitude, to me, is more important than facts. It is more important than the past, than
                education, than money, than circumstances, than failures, than successes&hellip;&rdquo;
              </blockquote>
              <figcaption className="tgwm-legacy-card__cite mt-5">Charles Swindoll on attitude</figcaption>
            </figure>
          </article>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- Section 5: Reviews ---------- */
const REVIEWS = [
  {
    name: 'Stephen Smiley',
    avatar: withBase('/images/tn-review-stephen-smiley.avif'),
    text: "They said it couldn't be done. For years I heard \u201CA gym will never make it in West Milton.\u201D Well they were wrong. The Hoover brothers have proved all the naysayers wrong... One no longer has to drive 15-20 miles to train with top rate trainers and equipment.",
  },
  {
    name: 'Lloyd Banks',
    avatar: withBase('/images/tn-review-lloyd-banks.avif'),
    text: 'Friendly, clean and local. I live in West Milton and this place is excellent for being a small town. The gym has 4 treadmills, 2 row machines, a couple bikes, 2 elliptical. All the machines are plate loaded except for a handful of changeable resistance ones. If you live nearby and drive into Tipp or Troy to exercise, you are a dang fool :)',
  },
  {
    name: 'Christine Eric',
    avatar: withBase('/images/tn-review-christine-eric.avif'),
    text: 'Great ownership, rates, and motivating environment! Clean equipment, showers and key fob to come at the time that fits your schedule. Security cameras give you comfort of safety on those late night/early morning workouts. Guaranteed results... if you listen to your trainer!',
  },
]

export function Reviews() {
  return (
    <section id="reviews" className="tgwm-section tgwm-section--surface py-16 sm:py-20 lg:py-28" aria-labelledby="reviews-title">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-3xl">
          <span className="tgwm-kicker">Member Reviews</span>
          <h2 id="reviews-title" className="tgwm-h2 mt-3">
            Real Local Member Reviews
          </h2>
          <p className="tgwm-lead mt-4">Straight from the neighbors who train here every week.</p>
        </Reveal>

        <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {REVIEWS.map((r, i) => (
            <Reveal as="li" key={r.name} delay={i * 90}>
              <figure className="tgwm-card tgwm-review gap-5 p-6 sm:p-8">
                <div className="flex items-center justify-end">
                  <span className="tgwm-stars" role="img" aria-label="5 out of 5 stars">
                    {[0, 1, 2, 3, 4].map((s) => (
                      <StarIcon key={s} size={20} />
                    ))}
                  </span>
                </div>
                <blockquote className="tgwm-review__text relative m-0 border-l-2 border-[var(--accent-graphic)] pl-4 space-y-3">
                  <span
                    aria-hidden="true"
                    className="block font-serif text-5xl leading-none text-[var(--accent-graphic)] select-none -mb-3"
                  >
                    &ldquo;
                  </span>
                  <p>{r.text}</p>
                </blockquote>
                <figcaption className="flex items-center gap-3">
                  <img
                    src={r.avatar}
                    alt=""
                    className="tgwm-avatar object-cover"
                    loading="lazy"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="tgwm-review__name block">{r.name}</span>
                    <span className="tgwm-review__meta block">Local member</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------- Section 6: Conversion banner ---------- */
export function Banner() {
  return (
    <section className="tgwm-section py-16 sm:py-20 lg:py-24" aria-labelledby="cta-title">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="tgwm-banner px-6 py-14 sm:px-12 sm:py-16 lg:px-16 lg:py-20">
          <h2 id="cta-title" className="tgwm-banner__title max-w-3xl">
            Ready to Start Training in West Milton?
          </h2>
          <p className="tgwm-banner__text mt-5 max-w-xl">
            Memberships from $25/mo, no contracts, and the doors are open from <GymHours format="full" /> every day.
          </p>
          <div className="relative mt-9 flex flex-col gap-3 sm:flex-row">
            <ShaderPillButton href={withBase('/contact')}>
              Join / Contact
              <MailIcon size={20} className="tgwm-arrow" />
            </ShaderPillButton>
            <a href={withBase('/memberships')} className="tgwm-btn tgwm-btn--outline-inverse">
              View Memberships
              <ArrowRightIcon size={20} />
            </a>
            <a href="tel:9372393134" className="tgwm-btn tgwm-btn--outline-inverse md:hidden">
              <PhoneIcon size={20} />
              Call (937) 239-3134
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export { CheckIcon }
