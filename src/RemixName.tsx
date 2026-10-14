import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

const words = ['Archie', 'Auburn']
const variants = ['ribbon', 'doodle', 'editorial', 'groove', 'sticker', 'candy'] as const
const colors = ['#e65236', '#6560da', '#d04887', '#238966', '#347bc4', '#cf7b17']
const finePointer = '(hover: hover) and (pointer: fine)'
type Remix = {
  style: (typeof variants)[number]
  color: string
  rotation: number
  lift: number
  key: number
}

export function RemixName({ paused }: { paused: boolean }) {
  const [letters, setLetters] = useState<Record<number, Remix | undefined>>({})
  const [fontsReady, setFontsReady] = useState(false)
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())
  const sequence = useRef(0)
  const pointerType = useRef('mouse')
  const hovered = useRef(new Set<number>())
  const drag = useRef<{ pointerId: number; x: number; y: number; sampleX: number; sampleY: number; moved: boolean; letter: number | null } | null>(null)
  const stopDrag = useRef<(() => void) | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const ignoreClickUntil = useRef(0)
  const lastInteraction = useRef(0)
  const lastAmbient = useRef(-1)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    // Warm the alternate faces before a first hover so the glyph doesn't change twice.
    let mounted = true
    void Promise.all(['Pacifico', 'Rubik Doodle Shadow', 'DM Serif Display', 'Bungee Shade']
      .map((family) => document.fonts.load(`64px "${family}"`, 'ArchieAuburn')))
      .then(() => { if (mounted) setFontsReady(true) })
      .catch(() => {})
    const pending = timers.current
    return () => {
      mounted = false
      stopDrag.current?.()
      for (const timer of pending.values()) clearTimeout(timer)
    }
  }, [])

  const restore = useCallback((index: number, delay: number) => {
    clearTimeout(timers.current.get(index))
    timers.current.set(index, setTimeout(() => {
      setLetters((current) => ({ ...current, [index]: undefined }))
      timers.current.delete(index)
    }, delay))
  }, [])

  const remix = useCallback((index: number, duration?: number) => {
    clearTimeout(timers.current.get(index))
    timers.current.delete(index)
    const key = ++sequence.current
    setLetters((current) => {
      const available = fontsReady ? variants : variants.filter((style) => style === 'sticker' || style === 'candy')
      const choices = available.filter((style) => style !== current[index]?.style)
      return {
        ...current,
        [index]: {
          style: choices[Math.floor(Math.random() * choices.length)],
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * 18 - 9,
          lift: Math.random() < 0.72 ? 1 : -1,
          key,
        },
      }
    })
    if (duration) restore(index, duration)
  }, [fontsReady, restore])

  const letterFromPoint = useCallback((x: number, y: number) => {
    const nodes = buttonRef.current?.querySelectorAll<HTMLElement>('[data-letter]')
    if (!nodes) return null
    let nearest: number | null = null
    let nearestDistance = 36
    for (const node of nodes) {
      const rect = node.getBoundingClientRect()
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return Number(node.dataset.letter)
      const closestX = Math.max(rect.left, Math.min(x, rect.right))
      const closestY = Math.max(rect.top, Math.min(y, rect.bottom))
      const distance = Math.hypot(x - closestX, y - closestY)
      if (distance < nearestDistance) {
        nearestDistance = distance
        nearest = Number(node.dataset.letter)
      }
    }
    return nearest
  }, [])

  const scrub = useCallback((index: number | null) => {
    const state = drag.current
    if (!state || index === state.letter) return
    if (state.letter != null) {
      hovered.current.delete(state.letter)
      restore(state.letter, 800)
    }
    state.letter = index
    if (index == null) return
    hovered.current.add(index)
    lastInteraction.current = performance.now()
    remix(index)
  }, [remix, restore])

  const track = useCallback((x: number, y: number) => {
    const state = drag.current
    if (!state) return
    if (!state.moved) {
      const dx = x - state.x
      const dy = y - state.y
      if (dx * dx + dy * dy < 100) return
      state.moved = true
    }
    const x0 = state.sampleX
    const y0 = state.sampleY
    const steps = Math.max(1, Math.ceil(Math.hypot(x - x0, y - y0) / 10))
    for (let step = 1; step <= steps; step++) {
      scrub(letterFromPoint(x0 + (x - x0) * step / steps, y0 + (y - y0) * step / steps))
    }
    state.sampleX = x
    state.sampleY = y
  }, [letterFromPoint, scrub])

  useEffect(() => {
    if (paused || reducedMotion) return
    let next: ReturnType<typeof setTimeout>
    function schedule(first = false) {
      const gap = first
        ? 1100 + Math.random() * 1700
        : Math.random() < 0.16
          ? 900 + Math.random() * 800
          : 2400 + Math.random() * 6200
      next = setTimeout(() => {
        if (!document.hidden && performance.now() - lastInteraction.current > 1600) {
          const candidates = Array.from({ length: 12 }, (_, i) => i)
            .filter((i) => !hovered.current.has(i) && !timers.current.has(i) && Math.abs(i - lastAmbient.current) > 1)
          const count = Math.random() < 0.2 && candidates.length > 3 ? 2 : 1
          for (let i = 0; i < count && candidates.length; i++) {
            const pick = Math.floor(Math.random() * candidates.length)
            const index = candidates.splice(pick, 1)[0]
            remix(index, 2100 + Math.random() * 2400)
            lastAmbient.current = index
            for (let slot = candidates.length - 1; slot >= 0; slot--) {
              if (Math.abs(candidates[slot] - index) <= 1) candidates.splice(slot, 1)
            }
          }
        }
        schedule()
      }, gap)
    }
    function onVisibilityChange() {
      clearTimeout(next)
      if (!document.hidden) schedule(true)
    }
    if (!document.hidden) schedule(true)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      clearTimeout(next)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [paused, reducedMotion, remix])

  useEffect(() => {
    const node = buttonRef.current
    if (!node) return
    const point = (touch: Touch) => ({ x: touch.clientX, y: touch.clientY })
    const onStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return
      event.preventDefault()
      pointerType.current = 'touch'
      stopDrag.current?.()
      const { x, y } = point(event.touches[0])
      const state = { pointerId: event.touches[0].identifier, x, y, sampleX: x, sampleY: y, moved: false, letter: null as number | null }
      drag.current = state
      const finish = (cancel: boolean) => {
        if (drag.current !== state) return
        const moved = state.moved
        drag.current = null
        if (stopDrag.current === finish) stopDrag.current = null
        if (moved && state.letter != null) {
          hovered.current.delete(state.letter)
          restore(state.letter, 800)
        } else if (!moved && !cancel) {
          const index = letterFromPoint(state.x, state.y)
          if (index != null) {
            lastInteraction.current = performance.now()
            remix(index, 3500)
          }
        }
        ignoreClickUntil.current = performance.now() + 700
      }
      const onMove = (move: TouchEvent) => {
        const touch = Array.from(move.touches).find((item) => item.identifier === state.pointerId)
        if (!touch || drag.current !== state) return
        move.preventDefault()
        track(touch.clientX, touch.clientY)
      }
      const clear = () => {
        node.removeEventListener('touchmove', onMove)
        node.removeEventListener('touchend', onEnd)
        node.removeEventListener('touchcancel', onCancel)
      }
      const onEnd = (end: TouchEvent) => {
        if (!Array.from(end.changedTouches).some((item) => item.identifier === state.pointerId)) return
        end.preventDefault()
        clear()
        finish(false)
      }
      const onCancel = (end: TouchEvent) => {
        if (!Array.from(end.changedTouches).some((item) => item.identifier === state.pointerId)) return
        clear()
        finish(true)
      }
      stopDrag.current = () => {
        clear()
        finish(true)
      }
      node.addEventListener('touchmove', onMove, { passive: false })
      node.addEventListener('touchend', onEnd)
      node.addEventListener('touchcancel', onCancel)
    }
    node.addEventListener('touchstart', onStart, { passive: false })
    return () => {
      node.removeEventListener('touchstart', onStart)
      stopDrag.current?.()
    }
  }, [letterFromPoint, remix, restore, track])

  return (
    <h1 className="name" aria-label="Archie Auburn">
      <button
        ref={buttonRef}
        className="name-button"
        aria-label="Archie Auburn. Play with the letters."
        onPointerDown={(event) => {
          pointerType.current = event.pointerType
          if (event.pointerType === 'touch') return
          if (event.pointerType === 'mouse' && window.matchMedia(finePointer).matches) return
          stopDrag.current?.()
          const state = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, sampleX: event.clientX, sampleY: event.clientY, moved: false, letter: null as number | null }
          drag.current = state
          try { event.currentTarget.setPointerCapture(event.pointerId) } catch { /* The pointer can already be gone. */ }
          const onMove = (move: PointerEvent) => {
            if (move.pointerId !== state.pointerId || drag.current !== state) return
            track(move.clientX, move.clientY)
          }
          const detach = (cancel: boolean) => {
            window.removeEventListener('pointermove', onMove)
            window.removeEventListener('pointerup', onUp)
            window.removeEventListener('pointercancel', onCancel)
            if (drag.current === state) drag.current = null
            if (stopDrag.current === stop) stopDrag.current = null
            if (state.moved && state.letter != null) {
              hovered.current.delete(state.letter)
              restore(state.letter, 800)
            } else if (!state.moved && !cancel) {
              const index = letterFromPoint(state.x, state.y)
              if (index != null) {
                lastInteraction.current = performance.now()
                remix(index, 3500)
              }
            }
            ignoreClickUntil.current = performance.now() + 700
          }
          const onUp = (end: PointerEvent) => {
            if (end.pointerId !== state.pointerId) return
            detach(false)
          }
          const onCancel = (end: PointerEvent) => {
            if (end.pointerId !== state.pointerId) return
            detach(true)
          }
          const stop = () => detach(true)
          stopDrag.current = stop
          window.addEventListener('pointermove', onMove)
          window.addEventListener('pointerup', onUp)
          window.addEventListener('pointercancel', onCancel)
        }}
        onClick={(event) => {
          if (performance.now() < ignoreClickUntil.current) return
          if (event.detail === 0) {
            lastInteraction.current = performance.now()
            remix(Math.floor(Math.random() * 12), 3500)
            return
          }
          if (pointerType.current === 'mouse' && window.matchMedia(finePointer).matches) return
          const target = (event.target as HTMLElement).closest<HTMLElement>('[data-letter]')
          if (target) {
            lastInteraction.current = performance.now()
            remix(Number(target.dataset.letter), 3500)
          }
        }}
      >
        {words.map((word, wordIndex) => (
          <span className="name-word" key={word} aria-hidden="true">
            {Array.from(word).map((letter, letterIndex) => {
              const index = (wordIndex ? 6 : 0) + letterIndex
              const selected = letters[index]
              return (
                <span
                  className="remix-letter"
                  data-letter={index}
                  key={index}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse' && window.matchMedia(finePointer).matches) {
                      hovered.current.add(index)
                      lastInteraction.current = performance.now()
                      remix(index)
                    }
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType === 'mouse') {
                      hovered.current.delete(index)
                      restore(index, 800)
                    }
                  }}
                >
                  <span className="letter-measure">{letter}</span>
                  <span className={`letter-rest${selected ? ' letter-rest--hidden' : ''}`}>{letter}</span>
                  <AnimatePresence initial={false}>
                    {selected && (
                      <motion.span
                        key={selected.key}
                        className={`letter-art letter-art--${selected.style}`}
                        style={{ color: selected.color }}
                        initial={{
                          opacity: 0,
                          y: reducedMotion ? 0 : `${selected.lift * 26}%`,
                          scale: reducedMotion ? 1 : 0.8,
                          rotate: reducedMotion ? 0 : selected.rotation - selected.lift * 6,
                        }}
                        animate={{ opacity: 1, y: 0, scale: 1, rotate: selected.rotation }}
                        exit={{
                          opacity: 0,
                          y: reducedMotion ? 0 : `${selected.lift * -20}%`,
                          scale: reducedMotion ? 1 : 1.08,
                          transition: { duration: reducedMotion ? 0 : 0.22, ease: [0.4, 0, 1, 1] },
                        }}
                        transition={{
                          type: 'spring',
                          duration: reducedMotion ? 0 : 0.52,
                          bounce: 0.28,
                          opacity: { duration: reducedMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] },
                        }}
                      >{letter}</motion.span>
                    )}
                  </AnimatePresence>
                </span>
              )
            })}
          </span>
        ))}
      </button>
    </h1>
  )
}
