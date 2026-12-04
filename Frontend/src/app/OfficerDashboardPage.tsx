import { AlertTriangle, ArrowRight, Clock3, Link2, Repeat2, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { MetricCard } from '@/components/shared/MetricCard'
import { PageHeader } from '@/components/shared/PageHeader'
import { PriorityLabel } from '@/components/shared/PriorityLabel'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import './RouteGroups.css'

const priorityQueue = [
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
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('All priorities')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [selectedReference, setSelectedReference] = useState<string | null>(null)

  const filteredQueue = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return priorityQueue.filter((item) => {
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
  }, [query, priorityFilter, statusFilter])

  const selectedItem = priorityQueue.find((item) => item.reference === selectedReference) ?? null

  return (
    <section className="officer-dashboard" aria-labelledby="officer-dashboard-title">
      <PageHeader
        eyebrow="Operations"
        title="Safety officer dashboard"
        titleId="officer-dashboard-title"
        description="Sample RMG facility · Bangladesh · Reporting period: 1–4 Dec 2026"
        actions={
          <Button variant="outline" onClick={() => navigate('/operations/hazard-link')}>
            Review HazardLink <ArrowRight aria-hidden="true" />
          </Button>
        }
      />

      <div className="sample-data-notice" role="note">
        Sample records for interface review only · Not connected to live factory data or an operational service.
      </div>

      <div className="officer-metrics" aria-label="Workload metrics for the sample reporting period">
        <MetricCard label="Total reports" value="43" period="1–4 Dec 2026" scope="Sample facility" />
        <MetricCard label="Unresolved" value="12" period="As of 4 Dec" scope="Sample facility" />
        <MetricCard label="Needs priority review" value="5" period="As of 4 Dec" scope="Human review" />
        <MetricCard label="Overdue actions" value="3" period="As of 4 Dec" scope="Sample facility" />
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
                      {selectedReference === item.reference ? 'Hide preview' : 'Preview report'}
                    </Button>
                  )}
                </article>
              ))}
              {filteredQueue.length === 0 && (
                <div className="queue-empty" role="status">
                  <strong>No matching reports</strong>
                  <p>Change the search or filters to review other reports in this sample period.</p>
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
  )
}
