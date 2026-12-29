'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, useScroll } from 'framer-motion'
import { Hero, Marquee } from './hero'
import { CameraBackdrop } from './camera-scene'
import { GazeBand, SiteCarousel } from './site-carousel'
import { MotionReel } from './work'
import { FAQAndContact, ProcessAndTestimonials, SkillsSection, StudioBand } from './lower-sections'
import { BackToTop, DustField, Promo, SiteFooter, SiteHeader } from './chrome'
import { FilmLoader } from './film-loader'
import { SmoothScroll } from './smooth-scroll'
import type { PortfolioMode } from './data'

type Theme = 'light' | 'dark'
const THEME_KEY = 'mr-p-theme'

export default function Portfolio() {
  const [mode, setMode] = useState<PortfolioMode>('dev')
  const [theme, setTheme] = useState<Theme>('dark')
  const [promoOpen, setPromoOpen] = useState(false)
  const [cameraClicks, setCameraClicks] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [booted, setBooted] = useState(false)
  const [loaderDone, setLoaderDone] = useState(false)
  const cameraTargetRef = useRef<HTMLButtonElement>(null)
  const { scrollYProgress } = useScroll()

  const handleReveal = useCallback(() => setBooted(true), [])
  const handleLoaderDone = useCallback(() => setLoaderDone(true), [])

  useEffect(() => {
    const current = document.documentElement.dataset.theme
    setTheme(current === 'light' ? 'light' : 'dark')

    const desktop = window.matchMedia('(min-width: 1080px)')
    const closeMenuOnDesktop = () => {
      if (desktop.matches) setMenuOpen(false)
    }
    desktop.addEventListener('change', closeMenuOnDesktop)

    return () => {
      desktop.removeEventListener('change', closeMenuOnDesktop)
    }
  }, [])

  function toggleTheme() {
    setTheme((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark'
      document.documentElement.dataset.theme = next
      window.localStorage.setItem(THEME_KEY, next)
      return next
    })
  }

  function handleCameraClick() {
    setCameraClicks((clicks) => {
      const next = clicks + 1
      if (next >= 5) {
        setPromoOpen(true)
        return 0
      }
      return next
    })
  }

  return (
    <>
      <SmoothScroll />
      {!loaderDone && <FilmLoader onReveal={handleReveal} onDone={handleLoaderDone} />}
      <MotionConfig reducedMotion="user">
        <main className="portfolio" data-mode={mode} aria-busy={!booted || undefined} inert={!booted || undefined}>
          <CameraBackdrop targetRef={cameraTargetRef} active={booted} />
          <DustField />
          <motion.div className="scroll-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
          <SiteHeader
            theme={theme}
            menuOpen={menuOpen}
            onToggleTheme={toggleTheme}
            onToggleMenu={() => setMenuOpen((open) => !open)}
            onNavigate={() => setMenuOpen(false)}
          />
          <Hero
            mode={mode}
            onModeChange={setMode}
            onCameraClick={handleCameraClick}
            cameraTargetRef={cameraTargetRef}
            ready={booted}
          />
          <GazeBand />
          <SiteCarousel />
          <Marquee />
          <MotionReel />
          <StudioBand />
          <SkillsSection />
          <ProcessAndTestimonials />
          <FAQAndContact />
          <SiteFooter />
          <BackToTop />
          <AnimatePresence>{promoOpen && <Promo key="promo" onClose={() => setPromoOpen(false)} />}</AnimatePresence>
        </main>
      </MotionConfig>
    </>
  )
}
