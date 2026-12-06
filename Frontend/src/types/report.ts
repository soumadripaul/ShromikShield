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
  machineAssetId?: string
  immediateDanger?: boolean
}

export type StoredEvidence = {
  name: string
  type: string
  size: number
}

export type Report = Omit<ReportCreateInput, 'originalAudio' | 'photoEvidence'> & {
  originalAudio: StoredEvidence | null
  photoEvidence: StoredEvidence | null
  isSampleData: true
  reference: string
  createdAt: string
}

export interface ReportService {
  create(input: ReportCreateInput): Promise<Report>
  findByReference(reference: string): Promise<Report | null>
}
