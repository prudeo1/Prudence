'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { ArrowUp, ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react'
import { RevealLines } from './reveal-text'
import { lockScroll, scrollToTop, unlockScroll } from './smooth-scroll'

export const CONTACT_EMAIL = 'prudence.ignatius2@gmail.com'

const navItems = [
  { href: '#work', label: 'WORK' },
  { href: '#about', label: 'ABOUT' },
  { href: '#services', label: 'SERVICES' },
  { href: '#process', label: 'PROCESS' },
  { href: '#faq', label: 'FAQ' },
]

type SiteHeaderProps = {
  theme: 'light' | 'dark'
  menuOpen: boolean
  onToggleTheme: () => void
  onToggleMenu: () => void
  onNavigate: () => void
}

export function SiteHeader({ theme, menuOpen, onToggleTheme, onToggleMenu, onNavigate }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${menuOpen ? 'is-open' : ''}`}>
      <div className="nav-glass">
        <a className="brand" href="#top" aria-label="Mr. P Studio, back to top" onClick={onNavigate}>
          <strong>MR. P STUDIO</strong>
          <span className="brand__rule" aria-hidden="true" />
          <span className="brand__sub">PRUDENCE</span>
        </a>
        <nav className="site-nav" aria-label="Primary">
          {navItems.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="site-header__tools">
          <button
            className="icon-btn"
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={theme === 'light'}
          >
            {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
          </button>
          <span className="avail">
            <i aria-hidden="true" /> AVAILABLE
          </span>
          <a className="btn btn--header" href="#contact">
            BOOK A CALL
          </a>
          <button
            className="icon-btn site-header__menu"
            type="button"
            onClick={onToggleMenu}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
          >
            {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <motion.nav id="mobile-nav" className="mobile-nav" aria-label="Mobile" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} transition={{ duration: 0.28, ease: 'easeOut' }}>
          <div className="mobile-nav__inner">
            {navItems.map((item, index) => (
              <a key={item.href} href={item.href} onClick={onNavigate}>
                <span aria-hidden="true">0{index + 1}</span>
                {item.label}
              </a>
            ))}
            <a className="mobile-nav__cta" href="#contact" onClick={onNavigate}>
              LET&apos;S TALK <ArrowUpRight size={20} aria-hidden="true" />
            </a>
          </div>
        </motion.nav>
      )}
    </header>
  )
}

export function SiteFooter() {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current) }, [])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL)
    } catch {
      const field = document.createElement('textarea')
      field.value = CONTACT_EMAIL
      field.setAttribute('readonly', '')
      field.style.position = 'fixed'
      field.style.opacity = '0'
      document.body.appendChild(field)
      field.select()
      try {
        document.execCommand('copy')
      } catch {
        // Copying is a convenience; the email address stays visible and selectable next to the button.
      }
      field.remove()
    }
    setCopied(true)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 2200)
  }

  return (
    <footer className="site-footer" id="footer">
      <div className="wrap">
        <div className="footer__cta">
          <div>
            <span className="kicker">OPEN FOR SELECT Q1 / Q2 COMMISSIONS</span>
            <RevealLines
              as="h2"
              className="display-xl"
              lines={[<>OWN THE FRAME<span className="dot">.</span></>]}
            />
          </div>
          <div className="footer__contact">
            <a className="footer__email" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
            <button className="btn btn--glow" type="button" onClick={copyEmail}>
              <span aria-live="polite">{copied ? 'EMAIL COPIED' : 'COPY EMAIL ADDRESS'}</span>
            </button>
          </div>
        </div>
        <div className="footer__bar">
          <span>© 2026 MR. P STUDIO — PRUDENCE. ALL RIGHTS RESERVED.</span>
          <nav className="footer__socials" aria-label="Social links">
            <a href="https://x.com/Real__Mr_P" target="_blank" rel="noopener noreferrer">
              X / TWITTER
            </a>
            <a href="https://www.linkedin.com/in/ignatius-prudence" target="_blank" rel="noopener noreferrer">
              LINKEDIN
            </a>
          </nav>
          <a className="footer__top" href="#top">
            BACK TO TOP ↑
          </a>
        </div>
      </div>
    </footer>
  )
}

export function BackToTop() {
  const [visible, setVisible] = useState(false)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 30, mass: 0.35 })

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > Math.max(480, window.innerHeight * 0.6))
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function handleClick() {
    if (reduced) window.scrollTo({ top: 0, behavior: 'auto' })
    else scrollToTop()
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          className="to-top"
          type="button"
          onClick={handleClick}
          aria-label="Back to top"
          title="Back to top"
          initial={{ opacity: 0, y: 14, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.9 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          <svg className="to-top__ring" viewBox="0 0 54 54" aria-hidden="true">
            <circle className="to-top__track" cx="27" cy="27" r="25.5" />
            <motion.circle className="to-top__fill" cx="27" cy="27" r="25.5" style={{ pathLength: progress }} />
          </svg>
          <ArrowUp size={18} aria-hidden="true" />
        </motion.button>
      )}
    </AnimatePresence>
  )
}

export function Promo({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    lockScroll()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      unlockScroll()
    }
  }, [onClose])

  return (
    <motion.div className="promo-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <button className="promo-backdrop" type="button" onClick={onClose} aria-label="Close offer" />
      <motion.div className="promo-card" role="dialog" aria-modal="true" aria-labelledby="promo-title" initial={{ scale: 0.94, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, opacity: 0 }}>
        <button className="promo-close" type="button" onClick={onClose} aria-label="Close offer">
          <X size={17} aria-hidden="true" />
        </button>
        <span className="kicker">YOU FOUND THE GOOD STUFF</span>
        <h2 id="promo-title">
          A LITTLE
          <br />
          SOMETHING
          <br />
          <em>ON ME.</em>
        </h2>
        <p>Take 10% off your first project together.</p>
        <div className="promo-code">
          <span>YOUR SECRET CODE</span>
          <b>MAKEGOOD10</b>
        </div>
        <button className="btn btn--solid" type="button" onClick={onClose}>
          I&apos;LL TAKE IT <ArrowUpRight size={15} aria-hidden="true" />
        </button>
      </motion.div>
    </motion.div>
  )
}

const dustParticles = Array.from({ length: 22 }, (_, index) => ({
  left: `${(index * 47 + 11) % 100}%`,
  delay: `${-((index * 3) % 27)}s`,
  duration: `${24 + (index % 6) * 2.1}s`,
  drift: `${((index % 7) - 3) * 26}px`,
  opacity: `${0.18 + (index % 4) * 0.08}`,
  size: `${index % 4 === 0 ? 4 : index % 3 === 0 ? 3 : 2}px`,
}))

export function DustField() {
  return (
    <div className="dust-field" aria-hidden="true">
      {dustParticles.map((particle, index) => (
        <span
          key={index}
          style={
            {
              '--dust-x': particle.left,
              '--dust-delay': particle.delay,
              '--dust-duration': particle.duration,
              '--dust-drift': particle.drift,
              '--dust-opacity': particle.opacity,
              '--dust-size': particle.size,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
