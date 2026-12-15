import { CheckCircle2, Loader2, X, XCircle } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion, type HTMLMotionProps } from 'motion/react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react'
import { createPortal } from 'react-dom'
import { Link, type LinkProps } from 'react-router'

import { cx } from '../lib/cx'

/* ------------------------------------------------------------------ */
/* Brand                                                               */
/* ------------------------------------------------------------------ */

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 40 40" className="size-8 shrink-0" aria-hidden>
        <path d="M20 3.5 35 12v16L20 36.5 5 28V12z" fill="none" stroke="#2bf5d0" strokeWidth="1.5" />
        <path d="M20 11 28 15.6v8.8L20 29l-8-4.6v-8.8z" fill="#2bf5d0" opacity="0.14" stroke="#2bf5d0" strokeWidth="1" />
        <circle cx="20" cy="20" r="3.2" fill="#c6ff3d" />
        <path d="M20 3.5v9M35 12l-7 4M35 28l-7-4M20 36.5v-9M5 28l7-4M5 12l7 4" stroke="#2bf5d0" strokeOpacity="0.45" />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <GlitchText text="EXPORTSENTRY" className="text-[15px] font-bold tracking-[0.06em] text-cream" />
          <span className="caps mt-1 text-[8.5px] rainbow-text">Intelligence</span>
        </span>
      )}
    </span>
  )
}

/**
 * Text that occasionally tears into RGB-split slices — used on the logo and
 * the odd hero word. Respects prefers-reduced-motion via the global rule.
 */
export function GlitchText({
  text,
  className,
  interval = 5200,
}: {
  text: string
  className?: string
  interval?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const element = ref.current
    if (!element) return
    let timer = 0
    const pulse = () => {
      element.classList.add('is-glitching')
      window.setTimeout(() => element.classList.remove('is-glitching'), 420)
      timer = window.setTimeout(pulse, interval + Math.random() * 2600)
    }
    timer = window.setTimeout(pulse, 1400)
    return () => window.clearTimeout(timer)
  }, [interval])

  return (
    <span ref={ref} data-text={text} className={cx('glitch', className)}>
      {text}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

type Variant = 'primary' | 'outline' | 'ghost' | 'gold' | 'dark' | 'rainbow'
type Size = 'sm' | 'md' | 'lg'

const buttonStyles = (variant: Variant, size: Size, className?: string) =>
  cx(
    'inline-flex items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap transition-[background-color,border-color,color,transform,box-shadow] duration-200 disabled:pointer-events-none disabled:opacity-45 active:translate-y-px',
    size === 'sm' && 'h-8 px-3 text-[12.5px]',
    size === 'md' && 'h-10 px-4 text-[13.5px]',
    size === 'lg' && 'h-12 px-6 text-[14.5px]',
    variant === 'primary' &&
      'bg-emerald font-semibold text-[#04070c] shadow-[0_10px_35px_-16px_rgba(43,245,208,0.8)] hover:shadow-[0_14px_40px_-14px_rgba(43,245,208,0.95)] hover:brightness-110',
    variant === 'rainbow' &&
      'rainbow-bar font-semibold text-[#05070a] shadow-[0_12px_40px_-18px_rgba(165,107,255,0.9)] hover:brightness-110',
    variant === 'gold' && 'bg-gold font-semibold text-[#1a1408] hover:brightness-110',
    variant === 'outline' &&
      'border border-line-2 bg-panel/[0.02] text-ink hover:border-emerald/60 hover:bg-emerald/[0.07] hover:text-cream hover:shadow-[0_0_22px_-8px_rgba(43,245,208,0.8)]',
    variant === 'ghost' && 'text-muted hover:bg-panel/[0.05] hover:text-cream',
    variant === 'dark' && 'bg-forest-deep text-ink border border-line hover:border-emerald/40',
    className,
  )

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; loading?: boolean }) {
  return (
    <button className={buttonStyles(variant, size, className)} disabled={rest.disabled || loading} {...rest}>
      {loading && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
      {children}
    </button>
  )
}

export function ButtonLink({
  to,
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...rest
}: LinkProps & { variant?: Variant; size?: Size }) {
  return (
    <Link to={to} className={buttonStyles(variant, size, className)} {...rest}>
      {children}
    </Link>
  )
}

export function ButtonAnchor({
  href,
  variant = 'primary',
  size = 'md',
  className,
  children,
}: {
  href: string
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
}) {
  return (
    <a href={href} className={buttonStyles(variant, size, className)}>
      {children}
    </a>
  )
}

export function ExternalLink({
  href,
  variant = 'outline',
  size = 'md',
  className,
  children,
}: {
  href: string
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
}) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={buttonStyles(variant, size, className)}>
      {children}
    </a>
  )
}

/* ------------------------------------------------------------------ */
/* Surfaces                                                            */
/* ------------------------------------------------------------------ */

export function Card({
  className,
  children,
  glow = false,
}: {
  className?: string
  children: ReactNode
  glow?: boolean
}) {
  return (
    <div
      className={cx(
        'relative rounded-card border border-line bg-panel/90 shadow-card',
        glow && 'shadow-[0_0_60px_-30px_rgba(62,224,163,0.5)]',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function SectionLabel({ children, tone = 'emerald' }: { children: ReactNode; tone?: 'emerald' | 'gold' | 'muted' }) {
  return (
    <span className={cx('caps inline-flex items-center gap-2', tone === 'emerald' && 'text-emerald', tone === 'gold' && 'text-gold', tone === 'muted' && 'text-faint')}>
      <span className={cx('size-1 rounded-full', tone === 'emerald' ? 'bg-emerald' : tone === 'gold' ? 'bg-gold' : 'bg-faint')} aria-hidden />
      {children}
    </span>
  )
}

type Tone = 'good' | 'warn' | 'bad' | 'neutral' | 'gold' | 'emerald' | 'clear' | 'review' | 'blocked'

/* Risk colours are semantic and never decorative:
   clear = green · review = amber · blocked = red. */
const toneClasses: Record<Tone, string> = {
  good: 'border-clear/30 bg-clear/10 text-clear',
  clear: 'border-clear/30 bg-clear/10 text-clear',
  emerald: 'border-emerald/30 bg-emerald/10 text-emerald-deep',
  warn: 'border-warn/30 bg-warn/10 text-warn',
  review: 'border-review/30 bg-review/10 text-review',
  gold: 'border-gold/30 bg-gold/10 text-gold',
  bad: 'border-blocked/30 bg-blocked/10 text-blocked',
  blocked: 'border-blocked/30 bg-blocked/10 text-blocked',
  neutral: 'border-line-2 bg-panel-2/80 text-muted',
}

export function Badge({
  tone = 'neutral',
  children,
  dot = false,
  className,
}: {
  tone?: Tone
  children: ReactNode
  dot?: boolean
  className?: string
}) {
  return (
    <span
      className={cx(
        'inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 font-mono text-[10.5px] font-medium tracking-[0.04em] whitespace-nowrap uppercase',
        toneClasses[tone],
        className,
      )}
    >
      {dot && (
        <span
          className={cx(
            'size-1.5 rounded-full',
            tone === 'bad' || tone === 'blocked' ? 'bg-blocked' : tone === 'warn' || tone === 'review' || tone === 'gold' ? 'bg-review' : tone === 'neutral' ? 'bg-faint' : 'bg-clear',
          )}
          aria-hidden
        />
      )}
      {children}
    </span>
  )
}

/**
 * The verdict shown at the top of a result: Clear / Needs review / Blocked.
 * Plain-language label + one-line explanation, always semantic colours.
 */
export function Verdict({
  status,
  label,
  note,
  className,
}: {
  status: 'clear' | 'review' | 'blocked'
  label: string
  note?: string
  className?: string
}) {
  const tone = status === 'clear' ? 'clear' : status === 'review' ? 'review' : 'blocked'
  const hex = status === 'clear' ? 'var(--color-clear)' : status === 'review' ? 'var(--color-review)' : 'var(--color-blocked)'
  return (
    <div
      className={cx('flex items-start gap-3 rounded-card border px-4 py-3', toneClasses[tone], className)}
      style={{ boxShadow: `inset 0 0 34px -22px ${hex}` }}
    >
      <span className="mt-1 size-2 shrink-0 rounded-full" style={{ background: hex, boxShadow: `0 0 12px ${hex}` }} aria-hidden />
      <div className="min-w-0">
        <p className="caps text-[10px] leading-none">{label}</p>
        {note && <p className="mt-1.5 text-[12px] leading-snug text-ink">{note}</p>}
      </div>
    </div>
  )
}

type MeterTone = 'emerald' | 'gold' | 'bad' | 'warn' | 'clear' | 'review' | 'blocked' | 'rainbow'

export function Meter({
  value,
  tone = 'emerald',
  className,
  ariaLabel,
}: {
  value: number
  tone?: MeterTone
  className?: string
  ariaLabel?: string
}) {
  const clamped = Math.max(0, Math.min(100, value))
  const fill =
    tone === 'rainbow'
      ? 'rainbow-bar'
      : tone === 'emerald'
        ? 'bg-emerald'
        : tone === 'clear'
          ? 'bg-clear'
          : tone === 'gold'
            ? 'bg-gold'
            : tone === 'review'
              ? 'bg-review'
              : tone === 'warn'
                ? 'bg-warn'
                : 'bg-blocked'
  return (
    <div
      className={cx('h-1.5 w-full overflow-hidden rounded-full bg-line/80', className)}
      role="meter"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className={cx('h-full rounded-full', fill)}
      />
    </div>
  )
}

export function Reveal({ delay = 0, y = 22, className, ...rest }: HTMLMotionProps<'div'> & { delay?: number; y?: number }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -70px 0px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...rest}
    />
  )
}

/** A card that responds to the pointer in 3D with a soft emerald glare. */
export function TiltCard({
  children,
  className,
  intensity = 6,
  glare = true,
}: {
  children: ReactNode
  className?: string
  intensity?: number
  glare?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [transform, setTransform] = useState('perspective(1000px) rotateX(0deg) rotateY(0deg)')
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, on: false })

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    setTransform(
      `perspective(1000px) rotateX(${(0.5 - py) * intensity * 2}deg) rotateY(${(px - 0.5) * intensity * 2}deg) translateZ(0)`,
    )
    setGlarePos({ x: px * 100, y: py * 100, on: true })
  }

  return (
    <div
      ref={ref}
      onPointerMove={move}
      onPointerLeave={() => {
        setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg)')
        setGlarePos((p) => ({ ...p, on: false }))
      }}
      style={{ transform, transition: glarePos.on ? 'transform 90ms linear' : 'transform 600ms cubic-bezier(0.22,1,0.36,1)' }}
      className={cx('relative [transform-style:preserve-3d]', className)}
    >
      {children}
      {glare && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: glarePos.on ? 1 : 0,
            background: `radial-gradient(420px circle at ${glarePos.x}% ${glarePos.y}%, rgba(62,224,163,0.13), transparent 55%)`,
          }}
        />
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  width = 'max-w-2xl',
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  width?: string
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (typeof document === 'undefined' || !open) return null

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={{ opacity: 0, y: 28, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className={cx('relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-panel border border-line-2 bg-panel shadow-2xl sm:rounded-panel', width)}
      >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-panel/95 px-5 py-4 backdrop-blur sm:px-6">
              <div>
                <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-cream">{title}</h2>
                {description && <p className="mt-0.5 text-[12.5px] text-muted">{description}</p>}
              </div>
              <button onClick={onClose} aria-label="Close" className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition hover:bg-panel/5 hover:text-cream">
                <X className="size-4" />
              </button>
            </div>
        <div className="px-5 py-5 sm:px-6">{children}</div>
      </motion.div>
    </div>,
    document.body,
  )
}

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

type Toast = { id: number; message: string; tone: 'success' | 'error' | 'info' }
const ToastContext = createContext<{ push: (message: string, tone?: Toast['tone']) => void }>({ push: () => {} })

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const next = useRef(1)

  const push = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    const id = next.current++
    setToasts((list) => [...list.slice(-2), { id, message, tone }])
    window.setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 4200)
  }, [])

  const value = useMemo(() => ({ push }), [push])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[120] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:px-6">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              className="pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-control border border-line-2 bg-panel-2/95 px-3.5 py-3 text-[13px] text-ink shadow-2xl backdrop-blur"
              role="status"
            >
              {toast.tone === 'success' ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald" />
              ) : toast.tone === 'error' ? (
                <XCircle className="mt-0.5 size-4 shrink-0 text-danger" />
              ) : (
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" />
              )}
              <span className="leading-snug">{toast.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}

/* ------------------------------------------------------------------ */
/* Form                                                                */
/* ------------------------------------------------------------------ */

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string
  hint?: string
  children: ReactNode
  className?: string
}) {
  return (
    <label className={cx('block', className)}>
      <span className="caps mb-1.5 block text-[9.5px] text-faint">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-faint">{hint}</span>}
    </label>
  )
}

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cx(
        'h-10 w-full rounded-control border border-line bg-forest-deep/60 px-3 text-[13px] text-cream placeholder:text-faint focus:border-emerald/50 focus:outline-none focus:ring-2 focus:ring-emerald/10',
        className,
      )}
      {...rest}
    />
  )
}

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cx(
        'h-9 rounded-control border border-line bg-panel px-2.5 text-[12px] text-ink transition hover:border-line-2 focus:border-emerald/50 focus:outline-none focus:ring-2 focus:ring-emerald/10',
        className,
      )}
      {...rest}
    >
      {children}
    </select>
  )
}

/** Accessible on/off switch used by the settings forms. */
export function Switch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  description?: string
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-control border border-line bg-panel px-3.5 py-3">
      <div className="min-w-0">
        <p className="text-[12px] font-medium text-cream">{label}</p>
        {description && <p className="mt-0.5 text-[10.5px] leading-snug text-muted">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cx(
          'relative mt-0.5 h-5 w-9 shrink-0 rounded-full border transition',
          checked ? 'border-emerald-deep bg-emerald' : 'border-line-2 bg-line',
        )}
      >
        <span
          className={cx(
            'absolute top-0.5 size-3.5 rounded-full bg-panel shadow-sm transition-all',
            checked ? 'left-[18px]' : 'left-0.5',
          )}
        />
      </button>
    </div>
  )
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-[12px] text-muted">
      <Loader2 className="size-3.5 animate-spin text-emerald" aria-hidden /> {label}
    </span>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx('skeleton rounded-control', className)} aria-hidden />
}

/* ------------------------------------------------------------------ */
/* Chip — filter control (country, list source, entity type, risk)     */
/* ------------------------------------------------------------------ */

export function Chip({
  selected = false,
  onClick,
  children,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cx(
        'inline-flex h-7 items-center gap-1.5 rounded-full border px-3 font-mono text-[10.5px] tracking-[0.06em] whitespace-nowrap uppercase transition',
        selected
          ? 'border-emerald/70 bg-emerald/12 text-emerald-deep shadow-[0_0_18px_-8px_rgba(43,245,208,0.9)]'
          : 'border-line-2 bg-panel-2/70 text-muted hover:border-emerald/40 hover:text-cream',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* Table — hairline console table                                      */
/* ------------------------------------------------------------------ */

export function Table({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx('w-full overflow-x-auto', className)}>
      <table className="w-full border-collapse text-left">{children}</table>
    </div>
  )
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th
      className={cx(
        'border-b border-line bg-panel-2/70 px-4 py-2.5 font-mono text-[9px] font-semibold tracking-[0.12em] text-faint uppercase',
        className,
      )}
      scope="col"
    >
      {children}
    </th>
  )
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cx('border-b border-line/70 px-4 py-2.5 text-[11.5px] text-ink', className)}>{children}</td>
}

/* ------------------------------------------------------------------ */
/* Drawer — right-side detail panel                                    */
/* ------------------------------------------------------------------ */

export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
  side = 'right',
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  side?: 'right' | 'left'
}) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'Tab' && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
        )
        if (!focusable.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.setTimeout(() => panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus(), 40)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (typeof document === 'undefined' || !open) return null

  return createPortal(
    <div className="fixed inset-0 z-[95]">
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        aria-label="Close panel"
        onClick={onClose}
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={{ x: side === 'right' ? '100%' : '-100%' }}
        animate={{ x: 0 }}
        exit={{ x: side === 'right' ? '100%' : '-100%'}}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className={cx(
          'absolute inset-y-0 flex w-full max-w-[440px] flex-col border-line bg-panel shadow-2xl',
          side === 'right' ? 'right-0 border-l' : 'left-0 border-r',
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <p className="caps text-[9px] text-emerald-deep">{description ?? 'Detail'}</p>
            <h2 className="mt-1.5 font-display text-[15px] font-semibold tracking-[0.02em] text-cream">{title}</h2>
          </div>
          <button
            data-autofocus
            onClick={onClose}
            aria-label="Close"
            className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-muted transition hover:border-emerald/50 hover:text-cream"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
      </motion.div>
    </div>,
    document.body,
  )
}
