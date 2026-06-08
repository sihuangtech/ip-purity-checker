import { buildNetworkDetections, buildOptionalProviderDetections, IpWhoProvider } from './providers'
import { scoreReport } from './scoring'
import type { AuditReport } from './types'
import { buildWebRtcDetection, detectWebRtcLeaks } from './webrtc'

export async function runAudit(): Promise<AuditReport> {
  const [ipResult, webRtc] = await Promise.all([new IpWhoProvider().lookup(), detectWebRtcLeaks()])
  const ip = ipResult.ok ? ipResult.value : undefined
  const detections = [
    ...buildNetworkDetections(ip),
    ...buildOptionalProviderDetections(),
    buildWebRtcDetection(webRtc),
  ]

  return {
    createdAt: new Date().toISOString(),
    ip,
    webRtc,
    detections,
    score: scoreReport(detections),
  }
}
