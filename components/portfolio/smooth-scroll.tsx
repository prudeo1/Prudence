'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'

let lenis: Lenis | null = null
let locks = 0

export function lockScroll() {
  locks += 1
  document.documentElement.classList.add('is-scroll-locked')
  lenis?.stop()
}

export function unlockScroll() {
  locks = Math.max(0, locks - 1)
  if (locks > 0) return
  document.documentElement.classList.remove('is-scroll-locked')
  lenis?.start()
}

export function scrollToTop() {
  if (lenis) {
    lenis.scrollTo(0, { duration: 1.15 })
    return
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const instance = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.95,
      smoothWheel: true,
      smoothKeyboard: true,
      syncTouch: false,
      autoRaf: true,
      autoResize: true,
      autoToggle: false,
      allowNestedScroll: true,
      anchors: true,
    })
    lenis = instance
    if (locks > 0) instance.stop()

    return () => {
      instance.destroy()
      if (lenis === instance) lenis = null
    }
  }, [])

  return null
}
