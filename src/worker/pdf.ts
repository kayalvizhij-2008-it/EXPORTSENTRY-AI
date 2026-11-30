/*
  Minimal, dependency-free PDF writer for the readiness report.

  It emits a valid PDF 1.4 file with the base-14 Helvetica fonts, so the
  Worker can stream a real downloadable report without a native library or an
  external service. Text is ASCII-sanitised; layout is a simple flowing cursor.
*/
import type { Analysis, Severity } from '../shared/engine'
import { docTypeLabel } from '../shared/engine'

type RGB = [number, number, number]

const PAGE_W = 595.28
const PAGE_H = 841.89
const MARGIN = 48
const CONTENT_W = PAGE_W - MARGIN * 2

const COLORS = {
  ink: [0.08, 0.11, 0.1] as RGB,
  muted: [0.38, 0.44, 0.41] as RGB,
  emerald: [0.07, 0.5, 0.35] as RGB,
  gold: [0.6, 0.49, 0.28] as RGB,
  rule: [0.87, 0.89, 0.88] as RGB,
  danger: [0.7, 0.18, 0.14] as RGB,
  warn: [0.63, 0.44, 0.1] as RGB,
  soft: [0.955, 0.965, 0.96] as RGB,
}

const SEVERITY_COLOR: Record<Severity, RGB> = {
  critical: COLORS.danger,
  high: COLORS.danger,
  medium: COLORS.warn,
  low: COLORS.muted,
}

const sanitize = (text: string) =>
  text
    .replace(/[\u20b9]/g, 'INR ')
    .replace(/[\u20ac]/g, 'EUR ')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2192]/g, '->')
    .replace(/m\u00b2/g, 'm2')
    .replace(/[^\x20-\x7E]/g, '')

const escapePdf = (text: string) => sanitize(text).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')

const wrap = (text: string, size: number, width = CONTENT_W): string[] => {
  const max = Math.max(12, Math.floor(width / (size * 0.5)))
  const words = sanitize(text).split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    if (!line.length) {
      line = word.slice(0, max)
    } else if (`${line} ${word}`.length <= max) {
      line += ` ${word}`
    } else {
      lines.push(line)
      line = word.slice(0, max)
    }
  }
  if (line) lines.push(line)
  return lines.length ? lines : ['']
}

class PdfBuilder {
  private pages: string[][] = []
  private cur: string[] = []
  y = PAGE_H - MARGIN

  constructor() {
    this.pages.push(this.cur)
  }

  ensure(height: number) {
    if (this.y - height < MARGIN + 26) this.newPage()
  }

  private newPage() {
    this.cur = []
    this.pages.push(this.cur)
    this.y = PAGE_H - MARGIN
  }

  text(value: string, x: number, y: number, size: number, bold = false, color: RGB = COLORS.ink) {
    this.cur.push(
      `BT /${bold ? 'F2' : 'F1'} ${size} Tf ${color[0]} ${color[1]} ${color[2]} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${escapePdf(value)}) Tj ET`,
    )
  }

  rect(x: number, y: number, w: number, h: number, color: RGB, radius = 0) {
    void radius
    this.cur.push(`${color[0]} ${color[1]} ${color[2]} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`)
  }

  line(y: number, color: RGB = COLORS.rule) {
    this.cur.push(`${color[0]} ${color[1]} ${color[2]} RG 0.6 w ${MARGIN} ${y.toFixed(2)} m ${(PAGE_W - MARGIN).toFixed(2)} ${y.toFixed(2)} l S`)
  }

  title(text: string) {
    this.ensure(34)
    this.y -= 18
    this.text(text, MARGIN, this.y, 16, true, COLORS.ink)
    this.y -= 8
    this.line(this.y, COLORS.emerald)
    this.y -= 12
  }

  heading(text: string) {
    this.ensure(26)
    this.y -= 16
    this.text(text, MARGIN, this.y, 10.5, true, COLORS.emerald)
    this.y -= 13
  }

  paragraph(text: string, size = 9, color: RGB = COLORS.ink, indent = 0) {
    for (const line of wrap(text, size, CONTENT_W - indent)) {
      this.ensure(size + 6)
      this.text(line, MARGIN + indent, this.y, size, false, color)
      this.y -= size + 3.4
    }
    this.y -= 3
  }

  bullet(text: string, color: RGB = COLORS.ink) {
    this.ensure(14)
    this.text('-', MARGIN + 2, this.y, 9, false, COLORS.emerald)
    for (const [i, line] of wrap(text, 9, CONTENT_W - 16).entries()) {
      this.text(line, MARGIN + 14, this.y, 9, false, color)
      this.y -= 12.5
      if (i === 0) this.ensure(12)
    }
    this.y -= 1
  }

  keyValue(label: string, value: string, size = 9) {
    this.ensure(14)
    this.text(label, MARGIN, this.y, size, false, COLORS.muted)
    this.text(value, MARGIN + 150, this.y, size, true, COLORS.ink)
    this.y -= 13
  }

  space(h = 8) {
    this.y -= h
  }

  finish(): Uint8Array {
    const pageContents = this.pages.map((ops, index) => {
      const footer = [
        `${COLORS.rule[0]} ${COLORS.rule[1]} ${COLORS.rule[2]} RG 0.5 w ${MARGIN} 38 m ${(PAGE_W - MARGIN).toFixed(2)} 38 l S`,
        `BT /F1 7 Tf ${COLORS.muted[0]} ${COLORS.muted[1]} ${COLORS.muted[2]} rg 1 0 0 1 ${MARGIN} 27 Tm (EXPORTSENTRY AI - demo readiness report - not an official customs clearance document) Tj ET`,
        `BT /F1 7 Tf ${COLORS.muted[0]} ${COLORS.muted[1]} ${COLORS.muted[2]} rg 1 0 0 1 ${(PAGE_W - MARGIN - 30).toFixed(2)} 27 Tm (Page ${index + 1} of ${this.pages.length}) Tj ET`,
      ]
      return [...ops, ...footer].join('\n')
    })

    const objects: string[] = []
    const pageObjStart = 5
    const pageIds = pageContents.map((_, i) => pageObjStart + i * 2)
    objects.push('<< /Type /Catalog /Pages 2 0 R >>')
    objects.push(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`)
    objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
    objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')

    pageContents.forEach((content, index) => {
      const contentId = pageObjStart + index * 2 + 1
      objects.push(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`,
      )
      objects.push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`)
    })

    let pdf = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'
    const offsets: number[] = []
    objects.forEach((body, i) => {
      offsets.push(pdf.length)
      pdf += `${i + 1} 0 obj\n${body}\nendobj\n`
    })
    const xrefStart = pdf.length
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
    for (const offset of offsets) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`

    return new TextEncoder().encode(pdf)
  }
}

const severityLabel: Record<Severity, string> = {
  critical: 'CRITICAL',
  high: 'HIGH',
  medium: 'MEDIUM',
  low: 'LOW',
}

export function buildReportPdf(analysis: Analysis): Uint8Array {
  const pdf = new PdfBuilder()
  const { shipment, risk, discrepancies, compliance, incentives, hs, documents } = analysis
  const date = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

  // Masthead
  pdf.rect(0, PAGE_H - 96, PAGE_W, 96, [0.03, 0.07, 0.055])
  pdf.text('EXPORTSENTRY AI', MARGIN, PAGE_H - 44, 17, true, [1, 1, 1])
  pdf.text('EXPORT READINESS REPORT', MARGIN, PAGE_H - 62, 8, false, [0.24, 0.88, 0.64])
  pdf.text(`Generated ${date}`, PAGE_W - MARGIN - 100, PAGE_H - 44, 7.5, false, [0.8, 0.85, 0.82])
  pdf.text('DEMO BUILD', PAGE_W - MARGIN - 100, PAGE_H - 56, 7.5, false, [0.85, 0.74, 0.52])
  pdf.y = PAGE_H - 120

  pdf.text(`${shipment.reference}  /  ${shipment.destination.flag} ${shipment.destination.country}`, MARGIN, pdf.y, 15, true)
  pdf.y -= 17
  pdf.text(`${shipment.product}  ·  ${shipment.quantity.value.toLocaleString('en-IN')} ${shipment.quantity.unit}  ·  EUR ${shipment.value.amount.toLocaleString('en-IN')}`, MARGIN, pdf.y, 9, false, COLORS.muted)
  pdf.y -= 22

  // Score band
  pdf.rect(MARGIN, pdf.y - 54, CONTENT_W, 54, COLORS.soft)
  pdf.text(String(risk.overall), MARGIN + 16, pdf.y - 38, 26, true, COLORS.emerald)
  pdf.text('/ 100', MARGIN + 54, pdf.y - 38, 8, false, COLORS.muted)
  pdf.text('EXPORT READINESS', MARGIN + 110, pdf.y - 22, 8, false, COLORS.muted)
  pdf.text(risk.statusLabel.toUpperCase(), MARGIN + 110, pdf.y - 38, 12, true, COLORS.ink)
  pdf.text('Human verification required', PAGE_W - MARGIN - 150, pdf.y - 22, 7.5, false, COLORS.muted)
  pdf.text('Not a customs clearance', PAGE_W - MARGIN - 150, pdf.y - 34, 7.5, false, COLORS.danger)
  pdf.y -= 70

  pdf.heading('SHIPMENT SUMMARY')
  pdf.keyValue('Exporter', 'Tamil Nadu Textile Exports Pvt Ltd (IEC 0423001234)')
  pdf.keyValue('Buyer', `${shipment.buyer.name}, ${shipment.buyer.city}`)
  pdf.keyValue('Origin / destination', `India  ->  ${shipment.destination.port}, ${shipment.destination.country}`)
  pdf.keyValue('Invoice', shipment.invoiceNo)
  pdf.keyValue('Declared HS code', `${shipment.hsCode}  (verification required)`)
  pdf.keyValue('Terms', `${shipment.incoterms}  ·  ${shipment.mode}  ·  ${shipment.container}`)
  pdf.keyValue('Ship window', shipment.shipWindow)
  pdf.keyValue('Generated by', 'EXPORTSENTRY AI deterministic rules engine (demo data)')
  pdf.space(6)
  pdf.paragraph(risk.summary, 9, COLORS.ink)

  pdf.heading('DOCUMENTS ANALYSED')
  for (const doc of documents) {
    pdf.bullet(
      `${docTypeLabel[doc.type]} - ${doc.number} (${doc.pages} page${doc.pages > 1 ? 's' : ''}, ${doc.fields.length} fields, demo extraction${doc.origin === 'upload' ? ', uploaded in session' : ''})`,
    )
  }

  pdf.heading('RISK BREAKDOWN')
  for (const dimension of risk.dimensions) {
    pdf.text(`${dimension.label} (${Math.round(dimension.weight * 100)}%)`, MARGIN, pdf.y, 9, false, COLORS.ink)
    pdf.text(`${dimension.score} / 100`, PAGE_W - MARGIN - 52, pdf.y, 9, true, COLORS.emerald)
    pdf.y -= 11
    pdf.rect(MARGIN, pdf.y - 3, CONTENT_W, 4, COLORS.rule)
    pdf.rect(MARGIN, pdf.y - 3, (CONTENT_W * dimension.score) / 100, 4, COLORS.emerald)
    pdf.y -= 14
    pdf.paragraph(dimension.reasons.join(' · '), 7.5, COLORS.muted)
    pdf.space(2)
  }

  pdf.title('DETECTED DISCREPANCIES')
  discrepancies.forEach((issue, index) => {
    pdf.ensure(88)
    pdf.text(`${index + 1}. ${issue.code} - ${issue.title}`, MARGIN, pdf.y, 9.5, true, COLORS.ink)
    pdf.text(severityLabel[issue.severity], PAGE_W - MARGIN - 50, pdf.y, 7.5, true, SEVERITY_COLOR[issue.severity])
    pdf.y -= 14
    for (const ev of issue.evidence) {
      pdf.text(`${ev.documentTitle} · ${ev.fieldLabel} (p${ev.page})`, MARGIN + 10, pdf.y, 7.5, false, COLORS.muted)
      pdf.text(ev.value, MARGIN + 210, pdf.y, 7.5, true, COLORS.ink)
      pdf.y -= 11
    }
    pdf.space(2)
    pdf.paragraph(`Why it matters: ${issue.whyItMatters}`, 8, COLORS.ink, 10)
    pdf.paragraph(`Recommended correction: ${issue.recommendation}`, 8, COLORS.ink, 10)
    pdf.paragraph(`Rule ${issue.rule.id} · ${issue.rule.basis} Confidence ${Math.round(issue.confidence * 100)}%.`, 7.5, COLORS.muted, 10)
    pdf.space(4)
    pdf.line(pdf.y, COLORS.rule)
    pdf.space(6)
  })

  pdf.title('DESTINATION COMPLIANCE CHECKLIST')
  pdf.paragraph('Demo dataset. Confirm every item on the official source before filing.', 8, COLORS.muted)
  for (const item of compliance) {
    const status =
      item.status === 'satisfied'
        ? 'OK'
        : item.status === 'action_required'
          ? 'ACTION'
          : item.status === 'evidence_needed'
            ? 'EVIDENCE'
            : 'VERIFY'
    pdf.ensure(38)
    pdf.text(`[${status}] ${item.title}`, MARGIN, pdf.y, 8.5, true, COLORS.ink)
    pdf.y -= 11
    pdf.paragraph(item.requirement, 7.5, COLORS.muted, 8)
    pdf.paragraph(`Evidence: ${item.evidence}  Source: ${item.source.label} (${item.source.url}) - ${item.source.lastVerified}`, 7.5, COLORS.muted, 8)
    pdf.space(2)
  }

  pdf.title('INCENTIVE SCREENING')
  pdf.paragraph('Screening only - never a guarantee of eligibility or benefit.', 8, COLORS.danger)
  for (const incentive of incentives) {
    pdf.ensure(56)
    pdf.text(`${incentive.name} - ${incentive.applicability.replace(/_/g, ' ').toUpperCase()}`, MARGIN, pdf.y, 9, true, COLORS.ink)
    pdf.y -= 12
    pdf.paragraph(incentive.headline, 7.5, COLORS.muted)
    if (incentive.calculation) {
      pdf.paragraph(
        `Illustrative: ${incentive.calculation.basis} at ${incentive.calculation.illustrativeRate}% = INR ${incentive.calculation.amountInr.toLocaleString('en-IN')} (not sanctioned).`,
        7.5,
        COLORS.ink,
      )
    }
    pdf.paragraph(`Missing evidence: ${incentive.missingEvidence.join('; ')}. ${incentive.caveat}`, 7.5, COLORS.muted)
    pdf.space(4)
  }

  pdf.title('HS CLASSIFICATION - HUMAN VERIFICATION REQUIRED')
  for (const candidate of hs.slice(0, 3)) {
    pdf.text(`${candidate.code}  ·  ${Math.round(candidate.confidence * 100)}% evidence strength`, MARGIN, pdf.y, 9, true, COLORS.ink)
    pdf.y -= 11
    pdf.paragraph(`${candidate.label}. ${candidate.rationale}`, 7.5, COLORS.muted, 8)
  }

  pdf.title('CORRECTIVE ACTIONS')
  risk.actions.forEach((action, index) => {
    pdf.ensure(34)
    pdf.text(`${index + 1}. ${action.title}`, MARGIN, pdf.y, 8.5, true, COLORS.ink)
    pdf.text(severityLabel[action.severity], PAGE_W - MARGIN - 50, pdf.y, 7, true, SEVERITY_COLOR[action.severity])
    pdf.y -= 11
    pdf.paragraph(action.detail, 7.5, COLORS.muted, 8)
    pdf.paragraph(`Owner: ${action.owner}  ·  Linked finding: ${action.linkedIssue}`, 7, COLORS.muted, 8)
    pdf.space(2)
  })

  pdf.title('HUMAN VERIFICATION STATUS')
  pdf.keyValue('Automated analysis', 'Complete (deterministic engine)')
  pdf.keyValue('Documentation lead sign-off', 'PENDING')
  pdf.keyValue('Customs broker review', 'PENDING (classification + valuation)')
  pdf.keyValue('Final status', 'REQUIRES CORRECTION / HUMAN VERIFICATION')
  pdf.space(6)
  pdf.paragraph(
    'This report is a demonstration generated from synthetic data. It is not an official customs clearance, a tariff ruling, a certificate of origin or a guarantee of any incentive. Verify every finding against the cited official sources and obtain professional advice before filing.',
    7.5,
    COLORS.muted,
  )

  return pdf.finish()
}
