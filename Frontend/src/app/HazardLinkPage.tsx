import { AlertTriangle, ArrowRight, CheckCircle2, CircleX, Cpu, Factory, MapPin } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { setDemoHazardLinkDecision, useDemoWorkflow } from '@/demo/demoWorkflow'
import type { CandidateReport, HazardLinkDecision } from '@/types/hazardLink'
import { usePreviewRole } from './roleContext'
import { Localized } from '@/i18n/I18nContext'
import './RouteGroups.css'

const candidates: CandidateReport[] = [
  {
    id: 'REP-2026-0118',
    time: '02 Dec 2026, 09:42',
    title: 'Loose machine guard',
    description: 'Fabric caught on an exposed moving part near sewing machine position 14.',
    category: 'H04 · Machinery hazards',
    factory: 'Dhaka RMG Facility · Unit A',
    area: 'Sewing floor · Line 2',
    assetId: 'Machine 14',
  },
  {
    id: 'REP-2026-0119',
    time: '02 Dec 2026, 11:18',
    title: 'Guard vibration and fabric snag',
    description: 'Machine guard vibrates while running and fabric has snagged at the same workstation.',
    category: 'H04 · Machinery hazards',
    factory: 'Dhaka RMG Facility · Unit A',
    area: 'Sewing floor · Line 2',
    assetId: null,
  },
  {
    id: 'REP-2026-0124',
    time: '03 Dec 2026, 14:05',
    title: 'Guard needs tightening',
    description: 'The guard on a nearby machine appears unsecured and may allow contact with moving parts.',
    category: 'H04 · Machinery hazards',
    factory: 'Dhaka RMG Facility · Unit A',
    area: 'Sewing floor · nearby line',
    assetId: null,
  },
]

const graphNodePositions: Record<string, { x: number; y: number; edgeLabel: string }> = {
  'REP-2026-0118': { x: 115, y: 66, edgeLabel: 'Line 2 · Machine 14' },
  'REP-2026-0119': { x: 115, y: 165, edgeLabel: '+1h 36m · Same line' },
  'REP-2026-0124': { x: 115, y: 264, edgeLabel: 'Next day · Nearby line' },
}

export function HazardLinkPage() {
  const navigate = useNavigate()
  const workflow = useDemoWorkflow()
  const decision = workflow.hazardLinkDecision
  const currentRole = usePreviewRole()
  const canDecide = currentRole === 'officer' || currentRole === 'admin'
  const [pendingDecision, setPendingDecision] = useState<Exclude<HazardLinkDecision, 'pending'> | null>(null)
  const [selectedCandidate, setSelectedCandidate] = useState(candidates[0])

  return (
    <Localized>
    <section className="hazard-link-page" aria-labelledby="hazard-link-title">
      <PageHeader
        eyebrow="Operations / HazardLink AI Intelligence"
        title="HazardLink AI Intelligence"
        titleId="hazard-link-title"
        description="Three separate reports connected to one potential hazard · Human confirmation required"
        actions={
          <StatusBadge
            label={decision === 'pending' ? 'AI-suggested · Pending review' : decision === 'confirmed' ? 'Human-confirmed' : 'Human-rejected'}
            variant={decision === 'pending' ? 'secondary' : decision === 'confirmed' ? 'outline' : 'destructive'}
          />
        }
      />

      <Card className="hl-intelligence-canvas">
        <CardHeader className="hl-canvas-header">
          <div className="hl-canvas-title-row">
            <CardTitle className="hl-canvas-title">
              <Cpu size={18} aria-hidden="true" /> Investigation Node Graph
            </CardTitle>
            <StatusBadge
              label={decision === 'confirmed' ? 'Linked to CASE-2026-024' : 'AI Suggestion · Uncertain Match'}
              variant={decision === 'confirmed' ? 'outline' : 'secondary'}
            />
          </div>
          <p className="hl-canvas-subtitle">
            Select a report node to inspect its original evidence and matching signals. Lines indicate contextual similarity, not confirmed root cause.
          </p>
        </CardHeader>
        <CardContent>
          <div className="hl-graph-wrapper">
            {decision === 'pending' && (
              <div className="hazardlink-radar" role="status" aria-label="Matching evidence scan active">
                <span className="radar-sweep" aria-hidden="true" />
                <small>Reviewing matching signals</small>
              </div>
            )}
            <svg viewBox="0 0 680 330" className="hl-graph-svg" role="img" aria-label="Investigation graph connecting three separate reports to one potential machinery guard hazard">
              <defs>
                <radialGradient id="hazardGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="rgba(45, 212, 191, 0.35)" />
                  <stop offset="100%" stopColor="rgba(45, 212, 191, 0)" />
                </radialGradient>
              </defs>

              {/* Connecting lines from 3 reports to 1 potential hazard */}
              {candidates.map((candidate) => {
                const pos = graphNodePositions[candidate.id]
                const isSelected = selectedCandidate.id === candidate.id
                return (
                  <g key={`edge-${candidate.id}`}>
                    <path
                      d={`M ${pos.x + 85} ${pos.y} C 290 ${pos.y}, 340 165, 435 165`}
                      fill="none"
                      stroke={isSelected ? '#2dd4bf' : 'rgba(148, 163, 184, 0.4)'}
                      strokeWidth={isSelected ? 2.5 : 1.75}
                      strokeDasharray={decision === 'confirmed' ? undefined : '6 4'}
                    />
                    <rect
                      x={258}
                      y={(pos.y + 165) / 2 - 11}
                      width={120}
                      height={20}
                      rx={10}
                      fill="#0f1e33"
                      stroke={isSelected ? '#2dd4bf' : 'rgba(148, 163, 184, 0.3)'}
                      strokeWidth={1}
                    />
                    <text
                      x={318}
                      y={(pos.y + 165) / 2 + 3}
                      textAnchor="middle"
                      fill={isSelected ? '#99f6e4' : '#cbd5e1'}
                      fontSize="10"
                      fontWeight="600"
                    >
                      {pos.edgeLabel}
                    </text>
                  </g>
                )
              })}

              {/* 3 Candidate report nodes */}
              {candidates.map((candidate, index) => {
                const pos = graphNodePositions[candidate.id]
                const isSelected = selectedCandidate.id === candidate.id
                return (
                  <g
                    key={candidate.id}
                    className="hl-svg-node"
                    onClick={() => setSelectedCandidate(candidate)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect ${candidate.id}: ${candidate.title}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setSelectedCandidate(candidate)
                      }
                    }}
                  >
                    <rect
                      x={20}
                      y={pos.y - 30}
                      width={185}
                      height={60}
                      rx={12}
                      fill={isSelected ? '#162c46' : '#102036'}
                      stroke={isSelected ? '#2dd4bf' : 'rgba(148, 163, 184, 0.32)'}
                      strokeWidth={isSelected ? 2 : 1}
                    />
                    <circle cx={42} cy={pos.y} r={12} fill={isSelected ? '#2dd4bf' : '#1e3a5f'} />
                    <text x={42} y={pos.y + 4} textAnchor="middle" fill={isSelected ? '#0b1524' : '#e2e8f0'} fontSize="11" fontWeight="700">
                      {index + 1}
                    </text>
                    <text x={62} y={pos.y - 6} fill="#99f6e4" fontSize="10.5" fontWeight="700">
                      {candidate.id}
                    </text>
                    <text x={62} y={pos.y + 12} fill="#f8fafc" fontSize="11.5" fontWeight="600">
                      {candidate.title.length > 20 ? `${candidate.title.slice(0, 19)}…` : candidate.title}
                    </text>
                  </g>
                )
              })}

              {/* Central Potential Hazard Node */}
              <circle cx={545} cy={165} r={96} fill="url(#hazardGlow)" />
              <rect
                x={435}
                y={105}
                width={220}
                height={120}
                rx={16}
                fill="#132944"
                stroke="#2dd4bf"
                strokeWidth={2}
              />
              <text x={545} y={132} textAnchor="middle" fill="#5eead4" fontSize="10" fontWeight="700" letterSpacing="0.06em">
                POTENTIAL SHARED HAZARD
              </text>
              <text x={545} y={158} textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="700">
                Machinery Guard Failure
              </text>
              <text x={545} y={178} textAnchor="middle" fill="#cbd5e1" fontSize="11">
                Sewing Floor · Line 2 Area
              </text>
              <rect x={480} y={192} width={130} height={22} rx={11} fill="rgba(45, 212, 191, 0.16)" stroke="rgba(45, 212, 191, 0.4)" />
              <text x={545} y={207} textAnchor="middle" fill="#99f6e4" fontSize="10.5" fontWeight="600">
                {decision === 'confirmed' ? 'Confirmed · CASE-024' : '3 Reports · Needs Review'}
              </text>
            </svg>
          </div>

          <div className="hl-timeline-strip" aria-label="Report arrival timeline">
            {candidates.map((c) => (
              <button
                type="button"
                key={`tl-${c.id}`}
                className={`hl-timeline-node ${selectedCandidate.id === c.id ? 'active' : ''}`}
                onClick={() => setSelectedCandidate(c)}
              >
                <span className="hl-tl-dot" />
                <div>
                  <strong>{c.id}</strong>
                  <span>{c.time}</span>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="hazard-link-grid">
        <Card className="candidate-panel">
          <CardHeader>
            <CardTitle>Candidate reports (3)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="candidate-list">
              {candidates.map((candidate, index) => (
                <article
                  className={`candidate-report ${selectedCandidate.id === candidate.id ? 'candidate-selected' : ''}`}
                  key={candidate.id}
                >
                  <div className="candidate-report-marker" aria-hidden="true">
                    {index + 1}
                  </div>
                  <div>
                    <div className="candidate-report-heading">
                      <strong>{candidate.id}</strong>
                      <span>{candidate.time}</span>
                    </div>
                    <h3>{candidate.title}</h3>
                    <p>{candidate.description}</p>
                    <span className="candidate-category">{candidate.category}</span>
                    <Button
                      type="button"
                      variant={selectedCandidate.id === candidate.id ? 'secondary' : 'outline'}
                      size="sm"
                      className="candidate-open-button"
                      onClick={() => setSelectedCandidate(candidate)}
                    >
                      Review this report
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </CardContent>
        </Card>

        <aside className="link-evidence-column" aria-label="Matching explanation and confirmation">
          <Card>
            <CardHeader><CardTitle>Cross-factory isolation check</CardTitle></CardHeader>
            <CardContent>
              <div className="isolation-check">
                <Factory aria-hidden="true" />
                <div>
                  <strong>All candidates belong to the same facility</strong>
                  <p>A similar report from another factory would remain separate and would not be offered for automatic linking.</p>
                </div>
                <StatusBadge label="Isolation passed" variant="outline" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Selected report</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="selected-report-details">
                <div><dt>Reference</dt><dd>{selectedCandidate.id}</dd></div>
                <div><dt>Factory</dt><dd>{selectedCandidate.factory}</dd></div>
                <div><dt>Area</dt><dd>{selectedCandidate.area}</dd></div>
                <div><dt>Asset</dt><dd>{selectedCandidate.assetId ?? 'Not supplied'}</dd></div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Matching explanation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="matching-signals">
                <div className="matching-signals-heading">
                  <strong>Available matching signals</strong>
                  <StatusBadge label="Uncertain match" variant="secondary" />
                </div>
                <ul>
                  <li>
                    <CheckCircle2 aria-hidden="true" />
                    <span><strong>Supporting:</strong> Similar machinery-guard hazards</span>
                  </li>
                  <li>
                    <CheckCircle2 aria-hidden="true" />
                    <span><strong>Supporting:</strong> Nearby sewing-floor context</span>
                  </li>
                  <li>
                    <CheckCircle2 aria-hidden="true" />
                    <span><strong>Supporting:</strong> Reports occurred within two working days</span>
                  </li>
                  <li>
                    <AlertTriangle aria-hidden="true" />
                    <span><strong>Contradiction:</strong> Individual machine positions were not supplied for every report</span>
                  </li>
                  <li>
                    <AlertTriangle aria-hidden="true" />
                    <span><strong>Unknown:</strong> Asset identifiers and confirmed shared root cause are not available</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Context</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="link-context-list">
                <div>
                  <dt><Factory aria-hidden="true" /> Factory</dt>
                  <dd>Dhaka RMG Facility · Unit A</dd>
                </div>
                <div>
                  <dt><MapPin aria-hidden="true" /> Area</dt>
                  <dd>Sewing floor · Line 2 / nearby line</dd>
                </div>
                <div>
                  <dt><AlertTriangle aria-hidden="true" /> Uncertainty</dt>
                  <dd>Semantic and contextual similarity only</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Human confirmation</CardTitle>
            </CardHeader>
            <CardContent>
              {decision === 'pending' ? (
                <div className="human-decision-actions">
                  <p>Confirm only after reviewing the evidence and deciding that the reports share the case context.</p>
                  {!canDecide && <p className="role-readonly-note">Only a Safety Officer or Admin can record a HazardLink decision.</p>}
                  <div>
                    <Button disabled={!canDecide} onClick={() => setPendingDecision('confirmed')}>
                      <CheckCircle2 aria-hidden="true" /> Confirm relationship
                    </Button>
                    <Button disabled={!canDecide} variant="outline" onClick={() => setPendingDecision('rejected')}>
                      <CircleX aria-hidden="true" /> Reject relationship
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="decision-result" role="status">
                  {decision === 'confirmed' ? (
                    <CheckCircle2 aria-hidden="true" />
                  ) : (
                    <CircleX aria-hidden="true" />
                  )}
                  <div>
                    <strong>{decision === 'confirmed' ? 'Relationship confirmed' : 'Relationship rejected'}</strong>
                    <p>Decision recorded in the case timeline. Reports remain preserved individually.</p>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setDemoHazardLinkDecision('pending')}>
                    Reset decision
                  </Button>
                </div>
              )}
              <Button
                variant="link"
                className="open-linked-case"
                onClick={() => navigate('/operations/cases/CASE-2026-024')}
              >
                Open linked case <ArrowRight aria-hidden="true" />
              </Button>
            </CardContent>
          </Card>
        </aside>
      </div>

      <Dialog open={pendingDecision !== null} onOpenChange={(open) => !open && setPendingDecision(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{pendingDecision === 'confirmed' ? 'Confirm this relationship?' : 'Reject this relationship?'}</DialogTitle>
            <DialogDescription>
              This officer decision will be recorded in the case timeline. Reports remain separate source observations.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingDecision(null)}>Cancel</Button>
            <Button
              variant={pendingDecision === 'rejected' ? 'destructive' : 'default'}
              onClick={() => {
                if (pendingDecision) setDemoHazardLinkDecision(pendingDecision)
                setPendingDecision(null)
              }}
            >
              {pendingDecision === 'confirmed' ? 'Confirm relationship' : 'Reject suggestion'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
    </Localized>
  )
}
