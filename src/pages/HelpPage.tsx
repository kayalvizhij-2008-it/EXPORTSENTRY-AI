import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleAlert,
  Command,
  FileText,
  LifeBuoy,
  Send,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from 'lucide-react'
import { useState } from 'react'

import { DecodeText } from '../components/DecodeText'
import { Badge, Button, ButtonLink, Card, Spinner, useToast } from '../components/ui'
import { askAssistant } from '../lib/api'
import type { AssistantAnswer } from '../shared/engine'

const QUICK_START = [
  {
    step: '01',
    title: 'Start at the dashboard',
    body: 'Read the portfolio KPIs, the readiness trend and the open findings before opening the demo shipment.',
    to: '/app',
    label: 'Open dashboard',
  },
  {
    step: '02',
    title: 'Run the shipment analysis',
    body: 'EXP-2026-0142 compares an invoice for 1,000 m with a packing list for 950 m and explains all eight findings.',
    to: '/app/shipment',
    label: 'Open shipment analysis',
  },
  {
    step: '03',
    title: 'Trace the evidence',
    body: 'Each finding shows both source values, the page, the extraction confidence and the rule behind it.',
    to: '/app/documents',
    label: 'Inspect documents',
  },
  {
    step: '04',
    title: 'Check destination rules',
    body: 'The India → Germany radar lists eight requirements with official links and a verification date.',
    to: '/app/compliance',
    label: 'Open compliance radar',
  },
  {
    step: '05',
    title: 'Download the report',
    body: 'The server generates a five-page PDF from the same deterministic analysis shown on screen.',
    to: '/app/report',
    label: 'Open export report',
  },
]

const ARCHITECTURE = [
  {
    layer: 'Client',
    stack: 'React 19 · React Router · Tailwind CSS v4',
    detail: 'Landing page and workspace shell with client-side routing, responsive layouts and accessible controls.',
  },
  {
    layer: 'API',
    stack: 'Cloudflare Worker · Hono',
    detail: 'JSON endpoints for validation, extraction profiles, HS ranking, compliance and the PDF report.',
  },
  {
    layer: 'Engine',
    stack: 'TypeScript · shared module',
    detail: 'One deterministic rule engine imported by both the Worker and the browser, so UI and API cannot disagree.',
  },
  {
    layer: 'Artifacts',
    stack: 'Dependency-free PDF 1.4 writer',
    detail: 'The worker writes the report bytes directly — no external PDF service and no API key at runtime.',
  },
]

const FAQ = [
  {
    q: 'Is this connected to customs or DGFT?',
    a: 'No. Every compliance and incentive record links to the official source so a human can verify it, but this build never calls a government system. It is not a customs filing, licence or ruling.',
  },
  {
    q: 'Does the upload run OCR?',
    a: 'No OCR or document AI runs. Uploading applies a curated demo extraction profile to the file you choose, and the interface labels the result as a demo profile.',
  },
  {
    q: 'How is the readiness score calculated?',
    a: 'A weighted penalty model in the shared engine: critical −34, high −22, medium −12, low −5, rolled into five dimensions. Every score carries its reasons and is recomputable from the documents.',
  },
  {
    q: 'Where is my data stored?',
    a: 'Registrations you add, edits and preferences live only in this browser via localStorage. Nothing is uploaded or shared, and Reset demo data restores the seeded records.',
  },
  {
    q: 'What is real and what is simulated?',
    a: 'Real: the comparison logic, scoring, PDF generation, registry persistence and navigation. Simulated: document extraction, tariff candidates, regulatory references and incentive rates — labelled throughout.',
  },
]

const SHORTCUTS = [
  ['Ctrl / ⌘ + K', 'Open global search'],
  ['/', 'Open global search'],
  ['Esc', 'Close the active dialog or menu'],
  ['← / →', 'Move between settings tabs'],
]

export function HelpPage() {
  const { push } = useToast()
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState<AssistantAnswer | null>(null)
  const [loading, setLoading] = useState(false)

  const ask = async (asked = question) => {
    const trimmed = asked.trim()
    if (trimmed.length < 6) {
      push('Ask a longer question.', 'error')
      return
    }
    setQuestion(trimmed)
    setLoading(true)
    try {
      const result = await askAssistant(trimmed)
      setAnswer(result)
    } catch (error) {
      push(error instanceof Error ? error.message : 'The assistant could not answer.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="caps flex items-center gap-2 text-[8.5px] text-emerald">
            <span className="size-1 shrink-0 rounded-full bg-emerald shadow-[0_0_8px_var(--color-emerald)]" aria-hidden />
            Help &amp; documentation
          </p>
          <h1 className="display mt-2 text-[clamp(1.6rem,1.2rem+1.2vw,2.1rem)] text-cream">
            <DecodeText text="Run the demo in three minutes" duration={950} speed={30} />
          </h1>
          <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-muted">
            A guided walkthrough, the architecture, an honest account of where AI fits, and a curated assistant that
            answers from a bundled knowledge base.
          </p>
        </div>
        <Badge tone="gold" dot>Demo build · synthetic data</Badge>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <Card className="p-5">
          <div className="flex items-center gap-2">
            <BookOpen className="size-4 text-emerald-deep" />
            <p className="text-[13px] font-semibold text-cream">Guided walkthrough</p>
          </div>
          <ol className="mt-4 space-y-3">
            {QUICK_START.map((item) => (
              <li key={item.step} className="flex items-start gap-3">
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-emerald-soft text-[10px] font-semibold text-emerald-deep">
                  {item.step}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11.5px] font-semibold text-cream">{item.title}</p>
                  <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">{item.body}</p>
                  <ButtonLink to={item.to} variant="ghost" size="sm" className="mt-1 h-7 px-0 text-emerald-deep hover:bg-transparent">
                    {item.label} <ArrowRight className="size-3" />
                  </ButtonLink>
                </div>
              </li>
            ))}
          </ol>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <p className="text-[12px] font-semibold text-cream">Keyboard shortcuts</p>
            <dl className="mt-3 space-y-2">
              {SHORTCUTS.map(([keys, label]) => (
                <div key={keys} className="flex items-center justify-between gap-3 border-b border-line/70 pb-1.5 last:border-0">
                  <dt className="text-[10.5px] text-muted">{label}</dt>
                  <dd>
                    <kbd className="rounded border border-line bg-panel-2 px-1.5 py-0.5 text-[9.5px] font-medium text-cream">{keys}</kbd>
                  </dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <LifeBuoy className="size-4 text-emerald-deep" />
              <p className="text-[12px] font-semibold text-cream">This is a demo, not advice</p>
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-muted">
              Nothing here is customs clearance, a tariff ruling, a licence or a sanctioned incentive. Always verify the
              linked official source and obtain a licensed broker or consultant opinion before filing.
            </p>
          </Card>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="p-5">
          <p className="text-[13px] font-semibold text-cream">How the product is built</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {ARCHITECTURE.map((item) => (
              <div key={item.layer} className="rounded-control border border-line bg-panel-2 p-3">
                <p className="caps text-[7.5px] text-emerald-deep">{item.layer}</p>
                <p className="mt-1 text-[11px] font-medium text-cream">{item.stack}</p>
                <p className="mt-1 text-[9.5px] leading-relaxed text-muted">{item.detail}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[9.5px] text-faint">
            {['Documents', 'Normalise', 'Compare', 'Score', 'Report'].map((step, index) => (
              <span key={step} className="flex items-center gap-2">
                <span className="rounded-full border border-line bg-panel px-2 py-0.5 font-medium text-muted">{step}</span>
                {index < 4 && <ChevronRight className="size-3" />}
              </span>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-gold" />
            <p className="text-[12px] font-semibold text-cream">Where AI fits — and where it does not</p>
          </div>
          <p className="mt-2 text-[10.5px] leading-relaxed text-muted">
            The intelligence in this demo is deterministic: explicit rules, a curated tariff library and a hand-written
            knowledge base. There is no model call at runtime.
          </p>
          <div className="mt-3 space-y-2">
            <div className="rounded-lg border border-emerald/20 bg-emerald-soft/60 px-2.5 py-2">
              <p className="text-[9.5px] font-semibold text-emerald-deep">In production, AI would handle</p>
              <p className="mt-0.5 text-[9.5px] leading-relaxed text-muted">Field extraction from scanned documents, product description normalisation and candidate ranking — always with a confidence score and human review.</p>
            </div>
            <div className="rounded-lg border border-gold/20 bg-gold-soft px-2.5 py-2">
              <p className="text-[9.5px] font-semibold text-gold">This build instead</p>
              <p className="mt-0.5 text-[9.5px] leading-relaxed text-muted">Applies curated extraction profiles and labels every simulated value. No accuracy claim is made for a model that is not running.</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[13px] font-semibold text-cream">Ask the demo assistant</p>
            <p className="mt-0.5 text-[10.5px] text-muted">Answers come from a curated knowledge base served by the Worker. No LLM is connected.</p>
          </div>
          <Badge tone="neutral">Deterministic answers</Badge>
        </div>
        <form
          className="mt-3 flex flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            void ask()
          }}
        >
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="e.g. Why is the quantity mismatch critical?"
            aria-label="Ask the demo assistant"
            className="h-10 min-w-[220px] flex-1 rounded-control border border-line bg-panel px-3 text-[12.5px] text-ink placeholder:text-faint focus:border-emerald/50 focus:ring-2 focus:ring-emerald/10 focus:outline-none"
          />
          <Button type="submit" size="md" loading={loading}>
            <Send className="size-3.5" /> Ask
          </Button>
        </form>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {['What is the quantity mismatch?', 'Which HS code should I use?', 'What does RoDTEP need?', 'Why is the EORI missing?'].map((prompt) => (
            <button
              key={prompt}
              onClick={() => void ask(prompt)}
              className="rounded-full border border-line bg-panel-2 px-2.5 py-1 text-[10px] text-muted transition hover:border-emerald/40 hover:text-cream"
            >
              {prompt}
            </button>
          ))}
        </div>

        {loading && <div className="mt-4 border-t border-line pt-3"><Spinner label="Searching the demo knowledge base…" /></div>}

        {answer && !loading && (
          <div className="mt-4 rounded-control border border-line bg-panel-2 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="caps text-[7.5px] text-emerald-deep">Demo assistant · {answer.matched}</p>
              <Badge tone={answer.confidence >= 0.7 ? 'good' : 'warn'}>{Math.round(answer.confidence * 100)}% confidence</Badge>
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-ink">{answer.answer}</p>
            {answer.citations.length > 0 && (
              <ul className="mt-2 space-y-1">
                {answer.citations.map((citation) => (
                  <li key={citation.url}>
                    <a href={citation.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[9.5px] font-medium text-emerald-deep hover:underline">
                      {citation.label} · {citation.date} <ArrowUpRight className="size-2.5" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 flex gap-1.5 rounded-lg bg-panel px-2.5 py-2 text-[9px] leading-relaxed text-faint">
              <TriangleAlert className="mt-0.5 size-2.5 shrink-0" /> {answer.disclaimer}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {answer.followUps.map((followUp) => (
                <button
                  key={followUp}
                  onClick={() => void ask(followUp)}
                  className="rounded-full border border-line bg-panel px-2.5 py-1 text-[10px] text-muted transition hover:border-emerald/40 hover:text-cream"
                >
                  {followUp}
                </button>
              ))}
            </div>
          </div>
        )}
      </Card>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-5">
          <p className="text-[13px] font-semibold text-cream">Frequently asked</p>
          <div className="mt-3 divide-y divide-line">
            {FAQ.map((item) => (
              <details key={item.q} className="group py-2.5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[11px] font-medium text-cream">
                  {item.q}
                  <ChevronRight className="size-3.5 shrink-0 text-faint transition group-open:rotate-90" />
                </summary>
                <p className="mt-1.5 text-[10px] leading-relaxed text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-emerald-deep" />
              <p className="text-[12px] font-semibold text-cream">Demo credentials</p>
            </div>
            <p className="mt-2 text-[10.5px] leading-relaxed text-muted">
              None required. There is no login in this build — open the dashboard directly. Every visitor sees the same
              synthetic workspace.
            </p>
          </Card>
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Command className="size-4 text-emerald-deep" />
              <p className="text-[12px] font-semibold text-cream">Known limits</p>
            </div>
            <ul className="mt-2 space-y-1.5">
              {[
                'No OCR, LLM or live regulatory feed',
                'No customs filing or clearance output',
                'Registry data is browser-local only',
                'Only EXP-2026-0142 has a full document set',
              ].map((limit) => (
                <li key={limit} className="flex items-start gap-1.5 text-[10px] text-muted">
                  <CircleAlert className="mt-0.5 size-2.5 shrink-0 text-gold" /> {limit}
                </li>
              ))}
            </ul>
            <ButtonLink to="/app/settings" variant="outline" size="sm" className="mt-3 w-full">
              <FileText className="size-3.5" /> Open settings
            </ButtonLink>
          </Card>
          <div className="rounded-card border border-line bg-panel p-4 text-[9.5px] leading-relaxed text-faint">
            Built by Team IMPACTMINDS — Kayalvizhi J (lead), Harini S, Yashaswini M, Aarthi L — for BUILD 2036 · TiE Global
            Summit 2026. <span className="inline-flex items-center gap-1 text-emerald-deep"><Check className="size-2.5" /> Demo data, honestly labelled.</span>
          </div>
        </div>
      </div>
    </>
  )
}
