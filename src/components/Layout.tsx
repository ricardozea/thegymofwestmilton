import type { ReactNode } from 'react'
import Header from './Header'
import Footer from './Footer'
import BackToTop from './BackToTop'

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="tgwm-skip">
        Skip to main content
      </a>
      <Header />
      <main id="main" className="tgwm-main">
        {children}
      </main>
      <Footer />
      <BackToTop />
    </>
  )
}
