import { useEffect, useRef } from 'react'

/*
  MatrixRain — low-opacity canvas backdrop.

  Performance rules:
  • one canvas, fixed, behind everything, pointer-events-none
  • capped at ~24 fps and at devicePixelRatio 1.5
  • stops entirely when the tab is hidden or the theme is light
  • renders a single static frame under prefers-reduced-motion
*/
const CHARS =
  'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワ0123456789ABCDEF$#%&@*+=<>'

const FONT_SIZE = 14
const FRAME_MS = 1000 / 24

export function MatrixRain({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d', { alpha: true })
    if (!context) return

    const reduce =
      typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false

    let columns = 0
    let drops: number[] = []
    let raf = 0
    let lastFrame = 0
    let running = true

    const isLight = () => document.documentElement.getAttribute('data-theme') === 'light'

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const { clientWidth: width, clientHeight: height } = document.documentElement
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      columns = Math.ceil(width / FONT_SIZE)
      drops = Array.from({ length: columns }, () => Math.random() * -60)
      context.clearRect(0, 0, width, height)
    }

    const drawFrame = (advance: boolean) => {
      const width = document.documentElement.clientWidth
      const height = document.documentElement.clientHeight
      context.fillStyle = 'rgba(5, 7, 10, 0.085)'
      context.fillRect(0, 0, width, height)
      context.font = `${FONT_SIZE}px "JetBrains Mono", monospace`

      for (let i = 0; i < columns; i++) {
        const char = CHARS[(Math.random() * CHARS.length) | 0]
        const x = i * FONT_SIZE
        const y = drops[i] * FONT_SIZE
        context.fillStyle = '#2bf5d0'
        context.globalAlpha = 0.85
        context.fillText(char, x, y)
        context.globalAlpha = 0.28
        context.fillStyle = '#a56bff'
        context.fillText(CHARS[(Math.random() * CHARS.length) | 0], x, y - FONT_SIZE)
        context.globalAlpha = 1

        if (advance) {
          if (y > height && Math.random() > 0.975) drops[i] = 0
          else drops[i] += 1
        }
      }
    }

    const loop = (time: number) => {
      if (!running) return
      raf = requestAnimationFrame(loop)
      if (document.hidden) return
      if (isLight()) {
        context.clearRect(0, 0, canvas.width, canvas.height)
        return
      }
      if (time - lastFrame < FRAME_MS) return
      lastFrame = time
      drawFrame(true)
    }

    const onVisibility = () => {
      if (!document.hidden && running && !reduce) lastFrame = 0
    }

    resize()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)

    if (reduce) {
      drawFrame(false) // one static frame, no animation
    } else {
      raf = requestAnimationFrame(loop)
    }

    return () => {
      running = false
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 h-full w-full opacity-[0.16] ${className}`}
    />
  )
}

export default MatrixRain
