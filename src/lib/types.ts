export type CheckStatus =
  | 'clean'
  | 'low'
  | 'medium'
  | 'high'
  | 'critical'
  | 'unknown'
  | 'not_configured'
  | 'not_checked'
  | 'error'

export type IpNetworkType = 'residential' | 'mobile' | 'hosting' | 'unknown'

export type IpProfile = {
  ip: string
  country?: string
  region?: string
  city?: string
  timezone?: string
  latitude?: number
  longitude?: number
  isp?: string
  organization?: string
  asn?: string
  asnName?: string
  networkType: IpNetworkType
  provider: string
}

export type DetectionItem = {
  key: string
  label: string
  status: CheckStatus
  summary: string
  evidence: string[]
  recommendation: string
  scoreImpact: number
}

export type WebRtcCandidate = {
  type: 'local' | 'public' | 'masked' | 'unknown'
  value: string
}

export type WebRtcResult = {
  supported: boolean
  candidates: WebRtcCandidate[]
  error?: string
}

export type ScoreBand = {
  label: string
  description: string
}

export type ScoreResult = {
  score: number
  band: ScoreBand
  positive: string[]
  negative: string[]
  neutral: string[]
}

export type AuditReport = {
  createdAt: string
  ip?: IpProfile
  webRtc: WebRtcResult
  detections: DetectionItem[]
  score: ScoreResult
}
