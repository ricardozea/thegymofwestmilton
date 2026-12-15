import { useEffect, useState } from 'react'
import Layout from './components/Layout'
import MembershipsPage from './pages/Memberships'
import AboutPage from './pages/About'
import FaqPage from './pages/Faq'
import GalleryPage from './pages/Gallery'
import ContactPage from './pages/Contact'
import Hero from './components/Hero'
import Preloader from './components/Preloader'
import { Banner, Facility, Legacy, Memberships, Reviews } from './components/Sections'

type Intro = 'loading' | 'revealing' | 'done'

const INTRO_KEY = 'tgwm-intro-seen'
// Barbell loader runs ~1.7s, then the iris reveal starts immediately
const LIFT_MS = 1700

function initialIntro(): Intro {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'done'
    if (localStorage.getItem(INTRO_KEY) || sessionStorage.getItem(INTRO_KEY)) return 'done'
  } catch {
    /* storage blocked */
  }
  return 'loading'
}

export default function App() {
  const [intro, setIntro] = useState<Intro>(initialIntro)

  useEffect(() => {
    if (intro !== 'loading') return
    try {
      localStorage.setItem(INTRO_KEY, '1')
      sessionStorage.setItem(INTRO_KEY, '1')
    } catch {
      /* ignore */
    }
    const id = window.setTimeout(() => {
      setIntro('revealing')
    }, LIFT_MS)
    return () => window.clearTimeout(id)
  }, [intro])

  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  const rawPath = window.location.pathname.replace(/\/$/, '')
  const path = base && rawPath.startsWith(base) ? rawPath.slice(base.length) : rawPath

  return (
    <>
      {intro !== 'done' && <Preloader />}

      <div
        className="tgwm-app"
        data-intro={intro}
        aria-hidden={intro === 'loading' ? true : undefined}
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget && intro === 'revealing') setIntro('done')
        }}
      >
        <Layout>
          {path === '/memberships' ? (
            <MembershipsPage />
          ) : path === '/about' ? (
            <AboutPage />
          ) : path === '/faq' ? (
            <FaqPage />
          ) : path === '/gallery' ? (
            <GalleryPage />
          ) : path === '/contact' ? (
            <ContactPage />
          ) : (
            <>
              <Hero onReplayLoader={() => setIntro('loading')} />
              <Facility />
              <Memberships />
              <Legacy />
              <Reviews />
              <Banner />
            </>
          )}
        </Layout>
      </div>
    </>
  )
}