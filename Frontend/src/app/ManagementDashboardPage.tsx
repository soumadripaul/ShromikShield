import { useState, type FormEvent } from 'react'
import { ArrowRight, CheckCircle2, Download, Globe2, ShieldCheck, UserCheck } from 'lucide-react'
import { useNavigate } from 'react-router'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { MetricCard } from '@/components/shared/MetricCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { updateDemoAssignment, useDemoWorkflow } from '@/demo/demoWorkflow'
import './RouteGroups.css'
import { Localized } from '@/i18n/I18nContext'

const departments = [
  { name: 'Sewing floor', reports: 18, open: 5, overdue: 1, closures: 8 },
  { name: 'Finishing floor', reports: 12, open: 3, overdue: 1, closures: 5 },
  { name: 'Dyeing section', reports: 8, open: 2, overdue: 0, closures: 4 },
  { name: 'Chemical storage', reports: 5, open: 2, overdue: 1, closures: 2 },
]

const recurrence = [
  { period: 'Sep', count: 3 },
  { period: 'Oct', count: 5 },
  { period: 'Nov', count: 4 },
  { period: 'Dec', count: 6 },
]

const periodMetrics = {
  '1–4 Dec 2026': { open: 12, overdue: 3, response: '1.8 days', verified: 19, completion: '72%', resolution: '61%' },
  'Nov 2026': { open: 18, overdue: 5, response: '2.4 days', verified: 34, completion: '68%', resolution: '57%' },
  'Oct–Dec 2026': { open: 27, overdue: 7, response: '2.1 days', verified: 81, completion: '70%', resolution: '59%' },
} as const

const recurrenceByPeriod = {
  '1–4 Dec 2026': recurrence,
  'Nov 2026': [{ period: 'W1', count: 2 }, { period: 'W2', count: 4 }, { period: 'W3', count: 3 }, { period: 'W4', count: 4 }],
  'Oct–Dec 2026': [{ period: 'Oct', count: 5 }, { period: 'Nov', count: 4 }, { period: 'Dec', count: 6 }],
} as const

export function ManagementDashboardPage() {
  const navigate = useNavigate()
  const [period, setPeriod] = useState('1–4 Dec 2026')
  const workflow = useDemoWorkflow()
  const metrics = periodMetrics[period as keyof typeof periodMetrics]
  const recurrenceData = recurrenceByPeriod[period as keyof typeof recurrenceByPeriod]
  const openCasesCount = metrics.open + workflow.reports.filter((report) => report.status !== 'verified').length
  const verifiedClosures = metrics.verified + (workflow.caseState.verificationDecision === 'verified' ? 1 : 0)

  const resolutionBreakdown = [
    { name: 'Verified closures', value: verifiedClosures, color: '#0f766e' },
    { name: 'Open & in-progress', value: openCasesCount, color: '#1d4ed8' },
    { name: 'Overdue actions', value: metrics.overdue, color: '#dc2626' },
  ]

  const [selectedOfficer, setSelectedOfficer] = useState(workflow.caseState.assignedOfficer)
  const [selectedOwner, setSelectedOwner] = useState(workflow.caseState.actionOwner)
  const [taskSaved, setTaskSaved] = useState(false)

  function handleAdminAssign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    updateDemoAssignment(selectedOfficer, selectedOwner)
    setTaskSaved(true)
  }

  return (
    <Localized>
    <section className="management-page" aria-labelledby="management-title">
      <PageHeader
        eyebrow="Admin Console / Management & Impact Dashboard"
        title="Management & Impact Dashboard"
        titleId="management-title"
        description={`Dhaka RMG Facility · Unit A · ${period}`}
        actions={
          <div className="management-actions">
            <label className="management-period">
              <span>Reporting period</span>
              <select aria-label="Reporting period" value={period} onChange={(event) => setPeriod(event.target.value)}>
                <option>1–4 Dec 2026</option>
                <option>Nov 2026</option>
                <option>Oct–Dec 2026</option>
              </select>
            </label>
            <Button variant="outline" size="sm" onClick={() => navigate('/operations')}>
              Operations Queue <ArrowRight aria-hidden="true" />
            </Button>
            <div className="management-export-control">
              <Button
                variant="outline"
                size="sm"
                disabled
                aria-describedby="management-export-reason"
                title="Compliance export requires server-side audit approval"
              >
                <Download aria-hidden="true" /> Export report
              </Button>
              <span id="management-export-reason" role="note">
                Bulk export requires compliance officer sign-off.
              </span>
            </div>
          </div>
        }
      />

      <div className="management-metrics">
        <MetricCard label="Verified resolution rate" value={metrics.resolution} period={period} scope="Verified closures / eligible cases" />
        <MetricCard label="Median response time" value={metrics.response} period="Received to officer review" scope="Facility average" />
        <MetricCard label="Verified closures" value={String(verifiedClosures)} period={period} scope="Officer & Admin verified" />
        <MetricCard label="Open cases" value={String(openCasesCount)} period={period} scope="Dhaka Unit A" />
        <MetricCard label="Overdue actions" value={String(metrics.overdue)} period={period} scope="Active cases" />
        <MetricCard label="Corrective-action completion" value={metrics.completion} period={period} scope="Completed actions / eligible actions" />
      </div>

      <div className="management-charts-row">
        <Card className="chart-card">
          <CardHeader>
            <div className="card-title-with-status">
              <CardTitle>Recurrence trends</CardTitle>
              <StatusBadge label="Pattern, not certainty" variant="outline" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="recharts-box" aria-label="Recurrence pattern counts by period">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={[...recurrenceData]} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="period" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(15, 118, 110, 0.08)' }}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" name="Recurring alerts" fill="#0f766e" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="chart-note">
              Counts indicate recurring pattern alerts across departments; human verification confirms root cause.
            </p>
          </CardContent>
        </Card>

        <Card className="chart-card">
          <CardHeader>
            <div className="card-title-with-status">
              <CardTitle>Resolution & case status</CardTitle>
              <StatusBadge label={period} variant="secondary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="donut-chart-layout">
              <div className="donut-box">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={resolutionBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                    >
                      {resolutionBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="donut-legend">
                {resolutionBreakdown.map((item) => (
                  <li key={item.name}>
                    <span className="donut-dot" style={{ backgroundColor: item.color }} />
                    <span>{item.name}</span>
                    <strong>{item.value}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="management-grid">
        <Card>
          <CardHeader>
            <div className="card-title-with-status">
              <CardTitle>Department statistics</CardTitle>
              <StatusBadge label="Aggregate only" variant="secondary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="department-table" role="table" aria-label="Department statistics">
              <div className="department-row department-head" role="row">
                <strong role="columnheader">Department</strong>
                <strong role="columnheader">Reports</strong>
                <strong role="columnheader">Open</strong>
                <strong role="columnheader">Overdue</strong>
                <strong role="columnheader">Verified closures</strong>
              </div>
              {departments.map((department) => (
                <div className="department-row" role="row" key={department.name}>
                  <span role="cell">{department.name}</span>
                  <span role="cell">{department.reports}</span>
                  <span role="cell">{department.open}</span>
                  <span role="cell">{department.overdue}</span>
                  <span role="cell">{department.closures}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="sdg-impact-card">
          <CardHeader>
            <div className="card-title-with-status">
              <CardTitle><Globe2 size={17} aria-hidden="true" /> SDG Impact Metrics & Alignment</CardTitle>
              <StatusBadge label="UN SDG 8.8" variant="outline" />
            </div>
          </CardHeader>
          <CardContent className="sdg-metrics-body">
            <p className="sdg-summary-text">
              Operational safety tracking aligned with <strong>UN SDG 8, Target 8.8</strong>:
              protecting labour rights and promoting safe and secure working environments.
            </p>
            <div className="sdg-pillars">
              <div className="sdg-pillar-item">
                <ShieldCheck size={16} aria-hidden="true" />
                <div>
                  <strong>Verified safe closures</strong>
                  <span>{verifiedClosures} hazards verified closed with inspection evidence</span>
                </div>
              </div>
              <div className="sdg-pillar-item">
                <CheckCircle2 size={16} aria-hidden="true" />
                <div>
                  <strong>Protected worker voice</strong>
                  <span>Confidential Bangla-first reporting channel active across all floors</span>
                </div>
              </div>
            </div>
            <p className="sdg-scope-note">
              Alignment context based on verified operational records. No derived SDG index score or causal claim is presented.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="admin-assignment-card">
        <CardHeader>
          <div className="card-title-with-status">
            <CardTitle><UserCheck size={18} aria-hidden="true" /> Officer Task Assignment (Admin Authority)</CardTitle>
            <StatusBadge label="Full Admin Control" variant="secondary" />
          </div>
        </CardHeader>
        <CardContent>
          <form className="admin-assignment-form" onSubmit={handleAdminAssign}>
            <div className="admin-assignment-grid">
              <div className="assignment-field">
                <label htmlFor="admin-case-select">Active case</label>
                <input id="admin-case-select" type="text" value="CASE-2026-024 — Machinery guard review" readOnly className="admin-readonly-input" />
              </div>
              <div className="assignment-field">
                <label htmlFor="admin-officer-select">Assign Safety Officer</label>
                <select
                  id="admin-officer-select"
                  value={selectedOfficer}
                  onChange={(event) => {
                    setSelectedOfficer(event.target.value)
                    setTaskSaved(false)
                  }}
                >
                  <option>Safety officer — Shift A</option>
                  <option>Senior safety officer</option>
                  <option>Operations supervisor</option>
                </select>
              </div>
              <div className="assignment-field">
                <label htmlFor="admin-owner-select">Assign Action Owner</label>
                <select
                  id="admin-owner-select"
                  value={selectedOwner}
                  onChange={(event) => {
                    setSelectedOwner(event.target.value)
                    setTaskSaved(false)
                  }}
                >
                  <option>Line maintenance team</option>
                  <option>Electrical maintenance team</option>
                  <option>Production supervisor</option>
                </select>
              </div>
            </div>
            <div className="admin-assignment-actions">
              <Button type="submit" size="sm">
                <CheckCircle2 size={15} aria-hidden="true" /> Assign task
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => navigate('/operations/cases/CASE-2026-024')}>
                Manage case directly <ArrowRight size={15} aria-hidden="true" />
              </Button>
              {taskSaved && (
                <span className="assignment-success" role="status">
                  Task assigned to {selectedOfficer} and synced to Case Management.
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="metric-definitions">
        <CardHeader><CardTitle>Metric definitions</CardTitle></CardHeader>
        <CardContent>
          <dl>
            <div><dt>Open cases</dt><dd>Cases not yet verified closed within the selected reporting period.</dd></div>
            <div><dt>Overdue actions</dt><dd>Corrective actions with a due date that has passed and an incomplete status.</dd></div>
            <div><dt>Median response</dt><dd>Median elapsed time from report receipt to initial Safety Officer review.</dd></div>
            <div><dt>Verified closures</dt><dd>Cases with an authorized Safety Officer or Admin closure verification.</dd></div>
            <div><dt>Corrective-action completion</dt><dd>Completed corrective actions divided by eligible actions; completion does not imply verified closure.</dd></div>
            <div><dt>Verified resolution rate</dt><dd>Verified closures divided by eligible cases for the selected period.</dd></div>
          </dl>
        </CardContent>
      </Card>
    </section>
    </Localized>
  )
}
