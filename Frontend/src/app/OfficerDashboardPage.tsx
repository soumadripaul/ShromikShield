import { AlertTriangle, ArrowRight, CheckCircle2, CircleX, Clock3, Link2, Repeat2, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { MetricCard } from '@/components/shared/MetricCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { PriorityLabel } from '@/components/shared/PriorityLabel'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useDemoWorkflow, setDemoRecurrenceDecision } from '@/demo/demoWorkflow'
import { usePreviewRole } from './roleContext'
import { Localized, useI18n } from '@/i18n/I18nContext'
import './RouteGroups.css'

type QueueItem = {
  reference: string
  title: string
  area: string
  status: string
  priority: string
  priorityExplanation: string
  category: string
  reported: string
  originalText?: string
  originalAudio?: string | null
  photoEvidence?: string | null
}

const priorityQueue: QueueItem[] = [
  {
    reference: 'REP-2026-0118',
    title: 'Loose machine guard',
    area: 'Sewing floor · Line 2',
    status: 'Needs human review',
    priority: 'High priority',
    priorityExplanation: 'Recent report · Machinery hazard',
    category: 'H04 · Machinery hazards',
    reported: '02 Dec 2026',
  },
  {
    reference: 'REP-2026-0121',
    title: 'Smoke near chemical cabinet',
    area: 'Dyeing section · Storage',
    status: 'Open',
    priority: 'Immediate danger reported',
    priorityExplanation: 'Officer investigation required',
    category: 'H05 · Chemical hazards',
    reported: '04 Dec 2026',
  },
  {
    reference: 'REP-2026-0126',
    title: 'Repeated floor spill',
    area: 'Finishing floor · Exit 3',
    status: 'Recurring pattern',
    priority: 'Medium priority',
    priorityExplanation: 'Potential recurrence · Human review',
    category: 'H07 · Environmental hazards',
    reported: '03 Dec 2026',
  },
]

export function OfficerDashboardPage() {
  const { locale } = useI18n()
  const navigate = useNavigate()
  const workflow = useDemoWorkflow()
  const currentRole = usePreviewRole()
  const canDecide = currentRole === 'officer' || currentRole === 'admin'
  const [query, setQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('All priorities')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [selectedReference, setSelectedReference] = useState<string | null>(null)
  const [priorityOverride, setPriorityOverride] = useState('No override')
  const [overrideSaved, setOverrideSaved] = useState(false)

  const queueItems = useMemo<QueueItem[]>(() => {
    const latestReport = workflow.reports[0]
    if (!latestReport) return priorityQueue
    return [
      {
        reference: latestReport.reference,
        title: latestReport.originalText || 'Voice report awaiting transcript review',
        area: latestReport.location
          ? `${latestReport.location.department} · ${latestReport.location.floor}`
          : 'Location not provided',
        status: latestReport.status === 'reopened' ? 'Worker reopening request' : 'Needs human review',
        priority: 'Priority pending review',
        priorityExplanation: 'New worker report · Missing exposure details',
        category: 'AI suggestion unavailable · Officer classification required',
        reported: new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(latestReport.createdAt)),
        originalText: latestReport.originalText,
        originalAudio: latestReport.originalAudio?.name ?? null,
        photoEvidence: latestReport.photoEvidence?.name ?? null,
      },
      ...priorityQueue,
    ]
  }, [locale, workflow.reports])

  const filteredQueue = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return queueItems.filter((item) => {
      const matchesQuery =
        !normalizedQuery ||
        [item.reference, item.title, item.area, item.category]
          .some((value) => value.toLowerCase().includes(normalizedQuery))
      const matchesPriority =
        priorityFilter === 'All priorities' || item.priority === priorityFilter
      const matchesStatus =
        statusFilter === 'All statuses' || item.status === statusFilter
      return matchesQuery && matchesPriority && matchesStatus
    })
  }, [query, priorityFilter, statusFilter, queueItems])

  const selectedItem = queueItems.find((item) => item.reference === selectedReference) ?? null

  return (
    <Localized>
    <section className="officer-dashboard" aria-labelledby="officer-dashboard-title">
      <PageHeader
        eyebrow="Operations"
        title="Safety officer dashboard"
        titleId="officer-dashboard-title"
        description="Dhaka RMG Facility · Unit A · Reporting period: 1–4 Dec 2026"
        actions={
          <Button variant="outline" onClick={() => navigate('/operations/hazard-link')}>
            Review HazardLink <ArrowRight aria-hidden="true" />
          </Button>
        }
      />

      <div className="officer-metrics" aria-label="Workload metrics for the active reporting period">
        <MetricCard label="Total reports" value={String(43 + workflow.reports.length)} period="1–4 Dec 2026" scope="Dhaka Unit A" />
        <MetricCard label="Unresolved" value={String(12 + workflow.reports.filter((report) => report.status !== 'verified').length)} period="As of 4 Dec" scope="Active queue" />
        <MetricCard label="Needs priority review" value={String(5 + workflow.reports.filter((report) => report.status === 'received' || report.status === 'reopened').length)} period="As of 4 Dec" scope="Human review" />
        <MetricCard label="Overdue actions" value="3" period="As of 4 Dec" scope="Past due date" />
      </div>

      <div className="officer-content-grid">
        <Card className="officer-queue-card">
          <CardHeader>
            <CardTitle>Priority queue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="queue-filter-row">
              <div className="queue-search">
                <Search aria-hidden="true" />
                <Input
                  aria-label="Search priority queue"
                  placeholder="Search reference, area, or hazard"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <label>
                Priority
                <select
                  value={priorityFilter}
                  onChange={(event) => setPriorityFilter(event.target.value)}
                >
                  <option>All priorities</option>
                  <option>High priority</option>
                  <option>Immediate danger reported</option>
                  <option>Medium priority</option>
                </select>
              </label>
              <label>
                Status
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <option>All statuses</option>
                  <option>Needs human review</option>
                  <option>Open</option>
                  <option>Recurring pattern</option>
                </select>
              </label>
            </div>
            <div className="officer-queue">
              {filteredQueue.map((item) => (
                <article className="queue-item" key={item.reference}>
                  <div className="queue-item-main">
                    <div className="queue-item-heading">
                      <strong>{item.title}</strong>
                      <StatusBadge label={item.status} variant="secondary" />
                    </div>
                    <p>{item.reference} · {item.area}</p>
                    <PriorityLabel label={item.priority} explanation={item.priorityExplanation} />
                  </div>
                  {item.reference === 'REP-2026-0118' ? (
                    <Button variant="outline" size="sm" onClick={() => navigate('/operations/cases/CASE-2026-024')}>
                      Open case
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      aria-expanded={selectedReference === item.reference}
                      onClick={() => setSelectedReference(
                        selectedReference === item.reference ? null : item.reference
                      )}
                    >
                      {selectedReference === item.reference ? 'Hide details' : 'Inspect report'}
                    </Button>
                  )}
                </article>
              ))}
              {filteredQueue.length === 0 && (
                <div className="queue-empty" role="status">
                  <strong>No matching reports</strong>
                  <p>Adjust your search or filters to view other reports in this period.</p>
                </div>
              )}
            </div>
            {selectedItem && (
              <div className="queue-preview" role="region" aria-label={`Preview for ${selectedItem.reference}`}>
                <div>
                  <strong>{selectedItem.reference}</strong>
                  <StatusBadge label={selectedItem.status} variant="secondary" />
                </div>
                <p>{selectedItem.category}</p>
                <p>{selectedItem.title} · reported {selectedItem.reported}</p>
                <div className="officer-evidence-preview">
                  <div>
                    <strong>Original worker submission</strong>
                    <p data-i18n-skip>{selectedItem.originalText || 'Original text not supplied; review the original audio where available.'}</p>
                    <span>Audio: {selectedItem.originalAudio || 'Not supplied'} · Photo: {selectedItem.photoEvidence || 'Not supplied'}</span>
                  </div>
                  <div>
                    <strong>AI-derived output</strong>
                    <p>{selectedItem.category}</p>
                    <span>Suggestion only · Missing information must not be treated as low risk.</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <aside className="officer-side-column" aria-label="Operational attention">
          <Card>
            <CardHeader>
              <CardTitle>Needs attention</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="attention-list">
                <div className="attention-item">
                  <Repeat2 aria-hidden="true" />
                  <div>
                    <strong>Recurring hazard</strong>
                    <p>3 related spill reports across 2–3 Dec · 2 active, 1 resolved</p>
                  </div>
                  <StatusBadge label="Suggested" variant="secondary" />
                </div>
                <div className="attention-item">
                  <Link2 aria-hidden="true" />
                  <div>
                    <strong>AI-connected reports</strong>
                    <p>3 machinery candidates · 2 same area · 1 nearby line</p>
                  </div>
                  <StatusBadge label="Pending" variant="outline" />
                </div>
                <div className="attention-item">
                  <Clock3 aria-hidden="true" />
                  <div>
                    <strong>Overdue actions</strong>
                    <p>Three due dates have passed</p>
                  </div>
                  <StatusBadge label="Review" variant="destructive" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>RiskPulse review aid</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="riskpulse-panel">
                <div className="riskpulse-heading">
                  <StatusBadge label="Explainable AI suggestion" variant="secondary" />
                  <strong>High review priority</strong>
                </div>
                <div className="riskpulse-gauge" aria-label="RiskPulse review priority score 82 out of 100">
                  <svg viewBox="0 0 200 116" role="img" aria-hidden="true">
                    <defs>
                      <linearGradient id="riskpulse-gradient" x1="0" x2="1">
                        <stop offset="0" stopColor="#ffc21c" />
                        <stop offset="1" stopColor="#d93a2b" />
                      </linearGradient>
                    </defs>
                    <path className="riskpulse-track" d="M20 100A80 80 0 01180 100" pathLength="100" />
                    <path className="riskpulse-value" d="M20 100A80 80 0 01180 100" pathLength="100" />
                    <text x="100" y="91" textAnchor="middle">82</text>
                    <text className="riskpulse-unit" x="100" y="109" textAnchor="middle">review priority</text>
                  </svg>
                </div>
                <dl>
                  <div><dt>Severity</dt><dd>Possible contact with moving machinery</dd></div>
                  <div><dt>Frequency</dt><dd>3 reports in 2 working days</dd></div>
                  <div><dt>Unresolved duration</dt><dd>2 days open</dd></div>
                  <div><dt>Exposure</dt><dd>Unknown — worker count not provided</dd></div>
                </dl>
                <div className="riskpulse-warning"><AlertTriangle aria-hidden="true" /> Immediate-danger reports bypass scoring and require human escalation.</div>
                <label>
                  Officer override
                  <select disabled={!canDecide} value={priorityOverride} onChange={(event) => { setPriorityOverride(event.target.value); setOverrideSaved(false) }}>
                    <option>No override</option>
                    <option>Escalate to immediate review</option>
                    <option>Lower priority — evidence required</option>
                  </select>
                </label>
                <Button disabled={!canDecide} size="sm" variant="outline" onClick={() => setOverrideSaved(true)}>Save priority override</Button>
                {overrideSaved && <p role="status">Priority override saved with officer review attribution.</p>}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>RecurrenceGuard comparison</CardTitle></CardHeader>
            <CardContent>
              <div className="recurrence-review">
                <StatusBadge
                  label={workflow.recurrenceDecision === 'pending' ? 'Pending human review' : workflow.recurrenceDecision === 'confirmed' ? 'Confirmed for investigation' : 'Suggestion rejected'}
                  variant={workflow.recurrenceDecision === 'rejected' ? 'destructive' : 'secondary'}
                />
                <p><strong>Current:</strong> Repeated floor spill · Finishing floor · Exit 3</p>
                <p><strong>Previous:</strong> CASE-2026-009 · Spill remediation verified 18 Nov 2026</p>
                <ul>
                  <li>Supporting: same area and hazard category</li>
                  <li>Contradiction: exact leak source was not recorded</li>
                  <li>Unknown: whether the previous corrective action failed</li>
                </ul>
                {workflow.recurrenceDecision === 'pending' ? (
                  <div className="recurrence-actions">
                    <Button disabled={!canDecide} size="sm" onClick={() => setDemoRecurrenceDecision('confirmed')}><CheckCircle2 /> Confirm for investigation</Button>
                    <Button disabled={!canDecide} size="sm" variant="outline" onClick={() => setDemoRecurrenceDecision('rejected')}><CircleX /> Reject suggestion</Button>
                  </div>
                ) : (
                  <Button size="sm" variant="ghost" onClick={() => setDemoRecurrenceDecision('pending')}>Reset decision</Button>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Immediate-danger guidance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="officer-guidance">
                <AlertTriangle aria-hidden="true" />
                <p>
                  Move away from immediate danger, alert on-site safety staff, and follow the
                  factory emergency plan. This interface does not dispatch emergency services.
                </p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </section>
    </Localized>
  )
}
