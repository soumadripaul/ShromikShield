export type ReportType = 'incident' | 'near-miss' | 'hazard'

export type ReportCreateInput = {
  type: ReportType
  originalText: string
  originalAudio: File | null
  photoEvidence: File | null
  protectedReportingRequested: boolean
  location?: {
    factory: string
    building: string
    floor: string
    department: string
  }
  transcriptReview?: string
}

export type Report = ReportCreateInput & {
  isSampleData: true
  reference: string
  createdAt: string
}

export interface ReportService {
  create(input: ReportCreateInput): Promise<Report>
  findByReference(reference: string): Promise<Report | null>
}
