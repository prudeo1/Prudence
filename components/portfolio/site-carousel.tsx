'use client'

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useMotionValue, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowLeft, ArrowLeftRight, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { sites, type Site } from './data'
import { RevealLines, RevealWords } from './reveal-text'
import { lockScroll, unlockScroll } from './smooth-scroll'

const EASE = [0.16, 1, 0.3, 1] as const

export function GazeBand() {
  return (
    <section className="gaze-band" aria-label="Hold your gaze. Own the frame.">
      <motion.span
        className="gaze-band__line"
        initial={{ opacity: 0, x: -28 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        HOLD YOUR GAZE.
      </motion.span>
      <a className="gaze-band__arrow" href="#work" aria-label="Jump to selected sites">
        <ArrowDown size={18} aria-hidden="true" />
      </a>
      <motion.span
        className="gaze-band__line gaze-band__line--end"
        initial={{ opacity: 0, x: 28 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
      >
        OWN THE FRAME.
      </motion.span>
    </section>
  )
}

function scrollPadding(track: HTMLElement) {
  const value = parseFloat(window.getComputedStyle(track).scrollPaddingLeft)
  return Number.isNaN(value) ? 0 : value
}

function nearestSlide(track: HTMLElement) {
  const pad = scrollPadding(track)
  let closest = 0
  let shortest = Number.POSITIVE_INFINITY
  Array.from(track.querySelectorAll<HTMLElement>(':scope > .site-card')).forEach((card, index) => {
    const distance = Math.abs(card.offsetLeft - pad - track.scrollLeft)
    if (distance < shortest) {
      shortest = distance
      closest = index
    }
  })
  return closest
}

function BrowserPreview({ site }: { site: Site }) {
  return (
    <div className="browser-preview">
      <div className="browser-preview__bar">
        <span className="browser-preview__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>{site.name.toLowerCase().replaceAll(' ', '')}.studio</span>
      </div>
      <div className="browser-preview__page">
        <strong>{site.name}</strong>
        <p>{site.note}</p>
      </div>
    </div>
  )
}

function SitePreview({ site }: { site: Site }) {
  if (site.previewImage) {
    return (
      <div className="site-homepage-preview">
        <Image
          src={site.previewImage}
          alt={`Homepage screenshot of ${site.name}`}
          width={1440}
          height={900}
          sizes="(max-width: 820px) 92vw, 620px"
          className="site-homepage-screenshot"
        />
      </div>
    )
  }
  return <BrowserPreview site={site} />
}

function SiteLightbox({ site, onClose }: { site: Site | null; onClose: () => void }) {
  useEffect(() => {
    if (!site) return
    lockScroll()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      unlockScroll()
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [site, onClose])

  return (
    <AnimatePresence>
      {site && (
        <motion.div key={site.name} className="lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button className="lightbox__backdrop" type="button" onClick={onClose} aria-label="Close case study" />
          <motion.div
            className="lightbox__panel site-case"
            role="dialog"
            aria-modal="true"
            aria-labelledby="site-lightbox-title"
            initial={{ y: 26, scale: 0.985 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 16, scale: 0.985 }}
            transition={{ duration: 0.26, ease: 'easeOut' }}
          >
            <button className="lightbox__close" type="button" onClick={onClose} aria-label="Close case study" autoFocus>
              <X size={18} aria-hidden="true" />
            </button>
            <div className="site-case__media">
              <SitePreview site={site} />
            </div>
            <div className="lightbox__info">
              <span className="kicker">
                {site.category} / {site.year}
              </span>
              <h2 id="site-lightbox-title" className="display-lg">
                {site.name}
                <span className="dot">.</span>
              </h2>
              <p className="lightbox__note">{site.note}</p>
              <div className="tags">
                {site.stack.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
              {site.url ? (
                <a href={site.url} target="_blank" rel="noopener noreferrer" className="btn btn--solid" aria-label={`Open ${site.name} in a new tab`}>
                  OPEN LIVE SITE <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ) : (
                <a href="#contact" className="btn btn--solid" onClick={onClose}>
                  ASK ABOUT THIS BUILD <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function SiteCard({
  site,
  index,
  total,
  onOpen,
}: {
  site: Site
  index: number
  total: number
  onOpen: () => void
}) {
  return (
    <motion.article
      className="site-card"
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}: ${site.name}`}
      initial={{ opacity: 0, y: 44, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.72, ease: EASE, delay: index < 3 ? index * 0.08 : 0 }}
    >
      <button
        type="button"
        className="site-card__open"
        onClick={onOpen}
        aria-label={`Open the ${site.name} case study`}
        draggable={false}
        onDragStart={(event) => event.preventDefault()}
      >
        <span className="site-card__media">
          {site.previewImage ? (
            <Image
              src={site.previewImage}
              alt={`${site.name} website preview`}
              fill
              sizes="(max-width: 680px) 82vw, (max-width: 960px) 46vw, 424px"
              className="site-card__img"
              draggable={false}
            />
          ) : null}
          <span className="site-card__shade" aria-hidden="true" />
          <span className="site-card__badge">{site.category}</span>
          <span className="site-card__index" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
        </span>
        <span className="site-card__body">
          <span className="site-card__meta">
            <span>{site.year}</span>
            <span className="site-card__stack">{site.stack.join(' / ')}</span>
          </span>
          <strong className="site-card__title">
            {site.name}
            <span className="dot">.</span>
          </strong>
          <span className="site-card__note">{site.note}</span>
          <span className="site-card__foot">
            <span className="site-card__cta">VIEW CASE STUDY</span>
            <span className="site-card__arrow" aria-hidden="true">
              <ArrowUpRight size={15} aria-hidden="true" />
            </span>
          </span>
        </span>
      </button>
    </motion.article>
  )
}

export function SiteCarousel() {
  const total = sites.length
  const trackRef = useRef<HTMLDivElement>(null)
  const indexRef = useRef(0)
  const drag = useRef({ active: false, x: 0, scroll: 0, moved: false })
  const dragReset = useRef<number | null>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const reduced = useReducedMotion()
  const progress = useMotionValue(0)
  const [index, setIndex] = useState(0)
  const [atEnd, setAtEnd] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [selectedSite, setSelectedSite] = useState<Site | null>(null)

  useEffect(() => {
    indexRef.current = index
  }, [index])

  useEffect(() => () => {
    if (dragReset.current) window.clearTimeout(dragReset.current)
  }, [])

  const goTo = useCallback(
    (next: number) => {
      const track = trackRef.current
      if (!track) return
      const target = ((next % total) + total) % total
      const card = track.querySelectorAll<HTMLElement>(':scope > .site-card')[target]
      if (!card) return
      track.scrollTo({
        left: Math.max(0, card.offsetLeft - scrollPadding(track)),
        behavior: reduced ? 'auto' : 'smooth',
      })
      setIndex(target)
    },
    [reduced, total],
  )

  const step = useCallback(
    (direction: number) => {
      goTo(indexRef.current + direction)
    },
    [goTo],
  )

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let frame = 0
    const sync = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const max = track.scrollWidth - track.clientWidth
        const nextProgress = max > 0 ? Math.min(1, Math.max(0, track.scrollLeft / max)) : 0
        progress.set(nextProgress)
        setAtEnd(max - track.scrollLeft <= 2)
        setIndex(nearestSlide(track))
      })
    }
    sync()
    track.addEventListener('scroll', sync, { passive: true })
    const resizeObserver = new ResizeObserver(sync)
    resizeObserver.observe(track)
    return () => {
      cancelAnimationFrame(frame)
      track.removeEventListener('scroll', sync)
      resizeObserver.disconnect()
    }
  }, [progress])

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    drag.current = { active: true, x: event.clientX, scroll: event.currentTarget.scrollLeft, moved: false }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current.active) return
    const delta = event.clientX - drag.current.x
    if (!drag.current.moved && Math.abs(delta) > 5) {
      drag.current.moved = true
      setDragging(true)
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    if (drag.current.moved) event.currentTarget.scrollLeft = drag.current.scroll - delta
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current.active) return
    const wasDragging = drag.current.moved
    drag.current.active = false
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (!wasDragging) return
    setDragging(false)
    const nearest = nearestSlide(event.currentTarget)
    const left = event.currentTarget.querySelectorAll<HTMLElement>(':scope > .site-card')[nearest]?.offsetLeft
    if (typeof left === 'number') {
      event.currentTarget.scrollTo({ left: Math.max(0, left - scrollPadding(event.currentTarget)), behavior: reduced ? 'auto' : 'smooth' })
    }
    setIndex(nearest)
    dragReset.current = window.setTimeout(() => {
      drag.current.moved = false
      dragReset.current = null
    }, 120)
  }

  function onClickCapture(event: React.MouseEvent<HTMLDivElement>) {
    if (!drag.current.moved) return
    event.preventDefault()
    event.stopPropagation()
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      step(1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      step(-1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      goTo(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      goTo(total - 1)
    }
  }

  function openSite(site: Site) {
    triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setSelectedSite(site)
  }

  const closeSelected = useCallback(() => {
    setSelectedSite(null)
    window.requestAnimationFrame(() => triggerRef.current?.focus())
  }, [])

  const activeIndex = atEnd ? total - 1 : index

  return (
    <>
      <section className="section works-section" id="work" aria-labelledby="works-title">
        <div className="wrap">
          <div className="section-head works-head">
            <div className="section-head__title">
              <span className="kicker">01 / SELECTED SITES — 2024–2026</span>
              <RevealLines
                as="h2"
                id="works-title"
                className="display-xl"
                lines={[
                  <>NINE SITES<span className="dot">.</span></>,
                  <>ONE <span className="display-outline">STANDARD</span><span className="dot">.</span></>,
                ]}
              />
            </div>
            <div className="section-head__aside">
              <RevealWords
                as="p"
                className="section-side-note works-head__note"
                text="Nine live launches on one rolling rail. Drag, swipe, or use the arrow keys — open any card for the full case study."
                delay={0.15}
              />
            </div>
          </div>
        </div>

        <div
          ref={trackRef}
          className={`site-rail ${dragging ? 'is-dragging' : ''}`}
          role="region"
          aria-roledescription="carousel"
          aria-label="Selected sites"
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={onClickCapture}
          onKeyDown={onKeyDown}
        >
          {sites.map((site, siteIndex) => (
            <SiteCard key={site.name} site={site} index={siteIndex} total={total} onOpen={() => openSite(site)} />
          ))}
        </div>

        <div className="wrap site-rail__foot">
          <div className="carousel-controls" role="group" aria-label="Selected sites controls">
            <button type="button" onClick={() => step(-1)} aria-label="Previous site">
              <ArrowLeft size={17} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next site">
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
          <span className="site-counter" aria-live="polite" aria-atomic="true">
            <span className="sr-only">Site {activeIndex + 1} of {total}</span>
            <span aria-hidden="true">
              <b>{String(activeIndex + 1).padStart(2, '0')}</b> / {String(total).padStart(2, '0')}
            </span>
          </span>
          <div className="site-progress" aria-hidden="true">
            <motion.span style={{ scaleX: progress }} />
          </div>
          <span className="site-hint" aria-hidden="true">
            DRAG OR SWIPE <ArrowLeftRight size={13} aria-hidden="true" />
          </span>
        </div>
      </section>
      <SiteLightbox site={selectedSite} onClose={closeSelected} />
    </>
  )
}
