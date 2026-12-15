import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  CircleAlert,
  FileCheck2,
  FileText,
  Gauge,
  Globe2,
  Layers,
  ScanText,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from 'lucide-react'
import { Link } from 'react-router'

import { TradeGlobe } from '../components/TradeGlobe'
import { DecodeText, DecodeRow } from '../components/DecodeText'
import { ScreenFx } from '../components/ScreenFx'
import { ThemeToggle } from '../components/ThemeToggle'
import {
  Badge,
  ButtonAnchor,
  ButtonLink,
  Logo,
  Meter,
  Reveal,
  SectionLabel,
  Verdict,
} from '../components/ui'

const TEAM = ['Kayalvizhi J · Team Lead', 'Harini S', 'Yashaswini M', 'Aarthi L']

const NAV = [
  ['Why it matters', '#problem'],
  ['Platform', '#features'],
  ['Architecture', '#architecture'],
  ['How it works', '#workflow'],
  ['Team', '#team'],
]

/* ------------------------------------------------------------------ */
/* Landing — the split console: dark neon half meets the rainbow half  */
/* ------------------------------------------------------------------ */

export function Landing() {
  return (
    <div className="relative min-h-svh bg-obsidian">
      <ScreenFx />

      <div className="relative z-10">
        {/* ---------------------------------------------------------- */}
        {/* Command bar                                                 */}
        {/* ---------------------------------------------------------- */}
        <header className="sticky top-0 z-50 border-b border-line bg-obsidian/85 backdrop-blur-xl">
          <div className="mx-auto flex h-[64px] max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6">
            <Link to="/" aria-label="EXPORTSENTRY AI home">
              <Logo />
            </Link>
            <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
              {NAV.map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  className="group text-[11px] font-medium tracking-[0.14em] text-muted uppercase transition hover:text-emerald"
                >
                  <DecodeText text={label} duration={620} speed={34} className="font-mono" />
                  <span className="mt-1 block h-px w-0 bg-emerald transition-all duration-300 group-hover:w-full" />
                </a>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <ButtonLink to="/app" variant="outline" size="sm" className="hidden sm:inline-flex">
                <DecodeText text="View demo" duration={560} hover />
              </ButtonLink>
              <ButtonLink to="/app" variant="rainbow" size="sm">
                <DecodeText text="Open console" duration={640} hover />
                <ArrowRight className="size-3.5" />
              </ButtonLink>
            </div>
          </div>
        </header>

        <main>
          {/* -------------------------------------------------------- */}
          {/* Hero: diagonal split, glowing seam                        */}
          {/* -------------------------------------------------------- */}
          <section className="relative overflow-hidden">
            <div className="relative mx-auto grid max-w-[1240px] items-stretch gap-0 px-4 pt-12 pb-14 sm:px-6 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 lg:pt-16 lg:pb-20">
              {/* left / dark half */}
              <div className="relative z-10 py-2">
                <Reveal>
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald/30 bg-emerald/10 px-3 py-1.5">
                    <Sparkles className="size-3.5 text-emerald" />
                    <span className="caps text-[9.5px] text-emerald">AI export intelligence · Indian MSMEs</span>
                  </div>
                </Reveal>

                <Reveal delay={0.06}>
                  <h1 className="display mt-6 text-[clamp(2.4rem,1.2rem+4vw,4.6rem)] text-cream">
                    <DecodeText text="Export complexity," duration={1100} as="span" />
                    <br />
                    <span className="rainbow-text">
                      <DecodeText text="decoded." duration={1400} delay={260} as="span" />
                    </span>
                  </h1>
                </Reveal>

                <Reveal delay={0.12}>
                  <p className="mt-6 max-w-xl text-[15.5px] leading-relaxed text-muted">
                    EXPORTSENTRY compares your invoice, packing list and bill of lading against each other, the
                    destination rules and the incentive conditions —{' '}
                    <span className="font-medium text-cream">before</span> the container leaves. Every warning carries
                    the field, the rule and the correction.
                  </p>
                </Reveal>

                <Reveal delay={0.18}>
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <ButtonLink to="/app" size="lg" variant="primary">
                      <DecodeText text="Open live dashboard" duration={820} />
                      <ArrowRight className="size-4" />
                    </ButtonLink>
                    <ButtonAnchor href="#workflow" variant="outline" size="lg">
                      <DecodeText text="Explore how it works" duration={820} />
                      <ChevronRight className="size-4" />
                    </ButtonAnchor>
                  </div>
                </Reveal>

                <Reveal delay={0.24}>
                  <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
                    {[
                      ['50 m', 'quantity gap caught'],
                      ['8', 'findings explained'],
                      ['70/100', 'readiness score'],
                    ].map(([value, label], index) => (
                      <div key={label}>
                        <dt className="font-mono text-[22px] leading-none font-semibold tracking-[-0.04em] text-cream">
                          <DecodeText text={value} duration={900} delay={420 + index * 140} hover={false} />
                        </dt>
                        <dd className="mt-2 h-0.5 w-8 rainbow-bar" aria-hidden />
                        <dd className="mt-1.5 text-[11px] leading-tight text-faint">{label}</dd>
                      </div>
                    ))}
                  </dl>
                </Reveal>
              </div>

              {/* right / rainbow half */}
              <Reveal delay={0.1} className="relative">
                <div className="rainbow-frame relative h-full overflow-hidden rounded-panel bg-panel/95 p-3 shadow-[0_50px_110px_-70px_rgba(165,107,255,0.9)]">
                  <div className="flex items-center justify-between px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="size-1.5 animate-pulse rounded-full bg-emerald shadow-[0_0_10px_var(--color-emerald)]" />
                      <span className="caps text-[8.5px] text-faint">Live trade network</span>
                    </div>
                    <span className="rounded-full border border-rb-6/40 bg-rb-6/10 px-2 py-0.5 font-mono text-[9.5px] font-medium text-rb-6">
                      Chennai → Hamburg
                    </span>
                  </div>
                  <div className="relative overflow-hidden rounded-xl bg-forest ring-1 ring-line">
                    <TradeGlobe className="h-[320px] w-full sm:h-[380px]" />
                  </div>

                  {/* terminal readout */}
                  <div className="mt-3 rounded-xl border border-line bg-forest/80 px-3.5 py-3 font-mono text-[11px] leading-relaxed">
                    <p className="text-faint">
                      <span className="text-emerald">$</span> exportsentry analyse EXP-2026-0142
                    </p>
                    <DecodeRow text="› comparing 3 documents · 40 fields" index={0} step={160} duration={700} className="block text-muted" />
                    <DecodeRow text="! XD-01 quantity mismatch · 1,000 m vs 950 m" index={1} step={160} duration={800} className="block text-blocked" />
                    <DecodeRow text="! XD-07 hs conflict · 5208 52 90 → 5208 33 00" index={2} step={160} duration={800} className="block text-review" />
                    <DecodeRow text="✓ 8 findings · readiness 70/100 · human sign-off" index={3} step={160} duration={760} className="block text-clear" />
                  </div>

                  <div className="mt-3 grid gap-2 px-1 pb-1 sm:grid-cols-2">
                    <div className="rounded-xl border border-blocked/35 bg-blocked/10 p-3">
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold text-blocked uppercase">
                        <TriangleAlert className="size-3" /> Quantity mismatch
                      </div>
                      <p className="mt-1 font-mono text-[12.5px] font-medium text-cream">Invoice 1,000 m · PL 950 m</p>
                      <p className="mt-0.5 text-[10.5px] text-muted">50 m unsupported · EUR 625 at risk</p>
                    </div>
                    <div className="rainbow-frame rounded-xl bg-panel p-3">
                      <div className="flex items-center justify-between">
                        <span className="caps text-[8.5px] text-faint">Readiness</span>
                        <span className="font-mono text-[10px] font-semibold text-review">Requires correction</span>
                      </div>
                      <div className="mt-1.5 flex items-end gap-2">
                        <span className="font-mono text-[27px] leading-none font-semibold tracking-[-0.05em] text-cream">70</span>
                        <span className="pb-0.5 font-mono text-[10px] text-faint">/100</span>
                        <span className="ml-auto pb-0.5 font-mono text-[10px] font-medium text-blocked">8 findings</span>
                      </div>
                      <Meter value={70} tone="rainbow" className="mt-2" />
                    </div>
                  </div>
                </div>
                <span className="absolute -bottom-3 left-6 hidden rounded-full border border-line bg-panel px-3 py-1.5 font-mono text-[10px] text-muted sm:inline-flex">
                  Demo data · not a live customs feed
                </span>
              </Reveal>
            </div>

            {/* glowing seam between the two halves (desktop) */}
            <div className="seam-soft pointer-events-none absolute inset-0 hidden lg:block" aria-hidden />
            <div className="seam pointer-events-none absolute inset-y-0 left-1/2 hidden w-px lg:block" aria-hidden style={{ transform: 'rotate(4deg)' }} />

            {/* sources strip */}
            <div className="relative border-y border-line bg-panel/70">
              <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-8 gap-y-3 px-4 py-4 sm:px-6">
                <span className="caps text-[8.5px] text-faint">Sources mapped in the demo checklist</span>
                {['DGFT', 'CBIC', 'ICEGATE', 'EU Access2Markets', 'EUR-Lex', 'ECHA'].map((source) => (
                  <span key={source} className="font-mono text-[12px] font-medium tracking-[0.08em] text-muted">
                    {source}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* -------------------------------------------------------- */}
          {/* Problem / solution                                         */}
          {/* -------------------------------------------------------- */}
          <section id="problem" className="mx-auto max-w-[1240px] scroll-mt-24 px-4 py-16 sm:px-6 lg:py-24">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
              <Reveal>
                <SectionLabel>The gap before the gate</SectionLabel>
                <h2 className="display mt-4 text-[clamp(1.8rem,1.2rem+2.2vw,3rem)] text-cream">
                  <DecodeText text="Most export delays start on page two of a document." duration={1300} />
                </h2>
                <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
                  A 50-metre difference between the invoice and the packing list is easy to miss across three PDFs, two
                  systems and a WhatsApp thread. It is much harder to miss when every field is compared, sourced and
                  scored.
                </p>
              </Reveal>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  {
                    icon: ScanText,
                    title: 'Documents live in silos',
                    body: 'Invoice, packing list and bill of lading are checked one at a time, by different people, usually after the container is booked.',
                    tone: 'bad',
                  },
                  {
                    icon: CircleAlert,
                    title: 'Warnings without evidence',
                    body: 'A red flag without the field, page and rule is not actionable. Teams learn to ignore alerts that cannot be traced.',
                    tone: 'review',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'One source of readiness',
                    body: 'EXPORTSENTRY compares documents, screens destination requirements and scores the shipment with transparent reasons.',
                    tone: 'good',
                  },
                  {
                    icon: FileCheck2,
                    title: 'Correction, not just detection',
                    body: 'Every finding carries a recommended correction, an owner, a severity and a source — then rolls into a downloadable report.',
                    tone: 'good',
                  },
                ].map((item, i) => (
                  <Reveal key={item.title} delay={i * 0.05}>
                    <div className="group h-full rounded-card border border-line bg-panel/90 p-5 transition duration-300 hover:-translate-y-0.5 hover:border-emerald/45 hover:shadow-[0_0_40px_-24px_rgba(43,245,208,0.9)]">
                      <span
                        className={`grid size-9 place-items-center rounded-xl ${
                          item.tone === 'bad'
                            ? 'bg-blocked/12 text-blocked'
                            : item.tone === 'review'
                              ? 'bg-review/12 text-review'
                              : 'bg-clear/12 text-clear'
                        }`}
                      >
                        <item.icon className="size-4" />
                      </span>
                      <h3 className="mt-4 font-display text-[13px] font-semibold tracking-[0.05em] text-cream uppercase">
                        <DecodeText text={item.title} duration={760} />
                      </h3>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{item.body}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* -------------------------------------------------------- */}
          {/* Features — dark cards first, rainbow cards second          */}
          {/* -------------------------------------------------------- */}
          <section id="features" className="scroll-mt-24 border-y border-line bg-panel/50">
            <div className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6 lg:py-24">
              <Reveal>
                <SectionLabel>Four checks, one workspace</SectionLabel>
                <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                  <h2 className="display max-w-2xl text-[clamp(1.8rem,1.2rem+2.2vw,3rem)] text-cream">
                    <DecodeText text="The intelligence layer between your ERP and customs." duration={1300} />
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
                    rainbow: false,
                  },
                  {
                    icon: ScanText,
                    tag: 'Classification',
                    title: 'HS Code Intelligence',
                    body: 'Ranks candidate tariff lines from the product description with an evidence-strength score and a mandatory human-verification warning.',
                    link: '/app/hs-code',
                    rainbow: false,
                  },
                  {
                    icon: Globe2,
                    tag: 'Destination rules',
                    title: 'Compliance Radar',
                    body: 'A sourced India → Germany checklist: EORI, textile labelling, REACH, classification and filing evidence, each with a verification date.',
                    link: '/app/compliance',
                    rainbow: true,
                  },
                  {
                    icon: Gauge,
                    tag: 'Explainable scoring',
                    title: 'Readiness & Report',
                    body: 'A weighted readiness score built from the findings, dimension reasons, corrective-action owners and a downloadable PDF report.',
                    link: '/app/risk',
                    rainbow: true,
                  },
                ].map((feature, i) => (
                  <Reveal key={feature.title} delay={i * 0.05}>
                    <Link
                      to={feature.link}
                      className={`group flex h-full flex-col rounded-card border p-5 transition duration-300 hover:-translate-y-1 ${
                        feature.rainbow
                          ? 'rainbow-frame border-transparent bg-panel hover:shadow-[0_0_50px_-26px_rgba(165,107,255,0.95)]'
                          : 'border-line bg-panel hover:border-emerald/50 hover:shadow-[0_0_50px_-26px_rgba(43,245,208,0.95)]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`grid size-10 place-items-center rounded-xl border ${
                            feature.rainbow ? 'border-rb-6/40 bg-rb-6/10 text-rb-6' : 'border-emerald/25 bg-emerald/10 text-emerald'
                          }`}
                        >
                          <feature.icon className="size-[18px]" />
                        </span>
                        <ArrowUpRight className="size-4 text-faint transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald" />
                      </div>
                      <p className="caps mt-5 text-[8.5px] text-faint">{feature.tag}</p>
                      <h3 className="mt-1.5 font-display text-[14px] font-semibold tracking-[0.03em] text-cream uppercase">
                        <DecodeText text={feature.title} duration={800} />
                      </h3>
                      <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{feature.body}</p>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* -------------------------------------------------------- */}
          {/* Workflow + demo                                            */}
          {/* -------------------------------------------------------- */}
          <section id="workflow" className="mx-auto max-w-[1240px] scroll-mt-24 px-4 py-16 sm:px-6 lg:py-24">
            <Reveal>
              <SectionLabel>How the demo runs</SectionLabel>
              <h2 className="display mt-4 max-w-2xl text-[clamp(1.8rem,1.2rem+2.2vw,3rem)] text-cream">
                <DecodeText text="Five minutes of checks. Fewer weeks of waiting." duration={1300} />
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
                  <div className="relative h-full rounded-card border border-line bg-panel/90 p-5">
                    <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-rb-3">{step}</span>
                    <h3 className="mt-3 font-display text-[13px] font-semibold tracking-[0.04em] text-cream uppercase">
                      <DecodeText text={title} duration={720} />
                    </h3>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{body}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal className="mt-10">
              <div className="overflow-hidden rounded-panel border border-line bg-forest">
                <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:p-12">
                  <div>
                    <p className="caps text-[8.5px] text-emerald">Ready-made demo scenario</p>
                    <h3 className="display mt-3 text-[clamp(1.5rem,1rem+1.8vw,2.4rem)] text-cream">
                      Tamil Nadu Textile Exports · cotton fabric to Germany.
                    </h3>
                    <p className="mt-4 max-w-lg text-[13.5px] leading-relaxed text-muted">
                      EUR 12,500 invoice, 1,000 metres declared. The packing list accounts for 950. The platform
                      extracts, compares and explains exactly what needs fixing before the shipping bill is filed.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <ButtonLink to="/app/shipment" variant="rainbow" size="md">
                        Run shipment analysis <ArrowRight className="size-4" />
                      </ButtonLink>
                      <ButtonLink to="/app/report" variant="outline" size="md">
                        See the report <FileText className="size-4" />
                      </ButtonLink>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-line bg-panel p-5">
                    <div className="flex items-center justify-between font-mono text-[10px] text-faint">
                      <span>EXP-2026-0142</span>
                      <Badge tone="review">Investigate</Badge>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-line bg-forest p-3">
                        <p className="caps text-[8px] text-faint">Invoice</p>
                        <p className="mt-1 font-mono text-[22px] font-semibold tracking-[-0.04em] text-cream">1,000 m</p>
                        <p className="font-mono text-[10px] text-muted">EUR 12,500.00</p>
                      </div>
                      <div className="rounded-xl border border-blocked/40 bg-blocked/10 p-3">
                        <p className="caps text-[8px] text-blocked">Packing list</p>
                        <p className="mt-1 font-mono text-[22px] font-semibold tracking-[-0.04em] text-blocked">950 m</p>
                        <p className="font-mono text-[10px] text-muted">EUR 11,875.00</p>
                      </div>
                    </div>
                    <div className="mt-3 rounded-xl border border-blocked/35 bg-blocked/10 px-3 py-2.5 font-mono text-[11px] text-blocked">
                      50 m (5.0%) unsupported by the packing list. Critical — correct before filing.
                    </div>
                    <div className="mt-4 border-t border-line pt-3">
                      <Verdict
                        status="review"
                        label="Needs review · 70/100"
                        note="Corrections required before the shipping bill is filed. Not an official clearance."
                        className="border-transparent bg-transparent p-0 shadow-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </section>

          {/* -------------------------------------------------------- */}
          {/* Outcomes — rainbow stat band                               */}
          {/* -------------------------------------------------------- */}
          <section className="rainbow-frame border-y border-transparent bg-panel/60">
            <div className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6 lg:py-20">
              <Reveal>
                <SectionLabel tone="gold">Measured on the demo scenario</SectionLabel>
                <div className="mt-4 grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
                  <h2 className="display text-[clamp(1.8rem,1.2rem+2.2vw,3rem)] text-cream">
                    <DecodeText text="What a five-minute review surfaces." duration={1250} />
                  </h2>
                  <p className="max-w-xl text-[13px] leading-relaxed text-muted">
                    These are the numbers for the one prepared shipment in this build — not a customer claim, an
                    accuracy figure or a savings estimate. Every one of them is reproducible in the workspace.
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
                    <div className="h-full rounded-card border border-line bg-panel p-5">
                      <p className="rainbow-text font-mono text-[30px] leading-none font-semibold tracking-[-0.05em]">
                        <DecodeText text={value} duration={950} delay={200 + index * 120} hover={false} />
                      </p>
                      <p className="mt-3 h-0.5 w-10 rainbow-bar" aria-hidden />
                      <p className="mt-2 text-[12px] font-semibold text-cream">{label}</p>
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

          {/* -------------------------------------------------------- */}
          {/* Architecture                                                */}
          {/* -------------------------------------------------------- */}
          <section id="architecture" className="mx-auto max-w-[1240px] scroll-mt-24 px-4 py-16 sm:px-6 lg:py-24">
            <Reveal>
              <SectionLabel>Under the hood</SectionLabel>
              <div className="mt-4 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
                <h2 className="display text-[clamp(1.8rem,1.2rem+2.2vw,3rem)] text-cream">
                  <DecodeText text="One engine, two clients, no hidden model." duration={1250} />
                </h2>
                <p className="max-w-xl text-[13px] leading-relaxed text-muted">
                  The same TypeScript rules module is imported by the Worker and the browser. A finding computed by the
                  API cannot disagree with the one rendered in the UI, and the PDF is written from that same result.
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
                  <div className="h-full rounded-card border border-line bg-panel p-5">
                    <span className="grid size-9 place-items-center rounded-xl bg-emerald/10 text-emerald">
                      <item.icon className="size-4" />
                    </span>
                    <p className="caps mt-4 text-[8px] text-rb-2">{item.layer}</p>
                    <p className="mt-1 font-mono text-[13px] font-semibold text-cream">{item.stack}</p>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{item.detail}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-4">
              <div className="flex flex-col gap-4 rounded-card border border-line bg-forest p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  {['Upload', 'Normalise', 'Compare', 'Score', 'Human sign-off', 'PDF'].map((step, index) => (
                    <span key={step} className="flex items-center gap-2">
                      <span className="rounded-full border border-line bg-panel px-2.5 py-1 font-mono font-medium text-muted">{step}</span>
                      {index < 5 && <ChevronRight className="size-3 text-faint" />}
                    </span>
                  ))}
                </div>
                <p className="max-w-sm text-[9.5px] leading-relaxed text-faint">
                  AI is intentionally not in the critical path of this demo. Extraction and ranking are labelled sample
                  profiles from a curated library; there is no model call at runtime.
                </p>
              </div>
            </Reveal>
          </section>

          {/* -------------------------------------------------------- */}
          {/* Team + footer                                              */}
          {/* -------------------------------------------------------- */}
          <section id="team" className="scroll-mt-24 border-t border-line bg-panel/50">
            <div className="mx-auto grid max-w-[1240px] gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <p className="caps text-[8.5px] text-rb-2">Team IMPACTMINDS</p>
                <h2 className="display mt-2 text-[clamp(1.2rem,1rem+1vw,1.7rem)] text-cream">
                  Built by four builders, for the exporters who keep India moving.
                </h2>
                <p className="mt-2 max-w-2xl text-[12.5px] text-muted">
                  This is a hackathon demonstration. Document extraction, compliance references and incentive rates are
                  sample data, clearly labelled in the product. Nothing here is official customs clearance, a tariff
                  ruling or a guarantee of benefit.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {TEAM.map((member) => (
                  <span key={member} className="rounded-full border border-line bg-panel px-3 py-1.5 font-mono text-[11px] font-medium text-cream">
                    {member}
                  </span>
                ))}
              </div>
            </div>
            <div className="border-t border-line">
              <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-4 py-5 font-mono text-[11px] text-faint sm:px-6">
                <span>© 2026 EXPORTSENTRY AI · From export complexity to intelligent clarity.</span>
                <span className="flex items-center gap-3">
                  <span>Demo data only</span>
                  <Link to="/app" className="font-medium text-emerald hover:underline">
                    Open dashboard
                  </Link>
                </span>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}

export default Landing
