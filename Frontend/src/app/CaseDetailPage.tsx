import { AlertTriangle, CheckCircle2, Clock3, FileImage, ShieldCheck, Users } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import './RouteGroups.css'

type ActionStatus = 'planned' | 'in-progress' | 'completed'

const linkedSourceReports = [
  {
    reference: 'REP-2026-0118',
    submitted: '02 Dec 2026',
    title: 'Loose machine guard',
    original: 'Sewing machine guard near position 14 is loose. Fabric caught in the exposed moving part twice today.',
    evidence: 'Original text · Worker representative',
  },
  {
    reference: 'REP-2026-0119',
    submitted: '02 Dec 2026',
    title: 'Guard vibration and fabric snag',
    original: 'The guard vibrates while the sewing machine is running. Fabric snagged near the edge this morning.',
    evidence: 'Original text · Worker representative',
  },
  {
    reference: 'REP-2026-0124',
    submitted: '03 Dec 2026',
    title: 'Guard needs tightening',
    original: 'The guard on a nearby sewing machine looks unsecured. No machine number was recorded.',
    evidence: 'Original text · No photo supplied',
  },
]

const actionStatusLabels: Record<ActionStatus, string> = {
  planned: 'Planned',
  'in-progress': 'In progress',
  completed: 'Action completed',
}

export function CaseDetailPage({ caseId }: { caseId: string }) {
  const navigate = useNavigate()
  const [selectedSourceReference, setSelectedSourceReference] = useState(linkedSourceReports[0].reference)
  const [officer, setOfficer] = useState('Safety officer — Shift A')
  const [actionOwner, setActionOwner] = useState('Line maintenance team')
  const [draftOfficer, setDraftOfficer] = useState(officer)
  const [draftActionOwner, setDraftActionOwner] = useState(actionOwner)
  const [assignmentSaved, setAssignmentSaved] = useState(false)
  const [assignmentAudit, setAssignmentAudit] = useState<
    { officer: string; actionOwner: string } | null
  >(null)
  const [actionDescription, setActionDescription] = useState('Repair and secure machine guard')
  const [actionDueDate, setActionDueDate] = useState('2026-12-04')
  const [actionStatus, setActionStatus] = useState<ActionStatus>('in-progress')
  const [draftActionDescription, setDraftActionDescription] = useState(actionDescription)
  const [draftActionDueDate, setDraftActionDueDate] = useState(actionDueDate)
  const [draftActionStatus, setDraftActionStatus] = useState<ActionStatus>(actionStatus)
  const [actionEditorOpen, setActionEditorOpen] = useState(false)
  const [actionSaved, setActionSaved] = useState(false)
  const [actionAudit, setActionAudit] = useState<string | null>(null)
  const [remediationFile, setRemediationFile] = useState<File | null>(null)
  const [verificationDecision, setVerificationDecision] = useState<'pending' | 'verified' | 'reopened'>('pending')
  const [verificationNote, setVerificationNote] = useState('')
  const [reopeningRequest] = useState<{
    reason: string
    submitted: boolean
  }>({ reason: 'Guard remains loose after maintenance; another worker reported movement.', submitted: true })

  if (caseId !== 'CASE-2026-024') {
    return (
      <section className="case-detail-page" aria-labelledby="case-not-found-title">
        <PageHeader
          eyebrow="Operations"
          title="Case not available"
          titleId="case-not-found-title"
          description="Sample case records are available for CASE-2026-024 only."
          actions={
            <Button variant="outline" onClick={() => navigate('/operations/cases/CASE-2026-024')}>
              Open sample case
            </Button>
          }
        />
        <div className="sample-data-notice" role="note">
          Sample records only · Not connected to live case data or an operational service.
        </div>
      </section>
    )
  }

  function saveAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setOfficer(draftOfficer)
    setActionOwner(draftActionOwner)
    setAssignmentAudit({ officer: draftOfficer, actionOwner: draftActionOwner })
    setAssignmentSaved(true)
  }

  function saveAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draftActionDescription.trim() || !draftActionDueDate) return

    setActionDescription(draftActionDescription.trim())
    setActionDueDate(draftActionDueDate)
    setActionStatus(draftActionStatus)
    setActionAudit(actionStatusLabels[draftActionStatus])
    setActionSaved(true)
  }

  function formatCaseDate(dateValue: string) {
    const date = new Date(`${dateValue}T00:00:00`)
    return Number.isNaN(date.getTime())
      ? 'Not provided'
      : date.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
  }

  return (
    <section className="case-detail-page" aria-labelledby="case-detail-title">
      <PageHeader
        eyebrow="Operations / Case management"
        title="Machinery guard review"
        titleId="case-detail-title"
        description="Case CASE-2026-024 · Sample records · 1–4 Dec 2026"
        actions={
          <div className="case-header-actions">
            <StatusBadge
              label={actionStatusLabels[actionStatus]}
              variant={actionStatus === 'completed' ? 'outline' : 'secondary'}
            />
            <StatusBadge
              label={
                verificationDecision === 'verified'
                  ? 'Verified closure'
                  : verificationDecision === 'reopened'
                    ? 'Reopened for action'
                    : 'Verification pending'
              }
              variant={verificationDecision === 'verified' ? 'outline' : 'secondary'}
            />
          </div>
        }
      />

      <div className="sample-data-notice" role="note">
        Sample case, report and audit records for interface review only · Not connected to live factory data.
        Changes remain in this browser session and are not sent to an operational service.
      </div>

      <div className="case-summary-grid">
        <Card>
          <CardHeader>
            <CardTitle>Case summary</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="case-details-list">
              <div>
                <dt>Status</dt>
                <dd>{actionStatusLabels[actionStatus]} — verification pending</dd>
              </div>
              <div>
                <dt>Priority</dt>
                <dd><StatusBadge label="High priority — human review" variant="destructive" /></dd>
              </div>
              <div>
                <dt>Hazard category</dt>
                <dd>H04 · Machinery hazards</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>Sample RMG facility · Bangladesh · Sewing floor · Line 2</dd>
              </div>
              <div>
                <dt>Assigned officer</dt>
                <dd>{officer}</dd>
              </div>
              <div>
                <dt>Action owner</dt>
                <dd>{actionOwner}</dd>
              </div>
              <div>
                <dt>Due date</dt>
                <dd>{formatCaseDate(actionDueDate)}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>ShieldVerify review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="verifier-review">
              <p>
                Separate action completion from closure. Review the remediation evidence
                and inspection note before recording a verifier decision.
              </p>
              <label htmlFor="verification-note">Verifier inspection note</label>
              <Textarea
                id="verification-note"
                value={verificationNote}
                onChange={(event) => setVerificationNote(event.target.value)}
                rows={3}
                placeholder="Record an inspection observation"
              />
              <div className="verifier-actions">
                <Button
                  type="button"
                  size="sm"
                  disabled={!remediationFile}
                  onClick={() => setVerificationDecision('verified')}
                >
                  <ShieldCheck aria-hidden="true" />
                  Verify closure
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setVerificationDecision('reopened')}
                >
                  Reopen case
                </Button>
              </div>
              {!remediationFile && (
                <p className="verifier-help">Add remediation evidence before verification.</p>
              )}
            </div>
          </CardContent>
        </Card>

        {reopeningRequest.submitted && (
          <Card>
            <CardHeader>
              <CardTitle>Worker reopening request</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="worker-reopen-request">
                <StatusBadge label="Pending officer review" variant="secondary" />
                <p>{reopeningRequest.reason}</p>
                <span>Submitted by worker representative · 04 Dec 2026</span>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Verification status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="verification-state">
              <Clock3 aria-hidden="true" />
              <div>
                <strong>
                  {verificationDecision === 'verified'
                    ? 'Verified closure'
                    : verificationDecision === 'reopened'
                      ? 'Case reopened'
                      : remediationFile
                        ? 'Evidence ready for verifier review'
                        : 'Awaiting remediation evidence'}
                </strong>
                <p>
                  {verificationDecision === 'pending'
                    ? 'Action completion is separate from verified closure.'
                    : verificationDecision === 'verified'
                      ? 'Authorized verifier decision: closure confirmed.'
                      : 'Authorized verifier decision: corrective action reopened.'}
                </p>
              </div>
            </div>
            <div className="verification-gap">
              <span>Verification</span>
              <strong>
                {verificationDecision === 'pending'
                  ? 'Not completed'
                  : verificationDecision === 'verified'
                    ? 'Verified'
                    : 'Reopened'}
              </strong>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="case-content-grid">
        <div className="case-main-column">
          <Card>
            <CardHeader>
              <CardTitle>Linked source reports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="source-report-list">
                {linkedSourceReports.map((source) => (
                  <article
                    className={`source-report ${selectedSourceReference === source.reference ? 'source-report-selected' : ''}`}
                    key={source.reference}
                  >
                    <button
                      type="button"
                      className="source-report-select"
                      aria-expanded={selectedSourceReference === source.reference}
                      onClick={() => setSelectedSourceReference(source.reference)}
                    >
                      <div className="source-report-heading">
                        <div>
                          <strong>{source.reference}</strong>
                          <span>Submitted {source.submitted}</span>
                        </div>
                        <StatusBadge label={source.reference === 'REP-2026-0118' ? 'Human-linked' : 'Candidate'} variant="secondary" />
                      </div>
                      <h3>{source.title}</h3>
                    </button>
                    {selectedSourceReference === source.reference && (
                      <div className="source-report-detail">
                        <h3>Original worker submission</h3>
                        <blockquote>{source.original}</blockquote>
                        <p className="source-report-note">
                          {source.evidence} · Preserved separately from AI-derived matching.
                        </p>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Case timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="case-timeline">
                <li>
                  <span className="timeline-marker" />
                  <div>
                    <strong>Report submitted</strong>
                    <p>02 Dec 2026 · Worker representative</p>
                  </div>
                </li>
                <li>
                  <span className="timeline-marker" />
                  <div>
                    <strong>Officer opened the case</strong>
                    <p>02 Dec 2026 · Safety officer — Shift A</p>
                  </div>
                </li>
                <li>
                  <span className="timeline-marker" />
                  <div>
                    <strong>Corrective action assigned</strong>
                    <p>03 Dec 2026 · Line maintenance team</p>
                  </div>
                </li>
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Corrective action</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="action-card">
                <div className="action-card-heading">
                  <div>
                    <strong>{actionDescription}</strong>
                    <p>Line 2 · Sewing machine position 14</p>
                  </div>
                  <StatusBadge
                    label={actionStatusLabels[actionStatus]}
                    variant={actionStatus === 'completed' ? 'outline' : 'secondary'}
                  />
                </div>
                <dl className="action-details">
                  <div><dt>Owner</dt><dd>{actionOwner}</dd></div>
                  <div><dt>Due</dt><dd>{formatCaseDate(actionDueDate)}</dd></div>
                </dl>
                {remediationFile ? (
                  <div className="remediation-evidence">
                    <FileImage aria-hidden="true" />
                    <div>
                      <strong>{remediationFile.name}</strong>
                      <p>Remediation evidence · Original upload</p>
                    </div>
                    <StatusBadge label="Submitted" variant="outline" />
                  </div>
                ) : (
                  <div className="remediation-empty">
                    <FileImage aria-hidden="true" />
                    <div>
                      <strong>No remediation evidence submitted</strong>
                      <p>Add a photo or inspection record to represent evidence for verifier review.</p>
                    </div>
                  </div>
                )}
                <div className="remediation-upload">
                  <label htmlFor="remediation-evidence">Remediation evidence</label>
                  <Input
                    id="remediation-evidence"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(event) => setRemediationFile(event.target.files?.[0] ?? null)}
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setDraftActionDescription(actionDescription)
                    setDraftActionDueDate(actionDueDate)
                    setDraftActionStatus(actionStatus)
                    setActionSaved(false)
                    setActionEditorOpen((open) => !open)
                  }}
                >
                  {actionEditorOpen ? 'Close action editor' : 'Update action'}
                </Button>
                {actionEditorOpen && (
                  <form className="action-editor-form" onSubmit={saveAction}>
                    <div className="assignment-field">
                      <label htmlFor="action-description">Action description</label>
                      <Textarea
                        id="action-description"
                        value={draftActionDescription}
                        onChange={(event) => {
                          setDraftActionDescription(event.target.value)
                          setActionSaved(false)
                        }}
                        required
                      />
                    </div>
                    <div className="action-editor-grid">
                      <div className="assignment-field">
                        <label htmlFor="action-due-date">Due date</label>
                        <Input
                          id="action-due-date"
                          type="date"
                          value={draftActionDueDate}
                          onChange={(event) => {
                            setDraftActionDueDate(event.target.value)
                            setActionSaved(false)
                          }}
                          required
                        />
                      </div>
                      <div className="assignment-field">
                        <label htmlFor="action-status">Action status</label>
                        <select
                          id="action-status"
                          value={draftActionStatus}
                          onChange={(event) => {
                            setDraftActionStatus(event.target.value as ActionStatus)
                            setActionSaved(false)
                          }}
                        >
                          <option value="planned">Planned</option>
                          <option value="in-progress">In progress</option>
                          <option value="completed">Action completed</option>
                        </select>
                      </div>
                    </div>
                    <Button type="submit" size="sm">
                      Save action
                    </Button>
                    {actionSaved && (
                      <p className="assignment-success" role="status">
                        Action updated in this browser session only; no operational service was notified.
                      </p>
                    )}
                  </form>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <aside className="case-side-column" aria-label="Case evidence and audit">
          <Card>
            <CardHeader>
              <CardTitle>Evidence</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="evidence-preview">
                <div className="evidence-placeholder">
                  <AlertTriangle aria-hidden="true" />
                  <span>Original evidence unavailable</span>
                </div>
                <p>No audio, photo or uploaded evidence is included in this sample record.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Audit trail</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="audit-list">
                <li>
                  <CheckCircle2 aria-hidden="true" />
                  <div>
                    <strong>Case opened</strong>
                    <span>02 Dec 2026 · Safety officer — Shift A</span>
                  </div>
                </li>
                <li>
                  <ShieldCheck aria-hidden="true" />
                  <div>
                    <strong>Action owner assigned</strong>
                    <span>03 Dec 2026 · Safety officer — Shift A</span>
                  </div>
                </li>
                {assignmentAudit && (
                  <li>
                    <Users aria-hidden="true" />
                    <div>
                      <strong>Assignment updated</strong>
                      <span>
                        {assignmentAudit.officer} · {assignmentAudit.actionOwner}
                      </span>
                    </div>
                  </li>
                )}
                {actionAudit && (
                  <li>
                    <CheckCircle2 aria-hidden="true" />
                    <div>
                      <strong>Corrective action updated</strong>
                      <span>{actionAudit}</span>
                    </div>
                  </li>
                )}
                {remediationFile && (
                  <li>
                    <FileImage aria-hidden="true" />
                    <div>
                      <strong>Remediation evidence submitted</strong>
                      <span>{remediationFile.name}</span>
                    </div>
                  </li>
                )}
                {verificationDecision !== 'pending' && (
                  <li>
                    <ShieldCheck aria-hidden="true" />
                    <div>
                      <strong>
                        {verificationDecision === 'verified'
                          ? 'Closure verified'
                          : 'Case reopened'}
                      </strong>
                      <span>Authorized verifier · {verificationNote || 'No additional note'}</span>
                    </div>
                  </li>
                )}
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Assignment</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="assignment-form" onSubmit={saveAssignment}>
                <div className="assignment-field">
                  <label htmlFor="assigned-officer">Assigned officer</label>
                  <select
                    id="assigned-officer"
                    value={draftOfficer}
                    onChange={(event) => {
                      setDraftOfficer(event.target.value)
                      setAssignmentSaved(false)
                    }}
                  >
                    <option>Safety officer — Shift A</option>
                    <option>Senior safety officer</option>
                    <option>Operations supervisor</option>
                  </select>
                </div>
                <div className="assignment-field">
                  <label htmlFor="action-owner">Action owner</label>
                  <select
                    id="action-owner"
                    value={draftActionOwner}
                    onChange={(event) => {
                      setDraftActionOwner(event.target.value)
                      setAssignmentSaved(false)
                    }}
                  >
                    <option>Line maintenance team</option>
                    <option>Electrical maintenance team</option>
                    <option>Production supervisor</option>
                  </select>
                </div>
                <Button type="submit" size="sm">
                  <Users aria-hidden="true" />
                  Save assignment
                </Button>
                {assignmentSaved && (
                  <p className="assignment-success" role="status">
                    Assignment updated in this browser session only; no operational service was notified.
                  </p>
                )}
              </form>
            </CardContent>
          </Card>
        </aside>
      </div>
    </section>
  )
}
