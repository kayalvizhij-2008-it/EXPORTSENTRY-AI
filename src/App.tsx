import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  Download,
  FileCheck2,
  FileText,
  Gauge,
  Globe2,
  Layers,
  LifeBuoy,
  Package,
  ScanText,
  Settings2,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  Upload,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router'

import { Donut, ReadinessRing, StatusBadge, TrendChart } from './components/Charts'
import { TradeGlobe } from './components/TradeGlobe'
import { Badge, Button, ButtonAnchor, ButtonLink, Card, Field, Logo, Meter, Reveal, SectionLabel, ToastProvider, useToast } from './components/ui'
import { GlobalSearch, NotificationBell } from './components/WorkspaceTools'
import {
  COMPLIANCE,
  DEMO_ANALYSIS,
  DEMO_DOCUMENTS,
  DEMO_SHIPMENT,
  DESTINATION_MIX,
  EXPORTER,
  INCENTIVES,
  READINESS_TREND,
  analyze,
  docTypeLabel,
  inr,
  type Analysis,
  type ComplianceItem,
  type Discrepancy,
  type DocType,
  type HsCandidate,
  type ShipmentDocument,
} from './shared/engine'
import { downloadReport, extractDocument, suggestHs, validateShipment } from './lib/api'
import { DemoStoreProvider, useDemoStore } from './lib/demoStore'
import { HelpPage } from './pages/HelpPage'
import { SettingsPage } from './pages/SettingsPage'
import { ShipmentsPage } from './pages/ShipmentsPage'

const TEAM = ['Kayalvizhi J · Team Lead', 'Harini S', 'Yashaswini M', 'Aarthi L']

const severityTone = (severity: Discrepancy['severity']) =>
  severity === 'critical' || severity === 'high' ? 'bad' : severity === 'medium' ? 'warn' : 'neutral'

const complianceTone = (status: ComplianceItem['status']) =>
  status === 'satisfied' ? 'good' : status === 'evidence_needed' || status === 'action_required' ? 'warn' : 'gold'

/* ------------------------------------------------------------------ */
/* Landing                                                             */
/* ------------------------------------------------------------------ */

function Landing() {
  return (
    <div className="min-h-svh bg-obsidian">
      <header className="sticky top-0 z-50 border-b border-line/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-[1220px] items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" aria-label="EXPORTSENTRY AI home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
            {[
              ['Why it matters', '#problem'],
              ['Platform', '#features'],
              ['Architecture', '#architecture'],
              ['How it works', '#workflow'],
              ['Team', '#team'],
            ].map(([label, href]) => (
              <a key={href} href={href} className="text-[13px] font-medium text-muted transition hover:text-forest">
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ButtonLink to="/app" variant="outline" size="sm" className="hidden sm:inline-flex">
              View demo
            </ButtonLink>
            <ButtonLink to="/app" size="sm">
              Open dashboard <ArrowRight className="size-3.5" />
            </ButtonLink>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 grid-lines opacity-60" aria-hidden />
          <div className="pointer-events-none absolute -top-40 -right-24 size-[540px] rounded-full bg-emerald/[0.09] blur-3xl" aria-hidden />
          <div className="pointer-events-none absolute top-40 -left-32 size-[420px] rounded-full bg-gold/[0.07] blur-3xl" aria-hidden />
          <div className="relative mx-auto grid max-w-[1220px] items-center gap-10 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8 lg:pt-20 lg:pb-24">
            <div>
              <Reveal>
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald/20 bg-emerald-soft px-3 py-1.5">
                  <Sparkles className="size-3.5 text-emerald-deep" />
                  <span className="text-[11.5px] font-semibold tracking-[0.01em] text-emerald-deep">AI export intelligence for Indian MSMEs</span>
                </div>
              </Reveal>
              <Reveal delay={0.06}>
                <h1 className="display mt-6 text-[clamp(2.7rem,1.6rem+4.4vw,5.1rem)] text-forest">
                  From export complexity to{' '}
                  <span className="serif italic font-normal text-emerald-deep">intelligent clarity.</span>
                </h1>
              </Reveal>
              <Reveal delay={0.12}>
                <p className="mt-6 max-w-xl text-[16.5px] leading-relaxed text-muted">
                  EXPORTSENTRY AI checks your invoice, packing list and bill of lading against each other, the destination
                  rules and incentive conditions — <span className="font-medium text-forest">before</span> the container
                  leaves. Every warning is evidence-backed, with the field, the rule and the correction.
                </p>
              </Reveal>
              <Reveal delay={0.18}>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <ButtonLink to="/app" size="lg">
                    Open live dashboard <ArrowRight className="size-4" />
                  </ButtonLink>
                  <ButtonAnchor href="#workflow" variant="outline" size="lg">
                    Explore how it works <ChevronRight className="size-4" />
                  </ButtonAnchor>
                </div>
              </Reveal>
              <Reveal delay={0.24}>
                <dl className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
                  {[
                    ['50 m', 'quantity gap caught'],
                    ['8', 'findings explained'],
                    ['70/100', 'readiness score'],
                  ].map(([value, label]) => (
                    <div key={label}>
                      <dt className="text-[22px] leading-none font-medium tracking-[-0.04em] text-forest">{value}</dt>
                      <dd className="mt-1.5 text-[11.5px] leading-tight text-muted">{label}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            </div>

            <Reveal delay={0.1} className="relative">
              <div className="relative overflow-hidden rounded-[26px] border border-line bg-white p-3 shadow-[0_40px_90px_-60px_rgba(10,58,42,0.55)]">
                <div className="flex items-center justify-between px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-emerald" />
                    <span className="caps text-[8.5px] text-faint">Live trade network</span>
                  </div>
                  <span className="rounded-full border border-gold/25 bg-gold-soft px-2 py-0.5 text-[9.5px] font-medium text-gold">Chennai → Hamburg</span>
                </div>
                <div className="relative overflow-hidden rounded-[18px] bg-[#f6fcf8]">
                  <TradeGlobe className="h-[360px] w-full sm:h-[420px]" />
                </div>
                <div className="grid gap-2 px-1 pt-3 pb-1 sm:grid-cols-2">
                  <div className="rounded-xl border border-danger/20 bg-[#fdf4f2] p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-danger">
                      <TriangleAlert className="size-3" /> QUANTITY MISMATCH
                    </div>
                    <p className="mt-1 text-[12.5px] font-medium text-forest">Invoice 1,000 m · Packing list 950 m</p>
                    <p className="mt-0.5 text-[10.5px] text-muted">50 m unsupported · EUR 625 at risk</p>
                  </div>
                  <div className="rounded-xl border border-line bg-white p-3">
                    <div className="flex items-center justify-between">
                      <span className="caps text-[8.5px] text-faint">Readiness</span>
                      <span className="text-[11px] font-semibold text-gold">Requires correction</span>
                    </div>
                    <div className="mt-1.5 flex items-end gap-2">
                      <span className="text-[27px] leading-none font-medium tracking-[-0.05em] text-forest">70</span>
                      <span className="pb-0.5 text-[10px] text-faint">/100</span>
                      <span className="ml-auto pb-0.5 text-[10px] font-medium text-danger">8 findings</span>
                    </div>
                    <Meter value={70} tone="gold" className="mt-2" />
                  </div>
                </div>
              </div>
              <span className="absolute -bottom-3 left-6 hidden rounded-full border border-line bg-white px-3 py-1.5 text-[10px] text-muted shadow-card sm:inline-flex">
                Demo data · not a live customs feed
              </span>
            </Reveal>
          </div>

          <div className="border-y border-line bg-white/60">
            <div className="mx-auto flex max-w-[1220px] flex-wrap items-center gap-x-8 gap-y-3 px-4 py-4 sm:px-6">
              <span className="caps text-[8.5px] text-faint">Sources mapped in the demo checklist</span>
              {['DGFT', 'CBIC', 'ICEGATE', 'EU Access2Markets', 'EUR-Lex', 'ECHA'].map((source) => (
                <span key={source} className="text-[12px] font-medium text-muted">{source}</span>
              ))}
            </div>
          </div>
        </section>

        {/* Problem / solution */}
        <section id="problem" className="mx-auto max-w-[1220px] scroll-mt-24 px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <Reveal>
              <SectionLabel>The gap before the gate</SectionLabel>
              <h2 className="display mt-4 text-[clamp(2rem,1.4rem+2.3vw,3.2rem)] text-forest">
                Most export delays start on page two of a document.
              </h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
                A 50-metre difference between the invoice and the packing list is easy to miss across three PDFs, two
                systems and a WhatsApp thread. It is much harder to miss when every field is compared, sourced and scored.
              </p>
            </Reveal>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: ScanText,
                  title: 'Documents live in silos',
                  body: 'Invoice, packing list and bill of lading are checked one at a time, by different people, usually after the container is booked.',
                  tone: 'danger',
                },
                {
                  icon: CircleAlert,
                  title: 'Warnings without evidence',
                  body: 'A red flag without the field, page and rule is not actionable. Teams learn to ignore alerts that cannot be traced.',
                  tone: 'gold',
                },
                {
                  icon: ShieldCheck,
                  title: 'One source of readiness',
                  body: 'EXPORTSENTRY compares documents, screens destination requirements and scores the shipment with transparent reasons.',
                  tone: 'emerald',
                },
                {
                  icon: FileCheck2,
                  title: 'Correction, not just detection',
                  body: 'Every finding carries a recommended correction, an owner, a severity and a source — then rolls into a downloadable report.',
                  tone: 'emerald',
                },
              ].map((item, i) => (
                <Reveal key={item.title} delay={i * 0.05}>
                  <div className="h-full rounded-card border border-line bg-white p-5 shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-emerald/30 hover:shadow-lift">
                    <span className={`grid size-9 place-items-center rounded-xl ${item.tone === 'danger' ? 'bg-[#fdf1ef] text-danger' : item.tone === 'gold' ? 'bg-gold-soft text-gold' : 'bg-emerald-soft text-emerald-deep'}`}>
                      <item.icon className="size-4" />
                    </span>
                    <h3 className="mt-4 text-[14.5px] font-semibold text-forest">{item.title}</h3>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{item.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-24 border-y border-line bg-white">
          <div className="mx-auto max-w-[1220px] px-4 py-16 sm:px-6 lg:py-24">
            <Reveal>
              <SectionLabel>Four checks, one workspace</SectionLabel>
              <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                <h2 className="display max-w-2xl text-[clamp(2rem,1.4rem+2.3vw,3.2rem)] text-forest">
                  The intelligence layer between your ERP and customs.
                </h2>
                <ButtonLink to="/app" variant="outline" size="sm">
                  Explore the demo <ArrowUpRight className="size-3.5" />
                </ButtonLink>
              </div>
            </Reveal>
            <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  icon: Layers,
                  tag: 'Document intelligence',
                  title: 'Cross-Document Guardian',
                  body: 'Extracts and compares seller, buyer, product, quantity, value, currency and weight — then traces every mismatch to its document, field and page.',
                  link: '/app/documents',
                },
                {
                  icon: ScanText,
                  tag: 'Classification',
                  title: 'HS Code Intelligence',
                  body: 'Ranks candidate tariff lines from the product description with an evidence-strength score and a mandatory human-verification warning.',
                  link: '/app/hs-code',
                },
                {
                  icon: Globe2,
                  tag: 'Destination rules',
                  title: 'Compliance Radar',
                  body: 'A sourced India → Germany checklist: EORI, textile labelling, REACH, classification and filing evidence, each with a verification date.',
                  link: '/app/compliance',
                },
                {
                  icon: Gauge,
                  tag: 'Explainable scoring',
                  title: 'Readiness & Report',
                  body: 'A weighted readiness score built from the findings, dimension reasons, corrective-action owners and a downloadable PDF report.',
                  link: '/app/risk',
                },
              ].map((feature, i) => (
                <Reveal key={feature.title} delay={i * 0.05}>
                  <Link to={feature.link} className="group flex h-full flex-col rounded-card border border-line bg-panel-2 p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald/40 hover:bg-white hover:shadow-lift">
                    <div className="flex items-center justify-between">
                      <span className="grid size-10 place-items-center rounded-xl border border-emerald/15 bg-emerald-soft text-emerald-deep">
                        <feature.icon className="size-[18px]" />
                      </span>
                      <ArrowUpRight className="size-4 text-faint transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-deep" />
                    </div>
                    <p className="caps mt-5 text-[8.5px] text-emerald-deep">{feature.tag}</p>
                    <h3 className="mt-1.5 text-[16px] font-semibold tracking-[-0.02em] text-forest">{feature.title}</h3>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{feature.body}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Workflow + demo */}
        <section id="workflow" className="mx-auto max-w-[1220px] scroll-mt-24 px-4 py-16 sm:px-6 lg:py-24">
          <Reveal>
            <SectionLabel>How the demo runs</SectionLabel>
            <h2 className="display mt-4 max-w-2xl text-[clamp(2rem,1.4rem+2.3vw,3.2rem)] text-forest">
              Five minutes of checks. Fewer weeks of waiting.
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-4 lg:grid-cols-4">
            {[
              ['01', 'Add a shipment', 'Exporter profile, product, HS code, destination and three commercial documents.'],
              ['02', 'Extract & compare', 'Fields are normalised and compared across documents; low-confidence reads are flagged.'],
              ['03', 'Investigate & score', 'Each discrepancy shows both values, the rule, severity, explanation and correction.'],
              ['04', 'Report & sign off', 'A readiness score, compliance checklist, incentive screen and PDF for human verification.'],
            ].map(([step, title, body], i) => (
              <Reveal key={step} delay={i * 0.06}>
                <div className="relative h-full rounded-card border border-line bg-white p-5">
                  <span className="text-[11px] font-semibold tracking-[0.12em] text-gold">{step}</span>
                  <h3 className="mt-3 text-[14.5px] font-semibold text-forest">{title}</h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10">
            <div className="overflow-hidden rounded-panel border border-forest/15 bg-forest text-white">
              <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:p-12">
                <div>
                  <p className="caps text-[8.5px] text-emerald">Ready-made demo scenario</p>
                  <h3 className="mt-3 text-[clamp(1.8rem,1.2rem+2vw,2.8rem)] leading-[1.05] font-medium tracking-[-0.04em]">
                    Tamil Nadu Textile Exports · cotton fabric to Germany.
                  </h3>
                  <p className="mt-4 max-w-lg text-[13.5px] leading-relaxed text-white/65">
                    EUR 12,500 invoice, 1,000 metres declared. The packing list accounts for 950. The platform extracts,
                    compares and explains exactly what needs fixing before the shipping bill is filed.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <ButtonLink to="/app/shipment" variant="primary" size="md">
                      Run shipment analysis <ArrowRight className="size-4" />
                    </ButtonLink>
                    <ButtonLink to="/app/report" variant="outline" size="md" className="border-white/25 bg-transparent text-white hover:border-emerald hover:bg-white/5 hover:text-white">
                      See the report <FileText className="size-4" />
                    </ButtonLink>
                  </div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur">
                  <div className="flex items-center justify-between text-[10px] text-white/55">
                    <span>EXP-2026-0142</span>
                    <span className="rounded-full border border-gold/40 bg-gold/10 px-2 py-0.5 text-gold">INVESTIGATE</span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/10 bg-black/10 p-3">
                      <p className="caps text-[8px] text-white/45">Invoice</p>
                      <p className="mt-1 text-[22px] font-medium tracking-[-0.04em]">1,000 m</p>
                      <p className="text-[10px] text-white/45">EUR 12,500.00</p>
                    </div>
                    <div className="rounded-xl border border-danger/40 bg-danger/10 p-3">
                      <p className="caps text-[8px] text-danger">Packing list</p>
                      <p className="mt-1 text-[22px] font-medium tracking-[-0.04em] text-[#ffb4ab]">950 m</p>
                      <p className="text-[10px] text-white/45">EUR 11,875.00</p>
                    </div>
                  </div>
                  <div className="mt-3 rounded-xl border border-danger/30 bg-[#3a1b17]/60 px-3 py-2.5 text-[11px] text-[#ffcbc4]">
                    50 m (5.0%) unsupported by the packing list. Critical severity — correct before filing.
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[10px] text-white/50">
                    <span>Readiness 70/100</span>
                    <span>8 findings · 3 docs</span>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Measurable outcomes */}
        <section className="border-y border-line bg-white">
          <div className="mx-auto max-w-[1220px] px-4 py-16 sm:px-6 lg:py-20">
            <Reveal>
              <SectionLabel tone="gold">Measured on the demo scenario</SectionLabel>
              <div className="mt-4 grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
                <h2 className="display text-[clamp(2rem,1.4rem+2.3vw,3.1rem)] text-forest">What a five-minute review surfaces.</h2>
                <p className="max-w-xl text-[13px] leading-relaxed text-muted">
                  These are the numbers for the one prepared shipment in this build — not a customer claim, an accuracy
                  figure or a savings estimate. Every one of them is reproducible in the workspace.
                </p>
              </div>
            </Reveal>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ['50 m', 'quantity gap flagged', 'Invoice 1,000 m against packing list 950 m, with both values, pages and confidence.'],
                ['8', 'findings explained', 'Each carries a rule, severity, why it matters and a recommended correction.'],
                ['70/100', 'readiness with reasons', 'Five weighted dimensions, calculated from the findings rather than written as prose.'],
                ['5 pages', 'server-generated report', 'A real PDF built by the Worker from the same analysis on screen.'],
              ].map(([value, label, detail], index) => (
                <Reveal key={label} delay={index * 0.05}>
                  <div className="h-full rounded-card border border-line bg-panel-2 p-5">
                    <p className="text-[30px] leading-none font-medium tracking-[-0.05em] text-forest">{value}</p>
                    <p className="mt-2 text-[12px] font-semibold text-emerald-deep">{label}</p>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{detail}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <p className="mt-4 flex items-start gap-2 text-[9.5px] leading-relaxed text-faint">
              <ShieldCheck className="mt-0.5 size-3 shrink-0" /> Demo scenario figures only. No customer outcome,
              accuracy, cost-saving or clearance claim is made.
            </p>
          </div>
        </section>

        {/* Architecture */}
        <section id="architecture" className="mx-auto max-w-[1220px] scroll-mt-24 px-4 py-16 sm:px-6 lg:py-24">
          <Reveal>
            <SectionLabel>Under the hood</SectionLabel>
            <div className="mt-4 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
              <h2 className="display text-[clamp(2rem,1.4rem+2.3vw,3.1rem)] text-forest">One engine, two clients, no hidden model.</h2>
              <p className="max-w-xl text-[13px] leading-relaxed text-muted">
                The same TypeScript rules module is imported by the Cloudflare Worker and the browser. A finding computed
                by the API cannot disagree with the one rendered in the UI, and the PDF is written from that same result.
              </p>
            </div>
          </Reveal>
          <div className="mt-9 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {[
              { icon: Layers, layer: 'Client', stack: 'React 19 · Vite · Tailwind v4', detail: 'Landing page and workspace shell with client-side routing and accessible controls.' },
              { icon: Globe2, layer: 'API', stack: 'Cloudflare Worker · Hono', detail: 'Validation, extraction profiles, HS ranking, compliance and the report route.' },
              { icon: FileCheck2, layer: 'Engine', stack: 'Shared deterministic rules', detail: 'Eight checks, weighted scoring and curated regulatory records in one module.' },
              { icon: FileText, layer: 'Artifacts', stack: 'Dependency-free PDF writer', detail: 'The Worker writes a real five-page PDF — no external service at runtime.' },
            ].map((item, index) => (
              <Reveal key={item.layer} delay={index * 0.05}>
                <div className="h-full rounded-card border border-line bg-white p-5 shadow-card">
                  <span className="grid size-9 place-items-center rounded-xl bg-emerald-soft text-emerald-deep">
                    <item.icon className="size-4" />
                  </span>
                  <p className="caps mt-4 text-[8px] text-gold">{item.layer}</p>
                  <p className="mt-1 text-[13px] font-semibold text-forest">{item.stack}</p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{item.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-4">
            <div className="flex flex-col gap-4 rounded-card border border-line bg-forest p-5 text-white sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                {['Upload', 'Normalise', 'Compare', 'Score', 'Human sign-off', 'PDF'].map((step, index) => (
                  <span key={step} className="flex items-center gap-2">
                    <span className="rounded-full border border-white/20 bg-white/5 px-2.5 py-1 font-medium">{step}</span>
                    {index < 5 && <ChevronRight className="size-3 text-white/40" />}
                  </span>
                ))}
              </div>
              <p className="max-w-sm text-[9.5px] leading-relaxed text-white/60">
                AI is intentionally not in the critical path of this demo. Extraction and ranking are labelled sample
                profiles from a curated library; there is no model call at runtime.
              </p>
            </div>
          </Reveal>
        </section>

        {/* Team */}
        <section id="team" className="scroll-mt-24 border-t border-line bg-white">
          <div className="mx-auto grid max-w-[1220px] gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="caps text-[8.5px] text-gold">Team IMPACTMINDS</p>
              <h2 className="mt-2 text-[24px] font-medium tracking-[-0.03em] text-forest">Built by four builders, for the exporters who keep India moving.</h2>
              <p className="mt-2 max-w-2xl text-[12.5px] text-muted">
                This is a hackathon demonstration. Document extraction, compliance references and incentive rates are
                sample data, clearly labelled in the product. Nothing here is official customs clearance, a tariff ruling
                or a guarantee of benefit.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {TEAM.map((member) => (
                <span key={member} className="rounded-full border border-line bg-panel-2 px-3 py-1.5 text-[11.5px] font-medium text-forest">{member}</span>
              ))}
            </div>
          </div>
          <div className="border-t border-line">
            <div className="mx-auto flex max-w-[1220px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-[11px] text-faint sm:px-6">
              <span>© 2026 EXPORTSENTRY AI · From Export Complexity to Intelligent Clarity.</span>
              <span className="flex items-center gap-3">
                <span>Demo data only</span>
                <Link to="/app" className="font-medium text-emerald-deep hover:underline">Open dashboard</Link>
              </span>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Workspace shell                                                     */
/* ------------------------------------------------------------------ */

type NavItem = { to: string; label: string; icon: typeof BarChart3; end?: boolean; section: string }

const NAV: NavItem[] = [
  { to: '/app', label: 'Dashboard', icon: BarChart3, end: true, section: 'dashboard' },
  { to: '/app/shipments', label: 'Shipment registry', icon: ClipboardList, section: 'shipments' },
  { to: '/app/shipment', label: 'Shipment analysis', icon: Package, section: 'shipment' },
  { to: '/app/documents', label: 'Documents', icon: FileText, section: 'documents' },
  { to: '/app/hs-code', label: 'HS code', icon: ScanText, section: 'hs' },
  { to: '/app/compliance', label: 'Compliance radar', icon: Globe2, section: 'compliance' },
  { to: '/app/incentives', label: 'Incentives', icon: Sparkles, section: 'incentives' },
  { to: '/app/risk', label: 'Risk engine', icon: Gauge, section: 'risk' },
  { to: '/app/report', label: 'Export report', icon: Download, section: 'report' },
]

const NAV_SUPPORT: NavItem[] = [
  { to: '/app/help', label: 'Help & docs', icon: LifeBuoy, section: 'help' },
  { to: '/app/settings', label: 'Settings', icon: Settings2, section: 'settings' },
]

const ALL_NAV = [...NAV, ...NAV_SUPPORT]
const SEARCH_PAGES = ALL_NAV.map((item) => ({ to: item.to, label: item.label }))

function SideNav({ items }: { items: NavItem[] }) {
  return (
    <nav className="flex flex-col gap-0.5" aria-label="Workspace">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `group flex items-center gap-2.5 rounded-control px-2.5 py-2 text-[12.5px] font-medium transition ${
              isActive ? 'bg-emerald-soft text-forest' : 'text-muted hover:bg-panel-2 hover:text-forest'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <item.icon className={`size-4 shrink-0 ${isActive ? 'text-emerald-deep' : 'text-faint group-hover:text-emerald-deep'}`} />
              <span className="flex-1">{item.label}</span>
              {item.section === 'shipment' && <span className="size-1.5 rounded-full bg-danger" aria-label="action required" />}
              {item.section === 'report' && <span className="rounded bg-gold-soft px-1 py-0.5 text-[8px] font-semibold text-gold">PDF</span>}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}

function Workspace() {
  const { section = 'dashboard' } = useParams()
  const { push } = useToast()
  const { preferences } = useDemoStore()
  const navigate = useNavigate()
  const [analysis, setAnalysis] = useState<Analysis>(() => analyze(DEMO_DOCUMENTS))
  const [documents, setDocuments] = useState<ShipmentDocument[]>(DEMO_DOCUMENTS)
  const [analysing, setAnalysing] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [lastRun, setLastRun] = useState<string | null>('24 Nov 2026 · 09:19')
  const [activeDoc, setActiveDoc] = useState<string>(DEMO_DOCUMENTS[0].id)
  const [hsDescription, setHsDescription] = useState(DEMO_SHIPMENT.description)
  const [hsCandidates, setHsCandidates] = useState<HsCandidate[]>(DEMO_ANALYSIS.hs)
  const [hsBusy, setHsBusy] = useState(false)
  const [complianceFilter, setComplianceFilter] = useState<'all' | 'open' | 'verify'>('all')

  const runAnalysis = async (source = 'manual') => {
    setAnalysing(true)
    try {
      const result = await validateShipment(documents)
      setAnalysis(result)
      setLastRun(new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }))
      const critical = result.discrepancies.find((d) => d.severity === 'critical')
      if (critical && preferences.notifyCritical) {
        push(`Validation complete · ${critical.title.toLowerCase()} detected`, 'success')
      } else if (critical) {
        push('Validation complete — open the findings list. Critical-finding notifications are off in Settings.', 'info')
      } else {
        push('Validation complete — no critical finding', 'success')
      }
      if (source === 'header') navigate('/app/shipment')
    } catch (error) {
      push(error instanceof Error ? error.message : 'Validation failed. Please retry.', 'error')
    } finally {
      setAnalysing(false)
    }
  }

  const onDownload = async () => {
    setDownloading(true)
    try {
      await downloadReport()
      push('Readiness report downloaded as PDF.', 'success')
    } catch (error) {
      push(error instanceof Error ? error.message : 'Could not generate the report.', 'error')
    } finally {
      setDownloading(false)
    }
  }

  const onUpload = async (type: DocType, file: File) => {
    if (!/\.(pdf|png|jpe?g)$/i.test(file.name)) {
      push('Choose a PDF or image file.', 'error')
      return
    }
    try {
      const result = await extractDocument(type, file.name, file.size)
      const next = [...documents.filter((doc) => doc.type !== type), result.document]
      setDocuments(next)
      setActiveDoc(result.document.id)
      if (preferences.autoAnalyse) {
        const revalidated = await validateShipment(next)
        setAnalysis(revalidated)
        setLastRun(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }))
        push(`${docTypeLabel[type]} uploaded · demo extraction profile applied and re-validated. No OCR engine ran.`, 'info')
      } else {
        push(`${docTypeLabel[type]} uploaded. Auto-validation is off — run “Analyse shipment” when ready.`, 'info')
      }
    } catch (error) {
      push(error instanceof Error ? error.message : 'Upload failed. Please retry.', 'error')
    }
  }

  const onHsSuggest = async () => {
    if (hsDescription.trim().length < 8) {
      push('Add a longer product description.', 'error')
      return
    }
    setHsBusy(true)
    try {
      const result = await suggestHs(hsDescription)
      setHsCandidates(result.candidates)
      push('Classification re-ranked. Human verification still required.', 'success')
    } catch (error) {
      push(error instanceof Error ? error.message : 'Classification failed.', 'error')
    } finally {
      setHsBusy(false)
    }
  }

  const openDiscrepancy = () => {
    navigate('/app/shipment')
  }

  return (
    <div className="min-h-svh bg-obsidian">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-line bg-white lg:flex">
        <div className="flex h-[68px] shrink-0 items-center border-b border-line px-5">
          <Link to="/"><Logo /></Link>
        </div>
        <div className="flex flex-1 flex-col overflow-y-auto px-3 py-4">
          <div className="mx-1 mb-4 rounded-card border border-line bg-panel-2 p-3">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-forest text-[11px] font-semibold text-emerald">TN</span>
              <div className="min-w-0">
                <p className="truncate text-[11.5px] font-semibold text-forest">{preferences.workspaceName}</p>
                <p className="text-[9.5px] text-faint">IEC {EXPORTER.iec} · Coimbatore</p>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-line pt-2">
              <span className="text-[9.5px] text-muted">Demo workspace</span>
              <span className="rounded-full bg-emerald-soft px-1.5 py-0.5 text-[8.5px] font-semibold text-emerald-deep">SAMPLE DATA</span>
            </div>
          </div>

          <p className="caps mb-2 px-2 text-[8px] text-faint">Workspace</p>
          <SideNav items={NAV} />
          <p className="caps mt-5 mb-2 px-2 text-[8px] text-faint">Support</p>
          <SideNav items={NAV_SUPPORT} />

          <div className="mt-auto pt-6">
            <div className="rounded-card border border-line bg-white p-3 shadow-card">
              <div className="flex items-center justify-between">
                <span className="caps text-[8px] text-faint">Live readiness</span>
                <StatusBadge status={analysis.risk.status} />
              </div>
              <div className="mt-2 flex items-end justify-between">
                <span className="text-[26px] leading-none font-medium tracking-[-0.05em] text-forest">{analysis.risk.overall}<span className="text-[11px] text-faint">/100</span></span>
                <button onClick={openDiscrepancy} className="text-[10px] font-medium text-emerald-deep hover:underline">
                  {analysis.discrepancies.length} findings
                </button>
              </div>
              <Meter value={analysis.risk.overall} tone="gold" className="mt-2" />
              <p className="mt-2 text-[9.5px] leading-snug text-faint">Deterministic demo engine · human sign-off required</p>
            </div>
            <div className="mt-3 flex items-center gap-2 px-1">
              <span className="grid size-6 place-items-center rounded-full bg-forest text-[8px] font-semibold text-white">KJ</span>
              <div className="min-w-0">
                <p className="truncate text-[10.5px] font-medium text-forest">Kayalvizhi J</p>
                <p className="truncate text-[9px] text-faint">Team IMPACTMINDS</p>
              </div>
              <Link to="/" className="ml-auto text-[9.5px] text-faint hover:text-emerald-deep">Exit</Link>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur-xl">
          <div className="flex h-[60px] items-center gap-3 px-4 sm:px-6">
            <Link to="/" className="lg:hidden"><Logo compact /></Link>
            <div className="hidden min-w-0 sm:block">
              <div className="flex items-center gap-2">
                <span className="text-[12.5px] font-semibold text-forest">Shipment workspace</span>
                <ChevronRight className="size-3 text-faint" />
                <span className="text-[11.5px] text-muted">{DEMO_SHIPMENT.reference}</span>
                <span className="rounded-full border border-line bg-panel-2 px-2 py-0.5 text-[9px] font-medium text-muted">{DEMO_SHIPMENT.destination.flag} {DEMO_SHIPMENT.destination.country}</span>
              </div>
              <p className="mt-0.5 text-[9.5px] text-faint">Last validation: {lastRun ?? 'Not run in this session'} · demo data</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <GlobalSearch pages={SEARCH_PAGES} />
              <NotificationBell />
              <Button variant="outline" size="sm" onClick={onDownload} loading={downloading} className="hidden md:inline-flex">
                <Download className="size-3.5" /> Report PDF
              </Button>
              <Button size="sm" onClick={() => runAnalysis('header')} loading={analysing}>
                {analysing ? 'Analysing…' : 'Analyse shipment'} <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </div>
          <nav className="no-scrollbar flex gap-1 overflow-x-auto border-t border-line/70 px-3 py-1.5 lg:hidden" aria-label="Workspace sections">
            {ALL_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium ${isActive ? 'bg-forest text-white' : 'text-muted'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {section === 'dashboard' && (
            <Dashboard analysis={analysis} onAnalyse={() => runAnalysis()} onDownload={onDownload} downloading={downloading} />
          )}
          {section === 'shipment' && (
            <ShipmentSection analysis={analysis} onAnalyse={() => runAnalysis()} lastRun={lastRun} />
          )}
          {section === 'shipments' && <ShipmentsPage />}
          {section === 'documents' && (
            <DocumentsSection documents={documents} activeDoc={activeDoc} setActiveDoc={setActiveDoc} onUpload={onUpload} analysis={analysis} analysing={analysing} />
          )}
          {section === 'hs' && (
            <HsSection description={hsDescription} setDescription={setHsDescription} candidates={hsCandidates} busy={hsBusy} onSuggest={onHsSuggest} />
          )}
          {section === 'compliance' && (
            <ComplianceSection filter={complianceFilter} setFilter={setComplianceFilter} analysis={analysis} />
          )}
          {section === 'incentives' && <IncentivesSection analysis={analysis} />}
          {section === 'risk' && <RiskSection analysis={analysis} onAnalyse={() => runAnalysis()} analysing={analysing} onDownload={onDownload} downloading={downloading} />}
          {section === 'report' && <ReportSection analysis={analysis} onDownload={onDownload} downloading={downloading} />}
          {section === 'settings' && <SettingsPage />}
          {section === 'help' && <HelpPage />}
          {!['dashboard', 'shipment', 'shipments', 'documents', 'hs', 'compliance', 'incentives', 'risk', 'report', 'settings', 'help'].includes(section) && (
            <Card className="p-10 text-center">
              <p className="text-[18px] font-semibold text-forest">That section is not part of the demo.</p>
              <p className="mt-1 text-[13px] text-muted">Head back to the dashboard to continue.</p>
              <ButtonLink to="/app" className="mt-5">Back to dashboard</ButtonLink>
            </Card>
          )}
        </main>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

function PageHead({ eyebrow, title, body, actions }: { eyebrow: string; title: string; body: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="caps text-[8.5px] text-emerald-deep">{eyebrow}</p>
        <h1 className="mt-1.5 text-[clamp(1.6rem,1.2rem+1.2vw,2.1rem)] font-medium tracking-[-0.04em] text-forest">{title}</h1>
        <p className="mt-1 max-w-2xl text-[12.5px] text-muted">{body}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

function Kpi({ label, value, note, icon, tone = 'emerald' }: { label: string; value: string; note: string; icon: ReactNode; tone?: 'emerald' | 'gold' | 'danger' }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <span className={`grid size-8 place-items-center rounded-lg ${tone === 'emerald' ? 'bg-emerald-soft text-emerald-deep' : tone === 'gold' ? 'bg-gold-soft text-gold' : 'bg-[#fdf1ef] text-danger'}`}>
          {icon}
        </span>
        <span className="text-[9.5px] font-medium text-faint">LIVE</span>
      </div>
      <p className="mt-3 text-[26px] leading-none font-medium tracking-[-0.05em] text-forest">{value}</p>
      <p className="mt-1 text-[11.5px] font-medium text-ink">{label}</p>
      <p className="mt-0.5 text-[9.5px] text-faint">{note}</p>
    </Card>
  )
}

function IssueRow({ issue, onClick }: { issue: Discrepancy; onClick?: () => void }) {
  return (
    <button onClick={onClick} className="group flex w-full items-start gap-3 rounded-control border border-line bg-white px-3 py-2.5 text-left transition hover:border-emerald/30 hover:bg-panel-2">
      <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg ${issue.severity === 'critical' || issue.severity === 'high' ? 'bg-[#fdf1ef] text-danger' : 'bg-gold-soft text-gold'}`}>
        <TriangleAlert className="size-3.5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-[12px] font-semibold text-forest">{issue.title}</span>
          <Badge tone={severityTone(issue.severity)}>{issue.severity}</Badge>
        </span>
        <span className="mt-0.5 block truncate text-[10.5px] text-muted">{issue.summary}</span>
      </span>
      <ArrowUpRight className="mt-1 size-3.5 shrink-0 text-faint transition group-hover:text-emerald-deep" />
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

function Dashboard({ analysis, onAnalyse, onDownload, downloading }: { analysis: Analysis; onAnalyse: () => void; onDownload: () => void; downloading: boolean }) {
  const navigate = useNavigate()
  const { records } = useDemoStore()
  const needsAttention = records.filter((record) => record.status !== 'ready').length
  const onHold = records.filter((record) => record.status === 'hold').length
  return (
    <>
      <PageHead
        eyebrow="Overview"
        title="Export control room"
        body="A single view of every consignment, its document health and the findings that need a human decision before filing."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={onDownload} loading={downloading}><Download className="size-3.5" /> Report</Button>
            <Button size="sm" onClick={onAnalyse}><FileCheck2 className="size-3.5" /> Analyse demo shipment</Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Registry shipments" value={String(records.length)} note={`${needsAttention} need attention · ${onHold} on hold`} icon={<Package className="size-4" />} />
        <Kpi label="Documents analysed" value="14" note="3 in the live demo workspace" icon={<FileText className="size-4" />} tone="gold" />
        <Kpi label="Risks detected" value={String(analysis.discrepancies.length)} note="1 critical · 2 high severity" icon={<TriangleAlert className="size-4" />} tone="danger" />
        <Kpi label="Export readiness" value={`${analysis.risk.overall}`} note="Requires correction · human sign-off pending" icon={<Gauge className="size-4" />} tone="gold" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <Card className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[13px] font-semibold text-forest">Readiness trend</p>
              <p className="mt-0.5 text-[10.5px] text-muted">Portfolio average across the last eight weeks</p>
            </div>
            <div className="flex items-center gap-3 text-[9.5px] text-faint">
              <span className="flex items-center gap-1"><span className="h-0.5 w-3 bg-emerald" /> Readiness score</span>
              <span className="rounded-full border border-line px-2 py-0.5">Demo</span>
            </div>
          </div>
          <TrendChart data={READINESS_TREND} />
          <div className="mt-1 grid grid-cols-3 gap-3 border-t border-line pt-3">
            {[
              ['Portfolio average', `${Math.round(READINESS_TREND.reduce((sum, w) => sum + w.score, 0) / READINESS_TREND.length)}/100`],
              ['Open findings', `${analysis.discrepancies.length}`],
              ['Corrected pre-filing', '6 of 9'],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-[14px] font-medium text-forest">{value}</p>
                <p className="mt-0.5 text-[9.5px] text-faint">{label}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="flex flex-col p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[13px] font-semibold text-forest">Demo shipment health</p>
              <p className="mt-0.5 text-[10.5px] text-muted">{DEMO_SHIPMENT.reference} · {DEMO_SHIPMENT.destination.country}</p>
            </div>
            <StatusBadge status={analysis.risk.status} />
          </div>
          <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row xl:flex-col">
            <ReadinessRing score={analysis.risk.overall} size={148} status={analysis.risk.statusLabel} />
            <div className="w-full flex-1 space-y-2">
              {analysis.risk.dimensions.map((dimension) => (
                <div key={dimension.key}>
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="text-muted">{dimension.label}</span>
                    <span className="font-medium tabular-nums text-forest">{dimension.score}</span>
                  </div>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-line">
                    <div className={`h-full rounded-full ${dimension.score >= 80 ? 'bg-emerald' : dimension.score >= 60 ? 'bg-gold' : 'bg-danger'}`} style={{ width: `${dimension.score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <Button variant="outline" size="sm" className="mt-4 w-full" onClick={() => navigate('/app/risk')}>
            Open risk breakdown <ArrowRight className="size-3.5" />
          </Button>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <div>
              <p className="text-[13px] font-semibold text-forest">Recent shipments</p>
              <p className="text-[10px] text-muted">Sample portfolio · values in document currency</p>
            </div>
            <Link to="/app/shipments" className="text-[10.5px] font-medium text-emerald-deep hover:underline">Open registry</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left">
              <thead>
                <tr className="border-b border-line bg-panel-2/70">
                  {['Shipment', 'Destination', 'Value', 'Readiness', 'Status', ''].map((head) => (
                    <th key={head} className="px-4 py-2 text-[9px] font-semibold tracking-[0.08em] text-faint uppercase">{head}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {records.map((shipment) => {
                  const isDemo = shipment.id === DEMO_SHIPMENT.id
                  return (
                    <tr key={shipment.id} className="border-b border-line/70 last:border-0 hover:bg-panel-2/60">
                      <td className="px-4 py-2.5">
                        <p className="text-[11.5px] font-semibold text-forest">{shipment.reference}</p>
                        <p className="text-[9.5px] text-faint">{shipment.product}</p>
                      </td>
                      <td className="px-4 py-2.5 text-[11px] text-muted">{shipment.flag} {shipment.destination}</td>
                      <td className="px-4 py-2.5 text-[11px] text-ink">{isDemo ? 'EUR 12,500' : shipment.value}</td>
                      <td className="px-4 py-2.5">
                        <span className={`text-[12px] font-semibold ${shipment.readiness >= 85 ? 'text-emerald-deep' : shipment.readiness >= 60 ? 'text-gold' : 'text-danger'}`}>{isDemo ? analysis.risk.overall : shipment.readiness}</span>
                        <span className="text-[9px] text-faint">/100</span>
                      </td>
                      <td className="px-4 py-2.5"><StatusBadge status={isDemo ? analysis.risk.status : shipment.status} /></td>
                      <td className="px-4 py-2.5 text-right">
                        {isDemo ? (
                          <Link to="/app/shipment" className="inline-flex items-center gap-1 text-[10.5px] font-medium text-emerald-deep hover:underline">Open <ArrowRight className="size-3" /></Link>
                        ) : (
                          <span className="text-[9.5px] text-faint">Summary only</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="grid gap-4">
          <Card className="p-5">
            <p className="text-[13px] font-semibold text-forest">Compliance alerts</p>
            <p className="mt-0.5 text-[10.5px] text-muted">Open items across the demo workspace</p>
            <div className="mt-3 space-y-2">
              {analysis.discrepancies.slice(0, 3).map((issue) => (
                <IssueRow key={issue.id} issue={issue} onClick={() => navigate('/app/shipment')} />
              ))}
            </div>
            <Link to="/app/compliance" className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-medium text-emerald-deep hover:underline">
              Open compliance radar <ArrowRight className="size-3" />
            </Link>
          </Card>
          <Card className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] font-semibold text-forest">Destination mix</p>
                <p className="mt-0.5 text-[10.5px] text-muted">Share of shipment value</p>
              </div>
              <Globe2 className="size-4 text-emerald-deep" />
            </div>
            <div className="mt-2 flex items-center gap-4">
              <Donut data={DESTINATION_MIX} size={132} />
              <ul className="flex-1 space-y-1.5">
                {DESTINATION_MIX.map((item) => (
                  <li key={item.label} className="flex items-center gap-2 text-[10.5px]">
                    <span className="size-1.5 rounded-full" style={{ background: item.color }} />
                    <span className="flex-1 text-muted">{item.label}</span>
                    <span className="font-medium text-forest">{item.value}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {[
          { step: 'Documents', count: '3 of 4', detail: 'Invoice, packing list and B/L indexed. Purchase order missing.', tone: 'gold' },
          { step: 'Destination rules', count: '8 checks', detail: '5 sourced requirements need evidence or broker verification.', tone: 'emerald' },
          { step: 'Incentive screen', count: '2 leads', detail: 'RoDTEP and Duty Drawback screened; neither is confirmed.', tone: 'gold' },
        ].map((item) => (
          <Card key={item.step} className="flex items-start gap-3 p-4">
            <span className={`grid size-8 place-items-center rounded-lg ${item.tone === 'emerald' ? 'bg-emerald-soft text-emerald-deep' : 'bg-gold-soft text-gold'}`}>
              <Layers className="size-4" />
            </span>
            <div>
              <p className="text-[11.5px] font-semibold text-forest">{item.step}</p>
              <p className="text-[10px] font-medium text-emerald-deep">{item.count}</p>
              <p className="mt-0.5 text-[10px] leading-snug text-muted">{item.detail}</p>
            </div>
          </Card>
        ))}
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Shipment analysis                                                   */
/* ------------------------------------------------------------------ */

function ShipmentSection({
  analysis,
  onAnalyse,
  lastRun,
}: {
  analysis: Analysis
  onAnalyse: () => void
  lastRun: string | null
}) {
  return (
    <>
      <PageHead
        eyebrow="Shipment analysis"
        title={`${DEMO_SHIPMENT.reference} · ${DEMO_SHIPMENT.destination.country}`}
        body="Cotton fabric from Coimbatore to Hamburg. The deterministic engine compares the commercial invoice, packing list and bill of lading field by field."
      />

      <div className="grid gap-4 xl:grid-cols-[1.45fr_0.55fr]">
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line bg-panel-2/50 px-5 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-forest">{EXPORTER.name}</span>
                  <ChevronRight className="size-3 text-faint" />
                  <span className="text-[10.5px] text-muted">{DEMO_SHIPMENT.destination.flag} {DEMO_SHIPMENT.buyer.name}</span>
                </div>
                <h2 className="mt-1.5 text-[17px] font-semibold tracking-[-0.02em] text-forest">{DEMO_SHIPMENT.product}</h2>
                <p className="mt-0.5 max-w-xl text-[11px] leading-relaxed text-muted">{DEMO_SHIPMENT.description}</p>
              </div>
              <StatusBadge status={analysis.risk.status} />
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 px-5 py-4 sm:grid-cols-4">
              {[
                ['Invoice value', 'EUR 12,500'],
                ['Declared quantity', '1,000 metres'],
                ['Incoterms', DEMO_SHIPMENT.incoterms],
                ['Mode', DEMO_SHIPMENT.mode],
                ['HS code (declared)', DEMO_SHIPMENT.hsCode],
                ['Container', DEMO_SHIPMENT.container],
                ['Ship window', DEMO_SHIPMENT.shipWindow],
                ['Buyer EORI', 'Not supplied'],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="caps text-[7.5px] text-faint">{label}</dt>
                  <dd className="mt-0.5 text-[11px] font-medium text-forest">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-panel-2/40 px-5 py-2.5 text-[9.5px] text-faint">
              <span>Last run: {lastRun ?? 'not run this session'} · 3 demo documents · no OCR executed</span>
              <span className="flex items-center gap-1"><span className="size-1.5 rounded-full bg-emerald" /> Deterministic engine</span>
            </div>
          </Card>

          <div className="rounded-card border border-danger/25 bg-[#fdf4f2] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-danger/10 text-danger"><TriangleAlert className="size-[18px]" /></span>
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.08em] text-danger uppercase">Critical finding · XD-01</p>
                  <h3 className="mt-1 text-[15px] font-semibold text-forest">Invoice and packing list disagree by 50 metres</h3>
                  <p className="mt-1 max-w-2xl text-[11.5px] leading-relaxed text-[#6b4a43]">
                    Both documents must describe the same consignment. The shipping bill, FOB value basis and any RoDTEP
                    claim are built from this quantity, so filing as-is invites a customs query or a short-shipment dispute.
                  </p>
                </div>
              </div>
              <button onClick={onAnalyse} className="rounded-full border border-danger/25 bg-white px-3 py-1.5 text-[10px] font-semibold text-danger transition hover:bg-danger hover:text-white">
                Re-run validation
              </button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
              <div className="rounded-xl border border-line bg-white p-3">
                <div className="flex items-center justify-between">
                  <span className="caps text-[8px] text-faint">Commercial invoice</span>
                  <span className="text-[9px] text-faint">field · quantity · p1</span>
                </div>
                <p className="mt-1 text-[24px] font-medium tracking-[-0.04em] text-forest">1,000 <span className="text-[12px] text-muted">m</span></p>
                <p className="text-[10px] text-muted">EUR 12,500.00 at EUR 12.50/m</p>
              </div>
              <div className="mx-auto grid size-8 place-items-center rounded-full border border-danger/30 bg-white text-[10px] font-semibold text-danger">vs</div>
              <div className="rounded-xl border border-danger/30 bg-white p-3">
                <div className="flex items-center justify-between">
                  <span className="caps text-[8px] text-danger">Packing list</span>
                  <span className="text-[9px] text-faint">field · quantity · p1</span>
                </div>
                <p className="mt-1 text-[24px] font-medium tracking-[-0.04em] text-danger">950 <span className="text-[12px] text-muted">m</span></p>
                <p className="text-[10px] text-muted">50 m (5.0%) unsupported · EUR 625</p>
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-line bg-white/70 p-3">
                <p className="caps text-[7.5px] text-faint">Recommended correction</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#5a433e]">{analysis.discrepancies[0]?.recommendation}</p>
              </div>
              <div className="rounded-lg border border-line bg-white/70 p-3">
                <p className="caps text-[7.5px] text-faint">Rule & evidence</p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-[#5a433e]">
                  Rule XD-01 — cross-document quantity consistency. Extracted with 96% / 97% confidence from two documents. Human verification required.
                </p>
              </div>
            </div>
          </div>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <div>
                <p className="text-[13px] font-semibold text-forest">All findings</p>
                <p className="text-[10px] text-muted">{analysis.discrepancies.length} findings · sorted by severity</p>
              </div>
              <Badge tone="bad" dot>{analysis.discrepancies.length} open</Badge>
            </div>
            <div className="divide-y divide-line">
              {analysis.discrepancies.map((issue) => (
                <details key={issue.id} className="group px-5 py-3 open:bg-panel-2/40">
                  <summary className="flex cursor-pointer list-none items-start gap-3">
                    <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg ${issue.severity === 'critical' || issue.severity === 'high' ? 'bg-[#fdf1ef] text-danger' : 'bg-gold-soft text-gold'}`}>
                      <TriangleAlert className="size-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11.5px] font-semibold text-forest">{issue.title}</span>
                        <Badge tone={severityTone(issue.severity)}>{issue.severity}</Badge>
                        <span className="text-[9px] text-faint">{issue.code}</span>
                      </span>
                      <span className="mt-0.5 block text-[10.5px] text-muted">{issue.summary}</span>
                    </span>
                    <ChevronRight className="mt-1 size-3.5 shrink-0 text-faint transition group-open:rotate-90" />
                  </summary>
                  <div className="mt-3 space-y-3 pl-10">
                    <div className="grid gap-2 sm:grid-cols-2">
                      {issue.evidence.map((ev, index) => (
                        <div key={`${ev.documentId}-${ev.fieldKey}-${index}`} className="rounded-lg border border-line bg-white p-2.5">
                          <p className="caps text-[7.5px] text-faint">{ev.documentTitle} · p{ev.page} · {ev.fieldLabel}</p>
                          <p className="mt-1 text-[11.5px] font-medium text-forest">{ev.value}</p>
                          <p className="text-[9px] text-faint">Extraction confidence {Math.round(ev.confidence * 100)}%</p>
                        </div>
                      ))}
                    </div>
                    <div>
                      <p className="text-[9px] font-semibold text-faint uppercase">Why it matters</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{issue.whyItMatters}</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-semibold text-faint uppercase">Recommended correction</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{issue.recommendation}</p>
                    </div>
                    <p className="rounded-lg bg-forest-deep px-3 py-2 text-[9.5px] leading-relaxed text-muted">
                      <span className="font-semibold text-forest">Rule {issue.rule.id} · {issue.rule.label}.</span> {issue.rule.basis} {issue.rule.note}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <p className="caps text-[8px] text-faint">Readiness score</p>
            <div className="mt-2 flex justify-center"><ReadinessRing score={analysis.risk.overall} size={158} status={analysis.risk.statusLabel} /></div>
            <p className="mt-2 text-center text-[10.5px] leading-relaxed text-muted">{analysis.risk.summary}</p>
            <div className="mt-3 border-t border-line pt-3">
              <p className="caps text-[7.5px] text-faint">Score inputs</p>
              <div className="mt-2 space-y-2">
                {analysis.risk.dimensions.map((d) => (
                  <div key={d.key} className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="text-muted">{d.label}</span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-1 w-14 overflow-hidden rounded-full bg-line"><span className={`block h-full ${d.score >= 80 ? 'bg-emerald' : d.score >= 60 ? 'bg-gold' : 'bg-danger'}`} style={{ width: `${d.score}%` }} /></span>
                      <span className="w-6 text-right font-medium text-forest">{d.score}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-3 rounded-lg bg-gold-soft px-2.5 py-2 text-[9px] leading-relaxed text-gold">
              Transparent deterministic weighting. Not a customs risk assessment or an official clearance decision.
            </p>
          </Card>

          <Card className="p-4">
            <p className="text-[12px] font-semibold text-forest">Corrective actions</p>
            <p className="mt-0.5 text-[10px] text-muted">Assigned before filing</p>
            <ol className="mt-3 space-y-2.5">
              {analysis.risk.actions.slice(0, 5).map((action) => (
                <li key={action.id} className="flex gap-2">
                  <span className={`mt-1 size-1.5 shrink-0 rounded-full ${action.severity === 'critical' || action.severity === 'high' ? 'bg-danger' : 'bg-gold'}`} />
                  <div>
                    <p className="text-[10.5px] font-medium leading-snug text-forest">{action.title}</p>
                    <p className="text-[9px] text-faint">{action.owner}</p>
                  </div>
                </li>
              ))}
            </ol>
            <ButtonLink to="/app/risk" variant="outline" size="sm" className="mt-3 w-full">
              View all actions <ArrowRight className="size-3.5" />
            </ButtonLink>
          </Card>

          <div className="rounded-card border border-line bg-white p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-emerald-deep" />
              <p className="text-[11px] font-semibold text-forest">Human verification required</p>
            </div>
            <p className="mt-1.5 text-[9.5px] leading-relaxed text-muted">
              Final status: <span className="font-semibold text-danger">REQUIRES CORRECTION / HUMAN VERIFICATION</span>. This demo does not claim customs clearance.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Documents                                                           */
/* ------------------------------------------------------------------ */

function UploadTile({ type, onUpload }: { type: DocType; onUpload: (type: DocType, file: File) => Promise<void> }) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  return (
    <div className="flex items-center justify-between gap-3 rounded-control border border-dashed border-line-2 bg-panel-2/50 px-3 py-2.5">
      <div className="flex min-w-0 items-center gap-2">
        <FileText className="size-4 shrink-0 text-emerald-deep" />
        <div className="min-w-0">
          <p className="truncate text-[11px] font-medium text-forest">{docTypeLabel[type]}</p>
          <p className="text-[9px] text-faint">PDF or image · demo extraction</p>
        </div>
      </div>
      <input
        ref={input}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg"
        className="sr-only"
        onChange={async (event) => {
          const file = event.target.files?.[0]
          if (!file) return
          setBusy(true)
          await onUpload(type, file)
          setBusy(false)
          event.target.value = ''
        }}
      />
      <Button variant="outline" size="sm" onClick={() => input.current?.click()} loading={busy}>
        {busy ? 'Reading' : <><Upload className="size-3" /> Upload</>}
      </Button>
    </div>
  )
}

function DocumentsSection({
  documents,
  activeDoc,
  setActiveDoc,
  onUpload,
  analysis,
  analysing,
}: {
  documents: ShipmentDocument[]
  activeDoc: string
  setActiveDoc: (id: string) => void
  onUpload: (type: DocType, file: File) => Promise<void>
  analysis: Analysis
  analysing: boolean
}) {
  const selected = documents.find((doc) => doc.id === activeDoc) ?? documents[0]
  return (
    <>
      <PageHead
        eyebrow="Document intelligence"
        title="Every field, traced to its page"
        body="Upload the three commercial documents. The demo applies a curated extraction profile so you can inspect the exact fields the rules engine compares."
        actions={<Badge tone="gold">Demo extraction · no OCR engine</Badge>}
      />
      <div className="grid gap-4 xl:grid-cols-[0.78fr_1.22fr]">
        <div className="space-y-3">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-[12.5px] font-semibold text-forest">Shipment documents</p>
              <span className="text-[9.5px] text-faint">{documents.length} files</span>
            </div>
            <div className="mt-3 space-y-2">
              {(['commercial_invoice', 'packing_list', 'bill_of_lading'] as DocType[]).map((type) => {
                const doc = documents.find((d) => d.type === type)
                return (
                  <button
                    key={type}
                    onClick={() => doc && setActiveDoc(doc.id)}
                    className={`flex w-full items-center gap-3 rounded-control border p-2.5 text-left transition ${selected?.type === type ? 'border-emerald/40 bg-emerald-soft/60' : 'border-line bg-white hover:border-line-2'}`}
                  >
                    <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${doc ? 'bg-white text-emerald-deep' : 'bg-panel-2 text-faint'}`}>
                      {doc ? <FileText className="size-4" /> : <FileText className="size-4 opacity-40" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11px] font-medium text-forest">{docTypeLabel[type]}</span>
                      <span className="block truncate text-[9px] text-faint">{doc ? `${doc.number} · ${doc.pages}p · ${doc.fields.length} fields` : 'No file yet'}</span>
                    </span>
                    {doc && <span className="size-1.5 rounded-full bg-emerald" />}
                  </button>
                )
              })}
            </div>
            <div className="mt-4 border-t border-line pt-3">
              <p className="caps mb-2 text-[8px] text-faint">Upload or replace</p>
              <div className="space-y-2">
                <UploadTile type="commercial_invoice" onUpload={onUpload} />
                <UploadTile type="packing_list" onUpload={onUpload} />
                <UploadTile type="bill_of_lading" onUpload={onUpload} />
              </div>
            </div>
            <p className="mt-3 rounded-lg bg-panel-2 px-2.5 py-2 text-[9px] leading-relaxed text-muted">
              Upload files are read by a demo profile mapped to this template. No OCR, document AI or LLM is executed, and
              nothing is sent to an external service.
            </p>
          </Card>

          <Card className="p-4">
            <p className="text-[12px] font-semibold text-forest">Validation snapshot</p>
            <div className="mt-2.5 flex items-center justify-between">
              <span className="text-[10px] text-muted">{analysing ? 'Re-running engine…' : `${analysis.discrepancies.length} findings across ${documents.length} documents`}</span>
              <Badge tone={analysis.risk.overall >= 85 ? 'good' : 'warn'}>{analysis.risk.overall}/100</Badge>
            </div>
            <div className="mt-2 space-y-1.5">
              {analysis.discrepancies.slice(0, 3).map((issue) => (
                <div key={issue.id} className="flex items-center justify-between gap-2 text-[10px]">
                  <span className="truncate text-muted">{issue.title}</span>
                  <Badge tone={severityTone(issue.severity)}>{issue.severity}</Badge>
                </div>
              ))}
            </div>
            <ButtonLink to="/app/shipment" variant="outline" size="sm" className="mt-3 w-full">
              Open full validation <ArrowRight className="size-3.5" />
            </ButtonLink>
          </Card>
        </div>

        <div className="space-y-4">
          {selected && (
            <Card className="overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-3.5">
                <div>
                  <p className="text-[13px] font-semibold text-forest">{selected.title}</p>
                  <p className="text-[10px] text-muted">{selected.number} · {selected.pages} page{selected.pages > 1 ? 's' : ''} · uploaded {new Date(selected.uploadedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={selected.origin === 'upload' ? 'gold' : 'neutral'}>{selected.origin === 'upload' ? 'Uploaded · demo profile' : 'Preloaded demo'}</Badge>
                  <Badge tone="good" dot>Parsed</Badge>
                </div>
              </div>
              {selected.note && (
                <p className="border-b border-line bg-gold-soft/50 px-5 py-2 text-[9.5px] text-gold">{selected.note}</p>
              )}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] text-left">
                  <thead>
                    <tr className="border-b border-line bg-panel-2/60">
                      {['Extracted field', 'Value', 'Page', 'Confidence'].map((head) => (
                        <th key={head} className="px-4 py-2 text-[8.5px] font-semibold tracking-[0.08em] text-faint uppercase">{head}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {selected.fields.map((field) => (
                      <tr key={field.key} className="border-b border-line/60 last:border-0">
                        <td className="px-4 py-2 text-[10.5px] text-muted">{field.label}</td>
                        <td className="px-4 py-2 text-[11px] font-medium text-forest">{field.value}</td>
                        <td className="px-4 py-2 text-[10px] text-faint">p{field.page}</td>
                        <td className="px-4 py-2">
                          <span className={`rounded-full px-1.5 py-0.5 text-[9.5px] font-medium ${field.confidence < 0.75 ? 'bg-[#fdf1ef] text-danger' : 'bg-emerald-soft text-emerald-deep'}`}>
                            {Math.round(field.confidence * 100)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="border-t border-line px-5 py-2.5 text-[9px] text-faint">
                Fields below 75% confidence are flagged for human verification. Sample values — not a live OCR result.
              </p>
            </Card>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ['Pages read', '6', 'Across three documents'],
              ['Fields extracted', '40', 'Structured demo profile'],
              ['Low confidence', '4', 'Require human review'],
            ].map(([label, value, note]) => (
              <Card key={label} className="p-3.5">
                <p className="text-[22px] leading-none font-medium tracking-[-0.04em] text-forest">{value}</p>
                <p className="mt-1 text-[10px] font-medium text-ink">{label}</p>
                <p className="text-[9px] text-faint">{note}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* HS code                                                             */
/* ------------------------------------------------------------------ */

function HsSection({
  description,
  setDescription,
  candidates,
  busy,
  onSuggest,
}: {
  description: string
  setDescription: (value: string) => void
  candidates: HsCandidate[]
  busy: boolean
  onSuggest: () => void
}) {
  return (
    <>
      <PageHead eyebrow="Classification" title="HS code intelligence" body="Rank tariff candidates from the product description, then require a human classification decision. Confidence is evidence strength, not a binding ruling." actions={<Badge tone="warn" dot>Human verification required</Badge>} />
      <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          <Card className="p-5">
            <p className="text-[13px] font-semibold text-forest">Product description</p>
            <p className="mt-0.5 text-[10.5px] text-muted">Composition, weave, weight and finish drive the heading.</p>
            <Field label="Description used by the classifier" className="mt-4">
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={5}
                className="w-full resize-none rounded-control border border-line bg-forest-deep px-3 py-2.5 text-[12px] leading-relaxed text-ink placeholder:text-faint focus:border-emerald/50 focus:ring-2 focus:ring-emerald/10 focus:outline-none"
              />
            </Field>
            <Button className="mt-3 w-full" onClick={onSuggest} loading={busy}>
              <ScanText className="size-3.5" /> {busy ? 'Re-ranking candidates…' : 'Suggest HS codes'}
            </Button>
            <div className="mt-4 rounded-lg border border-gold/25 bg-gold-soft px-3 py-2.5">
              <p className="text-[10px] font-semibold text-gold">Verification warning</p>
              <p className="mt-0.5 text-[9.5px] leading-relaxed text-[#7a5c2c]">
                This demo classifier is deterministic and uses a sample tariff library. It is not a customs ruling. Confirm
                the weave diagram and g/m² on the mill specification, then obtain a written opinion from a licensed broker.
              </p>
            </div>
          </Card>
          <Card className="p-4">
            <p className="text-[11.5px] font-semibold text-forest">Why the declared code looks wrong</p>
            <p className="mt-1 text-[10px] leading-relaxed text-muted">
              The invoice declares <span className="font-semibold text-forest">5208 52 90</span> — printed plain-weave
              cotton. The product is described as a dyed 3-thread twill at 185 g/m², which points to the dyed-twill
              subheading inside heading 5208.
            </p>
            <Link to="/app/shipment" className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-emerald-deep hover:underline">
              See the classification finding <ArrowRight className="size-3" />
            </Link>
          </Card>
        </div>

        <div className="space-y-3">
          {candidates.map((candidate, index) => (
            <Card key={candidate.code} className={`p-4 ${index === 0 ? 'border-emerald/35' : ''}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-forest px-2 py-0.5 text-[11px] font-semibold tracking-wide text-white">{candidate.code}</span>
                    {index === 0 && <Badge tone="good">Best match</Badge>}
                  </div>
                  <p className="mt-2 text-[12px] font-semibold text-forest">{candidate.label}</p>
                  <p className="text-[9.5px] text-muted">{candidate.heading}</p>
                </div>
                <div className="text-right">
                  <p className={`text-[20px] leading-none font-medium ${candidate.confidence >= 0.6 ? 'text-emerald-deep' : 'text-muted'}`}>{Math.round(candidate.confidence * 100)}%</p>
                  <p className="text-[8px] text-faint">evidence strength</p>
                </div>
              </div>
              <Meter value={candidate.confidence * 100} tone={candidate.confidence >= 0.6 ? 'emerald' : 'gold'} className="mt-2.5" />
              <p className="mt-2.5 text-[10.5px] leading-relaxed text-muted">{candidate.rationale}</p>
              <p className="mt-1.5 text-[9px] font-medium text-faint">Distinguishing: {candidate.distinguishing}</p>
            </Card>
          ))}
          <p className="rounded-card border border-line bg-white px-4 py-3 text-[9px] leading-relaxed text-faint">
            Demo tariff library (WCO HS 2022 structure). Rates, national suffixes and trade measures are not included.
          </p>
        </div>
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Compliance                                                          */
/* ------------------------------------------------------------------ */

function ComplianceSection({
  filter,
  setFilter,
  analysis,
}: {
  filter: 'all' | 'open' | 'verify'
  setFilter: (filter: 'all' | 'open' | 'verify') => void
  analysis: Analysis
}) {
  const items = COMPLIANCE.filter((item) => {
    if (filter === 'all') return true
    if (filter === 'verify') return item.status === 'verify'
    return item.status !== 'satisfied'
  })
  return (
    <>
      <PageHead
        eyebrow="Destination compliance"
        title="India → Germany radar"
        body="A sourced checklist for dyed cotton fabric. Demo references are mapped to official portals; verify each one before filing."
        actions={<Badge tone="warn">Demo dataset · verify sources</Badge>}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[
          ['all', 'All checks'],
          ['open', 'Needs evidence or action'],
          ['verify', 'Verify required'],
        ].map(([value, label]) => (
          <button
            key={value}
            onClick={() => setFilter(value as typeof filter)}
            className={`rounded-full border px-3 py-1.5 text-[10.5px] font-medium transition ${filter === value ? 'border-forest bg-forest text-white' : 'border-line bg-white text-muted hover:border-line-2'}`}
          >
            {label}
          </button>
        ))}
        <span className="ml-auto text-[9.5px] text-faint">{items.length} of {COMPLIANCE.length} requirements shown</span>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {items.map((item) => (
          <Card key={item.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg ${item.status === 'satisfied' ? 'bg-emerald-soft text-emerald-deep' : item.status === 'verify' ? 'bg-gold-soft text-gold' : 'bg-[#fdf7e8] text-warn'}`}>
                  {item.status === 'satisfied' ? <Check className="size-3.5" /> : <CircleAlert className="size-3.5" />}
                </span>
                <div>
                  <p className="text-[11.5px] font-semibold leading-snug text-forest">{item.title}</p>
                  <p className="mt-0.5 text-[9px] text-faint">{item.appliesTo}</p>
                </div>
              </div>
              <Badge tone={complianceTone(item.status)}>
                {item.status === 'satisfied' ? 'Completed' : item.status === 'evidence_needed' ? 'Evidence needed' : item.status === 'action_required' ? 'Action required' : 'Verify'}
              </Badge>
            </div>
            <p className="mt-2.5 text-[10.5px] leading-relaxed text-muted">{item.requirement}</p>
            <p className="mt-2 rounded-lg bg-panel-2 px-2.5 py-2 text-[9.5px] leading-relaxed text-muted">{item.evidence}</p>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
              <a href={item.source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[9.5px] font-medium text-emerald-deep hover:underline">
                {item.source.label} <ArrowUpRight className="size-3" />
              </a>
              <span className="text-[8.5px] text-faint">Last verified {item.source.lastVerified} · confidence {Math.round(item.confidence * 100)}%</span>
            </div>
          </Card>
        ))}
      </div>
      <div className="mt-4 rounded-card border border-line bg-white p-4 text-[9.5px] leading-relaxed text-muted">
        <span className="font-semibold text-forest">Important:</span> this radar screens requirements from sample rules and
        links to official sources. It does not certify compliance, issue licences, or replace your customs broker. No
        government approval is implied. Read the latest official text on the linked portal before acting.
        <span className="ml-1 text-faint">Shipment risk score currently {analysis.risk.overall}/100.</span>
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Incentives                                                          */
/* ------------------------------------------------------------------ */

function IncentivesSection({ analysis }: { analysis: Analysis }) {
  return (
    <>
      <PageHead
        eyebrow="Incentive intelligence"
        title="Screen before you claim"
        body="Potentially applicable schemes and the evidence still missing. Nothing here is an approval, a sanctioned amount or a guarantee."
        actions={<Badge tone="warn" dot>Conditions apply</Badge>}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {INCENTIVES.map((incentive) => (
          <Card key={incentive.id} className={`p-5 ${incentive.applicability === 'not_applicable' ? 'opacity-80' : ''}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-[15px] font-semibold text-forest">{incentive.name}</h3>
                  <Badge tone={incentive.applicability === 'potentially_applicable' ? 'good' : incentive.applicability === 'verify' ? 'warn' : 'neutral'}>
                    {incentive.applicability.replace(/_/g, ' ')}
                  </Badge>
                </div>
                <p className="mt-0.5 text-[10.5px] text-muted">{incentive.headline}</p>
                <p className="mt-0.5 text-[9px] text-faint">Administered by {incentive.authority}</p>
              </div>
              <Sparkles className="size-4 text-gold" />
            </div>

            {incentive.calculation ? (
              <div className="mt-4 rounded-xl border border-emerald/20 bg-emerald-soft/50 p-3">
                <p className="caps text-[7.5px] text-emerald-deep">Indicative — not sanctioned</p>
                <p className="mt-1 text-[24px] leading-none font-medium tracking-[-0.04em] text-forest">{inr(incentive.calculation.amountInr)}</p>
                <p className="mt-1 text-[9.5px] text-muted">{incentive.calculation.basis} × {incentive.calculation.illustrativeRate}% illustrative demo rate</p>
                <p className="mt-1 text-[8.5px] font-medium text-gold">Replace the demo rate with the notified rate before quoting.</p>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-line bg-panel-2 p-3">
                <p className="text-[10.5px] font-medium text-muted">No indicative calculation for this shipment.</p>
                <p className="mt-0.5 text-[9px] text-faint">Screened out by the declared bill of materials.</p>
              </div>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="caps text-[7.5px] text-faint">Conditions</p>
                <ul className="mt-1.5 space-y-1">
                  {incentive.conditions.slice(0, 3).map((condition) => (
                    <li key={condition} className="flex gap-1.5 text-[9.5px] leading-snug text-muted">
                      <Check className="mt-0.5 size-2.5 shrink-0 text-emerald-deep" /> {condition}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="caps text-[7.5px] text-faint">Missing evidence</p>
                <ul className="mt-1.5 space-y-1">
                  {incentive.missingEvidence.map((item) => (
                    <li key={item} className="flex gap-1.5 text-[9.5px] leading-snug text-danger">
                      <CircleAlert className="mt-0.5 size-2.5 shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-3 rounded-lg border border-gold/20 bg-gold-soft px-2.5 py-2 text-[9px] leading-relaxed text-[#7a5c2c]">{incentive.caveat}</p>
            <a href={incentive.source.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-[9.5px] font-medium text-emerald-deep hover:underline">
              {incentive.source.label} — verify the current notification <ArrowUpRight className="size-3" />
            </a>
          </Card>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-white p-4">
        <p className="text-[10px] text-muted">Readiness score after findings: <span className="font-semibold text-forest">{analysis.risk.overall}/100</span>. Incentive screening does not change the compliance status.</p>
        <ButtonLink to="/app/report" variant="outline" size="sm">Include in report <ArrowRight className="size-3.5" /></ButtonLink>
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Risk                                                                */
/* ------------------------------------------------------------------ */

function RiskSection({ analysis, onAnalyse, analysing, onDownload, downloading }: { analysis: Analysis; onAnalyse: () => void; analysing: boolean; onDownload: () => void; downloading: boolean }) {
  const { completedActions, toggleAction } = useDemoStore()
  const actionCount = analysis.risk.actions.length
  const doneCount = analysis.risk.actions.filter((action) => completedActions.includes(action.id)).length
  return (
    <>
      <PageHead
        eyebrow="Risk engine"
        title="Explainable, weighted, deterministic"
        body="The readiness score is calculated from the findings, not generated as prose. Every number below has a reason and every action has an owner."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={onDownload} loading={downloading}><Download className="size-3.5" /> PDF report</Button>
            <Button size="sm" onClick={onAnalyse} loading={analysing}><Gauge className="size-3.5" /> {analysing ? 'Recalculating…' : 'Recalculate score'}</Button>
          </>
        }
      />
      <div className="grid gap-4 xl:grid-cols-[0.7fr_1.3fr]">
        <div className="space-y-4">
          <Card className="p-5 text-center">
            <div className="flex justify-center"><ReadinessRing score={analysis.risk.overall} size={190} status={analysis.risk.statusLabel} /></div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted">{analysis.risk.summary}</p>
            <div className="mt-3 rounded-lg border border-danger/20 bg-[#fdf4f2] px-3 py-2 text-[9.5px] leading-relaxed text-[#6b4a43]">
              Final demo status: <span className="font-semibold">REQUIRES CORRECTION / HUMAN VERIFICATION</span>
            </div>
          </Card>
          <Card className="p-4">
            <p className="text-[12px] font-semibold text-forest">Scoring model</p>
            <p className="mt-0.5 text-[9.5px] text-muted">Penalty per finding by severity, weighted by dimension</p>
            <div className="mt-2 space-y-1.5">
              {[
                ['Critical finding', '−34 points'],
                ['High finding', '−22 points'],
                ['Medium finding', '−12 points'],
                ['Low finding', '−5 points'],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between border-b border-line/70 pb-1.5 text-[10px] last:border-0">
                  <span className="text-muted">{label}</span>
                  <span className="font-medium text-forest">{value}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[9px] leading-relaxed text-faint">Dimension weights: documents 30% · financial 22% · compliance 18% · classification 12% · evidence 18%.</p>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold text-forest">Risk breakdown</p>
              <span className="text-[9.5px] text-faint">Evidence-backed</span>
            </div>
            <div className="mt-3 space-y-3">
              {analysis.risk.dimensions.map((dimension) => (
                <div key={dimension.key}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-medium text-forest">{dimension.label}</span>
                      <span className="text-[8.5px] text-faint">{Math.round(dimension.weight * 100)}% weight</span>
                    </div>
                    <span className={`text-[12px] font-semibold ${dimension.score >= 80 ? 'text-emerald-deep' : dimension.score >= 60 ? 'text-gold' : 'text-danger'}`}>{dimension.score}<span className="text-[8px] text-faint">/100</span></span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line">
                    <div className={`h-full rounded-full ${dimension.score >= 80 ? 'bg-emerald' : dimension.score >= 60 ? 'bg-gold' : 'bg-danger'}`} style={{ width: `${dimension.score}%` }} />
                  </div>
                  <p className="mt-1 text-[9.5px] leading-snug text-muted">{dimension.reasons.join(' · ')}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <p className="text-[13px] font-semibold text-forest">Corrective action plan</p>
              <Badge tone={doneCount === actionCount && actionCount > 0 ? 'good' : 'warn'}>{doneCount}/{actionCount} complete</Badge>
            </div>
            <div className="border-b border-line px-5 py-2.5">
              <div className="flex items-center justify-between text-[9px] text-faint">
                <span>Tick an action to sign it off · saved in this browser only</span>
                <span>{Math.round((doneCount / Math.max(1, actionCount)) * 100)}%</span>
              </div>
              <Meter value={(doneCount / Math.max(1, actionCount)) * 100} tone={doneCount === actionCount && actionCount > 0 ? 'emerald' : 'gold'} className="mt-1.5" />
            </div>
            <ol className="divide-y divide-line">
              {analysis.risk.actions.map((action, index) => (
                <li key={action.id} className="flex items-start gap-3 px-5 py-3">
                  <button
                    onClick={() => toggleAction(action.id)}
                    role="checkbox"
                    aria-checked={completedActions.includes(action.id)}
                    aria-label={`${completedActions.includes(action.id) ? 'Reopen' : 'Mark complete'}: ${action.title}`}
                    className={`grid size-6 shrink-0 place-items-center rounded-full border text-[9px] font-semibold transition ${
                      completedActions.includes(action.id)
                        ? 'border-emerald-deep bg-emerald text-white'
                        : 'border-line bg-panel-2 text-muted hover:border-emerald/50'
                    }`}
                  >
                    {completedActions.includes(action.id) ? <Check className="size-3" /> : String(index + 1).padStart(2, '0')}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className={`text-[11.5px] font-semibold ${completedActions.includes(action.id) ? 'text-muted line-through' : 'text-forest'}`}>{action.title}</p>
                      <Badge tone={severityTone(action.severity)}>{action.severity}</Badge>
                    </div>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-muted">{action.detail}</p>
                    <p className="mt-1 text-[8.5px] text-faint">Owner: {action.owner} · linked to {action.linkedIssue}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-card border border-line bg-white p-4">
              <p className="text-[11px] font-semibold text-forest">Blocking findings</p>
              <ul className="mt-2 space-y-1">
                {analysis.risk.blockers.map((blocker) => (
                  <li key={blocker} className="flex gap-1.5 text-[10px] text-muted"><span className="mt-1.5 size-1 shrink-0 rounded-full bg-danger" />{blocker}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-card border border-line bg-white p-4">
              <p className="text-[11px] font-semibold text-forest">What is not being claimed</p>
              <p className="mt-1.5 text-[9.5px] leading-relaxed text-muted">
                No customs clearance, tariff ruling, licence approval or incentive sanction. The score is an internal
                pre-filing readiness indicator from demo data.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Report                                                              */
/* ------------------------------------------------------------------ */

function ReportSection({ analysis, onDownload, downloading }: { analysis: Analysis; onDownload: () => void; downloading: boolean }) {
  const { preferences } = useDemoStore()
  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 no-print">
        <div>
          <p className="caps text-[8.5px] text-emerald-deep">Export readiness report</p>
          <h1 className="mt-1.5 text-[clamp(1.6rem,1.2rem+1.2vw,2.1rem)] font-medium tracking-[-0.04em] text-forest">Ready for human verification</h1>
          <p className="mt-1 max-w-xl text-[12.5px] text-muted">The PDF is generated on the server from this same analysis. This preview mirrors its sections.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}><FileText className="size-3.5" /> Print preview</Button>
          <Button size="sm" onClick={onDownload} loading={downloading}><Download className="size-3.5" /> {downloading ? 'Generating…' : 'Download PDF'}</Button>
        </div>
      </div>

      <article className="print-paper mx-auto max-w-[860px] rounded-card border border-line bg-white p-7 shadow-card sm:p-9">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-forest pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Logo compact />
              <span className="text-[15px] font-semibold tracking-[-0.02em] text-forest">EXPORTSENTRY AI</span>
            </div>
            <p className="caps mt-2 text-[8px] text-emerald-deep">Export readiness report · demo build</p>
            <h2 className="mt-2 text-[22px] font-medium tracking-[-0.03em] text-forest">{DEMO_SHIPMENT.reference} · {DEMO_SHIPMENT.destination.flag} {DEMO_SHIPMENT.destination.country}</h2>
            <p className="text-[10.5px] text-muted print-muted">{DEMO_SHIPMENT.product} · {DEMO_SHIPMENT.quantity.value.toLocaleString('en-IN')} metres · EUR 12,500 · generated 30 Nov 2026</p>
          </div>
          <div className="rounded-xl border border-line bg-panel-2 px-4 py-3 text-right">
            <p className="text-[30px] leading-none font-medium tracking-[-0.05em] text-forest">{analysis.risk.overall}<span className="text-[11px] text-faint">/100</span></p>
            <p className="caps text-[7px] text-faint">Readiness</p>
            <p className="mt-1 text-[9px] font-semibold text-danger">REQUIRES CORRECTION</p>
          </div>
        </header>

        <section className="mt-5">
          <h3 className="caps text-[8px] text-emerald-deep">1 · Shipment summary</h3>
          <dl className="mt-2 grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-3">
            {[
              ['Exporter', 'Tamil Nadu Textile Exports Pvt Ltd'],
              ['IEC', EXPORTER.iec],
              ['Buyer', 'Nordwolle Handels GmbH'],
              ['Origin → destination', 'India → Hamburg, Germany'],
              ['Invoice', DEMO_SHIPMENT.invoiceNo],
              ['Declared HS', DEMO_SHIPMENT.hsCode],
              ['Terms', DEMO_SHIPMENT.incoterms],
              ['Mode / container', `${DEMO_SHIPMENT.mode} / ${DEMO_SHIPMENT.container}`],
              ['Ship window', DEMO_SHIPMENT.shipWindow],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-[8px] text-faint">{label}</dt>
                <dd className="text-[10px] font-medium text-forest">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-5">
          <h3 className="caps text-[8px] text-emerald-deep">2 · Documents & extracted data</h3>
          <div className="mt-2 space-y-1.5">
            {analysis.documents.map((doc) => (
              <div key={doc.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line px-3 py-2">
                <p className="text-[10px] font-medium text-forest">{docTypeLabel[doc.type]} · {doc.number}</p>
                <p className="text-[8.5px] text-faint">{doc.pages} pages · {doc.fields.length} fields · demo extraction</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-5">
          <h3 className="caps text-[8px] text-emerald-deep">3 · Detected discrepancies</h3>
          <div className="mt-2 space-y-2">
            {analysis.discrepancies.map((issue) => (
              <div key={issue.id} className="rounded-lg border border-line px-3 py-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[10px] font-semibold text-forest">{issue.code} · {issue.title}</p>
                  <span className={`rounded-full px-1.5 py-0.5 text-[8px] font-semibold uppercase ${issue.severity === 'critical' || issue.severity === 'high' ? 'bg-[#fdf1ef] text-danger' : 'bg-gold-soft text-gold'}`}>{issue.severity}</span>
                </div>
                <p className="mt-1 text-[9px] leading-relaxed text-muted">{issue.summary}</p>
                <p className="mt-0.5 text-[8.5px] leading-relaxed text-muted print-muted">{issue.recommendation}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <h3 className="caps text-[8px] text-emerald-deep">4 · Compliance checklist</h3>
            <ul className="mt-2 space-y-1">
              {analysis.compliance.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-2 text-[8.5px] text-muted">
                  <span>{item.title}</span>
                  <span className="shrink-0 font-semibold uppercase text-forest">{item.status.replace(/_/g, ' ')}</span>
                </li>
              ))}
            </ul>
          </div>
          {preferences.includeIncentives && (
            <div>
              <h3 className="caps text-[8px] text-emerald-deep">5 · Incentive screening</h3>
              <ul className="mt-2 space-y-1.5">
                {analysis.incentives.map((item) => (
                  <li key={item.id} className="text-[8.5px] leading-relaxed text-muted">
                    <span className="font-semibold text-forest">{item.name}</span> · {item.applicability.replace(/_/g, ' ')}
                    {item.calculation && <> · indicative {inr(item.calculation.amountInr)} (not sanctioned)</>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="mt-5">
          <h3 className="caps text-[8px] text-emerald-deep">6 · Corrective actions</h3>
          <ol className="mt-2 space-y-1.5">
            {analysis.risk.actions.map((action) => (
              <li key={action.id} className="text-[9px] leading-relaxed text-muted">
                <span className="font-semibold text-forest">{action.id} · {action.title}</span> — {action.detail} <span className="text-faint">Owner: {action.owner}.</span>
              </li>
            ))}
          </ol>
        </section>

        <footer className="mt-6 border-t border-line pt-3">
          <p className="text-[8px] leading-relaxed text-faint">
            DEMO REPORT — synthetic data and sample rules. Not an official customs clearance, certificate, tariff ruling
            or incentive approval. Human verification status: documentation lead PENDING · customs broker PENDING.
            Sources: DGFT, CBIC, EU Access2Markets, EUR-Lex, ECHA (verify current texts).
          </p>
          <p className="mt-1 text-[8px] text-faint">{preferences.reportFooter}</p>
          <p className="mt-1 text-[8px] text-faint">Team IMPACTMINDS · Kayalvizhi J, Harini S, Yashaswini M, Aarthi L.</p>
        </footer>
      </article>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

function NotFound() {
  return <Navigate to="/" replace />
}

export function App() {
  return (
    <ToastProvider>
      <DemoStoreProvider>
        <BrowserRouter>
        <ScrollTop />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/app" element={<Workspace />} />
          <Route path="/app/:section" element={<Workspace />} />
          <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </DemoStoreProvider>
    </ToastProvider>
  )
}
