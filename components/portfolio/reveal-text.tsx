'use client'

import { Fragment, createElement, type ElementType, type ReactNode } from 'react'
import { motion, type Variants } from 'framer-motion'

const EASE = [0.16, 1, 0.3, 1] as const

type RevealLinesProps = {
  as?: ElementType
  id?: string
  className?: string
  lines: ReactNode[]
  delay?: number
  stagger?: number
  once?: boolean
  amount?: number
}

const lineVariants: Variants = {
  hidden: { y: '112%', rotate: 1.2 },
  visible: { y: '0%', rotate: 0, transition: { duration: 0.9, ease: EASE } },
}

export function RevealLines({
  as = 'h2',
  id,
  className,
  lines,
  delay = 0,
  stagger = 0.09,
  once = true,
  amount = 0.4,
}: RevealLinesProps) {
  return createElement(
    as,
    { id, className: `reveal-lines${className ? ` ${className}` : ''}` },
    <motion.span
      className="reveal-lines__inner"
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {lines.map((line, index) => (
        <span className="reveal-line" key={index}>
          <motion.span className="reveal-line__inner" variants={lineVariants}>
            {line}
          </motion.span>
        </span>
      ))}
    </motion.span>,
  )
}

type RevealWordsProps = {
  as?: ElementType
  id?: string
  className?: string
  text: string
  delay?: number
  stagger?: number
  once?: boolean
  amount?: number
  accent?: string[]
}

const wordVariants: Variants = {
  hidden: { y: '110%', opacity: 0 },
  visible: { y: '0%', opacity: 1, transition: { duration: 0.65, ease: EASE } },
}

export function RevealWords({
  as = 'p',
  id,
  className,
  text,
  delay = 0,
  stagger = 0.035,
  once = true,
  amount = 0.35,
  accent = [],
}: RevealWordsProps) {
  const words = text.split(/\s+/).filter(Boolean)
  const accentWords = new Set(accent.map((word) => word.toLowerCase()))

  return createElement(
    as,
    { id, className: `reveal-words${className ? ` ${className}` : ''}` },
    <motion.span
      className="reveal-words__inner"
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span className="reveal-word">
            <motion.span
              className={`reveal-word__inner${accentWords.has(word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')) ? ' is-accent' : ''}`}
              variants={wordVariants}
            >
              {word}
            </motion.span>
          </span>
          {index < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </motion.span>,
  )
}
