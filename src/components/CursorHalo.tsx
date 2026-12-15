import { useEffect, useRef } from 'react'

/*
  CursorHalo — an optional neon ring that trails the pointer.

  It never replaces or hides the native cursor (accessibility), it only adds
  a glow. Disabled on touch/coarse pointers and under reduced motion, and it
  grows over interactive elements so hover targets read as "armed".
*/
export function CursorHalo() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    if (!window.matchMedia('(pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const element = ref.current
    if (!element) return

    let targetX = -100
    let targetY = -100
    let x = -100
    let y = -100
    let raf = 0
    let visible = false

    const render = () => {
      x += (targetX - x) * 0.22
      y += (targetY - y) * 0.22
      element.style.transform = `translate3d(${x - 13}px, ${y - 13}px, 0)`
      raf = requestAnimationFrame(render)
    }

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX
      targetY = event.clientY
      if (!visible) {
        visible = true
        element.style.opacity = '1'
      }
      const interactive = (event.target as HTMLElement | null)?.closest?.(
        'a, button, [role="button"], input, select, textarea, summary',
      )
      element.classList.toggle('is-active', Boolean(interactive))
    }

    const onLeave = () => {
      visible = false
      element.style.opacity = '0'
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    raf = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <div ref={ref} aria-hidden="true" className="cursor-halo opacity-0" />
}

export default CursorHalo
