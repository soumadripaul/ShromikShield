import { beforeEach, describe, expect, it } from 'vitest'
import { sampleReportService } from './reportService'

describe('sample report service', () => {
  beforeEach(() => {
    // Each test uses a separate service instance behavior where reference lookup remains in memory.
  })

  it('creates a text report with a labelled sample reference and preserves the original text', async () => {
    const report = await sampleReportService.create({
      type: 'hazard',
      originalText: 'Loose guard near machine 14.',
      originalAudio: null,
      photoEvidence: null,
      protectedReportingRequested: false,
      location: {
        factory: 'Sample RMG facility',
        building: 'Building A',
        floor: 'Floor 3',
        department: 'Sewing',
      },
    })

    expect(report.reference).toMatch(/^SS-2026-\d{6}$/)
    expect(report.isSampleData).toBe(true)
    expect(report.originalText).toBe('Loose guard near machine 14.')
  })

  it('retains the report for sample reference lookup', async () => {
    const report = await sampleReportService.create({
      type: 'near-miss',
      originalText: 'A fabric roll nearly fell.',
      originalAudio: null,
      photoEvidence: null,
      protectedReportingRequested: false,
      location: {
        factory: 'Sample RMG facility',
        building: 'Building A',
        floor: 'Floor 2',
        department: 'Finishing',
      },
    })

    await expect(sampleReportService.findByReference(report.reference)).resolves.toEqual(report)
  })
})
