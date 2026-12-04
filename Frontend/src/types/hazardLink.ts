export type HazardLinkDecision = 'pending' | 'confirmed' | 'rejected'

export type CandidateReport = {
  id: string
  time: string
  title: string
  description: string
  category: string
  factory: string
  area: string
  assetId: string | null
}

export type MatchingEvidence = {
  supporting: string[]
  contradictions: string[]
  unknown: string[]
  uncertainty: string
}
