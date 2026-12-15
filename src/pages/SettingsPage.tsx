import { Check, CircleAlert, Database, Download, FileJson, RotateCcw, Settings2, ShieldCheck, SlidersHorizontal } from 'lucide-react'
import { useMemo, useState } from 'react'

import { DecodeText } from '../components/DecodeText'
import { Badge, Button, ButtonLink, Card, Field, Input, Modal, Select, Switch, useToast } from '../components/ui'
import { DEFAULT_PREFERENCES, useDemoStore, type Preferences } from '../lib/demoStore'

const TABS = [
  { id: 'workspace', label: 'Workspace', icon: Settings2 },
  { id: 'analysis', label: 'Analysis defaults', icon: SlidersHorizontal },
  { id: 'data', label: 'Demo data', icon: Database },
] as const

type TabId = (typeof TABS)[number]['id']

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function SettingsPage() {
  const { preferences, savePreferences, resetDemo, exportState, storageAvailable, records, completedActions, updatedAt } =
    useDemoStore()
  const { push } = useToast()

  const [tab, setTab] = useState<TabId>('workspace')
  const [draft, setDraft] = useState<Preferences>(preferences)
  const [errors, setErrors] = useState<Partial<Record<keyof Preferences, string>>>({})
  const [resetOpen, setResetOpen] = useState(false)

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(preferences), [draft, preferences])

  const set = <K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const validate = () => {
    const next: Partial<Record<keyof Preferences, string>> = {}
    if (draft.workspaceName.trim().length < 2) next.workspaceName = 'Enter at least 2 characters.'
    if (!EMAIL_RE.test(draft.contactEmail.trim())) next.contactEmail = 'Enter a valid email address.'
    if (draft.reportFooter.trim().length < 10) next.reportFooter = 'Add at least 10 characters for the PDF footer.'
    if (draft.reportFooter.length > 220) next.reportFooter = 'Keep the footer under 220 characters.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const save = () => {
    if (!validate()) {
      push('Fix the highlighted fields before saving.', 'error')
      setTab('workspace')
      return
    }
    savePreferences({ ...draft, workspaceName: draft.workspaceName.trim(), contactEmail: draft.contactEmail.trim() })
    push('Workspace preferences saved to this browser.', 'success')
  }

  const discard = () => {
    setDraft(preferences)
    setErrors({})
    push('Unsaved changes discarded.', 'info')
  }

  const confirmReset = () => {
    resetDemo()
    setDraft(DEFAULT_PREFERENCES)
    setErrors({})
    setResetOpen(false)
    push('Demo data restored — records, preferences and progress reset.', 'success')
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="caps flex items-center gap-2 text-[8.5px] text-emerald">
            <span className="size-1 shrink-0 rounded-full bg-emerald shadow-[0_0_8px_var(--color-emerald)]" aria-hidden />
            Settings
          </p>
          <h1 className="display mt-2 text-[clamp(1.6rem,1.2rem+1.2vw,2.1rem)] text-cream">
            <DecodeText text="Workspace configuration" duration={950} speed={30} />
          </h1>
          <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-muted">
            Demo-only preferences for the reporting workspace. Saved changes persist in this browser through localStorage;
            nothing is sent to a server.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={storageAvailable ? 'good' : 'warn'} dot>
            {storageAvailable ? 'Local storage active' : 'Storage blocked'}
          </Badge>
          <Button size="sm" onClick={save} disabled={!dirty}>
            <Check className="size-3.5" /> Save changes
          </Button>
        </div>
      </div>

      <div role="tablist" aria-label="Settings sections" className="mb-4 flex flex-wrap gap-1 rounded-control border border-line bg-panel p-1">
        {TABS.map((item) => (
          <button
            key={item.id}
            role="tab"
            id={`settings-tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`settings-panel-${item.id}`}
            onClick={() => setTab(item.id)}
            onKeyDown={(event) => {
              const index = TABS.findIndex((entry) => entry.id === tab)
              if (event.key === 'ArrowRight') setTab(TABS[(index + 1) % TABS.length].id)
              if (event.key === 'ArrowLeft') setTab(TABS[(index + TABS.length - 1) % TABS.length].id)
            }}
            className={`inline-flex items-center gap-2 rounded-[7px] px-3 py-2 text-[11.5px] font-medium transition ${
              tab === item.id ? 'bg-forest text-white' : 'text-muted hover:bg-panel-2 hover:text-cream'
            }`}
          >
            <item.icon className="size-3.5" /> {item.label}
          </button>
        ))}
      </div>

      {tab === 'workspace' && (
        <div
          role="tabpanel"
          id="settings-panel-workspace"
          aria-labelledby="settings-tab-workspace"
          className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]"
        >
          <Card className="p-5">
            <p className="text-[13px] font-semibold text-cream">Exporter profile</p>
            <p className="mt-0.5 text-[10.5px] text-muted">
              Used on the report header and the workspace sidebar. Field validation runs before saving.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Workspace name">
                <Input
                  value={draft.workspaceName}
                  onChange={(event) => set('workspaceName', event.target.value)}
                  aria-invalid={errors.workspaceName ? true : undefined}
                />
                {errors.workspaceName && <p className="mt-1 text-[10px] text-danger">{errors.workspaceName}</p>}
              </Field>
              <Field label="Documentation email">
                <Input
                  type="email"
                  value={draft.contactEmail}
                  onChange={(event) => set('contactEmail', event.target.value)}
                  aria-invalid={errors.contactEmail ? true : undefined}
                />
                {errors.contactEmail && <p className="mt-1 text-[10px] text-danger">{errors.contactEmail}</p>}
              </Field>
              <Field label="Reporting currency" hint="Applied to new registry entries.">
                <Select
                  className="h-10 w-full"
                  value={draft.reportingCurrency}
                  onChange={(event) => set('reportingCurrency', event.target.value as Preferences['reportingCurrency'])}
                >
                  <option value="EUR">EUR — Euro</option>
                  <option value="USD">USD — US Dollar</option>
                  <option value="INR">INR — Indian Rupee</option>
                </Select>
              </Field>
              <Field label="Report footer" hint={`${draft.reportFooter.length}/220 characters`}>
                <Input
                  value={draft.reportFooter}
                  onChange={(event) => set('reportFooter', event.target.value)}
                  aria-invalid={errors.reportFooter ? true : undefined}
                />
                {errors.reportFooter && <p className="mt-1 text-[10px] text-danger">{errors.reportFooter}</p>}
              </Field>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
              <p className="text-[10px] text-faint">{dirty ? 'You have unsaved changes.' : `Last saved ${new Date(updatedAt).toLocaleString('en-IN')}.`}</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={discard} disabled={!dirty}>
                  Discard
                </Button>
                <Button size="sm" onClick={save} disabled={!dirty}>
                  <Check className="size-3.5" /> Save preferences
                </Button>
              </div>
            </div>
          </Card>

          <div className="space-y-4">
            <Card className="p-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-emerald-deep" />
                <p className="text-[12px] font-semibold text-cream">Demo mode</p>
              </div>
              <p className="mt-2 text-[10.5px] leading-relaxed text-muted">
                No account, API key or database is required. Document extraction, classification and regulatory
                references are curated sample data, labelled throughout the product. Do not enter real customer
                documents.
              </p>
              <ul className="mt-3 space-y-1.5 text-[10px] text-muted">
                {['No secrets in the browser bundle', 'No outbound calls to government portals', 'Reset restores the sample portfolio'].map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <Check className="mt-0.5 size-2.5 shrink-0 text-emerald-deep" /> {item}
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-5">
              <p className="text-[12px] font-semibold text-cream">Included in this build</p>
              <dl className="mt-2 space-y-1.5 text-[10.5px]">
                {[
                  ['Registry records', String(records.length)],
                  ['Corrective actions done', String(completedActions.length)],
                  ['Assistant scope', 'Curated demo knowledge base'],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between gap-3 border-b border-line/70 pb-1.5 last:border-0">
                    <dt className="text-muted">{label}</dt>
                    <dd className="text-right font-medium text-cream">{value}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          </div>
        </div>
      )}

      {tab === 'analysis' && (
        <div
          role="tabpanel"
          id="settings-panel-analysis"
          aria-labelledby="settings-tab-analysis"
          className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]"
        >
          <Card className="p-5">
            <p className="text-[13px] font-semibold text-cream">Analysis defaults</p>
            <p className="mt-0.5 text-[10.5px] text-muted">These toggles change the demo workflow behaviour, not the scoring rules.</p>
            <div className="mt-4 space-y-2">
              <Switch
                checked={draft.autoAnalyse}
                onChange={(value) => set('autoAnalyse', value)}
                label="Re-validate after a document upload"
                description="Runs the deterministic engine again as soon as a demo extraction profile is applied."
              />
              <Switch
                checked={draft.notifyCritical}
                onChange={(value) => set('notifyCritical', value)}
                label="Notify on critical findings"
                description="Shows a notification in the workspace when validation finds a critical issue."
              />
              <Switch
                checked={draft.includeIncentives}
                onChange={(value) => set('includeIncentives', value)}
                label="Include incentive screening in the report"
                description="Adds the RoDTEP and Duty Drawback screening section to the report preview."
              />
              <Switch
                checked={draft.compactTables}
                onChange={(value) => set('compactTables', value)}
                label="Compact registry tables"
                description="Tighter row spacing in the shipment registry for smaller screens."
              />
            </div>
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
              <p className="text-[10px] text-faint">Changes apply after saving.</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={discard} disabled={!dirty}>
                  Discard
                </Button>
                <Button size="sm" onClick={save} disabled={!dirty}>
                  Save preferences
                </Button>
              </div>
            </div>
          </Card>
          <Card className="p-5">
            <p className="text-[12px] font-semibold text-cream">Scoring rules are fixed</p>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted">
              The readiness score is a weighted penalty model defined in the shared engine: critical −34, high −22,
              medium −12, low −5 across documents, financial, compliance, classification and evidence.
            </p>
            <p className="mt-2 rounded-lg border border-gold/20 bg-gold-soft px-2.5 py-2 text-[9.5px] leading-relaxed text-gold">
              Preferences never change a finding, a score or the human-verification requirement.
            </p>
            <ButtonLink to="/app/risk" variant="outline" size="sm" className="mt-3 w-full">
              Review the risk engine
            </ButtonLink>
          </Card>
        </div>
      )}

      {tab === 'data' && (
        <div role="tabpanel" id="settings-panel-data" aria-labelledby="settings-tab-data" className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
          <Card className="p-5">
            <p className="text-[13px] font-semibold text-cream">Demo data controls</p>
            <p className="mt-0.5 text-[10.5px] text-muted">Everything in this workspace is synthetic and stored locally.</p>
            <dl className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                ['Records', String(records.length)],
                ['Actions completed', String(completedActions.length)],
                ['Saved at', new Date(updatedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })],
              ].map(([label, value]) => (
                <div key={label} className="rounded-control border border-line bg-panel-2 px-3 py-2.5">
                  <dt className="caps text-[7.5px] text-faint">{label}</dt>
                  <dd className="mt-0.5 text-[15px] font-medium text-cream">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={exportState} disabled={!storageAvailable}>
                <FileJson className="size-3.5" /> Export demo state
              </Button>
              <Button variant="outline" size="sm" onClick={() => setResetOpen(true)} className="text-danger">
                <RotateCcw className="size-3.5" /> Reset demo data
              </Button>
              <ButtonLink to="/app/shipments" variant="outline" size="sm">
                Open registry
              </ButtonLink>
            </div>
            <p className="mt-3 text-[9.5px] leading-relaxed text-faint">
              Export produces a JSON snapshot of the registry, preferences and completed actions. It contains sample data
              only and is downloaded directly from your browser.
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Database className="size-4 text-emerald-deep" />
              <p className="text-[12px] font-semibold text-cream">Storage status</p>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-[10.5px] text-muted">localStorage key</span>
              <code className="rounded bg-panel-2 px-1.5 py-0.5 text-[9.5px] text-cream">exportsentry.demo.v2</code>
            </div>
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="text-[10.5px] text-muted">Write access</span>
              <Badge tone={storageAvailable ? 'good' : 'warn'} dot>
                {storageAvailable ? 'Available' : 'Blocked by browser'}
              </Badge>
            </div>
            {!storageAvailable && (
              <p className="mt-3 flex gap-2 rounded-lg border border-gold/25 bg-gold-soft px-2.5 py-2 text-[9.5px] leading-relaxed text-gold">
                <CircleAlert className="mt-0.5 size-3 shrink-0" />
                Your browser blocked local storage. Changes stay for this session only.
              </p>
            )}
            <p className="mt-3 text-[9.5px] leading-relaxed text-faint">
              Clearing the key or using Reset restores the five seeded shipments and default preferences on the next load.
            </p>
            <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => push('Demo data is stored only in this browser. No account or server record exists.', 'info')}>
              <Download className="size-3.5" /> Where is my data?
            </Button>
          </Card>
        </div>
      )}

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset all demo data?"
        description="This restores the seeded portfolio and default preferences."
        width="max-w-md"
      >
        <div className="flex items-start gap-3 rounded-control border border-danger/20 bg-blocked/10 px-3 py-3">
          <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger" />
          <p className="text-[11px] leading-relaxed text-muted">
            Shipments you added, edits, deleted rows, preferences and completed corrective actions will be lost from this
            browser. The demo analysis and PDF remain available.
          </p>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => setResetOpen(false)}>
            Cancel
          </Button>
          <Button size="sm" className="bg-danger text-white hover:bg-blocked" onClick={confirmReset}>
            <RotateCcw className="size-3.5" /> Reset demo data
          </Button>
        </div>
      </Modal>
    </>
  )
}
