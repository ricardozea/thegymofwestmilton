import { useEffect, useState } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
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
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    let lenis: Lenis | null = null

    const init = () => {
      if (mq.matches) {
        lenis?.destroy()
        lenis = null
        return
      }
      if (!lenis) {
        lenis = new Lenis({
          autoRaf: true,
          lerp: 0.15,
          smoothWheel: true,
        })
      }
    }

    init()
    mq.addEventListener('change', init)
    return () => {
      mq.removeEventListener('change', init)
      lenis?.destroy()
    }
  }, [])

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

  const path = window.location.pathname.replace(/\/$/, '')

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