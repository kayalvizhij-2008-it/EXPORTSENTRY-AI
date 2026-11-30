# EXPORTSENTRY AI

**From Export Complexity to Intelligent Clarity.**

An AI-assisted export documentation, compliance and pre-shipment risk intelligence platform for Indian MSMEs.
This repository contains a working hackathon demonstration: a premium landing page, a real analysis workspace,
deterministic cross-document validation and a server-generated PDF readiness report.

**Team IMPACTMINDS** — Kayalvizhi J (Team Leader), Harini S, Yashaswini M, Aarthi L.

---

## The demo in one minute

Preloaded shipment **EXP-2026-0142**:

| Field | Value |
| --- | --- |
| Exporter | Tamil Nadu Textile Exports, Coimbatore (IEC 0423001234) |
| Product | 100% cotton woven twill, dyed, 185 g/m² |
| Origin → destination | India → Hamburg, Germany |
| Invoice value | EUR 12,500 |
| Invoice quantity | 1,000 metres |
| Packing-list quantity | **950 metres** |
| Declared HS code | 5208 52 90 |
| Engine recommendation | 5208 33 00 (human verification required) |

The rules engine detects the **50-metre (5.0%) quantity mismatch**, explains why it blocks a clean filing, proposes
the correction and produces a **70/100 – Requires correction / human verification** readiness report.

### Demo script

1. Open the landing page and choose **Open live dashboard**.
2. Review portfolio KPIs, readiness trend, compliance alerts and recent shipments.
3. Open **Shipment analysis** and press **Analyse shipment** (top bar). The button calls `POST /api/shipments/:id/validate`.
4. Inspect the critical finding, both extracted values, severity, explanation, rule and recommended correction.
5. Move through **Documents** (upload/replace a document), **HS code** (re-run classification), **Compliance radar**, **Incentives**, **Risk engine**.
6. Open **Export report** and press **Download PDF**. The Worker generates a real multi-page PDF from the analysis.
7. Confirm the report says **REQUIRES CORRECTION / HUMAN VERIFICATION**, not official clearance.

---

## Implemented features

- **Landing page** — premium mint/white/forest design with an interactive, draggable 3D trade globe (Chennai → Hamburg, Rotterdam, Dubai, New York, Singapore).
- **Dashboard** — total shipments, documents analysed, risks detected, readiness score, trend chart, destination donut, recent shipments and compliance alerts.
- **Shipment workspace** — exporter, buyer, product, HS code, value, quantity, Incoterms, container and ship window.
- **Document intelligence** — three preloaded documents (commercial invoice, packing list, bill of lading) with page-level extracted fields and confidence scores; upload/replace works and applies a clearly labelled demo extraction profile.
- **Cross-document validation** — quantity, currency/value, gross weight, duplicate invoice number, document dates, low-confidence field, HS description conflict and missing buyer EORI. Every finding includes evidence, rule, severity, explanation and correction.
- **HS code intelligence** — editable product description, re-ranked candidates via `POST /api/hs-suggest`, confidence bars, distinguishing factors and a human-verification warning.
- **Compliance radar** — sourced India → Germany checklist with completed / evidence-needed / action-required / verify states, official links and last-verified dates.
- **Incentive intelligence** — RoDTEP, Duty Drawback and Advance Authorisation screening with conditions, missing evidence, illustrative INR calculations and explicit caveats.
- **Risk engine** — weighted readiness score (documents 30%, financial 22%, compliance 18%, classification 12%, evidence 18%), dimension reasons, blockers and an owner-assigned corrective-action plan.
- **Export report** — printable preview plus a downloadable server-generated PDF (5 pages) with shipment summary, discrepancies, compliance checklist, incentives, actions and verification status.
- **Working API** — Hono routes in the same Cloudflare Worker that serves the SPA.
- **Responsive** — collapsible-to-tabs navigation, stacked cards and scrollable tables on mobile.

---

## Architecture

```
src/
├─ App.tsx                 Landing page, workspace shell and all demo sections
├─ components/
│  ├─ Charts.tsx           SVG readiness ring, trend chart, donut, status badges
│  ├─ TradeGlobe.tsx       Canvas 3D globe with drag rotation and animated trade lanes
│  └─ ui.tsx               Buttons, cards, badges, modal, toasts, form fields
├─ lib/api.ts              Typed client for the Worker API + PDF download
├─ shared/engine.ts        Demo data + deterministic rules, scoring, compliance,
│                          incentives, HS library and assistant knowledge
├─ worker/
│  ├─ index.ts             Hono API and SPA fallback
│  └─ pdf.ts               Dependency-free PDF 1.4 report writer
└─ styles.css              Tailwind v4 design tokens (mint, forest, emerald, gold)
```

**Key design decision:** the deterministic engine lives in `src/shared/engine.ts` and is imported by both the Worker
and the browser. A finding or score shown in the UI is produced by the same rule code the API returns — the UI never
invents a result. The "Analyse shipment", HS suggestion, upload and PDF actions all hit real API routes.

**Stack:** React 19, TypeScript, Vite 8, Tailwind CSS 4, shadcn-style primitives (custom, no runtime dependency),
Lucide icons, Motion, Hono on Cloudflare Workers. No database, authentication or external AI service is required for
the demo.

### API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service check |
| GET | `/api/overview` | KPIs, trend, destination mix, activity |
| GET | `/api/shipments` | Portfolio summaries |
| GET | `/api/shipments/:id` | Full demo analysis |
| POST | `/api/shipments/:id/validate` | Re-run the deterministic engine on submitted documents |
| POST | `/api/documents/extract` | Demo extraction profile for an uploaded file |
| POST | `/api/hs-suggest` | Rank HS candidates from a description |
| GET | `/api/compliance` | Destination checklist |
| POST | `/api/ask` | Curated demo assistant knowledge base |
| GET | `/api/report/:id/pdf` | Generate and download the readiness PDF |

---

## Run locally (Windows)

Prerequisites: **Node.js 20+**, **Bun 1.x** (recommended) or npm.

```bash
git clone https://github.com/kayalvizhij-2008-it/EXPORTSENTRY-AI.git
cd EXPORTSENTRY-AI
bun install
bun run dev
```

Open **http://localhost:5305**.

Using npm instead:

```bash
npm install
npm run dev
```

### Checks

```bash
bun run typecheck   # TypeScript, strict + noUnusedLocals
bun run build       # client bundle + Cloudflare Worker
npm run preview     # optional: serve the built client
```

The dev server is Vite with the Cloudflare plugin, so `/api/*` routes run in workerd, not a mock server.

### Environment variables

**None are required for the demo.** There is no API key, database URL or external AI credential in this repository.

See `.env.example` for optional production placeholders. Never commit `.env` or real keys. If a future LLM or
database is added, read credentials from server-side environment variables only (Wrangler secrets / Render env vars).

### Deploy

- **Worker + static site:** `bun run build`, then deploy the Worker with Wrangler or Freebuff Sites using
  `deploy.json` (`dist/exportsentry-ai/index.js` + `dist/client` assets).
- **Frontend only:** the client in `dist/client` can be hosted statically, but the analysis buttons require the
  Worker API; host them together.
- No production deployment is performed by this repository.

---

## Demo data and limitations (read before judging)

This is a **one-hour demonstration MVP**, not a production compliance product.

- **No OCR / Docling / PaddleOCR / LLM ran.** Extracted values are curated demo data. Uploading a file applies a
  labelled demo extraction profile; the file contents are not read. The UI states this in Documents and in the report.
- **No live government integrations.** Compliance references link to official portals (DGFT, CBIC, ICEGATE, EU
  Access2Markets, EUR-Lex, ECHA) but are sample checklist items with verification dates. They are not approvals.
- **Incentive amounts are illustrative, not notified rates.** RoDTEP at 1.7% and Duty Drawback at 2.4% are demo
  placeholders. Eligibility is never guaranteed.
- **No database, authentication or multi-user permissions.** Portfolio figures are sample data.
- **HS confidence is evidence strength**, not a binding tariff ruling. A customs broker must confirm.
- **Final status is REQUIRES CORRECTION / HUMAN VERIFICATION**, not customs clearance.
- **No PDF/A certification.** The PDF is a valid PDF 1.4 generated without embedded fonts.
- The original reference repositories could not be cloned within the strict time budget; this is an original
  implementation of the documented workflow and design brief. No third-party code or assets were copied.

### Production roadmap

FastAPI/Pydantic/SQLAlchemy service split, PostgreSQL + pgvector, real PaddleOCR/Docling extraction, source-cited RAG
over official notifications, authenticated D1/Postgres persistence, audit history, role-based review and calibrated
fee-aware risk models.

---

## Repository

GitHub: <https://github.com/kayalvizhij-2008-it/EXPORTSENTRY-AI>

Built for the EXPORTSENTRY AI hackathon demonstration. All product claims in the UI are scoped to demo data.
