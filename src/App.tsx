import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useReducedMotion } from 'motion/react'
import { Alignment, Fit, Layout, useRive, useStateMachineInput } from '@rive-app/react-webgl2'
import { RemixName } from './RemixName'
import { socials } from './socials'
import type { Social } from './socials'
import { useGyroTilt } from './useGyroTilt'

const spring = { type: 'spring', stiffness: 360, damping: 26, mass: 0.85 } as const

function Portrait({ modalOpen }: { modalOpen: boolean }) {
  const reducedMotion = useReducedMotion()
  const { rive, setCanvasRef, setContainerRef } = useRive({
    src: '/tilting_guy.riv',
    stateMachines: 'State Machine 1',
    autoplay: !reducedMotion,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.BottomCenter }),
  })
  const tiltX = useStateMachineInput(rive, 'State Machine 1', 'tiltX', 0)
  const { needsTap, enableTilt } = useGyroTilt(reducedMotion ? null : tiltX)

  useEffect(() => {
    if (reducedMotion) rive?.pause()
    else rive?.play()
  }, [rive, reducedMotion])

  return (
    <div className="rive-stage" inert={modalOpen}>
      <div className="rive-frame" ref={setContainerRef}>
        <canvas ref={setCanvasRef} role="img" aria-label="A smiling, hand-drawn Archie with a yellow flower in his hair" />
      </div>
      {needsTap && !reducedMotion && (
        <button className="tilt-enable" onClick={enableTilt}>
          Give me a little tilt <span aria-hidden="true">↔</span>
        </button>
      )}
    </div>
  )
}

function FollowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9" cy="8" r="3.15" stroke="currentColor" strokeWidth="2" />
      <path d="M3.2 18.6c.7-2.9 3-4.4 5.8-4.4s5.1 1.5 5.8 4.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M17.4 8.2v5.6M14.6 11h5.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function App() {
  const [active, setActive] = useState<Social | null>(null)
  const [keyboardAction, setKeyboardAction] = useState(false)
  const reducedMotion = useReducedMotion()
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({})
  const closeButton = useRef<HTMLButtonElement>(null)
  const previous = useRef<string | null>(null)
  const instant = reducedMotion || keyboardAction
  const transition = instant ? { duration: 0 } : spring

  useEffect(() => {
    if (active) {
      previous.current = active.id
      closeButton.current?.focus({ preventScroll: true })
    } else if (previous.current) {
      triggers.current[previous.current]?.focus({ preventScroll: true })
      previous.current = null
    }
  }, [active])

  function close(fromKeyboard = false) {
    setKeyboardAction(fromKeyboard)
    setActive(null)
  }

  function handleDialogKeys(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
    }
    if (event.key === 'Tab') {
      const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button, a[href]'))
      const first = controls[0]
      const last = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="app">
        <LayoutGroup id="bio-links">
          <section className="bio-area" aria-label="About Archie and social links">
            <motion.div
              className="bio-overview"
              inert={!!active}
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: active ? 0.12 : 1, y: 0 }}
              transition={{ duration: instant ? 0 : 0.22 }}
            >
              <div className="intro">
                <RemixName paused={!!active} />
              </div>
              <nav className="social-grid" aria-label="Social profiles">
                {socials.map((social) => (
                  <motion.button
                    key={social.id}
                    ref={(node) => { triggers.current[social.id] = node }}
                    className={`social-button social-button--${social.id}`}
                    onClick={(event) => {
                      setKeyboardAction(event.detail === 0)
                      setActive(social)
                    }}
                    aria-label={`More about ${social.name}`}
                    aria-expanded={active?.id === social.id}
                    aria-haspopup="dialog"
                    whileTap={reducedMotion ? undefined : { scale: 0.96, y: 1 }}
                  >
                    <motion.span
                      className="social-surface"
                      layoutId={`box-${social.id}`}
                      style={{ borderRadius: 18 }}
                      transition={transition}
                    />
                    <span className="social-label"><social.icon aria-hidden="true" /><span>{social.name}</span></span>
                  </motion.button>
                ))}
              </nav>
            </motion.div>
            <AnimatePresence>
              {active && (
                <>
                  <div key="backdrop" className="panel-backdrop" aria-hidden="true" onClick={() => close()} />
                  <motion.section
                    key={active.id}
                    className="social-panel"
                    layoutId={`box-${active.id}`}
                    style={{ borderRadius: 24 }}
                    transition={transition}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="social-title"
                    aria-describedby="social-stats"
                    onKeyDown={handleDialogKeys}
                  >
                    <motion.div
                      className="panel-content"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: instant ? 0 : 0.08 } }}
                      transition={{ duration: instant ? 0 : 0.18, delay: instant ? 0 : 0.1 }}
                    >
                      <div className="profile-head">
                        <motion.div
                          className="profile-tile"
                          initial={instant ? false : { opacity: 0, scale: 0.72, rotate: -14 }}
                          animate={{ opacity: 1, scale: 1, rotate: 0 }}
                          transition={instant ? { duration: 0 } : { type: 'spring', duration: 0.5, bounce: 0.34 }}
                          whileHover={reducedMotion ? undefined : { rotate: -8, scale: 1.05 }}
                        >
                          <img src={active.avatar} alt="" />
                        </motion.div>
                        <div className="profile-id">
                          <h2 id="social-title">{active.name}</h2>
                          <p className="profile-handle">{active.handle}</p>
                          <p className="profile-count" id="social-stats">
                            {active.stats.map((stat) => (
                              <span key={stat.label}><b>{stat.value}</b> {stat.label}</span>
                            ))}
                          </p>
                        </div>
                      </div>
                      <ul className="tag-row">
                        {active.tags.map((tag, index) => (
                          <motion.li
                            key={tag}
                            initial={instant ? false : { opacity: 0, y: 12, scale: 0.86, rotate: index % 2 ? 8 : -8 }}
                            animate={{ opacity: 1, y: 0, scale: 1, rotate: index % 2 ? 3 : -3 }}
                            transition={instant ? { duration: 0 } : { type: 'spring', stiffness: 460, damping: 18, delay: 0.08 + index * 0.06 }}
                            whileHover={reducedMotion ? undefined : { y: -4, rotate: 0, scale: 1.05 }}
                            whileTap={reducedMotion ? undefined : { scale: 0.94, y: 1 }}
                          >
                            #{tag}
                          </motion.li>
                        ))}
                      </ul>
                      <div className="profile-actions">
                        <motion.a
                          className="follow-button"
                          href={active.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          whileHover={reducedMotion ? undefined : { y: -2 }}
                          whileTap={reducedMotion ? undefined : { scale: 0.98, y: 1 }}
                        >
                          <FollowIcon />
                          Follow
                        </motion.a>
                        <button ref={closeButton} className="close-button" onClick={(event) => close(event.detail === 0)} aria-label="Close social profile">
                          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
                        </button>
                      </div>
                    </motion.div>
                  </motion.section>
                </>
              )}
            </AnimatePresence>
          </section>
        </LayoutGroup>
        <Portrait modalOpen={!!active} />
      </main>
    </MotionConfig>
  )
}

export default App
