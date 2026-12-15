/*
  API smoke test — hits every route in src/worker/api.ts and asserts status,
  payload shape and error handling. Works against any base URL:

    node scripts/api-smoke.mjs                       # http://localhost:5305
    node scripts/api-smoke.mjs https://example.com    # deployed URL
*/
const BASE = (process.argv[2] ?? 'http://localhost:5305').replace(/\/$/, '')

let passed = 0
const failures = []

const check = (name, condition, detail = '') => {
  if (condition) {
    passed += 1
    console.log(`  ok   ${name}`)
  } else {
    failures.push(`${name}${detail ? ` — ${detail}` : ''}`)
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`)
  }
}

const call = async (method, path, body, headers = {}) => {
  const init = { method, headers: { ...headers } }
  if (body !== undefined) {
    if (typeof body === 'string') {
      init.body = body
      init.headers['content-type'] ??= 'application/json'
    } else {
      init.body = JSON.stringify(body)
      init.headers['content-type'] = 'application/json'
    }
  }
  const res = await fetch(`${BASE}${path}`, init)
  const contentType = res.headers.get('content-type') ?? ''
  let payload = null
  if (contentType.includes('application/json')) payload = await res.json().catch(() => null)
  else if (contentType.includes('application/pdf')) payload = { bytes: (await res.arrayBuffer()).byteLength }
  else payload = { text: (await res.text()).slice(0, 200) }
  return { res, payload }
}

const DEMO_DOCS = [
  {
    type: 'commercial_invoice',
    number: 'INV-0142',
    pages: 2,
    fields: [
      { key: 'quantity', label: 'Quantity', value: '1,000 metres', page: 1, confidence: 0.96 },
      { key: 'value', label: 'Invoice value', value: 'EUR 12,500.00', page: 1, confidence: 0.98 },
    ],
  },
]

const run = async () => {
  console.log(`\nAPI smoke test → ${BASE}\n`)

  // 1. health
  {
    const { res, payload } = await call('GET', '/api/health')
    check('GET /api/health → 200 + ok flag', res.status === 200 && payload?.ok === true, `status ${res.status}`)
  }

  // 2. overview
  {
    const { res, payload } = await call('GET', '/api/overview')
    check(
      'GET /api/overview → 200 + kpis/trend/activity',
      res.status === 200 && payload?.kpis && Array.isArray(payload.trend) && Array.isArray(payload.activity),
      `status ${res.status}`,
    )
  }

  // 3. shipments
  {
    const { res, payload } = await call('GET', '/api/shipments')
    check('GET /api/shipments → 200 + array', res.status === 200 && Array.isArray(payload?.shipments), `status ${res.status}`)
  }

  // 4. exporter
  {
    const { res, payload } = await call('GET', '/api/exporter')
    check('GET /api/exporter → 200 + exporter', res.status === 200 && payload?.exporter?.name, `status ${res.status}`)
  }

  // 5. audit
  {
    const { res, payload } = await call('GET', '/api/audit')
    check('GET /api/audit → 200 + entries', res.status === 200 && Array.isArray(payload?.audit), `status ${res.status}`)
  }

  // 6. compliance
  {
    const { res, payload } = await call('GET', '/api/compliance')
    check('GET /api/compliance → 200 + checklist', res.status === 200 && Array.isArray(payload?.compliance), `status ${res.status}`)
  }

  // 7. shipment detail — both id and reference
  for (const id of ['SHP-2026-0142', 'EXP-2026-0142']) {
    const { res, payload } = await call('GET', `/api/shipments/${id}`)
    check(
      `GET /api/shipments/${id} → 200 + analysis`,
      res.status === 200 && payload?.risk && Array.isArray(payload?.discrepancies),
      `status ${res.status}`,
    )
  }

  // 8. shipment detail — unknown id must 404 with a body
  {
    const { res, payload } = await call('GET', '/api/shipments/NOPE')
    check('GET /api/shipments/unknown → 404 + JSON error', res.status === 404 && typeof payload?.error === 'string', `status ${res.status}`)
  }

  // 9. validate — no body (server falls back to demo documents)
  {
    const { res, payload } = await call('POST', '/api/shipments/SHP-2026-0142/validate')
    check('POST validate (no body) → 200 + analysis', res.status === 200 && payload?.risk?.overall, `status ${res.status}`)
  }

  // 10. validate — explicit documents
  {
    const { res, payload } = await call('POST', '/api/shipments/SHP-2026-0142/validate', { documents: DEMO_DOCS })
    check('POST validate (documents[]) → 200', res.status === 200 && Array.isArray(payload?.discrepancies), `status ${res.status}`)
  }

  // 11. validate — malformed documents
  {
    const { res, payload } = await call('POST', '/api/shipments/SHP-2026-0142/validate', { documents: [{ type: 'nope' }] })
    check('POST validate (malformed doc) → 400', res.status === 400 && typeof payload?.error === 'string', `status ${res.status}`)
  }

  // 12. validate — too many documents
  {
    const { res, payload } = await call('POST', '/api/shipments/SHP-2026-0142/validate', {
      documents: Array.from({ length: 13 }, () => DEMO_DOCS[0]),
    })
    check('POST validate (13 docs) → 400', res.status === 400 && typeof payload?.error === 'string', `status ${res.status}`)
  }

  // 13. validate — invalid JSON body
  {
    const { res, payload } = await call('POST', '/api/shipments/SHP-2026-0142/validate', '{not json', {
      'content-type': 'application/json',
    })
    check('POST validate (invalid JSON) → 400, no crash', res.status === 400 && typeof payload?.error === 'string', `status ${res.status}`)
  }

  // 13b. validate — unknown shipment id
  {
    const { res, payload } = await call('POST', '/api/shipments/NOPE/validate', { documents: DEMO_DOCS })
    check('POST validate (unknown id) → 404', res.status === 404 && typeof payload?.error === 'string', `status ${res.status}`)
  }

  // 14. extract — valid
  {
    const { res, payload } = await call('POST', '/api/documents/extract', {
      type: 'packing_list',
      filename: 'packing.pdf',
      size: 1024,
    })
    check('POST /api/documents/extract → 200 + document', res.status === 200 && payload?.document?.id, `status ${res.status}`)
  }

  // 15. extract — bad type / bad JSON
  {
    const a = await call('POST', '/api/documents/extract', { type: 'x' })
    check('POST extract (bad type) → 400', a.res.status === 400, `status ${a.res.status}`)
    const b = await call('POST', '/api/documents/extract', 'nope', { 'content-type': 'application/json' })
    check('POST extract (invalid JSON) → 400', b.res.status === 400, `status ${b.res.status}`)
  }

  // 16. hs-suggest
  {
    const ok = await call('POST', '/api/hs-suggest', { description: '100% cotton woven twill fabric dyed 185 gsm' })
    check(
      'POST /api/hs-suggest → 200 + candidates',
      ok.res.status === 200 && Array.isArray(ok.payload?.candidates) && ok.payload.candidates.length > 0,
      `status ${ok.res.status}`,
    )
    const short = await call('POST', '/api/hs-suggest', { description: 'cotton' })
    check('POST hs-suggest (too short) → 400', short.res.status === 400, `status ${short.res.status}`)
  }

  // 17. ask
  {
    const ok = await call('POST', '/api/ask', { question: 'Why is the packing list quantity important?' })
    check('POST /api/ask → 200 + answer', ok.res.status === 200 && ok.payload?.answer, `status ${ok.res.status}`)
    const empty = await call('POST', '/api/ask', { question: '' })
    check('POST /api/ask (empty) → 400', empty.res.status === 400, `status ${empty.res.status}`)
    const long = await call('POST', '/api/ask', { question: 'x'.repeat(700) })
    check('POST /api/ask (700 chars) → 400', long.res.status === 400, `status ${long.res.status}`)
  }

  // 18. report PDF — valid + invalid id
  {
    const ok = await call('GET', '/api/report/SHP-2026-0142/pdf')
    check(
      'GET /api/report/:id/pdf → 200 + PDF bytes',
      ok.res.status === 200 && ok.payload?.bytes > 1000 && ok.res.headers.get('content-type')?.includes('pdf'),
      `status ${ok.res.status} bytes ${ok.payload?.bytes}`,
    )
    const bad = await call('GET', '/api/report/NOPE/pdf')
    check('GET report (unknown id) → 404', bad.res.status === 404, `status ${bad.res.status}`)
  }

  // 19. unknown API route → 404 JSON, not HTML
  {
    const { res, payload } = await call('GET', '/api/does-not-exist')
    check('GET unknown /api route → 404 JSON', res.status === 404 && payload?.error === 'Not found', `status ${res.status}`)
  }

  // 20. CORS preflight
  {
    const res = await fetch(`${BASE}/api/hs-suggest`, {
      method: 'OPTIONS',
      headers: { origin: 'https://example.com', 'access-control-request-method': 'POST' },
    })
    const allowOrigin = res.headers.get('access-control-allow-origin')
    check(
      'OPTIONS /api/* → 204 + access-control-allow-origin',
      (res.status === 204 || res.status === 200) && !!allowOrigin,
      `status ${res.status} allow-origin=${allowOrigin}`,
    )
  }

  // 21. cross-origin GET actually carries the header
  {
    const res = await fetch(`${BASE}/api/health`, { headers: { origin: 'https://example.com' } })
    check(
      'GET /api/health carries CORS header for cross-origin',
      res.headers.get('access-control-allow-origin') === '*',
      `got ${res.headers.get('access-control-allow-origin')}`,
    )
  }

  // 22. SPA fallback
  {
    const res = await fetch(`${BASE}/app/shipment`)
    const html = await res.text()
    check('SPA fallback GET /app/shipment → HTML shell', res.status === 200 && html.includes('<div id="root">'), `status ${res.status}`)
  }

  console.log(`\n${passed} passed, ${failures.length} failed\n`)
  if (failures.length) {
    console.log('Failures:')
    failures.forEach((f) => console.log(`  - ${f}`))
    process.exit(1)
  }
}

run().catch((error) => {
  console.error('Smoke test crashed:', error)
  process.exit(1)
})
