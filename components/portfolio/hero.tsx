'use client'

import type { RefObject } from 'react'
import { motion, type Variants } from 'framer-motion'
import { ArrowDown, ArrowUpRight, Code2, LineChart, Sparkles } from 'lucide-react'
import type { PortfolioMode } from './data'

const EASE = [0.16, 1, 0.3, 1] as const

const modes: { id: PortfolioMode; label: string; detail: string }[] = [
  { id: 'dev', label: 'DEV', detail: 'Thoughtful code. Fast, useful products.' },
  { id: 'motion', label: 'MOTION', detail: 'Movement with a little more meaning.' },
  { id: 'business', label: 'BUSINESS', detail: 'Good ideas, built to grow.' },
]

const modeHud: Record<PortfolioMode, string> = {
  dev: 'STUDIO / PLAYGROUND',
  motion: 'AFTER EFFECTS / 24 FPS',
  business: 'NEXT CHAPTER / GROWING',
}

function ModeIcon({ mode }: { mode: PortfolioMode }) {
  if (mode === 'motion') return <Sparkles size={12} aria-hidden="true" />
  if (mode === 'business') return <LineChart size={12} aria-hidden="true" />
  return <Code2 size={12} aria-hidden="true" />
}

const sequence: Variants = {
  hidden: {},
  show: { transition: { delayChildren: 0.08, staggerChildren: 0.075 } },
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
}

const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.8, ease: EASE } },
}

const rise: Variants = {
  hidden: { y: '112%' },
  show: { y: '0%', transition: { duration: 1.05, ease: EASE } },
}

const pop: Variants = {
  hidden: { scale: 0, opacity: 0 },
  show: { scale: 1, opacity: 1, transition: { duration: 0.55, ease: EASE } },
}

type HeroProps = {
  mode: PortfolioMode
  onModeChange: (mode: PortfolioMode) => void
  onCameraClick: () => void
  cameraTargetRef?: RefObject<HTMLButtonElement | null>
  ready?: boolean
}

export function Hero({ mode, onModeChange, onCameraClick, cameraTargetRef, ready = true }: HeroProps) {
  const active = modes.find((item) => item.id === mode) ?? modes[0]

  return (
    <motion.section
      className="hero"
      id="top"
      aria-labelledby="hero-title"
      variants={sequence}
      initial="hidden"
      animate={ready ? 'show' : 'hidden'}
    >
      <div className="hero__sticky">
        <div className="hero__top">
          <div className="hero__intro">
            <motion.span className="hero__eyebrow" variants={fadeUp}>
              DEVELOPER — MOTION — GROWTH
            </motion.span>
            <motion.p className="hero__lede" variants={fadeUp}>
              I used to think the room had to hear me. Now I know what happens when I hold still. The noise falls away, the
              frame gets sharper, and what&apos;s left is cinematic digital experiences, motion graphics, and high-converting web
              and brand interfaces.
            </motion.p>
          </div>
          <motion.span className="hero__folio" aria-hidden="true" variants={fadeIn}>
            FOLIO / 2026
            <span>FRAME 001</span>
          </motion.span>
        </div>

        <div className="hero__art">
          <h1 id="hero-title" className="hero__force" aria-label="Still Force">
            <span className="hero__force-note" aria-hidden="true">
              CINEMATIC DIGITAL EXPERIENCES — STILL / FORCE
            </span>
            <motion.span className="hero__force-kicker" aria-hidden="true" variants={fadeUp}>
              THE PRACTICE OF
            </motion.span>
            <span className="hero__force-line" aria-hidden="true">
              <span className="hero__force-clip">
                <motion.span className="hero__force-inner hero__force-inner--outline" variants={rise}>
                  STILL
                </motion.span>
              </span>
            </span>
            <span className="hero__force-line hero__force-line--front" aria-hidden="true">
              <span className="hero__force-clip">
                <motion.span className="hero__force-inner" variants={rise}>
                  FORCE
                </motion.span>
              </span>
              <motion.i className="hero__force-dot" variants={pop} />
            </span>
            <motion.span className="hero__force-meta" aria-hidden="true" variants={fadeIn}>
              STILLNESS / MOMENTUM / CRAFT
            </motion.span>
          </h1>
        </div>

        <button
          ref={cameraTargetRef}
          type="button"
          className="scene-hotspot"
          onClick={onCameraClick}
          aria-label="Frame the cinema camera. Keep tapping for a studio surprise."
        >
          <span className="scene-hotspot__rec" aria-hidden="true">
            <i /> REC
          </span>
          <span className="scene-hotspot__frame" aria-hidden="true" />
          <span className="scene-hotspot__hint" aria-hidden="true">
            TAP TO FRAME
          </span>
        </button>

        <motion.div className="hero__foot" variants={fadeUp}>
          <a className="hero__scroll" href="#work">
            <ArrowDown size={15} aria-hidden="true" /> SCROLL
          </a>

          <div className="hero__modes">
            <div className="mode-picker" role="group" aria-label="Choose a portfolio focus">
              {modes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`mode-chip ${mode === item.id ? 'is-active' : ''}`}
                  onClick={() => onModeChange(item.id)}
                  aria-pressed={mode === item.id}
                >
                  <ModeIcon mode={item.id} /> {item.label}
                </button>
              ))}
            </div>
            <p key={active.id} className="camera__desc" aria-live="polite">
              <b>{modeHud[active.id]}</b> — {active.detail}
            </p>
          </div>

          <a className="btn btn--glow hero__cta" href="#work">
            EXPLORE WORK <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </motion.div>
      </div>
    </motion.section>
  )
}

export function Marquee() {
  return (
    <div className="marquee" aria-label="Developer, Motion Designer, Business Developer, Creative Partner">
      <div className="marquee__track" aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => (
          <span className="marquee__group" key={index}>
            DEVELOPER <i /> MOTION DESIGNER <i /> BUSINESS DEVELOPER <i /> CREATIVE PARTNER <i />
          </span>
        ))}
      </div>
    </div>
  )
}
