import { useEffect, useRef, useState } from 'react'

import { cx } from '../lib/cx'

/*
  A real 3D globe on a 2D canvas: ~1,300 points distributed on a sphere,
  orthographic projection, drag to rotate and animated great-circle trade
  lanes out of Chennai. Deliberately dependency-free and light enough to keep
  a landing page fast; the "3D" is real rotation, not a flat illustration.
*/

type Vec3 = { x: number; y: number; z: number }

const CITY = [
  { name: 'Chennai', lat: 13.08, lon: 80.27, hub: true },
  { name: 'Hamburg', lat: 53.55, lon: 9.99, hub: false },
  { name: 'Rotterdam', lat: 51.92, lon: 4.48, hub: false },
  { name: 'Dubai', lat: 25.2, lon: 55.27, hub: false },
  { name: 'New York', lat: 40.71, lon: -74.0, hub: false },
  { name: 'Singapore', lat: 1.35, lon: 103.82, hub: false },
  { name: 'Tokyo', lat: 35.68, lon: 139.69, hub: false },
]

const LANES = ['Hamburg', 'Rotterdam', 'Dubai', 'New York', 'Singapore']

const toVec = (lat: number, lon: number): Vec3 => {
  const phi = (lat * Math.PI) / 180
  const lambda = (lon * Math.PI) / 180
  return {
    x: Math.cos(phi) * Math.sin(lambda),
    y: Math.sin(phi),
    z: Math.cos(phi) * Math.cos(lambda),
  }
}

const CITIES = CITY.map((city) => ({ ...city, vec: toVec(city.lat, city.lon) }))

function rotate(v: Vec3, yaw: number, pitch: number): Vec3 {
  const cosY = Math.cos(yaw)
  const sinY = Math.sin(yaw)
  const x1 = v.x * cosY + v.z * sinY
  const z1 = -v.x * sinY + v.z * cosY
  const cosP = Math.cos(pitch)
  const sinP = Math.sin(pitch)
  const y2 = v.y * cosP - z1 * sinP
  const z2 = v.y * sinP + z1 * cosP
  return { x: x1, y: y2, z: z2 }
}

function slerp(a: Vec3, b: Vec3, t: number): Vec3 {
  const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z))
  const omega = Math.acos(dot)
  if (omega < 0.0001) return a
  const k1 = Math.sin((1 - t) * omega) / Math.sin(omega)
  const k2 = Math.sin(t * omega) / Math.sin(omega)
  return { x: a.x * k1 + b.x * k2, y: a.y * k1 + b.y * k2, z: a.z * k1 + b.z * k2 }
}

/** Even point distribution on a sphere (Fibonacci lattice). */
const POINTS: Vec3[] = (() => {
  const count = 1180
  const points: Vec3[] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2
    const radius = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = golden * i
    points.push({ x: Math.cos(theta) * radius, y, z: Math.sin(theta) * radius })
  }
  return points
})()

export function TradeGlobe({
  className,
  compact = false,
  interactive = true,
  labels = true,
}: {
  className?: string
  compact?: boolean
  interactive?: boolean
  labels?: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [hint, setHint] = useState(true)
  const state = useRef({ yaw: 1.5, pitch: -0.3, dragging: false, lastX: 0, lastY: 0, pointerDown: false })

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let width = 0
    let height = 0
    let start = performance.now()

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.floor(rect.width * dpr))
      canvas.height = Math.max(1, Math.floor(rect.height * dpr))
      canvas.style.width = `${rect.width}px`
      canvas.style.height = `${rect.height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(wrap)
    resize()

    const onDown = (event: PointerEvent) => {
      if (!interactive) return
      state.current.dragging = true
      state.current.lastX = event.clientX
      state.current.lastY = event.clientY
      canvas.setPointerCapture(event.pointerId)
      setHint(false)
    }
    const onMove = (event: PointerEvent) => {
      if (!state.current.dragging) return
      state.current.yaw += (event.clientX - state.current.lastX) * 0.006
      state.current.pitch = Math.max(-1.05, Math.min(1.05, state.current.pitch + (event.clientY - state.current.lastY) * 0.004))
      state.current.lastX = event.clientX
      state.current.lastY = event.clientY
    }
    const onUp = () => {
      state.current.dragging = false
    }

    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)

    const draw = (now: number) => {
      const t = (now - start) / 1000
      if (!state.current.dragging && !reduce) state.current.yaw += 0.0016
      const { yaw, pitch } = state.current
      const cx = width / 2
      const cy = height / 2
      const radius = Math.min(width, height) * (compact ? 0.4 : 0.365)
      const cosP = Math.cos(pitch)
      const sinP = Math.sin(pitch)

      ctx.clearRect(0, 0, width, height)

      // Halo
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.42)
      halo.addColorStop(0, 'rgba(62,224,163,0.115)')
      halo.addColorStop(0.55, 'rgba(24,120,90,0.06)')
      halo.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(cx, cy, radius * 1.42, 0, Math.PI * 2)
      ctx.fill()

      // Orbit ring
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(-0.32)
      ctx.strokeStyle = 'rgba(217,189,133,0.22)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.ellipse(0, 0, radius * 1.16, radius * 0.4, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(217,189,133,0.08)'
      ctx.beginPath()
      ctx.ellipse(0, 0, radius * 1.29, radius * 0.47, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()

      // Globe surface
      const sphere = ctx.createRadialGradient(cx - radius * 0.35, cy - radius * 0.4, radius * 0.1, cx, cy, radius)
      sphere.addColorStop(0, 'rgba(18,44,34,0.92)')
      sphere.addColorStop(0.7, 'rgba(8,22,17,0.92)')
      sphere.addColorStop(1, 'rgba(4,10,8,0.98)')
      ctx.fillStyle = sphere
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(62,224,163,0.18)'
      ctx.lineWidth = 1
      ctx.stroke()

      // Longitude / latitude grid
      ctx.strokeStyle = 'rgba(62,224,163,0.075)'
      ctx.lineWidth = 0.7
      for (let lon = -180; lon < 180; lon += 30) {
        ctx.beginPath()
        let started = false
        for (let lat = -90; lat <= 90; lat += 3) {
          const v = rotate(toVec(lat, lon), yaw, pitch)
          if (v.z < 0) {
            started = false
            continue
          }
          const x = cx + v.x * radius
          const y = cy - v.y * radius
          if (!started) {
            ctx.moveTo(x, y)
            started = true
          } else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath()
        let started = false
        for (let lon = -180; lon <= 180; lon += 3) {
          const v = rotate(toVec(lat, lon), yaw, pitch)
          if (v.z < 0) {
            started = false
            continue
          }
          const x = cx + v.x * radius
          const y = cy - v.y * radius
          if (!started) {
            ctx.moveTo(x, y)
            started = true
          } else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }

      // Surface data points
      for (const point of POINTS) {
        const v = rotate(point, yaw, pitch)
        if (v.z <= 0.02) continue
        const x = cx + v.x * radius
        const y = cy - v.y * radius
        const depth = v.z
        ctx.fillStyle = `rgba(${depth > 0.75 ? '126,240,196' : '62,224,163'},${0.1 + depth * 0.5})`
        ctx.beginPath()
        ctx.arc(x, y, 0.55 + depth * 1.1, 0, Math.PI * 2)
        ctx.fill()
      }

      // Trade lanes
      const hub = CITIES[0]
      LANES.forEach((lane, laneIndex) => {
        const dest = CITIES.find((c) => c.name === lane)
        if (!dest) return
        ctx.save()
        ctx.lineWidth = laneIndex === 0 ? 1.5 : 1
        ctx.strokeStyle = laneIndex === 0 ? 'rgba(217,189,133,0.9)' : 'rgba(62,224,163,0.55)'
        ctx.shadowColor = laneIndex === 0 ? 'rgba(217,189,133,0.6)' : 'rgba(62,224,163,0.45)'
        ctx.shadowBlur = laneIndex === 0 ? 10 : 6
        ctx.setLineDash([3, 6])
        ctx.lineDashOffset = -t * (laneIndex % 2 === 0 ? 18 : 12)
        ctx.beginPath()
        let started = false
        for (let i = 0; i <= 64; i++) {
          const p = slerp(hub.vec, dest.vec, i / 64)
          // Lift the arc off the surface for the lane effect.
          const lift = 1.035 + Math.sin((i / 64) * Math.PI) * 0.12
          const v = rotate({ x: p.x * lift, y: p.y * lift, z: p.z * lift }, yaw, pitch)
          if (v.z < -0.03) {
            started = false
            continue
          }
          const x = cx + v.x * radius
          const y = cy - v.y * radius
          if (!started) {
            ctx.moveTo(x, y)
            started = true
          } else ctx.lineTo(x, y)
        }
        ctx.stroke()
        ctx.restore()
      })

      // Markers and labels
      for (const [index, city] of CITIES.entries()) {
        const v = rotate(city.vec, yaw, pitch)
        if (v.z <= 0.06) continue
        const x = cx + v.x * radius
        const y = cy - v.y * radius
        const alpha = Math.min(1, 0.2 + v.z * 1.4)
        const isHub = Boolean(city.hub)

        if (isHub) {
          const ring = ((t * 0.45) % 1) * 16
          ctx.strokeStyle = `rgba(217,189,133,${(1 - ring / 16) * 0.55})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.arc(x, y, 3 + ring, 0, Math.PI * 2)
          ctx.stroke()
        }

        ctx.fillStyle = isHub ? `rgba(217,189,133,${alpha})` : `rgba(233,241,236,${alpha})`
        ctx.beginPath()
        ctx.arc(x, y, isHub ? 3 : 2.1, 0, Math.PI * 2)
        ctx.fill()
        if (isHub) {
          ctx.strokeStyle = `rgba(217,189,133,${alpha * 0.6})`
          ctx.beginPath()
          ctx.arc(x, y, 6, 0, Math.PI * 2)
          ctx.stroke()
        }

        if (labels) {
          const label = city.name
          ctx.font = `${isHub ? '600' : '500'} ${Math.max(9, radius * 0.042)}px "Inter Tight", system-ui, sans-serif`
          ctx.fillStyle = isHub ? `rgba(233,215,178,${alpha})` : `rgba(214,228,220,${alpha * 0.86})`
          ctx.textAlign = x > cx ? 'left' : 'right'
          const offset = x > cx ? 12 : -12
          ctx.fillText(label, x + offset, y + 3)
          if (isHub) {
            ctx.font = `500 ${Math.max(7.5, radius * 0.032)}px "Inter Tight", system-ui, sans-serif`
            ctx.fillStyle = `rgba(62,224,163,${alpha * 0.75})`
            ctx.fillText(`${index === 0 ? 'ORIGIN' : ''}`, x + offset, y + 14)
          }
        }
      }

      // Outer gold tick ring
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(yaw * 0.35)
      ctx.strokeStyle = 'rgba(217,189,133,0.28)'
      for (let i = 0; i < 72; i++) {
        const angle = (i / 72) * Math.PI * 2
        const inner = radius * 1.055
        const outer = inner + (i % 6 === 0 ? 7 : 3)
        ctx.lineWidth = i % 6 === 0 ? 1.2 : 0.7
        ctx.beginPath()
        ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner)
        ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer)
        ctx.stroke()
      }
      ctx.restore()

      // Bottom scanning arc
      ctx.strokeStyle = 'rgba(62,224,163,0.35)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(cx, cy, radius * 1.02, Math.PI * 0.18 + Math.sin(t * 0.4) * 0.2, Math.PI * 0.42 + Math.sin(t * 0.4) * 0.2)
      ctx.stroke()

      // Keep pitch math referenced for reduced-motion builds (unused otherwise).
      void cosP
      void sinP

      frame = requestAnimationFrame(draw)
    }

    frame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
    }
  }, [compact, interactive, labels])

  return (
    <div ref={wrapRef} className={cx('relative touch-none select-none', className)}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Rotating 3D globe showing export trade lanes from Chennai to Hamburg, Rotterdam, Dubai, New York and Singapore"
        className={cx('block size-full', interactive && 'cursor-grab active:cursor-grabbing')}
      />
      {interactive && hint && (
        <span className="caps pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-line-2/70 bg-obsidian/70 px-3 py-1.5 text-[8.5px] text-faint backdrop-blur">
          Drag to rotate
        </span>
      )}
    </div>
  )
}
