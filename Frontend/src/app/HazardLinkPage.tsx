import { AlertTriangle, ArrowRight, CheckCircle2, CircleX, Factory, MapPin } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { PageHeader } from '@/components/shared/PageHeader'
import { DemoDataBoundary } from '@/components/shared/DemoDataBoundary'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { setDemoHazardLinkDecision, useDemoWorkflow } from '@/demo/demoWorkflow'
import type { CandidateReport, HazardLinkDecision } from '@/types/hazardLink'
import { usePreviewRole } from './roleContext'
import './RouteGroups.css'

const candidates: CandidateReport[] = [
  {
    id: 'REP-2026-0118',
    time: '02 Dec 2026, 09:42',
    title: 'Loose machine guard',
    description: 'Fabric caught on an exposed moving part near sewing machine position 14.',
    category: 'H04 · Machinery hazards',
    factory: 'Sample RMG facility · Bangladesh',
    area: 'Sewing floor · Line 2',
    assetId: 'Machine 14',
  },
  {
    id: 'REP-2026-0119',
    time: '02 Dec 2026, 11:18',
    title: 'Guard vibration and fabric snag',
    description: 'Machine guard vibrates while running and fabric has snagged at the same workstation.',
    category: 'H04 · Machinery hazards',
    factory: 'Sample RMG facility · Bangladesh',
    area: 'Sewing floor · Line 2',
    assetId: null,
  },
  {
    id: 'REP-2026-0124',
    time: '03 Dec 2026, 14:05',
    title: 'Guard needs tightening',
    description: 'The guard on a nearby machine appears unsecured and may allow contact with moving parts.',
    category: 'H04 · Machinery hazards',
    factory: 'Sample RMG facility · Bangladesh',
    area: 'Sewing floor · nearby line',
    assetId: null,
  },
]

export function HazardLinkPage() {
  const navigate = useNavigate()
  const workflow = useDemoWorkflow()
  const decision = workflow.hazardLinkDecision
  const canDecide = usePreviewRole() === 'officer'
  const [pendingDecision, setPendingDecision] = useState<Exclude<HazardLinkDecision, 'pending'> | null>(null)
  const [selectedCandidate, setSelectedCandidate] = useState(candidates[0])

  return (
    <section className="hazard-link-page" aria-labelledby="hazard-link-title">
      <PageHeader
        eyebrow="Operations / HazardLink"
        title="Candidate hazard relationship"
        titleId="hazard-link-title"
        description="Three separate reports · Sample records · Human review required"
        actions={
          <StatusBadge
            label={decision === 'pending' ? 'AI-suggested · Pending review' : decision === 'confirmed' ? 'Human-confirmed' : 'Human-rejected'}
            variant={decision === 'pending' ? 'secondary' : decision === 'confirmed' ? 'outline' : 'destructive'}
          />
        }
      />

      <div className="sample-data-notice" role="note">
        Sample records for interface review only · Suggested relationships are not evidence of a shared cause.
        Decisions remain in this browser session and are not sent to an operational service.
      </div>

      <DemoDataBoundary label="HazardLink candidates">
      <div className="hazard-link-grid">
        <Card className="candidate-panel">
          <CardHeader>
            <CardTitle>Candidate reports</CardTitle>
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

        <aside className="link-evidence-column" aria-label="Matching evidence">
          <Card>
            <CardHeader>
              <CardTitle>Relationship map</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relationship-map" aria-label="Simple suggested relationship view">
                <div className="relationship-source">Candidate reports</div>
                <div className="relationship-lines" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="relationship-target">
                  <strong>Shared review topic</strong>
                  <span>Machinery guard</span>
                  <StatusBadge label="Suggestion only" variant="secondary" />
                </div>
              </div>
              <p className="relationship-map-note">
                Lines show matching context for review; they do not confirm one shared cause or physical root cause.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Cross-factory isolation check</CardTitle></CardHeader>
            <CardContent>
              <div className="isolation-check">
                <Factory aria-hidden="true" />
                <div>
                  <strong>All candidates belong to the same sample factory</strong>
                  <p>A similar report from another factory would remain separate and would not be offered for automatic linking.</p>
                </div>
                <StatusBadge label="Passed mock rule" variant="outline" />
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
              <CardTitle>Why these reports were suggested</CardTitle>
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
                  <dd>Sample RMG facility · Bangladesh</dd>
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
              <CardTitle>Human decision</CardTitle>
            </CardHeader>
            <CardContent>
              {decision === 'pending' ? (
                <div className="human-decision-actions">
                  <p>Confirm only after reviewing the evidence and deciding that the reports share the case context.</p>
                  {!canDecide && <p className="role-readonly-note">Only the safety-officer demo role can record a HazardLink decision.</p>}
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
                    <strong>{decision === 'confirmed' ? 'Relationship confirmed in this session' : 'Relationship rejected in this session'}</strong>
                    <p>In a live workflow, this decision would require a server response and authorized officer permissions.</p>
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
      </DemoDataBoundary>

      <Dialog open={pendingDecision !== null} onOpenChange={(open) => !open && setPendingDecision(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{pendingDecision === 'confirmed' ? 'Confirm this relationship?' : 'Reject this relationship?'}</DialogTitle>
            <DialogDescription>
              This mock officer decision will be shared with the case timeline. Reports remain separate source observations.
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
  )
}
