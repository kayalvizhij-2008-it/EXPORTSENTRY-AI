/*
  Demo state store.

  The hackathon build has no database behind it, so records, preferences and
  progress are persisted in localStorage. Everything starts from the curated
  sample data in the shared engine, and "Reset demo data" restores it.
*/
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { ACTIVITY, SHIPMENTS, type ShipmentStatus, type ShipmentSummary } from '../shared/engine'

export interface ShipmentRecord extends ShipmentSummary {
  owner: string
  incoterms: string
  hsCode: string
  notes: string
}

export interface Preferences {
  workspaceName: string
  contactEmail: string
  reportingCurrency: 'EUR' | 'USD' | 'INR'
  autoAnalyse: boolean
  notifyCritical: boolean
  includeIncentives: boolean
  compactTables: boolean
  reportFooter: string
}

export type NewShipmentInput = {
  reference: string
  product: string
  destination: string
  value: string
  readiness: number
  status: ShipmentStatus
  owner: string
  incoterms: string
  hsCode: string
  notes: string
}

export interface DemoState {
  version: 1
  records: ShipmentRecord[]
  preferences: Preferences
  completedActions: string[]
  acknowledged: string[]
  updatedAt: string
}

export const DESTINATION_FLAGS: Record<string, string> = {
  Germany: '🇩🇪',
  Netherlands: '🇳🇱',
  'United States': '🇺🇸',
  'United Arab Emirates': '🇦🇪',
  'United Kingdom': '🇬🇧',
  France: '🇫🇷',
  Japan: '🇯🇵',
  Australia: '🇦🇺',
  Singapore: '🇸🇬',
  Canada: '🇨🇦',
}

export const DESTINATIONS = Object.keys(DESTINATION_FLAGS)

export const DEFAULT_PREFERENCES: Preferences = {
  workspaceName: 'Tamil Nadu Textile Exports',
  contactEmail: 'docs@tn-textiles.example',
  reportingCurrency: 'EUR',
  autoAnalyse: true,
  notifyCritical: true,
  includeIncentives: true,
  compactTables: false,
  reportFooter: 'Prepared with EXPORTSENTRY AI demo build. Synthetic data — human verification required before filing.',
}

const STORAGE_KEY = 'exportsentry.demo.v2'

const SEED_META: Record<string, Pick<ShipmentRecord, 'owner' | 'incoterms' | 'hsCode' | 'notes'>> = {
  'SHP-2026-0142': {
    owner: 'Kayalvizhi J',
    incoterms: 'FOB Chennai',
    hsCode: '5208 52 90',
    notes: 'Demo workspace. Quantity mismatch between invoice and packing list is still open.',
  },
  'SHP-2026-0139': {
    owner: 'Harini S',
    incoterms: 'CIF Rotterdam',
    hsCode: '6302 21 00',
    notes: 'Home textiles. Filing review passed; invoice copy archived.',
  },
  'SHP-2026-0135': {
    owner: 'Yashaswini M',
    incoterms: 'FOB Chennai',
    hsCode: '7325 99 90',
    notes: 'Machined castings. Buyer address differs between invoice and purchase order.',
  },
  'SHP-2026-0128': {
    owner: 'Aarthi L',
    incoterms: 'CFR Jebel Ali',
    hsCode: '0909 31 00',
    notes: 'Cumin seed on hold pending a phytosanitary certificate copy.',
  },
  'SHP-2026-0121': {
    owner: 'Kayalvizhi J',
    incoterms: 'FOB Tuticorin',
    hsCode: '5205 11 00',
    notes: 'Cotton yarn. All three commercial documents reconciled.',
  },
}

export function seedRecords(): ShipmentRecord[] {
  return SHIPMENTS.map((shipment) => ({
    ...shipment,
    owner: SEED_META[shipment.id]?.owner ?? 'Documentation desk',
    incoterms: SEED_META[shipment.id]?.incoterms ?? 'FOB Chennai',
    hsCode: SEED_META[shipment.id]?.hsCode ?? '0000 00 00',
    notes: SEED_META[shipment.id]?.notes ?? '',
  }))
}

export function freshState(): DemoState {
  return {
    version: 1,
    records: seedRecords(),
    preferences: { ...DEFAULT_PREFERENCES },
    completedActions: [],
    acknowledged: [],
    updatedAt: new Date().toISOString(),
  }
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function isRecord(value: unknown): value is ShipmentRecord {
  if (!isObject(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.reference === 'string' &&
    typeof value.product === 'string' &&
    typeof value.destination === 'string' &&
    typeof value.value === 'string' &&
    typeof value.owner === 'string' &&
    typeof value.readiness === 'number' &&
    ['ready', 'requires_correction', 'hold'].includes(String(value.status))
  )
}

function readPreferences(value: unknown): Preferences {
  if (!isObject(value)) return { ...DEFAULT_PREFERENCES }
  const currency = value.reportingCurrency
  return {
    workspaceName:
      typeof value.workspaceName === 'string' && value.workspaceName.trim()
        ? value.workspaceName.slice(0, 80)
        : DEFAULT_PREFERENCES.workspaceName,
    contactEmail:
      typeof value.contactEmail === 'string' ? value.contactEmail.slice(0, 120) : DEFAULT_PREFERENCES.contactEmail,
    reportingCurrency: currency === 'USD' || currency === 'INR' ? currency : 'EUR',
    autoAnalyse: typeof value.autoAnalyse === 'boolean' ? value.autoAnalyse : DEFAULT_PREFERENCES.autoAnalyse,
    notifyCritical: typeof value.notifyCritical === 'boolean' ? value.notifyCritical : DEFAULT_PREFERENCES.notifyCritical,
    includeIncentives:
      typeof value.includeIncentives === 'boolean' ? value.includeIncentives : DEFAULT_PREFERENCES.includeIncentives,
    compactTables: typeof value.compactTables === 'boolean' ? value.compactTables : DEFAULT_PREFERENCES.compactTables,
    reportFooter:
      typeof value.reportFooter === 'string' && value.reportFooter.trim()
        ? value.reportFooter.slice(0, 220)
        : DEFAULT_PREFERENCES.reportFooter,
  }
}

export function loadState(): DemoState {
  const base = freshState()
  if (typeof window === 'undefined') return base
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return base
    const parsed: unknown = JSON.parse(raw)
    if (!isObject(parsed)) return base
    const records = Array.isArray(parsed.records) ? parsed.records.filter(isRecord) : []
    return {
      version: 1,
      records: records.length ? records : base.records,
      preferences: readPreferences(parsed.preferences),
      completedActions: Array.isArray(parsed.completedActions)
        ? parsed.completedActions.filter((id): id is string => typeof id === 'string')
        : [],
      acknowledged: Array.isArray(parsed.acknowledged)
        ? parsed.acknowledged.filter((id): id is string => typeof id === 'string')
        : [],
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : base.updatedAt,
    }
  } catch {
    return base
  }
}

export function formatValue(currency: string, amount: number) {
  return `${currency} ${Math.round(amount).toLocaleString('en-IN')}`
}

export function parseValue(value: string) {
  const digits = value.replace(/[^0-9.]/g, '')
  const parsed = Number.parseFloat(digits)
  return Number.isFinite(parsed) ? parsed : 0
}

export function formatDate(date = new Date()) {
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

interface DemoStore extends DemoState {
  storageAvailable: boolean
  addRecord: (input: NewShipmentInput) => ShipmentRecord
  updateRecord: (id: string, patch: Partial<ShipmentRecord>) => void
  deleteRecord: (id: string) => void
  savePreferences: (next: Preferences) => void
  toggleAction: (id: string) => void
  acknowledge: (id: string) => void
  acknowledgeAll: () => void
  resetDemo: () => void
  exportState: () => void
}

const DemoContext = createContext<DemoStore | null>(null)

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(loadState)
  const [storageAvailable, setStorageAvailable] = useState(true)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      setStorageAvailable(true)
    } catch {
      setStorageAvailable(false)
    }
  }, [state])

  const commit = useCallback((change: (current: DemoState) => DemoState) => {
    setState((current) => ({ ...change(current), updatedAt: new Date().toISOString() }))
  }, [])

  const addRecord = useCallback(
    (input: NewShipmentInput) => {
      const id = `SHP-2026-${String(Math.floor(1000 + Math.random() * 9000))}`
      const record: ShipmentRecord = {
        id,
        reference: input.reference.trim().toUpperCase(),
        destination: input.destination,
        flag: DESTINATION_FLAGS[input.destination] ?? '🌐',
        product: input.product.trim(),
        value: input.value,
        readiness: input.readiness,
        status: input.status,
        updated: formatDate(),
        alerts: input.status === 'ready' ? 0 : input.status === 'hold' ? 5 : 3,
        owner: input.owner.trim() || 'Documentation desk',
        incoterms: input.incoterms,
        hsCode: input.hsCode,
        notes: input.notes.trim(),
      }
      commit((current) => ({ ...current, records: [record, ...current.records] }))
      return record
    },
    [commit],
  )

  const updateRecord = useCallback(
    (id: string, patch: Partial<ShipmentRecord>) => {
      commit((current) => ({
        ...current,
        records: current.records.map((record) =>
          record.id === id ? { ...record, ...patch, id: record.id, updated: formatDate() } : record,
        ),
      }))
    },
    [commit],
  )

  const deleteRecord = useCallback(
    (id: string) => {
      commit((current) => ({ ...current, records: current.records.filter((record) => record.id !== id) }))
    },
    [commit],
  )

  const savePreferences = useCallback(
    (next: Preferences) => {
      commit((current) => ({ ...current, preferences: next }))
    },
    [commit],
  )

  const toggleAction = useCallback(
    (id: string) => {
      commit((current) => ({
        ...current,
        completedActions: current.completedActions.includes(id)
          ? current.completedActions.filter((item) => item !== id)
          : [...current.completedActions, id],
      }))
    },
    [commit],
  )

  const acknowledge = useCallback(
    (id: string) => {
      commit((current) => ({
        ...current,
        acknowledged: current.acknowledged.includes(id) ? current.acknowledged : [...current.acknowledged, id],
      }))
    },
    [commit],
  )

  const acknowledgeAll = useCallback(() => {
    const ids = ACTIVITY.map((entry) => entry.id)
    commit((current) => ({
      ...current,
      acknowledged: Array.from(new Set([...current.acknowledged, ...ids])),
    }))
  }, [commit])

  const resetDemo = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Nothing to clear when storage is blocked; state is still reset below.
    }
    setState(freshState())
  }, [])

  const exportState = useCallback(() => {
    const payload = { exportedAt: new Date().toISOString(), demo: true, ...state }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'exportsentry-demo-state.json'
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }, [state])

  const value = useMemo<DemoStore>(
    () => ({
      ...state,
      storageAvailable,
      addRecord,
      updateRecord,
      deleteRecord,
      savePreferences,
      toggleAction,
      acknowledge,
      acknowledgeAll,
      resetDemo,
      exportState,
    }),
    [
      state,
      storageAvailable,
      addRecord,
      updateRecord,
      deleteRecord,
      savePreferences,
      toggleAction,
      acknowledge,
      acknowledgeAll,
      resetDemo,
      exportState,
    ],
  )

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

export function useDemoStore() {
  const value = useContext(DemoContext)
  if (!value) throw new Error('useDemoStore must be used inside DemoStoreProvider')
  return value
}
