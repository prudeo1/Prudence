'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { lockScroll, unlockScroll } from './smooth-scroll'

const STEP_MS = 460
const STEP_COUNT = 3
const LEAD_MS = 140
const LEAVE_MS = 720
const FRAMES = ['3', '2', '1']

type FilmLoaderProps = {
  onReveal: () => void
  onDone: () => void
}

export function FilmLoader({ onReveal, onDone }: FilmLoaderProps) {
  const [step, setStep] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [gone, setGone] = useState(false)
  const timers = useRef<number[]>([])
  const revealed = useRef(false)
  const locked = useRef(false)

  const release = useCallback(() => {
    if (!locked.current) return
    locked.current = false
    unlockScroll()
  }, [])

  const reveal = useCallback(() => {
    if (revealed.current) return
    revealed.current = true
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
    setLeaving(true)
    release()
    onReveal()
    timers.current.push(
      window.setTimeout(() => {
        setGone(true)
        onDone()
      }, LEAVE_MS),
    )
  }, [onDone, onReveal, release])

  const skip = useCallback(() => {
    if (revealed.current) return
    reveal()
  }, [reveal])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealed.current = true
      setGone(true)
      onReveal()
      onDone()
      return
    }

    if (!locked.current) {
      locked.current = true
      lockScroll()
    }

    // The countdown visuals start with the first paint, so hydration catches up to them
    // instead of restarting the sequence on slow devices.
    const total = STEP_COUNT * STEP_MS + LEAD_MS
    const elapsed = performance.now()
    if (elapsed >= total) {
      setStep(STEP_COUNT)
      timers.current.push(window.setTimeout(reveal, 0))
    } else {
      for (let index = 0; index < STEP_COUNT; index += 1) {
        const at = (index + 1) * STEP_MS - elapsed
        if (at > 0) timers.current.push(window.setTimeout(() => setStep(index + 1), at))
      }
      timers.current.push(window.setTimeout(reveal, total - elapsed))
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') reveal()
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      timers.current.forEach((id) => window.clearTimeout(id))
      timers.current = []
      release()
    }
  }, [onDone, onReveal, release, reveal])

  if (gone) return null

  const digit = FRAMES[Math.min(step, FRAMES.length - 1)]

  return (
    <div
      className={`film-loader${leaving ? ' is-leaving' : ''}`}
      aria-hidden="true"
      onPointerDown={skip}
    >
      <div className="film-loader__panel film-loader__panel--top" />
      <div className="film-loader__panel film-loader__panel--bottom" />
      <div className="film-loader__stage">
        <span className="film-loader__strip film-loader__strip--top" />
        <span className="film-loader__strip film-loader__strip--bottom" />

        <div className="film-loader__hud">
          <span>
            <b>MR. P STUDIO</b>
          </span>
          <span className="film-loader__hud--right">REEL 001 — STILL FORCE</span>
        </div>

        <div className="film-leader">
          <span className="film-leader__ring" />
          <span className="film-leader__ring film-leader__ring--inner" />
          <span className="film-leader__sweep" />
          <span className="film-leader__cross film-leader__cross--h" />
          <span className="film-leader__cross film-leader__cross--v" />
          <span className="film-leader__brackets">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="film-leader__digit" key={digit}>
            {digit}
          </span>
        </div>

        <div className="film-loader__bottom">
          <span className="film-loader__progress">
            <i />
          </span>
          <div className="film-loader__hud">
            <span className="film-loader__rec">
              <i />
              REC · CAMERA ROLLING
            </span>
            <span className="film-loader__hud--right">24 FPS · 2.39:1</span>
          </div>
        </div>
      </div>
    </div>
  )
}
