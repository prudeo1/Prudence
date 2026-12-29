'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, Volume2, VolumeX, X } from 'lucide-react'
import { projectVideos, projects, type Project } from './data'
import { RevealLines, RevealWords } from './reveal-text'
import { lockScroll, unlockScroll } from './smooth-scroll'

const revealProps = {
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.14 },
  transition: { duration: 0.68, ease: 'easeOut' as const },
}

function CarouselControls({ onPrevious, onNext, label }: { onPrevious: () => void; onNext: () => void; label: string }) {
  return (
    <div className="carousel-controls" role="group" aria-label={`${label} carousel controls`}>
      <button type="button" onClick={onPrevious} aria-label={`Previous ${label.toLowerCase()}`}>
        <ArrowLeft size={17} aria-hidden="true" />
      </button>
      <button type="button" onClick={onNext} aria-label={`Next ${label.toLowerCase()}`}>
        <ArrowRight size={17} aria-hidden="true" />
      </button>
    </div>
  )
}

function useDragToScroll() {
  const moved = useRef(false)
  const start = useRef({ x: 0, scroll: 0 })

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || (event.target as HTMLElement).closest('button, a')) return
    start.current = { x: event.clientX, scroll: event.currentTarget.scrollLeft }
    moved.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    const delta = event.clientX - start.current.x
    if (Math.abs(delta) > 5) moved.current = true
    if (moved.current) event.currentTarget.scrollLeft = start.current.scroll - delta
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    if (moved.current) {
      window.setTimeout(() => {
        moved.current = false
      }, 100)
    }
  }

  function onClickCapture(event: React.MouseEvent<HTMLDivElement>) {
    if (moved.current) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp, onClickCapture }
}

function WorkLightbox({ project, onClose }: { project: Project | null; onClose: () => void }) {
  useEffect(() => {
    if (!project) return
    lockScroll()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      unlockScroll()
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [project, onClose])

  const index = project ? projects.indexOf(project) : 0

  return (
    <AnimatePresence>
      {project && (
        <motion.div key={project.title} className="lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button className="lightbox__backdrop" type="button" onClick={onClose} aria-label="Close project details" />
          <motion.div
            className="lightbox__panel work-case"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            initial={{ y: 26, scale: 0.985 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 16, scale: 0.985 }}
            transition={{ duration: 0.26, ease: 'easeOut' }}
          >
            <button className="lightbox__close" type="button" onClick={onClose} aria-label="Close project" autoFocus>
              <X size={18} aria-hidden="true" />
            </button>
            <div className="work-case__screen">
              <div className="work-still" aria-hidden="true">
                <span className="work-still__index">
                  {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
                </span>
                <strong className="work-still__word">{project.title}</strong>
                <span className="work-still__meta">SELECTED MOTION / {project.category.toUpperCase()}</span>
              </div>
            </div>
            <div className="lightbox__info">
              <span className="kicker">
                {project.category} / {project.year}
              </span>
              <h2 id="lightbox-title" className="display-lg">
                {project.title}
                <span className="dot">.</span>
              </h2>
              <p className="lightbox__note">{project.note}</p>
              <div className="tags">
                <span>Motion</span>
                <span>{project.category}</span>
                <span>{project.year}</span>
              </div>
              <a href="#contact" className="btn btn--solid" onClick={onClose}>
                START SOMETHING <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function ProjectCard({ project, index, videoSrc, onOpen }: { project: Project; index: number; videoSrc: string; onOpen: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const manuallyControlled = useRef(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const [hasVideoThumbnail, setHasVideoThumbnail] = useState(false)

  function seekToThumbnail(video: HTMLVideoElement) {
    if (!Number.isFinite(video.duration) || video.duration <= 0) return
    video.currentTime = Math.min(1.2, Math.max(0, video.duration - 0.25))
  }

  function markThumbnailReady() {
    const video = videoRef.current
    if (!video || video.seeking || !Number.isFinite(video.duration)) return
    if (video.currentTime >= Math.min(1.2, Math.max(0, video.duration - 0.25)) - 0.05) {
      setHasVideoThumbnail(true)
    }
  }

  useEffect(() => {
    const video = videoRef.current
    if (video && video.readyState >= HTMLMediaElement.HAVE_METADATA) seekToThumbnail(video)
  }, [index])

  async function startVideo(withSound: boolean) {
    const video = videoRef.current
    if (!video) return
    manuallyControlled.current = withSound
    video.muted = !withSound
    setIsMuted(!withSound)
    try {
      await video.play()
    } catch {
      video.muted = true
      setIsMuted(true)
      manuallyControlled.current = false
    }
  }

  function pauseVideo() {
    const video = videoRef.current
    if (!video) return
    video.pause()
    video.muted = true
    setIsMuted(true)
    manuallyControlled.current = false
  }

  function handleMediaClick() {
    if (!isPlaying) {
      void startVideo(true)
      return
    }
    if (videoRef.current?.muted) {
      videoRef.current.muted = false
      setIsMuted(false)
      manuallyControlled.current = true
      return
    }
    pauseVideo()
  }

  function togglePlayback(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation()
    if (isPlaying) pauseVideo()
    else void startVideo(true)
  }

  function toggleSound(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation()
    const video = videoRef.current
    if (!video) return
    if (!isPlaying) {
      void startVideo(true)
      return
    }
    video.muted = !video.muted
    setIsMuted(video.muted)
    manuallyControlled.current = true
  }

  function handlePointerEnter(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'touch' && !manuallyControlled.current) void startVideo(false)
  }

  function handlePointerLeave() {
    if (!manuallyControlled.current) {
      videoRef.current?.pause()
      if (videoRef.current) {
        videoRef.current.muted = true
        seekToThumbnail(videoRef.current)
      }
      setIsMuted(true)
    }
  }

  return (
    <motion.article
      className="reel-card"
      initial={revealProps.initial}
      whileInView={revealProps.whileInView}
      viewport={revealProps.viewport}
      transition={{ ...revealProps.transition, delay: Math.min(index * 0.045, 0.4) }}
    >
      <div className={`reel-card__media ${isPlaying ? 'is-playing' : ''} ${hasVideoThumbnail ? 'has-video-thumbnail' : ''}`} onPointerEnter={handlePointerEnter} onPointerLeave={handlePointerLeave}>
        <video
          ref={videoRef}
          className="reel-card__video"
          src={videoSrc}
          muted={isMuted}
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onClick={handleMediaClick}
          onLoadedMetadata={() => {
            const video = videoRef.current
            if (video) seekToThumbnail(video)
          }}
          onLoadedData={markThumbnailReady}
          onSeeked={markThumbnailReady}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onError={() => setIsPlaying(false)}
        />
        <span className="reel-card__badge">
          MOTION <i aria-hidden="true" /> {String(index + 1).padStart(2, '0')}
        </span>
        <div className="reel-card__bar">
          <button
            className="reel-card__ctrl"
            type="button"
            onClick={togglePlayback}
            aria-label={isPlaying ? `Pause ${project.title} video` : `Play ${project.title} video with sound`}
            title={isPlaying ? 'Pause video' : 'Play video with sound'}
          >
            {isPlaying ? <Pause size={14} fill="currentColor" aria-hidden="true" /> : <Play size={14} fill="currentColor" aria-hidden="true" />}
          </button>
          <span className="reel-card__status" aria-live="polite">
            {isPlaying ? (isMuted ? 'PLAYING · MUTED' : 'PLAYING · SOUND ON') : 'HOVER TO PREVIEW · CLICK FOR SOUND'}
          </span>
          <button
            className="reel-card__ctrl"
            type="button"
            onClick={toggleSound}
            aria-label={isMuted ? `Turn on sound for ${project.title} video` : `Mute ${project.title} video`}
            title={isMuted ? 'Turn sound on' : 'Mute video'}
          >
            {isMuted ? <VolumeX size={14} aria-hidden="true" /> : <Volume2 size={14} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <button className="reel-card__meta" type="button" onClick={onOpen} aria-label={`View project details for ${project.title}`}>
        <span className="reel-card__meta-copy">
          <strong>{project.title}</strong>
          <em>
            {project.category} / {project.year}
          </em>
        </span>
        <span className="reel-card__cta">
          CASE STUDY <ArrowUpRight size={14} aria-hidden="true" />
        </span>
      </button>
    </motion.article>
  )
}

export function MotionReel() {
  const track = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState<Project | null>(null)
  const closeSelected = useCallback(() => setSelected(null), [])
  const dragHandlers = useDragToScroll()
  const scroll = (direction: number) => track.current?.scrollBy({ left: direction * (track.current.clientWidth * 0.72), behavior: 'smooth' })

  return (
    <>
      <section className="section reel-section" id="reel" aria-labelledby="reel-title">
        <div className="wrap section-head">
          <div className="section-head__title">
            <span className="kicker">02 / THE REEL</span>
            <RevealLines
              as="h2"
              id="reel-title"
              className="display-xl"
              lines={[<>SELECTED MOTION<span className="dot">.</span></>]}
            />
          </div>
          <div className="section-head__aside">
            <RevealWords
              as="p"
              className="section-side-note"
              text="Hover a clip to preview it, click for sound, and open any card for the full writeup."
              delay={0.12}
            />
            <CarouselControls label="motion clips" onPrevious={() => scroll(-1)} onNext={() => scroll(1)} />
          </div>
        </div>
        <div className="reel-rail" ref={track} {...dragHandlers} aria-label="Selected motion clips. Drag or use the arrow controls to browse.">
          {projects.map((project, index) => (
            <ProjectCard key={project.title} project={project} index={index} videoSrc={projectVideos[index]} onOpen={() => setSelected(project)} />
          ))}
        </div>
        <div className="wrap reel-foot">
          <span>{String(projects.length).padStart(2, '0')} CLIPS / 2024 — 2026</span>
          <span>
            A SELECTION FROM THE STUDIO <i>DRAG TO EXPLORE ↔</i>
          </span>
        </div>
        <WorkLightbox project={selected} onClose={closeSelected} />
      </section>
    </>
  )
}
