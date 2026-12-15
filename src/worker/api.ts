import { Hono } from 'hono'
import { cors } from 'hono/cors'

import {
  ACTIVITY,
  COMPLIANCE,
  DEMO_ANALYSIS,
  DEMO_DOCUMENTS,
  DEMO_SHIPMENT,
  DESTINATION_MIX,
  EXPORTER,
  READINESS_TREND,
  SHIPMENTS,
  analyze,
  answerQuestion,
  hsSuggest,
  seedAudit,
  type DocType,
  type ShipmentDocument,
} from '../shared/engine'
import { buildReportPdf } from './pdf'

/*
  Portable demo API shared by both runtimes:
  - Cloudflare Worker (src/worker/index.ts) adds the static-asset fallback.
  - Vercel Edge Function (api/[...route].ts) serves the same routes.

  It computes findings server-side from the shared deterministic engine, so the
  UI is never showing a hard-coded "success" that the backend did not produce.
  Uploads are simulated extraction profiles: no OCR or LLM runs in this build.
*/

const app = new Hono()

/*
  The SPA and the API are served from the same origin in production, but the
  demo is often opened from another origin in development (or a split
  frontend/backend deploy). Allow cross-origin reads of the read-only demo API.
*/
app.use('/api/*', cors({ origin: '*', maxAge: 86400 }))

const jsonError = (message: string, status = 400) => Response.json({ error: message }, { status })

const isDocType = (value: unknown): value is DocType =>
  value === 'commercial_invoice' || value === 'packing_list' || value === 'bill_of_lading' || value === 'purchase_order'

const OVERVIEW = {
  exporter: EXPORTER,
  kpis: {
    activeShipments: SHIPMENTS.filter((s) => s.status !== 'ready').length + 2,
    openAlerts: SHIPMENTS.reduce((sum, s) => sum + s.alerts, 0),
    averageReadiness: Math.round(SHIPMENTS.reduce((sum, s) => sum + s.readiness, 0) / SHIPMENTS.length),
    valueUnderReview: 'EUR 92,600',
    documentsProcessed: 14,
    correctedBeforeFiling: 6,
  },
  trend: READINESS_TREND,
  destinations: DESTINATION_MIX,
  activity: ACTIVITY,
  demo: {
    reference: DEMO_SHIPMENT.reference,
    score: DEMO_ANALYSIS.risk.overall,
    status: DEMO_ANALYSIS.risk.status,
    findings: DEMO_ANALYSIS.discrepancies.length,
  },
}

app.get('/api/health', (c) => c.json({ ok: true, service: 'exportsentry-demo', demoData: true }))
app.get('/api/overview', (c) => c.json(OVERVIEW))
app.get('/api/shipments', (c) => c.json({ shipments: SHIPMENTS }))
app.get('/api/exporter', (c) => c.json({ exporter: EXPORTER }))
app.get('/api/audit', (c) => c.json({ audit: seedAudit() }))

app.get('/api/shipments/:id', (c) => {
  const id = c.req.param('id')
  if (id !== DEMO_SHIPMENT.id && id !== DEMO_SHIPMENT.reference) {
    return c.json({ error: 'This summary shipment has no full document set in the demo build.', summaryOnly: true }, 404)
  }
  return c.json(analyze(DEMO_DOCUMENTS))
})

app.post('/api/shipments/:id/validate', async (c) => {
  /*
    An empty body means "re-run the demo documents"; a body that exists but is
    not valid JSON is a client error and must not silently produce a different
    analysis than the caller asked for.
  */
  const raw = await c.req.text().catch(() => '')
  let body: unknown = {}
  if (raw.trim().length > 0) {
    try {
      body = JSON.parse(raw)
    } catch {
      return jsonError('The request body must be valid JSON.')
    }
  }
  const documents = (body as { documents?: unknown }).documents
  const id = c.req.param('id')
  if (id !== DEMO_SHIPMENT.id && id !== DEMO_SHIPMENT.reference) {
    return jsonError('No shipment with that id exists in the demo build.', 404)
  }
  if (documents !== undefined && (!Array.isArray(documents) || documents.length > 12)) {
    return jsonError('Send at most 12 documents for validation.')
  }
  const docs = (documents as ShipmentDocument[] | undefined) ?? DEMO_DOCUMENTS
  if (docs.some((doc) => !doc || !isDocType(doc.type) || !Array.isArray(doc.fields))) {
    return jsonError('One or more documents are malformed.')
  }
  const analysis = analyze(docs)
  return c.json(analysis)
})

/** Simulated extraction: maps a demo field profile to the uploaded file. */
app.post('/api/documents/extract', async (c) => {
  let body: { type?: unknown; filename?: unknown; size?: unknown } = {}
  try {
    body = await c.req.json()
  } catch {
    return jsonError('Send a JSON object.')
  }
  if (!isDocType(body.type)) return jsonError('Choose a document type.')
  const filename = typeof body.filename === 'string' ? body.filename.slice(0, 160) : 'upload'
  const source = DEMO_DOCUMENTS.find((doc) => doc.type === body.type)
  if (!source) return jsonError('No demo extraction profile exists for that type.', 422)
  const id = `DOC-UP-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
  const document: ShipmentDocument = {
    ...source,
    id,
    number: `${source.number} · uploaded copy`,
    uploadedAt: new Date().toISOString(),
    origin: 'upload',
    status: 'needs_review',
    note: `Demo extraction profile applied to “${filename}”. No OCR or LLM was executed; field values are curated and must be verified.`,
  }
  return c.json({
    document,
    simulated: true,
    extraction: {
      engine: 'Demo extraction profile',
      pages: source.pages,
      fields: source.fields.length,
      lowConfidence: source.fields.filter((field) => field.confidence < 0.75).length,
    },
  })
})

app.post('/api/hs-suggest', async (c) => {
  let body: { description?: unknown } = {}
  try {
    body = await c.req.json()
  } catch {
    return jsonError('Send a JSON object.')
  }
  const description = typeof body.description === 'string' ? body.description.trim() : ''
  if (description.length < 8) return jsonError('Describe the product in at least 8 characters.')
  return c.json({
    candidates: hsSuggest(description.slice(0, 500)),
    verificationRequired: true,
    note: 'Evidence-strength ranking from a demo classifier. Not a binding tariff ruling.',
  })
})

app.post('/api/ask', async (c) => {
  let body: { question?: unknown } = {}
  try {
    body = await c.req.json()
  } catch {
    return jsonError('Send a JSON object.')
  }
  const question = typeof body.question === 'string' ? body.question.trim() : ''
  if (!question) return jsonError('Ask a question.')
  if (question.length > 600) return jsonError('Please keep the question under 600 characters.')
  return c.json(answerQuestion(question))
})

app.get('/api/compliance', (c) => c.json({ compliance: COMPLIANCE, destination: DEMO_SHIPMENT.destination.country }))

app.get('/api/report/:id/pdf', (c) => {
  const id = c.req.param('id').replace(/\.pdf$/i, '')
  if (id !== DEMO_SHIPMENT.id && id !== DEMO_SHIPMENT.reference) {
    return jsonError('No report exists for that shipment in the demo build.', 404)
  }
  const pdf = buildReportPdf(analyze(DEMO_DOCUMENTS))
  return c.body(pdf.buffer as ArrayBuffer, 200, {
    'content-type': 'application/pdf',
    'content-disposition': `attachment; filename="EXPORTSENTRY-${DEMO_SHIPMENT.reference}-readiness.pdf"`,
    'cache-control': 'no-store',
    'x-demo-data': 'true',
  })
})

app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404))

export const api = app
