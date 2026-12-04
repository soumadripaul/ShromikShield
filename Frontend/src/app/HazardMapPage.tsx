import { useMemo, useState } from 'react'
import { AlertTriangle, MapPin } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import './RouteGroups.css'

const zones = [
  { id: 'sewing', name: 'Sewing floor', reports: 18, high: 4, priority: 'High reported priority', x: 20, y: 20, color: 'zone-high' },
  { id: 'finishing', name: 'Finishing floor', reports: 12, high: 2, priority: 'Medium reported priority', x: 52, y: 20, color: 'zone-medium' },
  { id: 'dyeing', name: 'Dyeing section', reports: 8, high: 3, priority: 'High reported priority', x: 20, y: 62, color: 'zone-high' },
  { id: 'storage', name: 'Chemical storage', reports: 5, high: 2, priority: 'High reported priority', x: 52, y: 62, color: 'zone-medium' },
  { id: 'office', name: 'Office / entry', reports: 0, high: 0, priority: 'No reports recorded', x: 72, y: 42, color: 'zone-empty' },
]

export function HazardMapPage() {
  const [floor, setFloor] = useState('All departments')

  const visibleZones = useMemo(
    () => floor === 'All departments' ? zones : zones.filter((zone) => zone.name === floor),
    [floor],
  )

  return (
    <section className="hazard-map-page" aria-labelledby="hazard-map-title">
      <PageHeader
        eyebrow="Operations / Hazard map"
        title="Reported hazard map"
        titleId="hazard-map-title"
        description="Sample RMG facility · Bangladesh · 1–4 Dec 2026"
      />

      <div className="sample-data-notice" role="note">
        Illustrative department zones and sample report counts · Not connected to live factory data.
        Blank or zero-report areas do not mean that a location is safe.
      </div>

      <div className="map-toolbar">
        <label htmlFor="department-filter">
          Department
          <select id="department-filter" value={floor} onChange={(event) => setFloor(event.target.value)}>
            <option>All departments</option>
            {zones.map((zone) => <option key={zone.id}>{zone.name}</option>)}
          </select>
        </label>
        <StatusBadge label="Reported priority only" variant="secondary" />
      </div>

      <div className="hazard-map-grid">
        <Card className="hazard-map-card">
          <CardHeader><CardTitle>Department overview</CardTitle></CardHeader>
          <CardContent>
            <div className="synthetic-floor" aria-label="Illustrative department hazard map">
              {visibleZones.map((zone) => (
                <button
                  type="button"
                  className={`map-zone ${zone.color}`}
                  style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
                  key={zone.id}
                  aria-label={`${zone.name}: ${zone.reports} reports in sample records`}
                >
                  <MapPin aria-hidden="true" />
                  <strong>{zone.name}</strong>
                  <span>{zone.reports} reports</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <aside className="map-summary" aria-label="Map summary">
          <Card>
            <CardHeader><CardTitle>Map legend</CardTitle></CardHeader>
            <CardContent>
              <div className="map-legend">
                <div><span className="legend-dot legend-high" /> High reported priority</div>
                <div><span className="legend-dot legend-medium" /> Medium reported priority</div>
                <div><span className="legend-dot legend-empty" /> No reports recorded</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Safety notice</CardTitle></CardHeader>
            <CardContent>
              <div className="map-notice">
                <AlertTriangle aria-hidden="true" />
                <p>An unreported department is not necessarily safe. This view represents sample reports only.</p>
              </div>
            </CardContent>
          </Card>
          {floor !== 'All departments' && visibleZones.length === 0 && (
            <Card>
              <CardHeader><CardTitle>Unavailable location data</CardTitle></CardHeader>
              <CardContent><p>No sample location data is available for this selection.</p></CardContent>
            </Card>
          )}
        </aside>
      </div>
    </section>
  )
}
