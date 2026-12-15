import { CheckCircle2, Loader2, X, XCircle } from 'lucide-react'
import { AnimatePresence, motion, type HTMLMotionProps } from 'motion/react'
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
        <path d="M20 3.5 35 12v16L20 36.5 5 28V12z" fill="none" stroke="#3ee0a3" strokeWidth="1.5" />
        <path d="M20 11 28 15.6v8.8L20 29l-8-4.6v-8.8z" fill="#3ee0a3" opacity="0.16" stroke="#3ee0a3" strokeWidth="1" />
        <circle cx="20" cy="20" r="3.2" fill="#d9bd85" />
        <path d="M20 3.5v9M35 12l-7 4M35 28l-7-4M20 36.5v-9M5 28l7-4M5 12l7 4" stroke="#3ee0a3" strokeOpacity="0.45" />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-cream">EXPORTSENTRY</span>
          <span className="caps mt-1 text-[8.5px] text-emerald">Intelligence</span>
        </span>
      )}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

type Variant = 'primary' | 'outline' | 'ghost' | 'gold' | 'dark'
type Size = 'sm' | 'md' | 'lg'

const buttonStyles = (variant: Variant, size: Size, className?: string) =>
  cx(
    'inline-flex items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap transition-[background-color,border-color,color,transform,box-shadow] duration-200 disabled:pointer-events-none disabled:opacity-45 active:translate-y-px',
    size === 'sm' && 'h-8 px-3 text-[12.5px]',
    size === 'md' && 'h-10 px-4 text-[13.5px]',
    size === 'lg' && 'h-12 px-6 text-[14.5px]',
    variant === 'primary' && 'bg-emerald text-[#04140d] shadow-[0_10px_35px_-16px_rgba(62,224,163,0.75)] hover:bg-[#64eab8]',
    variant === 'gold' && 'bg-gold text-[#1a1408] hover:bg-[#e7d2a4]',
    variant === 'outline' && 'border border-line-2 bg-white/[0.02] text-ink hover:border-emerald/50 hover:bg-emerald/[0.06]',
    variant === 'ghost' && 'text-muted hover:bg-white/[0.05] hover:text-cream',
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

type Tone = 'good' | 'warn' | 'bad' | 'neutral' | 'gold' | 'emerald'

const toneClasses: Record<Tone, string> = {
  good: 'border-emerald/25 bg-emerald/10 text-emerald',
  emerald: 'border-emerald/25 bg-emerald/10 text-emerald',
  warn: 'border-warn/25 bg-warn/10 text-warn',
  bad: 'border-danger/25 bg-danger/10 text-danger',
  neutral: 'border-line-2 bg-white/[0.03] text-muted',
  gold: 'border-gold/25 bg-gold/10 text-gold',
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
    <span className={cx('inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium whitespace-nowrap', toneClasses[tone], className)}>
      {dot && <span className={cx('size-1.5 rounded-full', tone === 'bad' ? 'bg-danger' : tone === 'warn' ? 'bg-warn' : tone === 'gold' ? 'bg-gold' : 'bg-emerald')} aria-hidden />}
      {children}
    </span>
  )
}

export function Meter({ value, tone = 'emerald', className }: { value: number; tone?: 'emerald' | 'gold' | 'bad' | 'warn'; className?: string }) {
  return (
    <div className={cx('h-1.5 w-full overflow-hidden rounded-full bg-line/80', className)} role="presentation">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className={cx(
          'h-full rounded-full',
          tone === 'emerald' && 'bg-emerald',
          tone === 'gold' && 'bg-gold',
          tone === 'warn' && 'bg-warn',
          tone === 'bad' && 'bg-danger',
        )}
      />
    </div>
  )
}

export function Reveal({ delay = 0, y = 22, className, ...rest }: HTMLMotionProps<'div'> & { delay?: number; y?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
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
              <button onClick={onClose} aria-label="Close" className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition hover:bg-white/5 hover:text-cream">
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
        'h-9 rounded-control border border-line bg-white px-2.5 text-[12px] text-ink transition hover:border-line-2 focus:border-emerald/50 focus:outline-none focus:ring-2 focus:ring-emerald/10',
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
    <div className="flex items-start justify-between gap-4 rounded-control border border-line bg-white px-3.5 py-3">
      <div className="min-w-0">
        <p className="text-[12px] font-medium text-forest">{label}</p>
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
            'absolute top-0.5 size-3.5 rounded-full bg-white shadow-sm transition-all',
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
