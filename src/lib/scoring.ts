import type { DetectionItem, ScoreBand, ScoreResult } from './types'

export function getScoreBand(score: number): ScoreBand {
  if (score >= 90) {
    return { label: '非常干净', description: '没有发现明显风险信号，网络画像看起来较自然。' }
  }

  if (score >= 70) {
    return { label: '基本干净', description: '存在少量不确定项，但整体风险较低。' }
  }

  if (score >= 50) {
    return { label: '中等风险', description: '发现若干可疑或未确认信号，建议进一步核对。' }
  }

  if (score >= 30) {
    return { label: '高风险', description: '存在明显风险信号，部分服务可能会更谨慎地看待该网络环境。' }
  }

  return { label: '非常高风险', description: '多个核心检测项显示高风险或强不确定性。' }
}

export function scoreReport(detections: DetectionItem[]): ScoreResult {
  const base = 72
  const totalImpact = detections.reduce((sum, item) => sum + item.scoreImpact, 0)
  const score = Math.max(0, Math.min(100, Math.round(base + totalImpact)))

  const positive = detections
    .filter((item) => item.scoreImpact > 0)
    .map((item) => `${item.label}: ${item.summary}`)
  const negative = detections
    .filter((item) => item.scoreImpact < 0)
    .map((item) => `${item.label}: ${item.summary}`)
  const neutral = detections
    .filter((item) => item.scoreImpact === 0)
    .map((item) => `${item.label}: ${item.summary}`)

  return {
    score,
    band: getScoreBand(score),
    positive,
    negative,
    neutral,
  }
}
