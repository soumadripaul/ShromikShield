import { useState } from 'react'
import { Download } from 'lucide-react'
import { MetricCard } from '@/components/shared/MetricCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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

export function ManagementDashboardPage() {
  const [period, setPeriod] = useState('1–4 Dec 2026')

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

      <div className="management-metrics">
        <MetricCard label="Open cases" value="12" period={period} scope="Sample facility" />
        <MetricCard label="Overdue actions" value="3" period="As of 4 Dec" scope="Sample records" />
        <MetricCard label="Median response" value="1.8 days" period="Received to officer review" scope="Sample calculation" />
        <MetricCard label="Verified closures" value="19" period={period} scope="Human verification" />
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
              {recurrence.map((item) => (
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
          </dl>
        </CardContent>
      </Card>
    </section>
  )
}
