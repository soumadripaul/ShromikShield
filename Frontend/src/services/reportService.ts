import type { Report, ReportCreateInput, ReportService } from '../types/report'

const sampleReports = new Map<string, Report>()
let nextReferenceNumber = 1

export const sampleReportService: ReportService = {
  async create(input: ReportCreateInput): Promise<Report> {
    if (!input.originalText.trim() && !input.originalAudio) {
      throw new Error('A report needs text or an audio recording.')
    }

    const report: Report = {
      ...input,
      isSampleData: true,
      reference: `SS-2026-${String(nextReferenceNumber).padStart(6, '0')}`,
      createdAt: new Date().toISOString(),
    }
    nextReferenceNumber += 1
    sampleReports.set(report.reference.toLowerCase(), report)
    return report
  },

  async findByReference(reference: string): Promise<Report | null> {
    return sampleReports.get(reference.trim().toLowerCase()) ?? null
  },
}

export const reportService: ReportService = sampleReportService
