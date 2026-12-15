import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  FileText,
  Filter,
  Pencil,
  Plus,
  Search,
  Trash2,
  TriangleAlert,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'

import { DecodeText } from '../components/DecodeText'
import { StatusBadge } from '../components/Charts'
import { Badge, Button, ButtonLink, Card, Field, Input, Modal, Select, useToast } from '../components/ui'
import {
  DESTINATIONS,
  DESTINATION_FLAGS,
  formatValue,
  parseValue,
  useDemoStore,
  type NewShipmentInput,
  type ShipmentRecord,
} from '../lib/demoStore'
import type { ShipmentStatus } from '../shared/engine'

const STATUS_LABEL: Record<ShipmentStatus, string> = {
  ready: 'Ready to file',
  requires_correction: 'Requires correction',
  hold: 'On hold',
}

const INCOTERMS = ['FOB Chennai', 'FOB Tuticorin', 'CIF Rotterdam', 'CFR Jebel Ali', 'EXW Coimbatore', 'DAP Hamburg']

type SortKey = 'updated' | 'readiness-desc' | 'readiness-asc' | 'value-desc' | 'reference'

type FormValues = {
  reference: string
  product: string
  destination: string
  currency: string
  amount: string
  readiness: string
  status: ShipmentStatus
  owner: string
  incoterms: string
  hsCode: string
  notes: string
}

const emptyForm = (): FormValues => ({
  reference: `EXP-2026-0${100 + Math.floor(Math.random() * 800)}`,
  product: '',
  destination: 'Germany',
  currency: 'EUR',
  amount: '',
  readiness: '72',
  status: 'requires_correction',
  owner: 'Kayalvizhi J',
  incoterms: 'FOB Chennai',
  hsCode: '',
  notes: '',
})

const toForm = (record: ShipmentRecord): FormValues => {
  const currencyMatch = record.value.match(/^([A-Z]{3})\s+(.+)$/)
  return {
    reference: record.reference,
    product: record.product,
    destination: record.destination,
    currency: currencyMatch?.[1] ?? 'EUR',
    amount: (currencyMatch?.[2] ?? record.value).replace(/,/g, ''),
    readiness: String(record.readiness),
    status: record.status,
    owner: record.owner,
    incoterms: record.incoterms,
    hsCode: record.hsCode,
    notes: record.notes,
  }
}

function validate(values: FormValues, records: ShipmentRecord[], editingId?: string) {
  const errors: Partial<Record<keyof FormValues, string>> = {}
  if (!/^EXP-\d{4}-\d{3,5}$/i.test(values.reference.trim())) {
    errors.reference = 'Use the format EXP-2026-0142.'
  } else if (
    records.some(
      (record) => record.reference.toUpperCase() === values.reference.trim().toUpperCase() && record.id !== editingId,
    )
  ) {
    errors.reference = 'That reference already exists in the registry.'
  }
  if (values.product.trim().length < 3) errors.product = 'Describe the product in at least 3 characters.'
  if (!values.amount.trim() || parseValue(values.amount) <= 0) errors.amount = 'Enter a declared value above zero.'
  if (parseValue(values.amount) > 100_000_000) errors.amount = 'That value is above the demo limit.'
  const readiness = Number(values.readiness)
  if (!Number.isFinite(readiness) || readiness < 0 || readiness > 100) errors.readiness = 'Use a score from 0 to 100.'
  if (values.owner.trim().length < 2) errors.owner = 'Assign an owner.'
  if (!/^\d{4}(\s?\d{2}){0,2}$/.test(values.hsCode.trim())) errors.hsCode = 'Use 4 to 8 digits, e.g. 5208 52 90.'
  if (values.notes.length > 240) errors.notes = 'Keep the note under 240 characters.'
  return errors
}

/* ------------------------------------------------------------------ */
/* Row actions menu                                                    */
/* ------------------------------------------------------------------ */

function RowMenu({ onEdit, onDelete, onOpen }: { onEdit: () => void; onDelete: () => void; onOpen: () => void }) {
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

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((value) => !value)}
        aria-label="Row actions"
        aria-expanded={open}
        aria-haspopup="menu"
        className="grid size-7 place-items-center rounded-md border border-line bg-panel text-muted transition hover:border-line-2 hover:text-cream"
      >
        <ChevronDown className="size-3.5" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-1 w-40 overflow-hidden rounded-control border border-line bg-panel py-1 shadow-lift"
        >
          <button
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onOpen()
            }}
            className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[11px] text-ink hover:bg-panel-2"
          >
            <FileText className="size-3.5 text-faint" /> View record
          </button>
          <button
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onEdit()
            }}
            className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[11px] text-ink hover:bg-panel-2"
          >
            <Pencil className="size-3.5 text-faint" /> Edit record
          </button>
          <button
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onDelete()
            }}
            className="flex w-full items-center gap-2 border-t border-line px-3 py-1.5 text-left text-[11px] text-danger hover:bg-blocked/10"
          >
            <Trash2 className="size-3.5" /> Delete
          </button>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Create / edit form                                                  */
/* ------------------------------------------------------------------ */

function ShipmentForm({
  initial,
  editing,
  onSave,
  onClose,
}: {
  initial: FormValues
  editing: ShipmentRecord | null
  onSave: (input: NewShipmentInput) => void
  onClose: () => void
}) {
  const { records } = useDemoStore()
  const [values, setValues] = useState<FormValues>(initial)
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({})
  const [touched, setTouched] = useState(false)

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }))
    if (touched) setErrors(validate({ ...values, [key]: value }, records, editing?.id))
  }

  const submit = () => {
    setTouched(true)
    const next = validate(values, records, editing?.id)
    setErrors(next)
    if (Object.keys(next).length) return
    onSave({
      reference: values.reference,
      product: values.product,
      destination: values.destination,
      value: formatValue(values.currency, parseValue(values.amount)),
      readiness: Number(values.readiness),
      status: values.status,
      owner: values.owner,
      incoterms: values.incoterms,
      hsCode: values.hsCode.trim(),
      notes: values.notes,
    })
  }

  const errorFor = (key: keyof FormValues) => (errors[key] ? <p className="mt-1 text-[10px] text-danger">{errors[key]}</p> : null)
  const invalid = (key: keyof FormValues) => (errors[key] ? true : undefined)

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
      noValidate
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Shipment reference" hint="Format EXP-2026-0142. Must be unique.">
          <Input value={values.reference} onChange={(event) => set('reference', event.target.value)} aria-invalid={invalid('reference')} />
          {errorFor('reference')}
        </Field>
        <Field label="Product">
          <Input
            value={values.product}
            onChange={(event) => set('product', event.target.value)}
            placeholder="Cotton woven twill"
            aria-invalid={invalid('product')}
          />
          {errorFor('product')}
        </Field>
        <Field label="Destination">
          <Select value={values.destination} onChange={(event) => set('destination', event.target.value)} className="h-10 w-full">
            {DESTINATIONS.map((destination) => (
              <option key={destination} value={destination}>
                {DESTINATION_FLAGS[destination]} {destination}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Declaration status">
          <Select
            value={values.status}
            onChange={(event) => set('status', event.target.value as ShipmentStatus)}
            className="h-10 w-full"
          >
            {(Object.keys(STATUS_LABEL) as ShipmentStatus[]).map((status) => (
              <option key={status} value={status}>
                {STATUS_LABEL[status]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Declared value" hint="Registry value only; the invoice stays the source of truth.">
          <div className="flex gap-2">
            <Select value={values.currency} onChange={(event) => set('currency', event.target.value)} className="h-10 w-[86px]">
              {['EUR', 'USD', 'INR', 'AED', 'GBP'].map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </Select>
            <Input
              inputMode="decimal"
              value={values.amount}
              onChange={(event) => set('amount', event.target.value)}
              placeholder="12500"
              aria-invalid={invalid('amount')}
            />
          </div>
          {errorFor('amount')}
        </Field>
        <Field label="Readiness score" hint={editing?.id === 'SHP-2026-0142' ? 'The demo workspace score still comes from the engine.' : '0–100, used for the registry row.'}>
          <Input
            inputMode="numeric"
            value={values.readiness}
            onChange={(event) => set('readiness', event.target.value)}
            aria-invalid={invalid('readiness')}
          />
          {errorFor('readiness')}
        </Field>
        <Field label="Documentation owner">
          <Input value={values.owner} onChange={(event) => set('owner', event.target.value)} aria-invalid={invalid('owner')} />
          {errorFor('owner')}
        </Field>
        <Field label="Incoterms">
          <Select value={values.incoterms} onChange={(event) => set('incoterms', event.target.value)} className="h-10 w-full">
            {INCOTERMS.map((term) => (
              <option key={term} value={term}>
                {term}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="HS code">
          <Input
            value={values.hsCode}
            onChange={(event) => set('hsCode', event.target.value)}
            placeholder="5208 52 90"
            aria-invalid={invalid('hsCode')}
          />
          {errorFor('hsCode')}
        </Field>
        <Field label="Note" hint={`${values.notes.length}/240 characters`} className="sm:col-span-2">
          <textarea
            value={values.notes}
            onChange={(event) => set('notes', event.target.value)}
            rows={3}
            aria-invalid={invalid('notes')}
            className="w-full resize-none rounded-control border border-line bg-panel px-3 py-2.5 text-[12.5px] text-ink placeholder:text-faint focus:border-emerald/50 focus:ring-2 focus:ring-emerald/10 focus:outline-none"
            placeholder="What should the next reviewer know?"
          />
          {errorFor('notes')}
        </Field>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="text-[10px] text-faint">Saved to this browser only. Reset from Settings → Demo data.</p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm">
            {editing ? 'Save record' : 'Create shipment'}
          </Button>
        </div>
      </div>
    </form>
  )
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function ShipmentsPage() {
  const { records, addRecord, updateRecord, deleteRecord, updatedAt } = useDemoStore()
  const { push } = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const [search, setSearch] = useState(params.get('q') ?? '')
  const [status, setStatus] = useState<'all' | ShipmentStatus>('all')
  const [destination, setDestination] = useState('all')
  const [sort, setSort] = useState<SortKey>('updated')
  const [pageSize, setPageSize] = useState(4)
  const [page, setPage] = useState(1)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ShipmentRecord | null>(null)
  const [initialForm, setInitialForm] = useState<FormValues>(emptyForm)
  const [detail, setDetail] = useState<ShipmentRecord | null>(null)
  const [pendingDelete, setPendingDelete] = useState<ShipmentRecord | null>(null)

  useEffect(() => {
    setSearch(params.get('q') ?? '')
  }, [params])

  useEffect(() => {
    setPage(1)
  }, [search, status, destination, sort, pageSize])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    const rows = records.filter((record) => {
      if (status !== 'all' && record.status !== status) return false
      if (destination !== 'all' && record.destination !== destination) return false
      if (!term) return true
      return [record.reference, record.product, record.destination, record.owner, record.hsCode]
        .join(' ')
        .toLowerCase()
        .includes(term)
    })
    const sorted = [...rows]
    if (sort === 'readiness-desc') sorted.sort((a, b) => b.readiness - a.readiness)
    if (sort === 'readiness-asc') sorted.sort((a, b) => a.readiness - b.readiness)
    if (sort === 'value-desc') sorted.sort((a, b) => parseValue(b.value) - parseValue(a.value))
    if (sort === 'reference') sorted.sort((a, b) => b.reference.localeCompare(a.reference))
    return sorted
  }, [records, search, status, destination, sort])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * pageSize
  const visible = filtered.slice(start, start + pageSize)
  const filtersActive = Boolean(search.trim()) || status !== 'all' || destination !== 'all' || sort !== 'updated'

  const clearFilters = () => {
    setSearch('')
    setStatus('all')
    setDestination('all')
    setSort('updated')
  }

  const openCreate = () => {
    setEditing(null)
    setInitialForm(emptyForm())
    setFormOpen(true)
  }

  const openEdit = (record: ShipmentRecord) => {
    setEditing(record)
    setInitialForm(toForm(record))
    setFormOpen(true)
  }

  const save = (input: NewShipmentInput) => {
    if (editing) {
      updateRecord(editing.id, { ...input, flag: DESTINATION_FLAGS[input.destination] ?? editing.flag })
      push(`${input.reference} updated and saved.`, 'success')
    } else {
      const created = addRecord(input)
      push(`${created.reference} added to the demo registry.`, 'success')
    }
    setFormOpen(false)
    setEditing(null)
  }

  const confirmDelete = () => {
    if (!pendingDelete) return
    deleteRecord(pendingDelete.id)
    push(`${pendingDelete.reference} removed. Reset demo data in Settings to restore it.`, 'info')
    setPendingDelete(null)
    setDetail(null)
  }

  const stats = [
    { label: 'Registry records', value: String(records.length), note: 'Persisted in this browser' },
    { label: 'Needs attention', value: String(records.filter((record) => record.status !== 'ready').length), note: 'Correction or hold' },
    {
      label: 'Average readiness',
      value: `${Math.round(records.reduce((sum, record) => sum + record.readiness, 0) / Math.max(1, records.length))}/100`,
      note: 'Registry rows only',
    },
    { label: 'Last saved', value: new Date(updatedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }), note: 'Local demo state' },
  ]

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="caps flex items-center gap-2 text-[8.5px] text-emerald">
            <span className="size-1 shrink-0 rounded-full bg-emerald shadow-[0_0_8px_var(--color-emerald)]" aria-hidden />
            Shipment registry
          </p>
          <h1 className="display mt-2 text-[clamp(1.6rem,1.2rem+1.2vw,2.1rem)] text-cream">
            <DecodeText text="Every consignment, one register" duration={950} speed={30} />
          </h1>
          <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-muted">
            Search, filter and maintain the demo portfolio. Edits are saved locally in this browser; the full document
            workspace exists for EXP-2026-0142.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate('/app/shipment')}>
            <FileText className="size-3.5" /> Open demo workspace
          </Button>
          <Button size="sm" onClick={openCreate}>
            <Plus className="size-3.5" /> New shipment
          </Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-4">
            <p className="text-[24px] leading-none font-medium tracking-[-0.05em] text-cream">{stat.value}</p>
            <p className="mt-1.5 text-[11px] font-medium text-ink">{stat.label}</p>
            <p className="text-[9.5px] text-faint">{stat.note}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-4 overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
          <div className="relative min-w-[190px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-faint" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search reference, product, buyer or owner"
              aria-label="Search shipments"
              className="h-9 w-full rounded-control border border-line bg-panel-2 pr-8 pl-8 text-[12px] text-ink placeholder:text-faint focus:border-emerald/50 focus:ring-2 focus:ring-emerald/10 focus:outline-none"
            />
            {search && (
              <button onClick={() => setSearch('')} aria-label="Clear search" className="absolute top-1/2 right-2 -translate-y-1/2 text-faint hover:text-cream">
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <Select value={status} onChange={(event) => setStatus(event.target.value as typeof status)} aria-label="Filter by status">
            <option value="all">All statuses</option>
            <option value="requires_correction">Requires correction</option>
            <option value="hold">On hold</option>
            <option value="ready">Ready to file</option>
          </Select>
          <Select value={destination} onChange={(event) => setDestination(event.target.value)} aria-label="Filter by destination">
            <option value="all">All destinations</option>
            {Array.from(new Set(records.map((record) => record.destination))).map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </Select>
          <Select value={sort} onChange={(event) => setSort(event.target.value as SortKey)} aria-label="Sort records">
            <option value="updated">Newest first</option>
            <option value="readiness-desc">Readiness high → low</option>
            <option value="readiness-asc">Readiness low → high</option>
            <option value="value-desc">Value high → low</option>
            <option value="reference">Reference A → Z</option>
          </Select>
          {filtersActive && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <Filter className="size-3.5" /> Clear
            </Button>
          )}
        </div>

        {visible.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <span className="mx-auto grid size-11 place-items-center rounded-full bg-panel-2 text-faint">
              <Search className="size-5" />
            </span>
            <p className="mt-3 text-[14px] font-semibold text-cream">No shipments match these filters</p>
            <p className="mt-1 text-[11.5px] text-muted">Try a different reference, status or destination.</p>
            <div className="mt-4 flex justify-center gap-2">
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
              <Button size="sm" onClick={openCreate}>
                <Plus className="size-3.5" /> Add shipment
              </Button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-left">
              <thead>
                <tr className="border-b border-line bg-panel-2/70">
                  {['Shipment', 'Destination', 'Value', 'Readiness', 'Status', 'Owner', 'Updated', 'Action'].map((head) => (
                    <th key={head} scope="col" className="px-4 py-2 text-[9px] font-semibold tracking-[0.08em] text-faint uppercase">
                      {head === 'Action' ? <span className="sr-only">Action</span> : head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((record) => (
                  <tr key={record.id} className="border-b border-line/70 last:border-0 hover:bg-panel-2/50">
                    <td className="px-4 py-2.5">
                      <button onClick={() => setDetail(record)} className="text-left">
                        <p className="text-[11.5px] font-semibold text-cream hover:text-emerald-deep">{record.reference}</p>
                        <p className="text-[9.5px] text-faint">{record.product}</p>
                      </button>
                    </td>
                    <td className="px-4 py-2.5 text-[11px] text-muted">
                      {record.flag} {record.destination}
                    </td>
                    <td className="px-4 py-2.5 text-[11px] text-ink">{record.value}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`text-[12px] font-semibold ${record.readiness >= 85 ? 'text-emerald-deep' : record.readiness >= 60 ? 'text-gold' : 'text-danger'}`}
                      >
                        {record.readiness}
                      </span>
                      <span className="text-[9px] text-faint">/100</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={record.status} />
                    </td>
                    <td className="px-4 py-2.5 text-[10.5px] text-muted">{record.owner}</td>
                    <td className="px-4 py-2.5 text-[10px] text-faint">{record.updated}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setDetail(record)}
                          className="rounded-md px-2 py-1 text-[10px] font-medium text-emerald-deep hover:bg-emerald-soft"
                        >
                          Open
                        </button>
                        <RowMenu onOpen={() => setDetail(record)} onEdit={() => openEdit(record)} onDelete={() => setPendingDelete(record)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-2.5">
          <p className="text-[10px] text-faint">
            Showing {filtered.length === 0 ? 0 : start + 1}–{Math.min(start + pageSize, filtered.length)} of {filtered.length} ·{' '}
            {pageSize} per page
          </p>
          <div className="flex items-center gap-2">
            <Select value={String(pageSize)} onChange={(event) => setPageSize(Number(event.target.value))} aria-label="Rows per page">
              {[4, 8, 12].map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </Select>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
                className="grid size-7 place-items-center rounded-md border border-line bg-panel text-muted disabled:opacity-40"
              >
                <ChevronLeft className="size-3.5" />
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                <button
                  key={number}
                  onClick={() => setPage(number)}
                  aria-current={number === currentPage ? 'page' : undefined}
                  className={`size-7 rounded-md text-[10.5px] font-medium ${number === currentPage ? 'bg-forest text-white' : 'border border-line bg-panel text-muted hover:text-cream'}`}
                >
                  {number}
                </button>
              ))}
              <button
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
                className="grid size-7 place-items-center rounded-md border border-line bg-panel text-muted disabled:opacity-40"
              >
                <ChevronRight className="size-3.5" />
              </button>
            </div>
          </div>
        </div>
      </Card>

      <p className="mt-3 text-[10px] text-faint">
        Registry rows are demo records. Only EXP-2026-0142 has a full invoice, packing list and bill of lading workspace.
        Deleting a row does not delete the demo shipment itself.
      </p>

      <Modal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        title={editing ? `Edit ${editing.reference}` : 'Add a shipment'}
        description={editing ? 'Update the registry entry. Required fields are validated before saving.' : 'Create a registry entry for the demo portfolio. Required fields are validated before saving.'}
        width="max-w-3xl"
      >
        <ShipmentForm
          key={editing?.id ?? 'new'}
          initial={initialForm}
          editing={editing}
          onSave={save}
          onClose={() => {
            setFormOpen(false)
            setEditing(null)
          }}
        />
      </Modal>

      <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title={detail ? `${detail.reference} · ${detail.destination}` : 'Shipment'} description="Registry record — synthetic demo data.">
        {detail && (
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={detail.status} />
              <Badge tone="neutral">{detail.owner}</Badge>
              <Badge tone="gold">Demo record</Badge>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
              {[
                ['Product', detail.product],
                ['Declared value', detail.value],
                ['Readiness', `${detail.readiness}/100`],
                ['Destination', `${detail.flag} ${detail.destination}`],
                ['Incoterms', detail.incoterms],
                ['HS code', detail.hsCode],
                ['Open findings', String(detail.alerts)],
                ['Updated', detail.updated],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="caps text-[7.5px] text-faint">{label}</dt>
                  <dd className="mt-0.5 text-[11px] font-medium text-cream">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 rounded-lg border border-line bg-panel-2 px-3 py-2.5 text-[10.5px] leading-relaxed text-muted">
              {detail.notes || 'No note recorded for this shipment.'}
            </p>
            {detail.id === 'SHP-2026-0142' ? (
              <Button className="mt-4 w-full" size="sm" onClick={() => navigate('/app/shipment')}>
                Open full analysis workspace <ArrowRight className="size-3.5" />
              </Button>
            ) : (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-gold/25 bg-gold-soft px-3 py-2.5 text-[10px] leading-relaxed text-gold">
                <CircleAlert className="mt-0.5 size-3.5 shrink-0" />
                <span>This record is summary-only in the demo build. Only EXP-2026-0142 ships with a complete document set.</span>
              </div>
            )}
            <div className="mt-3 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => openEdit(detail)}>
                <Pencil className="size-3.5" /> Edit
              </Button>
              <Button variant="outline" size="sm" className="text-danger" onClick={() => setPendingDelete(detail)}>
                <Trash2 className="size-3.5" /> Delete
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Delete this shipment record?"
        description="This removes the row from the demo registry in this browser."
        width="max-w-md"
      >
        <div className="flex items-start gap-3 rounded-control border border-danger/25 bg-blocked/10 px-3 py-3">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-danger" />
          <p className="text-[11px] leading-relaxed text-muted">
            <span className="font-semibold text-cream">{pendingDelete?.reference}</span> will disappear from the registry
            and dashboard table. The sample analysis and PDF for EXP-2026-0142 stay available, and Settings → Demo data
            can restore every record.
          </p>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => setPendingDelete(null)}>
            Keep record
          </Button>
          <Button size="sm" className="bg-danger text-white hover:bg-blocked" onClick={confirmDelete}>
            <Trash2 className="size-3.5" /> Delete record
          </Button>
        </div>
      </Modal>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-panel px-4 py-3">
        <p className="text-[10.5px] text-muted">
          Need the full picture? The shipment workspace compares documents and explains every finding.
        </p>
        <ButtonLink to="/app/shipment" variant="outline" size="sm">
          Run the demo analysis <ArrowUpRight className="size-3.5" />
        </ButtonLink>
      </div>
    </>
  )
}
