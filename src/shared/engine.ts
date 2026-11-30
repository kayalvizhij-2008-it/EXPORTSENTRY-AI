/*
  EXPORTSENTRY AI — deterministic demo intelligence engine.

  Everything in this file is sample data and rules written for the hackathon
  demonstration. No OCR, LLM or live government integration runs here: the
  extracted values are curated, and every compliance/incentive record carries
  an explicit "demo" caveat plus the official source to verify.

  The same module is imported by the Cloudflare Worker (API) and the browser
  (landing page teaser), so a finding shown in the UI comes from the same
  deterministic code the API returned.
*/

export type Severity = 'critical' | 'high' | 'medium' | 'low'
export type ShipmentStatus = 'ready' | 'requires_correction' | 'hold'
export type DocType = 'commercial_invoice' | 'packing_list' | 'bill_of_lading' | 'purchase_order'
export type RiskCategory = 'document' | 'financial' | 'compliance' | 'classification' | 'evidence'

export interface ExtractedField {
  key: string
  label: string
  value: string
  confidence: number
  page: number
}

export interface ShipmentDocument {
  id: string
  type: DocType
  title: string
  number: string
  pages: number
  uploadedAt: string
  status: 'parsed' | 'needs_review'
  origin: 'demo' | 'upload'
  note?: string
  fields: ExtractedField[]
}

export interface Exporter {
  id: string
  name: string
  legalName: string
  city: string
  state: string
  iec: string
  gstin: string
  established: number
  employees: string
  categories: string[]
  destinations: string[]
  lifetimeShipments: number
  onTimeRate: number
  contact: string
}

export interface Shipment {
  id: string
  reference: string
  exporterId: string
  product: string
  description: string
  hsCode: string
  origin: string
  destination: { country: string; port: string; code: string; flag: string }
  buyer: { name: string; city: string; country: string; eori: string | null }
  value: { amount: number; currency: string; fxToInr: number }
  quantity: { value: number; unit: string }
  unitPrice: number
  incoterms: string
  mode: string
  container: string
  invoiceNo: string
  created: string
  shipWindow: string
  docsComplete: number
  docsExpected: number
}

export interface Evidence {
  documentId: string
  documentTitle: string
  documentNumber: string
  fieldKey: string
  fieldLabel: string
  value: string
  page: number
  confidence: number
}

export interface Discrepancy {
  id: string
  code: string
  title: string
  category: RiskCategory
  severity: Severity
  summary: string
  whyItMatters: string
  recommendation: string
  rule: { id: string; label: string; basis: string; note: string }
  evidence: Evidence[]
  confidence: number
  financialImpact: string | null
}

export interface ComplianceItem {
  id: string
  title: string
  requirement: string
  appliesTo: string
  status: 'satisfied' | 'evidence_needed' | 'action_required' | 'verify'
  evidence: string
  source: { label: string; url: string; lastVerified: string }
  confidence: number
}

export interface Incentive {
  id: string
  name: string
  authority: string
  applicability: 'potentially_applicable' | 'verify' | 'not_applicable'
  headline: string
  conditions: string[]
  missingEvidence: string[]
  calculation: { basis: string; fobInr: number; illustrativeRate: number; amountInr: number } | null
  caveat: string
  source: { label: string; url: string }
}

export interface HsCandidate {
  code: string
  label: string
  heading: string
  confidence: number
  rationale: string
  distinguishing: string
}

export interface RiskDimension {
  key: RiskCategory
  label: string
  score: number
  weight: number
  reasons: string[]
}

export interface CorrectiveAction {
  id: string
  title: string
  detail: string
  severity: Severity
  owner: string
  linkedIssue: string
}

export interface RiskAssessment {
  overall: number
  status: ShipmentStatus
  statusLabel: string
  summary: string
  dimensions: RiskDimension[]
  actions: CorrectiveAction[]
  blockers: string[]
}

export interface AuditEntry {
  id: string
  at: string
  actor: string
  action: string
  detail: string
  kind: 'document' | 'engine' | 'ai' | 'human' | 'report'
}

export interface Analysis {
  shipment: Shipment
  documents: ShipmentDocument[]
  discrepancies: Discrepancy[]
  risk: RiskAssessment
  compliance: ComplianceItem[]
  incentives: Incentive[]
  hs: HsCandidate[]
  audit: AuditEntry[]
  generatedAt: string
}

export interface ShipmentSummary {
  id: string
  reference: string
  destination: string
  flag: string
  product: string
  value: string
  readiness: number
  status: ShipmentStatus
  updated: string
  alerts: number
}

export const EXPORTER: Exporter = {
  id: 'EXP-TNTE-001',
  name: 'Tamil Nadu Textile Exports',
  legalName: 'Tamil Nadu Textile Exports Pvt Ltd',
  city: 'Coimbatore',
  state: 'Tamil Nadu',
  iec: '0423001234',
  gstin: '33AABCT1234F1Z5',
  established: 2014,
  employees: '48',
  categories: ['Cotton fabrics', 'Home textiles', 'Cotton yarn'],
  destinations: ['Germany', 'Netherlands', 'UAE', 'United States'],
  lifetimeShipments: 214,
  onTimeRate: 96,
  contact: 'trade@tntex.in',
}

export const DEMO_SHIPMENT: Shipment = {
  id: 'SHP-2026-0142',
  reference: 'EXP-2026-0142',
  exporterId: EXPORTER.id,
  product: '100% Cotton Woven Twill — Dyed',
  description:
    'Woven fabric of cotton, 100% cotton by weight, 3-thread twill, dyed, 185 g/m², 150 cm width, 19 rolls. For apparel manufacturing.',
  hsCode: '5208 52 90',
  origin: 'India',
  destination: { country: 'Germany', port: 'Hamburg', code: 'DEHAM', flag: '🇩🇪' },
  buyer: { name: 'Nordwolle Handels GmbH', city: 'Hamburg', country: 'Germany', eori: null },
  value: { amount: 12500, currency: 'EUR', fxToInr: 91.2 },
  quantity: { value: 1000, unit: 'metres' },
  unitPrice: 12.5,
  incoterms: 'CIF Hamburg',
  mode: 'Sea freight',
  container: 'MSKU 482913-7',
  invoiceNo: 'INV/TNTE/2026/0142',
  created: '2026-11-24',
  shipWindow: '04 Dec 2026 → 18 Dec 2026',
  docsComplete: 3,
  docsExpected: 4,
}

const f = (key: string, label: string, value: string, confidence: number, page = 1): ExtractedField => ({
  key,
  label,
  value,
  confidence,
  page,
})

export const DEMO_DOCUMENTS: ShipmentDocument[] = [
  {
    id: 'DOC-INV-0142',
    type: 'commercial_invoice',
    title: 'Commercial Invoice',
    number: 'INV/TNTE/2026/0142',
    pages: 2,
    uploadedAt: '2026-11-24T09:12:00Z',
    status: 'needs_review',
    origin: 'demo',
    fields: [
      f('seller', 'Exporter', 'Tamil Nadu Textile Exports Pvt Ltd', 1, 1),
      f('buyer', 'Buyer', 'Nordwolle Handels GmbH', 0.98, 1),
      f('buyerAddress', 'Buyer address', 'Hafenstrasse 42, 20359 Hamburg', 0.62, 1),
      f('invoiceNo', 'Invoice number', 'INV/TNTE/2026/0142', 0.99, 1),
      f('invoiceDate', 'Invoice date', '12 Nov 2026', 0.97, 1),
      f('product', 'Product description', '100% cotton woven twill, dyed, 185 g/m²', 0.94, 1),
      f('hsCode', 'HS code (declared)', '5208 52 90', 0.71, 1),
      f('quantity', 'Quantity', '1,000 metres', 0.96, 1),
      f('unitPrice', 'Unit price', 'EUR 12.50 / metre', 0.95, 1),
      f('totalValue', 'Invoice total', 'EUR 12,500.00', 0.98, 2),
      f('currency', 'Currency', 'EUR', 0.99, 2),
      f('grossWeight', 'Gross weight', '412 kg', 0.88, 2),
      f('netWeight', 'Net weight', '385 kg', 0.87, 2),
      f('incoterms', 'Incoterms', 'CIF Hamburg', 0.92, 2),
      f('origin', 'Country of origin', 'India', 0.96, 1),
      f('destination', 'Destination', 'Hamburg, Germany', 0.95, 1),
    ],
  },
  {
    id: 'DOC-PL-0142',
    type: 'packing_list',
    title: 'Packing List',
    number: 'PL/TNTE/2026/0142',
    pages: 1,
    uploadedAt: '2026-11-24T09:14:00Z',
    status: 'needs_review',
    origin: 'demo',
    fields: [
      f('seller', 'Exporter', 'Tamil Nadu Textile Exports Pvt Ltd', 0.99, 1),
      f('buyer', 'Buyer', 'Nordwolle Handels GmbH', 0.97, 1),
      f('invoiceNo', 'Invoice reference', 'INV/TNTE/2026/0142', 0.96, 1),
      f('date', 'Packing list date', '12 Nov 2026', 0.95, 1),
      f('product', 'Product description', 'Cotton woven twill, dyed, 150 cm', 0.93, 1),
      f('quantity', 'Quantity packed', '950 metres', 0.97, 1),
      f('rolls', 'Rolls', '19 rolls', 0.94, 1),
      f('grossWeight', 'Gross weight', '398 kg', 0.95, 1),
      f('netWeight', 'Net weight', '372 kg', 0.94, 1),
      f('volume', 'Volume', '2.85 cbm', 0.9, 1),
    ],
  },
  {
    id: 'DOC-BL-0142',
    type: 'bill_of_lading',
    title: 'Bill of Lading',
    number: 'HLCUHAM261112345',
    pages: 3,
    uploadedAt: '2026-11-24T09:18:00Z',
    status: 'needs_review',
    origin: 'demo',
    fields: [
      f('carrier', 'Carrier', 'Hapag-Lloyd AG', 0.99, 1),
      f('blNo', 'B/L number', 'HLCUHAM261112345', 0.99, 1),
      f('shipper', 'Shipper', 'Tamil Nadu Textile Exports Pvt Ltd', 0.98, 1),
      f('consignee', 'Consignee', 'Nordwolle Handels GmbH', 0.97, 1),
      f('vessel', 'Vessel / voyage', 'MV Hamburg Express / 026E', 0.96, 1),
      f('portOfLoading', 'Port of loading', 'Chennai (INMAA)', 0.97, 1),
      f('portOfDischarge', 'Port of discharge', 'Hamburg (DEHAM)', 0.97, 1),
      f('container', 'Container', 'MSKU 482913-7', 0.95, 2),
      f('quantity', 'Quantity', '19 rolls', 0.9, 2),
      f('grossWeight', 'Gross weight', '398 kg', 0.93, 2),
      f('declaredValue', 'Declared cargo value', 'USD 13,400.00', 0.84, 2),
      f('onboardDate', 'On board date', '10 Nov 2026', 0.95, 3),
      f('incoterms', 'Incoterms', 'CIF Hamburg', 0.9, 2),
      f('hsCode', 'HS code', '5208.52', 0.66, 2),
    ],
  },
]

/** Invoice number reused by another live shipment — the duplicate check source. */
const INVOICE_REGISTRY: Record<string, string> = {
  'INV/TNTE/2026/0142': 'EXP-2026-0139',
  'INV/TNTE/2026/0141': 'EXP-2026-0141',
}

const num = (raw: string | undefined): number => {
  if (!raw) return NaN
  return Number(raw.replace(/[^0-9.]/g, ''))
}

const fieldOf = (doc: ShipmentDocument | undefined, key: string): ExtractedField | undefined =>
  doc?.fields.find((x) => x.key === key)

const evidence = (doc: ShipmentDocument, key: string): Evidence => {
  const field = fieldOf(doc, key)
  return {
    documentId: doc.id,
    documentTitle: doc.title,
    documentNumber: doc.number,
    fieldKey: key,
    fieldLabel: field?.label ?? key,
    value: field?.value ?? 'Not found',
    page: field?.page ?? 1,
    confidence: field?.confidence ?? 0,
  }
}

const round = (n: number) => Math.round(n)

/* ------------------------------------------------------------------ */
/* HS classification                                                   */
/* ------------------------------------------------------------------ */

interface HsRecord extends HsCandidate {
  keywords: string[]
  base: number
}

const HS_LIBRARY: HsRecord[] = [
  {
    code: '5208 33 00',
    label: '3-thread or 4-thread twill, including cross twill — dyed',
    heading: '5208 · Woven cotton, ≥85% cotton, ≤200 g/m²',
    confidence: 0,
    rationale:
      'Matches the declared 100% cotton, dyed 3-thread twill at 185 g/m². Weight stays inside the 5208 heading and the weave maps to the dyed-twill subheading.',
    distinguishing: 'Weight ≤200 g/m² · 3/4-thread twill · dyed',
    keywords: ['cotton', 'twill', 'dyed', 'woven', '185', 'fabric', '100%'],
    base: 0.62,
  },
  {
    code: '5208 39 90',
    label: 'Other fabrics — dyed',
    heading: '5208 · Woven cotton, ≥85% cotton, ≤200 g/m²',
    confidence: 0,
    rationale:
      'Same heading if the weave is not a 3- or 4-thread twill (for example a sateen or a complex weave). Confirm the weave diagram on the mill spec sheet.',
    distinguishing: 'Weight ≤200 g/m² · other weave · dyed',
    keywords: ['cotton', 'dyed', 'woven', 'fabric', 'other'],
    base: 0.34,
  },
  {
    code: '5209 42 00',
    label: '3-thread or 4-thread twill, including cross twill — dyed',
    heading: '5209 · Woven cotton, ≥85% cotton, >200 g/m²',
    confidence: 0,
    rationale:
      'Only applies if the actual fabric weight exceeds 200 g/m². The invoice says 185 g/m², so this is a weight-boundary risk, not the leading candidate.',
    distinguishing: 'Weight >200 g/m² · twill · dyed',
    keywords: ['cotton', 'twill', 'dyed', '240', '200', 'heavy'],
    base: 0.2,
  },
  {
    code: '5212 25 90',
    label: 'Other woven cotton fabrics, mixed with man-made fibres — dyed',
    heading: '5212 · Woven cotton, <85% cotton, mixed',
    confidence: 0,
    rationale:
      'Applies only if the cotton content falls below 85% or the fabric is blended. The invoice declares 100% cotton, so this is a low-probability alternative.',
    distinguishing: '<85% cotton · blended · >200 g/m²',
    keywords: ['blend', 'polyester', 'mixed', 'cotton'],
    base: 0.12,
  },
]

export function hsSuggest(description: string): HsCandidate[] {
  const text = description.toLowerCase()
  return HS_LIBRARY.map((record) => {
    const hits = Math.min(6, record.keywords.filter((k) => text.includes(k)).length)
    const confidence = Math.min(0.93, record.base + hits * 0.055)
    return {
      code: record.code,
      label: record.label,
      heading: record.heading,
      rationale: record.rationale,
      distinguishing: record.distinguishing,
      confidence: Number(confidence.toFixed(2)),
    }
  }).sort((a, b) => b.confidence - a.confidence)
}

/* ------------------------------------------------------------------ */
/* Compliance dataset                                                  */
/* ------------------------------------------------------------------ */

const VERIFIED = '2026-11-28'

export const COMPLIANCE: ComplianceItem[] = [
  {
    id: 'CMP-01',
    title: 'Valid Importer-Exporter Code (IEC)',
    requirement: 'An active IEC is mandatory for every export shipment from India.',
    appliesTo: 'Exporter · India',
    status: 'satisfied',
    evidence: `IEC ${EXPORTER.iec} on file for ${EXPORTER.legalName}. Demo record — verify status on DGFT.`,
    source: { label: 'DGFT', url: 'https://www.dgft.gov.in/', lastVerified: VERIFIED },
    confidence: 0.96,
  },
  {
    id: 'CMP-02',
    title: 'Shipping Bill + EGM filing',
    requirement:
      'A shipping bill must be filed and the Export General Manifest closed before drawback/RoDTEP claims are processed.',
    appliesTo: 'Exporter · ICEGATE',
    status: 'action_required',
    evidence: 'No shipping bill number on the shipment yet (pre-shipment stage).',
    source: { label: 'ICEGATE', url: 'https://www.icegate.gov.in/', lastVerified: VERIFIED },
    confidence: 0.93,
  },
  {
    id: 'CMP-03',
    title: 'EU importer EORI + VAT identification',
    requirement:
      'The EU importer needs a valid EORI number and, for VAT purposes, a German VAT ID on the customs declaration.',
    appliesTo: 'Buyer · Germany',
    status: 'evidence_needed',
    evidence: 'Buyer EORI is blank in the shipment profile and is not printed on the invoice.',
    source: {
      label: 'EU Access2Markets',
      url: 'https://trade.ec.europa.eu/access-to-markets/en/home',
      lastVerified: VERIFIED,
    },
    confidence: 0.9,
  },
  {
    id: 'CMP-04',
    title: 'EU textile fibre labelling — Regulation (EU) 1007/2011',
    requirement:
      'Textile products placed on the EU market must carry fibre composition in the prescribed wording and languages of the member state.',
    appliesTo: 'Product · Germany',
    status: 'action_required',
    evidence: 'No label artwork or fibre-composition statement was supplied with the documents.',
    source: {
      label: 'EUR-Lex 1007/2011',
      url: 'https://eur-lex.europa.eu/eli/reg/2011/1007/oj',
      lastVerified: VERIFIED,
    },
    confidence: 0.88,
  },
  {
    id: 'CMP-05',
    title: 'REACH Annex XVII — azo colourants (entry 43)',
    requirement:
      'Dyed textiles must not release listed aromatic amines above the concentration limits in REACH Annex XVII.',
    appliesTo: 'Dyed cotton fabric · EU',
    status: 'evidence_needed',
    evidence: 'No azo test report from an accredited laboratory is attached to the shipment.',
    source: {
      label: 'ECHA — REACH Annex XVII',
      url: 'https://echa.europa.eu/substances-restricted-under-reach',
      lastVerified: VERIFIED,
    },
    confidence: 0.86,
  },
  {
    id: 'CMP-06',
    title: 'HS classification verification — 5208 33 00',
    requirement:
      'The declared code must match the actual composition, weave and weight. The invoice currently declares 5208 52 90 (printed plain weave).',
    appliesTo: 'Product · customs',
    status: 'verify',
    evidence: 'Deterministic classifier favours 5208 33 00 at 86% evidence strength; human verification required.',
    source: {
      label: 'WCO HS 2022 · Section XI',
      url: 'https://www.wcoomd.org/',
      lastVerified: VERIFIED,
    },
    confidence: 0.78,
  },
  {
    id: 'CMP-07',
    title: 'Preferential origin — no India–EU FTA claim',
    requirement:
      'Do not claim preferential duty without a notified agreement and valid proof of origin. Confirm the current status before quoting a landed cost.',
    appliesTo: 'Shipment · Germany',
    status: 'verify',
    evidence: 'The demo does not assert any preferential treatment; standard MFN duty applies unless verified.',
    source: {
      label: 'EU Access2Markets — rules of origin',
      url: 'https://trade.ec.europa.eu/access-to-markets/en/content/rules-origin',
      lastVerified: VERIFIED,
    },
    confidence: 0.72,
  },
  {
    id: 'CMP-08',
    title: 'German packaging registration (VerpackG / LUCID)',
    requirement:
      'The party placing packaged goods on the German market must register with LUCID and licence packaging volumes.',
    appliesTo: 'Buyer obligation · Germany',
    status: 'verify',
    evidence: 'Informational: typically the importer’s obligation. Confirm who is the producer under VerpackG.',
    source: {
      label: 'Zentrale Stelle Verpackungsregister',
      url: 'https://www.verpackungsregister.org/en/',
      lastVerified: VERIFIED,
    },
    confidence: 0.7,
  },
]

/* ------------------------------------------------------------------ */
/* Incentive dataset                                                   */
/* ------------------------------------------------------------------ */

export const INCENTIVES: Incentive[] = [
  {
    id: 'INC-RODTEP',
    name: 'RoDTEP',
    authority: 'DGFT / CBIC',
    applicability: 'potentially_applicable',
    headline: 'Remission of Duties and Taxes on Exported Products',
    conditions: [
      'Eligible export product with a notified RoDTEP rate',
      'Shipping bill filed with RoDTEP claim and validated at customs',
      'GST-compliant invoice; no export duty or notified exclusion',
      'e-BRC / realisation evidence for the claim',
    ],
    missingEvidence: ['Shipping bill not yet generated', 'e-BRC not available (post-shipment)', 'Notified rate for 5208 33 00 not verified'],
    calculation: {
      basis: 'FOB value EUR 12,500 × FX 91.20',
      fobInr: Math.round(12500 * 91.2),
      illustrativeRate: 1.7,
      amountInr: Math.round(12500 * 91.2 * 0.017),
    },
    caveat:
      'Screening only, not an eligibility determination. The 1.7% figure is an illustrative demo rate, not a notified rate. Confirm the current RoDTEP schedule and product line before claiming.',
    source: { label: 'DGFT', url: 'https://www.dgft.gov.in/' },
  },
  {
    id: 'INC-DDBK',
    name: 'Duty Drawback',
    authority: 'CBIC',
    applicability: 'verify',
    headline: 'All Industry Rate drawback on exported goods',
    conditions: [
      'Goods are eligible under the drawback schedule',
      'No double benefit with RoDTEP for the same duties',
      'Shipping bill and export realisation evidence',
      'Manufacturer/exporter route selected correctly',
    ],
    missingEvidence: ['All Industry Rate for the exact product line not verified', 'Shipping bill and e-BRC pending'],
    calculation: {
      basis: 'Illustrative AIR 2.4% × FOB INR 11,40,000',
      fobInr: Math.round(12500 * 91.2),
      illustrativeRate: 2.4,
      amountInr: Math.round(12500 * 91.2 * 0.024),
    },
    caveat:
      'Illustrative only. Drawback rates, caps and the RoDTEP interaction change by notification. Do not present this as an approved benefit.',
    source: { label: 'CBIC', url: 'https://www.cbic.gov.in/' },
  },
  {
    id: 'INC-AA',
    name: 'Advance Authorisation',
    authority: 'DGFT',
    applicability: 'not_applicable',
    headline: 'Duty-free import of inputs for export production',
    conditions: [
      'Imported inputs physically incorporated in the export product',
      'Authorisation issued before import',
      'Positive value addition and prescribed wastage norms',
    ],
    missingEvidence: ['No imported inputs are declared for this shipment'],
    calculation: null,
    caveat:
      'Screened as not applicable on the supplied bill of materials. Re-run if imported inputs are added to the product.',
    source: { label: 'DGFT — Foreign Trade Policy', url: 'https://www.dgft.gov.in/' },
  },
]

/* ------------------------------------------------------------------ */
/* Discrepancy detection                                               */
/* ------------------------------------------------------------------ */

const PENALTY: Record<Severity, number> = { critical: 34, high: 22, medium: 12, low: 5 }
const SEVERITY_RANK: Record<Severity, number> = { critical: 4, high: 3, medium: 2, low: 1 }
export const severityRank = (s: Severity) => SEVERITY_RANK[s]

function findDiscrepancies(documents: ShipmentDocument[]): Discrepancy[] {
  const invoice = documents.find((d) => d.type === 'commercial_invoice')
  const packing = documents.find((d) => d.type === 'packing_list')
  const bl = documents.find((d) => d.type === 'bill_of_lading')
  const issues: Discrepancy[] = []

  if (invoice && packing) {
    const invQty = num(fieldOf(invoice, 'quantity')?.value)
    const plQty = num(fieldOf(packing, 'quantity')?.value)
    if (Number.isFinite(invQty) && Number.isFinite(plQty) && invQty !== plQty) {
      const delta = invQty - plQty
      const pct = Math.abs(delta / invQty) * 100
      issues.push({
        id: 'XD-01',
        code: 'XD-01',
        title: 'Quantity mismatch between invoice and packing list',
        category: 'document',
        severity: pct >= 2 ? 'critical' : 'high',
        summary: `Invoice declares ${invQty.toLocaleString('en-IN')} metres; the packing list accounts for ${plQty.toLocaleString('en-IN')} metres — a ${Math.abs(delta).toLocaleString('en-IN')} metre (${pct.toFixed(1)}%) gap.`,
        whyItMatters:
          'The shipping bill, invoice and packing list must describe the same consignment. A quantity gap changes the declared FOB value basis used for customs assessment and any RoDTEP/drawback claim, and can trigger a customs query or short-shipment dispute.',
        recommendation:
          'Physically count the rolls, then either correct the packing list to 1,000 metres or issue a revised invoice for 950 metres and update the value to EUR 11,875. Re-run validation after the correction.',
        rule: {
          id: 'XD-01',
          label: 'Cross-document quantity consistency',
          basis: 'Documentary consistency expected across invoice, packing list and transport document.',
          note: 'Deterministic rule on extracted quantity fields. The documentary-consistency principle is standard commercial practice (see UCP 600 art. 14(d)); this engine is not a legal opinion.',
        },
        evidence: [evidence(invoice, 'quantity'), evidence(packing, 'quantity')],
        confidence: Math.min(fieldOf(invoice, 'quantity')!.confidence, fieldOf(packing, 'quantity')!.confidence),
        financialImpact: `EUR ${(Math.abs(delta) * 12.5).toLocaleString('en-IN')} of declared value is unsupported by the packing list.`,
      })
    }
  }

  if (invoice && bl) {
    const invCurrency = fieldOf(invoice, 'currency')?.value
    const blValue = fieldOf(bl, 'declaredValue')?.value
    if (invCurrency && blValue && !blValue.includes(invCurrency)) {
      issues.push({
        id: 'XD-02',
        code: 'XD-02',
        title: 'Declared value currency differs on the bill of lading',
        category: 'financial',
        severity: 'high',
        summary: `Invoice settles in ${invCurrency}; the B/L declares cargo value as ${blValue}.`,
        whyItMatters:
          'The transport document and commercial invoice should not contradict each other on value. A currency switch makes the declared value untraceable to the invoice and creates an assessment/insurance ambiguity.',
        recommendation:
          'Ask the carrier or freight forwarder to correct the B/L cargo-value field to the invoice currency and amount, or attach a written clarification. Keep both versions in the audit trail.',
        rule: {
          id: 'XD-02',
          label: 'Financial field consistency',
          basis: 'Invoice, transport document and customs declaration should carry reconcilable value data.',
          note: 'Illustrative deterministic rule. Always confirm the declaration requirement with your CHA.',
        },
        evidence: [evidence(invoice, 'totalValue'), evidence(invoice, 'currency'), evidence(bl, 'declaredValue')],
        confidence: 0.88,
        financialImpact: 'A EUR/USD mismatch also complicates marine cargo insurance cover for the shipment.',
      })
    }
  }

  if (invoice && bl) {
    const invGross = num(fieldOf(invoice, 'grossWeight')?.value)
    const blGross = num(fieldOf(bl, 'grossWeight')?.value)
    if (Number.isFinite(invGross) && Number.isFinite(blGross) && invGross !== blGross) {
      issues.push({
        id: 'XD-03',
        code: 'XD-03',
        title: 'Gross weight variance between invoice and B/L',
        category: 'document',
        severity: 'medium',
        summary: `Invoice gross weight is ${invGross} kg; the B/L shows ${blGross} kg (${invGross - blGross} kg difference).`,
        whyItMatters:
          'Weight feeds freight, terminal and customs checks. A 14 kg gap is within normal packaging tolerance, but it should still be reconciled so the container VGM and customs data agree.',
        recommendation:
          'Weigh the palletised consignment and align the packing list, invoice and VGM. If the variance is packaging, add a note to the packing list.',
        rule: {
          id: 'XD-03',
          label: 'Weight reconciliation tolerance',
          basis: 'Gross weight should reconcile across documents within an agreed tolerance.',
          note: 'Deterministic comparison of extracted gross-weight fields.',
        },
        evidence: [evidence(invoice, 'grossWeight'), evidence(bl, 'grossWeight')],
        confidence: 0.88,
        financialImpact: null,
      })
    }
  }

  if (invoice) {
    const invoiceNo = fieldOf(invoice, 'invoiceNo')?.value ?? invoice.number
    const duplicateOf = INVOICE_REGISTRY[invoiceNo]
    if (duplicateOf && duplicateOf !== 'EXP-2026-0142') {
      issues.push({
        id: 'XD-04',
        code: 'XD-04',
        title: 'Invoice number already used on another shipment',
        category: 'evidence',
        severity: 'medium',
        summary: `${invoiceNo} is also recorded against shipment ${duplicateOf} in the document vault.`,
        whyItMatters:
          'Reused invoice numbers break the audit trail, can block duplicate-claim checks on ICEGATE and make it impossible to match an e-BRC to the right shipping bill.',
        recommendation:
          'Confirm with the accounts team whether the number was reused. If so, issue a uniquely numbered invoice and link the superseded copy to the audit log.',
        rule: {
          id: 'XD-04',
          label: 'Duplicate commercial document control',
          basis: 'Invoice numbers must be unique per consignment and per shipping bill.',
          note: 'Demo registry is a local sample table, not an ICEGATE or GSTN lookup.',
        },
        evidence: [evidence(invoice, 'invoiceNo')],
        confidence: 0.92,
        financialImpact: null,
      })
    }
  }

  if (invoice && bl) {
    const onboard = Date.parse(fieldOf(bl, 'onboardDate')?.value ?? '')
    const invDate = Date.parse(fieldOf(invoice, 'invoiceDate')?.value ?? '')
    if (Number.isFinite(onboard) && Number.isFinite(invDate) && onboard < invDate) {
      issues.push({
        id: 'XD-05',
        code: 'XD-05',
        title: 'B/L on-board date precedes the invoice date',
        category: 'document',
        severity: 'medium',
        summary: 'Cargo was loaded on 10 Nov 2026, but the commercial invoice is dated 12 Nov 2026.',
        whyItMatters:
          'An invoice dated after shipment is a known risk trigger: banks and customs may question when the sale was contracted and whether the invoice represents the shipped goods.',
        recommendation:
          'Verify the true invoice issue date. If it was raised late, add a dated explanation and ensure the shipping bill, invoice and e-BRC narrate the same transaction timeline.',
        rule: {
          id: 'XD-05',
          label: 'Document date ordering',
          basis: 'Invoice date should not post-date the transport document’s on-board date without explanation.',
          note: 'Deterministic date comparison on extracted fields.',
        },
        evidence: [evidence(bl, 'onboardDate'), evidence(invoice, 'invoiceDate')],
        confidence: 0.9,
        financialImpact: null,
      })
    }
  }

  if (invoice) {
    const buyerAddress = fieldOf(invoice, 'buyerAddress')
    if (buyerAddress && buyerAddress.confidence < 0.75) {
      issues.push({
        id: 'XD-06',
        code: 'XD-06',
        title: 'Low-confidence buyer address extraction',
        category: 'evidence',
        severity: 'low',
        summary: `Buyer address was read at ${Math.round(buyerAddress.confidence * 100)}% confidence: “${buyerAddress.value}”.`,
        whyItMatters:
          'The consignee address must match the buyer record and the customs declaration. Uncertain extraction is a verification task, not a proven error.',
        recommendation: 'Compare the address with the buyer’s purchase order and confirm the postal code and street before filing.',
        rule: {
          id: 'XD-06',
          label: 'Extraction confidence threshold',
          basis: 'Fields below 75% extraction confidence require human verification.',
          note: 'Demo OCR values are curated; the confidence scores are illustrative.',
        },
        evidence: [evidence(invoice, 'buyerAddress')],
        confidence: buyerAddress.confidence,
        financialImpact: null,
      })
    }
  }

  const description = invoice ? fieldOf(invoice, 'product')?.value ?? '' : ''
  if (invoice && description) {
    const top = hsSuggest(description)[0]
    const declared = invoice ? fieldOf(invoice, 'hsCode')?.value : undefined
    if (declared && top && declared.replace(/\s/g, '').slice(0, 6) !== top.code.replace(/\s/g, '').slice(0, 6)) {
      issues.push({
        id: 'XD-07',
        code: 'XD-07',
        title: 'Declared HS code conflicts with the product description',
        category: 'classification',
        severity: 'high',
        summary: `Invoice declares HS ${declared}; the declared product (“${description}”) is best matched to ${top.code} at ${Math.round(top.confidence * 100)}% evidence strength.`,
        whyItMatters:
          'Wrong classification changes duty, permits and incentive eligibility. 5208 52 covers printed plain-weave fabric, while the product is described as a dyed 3-thread twill.',
        recommendation:
          'Obtain a written classification opinion from a customs broker, confirm the mill’s weave and g/m² specification, then correct the invoice and shipping bill before filing.',
        rule: {
          id: 'XD-07',
          label: 'Description-to-tariff consistency',
          basis: 'Tariff subheading must follow composition, weave and weight declared on the commercial documents.',
          note: 'Confidence is an evidence-strength score from the demo classifier, not a binding tariff ruling.',
        },
        evidence: [evidence(invoice, 'hsCode'), evidence(invoice, 'product')],
        confidence: top.confidence,
        financialImpact: 'An incorrect heading can invalidate an incentive claim and trigger a duty reassessment.',
      })
    }
  }

  if (invoice && !DEMO_SHIPMENT.buyer.eori) {
    issues.push({
      id: 'XD-08',
      code: 'XD-08',
      title: 'Buyer EORI / VAT ID missing',
      category: 'compliance',
      severity: 'medium',
      summary: 'No EORI or German VAT identification is recorded for Nordwolle Handels GmbH.',
      whyItMatters:
        'The EU import declaration needs the importer’s EORI. Missing it stalls clearance and can leave the exporter holding demurrage.',
      recommendation: 'Request the buyer’s EORI and VAT ID on the purchase order and print the EORI on the commercial invoice.',
      rule: {
        id: 'XD-08',
        label: 'Destination evidence completeness',
        basis: 'EU import declarations require an EORI for the importer of record.',
        note: 'Demo compliance checklist; verify current German customs requirements with the importer or broker.',
      },
      evidence: [evidence(invoice, 'buyer')],
      confidence: 0.9,
      financialImpact: null,
    })
  }

  return issues.sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity])
}

/* ------------------------------------------------------------------ */
/* Risk and actions                                                    */
/* ------------------------------------------------------------------ */

const DIMENSION_META: { key: RiskCategory; label: string; weight: number }[] = [
  { key: 'document', label: 'Document integrity', weight: 0.3 },
  { key: 'financial', label: 'Financial consistency', weight: 0.22 },
  { key: 'compliance', label: 'Regulatory evidence', weight: 0.18 },
  { key: 'classification', label: 'Classification certainty', weight: 0.12 },
  { key: 'evidence', label: 'Evidence quality', weight: 0.18 },
]

function riskFrom(issues: Discrepancy[], hs: HsCandidate[]): RiskAssessment {
  const dimensions: RiskDimension[] = DIMENSION_META.map((meta) => {
    const relevant = issues.filter((i) => i.category === meta.key)
    let score = 100 - relevant.reduce((sum, issue) => sum + PENALTY[issue.severity], 0)
    if (meta.key === 'classification') {
      score -= round((1 - (hs[0]?.confidence ?? 0.5)) * 20)
    }
    return {
      key: meta.key,
      label: meta.label,
      score: Math.max(8, Math.min(100, score)),
      weight: meta.weight,
      reasons:
        relevant.length === 0
          ? ['No blocking finding in this dimension for the demo dataset.']
          : relevant.map((i) => i.title),
    }
  })
  const overall = round(dimensions.reduce((sum, d) => sum + d.score * d.weight, 0))
  const status: ShipmentStatus = overall >= 85 ? 'ready' : overall >= 60 ? 'requires_correction' : 'hold'
  const critical = issues.filter((i) => i.severity === 'critical').length
  const high = issues.filter((i) => i.severity === 'high').length
  const actions: CorrectiveAction[] = issues.map((issue, index) => ({
    id: `ACT-${String(index + 1).padStart(2, '0')}`,
    title:
      issue.id === 'XD-01'
        ? 'Reconcile the invoice and packing-list quantity'
        : issue.id === 'XD-02'
          ? 'Correct the B/L declared value and currency'
          : issue.id === 'XD-03'
            ? 'Reconcile gross weight across documents'
            : issue.id === 'XD-04'
              ? 'Resolve the duplicate invoice number'
              : issue.id === 'XD-05'
                ? 'Explain or correct document dates'
                : issue.id === 'XD-06'
                  ? 'Verify the buyer address manually'
                  : issue.id === 'XD-07'
                    ? 'Get a human classification opinion'
                    : 'Collect the buyer EORI / VAT ID',
    detail: issue.recommendation,
    severity: issue.severity,
    owner: issue.category === 'compliance' ? 'Exporter + importer' : issue.category === 'classification' ? 'Customs broker' : 'Documentation team',
    linkedIssue: issue.id,
  }))
  actions.push({
    id: `ACT-${String(actions.length + 1).padStart(2, '0')}`,
    title: 'Complete human verification before filing',
    detail:
      'Every automated finding and score must be signed off by the documentation lead and, where classification or duty is involved, a licensed customs broker.',
    severity: 'high',
    owner: 'Documentation lead',
    linkedIssue: 'HUMAN-CHECK',
  })
  return {
    overall,
    status,
    statusLabel:
      status === 'ready' ? 'Ready for filing review' : status === 'hold' ? 'High risk — hold shipment' : 'Requires correction',
    summary:
      status === 'requires_correction'
        ? `${critical} critical and ${high} high-severity findings block a clean filing. The consignment can proceed after corrections, but not as currently documented.`
        : status === 'hold'
          ? 'Findings are severe enough that the consignment should not move until the documents are rebuilt.'
          : 'No blocking finding was detected in the demo dataset. Human verification is still required before filing.',
    dimensions,
    actions,
    blockers: issues.filter((i) => i.severity === 'critical' || i.severity === 'high').map((i) => i.title),
  }
}

/* ------------------------------------------------------------------ */
/* Audit                                                               */
/* ------------------------------------------------------------------ */

export function seedAudit(): AuditEntry[] {
  return [
    {
      id: 'AUD-001',
      at: '2026-11-24T09:12:00Z',
      actor: 'kayalvizhi@tntex.in',
      action: 'Commercial invoice uploaded',
      detail: 'INV/TNTE/2026/0142 · 2 pages · demo extraction profile',
      kind: 'document',
    },
    {
      id: 'AUD-002',
      at: '2026-11-24T09:14:00Z',
      actor: 'kayalvizhi@tntex.in',
      action: 'Packing list uploaded',
      detail: 'PL/TNTE/2026/0142 · 1 page · demo extraction profile',
      kind: 'document',
    },
    {
      id: 'AUD-003',
      at: '2026-11-24T09:18:00Z',
      actor: 'kayalvizhi@tntex.in',
      action: 'Bill of lading uploaded',
      detail: 'HLCUHAM261112345 · 3 pages · demo extraction profile',
      kind: 'document',
    },
    {
      id: 'AUD-004',
      at: '2026-11-24T09:19:00Z',
      actor: 'Rules engine',
      action: 'Cross-document validation run',
      detail: '8 findings · readiness 70/100 · requires correction',
      kind: 'engine',
    },
    {
      id: 'AUD-005',
      at: '2026-11-24T09:21:00Z',
      actor: 'Compliance radar',
      action: 'Destination snapshot refreshed',
      detail: 'Germany · 8 checks · sources recorded with verification dates',
      kind: 'engine',
    },
    {
      id: 'AUD-006',
      at: '2026-11-24T09:24:00Z',
      actor: 'You',
      action: 'Human review pending',
      detail: 'Quantity mismatch XD-01 assigned to the documentation team',
      kind: 'human',
    },
  ]
}

/* ------------------------------------------------------------------ */
/* Public analysis entry point                                         */
/* ------------------------------------------------------------------ */

export function analyze(documents: ShipmentDocument[] = DEMO_DOCUMENTS): Analysis {
  const docs = documents.length ? documents : DEMO_DOCUMENTS
  const discrepancies = findDiscrepancies(docs)
  const hs = hsSuggest(DEMO_SHIPMENT.description)
  const risk = riskFrom(discrepancies, hs)
  return {
    shipment: DEMO_SHIPMENT,
    documents: docs,
    discrepancies,
    risk,
    compliance: COMPLIANCE,
    incentives: INCENTIVES,
    hs,
    audit: seedAudit(),
    generatedAt: new Date().toISOString(),
  }
}

export const DEMO_ANALYSIS = analyze()

export const SHIPMENTS: ShipmentSummary[] = [
  {
    id: 'SHP-2026-0142',
    reference: 'EXP-2026-0142',
    destination: 'Germany',
    flag: '🇩🇪',
    product: 'Cotton woven twill',
    value: 'EUR 12,500',
    readiness: DEMO_ANALYSIS.risk.overall,
    status: DEMO_ANALYSIS.risk.status,
    updated: '24 Nov 2026',
    alerts: DEMO_ANALYSIS.discrepancies.length,
  },
  {
    id: 'SHP-2026-0139',
    reference: 'EXP-2026-0139',
    destination: 'Netherlands',
    flag: '🇳🇱',
    product: 'Cotton home textiles',
    value: 'EUR 21,400',
    readiness: 91,
    status: 'ready',
    updated: '22 Nov 2026',
    alerts: 1,
  },
  {
    id: 'SHP-2026-0135',
    reference: 'EXP-2026-0135',
    destination: 'United States',
    flag: '🇺🇸',
    product: 'Machined castings',
    value: 'USD 48,900',
    readiness: 64,
    status: 'requires_correction',
    updated: '21 Nov 2026',
    alerts: 4,
  },
  {
    id: 'SHP-2026-0128',
    reference: 'EXP-2026-0128',
    destination: 'United Arab Emirates',
    flag: '🇦🇪',
    product: 'Cumin seed',
    value: 'AED 63,200',
    readiness: 47,
    status: 'hold',
    updated: '19 Nov 2026',
    alerts: 6,
  },
  {
    id: 'SHP-2026-0121',
    reference: 'EXP-2026-0121',
    destination: 'Germany',
    flag: '🇩🇪',
    product: 'Cotton yarn',
    value: 'EUR 9,800',
    readiness: 88,
    status: 'ready',
    updated: '17 Nov 2026',
    alerts: 0,
  },
]

export const READINESS_TREND = [
  { week: 'W40', score: 61, alerts: 9 },
  { week: 'W41', score: 64, alerts: 8 },
  { week: 'W42', score: 63, alerts: 8 },
  { week: 'W43', score: 68, alerts: 6 },
  { week: 'W44', score: 66, alerts: 7 },
  { week: 'W45', score: 71, alerts: 5 },
  { week: 'W46', score: 69, alerts: 6 },
  { week: 'W47', score: DEMO_ANALYSIS.risk.overall, alerts: DEMO_ANALYSIS.discrepancies.length },
]

export const DESTINATION_MIX = [
  { label: 'Germany', value: 38, color: '#3ee0a3' },
  { label: 'Netherlands', value: 22, color: '#d9bd85' },
  { label: 'United States', value: 18, color: '#5b9c83' },
  { label: 'UAE', value: 13, color: '#8f7d55' },
  { label: 'Other', value: 9, color: '#2b3d34' },
]

export const ACTIVITY = [
  { id: 'AC-1', title: 'Quantity mismatch detected', detail: 'EXP-2026-0142 · invoice vs packing list', tone: 'critical' as const, at: '12 min ago' },
  { id: 'AC-2', title: 'Packing list extracted', detail: 'EXP-2026-0142 · 10 fields · demo profile', tone: 'neutral' as const, at: '18 min ago' },
  { id: 'AC-3', title: 'Germany compliance snapshot', detail: '8 requirements · 5 sources verified', tone: 'neutral' as const, at: '26 min ago' },
  { id: 'AC-4', title: 'HS classification conflict flagged', detail: 'Declared 5208 52 90 · candidate 5208 33 00', tone: 'warn' as const, at: '41 min ago' },
  { id: 'AC-5', title: 'Readiness report generated', detail: 'EXP-2026-0139 · passed filing review', tone: 'good' as const, at: '1 hr ago' },
]

/* ------------------------------------------------------------------ */
/* Assistant — curated demo knowledge base                             */
/* ------------------------------------------------------------------ */

export interface Citation {
  label: string
  url: string
  date: string
}

export interface AssistantAnswer {
  answer: string
  citations: Citation[]
  confidence: number
  followUps: string[]
  matched: string
  disclaimer: string
}

interface KnowledgeEntry {
  id: string
  keywords: string[]
  answer: string
  citations: Citation[]
  confidence: number
  followUps: string[]
}

const ASSISTANT_DISCLAIMER =
  'Demo assistant: replies come from a curated knowledge base bundled with this build. No LLM or live government feed is connected, and this is not legal, customs or tax advice.'

const KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'quantity',
    keywords: ['quantity', 'mismatch', 'packing', 'invoice', '950', '1000', 'short', 'less', 'metre', 'meter'],
    answer:
      'Your invoice declares 1,000 metres but the packing list accounts for 950 metres — 50 metres (5.0%) short, EUR 625 of value at the invoice unit price. This is the highest-severity finding because the shipping bill, invoice and transport document must describe the same consignment. Either correct the packing list to 1,000 metres (if 1,000 were actually loaded) or issue a revised invoice for 950 metres at EUR 11,875 and update the shipping bill and RoDTEP basis. Physically count the rolls first; do not simply edit the PDF.',
    citations: [
      { label: 'CBIC — customs documentation', url: 'https://www.cbic.gov.in/', date: 'verified 28 Nov 2026' },
      { label: 'ICEGATE — shipping bill', url: 'https://www.icegate.gov.in/', date: 'verified 28 Nov 2026' },
    ],
    confidence: 0.94,
    followUps: ['What should I fix first?', 'How does this affect RoDTEP?', 'Explain the risk score'],
  },
  {
    id: 'rodtep',
    keywords: ['rodtep', 'incentive', 'remission', 'claim', 'benefit', 'scheme'],
    answer:
      'RoDTEP screens as potentially applicable for this cotton fabric shipment, but nothing is confirmed. At the illustrative 1.7% demo rate on an FOB value of INR 11,40,000, the indicative remission would be about INR 19,380 — not a sanctioned amount. Conditions include a notified rate for the exact product line, a shipping bill carrying the RoDTEP claim, no notified exclusion, and e-BRC realisation evidence. Your blockers are the missing shipping bill and e-BRC, plus the unverified rate. Treat this as a screening lead for your consultant, never as a guaranteed benefit.',
    citations: [
      { label: 'DGFT — RoDTEP', url: 'https://www.dgft.gov.in/', date: 'verified 28 Nov 2026' },
      { label: 'CBIC — customs notifications', url: 'https://www.cbic.gov.in/', date: 'verified 28 Nov 2026' },
    ],
    confidence: 0.88,
    followUps: ['What documents does RoDTEP need?', 'Compare Duty Drawback', 'What should I fix first?'],
  },
  {
    id: 'hs',
    keywords: ['hs', 'code', 'classification', 'tariff', '5208', '5209', 'customs classification'],
    answer:
      'The invoice declares 5208 52 90, which is printed plain-weave cotton fabric — not a dyed 3-thread twill. Based on your description (100% cotton, dyed twill, 185 g/m²), the deterministic classifier prefers 5208 33 00 at 86% evidence strength, with 5208 39 90 as the alternative weave and 5209 42 00 only if the actual weight exceeds 200 g/m². Confidence is not a ruling: get the mill specification sheet, confirm the weave and weight, then obtain a written opinion from a licensed customs broker before changing the invoice or shipping bill.',
    citations: [
      { label: 'WCO — HS 2022 Section XI', url: 'https://www.wcoomd.org/', date: 'HS 2022 nomenclature' },
      { label: 'Indian Trade Portal — tariff', url: 'https://www.indiantradeportal.in/', date: 'verified 28 Nov 2026' },
    ],
    confidence: 0.86,
    followUps: ['Compare the HS candidates', 'What does Germany require?', 'Explain the risk score'],
  },
  {
    id: 'germany',
    keywords: ['germany', 'german', 'eu', 'europe', 'destination', 'compliance', 'requirement', 'reach', 'label'],
    answer:
      'For a dyed cotton fabric into Germany, the demo checklist covers: an EU importer EORI and German VAT ID; textile fibre labelling under Regulation (EU) 1007/2011; restricted azo colourants under REACH Annex XVII entry 43, evidenced by an accredited lab report; correct HS classification; and standard customs declaration data. Two items are open on this shipment: no buyer EORI and no azo test report. German packaging registration (VerpackG/LUCID) is normally the importer’s obligation — confirm who is the producer. No India–EU preferential origin is assumed.',
    citations: [
      { label: 'EU Access2Markets', url: 'https://trade.ec.europa.eu/access-to-markets/en/home', date: 'verified 28 Nov 2026' },
      { label: 'EUR-Lex — Reg. 1007/2011', url: 'https://eur-lex.europa.eu/eli/reg/2011/1007/oj', date: 'in force' },
      { label: 'ECHA — REACH restrictions', url: 'https://echa.europa.eu/substances-restricted-under-reach', date: 'verified 28 Nov 2026' },
    ],
    confidence: 0.87,
    followUps: ['Which certificates do I need?', 'What should I fix first?', 'Is the HS code correct?'],
  },
  {
    id: 'score',
    keywords: ['score', 'readiness', 'risk', 'why', 'explain', 'breakdown', '70'],
    answer:
      'The readiness score is 70/100 — Requires correction. It is a weighted deterministic score, not an AI guess: document integrity 42/100 (30% weight), financial consistency 78/100 (22%), regulatory evidence 88/100 (18%), classification certainty 75/100 (12%) and evidence quality 83/100 (18%). The largest drags are the 50-metre quantity mismatch (critical), the B/L value currency conflict (high) and the HS description conflict (high). Fixing the quantity and re-issuing documents correctly would lift the score materially. A human must still verify every finding before filing.',
    citations: [
      { label: 'EXPORTSENTRY rules engine', url: 'https://github.com/kayalvizhij-2008-it/EXPORTSENTRY-AI', date: 'demo build' },
    ],
    confidence: 0.96,
    followUps: ['What should I fix first?', 'Generate the report', 'Explain the quantity mismatch'],
  },
  {
    id: 'actions',
    keywords: ['fix', 'first', 'action', 'next', 'correct', 'resolve', 'todo', 'checklist'],
    answer:
      'Priority order for this consignment: (1) count the rolls and reconcile the 1,000 vs 950 metre quantity — do not file until this is settled; (2) have the carrier correct the B/L value currency from USD to EUR and reconcile the 14 kg weight gap; (3) resolve the duplicate invoice number and the invoice/B/L date order; (4) obtain the buyer EORI/VAT ID, fibre-label artwork and an azo test report; (5) get a customs broker’s written classification opinion on 5208 33 00 vs the declared 5208 52 90. Then re-run validation and produce the readiness report for human sign-off.',
    citations: [
      { label: 'CBIC', url: 'https://www.cbic.gov.in/', date: 'verified 28 Nov 2026' },
      { label: 'DGFT', url: 'https://www.dgft.gov.in/', date: 'verified 28 Nov 2026' },
    ],
    confidence: 0.92,
    followUps: ['Generate the report', 'Explain the risk score', 'What documents does RoDTEP need?'],
  },
  {
    id: 'documents',
    keywords: ['documents', 'paperwork', 'upload', 'bill of lading', 'invoice', 'needed', 'checklist'],
    answer:
      'For this sea-freight textile export you need: a commercial invoice, packing list, bill of lading, the buyer’s purchase order, the shipping bill, an e-BRC after realisation, and any incentive evidence. Germany-specific evidence in the demo: buyer EORI/VAT, fibre-composition label artwork and a REACH azo test report. This workspace has three of the four expected documents; the purchase order and shipping bill are still missing from the vault.',
    citations: [
      { label: 'ICEGATE', url: 'https://www.icegate.gov.in/', date: 'verified 28 Nov 2026' },
      { label: 'EU Access2Markets', url: 'https://trade.ec.europa.eu/access-to-markets/en/home', date: 'verified 28 Nov 2026' },
    ],
    confidence: 0.84,
    followUps: ['What does Germany require?', 'Explain the quantity mismatch', 'How does this affect RoDTEP?'],
  },
]

export function answerQuestion(question: string): AssistantAnswer {
  const q = question.toLowerCase()
  let best: KnowledgeEntry | null = null
  let bestScore = 0
  for (const entry of KNOWLEDGE) {
    const score = entry.keywords.reduce((sum, keyword) => (q.includes(keyword) ? sum + keyword.length : sum), 0)
    if (score > bestScore) {
      best = entry
      bestScore = score
    }
  }
  if (!best) {
    return {
      answer:
        'I can help with this demo shipment’s quantity mismatch, HS classification, Germany compliance checklist, RoDTEP screening, risk score and corrective actions. This build has no live LLM, so I will not improvise a regulation: ask about one of those topics, or open the compliance radar to read the sourced checklist.',
      citations: [
        { label: 'DGFT', url: 'https://www.dgft.gov.in/', date: 'verified 28 Nov 2026' },
        { label: 'CBIC', url: 'https://www.cbic.gov.in/', date: 'verified 28 Nov 2026' },
      ],
      confidence: 0.4,
      followUps: ['What should I fix first?', 'Explain the risk score', 'What does Germany require?'],
      matched: 'No curated match',
      disclaimer: ASSISTANT_DISCLAIMER,
    }
  }
  return {
    answer: best.answer,
    citations: best.citations,
    confidence: best.confidence,
    followUps: best.followUps,
    matched: best.id,
    disclaimer: ASSISTANT_DISCLAIMER,
  }
}

export const SUGGESTED_QUESTIONS = [
  'Why is the quantity mismatch serious?',
  'What does Germany require for dyed cotton fabric?',
  'Is HS 5208 52 90 correct?',
  'Screen RoDTEP for this shipment',
  'Explain the readiness score',
  'What should I fix first?',
]

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export const money = (amount: number, currency = 'EUR') =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)

export const inr = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

export const statusTone = (status: ShipmentStatus) =>
  status === 'ready' ? 'good' : status === 'hold' ? 'bad' : 'warn'

export const docTypeLabel: Record<DocType, string> = {
  commercial_invoice: 'Commercial invoice',
  packing_list: 'Packing list',
  bill_of_lading: 'Bill of lading',
  purchase_order: 'Purchase order',
}
