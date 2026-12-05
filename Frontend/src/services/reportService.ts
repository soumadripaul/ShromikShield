import type { Report, ReportCreateInput, ReportService } from '../types/report'
import { createDemoReport, findDemoReport } from '@/demo/demoWorkflow'

export const sampleReportService: ReportService = {
  async create(input: ReportCreateInput): Promise<Report> {
    return createDemoReport(input)
  },

  async findByReference(reference: string): Promise<Report | null> {
    return findDemoReport(reference)
  },
}

export const reportService: ReportService = sampleReportService
