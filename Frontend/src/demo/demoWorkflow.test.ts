import { beforeEach, describe, expect, it } from 'vitest'
import {
  addDemoRemediationEvidence,
  createDemoReport,
  findDemoReport,
  requestDemoReopening,
  resetDemoWorkflow,
  setDemoHazardLinkDecision,
  setDemoVerification,
  updateDemoAction,
} from './demoWorkflow'

describe('shared demo workflow', () => {
  beforeEach(() => {
    window.localStorage.clear()
    resetDemoWorkflow()
  })

  it('preserves a worker report for reference tracking and case reopening', () => {
    const report = createDemoReport({
      type: 'hazard',
      originalText: 'Loose guard near machine 14.',
      originalAudio: null,
      photoEvidence: null,
      protectedReportingRequested: true,
      location: {
        factory: 'Factory A — demo',
        building: 'Building A',
        floor: 'Floor 3',
        department: 'Sewing',
      },
    })

    expect(findDemoReport(report.reference)?.originalText).toBe('Loose guard near machine 14.')
    requestDemoReopening(report.reference, 'The guard is still loose.')
    expect(findDemoReport(report.reference)?.status).toBe('reopened')
    expect(window.localStorage.getItem('shromikshield-demo-workflow-v2')).toContain('The guard is still loose.')
  })

  it('shares a HazardLink decision with the case workflow store', () => {
    setDemoHazardLinkDecision('confirmed')
    expect(window.localStorage.getItem('shromikshield-demo-workflow-v2')).toContain('HazardLink relationship confirmed')
  })

  it('prevents verified closure until action completion and remediation evidence exist', () => {
    expect(() => setDemoVerification('verified', 'Guard inspected.')).toThrow(/must be completed/i)

    updateDemoAction('Repair and secure machine guard', '2026-12-06', 'completed')
    expect(() => setDemoVerification('verified', 'Guard inspected.')).toThrow(/evidence is required/i)

    addDemoRemediationEvidence('guard-repair.jpg')
    expect(() => setDemoVerification('verified', 'Guard inspected and secured.')).not.toThrow()
    expect(window.localStorage.getItem('shromikshield-demo-workflow-v2')).toContain('Closure verified')
  })
})
