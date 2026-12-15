import { ArrowRight, Bell, CheckCheck, Clock, FileText, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'

import { ACTIVITY } from '../shared/engine'
import { useDemoStore } from '../lib/demoStore'
import { Badge, Chip, Modal } from './ui'

const ACTIVITY_ROUTE: Record<string, string> = {
  'AC-1': '/app/shipment',
  'AC-2': '/app/documents',
  'AC-3': '/app/compliance',
  'AC-4': '/app/hs-code',
  'AC-5': '/app/report',
}

const RECENT_KEY = 'exportsentry.recent-searches'
const RECENT_LIMIT = 4

const readRecent = (): string[] => {
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string').slice(0, RECENT_LIMIT) : []
  } catch {
    return []
  }
}

const toneDot = (tone: string) =>
  tone === 'critical' ? 'bg-blocked' : tone === 'warn' ? 'bg-review' : tone === 'good' ? 'bg-clear' : 'bg-faint'

type Filter = 'all' | 'sections' | 'shipments'

/** Global search over workspace sections and the persisted shipment registry. */
export function GlobalSearch({ pages }: { pages: { to: string; label: string }[] }) {
  const { records } = useDemoStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [term, setTerm] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [recent, setRecent] = useState<string[]>(() => readRecent())

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
      if ((event.key === 'k' && (event.metaKey || event.ctrlKey)) || (event.key === '/' && !typing)) {
        event.preventDefault()
        setOpen(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const results = useMemo(() => {
    const query = term.trim().toLowerCase()
    if (!query) return []

    const pageHits = pages
      .filter((page) => page.label.toLowerCase().includes(query))
      .map((page) => ({ kind: 'Page' as const, label: page.label, hint: 'Workspace section', to: page.to }))
    const recordHits = records
      .filter((record) =>
        [record.reference, record.product, record.destination, record.owner].join(' ').toLowerCase().includes(query),
      )
      .slice(0, 5)
      .map((record) => ({
        kind: 'Shipment' as const,
        label: `${record.reference} · ${record.product}`,
        hint: `${record.flag} ${record.destination} · ${record.value}`,
        to: `/app/shipments?q=${encodeURIComponent(record.reference)}`,
      }))

    const all = [...pageHits.slice(0, 5), ...recordHits]
    if (filter === 'sections') return all.filter((r) => r.kind === 'Page')
    if (filter === 'shipments') return all.filter((r) => r.kind === 'Shipment')
    return all
  }, [pages, records, term, filter])

  const go = (to: string, label?: string) => {
    if (label) {
      const next = [label, ...recent.filter((entry) => entry !== label)].slice(0, RECENT_LIMIT)
      setRecent(next)
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next))
      } catch {
        /* storage blocked — recents just do not persist */
      }
    }
    setOpen(false)
    setTerm('')
    setFilter('all')
    navigate(to)
  }

  const clearRecent = () => {
    setRecent([])
    try {
      localStorage.removeItem(RECENT_KEY)
    } catch {
      /* ignore */
    }
  }

  const showRecent = term.trim().length === 0 && filter === 'all'

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Search workspace"
        className="flex h-8 items-center gap-2 rounded-control border border-line bg-panel/70 px-2.5 font-mono text-[11px] text-faint transition hover:border-emerald/50 hover:text-cream hover:shadow-[0_0_18px_-10px_rgba(43,245,208,0.9)]"
      >
        <Search className="size-3.5" />
        <span className="hidden md:inline">Search</span>
        <kbd className="hidden rounded border border-line bg-panel-2 px-1 text-[8.5px] lg:inline">⌘K</kbd>
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Search the workspace" description="Jump to a section or a shipment record." width="max-w-lg">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (results[0]) go(results[0].to, results[0].label)
          }}
        >
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint" />
            <input
              autoFocus
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Shipment, product, destination or page"
              aria-label="Search query"
              className="h-11 w-full rounded-control border border-line bg-panel-2 pr-3 pl-9 font-mono text-[13px] text-ink placeholder:text-faint focus:border-emerald/50 focus:ring-2 focus:ring-emerald/10 focus:outline-none"
            />
          </div>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <Chip selected={filter === 'all'} onClick={() => setFilter('all')}>All</Chip>
          <Chip selected={filter === 'sections'} onClick={() => setFilter('sections')}>Sections</Chip>
          <Chip selected={filter === 'shipments'} onClick={() => setFilter('shipments')}>Shipments</Chip>
          <span className="ml-auto font-mono text-[9px] text-faint">{results.length} hit{results.length === 1 ? '' : 's'}</span>
        </div>

        <div className="mt-3 max-h-[320px] overflow-y-auto">
          {showRecent && recent.length > 0 && (
            <div className="mb-2">
              <div className="flex items-center justify-between px-1 pb-1">
                <span className="caps flex items-center gap-1.5 text-[8px] text-faint">
                  <Clock className="size-3" /> Recent
                </span>
                <button onClick={clearRecent} className="inline-flex items-center gap-1 font-mono text-[9px] text-faint hover:text-blocked">
                  <X className="size-3" /> Clear
                </button>
              </div>
              <ul className="space-y-0.5">
                {recent.map((entry) => (
                  <li key={entry}>
                    <button
                      onClick={() => setTerm(entry)}
                      className="w-full truncate rounded-control px-2.5 py-1.5 text-left font-mono text-[11px] text-muted transition hover:bg-panel-2 hover:text-cream"
                    >
                      {entry}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {results.length === 0 ? (
            <p className="px-1 py-6 text-center font-mono text-[11.5px] text-muted">
              {term.trim()
                ? `No match for “${term.trim()}”. Try a reference like EXP-2026-0142.`
                : showRecent
                  ? 'Start typing to search eleven workspace sections and the registry.'
                  : 'No result in this filter — switch back to All.'}
            </p>
          ) : (
            <ul className="space-y-1">
              {results.map((result) => (
                <li key={`${result.kind}-${result.label}`}>
                  <button
                    onClick={() => go(result.to, result.label)}
                    className="group flex w-full items-center gap-3 rounded-control border border-transparent px-2.5 py-2 text-left transition hover:border-emerald/30 hover:bg-emerald/[0.06]"
                  >
                    <span
                      className={`grid size-7 shrink-0 place-items-center rounded-md border ${
                        result.kind === 'Shipment'
                          ? 'border-review/30 bg-review/10 text-review'
                          : 'border-emerald/25 bg-emerald/10 text-emerald'
                      }`}
                    >
                      {result.kind === 'Shipment' ? <FileText className="size-3.5" /> : <Search className="size-3.5" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-[11.5px] font-medium text-cream">{result.label}</span>
                      <span className="block truncate text-[9.5px] text-faint">{result.hint}</span>
                    </span>
                    <ArrowRight className="size-3.5 shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-emerald" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="mt-2 border-t border-line pt-2 font-mono text-[9px] text-faint">
          Enter opens the first result · Esc closes
        </p>
      </Modal>
    </>
  )
}

/** Activity notifications with a persisted "read" state. */
export function NotificationBell() {
  const { acknowledged, acknowledge, acknowledgeAll } = useDemoStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointer = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const unread = ACTIVITY.filter((entry) => !acknowledged.includes(entry.id)).length

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((value) => !value)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
        className="relative grid size-8 place-items-center rounded-control border border-line bg-panel text-muted transition hover:border-line-2 hover:text-cream"
      >
        <Bell className="size-3.5" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[8px] font-semibold text-white">
            {unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-[300px] overflow-hidden rounded-card border border-line bg-panel shadow-lift">
          <div className="flex items-center justify-between border-b border-line px-3.5 py-2.5">
            <p className="text-[11.5px] font-semibold text-cream">Workspace activity</p>
            <button onClick={acknowledgeAll} className="inline-flex items-center gap-1 text-[9.5px] font-medium text-emerald-deep hover:underline">
              <CheckCheck className="size-3" /> Mark read
            </button>
          </div>
          <ul className="divide-y divide-line">
            {ACTIVITY.map((entry) => {
              const read = acknowledged.includes(entry.id)
              return (
                <li key={entry.id}>
                  <button
                    onClick={() => {
                      acknowledge(entry.id)
                      setOpen(false)
                      navigate(ACTIVITY_ROUTE[entry.id] ?? '/app')
                    }}
                    className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left transition hover:bg-panel-2"
                  >
                    <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${read ? 'bg-line-2' : toneDot(entry.tone)}`} />
                    <span className="min-w-0 flex-1">
                      <span className={`block text-[10.5px] leading-snug ${read ? 'text-muted' : 'font-medium text-cream'}`}>{entry.title}</span>
                      <span className="block truncate text-[9px] text-faint">{entry.detail} · {entry.at}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="border-t border-line px-3.5 py-2">
            <Badge tone="neutral">Demo feed · sample events</Badge>
          </div>
        </div>
      )}
    </div>
  )
}
