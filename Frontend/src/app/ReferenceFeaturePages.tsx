import { useMemo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  Flame,
  Gauge,
  History,
  PhoneCall,
  RotateCcw,
  Search,
  ShieldCheck,
  Siren,
  Sparkles,
  TriangleAlert,
  Zap,
} from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Localized, useI18n } from '@/i18n/I18nContext'
import {
  requestDemoReopening,
  requestDemoReview,
  setDemoRecurrenceDecision,
  setDemoVerification,
  useDemoWorkflow,
  type DemoReport,
} from '@/demo/demoWorkflow'

const lifecycle = ['Received', 'Human review', 'Action', 'Verification', 'Closed']

const statusStep: Record<DemoReport['status'], number> = {
  received: 0,
  'under-review': 1,
  'action-in-progress': 2,
  reopened: 2,
  verified: 4,
}

const statusLabel: Record<DemoReport['status'], string> = {
  received: 'Received',
  'under-review': 'Under review',
  'action-in-progress': 'Action in progress',
  reopened: 'Reopened',
  verified: 'Verified closed',
}

function ProgressTracker({ report }: { report: DemoReport }) {
  const active = statusStep[report.status]
  return (
    <ol className="reference-progress" aria-label={`Progress for ${report.reference}`}>
      {lifecycle.map((label, index) => (
        <li key={label} className={index <= active ? 'is-complete' : ''} aria-current={index === active ? 'step' : undefined}>
          <span>{index < active || report.status === 'verified' ? <CheckCircle2 size={14} /> : index + 1}</span>
          <small>{label}</small>
        </li>
      ))}
    </ol>
  )
}

export function MyReportsPage() {
  const { reports } = useDemoWorkflow()
  const { locale } = useI18n()
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const [reopenId, setReopenId] = useState('')
  const [reason, setReason] = useState('')
  const visible = reports.filter((report) =>
    `${report.reference} ${report.originalText}`.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <Localized>
    <section className="reference-feature-page">
      <PageHeader
        eyebrow="Worker portal"
        title="My reports"
        description="Only reports created in this worker session are shown. Protected reports are never exposed to another worker."
        actions={<Link className="reference-button-link" to="/worker/report">New report</Link>}
      />
      <label className="reference-search">
        <Search size={18} aria-hidden="true" />
        <span className="visually-hidden">Search by reference number</span>
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by reference number or description" />
      </label>
      {message && <p className="feature-confirmation" role="status"><CheckCircle2 size={17} />{message}</p>}
      <div className="reference-report-list">
        {visible.map((report) => (
          <article className="reference-report-card" key={report.reference}>
            <div className="reference-card-heading">
              <div><small>Report reference</small><h2>{report.reference}</h2></div>
              <StatusBadge label={statusLabel[report.status]} variant={report.status === 'reopened' ? 'destructive' : 'outline'} />
            </div>
            <p>{report.originalText || report.transcriptReview ? <span data-i18n-skip>{report.originalText || report.transcriptReview}</span> : 'Voice report submitted for human review.'}</p>
            <dl className="reference-meta-grid">
              <div><dt>Submitted</dt><dd>{new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(report.createdAt))}</dd></div>
              <div><dt>Type</dt><dd>{report.type}</dd></div>
              <div><dt>Asset</dt><dd>{report.machineAssetId || 'Not provided'}</dd></div>
              <div><dt>Privacy</dt><dd>{report.protectedReportingRequested ? 'Protected requested' : 'Standard'}</dd></div>
            </dl>
            <ProgressTracker report={report} />
            <div className="feature-actions">
              {report.status === 'received' && (
                <Button type="button" variant="outline" onClick={() => {
                  requestDemoReview(report.reference)
                  setMessage(`Human review requested for ${report.reference}.`)
                }}>Request review</Button>
              )}
              {(report.status === 'verified' || report.status === 'action-in-progress') && (
                <Button type="button" variant="outline" onClick={() => setReopenId(report.reference)}><RotateCcw size={15} />Request reopening</Button>
              )}
              <Link className="reference-text-link" to={`/worker/track?reference=${encodeURIComponent(report.reference)}`}>Track status <ChevronRight size={15} /></Link>
            </div>
            {reopenId === report.reference && (
              <form className="reference-inline-form" onSubmit={(event) => {
                event.preventDefault()
                requestDemoReopening(report.reference, reason.trim())
                setMessage(`Reopening request recorded for ${report.reference}.`)
                setReason('')
                setReopenId('')
              }}>
                <label htmlFor={`reopen-${report.reference}`}>Why does this hazard still need attention?</label>
                <Textarea id={`reopen-${report.reference}`} required value={reason} onChange={(event) => setReason(event.target.value)} />
                <Button type="submit" size="sm">Send request</Button>
              </form>
            )}
          </article>
        ))}
        {!visible.length && (
          <div className="reference-empty-state">
            <ClipboardCheck size={36} />
            <h2>{reports.length ? 'No reports match this search' : 'No reports yet'}</h2>
            <p>Submit a hazard, incident, or near-miss report and it will appear here.</p>
            <Link className="reference-button-link" to="/worker/report">Create a report</Link>
          </div>
        )}
      </div>
    </section>
    </Localized>
  )
}

export function EmergencyPage() {
  const guidance = [
    { icon: <Flame />, title: 'Fire or smoke', text: 'Raise the alarm, leave by the nearest safe exit, stay low in smoke, and never use a lift.' },
    { icon: <Zap />, title: 'Electric shock', text: 'Do not touch the person while power may be live. Isolate electricity only if trained and it is safe.' },
    { icon: <TriangleAlert />, title: 'Chemical leak', text: 'Move upwind, avoid contact, warn nearby workers, and follow the factory spill and evacuation plan.' },
  ]
  return (
    <Localized>
    <section className="reference-feature-page emergency-page">
      <PageHeader eyebrow="Worker safety" title="Emergency" description="Immediate safety actions are separate from reporting and AI review." />
      <div className="emergency-hero-card">
        <Siren size={42} />
        <div><h2>Are you in immediate danger?</h2><p>Move away from danger if you can. Alert people nearby and follow the factory emergency plan.</p></div>
        <a className="emergency-call-button" href="tel:999"><PhoneCall size={23} />Call 999</a>
      </div>
      <p className="emergency-disclaimer"><AlertTriangle size={17} />Calling 999 starts a phone call on supported devices. Submitting a ShromikShield report does not contact emergency services.</p>
      <div className="emergency-guidance-grid">
        {guidance.map((item) => <article key={item.title}><span>{item.icon}</span><h2>{item.title}</h2><p>{item.text}</p></article>)}
      </div>
      <div className="emergency-report-link">
        <div><strong>Once you are safe</strong><p>Record what happened and mark it as an immediate danger for priority human review.</p></div>
        <Link className="reference-button-link" to="/worker/report?immediate=1">Report immediate danger</Link>
      </div>
    </section>
    </Localized>
  )
}

type RiskIncident = { id: string; description: string; severity: number; frequency: number; duration: number; exposure: number | null; danger: boolean }

const riskSeeds: RiskIncident[] = [
  { id: 'CASE-2026-024', description: 'Machine guard remains loose after maintenance', severity: 82, frequency: 64, duration: 48, exposure: 72, danger: false },
  { id: 'SS-2026-E04', description: 'Repeated overheating at electrical panel E-04', severity: 90, frequency: 78, duration: 55, exposure: null, danger: true },
  { id: 'SS-2026-EXIT', description: 'Cartons restrict an emergency exit route', severity: 68, frequency: 46, duration: 62, exposure: 58, danger: false },
]

function riskScore(incident: RiskIncident) {
  return Math.round(incident.severity * .4 + incident.frequency * .25 + incident.duration * .2 + (incident.exposure ?? 50) * .15)
}

export function RiskPulsePage() {
  const { formatNumber } = useI18n()
  const [incidents, setIncidents] = useState(riskSeeds)
  const [selectedId, setSelectedId] = useState(riskSeeds[0].id)
  const current = incidents.find((item) => item.id === selectedId) ?? incidents[0]
  const score = current.danger ? Math.max(85, riskScore(current)) : riskScore(current)
  const level = score >= 70 ? 'High' : score >= 40 ? 'Medium' : 'Low'
  const update = (field: keyof Pick<RiskIncident, 'severity' | 'frequency' | 'duration' | 'exposure'>, value: number) => {
    setIncidents((items) => items.map((item) => item.id === current.id ? { ...item, [field]: value } : item))
  }
  return (
    <Localized>
    <section className="reference-feature-page">
      <PageHeader eyebrow="Explainable prioritization" title="RiskPulse" description="A review aid based on four visible factors. Safety officers retain the decision." />
      <div className="riskpulse-layout">
        <aside className="risk-incident-list" aria-label="Incident list">
          <h2>Select incident</h2>
          {incidents.map((incident) => <button key={incident.id} className={incident.id === current.id ? 'is-active' : ''} onClick={() => setSelectedId(incident.id)}><strong>{incident.id}</strong><span>{incident.description}</span></button>)}
        </aside>
        <article className="risk-gauge-card">
          <Gauge size={26} />
          <h2>Suggested priority</h2>
          <div className="risk-gauge" style={{ '--risk-score': score } as CSSProperties}>
            <span><strong>{formatNumber(score)}</strong><small>/{formatNumber(100)}</small></span>
          </div>
          <StatusBadge label={`${level} priority`} variant={level === 'High' ? 'destructive' : 'outline'} />
          <svg viewBox="0 0 320 54" className="heartbeat-line" role="img" aria-label="Animated risk pulse"><path d="M0 28H70l18-20 18 40 22-30 14 10H320" pathLength="100" /></svg>
          <p>{current.exposure == null ? 'Exposure is unknown and is treated as a middle value—not zero. Confirm it on site.' : 'The score is calculated from the factors shown beside this gauge.'}</p>
          <Button variant="destructive" onClick={() => setIncidents((items) => items.map((item) => item.id === current.id ? { ...item, danger: true } : item))}><Siren size={16} />Escalate to immediate review</Button>
        </article>
        <article className="risk-controls-card">
          <h2>Risk factors</h2>
          {([
            ['severity', 'Severity'],
            ['frequency', 'Frequency'],
            ['duration', 'Unresolved duration'],
            ['exposure', 'Worker exposure'],
          ] as const).map(([field, label]) => (
            <label key={field}>{label}<span>{current[field] == null ? 'Unknown' : formatNumber(current[field])}</span><input type="range" min="0" max="100" value={current[field] ?? 50} onChange={(event) => update(field, Number(event.target.value))} /></label>
          ))}
          <p className="feature-note"><Sparkles size={16} />Simulated, explainable priority suggestion. It does not replace site inspection or human judgment.</p>
        </article>
      </div>
    </section>
    </Localized>
  )
}

export function RecurrenceGuardPage() {
  const workflow = useDemoWorkflow()
  const [message, setMessage] = useState('')
  const timeline = [
    ['05 Oct 2026', 'Cutter C-02 guard came off', 'Verified closed'],
    ['27 Nov 2026', 'Blade guard reported loose on C-02', 'Action assigned'],
    ['02 Dec 2026', 'Guard still moves after maintenance', 'Possible recurrence'],
  ]
  const decide = (decision: 'confirmed' | 'rejected') => {
    setDemoRecurrenceDecision(decision)
    setMessage(decision === 'confirmed' ? 'Recurrence confirmed for investigation.' : 'Suggestion rejected; the evidence remains in the audit trail.')
  }
  return (
    <Localized>
    <section className="reference-feature-page">
      <PageHeader eyebrow="Pattern review" title="RecurrenceGuard" description="Compare a returning hazard with prior cases before a human decides whether it has recurred." />
      {message && <p className="feature-confirmation" role="status"><CheckCircle2 size={17} />{message}</p>}
      <div className="recurrence-layout">
        <article className="recurrence-summary-card">
          <History size={29} /><StatusBadge label={workflow.recurrenceDecision === 'pending' ? 'Human review required' : workflow.recurrenceDecision} />
          <h2>Possible recurrence at machine C-02</h2>
          <p>Similar asset, location, and guard failure were found in a previously verified case. Similarity is evidence for review, not proof of recurrence.</p>
          <dl><div><dt>Supporting signals</dt><dd>Same asset · same department · similar failure</dd></div><div><dt>Unknown</dt><dd>Whether the earlier repair failed or this is a new cause</dd></div></dl>
          <div className="feature-actions"><Button onClick={() => decide('confirmed')}>Confirm for investigation</Button><Button variant="outline" onClick={() => decide('rejected')}>Reject suggestion</Button></div>
        </article>
        <ol className="recurrence-timeline">
          {timeline.map(([date, title, status], index) => <li key={date}><span>{index + 1}</span><div><time>{date}</time><h3>{title}</h3><small>{status}</small></div></li>)}
        </ol>
      </div>
    </section>
    </Localized>
  )
}

export function ShieldVerifyPage() {
  const { formatNumber } = useI18n()
  const { caseState, reports } = useDemoWorkflow()
  const [note, setNote] = useState(caseState.verificationNote)
  const [checks, setChecks] = useState({ action: false, evidence: false, authority: false })
  const [message, setMessage] = useState('')
  const ready = caseState.actionStatus === 'completed' && Boolean(caseState.remediationEvidenceName)
  const allChecked = Object.values(checks).every(Boolean)
  const progress = caseState.verificationDecision === 'verified' ? 100 : ready ? 72 : caseState.remediationEvidenceName ? 52 : 28
  const decide = (decision: 'verified' | 'reopened') => {
    try {
      setDemoVerification(decision, note.trim())
      setMessage(decision === 'verified' ? 'Closure verified and synchronized with worker report status.' : 'Evidence returned and the case reopened for correction.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Verification could not be saved.')
    }
  }
  return (
    <Localized>
    <section className="reference-feature-page">
      <PageHeader eyebrow="Authorized verification" title="ShieldVerify" description="Action completion and verified closure remain separate states." />
      {message && <p className="feature-confirmation" role="status"><CheckCircle2 size={17} />{message}</p>}
      <div className="verify-layout">
        <aside className="verification-case-list"><h2>Verification cases</h2><button className="is-active"><strong>CASE-2026-024</strong><span>{ready ? 'Ready for verification' : 'Evidence pending'}</span></button>{reports.filter((report) => report.status === 'action-in-progress').map((report) => <button key={report.reference}><strong>{report.reference}</strong><span>Action in progress</span></button>)}</aside>
        <article className="verification-card">
          <div className="reference-card-heading"><div><small>Selected case</small><h2>CASE-2026-024</h2></div><StatusBadge label={caseState.verificationDecision} /></div>
          <div className="verification-progress"><span style={{ width: `${progress}%` }} /><strong>{formatNumber(progress)}%</strong></div>
          <dl className="reference-meta-grid"><div><dt>Corrective action</dt><dd>{caseState.actionDescription}</dd></div><div><dt>Action status</dt><dd>{caseState.actionStatus}</dd></div><div><dt>Evidence</dt><dd>{caseState.remediationEvidenceName || 'Not submitted'}</dd></div><div><dt>Verifier</dt><dd>{caseState.verifier}</dd></div></dl>
          {caseState.workerReopeningRequest && <div className="worker-request-alert"><RotateCcw size={18} /><div><strong>Worker reopening request</strong><p>{caseState.workerReopeningRequest.reason}</p></div></div>}
          <label>Inspection notes<Textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Record what was inspected and how the fix was verified." /></label>
          <div className="verification-checks">
            {([
              ['action', 'Corrective action completion reviewed'],
              ['evidence', 'Remediation evidence reviewed'],
              ['authority', 'I am acting as an authorized verifier in this demo'],
            ] as const).map(([key, label]) => <label key={key}><input type="checkbox" checked={checks[key]} onChange={(event) => setChecks({ ...checks, [key]: event.target.checked })} />{label}</label>)}
          </div>
          <div className="feature-actions"><Button disabled={!ready || !allChecked || !note.trim()} onClick={() => decide('verified')}><ShieldCheck size={16} />Verify and close</Button><Button variant="outline" onClick={() => decide('reopened')}>Return evidence for correction</Button></div>
          {!ready && <p className="feature-note"><Clock3 size={16} />The corrective action must be completed and remediation evidence submitted before verified closure.</p>}
        </article>
      </div>
    </section>
    </Localized>
  )
}

export function AllIncidentsPage() {
  const { reports } = useDemoWorkflow()
  const { locale } = useI18n()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const items = useMemo(() => reports.filter((report) => {
    const matchesQuery = `${report.reference} ${report.originalText} ${report.machineAssetId ?? ''}`.toLowerCase().includes(query.toLowerCase())
    return matchesQuery && (status === 'all' || report.status === status)
  }), [query, reports, status])
  return (
    <Localized>
    <section className="reference-feature-page">
      <PageHeader eyebrow="Safety officer" title="All incidents" description="Search and filter the shared demo report store. Protected identity is not displayed." />
      <div className="incident-filters"><label><Search size={17} /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reference, description, or asset" /></label><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option>{Object.keys(statusLabel).map((key) => <option key={key} value={key}>{statusLabel[key as DemoReport['status']]}</option>)}</select></div>
      <div className="incident-table-wrap"><table className="incident-table"><thead><tr><th>Reference</th><th>Report</th><th>Location / asset</th><th>Submitted</th><th>Status</th></tr></thead><tbody>{items.map((report) => <tr key={report.reference}><td><strong>{report.reference}</strong>{report.protectedReportingRequested && <small>Protected</small>}</td><td>{report.originalText ? <span data-i18n-skip>{report.originalText}</span> : 'Voice report'}</td><td>{report.location?.department || 'Not provided'}<small>{report.machineAssetId || 'No asset ID'}</small></td><td>{new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(report.createdAt))}</td><td><StatusBadge label={statusLabel[report.status]} /></td></tr>)}</tbody></table>{!items.length && <div className="reference-empty-state"><Search size={32} /><h2>No incidents match</h2><p>New worker reports will appear here from the existing shared demo service.</p></div>}</div>
    </section>
    </Localized>
  )
}
