'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useMotionValueEvent, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Check, Plus, Send } from 'lucide-react'
import { CONTACT_EMAIL } from './chrome'
import { RevealLines, RevealWords } from './reveal-text'

const revealProps = {
  initial: { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.14 },
  transition: { duration: 0.68, ease: 'easeOut' as const },
}

const studioStats = [
  { value: '30+', label: 'Launches delivered' },
  { value: '05+', label: 'Years in the craft' },
  { value: '70%', label: 'More time in view', tone: 'hot' },
  { value: '27', label: 'Clients won', tone: 'cool' },
]

export function StudioBand() {
  return (
    <section className="section section--alt studio-section" id="about" aria-labelledby="about-title">
      <div className="wrap">
        <div className="studio">
          <div className="studio__intro">
            <span className="kicker">03 / THE STUDIO</span>
            <RevealLines
              as="h2"
              id="about-title"
              className="display-lg"
              lines={[<>PRECISION IN</>, <>EVERY FRAME<span className="dot">.</span></>]}
            />
          </div>
          <div className="studio__body">
            <RevealWords
              as="p"
              className="studio__lede"
              text="Mr. P Studio is the independent practice of Ignatius Prudence, a developer, motion designer and growth partner for ambitious founders and brands. Every pixel is graded for depth, contrast, and kinetic clarity, so the work doesn't just launch. It lands."
              delay={0.1}
              stagger={0.028}
            />
            <motion.dl
              className="stats"
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65, ease: 'easeOut', delay: 0.15 }}
            >
              {studioStats.map((stat) => (
                <div key={stat.label}>
                  <dt className={stat.tone === 'hot' ? 'stats__hot' : stat.tone === 'cool' ? 'stats__cool' : undefined}>{stat.value}</dt>
                  <dd>{stat.label}</dd>
                </div>
              ))}
            </motion.dl>
          </div>
        </div>
      </div>
    </section>
  )
}

const capabilities = [
  { number: '01', title: 'Development', eyebrow: 'IDEAS INTO INTERFACES', copy: 'Websites and products that feel good to use and hold up when real traffic shows up.', bullets: ['Online stores that actually sell', 'Websites and web apps, built to last'], stat: 30, suffix: '+', label: 'LAUNCHES DELIVERED' },
  { number: '02', title: 'Motion design', eyebrow: 'A LITTLE MORE LIFE', copy: 'Distinctive movement that turns good design into something people remember.', bullets: ['Brand & campaign animation', 'Social content that stops the scroll', 'Product explainers & loops'], stat: 70, suffix: '%', label: 'MORE TIME IN VIEW' },
  { number: '03', title: 'Business development', eyebrow: 'MOMENTUM THAT ADDS UP', copy: 'Clearer positioning and the right partnerships to turn potential into progress.', bullets: ['Go-to-market strategy', 'Partnership and outreach', 'Sales deck & storytelling'], stat: 27, suffix: '', label: 'CLIENTS WON' },
]

function CountUp({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -60px 0px' })
  const spring = useSpring(0, { stiffness: 65, damping: 18, mass: 0.8 })
  const rounded = useTransform(spring, (latest) => Math.round(latest))
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    if (inView) spring.set(value)
  }, [inView, spring, value])
  useMotionValueEvent(rounded, 'change', (latest) => setDisplay(latest))
  return (
    <span ref={ref} aria-label={`${value}${suffix}`}>
      {display}
      {suffix}
    </span>
  )
}

export function SkillsSection() {
  return (
    <section className="section cap-section" id="services" aria-labelledby="skills-title">
      <div className="wrap">
        <div className="cap-head">
          <div>
            <span className="kicker">04 / CAPABILITIES</span>
            <RevealLines
              as="h2"
              id="skills-title"
              className="display-xl"
              lines={[<>THREE TOOLS.</>, <><em>ONE TOOLBOX.</em></>]}
            />
          </div>
          <RevealWords
            as="p"
            className="section-lede cap-head__copy"
            text="Hire me for one thing or all three. Most clients start with one and end up needing the rest, because it all works better together."
            delay={0.15}
            stagger={0.028}
          />
        </div>
        <div className="cap-grid">
          {capabilities.map((skill) => (
            <motion.article className="cap-card" key={skill.number} initial={revealProps.initial} whileInView={revealProps.whileInView} viewport={revealProps.viewport} transition={{ ...revealProps.transition, delay: Number(skill.number) * 0.08 }}>
              <span className="cap-card__num">{skill.number} /</span>
              <span className="cap-card__eyebrow">{skill.eyebrow}</span>
              <h3>{skill.title}</h3>
              <p className="cap-card__copy">{skill.copy}</p>
              <ul>
                {skill.bullets.map((bullet) => (
                  <li key={bullet}>
                    <Check size={13} aria-hidden="true" />
                    {bullet}
                  </li>
                ))}
              </ul>
              <div className="cap-card__stat">
                <b>
                  <CountUp value={skill.stat} suffix={skill.suffix} />
                </b>
                <span>{skill.label}</span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

const steps = ['Idea', 'Build', 'Animate', 'Grow']
const testimonials = [
  { quote: 'our sign-ups doubled after the redesign', name: 'Maya R.', role: 'FOUNDER' },
  { quote: 'I love how engaging and visually pleasing it is, people keep asking who built it for me, lol', name: 'Jordan P.', role: 'CREATIVE DIRECTOR' },
  { quote: 'The rare kind of collaborator who can see the big picture and nail the tiny details.', name: 'Sam L.', role: 'VP OF GROWTH' },
]

export function ProcessAndTestimonials() {
  return (
    <>
      <section className="section section--alt process-section" id="process" aria-labelledby="process-title">
        <div className="wrap">
          <div className="process-head">
            <span className="kicker">05 / HOW IT RUNS</span>
            <RevealLines
              as="h2"
              id="process-title"
              className="display-xl"
              lines={[<>A GOOD IDEA</>, <>GETS <em>AROUND.</em></>]}
            />
            <RevealWords
              as="p"
              className="section-lede"
              text="From the first napkin sketch to the last little detail."
              delay={0.15}
              stagger={0.03}
            />
          </div>
          <ol className="process-steps">
            {steps.map((step, index) => (
              <motion.li className="process-step" key={step} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6, ease: 'easeOut', delay: index * 0.08 }}>
                <span className="process-step__num">0{index + 1}</span>
                <b>{step}</b>
                {index < steps.length - 1 && <ArrowRight className="process-step__arrow" size={18} aria-hidden="true" />}
              </motion.li>
            ))}
          </ol>
        </div>
      </section>
      <section className="section voices-section" aria-labelledby="testimonial-title">
        <div className="wrap">
          <div className="voices-head">
            <div>
              <span className="kicker">06 / NICE THINGS PEOPLE SAID</span>
              <RevealLines
                as="h2"
                id="testimonial-title"
                className="display-xl"
                lines={[<>THEY GET IT<span className="dot">.</span></>]}
              />
            </div>
            <span className="quote-mark" aria-hidden="true">
              &ldquo;
            </span>
          </div>
          <div className="voices-grid">
            {testimonials.map((item, index) => (
              <motion.article className="voice-card" key={item.name} initial={revealProps.initial} whileInView={revealProps.whileInView} viewport={revealProps.viewport} transition={{ ...revealProps.transition, delay: index * 0.09 }}>
                <span className="voice-card__num">0{index + 1}</span>
                <p>&ldquo;{item.quote}&rdquo;</p>
                <div className="voice-card__by">
                  <span className="voice-card__name">{item.name}</span>
                  <span className="voice-card__role">{item.role}</span>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

const faqs = [
  { question: 'Can I hire you for just one thing?', answer: 'Absolutely. Plenty of clients only need a website or an animation. If you need more later, I’m already up to speed.' },
  { question: 'How do you approach pricing?', answer: 'I quote a fixed price per project after we talk, so you know the full cost upfront with no surprise invoices. For ongoing work, I offer a monthly retainer.' },
  { question: 'What tools do you use?', answer: 'The right tools for the job: Code: [Next.js, React, Tailwind]. Motion: [After Effects, Blender, Figma]. Business: [your CRM and outreach tools]. I pick the right tool for the job, not the other way around.' },
  { question: 'Are you taking on new projects?', answer: 'Yes, I have room for new projects. If your deadline is tight, tell me early, and we’ll work out what’s possible.' },
]

function FAQSection() {
  return (
    <section className="section faq-section" id="faq" aria-labelledby="faq-title">
      <div className="wrap faq">
        <div className="faq__intro">
          <span className="kicker">07 / FAIR QUESTIONS</span>
          <RevealLines as="h2" id="faq-title" className="display-xl" lines={[<>GOOD TO</>, <><em>KNOW.</em></>]} />
          <RevealWords
            as="p"
            text="Wondering about something? Here are a few quick answers."
            delay={0.12}
            stagger={0.03}
          />
          <a className="text-link" href="#contact">
            Still curious? Ask me <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
        <div className="faq-list">
          {faqs.map((faq, index) => (
            <motion.details className="faq-item" key={faq.question} open={index === 0} initial={revealProps.initial} whileInView={revealProps.whileInView} viewport={revealProps.viewport} transition={{ ...revealProps.transition, delay: index * 0.06 }}>
              <summary>
                <span className="faq-item__num" aria-hidden="true">
                  0{index + 1}
                </span>
                <span className="faq-item__q">{faq.question}</span>
                <Plus size={18} className="faq-item__icon" aria-hidden="true" />
              </summary>
              <p>{faq.answer}</p>
            </motion.details>
          ))}
        </div>
      </div>
    </section>
  )
}

function ContactForm() {
  const [submitted, setSubmitted] = useState(false)
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const subject = encodeURIComponent(`Project hello from ${data.get('name')}`)
    const body = encodeURIComponent(`Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`)
    setSubmitted(true)
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`
  }

  return (
    <motion.form className="contact-form" onSubmit={handleSubmit} {...revealProps}>
      <div className="form-field-row">
        <label className="field">
          <span>YOUR NAME</span>
          <input name="name" type="text" autoComplete="name" placeholder="What should I call you?" required />
        </label>
        <label className="field">
          <span>YOUR EMAIL</span>
          <input name="email" type="email" autoComplete="email" placeholder="you@somewhere.com" required />
        </label>
      </div>
      <label className="field form-message">
        <span>A LITTLE ABOUT THE PROJECT</span>
        <textarea name="message" rows={4} placeholder="The big idea, the small details, the things you are figuring out..." required />
      </label>
      <div className="form-actions">
        <button type="submit" className="btn btn--solid">
          {submitted ? 'EMAIL DRAFT OPENED' : 'SEND A LITTLE HELLO'} <Send size={14} aria-hidden="true" />
        </button>
        <span>{submitted ? 'Your email app should have a new draft ready.' : 'NO BIG FORMALITIES. JUST SAY HI.'}</span>
      </div>
    </motion.form>
  )
}

export function FAQAndContact() {
  return (
    <>
      <FAQSection />
      <section className="section section--alt contact-section" id="contact" aria-labelledby="contact-title">
        <div className="wrap contact">
          <div className="contact__copy">
            <span className="kicker">08 / YOUR MOVE</span>
            <RevealLines as="h2" id="contact-title" className="display-xl" lines={[<>GOT A GOOD</>, <><em>ONE?</em></>]} />
            <RevealWords
              as="p"
              className="section-lede"
              text="That idea you keep coming back to? Let's give it somewhere to go."
              delay={0.15}
              stagger={0.03}
            />
            <a className="contact__email" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL} <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  )
}
