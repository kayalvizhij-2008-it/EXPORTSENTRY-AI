import type { Analysis, AssistantAnswer, DocType, HsCandidate, ShipmentDocument, ShipmentSummary } from '../shared/engine'

type Overview = {
  exporter: unknown
  kpis: {
    activeShipments: number
    openAlerts: number
    averageReadiness: number
    valueUnderReview: string
    documentsProcessed: number
    correctedBeforeFiling: number
  }
  trend: { week: string; score: number; alerts: number }[]
  destinations: { label: string; value: number; color: string }[]
  activity: { id: string; title: string; detail: string; tone: 'critical' | 'warn' | 'good' | 'neutral'; at: string }[]
  demo: { reference: string; score: number; status: string; findings: number }
}

export class ApiError extends Error {}

/**
 * Same-origin by default. Set VITE_API_BASE_URL to point the client at a
 * separately hosted API (the demo API sends CORS headers for that case).
 */
const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '').replace(/\/+$/, '')
const apiUrl = (path: string) => `${API_BASE}${path}`

async function parse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as { error?: string } & Record<string, unknown>
  if (!res.ok) throw new ApiError(typeof data.error === 'string' ? data.error : 'The request failed. Please retry.')
  return data as T
}

export async function getOverview() {
  return parse<Overview>(await fetch(apiUrl('/api/overview')))
}

export async function getShipments() {
  return parse<{ shipments: ShipmentSummary[] }>(await fetch(apiUrl('/api/shipments')))
}

export async function getAnalysis(id: string) {
  return parse<Analysis>(await fetch(apiUrl(`/api/shipments/${encodeURIComponent(id)}`)))
}

export async function validateShipment(documents: ShipmentDocument[]) {
  return parse<Analysis>(
    await fetch(apiUrl('/api/shipments/SHP-2026-0142/validate'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ documents }),
    }),
  )
}

export async function extractDocument(type: DocType, filename: string, size: number) {
  return parse<{
    document: ShipmentDocument
    simulated: boolean
    extraction: { engine: string; pages: number; fields: number; lowConfidence: number }
  }>(
    await fetch(apiUrl('/api/documents/extract'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ type, filename, size }),
    }),
  )
}

export async function askAssistant(question: string) {
  return parse<AssistantAnswer>(
    await fetch(apiUrl('/api/ask'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question }),
    }),
  )
}

export async function suggestHs(description: string) {
  return parse<{ candidates: HsCandidate[]; verificationRequired: boolean; note: string }>(
    await fetch(apiUrl('/api/hs-suggest'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ description }),
    }),
  )
}

/** Download the server-generated PDF and hand it to the browser. */
export async function downloadReport() {
  const res = await fetch(apiUrl('/api/report/SHP-2026-0142/pdf'))
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string }
    throw new ApiError(data.error ?? 'The report could not be generated.')
  }
  const blob = await res.blob()
  if (blob.type !== 'application/pdf') throw new ApiError('The server did not return a PDF.')
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'EXPORTSENTRY-EXP-2026-0142-readiness.pdf'
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
