import { useMemo, useState } from 'react'
import { AlertTriangle, Flame, Layers, MapPin } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import './RouteGroups.css'
import { Localized } from '@/i18n/I18nContext'

type FloorZone = {
  id: string
  name: string
  bay: string
  reports: number
  closed: number
  high: number
  priority: 'High reported priority' | 'Medium reported priority' | 'No reports recorded'
  priorityLevel: 'high' | 'medium' | 'none'
  gridArea: string
  hotspot: string
}

const zones: FloorZone[] = [
  {
    id: 'sewing',
    name: 'Sewing floor',
    bay: 'Bay A1–A4 · Line 1–4',
    reports: 18,
    closed: 5,
    high: 4,
    priority: 'High reported priority',
    priorityLevel: 'high',
    gridArea: 'sewing',
    hotspot: 'hotspot-high',
  },
  {
    id: 'finishing',
    name: 'Finishing floor',
    bay: 'Bay B1–B2 · Exit 3',
    reports: 12,
    closed: 4,
    high: 2,
    priority: 'Medium reported priority',
    priorityLevel: 'medium',
    gridArea: 'finishing',
    hotspot: 'hotspot-medium',
  },
  {
    id: 'dyeing',
    name: 'Dyeing section',
    bay: 'Bay C1 · Wet process',
    reports: 8,
    closed: 2,
    high: 3,
    priority: 'High reported priority',
    priorityLevel: 'high',
    gridArea: 'dyeing',
    hotspot: 'hotspot-high',
  },
  {
    id: 'storage',
    name: 'Chemical storage',
    bay: 'Bay C2 · Containment',
    reports: 5,
    closed: 1,
    high: 2,
    priority: 'Medium reported priority',
    priorityLevel: 'medium',
    gridArea: 'storage',
    hotspot: 'hotspot-medium',
  },
  {
    id: 'office',
    name: 'Office / entry',
    bay: 'Bay D1 · Admin gate',
    reports: 0,
    closed: 0,
    high: 0,
    priority: 'No reports recorded',
    priorityLevel: 'none',
    gridArea: 'office',
    hotspot: 'hotspot-none',
  },
]

export function HazardMapPage() {
  const [floor, setFloor] = useState('All departments')
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'high' | 'medium' | 'none'>('all')
  const [selectedZoneId, setSelectedZoneId] = useState('sewing')
  const [heatmapVisible, setHeatmapVisible] = useState(true)
  const [includeClosed, setIncludeClosed] = useState(false)

  const visibleZones = useMemo(
    () =>
      zones.filter((zone) => {
        const matchesDept = floor === 'All departments' || zone.name === floor
        const matchesPriority = priorityFilter === 'all' || zone.priorityLevel === priorityFilter
        return matchesDept && matchesPriority
      }),
    [floor, priorityFilter],
  )
  const selectedZone = zones.find((zone) => zone.id === selectedZoneId) ?? null

  return (
    <Localized>
    <section className="hazard-map-page" aria-labelledby="hazard-map-title">
      <PageHeader
        eyebrow="Operations / HazardMap"
        title="Factory Floor HazardMap"
        titleId="hazard-map-title"
        description="Dhaka RMG Facility · Unit A · Reported hazard hotspots & priority indicators"
        actions={<StatusBadge label="Reported priority only" variant="secondary" />}
      />

      <div className="map-toolbar">
        <div className="map-filter-group">
          <label htmlFor="department-filter">
            Department
            <select id="department-filter" value={floor} onChange={(event) => setFloor(event.target.value)}>
              <option>All departments</option>
              {zones.map((zone) => <option key={zone.id}>{zone.name}</option>)}
            </select>
          </label>
          <label htmlFor="priority-filter">
            Priority indicator
            <select
              id="priority-filter"
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value as 'all' | 'high' | 'medium' | 'none')}
            >
              <option value="all">All priorities</option>
              <option value="high">High reported priority</option>
              <option value="medium">Medium reported priority</option>
              <option value="none">No reports recorded</option>
            </select>
          </label>
        </div>
        <div className="map-toolbar-meta">
          <Layers size={15} aria-hidden="true" />
          <span>{visibleZones.length} of {zones.length} floor zones shown</span>
        </div>
        <div className="map-view-toggles" aria-label="Map display options">
          <label><input type="checkbox" checked={heatmapVisible} onChange={(event) => setHeatmapVisible(event.target.checked)} /> Heatmap overlay</label>
          <label><input type="checkbox" checked={includeClosed} onChange={(event) => setIncludeClosed(event.target.checked)} /> Include verified closed</label>
        </div>
      </div>

      <div className="hazard-map-grid">
        <Card className="hazard-map-blueprint-card">
          <CardHeader className="hm-card-header">
            <div className="hm-header-row">
              <CardTitle className="hm-title">
                <Flame size={17} aria-hidden="true" /> Factory Floor Plan & Hotspots
              </CardTitle>
              <span className="hm-subtitle">Unit A · Ground & Production Floor</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className={`factory-floor-blueprint ${heatmapVisible ? '' : 'heatmap-hidden'}`} aria-label="Factory floor plan hazard hotspot map">
              <div className="floor-corridor-label" aria-hidden="true">MAIN SAFETY CORRIDOR · EXIT 1–3</div>
              <div className="floor-zones-grid">
                {zones.map((zone) => {
                  const isVisible = visibleZones.some((v) => v.id === zone.id)
                  const isSelected = selectedZoneId === zone.id
                  return (
                    <button
                      type="button"
                      key={zone.id}
                      className={`floor-zone-bay ${zone.hotspot} area-${zone.gridArea} ${isSelected ? 'zone-active' : ''} ${!isVisible ? 'zone-dimmed' : ''}`}
                      aria-label={`${zone.name}: ${zone.reports} reports, ${zone.priority}`}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedZoneId(zone.id)}
                    >
                      <div className="zone-hotspot-glow" aria-hidden="true" />
                      <div className="zone-bay-top">
                        <span className="zone-bay-code">{zone.bay}</span>
                        <span className={`zone-priority-pill pill-${zone.priorityLevel}`}>
                          {zone.priorityLevel === 'high' ? 'High' : zone.priorityLevel === 'medium' ? 'Medium' : '0'}
                        </span>
                      </div>
                      <div className="zone-bay-body">
                        <MapPin size={15} aria-hidden="true" />
                        <strong>{zone.name}</strong>
                      </div>
                      <div className="zone-bay-foot">
                        <span>{zone.reports + (includeClosed ? zone.closed : 0)} reports</span>
                        {zone.high > 0 && <small>{zone.high} high-priority</small>}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="hm-bottom-legend" aria-label="Heatmap intensity legend">
              <span>Reported hotspot intensity:</span>
              <div className="hm-scale-bar">
                <span className="hm-scale-low">No reports</span>
                <div className="hm-scale-gradient" />
                <span className="hm-scale-high">High reported priority</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <aside className="map-summary" aria-label="Map summary">
          <Card>
            <CardHeader><CardTitle>Priority legend</CardTitle></CardHeader>
            <CardContent>
              <div className="map-legend">
                <div><span className="legend-dot legend-high" /> High reported priority</div>
                <div><span className="legend-dot legend-medium" /> Medium reported priority</div>
                <div><span className="legend-dot legend-empty" /> No reports recorded</div>
              </div>
            </CardContent>
          </Card>
          {selectedZone && (
            <Card>
              <CardHeader><CardTitle>Selected zone details</CardTitle></CardHeader>
              <CardContent>
                <dl className="map-zone-details">
                  <div><dt>Department</dt><dd>{selectedZone.name}</dd></div>
                  <div><dt>Floor bay</dt><dd>{selectedZone.bay}</dd></div>
                  <div><dt>Reported observations</dt><dd>{selectedZone.reports}</dd></div>
                  <div><dt>Verified closed {includeClosed ? '(included)' : '(excluded)'}</dt><dd>{selectedZone.closed}</dd></div>
                  <div><dt>High-priority cases</dt><dd>{selectedZone.high}</dd></div>
                  <div><dt>Priority indicator</dt><dd>{selectedZone.priority}</dd></div>
                </dl>
              </CardContent>
            </Card>
          )}
          <Card>
            <CardHeader><CardTitle>Safety notice</CardTitle></CardHeader>
            <CardContent>
              <div className="map-notice">
                <AlertTriangle aria-hidden="true" />
                <p>An unreported department is not necessarily safe. Zero-report areas only indicate no hazards have been logged there yet.</p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </section>
    </Localized>
  )
}
