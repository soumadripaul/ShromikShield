import { useSyncExternalStore } from 'react'
import type { Report, ReportCreateInput, StoredEvidence } from '@/types/report'
import type { HazardLinkDecision } from '@/types/hazardLink'

export type DemoReport = Report & {
  status: 'received' | 'under-review' | 'action-in-progress' | 'verified' | 'reopened'
  reopeningReason?: string
}

export type RecurrenceDecision = 'pending' | 'confirmed' | 'rejected'
export type DemoActionStatus = 'planned' | 'in-progress' | 'completed'
export type DemoVerificationDecision = 'pending' | 'verified' | 'reopened'

export type DemoAuditEvent = {
  id: string
  title: string
  detail: string
  actor: string
  time: string
}

type DemoCaseState = {
  assignedOfficer: string
  actionOwner: string
  actionDescription: string
  actionDueDate: string
  actionStatus: DemoActionStatus
  remediationEvidenceName: string | null
  verifier: string
  verificationDecision: DemoVerificationDecision
  verificationNote: string
  workerReopeningRequest: { reference: string; reason: string } | null
}

type DemoWorkflowState = {
  nextReferenceNumber: number
  reports: DemoReport[]
  hazardLinkDecision: HazardLinkDecision
  recurrenceDecision: RecurrenceDecision
  caseState: DemoCaseState
  audit: DemoAuditEvent[]
}

const STORAGE_KEY = 'shromikshield-demo-workflow-v2'

const initialState: DemoWorkflowState = {
  nextReferenceNumber: 1,
  reports: [],
  hazardLinkDecision: 'pending',
  recurrenceDecision: 'pending',
  caseState: {
    assignedOfficer: 'Safety officer — Shift A',
    actionOwner: 'Line maintenance team',
    actionDescription: 'Repair and secure machine guard',
    actionDueDate: '2026-12-04',
    actionStatus: 'in-progress',
    remediationEvidenceName: null,
    verifier: 'Authorized verifier — Safety Review',
    verificationDecision: 'pending',
    verificationNote: '',
    workerReopeningRequest: {
      reference: 'REP-2026-0118',
      reason: 'Guard remains loose after maintenance; another worker reported movement.',
    },
  },
  audit: [
    {
      id: 'audit-case-opened',
      title: 'Case opened',
      detail: 'CASE-2026-024 created from reviewed reports',
      actor: 'Safety officer — Shift A',
      time: '02 Dec 2026, 12:10',
    },
    {
      id: 'audit-action-assigned',
      title: 'Corrective action assigned',
      detail: 'Repair and secure machine guard',
      actor: 'Safety officer — Shift A',
      time: '03 Dec 2026, 09:25',
    },
  ],
}

const listeners = new Set<() => void>()
let cachedRaw = ''
let cachedState = initialState

function readState(): DemoWorkflowState {
  if (typeof window === 'undefined') return cachedState
  const raw = window.localStorage.getItem(STORAGE_KEY) ?? ''
  if (raw === cachedRaw) return cachedState
  if (!raw) {
    cachedRaw = ''
    cachedState = initialState
    return cachedState
  }
  try {
    cachedState = { ...initialState, ...JSON.parse(raw) as DemoWorkflowState }
    cachedRaw = raw
  } catch {
    cachedState = initialState
    cachedRaw = ''
  }
  return cachedState
}

function writeState(next: DemoWorkflowState) {
  cachedState = next
  cachedRaw = JSON.stringify(next)
  window.localStorage.setItem(STORAGE_KEY, cachedRaw)
  listeners.forEach((listener) => listener())
}

function updateState(updater: (current: DemoWorkflowState) => DemoWorkflowState) {
  writeState(updater(readState()))
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function evidenceFromFile(file: File | null): StoredEvidence | null {
  return file ? { name: file.name, type: file.type, size: file.size } : null
}

function nowLabel() {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date())
}

function auditEvent(title: string, detail: string, actor: string): DemoAuditEvent {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title,
    detail,
    actor,
    time: nowLabel(),
  }
}

export function useDemoWorkflow() {
  return useSyncExternalStore(subscribe, readState, () => initialState)
}

export function createDemoReport(input: ReportCreateInput): DemoReport {
  if (!input.originalText.trim() && !input.originalAudio) {
    throw new Error('A report needs text or an audio recording.')
  }

  const current = readState()
  const report: DemoReport = {
    ...input,
    originalAudio: evidenceFromFile(input.originalAudio),
    photoEvidence: evidenceFromFile(input.photoEvidence),
    reference: `SS-2026-${String(current.nextReferenceNumber).padStart(6, '0')}`,
    createdAt: new Date().toISOString(),
    isSampleData: true,
    status: 'received',
  }
  writeState({
    ...current,
    nextReferenceNumber: current.nextReferenceNumber + 1,
    reports: [report, ...current.reports],
    audit: [
      ...current.audit,
      auditEvent('Worker report received', report.reference, 'Worker portal demo'),
    ],
  })
  return report
}

export function findDemoReport(reference: string) {
  return readState().reports.find(
    (report) => report.reference.toLowerCase() === reference.trim().toLowerCase(),
  ) ?? null
}

export function requestDemoReopening(reference: string, reason: string) {
  updateState((current) => ({
    ...current,
    reports: current.reports.map((report) =>
      report.reference === reference
        ? { ...report, status: 'reopened', reopeningReason: reason }
        : report,
    ),
    caseState: {
      ...current.caseState,
      workerReopeningRequest: { reference, reason },
    },
    audit: [
      ...current.audit,
      auditEvent('Worker reopening requested', reason, 'Worker representative'),
    ],
  }))
}

export function requestDemoReview(reference: string) {
  updateState((current) => ({
    ...current,
    reports: current.reports.map((report) =>
      report.reference === reference && report.status === 'received'
        ? { ...report, status: 'under-review' }
        : report,
    ),
    audit: [
      ...current.audit,
      auditEvent('Worker requested human review', reference, 'Worker portal demo'),
    ],
  }))
}

export function setDemoHazardLinkDecision(decision: HazardLinkDecision) {
  updateState((current) => ({
    ...current,
    hazardLinkDecision: decision,
    audit: decision === 'pending'
      ? current.audit
      : [
          ...current.audit,
          auditEvent(
            decision === 'confirmed' ? 'HazardLink relationship confirmed' : 'HazardLink relationship rejected',
            'Machinery-guard candidate group',
            'Safety officer — Demo review',
          ),
        ],
  }))
}

export function setDemoRecurrenceDecision(decision: RecurrenceDecision) {
  updateState((current) => ({
    ...current,
    recurrenceDecision: decision,
    audit: decision === 'pending'
      ? current.audit
      : [
          ...current.audit,
          auditEvent(
            decision === 'confirmed' ? 'Possible recurrence confirmed for investigation' : 'Recurrence suggestion rejected',
            'Compared with CASE-2026-009',
            'Safety officer — Demo review',
          ),
        ],
  }))
}

export function updateDemoAssignment(assignedOfficer: string, actionOwner: string) {
  updateState((current) => ({
    ...current,
    caseState: { ...current.caseState, assignedOfficer, actionOwner },
    audit: [
      ...current.audit,
      auditEvent('Assignment updated', `${assignedOfficer} · ${actionOwner}`, 'Safety officer — Demo review'),
    ],
  }))
}

export function updateDemoAction(
  actionDescription: string,
  actionDueDate: string,
  actionStatus: DemoActionStatus,
) {
  updateState((current) => ({
    ...current,
    caseState: {
      ...current.caseState,
      actionDescription,
      actionDueDate,
      actionStatus,
      verificationDecision: actionStatus === 'completed'
        ? current.caseState.verificationDecision
        : 'pending',
    },
    audit: [
      ...current.audit,
      auditEvent('Corrective action updated', `${actionStatus} · due ${actionDueDate}`, 'Safety officer — Demo review'),
    ],
  }))
}

export function addDemoRemediationEvidence(fileName: string) {
  updateState((current) => ({
    ...current,
    caseState: { ...current.caseState, remediationEvidenceName: fileName },
    audit: [
      ...current.audit,
      auditEvent('Remediation evidence submitted', fileName, current.caseState.actionOwner),
    ],
  }))
}

export function setDemoVerification(
  decision: Exclude<DemoVerificationDecision, 'pending'>,
  note: string,
) {
  const current = readState()
  if (decision === 'verified' && current.caseState.actionStatus !== 'completed') {
    throw new Error('The corrective action must be completed before closure can be verified.')
  }
  if (decision === 'verified' && !current.caseState.remediationEvidenceName) {
    throw new Error('Remediation evidence is required before closure can be verified.')
  }
  updateState((state) => ({
    ...state,
    caseState: {
      ...state.caseState,
      verificationDecision: decision,
      verificationNote: note,
      actionStatus: decision === 'reopened' ? 'in-progress' : state.caseState.actionStatus,
    },
    reports: state.reports.map((report) => ({
      ...report,
      status: decision === 'verified' ? 'verified' : 'reopened',
    })),
    audit: [
      ...state.audit,
      auditEvent(
        decision === 'verified' ? 'Closure verified' : 'Case reopened by verifier',
        note || 'No additional inspection note',
        state.caseState.verifier,
      ),
    ],
  }))
}

export function resetDemoWorkflow() {
  window.localStorage.removeItem(STORAGE_KEY)
  cachedRaw = ''
  cachedState = initialState
  listeners.forEach((listener) => listener())
}
