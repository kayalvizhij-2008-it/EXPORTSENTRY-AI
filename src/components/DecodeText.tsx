import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ElementType,
  type HTMLAttributes,
} from 'react'

/*
  DecodeText — the "decoded terminal text" effect.

  Every character starts as a random glyph (A-Z, 0-9, # $ % & @ ...) and locks
  into the real text left to right. Pure requestAnimationFrame, no libraries.

  • duration  total decode time in ms (1000–1500 reads best)
  • speed     how many times per second the unresolved window re-scrambles
  • delay     ms before the run starts (use for row-by-row staggering)
  • re-triggers when it scrolls into view, and on hover/focus
  • honours prefers-reduced-motion: the real text renders immediately
  • layout-stable: the real character always occupies its box; the scramble
    glyph is an absolutely positioned overlay, so nothing around it shifts
  • screen readers get the real string from a visually-hidden copy
*/

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@*+=<>/!?*%'
const WINDOW = 7 // how many unresolved characters flicker at the frontier

export interface DecodeTextProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  text: string
  /** Total decode duration in ms. Default 1200. */
  duration?: number
  /** Scramble refresh rate per second. Default 26. */
  speed?: number
  /** Start delay in ms — use for staggered rows. Default 0. */
  delay?: number
  /** Element to render. Default 'span'. */
  as?: ElementType
  /** Re-run when the pointer enters or the element receives focus. Default true. */
  hover?: boolean
  /** Re-run each time the element scrolls into view. Default true. */
  inView?: boolean
  className?: string
}

const randomGlyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0]

type CharNode = {
  root: HTMLElement
  real: HTMLElement
  glyph: HTMLElement
  isSpace: boolean
}

export function DecodeText({
  text,
  duration = 1200,
  speed = 26,
  delay = 0,
  as: Tag = 'span',
  hover = true,
  inView = true,
  className,
  ...rest
}: DecodeTextProps) {
  const containerRef = useRef<HTMLElement | null>(null)
  const nodesRef = useRef<CharNode[]>([])
  const rafRef = useRef<number | null>(null)
  const startRef = useRef(0)
  const lastGlyphRef = useRef(0)
  const revealedRef = useRef(-1)
  const runningRef = useRef(false)
  const reduceRef = useRef(false)
  const charsRef = useRef<string[]>(Array.from(text))
  charsRef.current = Array.from(text)

  /* ---- animation ----------------------------------------------------- */

  const cancel = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
    runningRef.current = false
  }

  const paint = (revealed: number, scrambleWindow: boolean) => {
    const nodes = nodesRef.current
    const chars = charsRef.current
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i]
      const isRevealed = node.isSpace || i < revealed
      const flag = node.root.dataset.revealed
      const next = isRevealed ? '1' : '0'
      if (flag !== next) {
        node.root.dataset.revealed = next
        node.real.style.visibility = isRevealed ? 'visible' : 'hidden'
        node.glyph.style.opacity = isRevealed ? '0' : '1'
      }
    }
    if (scrambleWindow) {
      const from = revealed < 0 ? 0 : revealed
      const to = Math.min(nodes.length, from + WINDOW)
      for (let i = from; i < to; i++) {
        const node = nodes[i]
        if (node.isSpace || node.root.dataset.revealed === '1') continue
        node.glyph.textContent = chars[i] === ' ' ? ' ' : randomGlyph()
      }
    }
  }

  const finish = () => {
    cancel()
    revealedRef.current = charsRef.current.length
    paint(charsRef.current.length, false)
  }

  const tick = (now: number) => {
    const elapsed = now - startRef.current
    if (elapsed < 0) {
      rafRef.current = requestAnimationFrame(tick)
      return
    }
    const total = charsRef.current.length
    const progress = Math.min(1, elapsed / duration)
    const revealed = Math.floor(progress * total)

    if (revealed !== revealedRef.current) {
      revealedRef.current = revealed
      paint(revealed, false)
    }
    if (now - lastGlyphRef.current >= 1000 / speed) {
      lastGlyphRef.current = now
      paint(revealed, true)
    }

    if (progress < 1) rafRef.current = requestAnimationFrame(tick)
    else finish()
  }

  const run = () => {
    if (reduceRef.current || charsRef.current.length === 0) {
      finish()
      return
    }
    cancel()
    revealedRef.current = -1
    paint(0, true)
    startRef.current = performance.now() + delay
    lastGlyphRef.current = 0
    runningRef.current = true
    rafRef.current = requestAnimationFrame(tick)
  }

  const reset = () => {
    cancel()
    revealedRef.current = -1
    paint(0, true)
  }

  /* ---- wiring -------------------------------------------------------- */

  useLayoutEffect(() => {
    const reduce =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false
    reduceRef.current = reduce

    const nodes: CharNode[] = []
    containerRef.current?.querySelectorAll<HTMLElement>('[data-char]').forEach((root) => {
      const real = root.querySelector<HTMLElement>('[data-real]')
      const glyph = root.querySelector<HTMLElement>('[data-glyph]')
      if (real && glyph) nodes.push({ root, real, glyph, isSpace: root.dataset.char === 'space' })
    })
    nodesRef.current = nodes

    if (reduce) finish()
    else run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  useEffect(() => {
    const element = containerRef.current
    if (!element) return

    let observer: IntersectionObserver | undefined
    if (inView && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) run()
            else if (runningRef.current) reset()
          }
        },
        { threshold: 0.3, rootMargin: '0px 0px -40px 0px' },
      )
      observer.observe(element)
    }

    const media = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
    const onMotionChange = (event: MediaQueryListEvent) => {
      reduceRef.current = event.matches
      if (event.matches) finish()
      else run()
    }
    media?.addEventListener('change', onMotionChange)

    return () => {
      observer?.disconnect()
      media?.removeEventListener('change', onMotionChange)
      cancel()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, inView])

  const handleEnter = () => {
    if (hover && !reduceRef.current) run()
  }

  return (
    <Tag ref={containerRef} className={className} onMouseEnter={handleEnter} onFocus={handleEnter} {...rest}>
      <span aria-hidden="true">
        {Array.from(text).map((char, index) => {
          const isSpace = char === ' '
          return (
            <span
              key={index}
              data-char={isSpace ? 'space' : 'char'}
              data-revealed="0"
              className="relative inline-block"
              style={{ whiteSpace: 'pre' }}
            >
              <span data-real style={{ visibility: 'hidden' }}>
                {char}
              </span>
              <span
                data-glyph
                className="decode-char-unresolved pointer-events-none absolute inset-0 select-none"
                style={{ opacity: 1 }}
              >
                {isSpace ? ' ' : randomGlyph()}
              </span>
            </span>
          )
        })}
      </span>
      <span className="sr-only">{text}</span>
    </Tag>
  )
}

/**
 * One result row that "types itself in" with a blinking terminal cursor —
 * staggered by `index` so a list decodes row by row.
 */
export function DecodeRow({
  text,
  index = 0,
  step = 90,
  duration = 900,
  className,
}: {
  text: string
  index?: number
  step?: number
  duration?: number
  className?: string
}) {
  const [showCursor, setShowCursor] = useState(true)
  const total = index * step + duration

  useEffect(() => {
    const reduce =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false
    if (reduce) {
      setShowCursor(false)
      return
    }
    const timer = window.setTimeout(() => setShowCursor(false), total + 120)
    return () => window.clearTimeout(timer)
  }, [total, text])

  return (
    <span className={className}>
      <DecodeText text={text} duration={duration} delay={index * step} hover={false} />
      <span aria-hidden="true" className={`cursor-blink ml-1 inline-block text-emerald ${showCursor ? '' : 'invisible'}`}>
        ▍
      </span>
    </span>
  )
}

export default DecodeText
