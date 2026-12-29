import GymHours from './GymHours'
import { NAV_LINKS } from './Header'
import { withBase } from '../lib/url'
import { ClockIcon, FacebookIcon, InstagramIcon, MailIcon, MapPinIcon, PhoneIcon } from './icons'

const MAP_URL = 'https://www.google.com/maps/search/?api=1&query=176+Front+St+West+Milton+OH+45383'

export default function Footer() {
  return (
    <footer className="tgwm-footer">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1.4fr] lg:px-8">
        <div className="flex flex-col items-start gap-5">
          <a href={withBase('/')} className="tgwm-brand tgwm-footer__logo-link inline-block" aria-label="The GYM of West Milton - home">
            <span className="tgwm-footer__logo" aria-hidden="true" />
          </a>
          <p className="max-w-xs">
            Family-owned fitness in the heart of West Milton, Ohio. Serious equipment, small-town roots.
          </p>
          <div className="flex flex-col items-start gap-2.5">
            <a
              className="tgwm-social"
              href="https://www.instagram.com/thegymofwestmilton/"
              target="_blank"
              rel="noopener noreferrer"
              title="Link opens in a new tab"
            >
              <InstagramIcon size={20} />
              Follow on Instagram
            </a>
            <a
              className="tgwm-social"
              href="https://www.facebook.com/The-Gym-of-West-Milton-456965084327083/"
              target="_blank"
              rel="noopener noreferrer"
              title="Link opens in a new tab"
            >
              <FacebookIcon size={20} />
              Follow on Facebook
            </a>
          </div>
        </div>

        <nav aria-label="Footer">
          <h2 id="footer-explore" className="tgwm-footer__heading">Explore</h2>
          <ul className="mt-4 grid gap-2">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={withBase(l.href)}>{l.label}</a>
              </li>
            ))}
            <li>
              <a href={withBase('/privacy-policy')}>Privacy Policy</a>
            </li>
          </ul>
        </nav>

        <div>
          <h2 id="footer-visit-contact" className="tgwm-footer__heading">Visit &amp; Contact</h2>
          <ul className="mt-4 grid gap-4">
            <li className="flex items-start gap-3">
              <MapPinIcon className="mt-1 shrink-0" />
              <a href={MAP_URL} target="_blank" rel="noopener noreferrer">
                176 Front St., West Milton, OH 45383
              </a>
            </li>
            <li className="flex items-start gap-3">
              <PhoneIcon className="mt-1 shrink-0" />
              <a href="tel:9372393134" className="tel-link">(937) 239-3134</a>
            </li>
            <li className="flex items-start gap-3">
              <MailIcon className="mt-1 shrink-0" />
              <a href="mailto:thegym22@thegymofwestmilton.com" className="break-all">
                thegym22@thegymofwestmilton.com
              </a>
            </li>
            <li className="flex items-start gap-3">
              <ClockIcon className="mt-1 shrink-0" />
              <span><GymHours format="range" /> every day</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="tgwm-footer__legal">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>&copy; 2018 - {new Date().getFullYear()} The GYM of West Milton.</p>
          <p>
            Designed &amp; Developed by{" "}
            <a href="https://ricardozea.design" target="_blank" rel="noopener noreferrer">
              Ricardo Zea | Sr. Product &amp; UI/UX Designer
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
