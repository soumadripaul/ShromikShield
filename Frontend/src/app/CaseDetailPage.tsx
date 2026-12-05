import { AlertTriangle, CheckCircle2, Clock3, FileImage, ShieldCheck, Users } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  addDemoRemediationEvidence,
  setDemoVerification,
  updateDemoAction,
  updateDemoAssignment,
  useDemoWorkflow,
  type DemoActionStatus,
} from '@/demo/demoWorkflow'
import { usePreviewRole } from './roleContext'
import { Localized, useI18n } from '@/i18n/I18nContext'
import './RouteGroups.css'

type ActionStatus = DemoActionStatus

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
  const { locale } = useI18n()
  const navigate = useNavigate()
  const workflow = useDemoWorkflow()
  const sharedCase = workflow.caseState
  const currentRole = usePreviewRole()
  const canManageAction = currentRole === 'officer' || currentRole === 'admin'
  const canVerify = currentRole === 'officer' || currentRole === 'admin'
  const [selectedSourceReference, setSelectedSourceReference] = useState(linkedSourceReports[0].reference)
  const [officer, setOfficer] = useState(sharedCase.assignedOfficer)
  const [actionOwner, setActionOwner] = useState(sharedCase.actionOwner)
  const [draftOfficer, setDraftOfficer] = useState(officer)
  const [draftActionOwner, setDraftActionOwner] = useState(actionOwner)
  const [assignmentSaved, setAssignmentSaved] = useState(false)
  const [actionDescription, setActionDescription] = useState(sharedCase.actionDescription)
  const [actionDueDate, setActionDueDate] = useState(sharedCase.actionDueDate)
  const [actionStatus, setActionStatus] = useState<ActionStatus>(sharedCase.actionStatus)
  const [draftActionDescription, setDraftActionDescription] = useState(actionDescription)
  const [draftActionDueDate, setDraftActionDueDate] = useState(actionDueDate)
  const [draftActionStatus, setDraftActionStatus] = useState<ActionStatus>(actionStatus)
  const [actionEditorOpen, setActionEditorOpen] = useState(false)
  const [actionSaved, setActionSaved] = useState(false)
  const verificationDecision = sharedCase.verificationDecision
  const [verificationNote, setVerificationNote] = useState(sharedCase.verificationNote)
  const [verificationError, setVerificationError] = useState('')
  const reopeningRequest = sharedCase.workerReopeningRequest

  if (caseId !== 'CASE-2026-024') {
    return (
      <Localized>
      <section className="case-detail-page" aria-labelledby="case-not-found-title">
        <PageHeader
          eyebrow="Operations"
          title="Case not available"
          titleId="case-not-found-title"
          description="Case record CASE-2026-024 is active."
          actions={
            <Button variant="outline" onClick={() => navigate('/operations/cases/CASE-2026-024')}>
              Open CASE-2026-024
            </Button>
          }
        />
      </section>
      </Localized>
    )
  }

  function saveAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setOfficer(draftOfficer)
    setActionOwner(draftActionOwner)
    updateDemoAssignment(draftOfficer, draftActionOwner)
    setAssignmentSaved(true)
  }

  function saveAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draftActionDescription.trim() || !draftActionDueDate) return

    setActionDescription(draftActionDescription.trim())
    setActionDueDate(draftActionDueDate)
    setActionStatus(draftActionStatus)
    updateDemoAction(draftActionDescription.trim(), draftActionDueDate, draftActionStatus)
    setActionSaved(true)
  }

  function formatCaseDate(dateValue: string) {
    const date = new Date(`${dateValue}T00:00:00`)
    return Number.isNaN(date.getTime())
      ? 'Not provided'
      : date.toLocaleDateString(locale, {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
  }

  function recordVerification(decision: 'verified' | 'reopened') {
    setVerificationError('')
    try {
      setDemoVerification(decision, verificationNote.trim())
      if (decision === 'reopened') setActionStatus('in-progress')
    } catch (error) {
      setVerificationError(error instanceof Error ? error.message : 'The demo verification could not be recorded.')
    }
  }

  return (
    <Localized>
    <section className="case-detail-page" aria-labelledby="case-detail-title">
      <PageHeader
        eyebrow="Operations / Case Management & ShieldVerify"
        title="Machinery guard review"
        titleId="case-detail-title"
        description="Case CASE-2026-024 · Dhaka RMG Facility · 1–4 Dec 2026"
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

      <div className="case-command-strip" aria-label="Case key details">
        <div><span>Case ID</span><strong>CASE-2026-024</strong></div>
        <div><span>Assigned officer</span><strong>{officer}</strong></div>
        <div><span>Action owner</span><strong>{actionOwner}</strong></div>
        <div><span>Deadline</span><strong>{formatCaseDate(actionDueDate)}</strong></div>
        <div>
          <span>ShieldVerify</span>
          <strong>
            {verificationDecision === 'verified' ? 'Verified closure' : verificationDecision === 'reopened' ? 'Reopened' : 'Pending verification'}
          </strong>
        </div>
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
                <dd>Dhaka RMG Facility · Unit A · Sewing floor · Line 2</dd>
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

        <Card className="shieldverify-card">
          <CardHeader className="shieldverify-card-header">
            <CardTitle><ShieldCheck size={17} aria-hidden="true" /> ShieldVerify review</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="verifier-review">
              <div className="verifier-identity">
                <StatusBadge label={canVerify ? 'Verification controls enabled' : 'Read-only for current role'} variant="secondary" />
                <span>{currentRole === 'admin' ? 'Admin — Full Authority' : 'Safety Officer — Shift A'}</span>
              </div>
              <p>
                Separate action completion from closure. Review the remediation evidence
                and inspection note before recording a closure verification decision.
              </p>
              <label htmlFor="verification-note">Inspection note</label>
              <Textarea
                id="verification-note"
                value={verificationNote}
                onChange={(event) => setVerificationNote(event.target.value)}
                rows={3}
                placeholder="Record an inspection observation"
                disabled={!canVerify}
              />
              <div className="verifier-actions">
                <Button
                  type="button"
                  size="sm"
                  disabled={!canVerify || actionStatus !== 'completed' || !sharedCase.remediationEvidenceName || !verificationNote.trim()}
                  onClick={() => recordVerification('verified')}
                >
                  <ShieldCheck aria-hidden="true" />
                  Verify closure
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!canVerify || !verificationNote.trim()}
                  onClick={() => recordVerification('reopened')}
                >
                  Reopen case
                </Button>
              </div>
              <ul className="verification-checklist">
                <li data-complete={actionStatus === 'completed'}>Corrective action marked completed</li>
                <li data-complete={Boolean(sharedCase.remediationEvidenceName)}>Remediation evidence attached</li>
                <li data-complete={Boolean(verificationNote.trim())}>Inspection note recorded</li>
              </ul>
              {verificationError && <p className="inline-error" role="alert">{verificationError}</p>}
            </div>
          </CardContent>
        </Card>

        {reopeningRequest && (
          <Card>
            <CardHeader>
              <CardTitle>Worker reopening request</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="worker-reopen-request">
                <StatusBadge label="Pending officer review" variant="secondary" />
                <p>{reopeningRequest.reason}</p>
                <span>{reopeningRequest.reference} · Submitted by worker representative</span>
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
                      : sharedCase.remediationEvidenceName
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
                        <blockquote data-i18n-skip>{source.original}</blockquote>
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
                {workflow.hazardLinkDecision !== 'pending' && (
                  <li>
                    <span className="timeline-marker" />
                    <div>
                      <strong>HazardLink relationship {workflow.hazardLinkDecision}</strong>
                      <p>Safety officer review · Human decision</p>
                    </div>
                  </li>
                )}
                {workflow.recurrenceDecision !== 'pending' && (
                  <li>
                    <span className="timeline-marker" />
                    <div>
                      <strong>Recurrence suggestion {workflow.recurrenceDecision}</strong>
                      <p>Compared with CASE-2026-009 · Human officer decision</p>
                    </div>
                  </li>
                )}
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
                {sharedCase.remediationEvidenceName ? (
                  <div className="remediation-evidence">
                    <FileImage aria-hidden="true" />
                    <div>
                      <strong>{sharedCase.remediationEvidenceName}</strong>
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
                    disabled={!canManageAction}
                    onChange={(event) => {
                      const file = event.target.files?.[0] ?? null
                      if (file) addDemoRemediationEvidence(file.name)
                    }}
                  />
                </div>
                {canManageAction ? (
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
                ) : (
                  <p className="role-readonly-note">Only a Safety Officer or Admin can update corrective actions.</p>
                )}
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
                        Corrective action updated and logged to the case timeline.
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
                <p>No audio or photo attachments were included in the initial report.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Audit trail</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="audit-list">
                {workflow.audit.map((event) => (
                  <li key={event.id}>
                    <CheckCircle2 aria-hidden="true" />
                    <div>
                      <strong>{event.title}</strong>
                      <span>{event.time} · {event.actor}</span>
                      <span>{event.detail}</span>
                    </div>
                  </li>
                ))}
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
                    disabled={!canManageAction}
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
                    disabled={!canManageAction}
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
                <Button type="submit" size="sm" disabled={!canManageAction}>
                  <Users aria-hidden="true" />
                  Save assignment
                </Button>
                {assignmentSaved && (
                  <p className="assignment-success" role="status">
                    Assignment updated and logged to the case audit trail.
                  </p>
                )}
                {!canManageAction && <p className="role-readonly-note">Assignment is read-only for the current role.</p>}
              </form>
            </CardContent>
          </Card>
        </aside>
      </div>
    </section>
    </Localized>
  )
}
