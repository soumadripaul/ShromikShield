import { useState } from 'react'
import { Download } from 'lucide-react'
import { MetricCard } from '@/components/shared/MetricCard'
import { DemoDataBoundary } from '@/components/shared/DemoDataBoundary'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useDemoWorkflow } from '@/demo/demoWorkflow'
import './RouteGroups.css'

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
  const [period, setPeriod] = useState('1–4 Dec 2026')
  const workflow = useDemoWorkflow()
  const metrics = periodMetrics[period as keyof typeof periodMetrics]
  const recurrenceData = recurrenceByPeriod[period as keyof typeof recurrenceByPeriod]
  const verifiedClosures = metrics.verified + (workflow.caseState.verificationDecision === 'verified' ? 1 : 0)

  return (
    <section className="management-page" aria-labelledby="management-title">
      <PageHeader
        eyebrow="Management & impact"
        title="Factory-wide aggregate dashboard"
        titleId="management-title"
        description={`Sample RMG facility · Bangladesh · ${period}`}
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
            <div className="management-export-control">
              <Button
                variant="outline"
                size="sm"
                disabled
                aria-describedby="management-export-reason"
                title="No approved server export contract"
              >
                <Download aria-hidden="true" /> Export unavailable
              </Button>
              <span id="management-export-reason" role="note">
                Monthly export is unavailable until an export contract is approved.
              </span>
            </div>
          </div>
        }
      />

      <div className="sample-data-notice" role="note">
        Sample aggregate records for interface review only · Not connected to live factory data.
        No worker identities, SDG impact score or causal claim is presented.
      </div>

      <DemoDataBoundary label="management analytics">
      <>
      <div className="management-metrics">
        <MetricCard label="Open cases" value={String(metrics.open + workflow.reports.filter((report) => report.status !== 'verified').length)} period={period} scope="Sample facility + this demo session" />
        <MetricCard label="Overdue actions" value={String(metrics.overdue)} period={period} scope="Sample records" />
        <MetricCard label="Median response" value={metrics.response} period="Received to officer review" scope="Sample calculation" />
        <MetricCard label="Verified closures" value={String(verifiedClosures)} period={period} scope="Human verification" />
        <MetricCard label="Corrective-action completion" value={metrics.completion} period={period} scope="Completed actions / eligible actions" />
        <MetricCard label="Verified resolution rate" value={metrics.resolution} period={period} scope="Verified closures / eligible cases" />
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
            <div className="department-table" role="table" aria-label="Department statistics for sample records">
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

        <Card>
          <CardHeader>
            <div className="card-title-with-status">
              <CardTitle>Reported recurrence trend</CardTitle>
              <StatusBadge label="Pattern, not certainty" variant="outline" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="recurrence-chart" aria-label="Recurrence pattern counts in sample records by month">
              {recurrenceData.map((item) => (
                <div className="recurrence-column" key={item.period}>
                  <span className="recurrence-value">{item.count}</span>
                  <div className="recurrence-bar" style={{ height: `${item.count * 14}px` }} />
                  <strong>{item.period}</strong>
                </div>
              ))}
            </div>
            <p className="chart-note">
              Counts indicate suggested patterns in sample records. They are not proof that the same cause repeated.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="metric-definitions">
        <CardHeader><CardTitle>Metric definitions</CardTitle></CardHeader>
        <CardContent>
          <dl>
            <div><dt>Open cases</dt><dd>Cases not yet verified closed within the selected sample period.</dd></div>
            <div><dt>Overdue actions</dt><dd>Corrective actions with a sample due date that has passed and an incomplete status.</dd></div>
            <div><dt>Median response</dt><dd>Sample elapsed time from report receipt to officer review; not an operational performance measure.</dd></div>
            <div><dt>Verified closures</dt><dd>Cases with an authorized verifier decision of closure in the sample records.</dd></div>
            <div><dt>Corrective-action completion</dt><dd>Completed corrective actions divided by eligible sample actions; completion does not imply verified closure.</dd></div>
            <div><dt>Verified resolution rate</dt><dd>Verifier-confirmed closures divided by eligible sample cases for the selected period.</dd></div>
          </dl>
        </CardContent>
      </Card>
      </>
      </DemoDataBoundary>
    </section>
  )
}
