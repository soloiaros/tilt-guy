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
  const drag = useRef<{ pointerId: number; x: number; y: number; moved: boolean; letter: number | null } | null>(null)
  const stopDrag = useRef<(() => void) | null>(null)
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
    const hit = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-letter]')
    if (!hit) return null
    const index = Number(hit.dataset.letter)
    return Number.isNaN(index) ? null : index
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

  return (
    <h1 className="name" aria-label="Archie Auburn">
      <button
        className="name-button"
        aria-label="Archie Auburn. Play with the letters."
        onPointerDown={(event) => {
          pointerType.current = event.pointerType
          if (event.pointerType === 'mouse' && window.matchMedia(finePointer).matches) return
          stopDrag.current?.()
          const state = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false, letter: null as number | null }
          drag.current = state
          const onMove = (move: PointerEvent) => {
            if (move.pointerId !== state.pointerId) return
            if (!state.moved) {
              const dx = move.clientX - state.x
              const dy = move.clientY - state.y
              if (dx * dx + dy * dy < 100) return
              state.moved = true
              scrub(letterFromPoint(state.x, state.y))
            }
            scrub(letterFromPoint(move.clientX, move.clientY))
          }
          const detach = () => {
            window.removeEventListener('pointermove', onMove)
            window.removeEventListener('pointerup', finish)
            window.removeEventListener('pointercancel', finish)
            if (drag.current === state) drag.current = null
            if (stopDrag.current === detach) stopDrag.current = null
            if (state.moved && state.letter != null) {
              hovered.current.delete(state.letter)
              restore(state.letter, 800)
              state.letter = null
            }
          }
          const finish = (end: PointerEvent) => {
            if (end.pointerId !== state.pointerId) return
            const dragged = state.moved || end.type === 'pointercancel'
            detach()
            if (dragged) ignoreClickUntil.current = performance.now() + 500
          }
          stopDrag.current = detach
          window.addEventListener('pointermove', onMove)
          window.addEventListener('pointerup', finish)
          window.addEventListener('pointercancel', finish)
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
                  <AnimatePresence initial={false}>
                    <motion.span
                      key={selected?.key ?? 'original'}
                      className={`letter-art ${selected ? `letter-art--${selected.style}` : ''}`}
                      style={{ color: selected?.color, zIndex: selected ? 2 : 1 }}
                      initial={{
                        opacity: 0,
                        y: reducedMotion ? 0 : `${(selected?.lift ?? 1) * 26}%`,
                        scale: reducedMotion ? 1 : 0.8,
                        rotate: reducedMotion ? 0 : (selected?.rotation ?? 0) - (selected?.lift ?? 1) * 6,
                        filter: reducedMotion ? 'none' : 'blur(8px)',
                      }}
                      animate={{ opacity: 1, y: 0, scale: 1, rotate: selected?.rotation ?? 0, filter: 'blur(0px)' }}
                      exit={{
                        opacity: 0,
                        y: reducedMotion ? 0 : `${(selected?.lift ?? 1) * -20}%`,
                        scale: reducedMotion ? 1 : 1.08,
                        filter: reducedMotion ? 'none' : 'blur(6px)',
                        transition: { duration: reducedMotion ? 0 : 0.22, ease: [0.4, 0, 1, 1] },
                      }}
                      transition={{
                        type: 'spring',
                        duration: reducedMotion ? 0 : 0.52,
                        bounce: 0.28,
                        opacity: { duration: reducedMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] },
                        filter: { duration: reducedMotion ? 0 : 0.28 },
                      }}
                    >{letter}</motion.span>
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
