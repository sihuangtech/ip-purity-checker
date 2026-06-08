import type { DetectionItem, WebRtcCandidate, WebRtcResult } from './types'

const localIpPattern =
  /(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3})|(?:172\.(?:1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})|(?:192\.168\.\d{1,3}\.\d{1,3})|(?:169\.254\.\d{1,3}\.\d{1,3})|(?:fc[0-9a-f]{2}:[0-9a-f:]+)/i
const ipPattern =
  /(?:\b(?:\d{1,3}\.){3}\d{1,3}\b)|(?:\b[0-9a-f]{1,4}:[0-9a-f:]{2,}\b)/gi
const maskedHostPattern = /\b[a-z0-9-]+\.local\b/gi

export async function detectWebRtcLeaks(): Promise<WebRtcResult> {
  if (!('RTCPeerConnection' in window)) {
    return { supported: false, candidates: [] }
  }

  return new Promise((resolve) => {
    const candidates = new Map<string, WebRtcCandidate>()
    const connection = new RTCPeerConnection({ iceServers: [] })
    const finish = () => {
      connection.close()
      resolve({ supported: true, candidates: Array.from(candidates.values()) })
    }

    const timer = window.setTimeout(finish, 2500)

    connection.onicecandidate = (event) => {
      if (!event.candidate) {
        window.clearTimeout(timer)
        finish()
        return
      }

      const raw = event.candidate.candidate
      const matches = [...(raw.match(ipPattern) ?? []), ...(raw.match(maskedHostPattern) ?? [])]

      for (const value of matches) {
        const candidate: WebRtcCandidate = {
          value,
          type: value.endsWith('.local')
            ? 'masked'
            : localIpPattern.test(value)
              ? 'local'
              : value.includes(':')
                ? 'unknown'
                : 'public',
        }
        candidates.set(value, candidate)
      }
    }

    connection.createDataChannel('ip-check')

    connection
      .createOffer()
      .then((offer) => connection.setLocalDescription(offer))
      .catch((error: unknown) => {
        window.clearTimeout(timer)
        connection.close()
        resolve({
          supported: true,
          candidates: [],
          error: error instanceof Error ? error.message : 'Unable to run WebRTC check',
        })
      })
  })
}

export function buildWebRtcDetection(result: WebRtcResult): DetectionItem {
  if (!result.supported) {
    return {
      key: 'webrtc',
      label: 'WebRTC 暴露',
      status: 'not_checked',
      summary: '当前浏览器不支持 WebRTC 或功能被禁用。',
      evidence: ['未发现可读取的 WebRTC ICE candidate。'],
      recommendation: '这通常意味着浏览器不会通过 WebRTC 暴露额外网络候选地址。',
      scoreImpact: 4,
    }
  }

  if (result.error) {
    return {
      key: 'webrtc',
      label: 'WebRTC 暴露',
      status: 'error',
      summary: 'WebRTC 检测运行失败。',
      evidence: [result.error],
      recommendation: '可以刷新页面重试；浏览器隐私策略或扩展可能会阻止检测。',
      scoreImpact: -3,
    }
  }

  const hasLocal = result.candidates.some((candidate) => candidate.type === 'local')
  const hasPublic = result.candidates.some((candidate) => candidate.type === 'public')
  const hasMasked = result.candidates.some((candidate) => candidate.type === 'masked')

  return {
    key: 'webrtc',
    label: 'WebRTC 暴露',
    status: hasLocal || hasPublic ? 'medium' : 'low',
    summary:
      hasLocal || hasPublic
        ? 'WebRTC 暴露了可见的网络 candidate。'
        : hasMasked
          ? '浏览器使用 mDNS 或隐私策略隐藏了候选地址。'
          : '未发现明显 WebRTC 地址暴露。',
    evidence:
      result.candidates.length > 0
        ? result.candidates.map((candidate) => `${candidate.type}: ${candidate.value}`)
        : ['未收集到 ICE candidate 地址。'],
    recommendation:
      hasLocal || hasPublic
        ? '如果你重视隐私，可以考虑调整浏览器 WebRTC 或本地网络访问相关设置。检测结果默认只在本浏览器内处理。'
        : '现代浏览器经常会限制 WebRTC 信息暴露，这是更隐私友好的表现。',
    scoreImpact: hasLocal || hasPublic ? -10 : 4,
  }
}
