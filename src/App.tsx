import { Suspense, lazy, useEffect } from 'react'
import { Analytics } from '@vercel/analytics/react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import Layout from './components/Layout'
import Hero from './components/Hero'
import { Banner, Facility, Legacy, Memberships, Reviews } from './components/Sections'

const MembershipsPage = lazy(() => import('./pages/Memberships'))
const AboutPage = lazy(() => import('./pages/About'))
const FaqPage = lazy(() => import('./pages/Faq'))
const GalleryPage = lazy(() => import('./pages/Gallery'))
const ContactPage = lazy(() => import('./pages/Contact'))
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicy'))

export default function App() {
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

  const path = window.location.pathname.replace(/\/$/, '')

  return (
    <div className="tgwm-app">
      <Layout>
        {path === '/memberships' ? (
          <Suspense fallback={null}>
            <MembershipsPage />
          </Suspense>
        ) : path === '/about' ? (
          <Suspense fallback={null}>
            <AboutPage />
          </Suspense>
        ) : path === '/faq' ? (
          <Suspense fallback={null}>
            <FaqPage />
          </Suspense>
        ) : path === '/gallery' ? (
          <Suspense fallback={null}>
            <GalleryPage />
          </Suspense>
        ) : path === '/contact' ? (
          <Suspense fallback={null}>
            <ContactPage />
          </Suspense>
        ) : path === '/privacy-policy' ? (
          <Suspense fallback={null}>
            <PrivacyPolicyPage />
          </Suspense>
        ) : (
          <>
            <Hero />
            <Facility />
            <Memberships />
            <Legacy />
            <Reviews />
            <Banner />
          </>
        )}
      </Layout>
      <Analytics />
    </div>
  )
}
