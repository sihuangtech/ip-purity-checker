import { classifyNetworkType } from './classifiers'
import type { DetectionItem, IpProfile } from './types'

type IpWhoResponse = {
  success: boolean
  message?: string
  ip: string
  country?: string
  region?: string
  city?: string
  timezone?: { id?: string }
  latitude?: number
  longitude?: number
  connection?: {
    asn?: number
    org?: string
    isp?: string
  }
}

export type ProviderResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string }

export interface IpIntelProvider {
  id: string
  label: string
  lookup(): Promise<ProviderResult<IpProfile>>
}

export class IpWhoProvider implements IpIntelProvider {
  id = 'ipwho'
  label = 'ipwho.is public IP intelligence'

  async lookup(): Promise<ProviderResult<IpProfile>> {
    try {
      const response = await fetch('https://ipwho.is/', {
        headers: { Accept: 'application/json' },
      })

      if (!response.ok) {
        return { ok: false, error: `IP provider returned HTTP ${response.status}` }
      }

      const data = (await response.json()) as IpWhoResponse

      if (!data.success) {
        return { ok: false, error: data.message ?? 'IP provider did not return a usable profile' }
      }

      const asn = data.connection?.asn ? `AS${data.connection.asn}` : undefined
      const organization = data.connection?.org
      const isp = data.connection?.isp
      const networkType = classifyNetworkType([organization, isp, asn])

      return {
        ok: true,
        value: {
          ip: data.ip,
          country: data.country,
          region: data.region,
          city: data.city,
          timezone: data.timezone?.id,
          latitude: data.latitude,
          longitude: data.longitude,
          isp,
          organization,
          asn,
          asnName: organization,
          networkType,
          provider: this.label,
        },
      }
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : 'Unable to query IP provider',
      }
    }
  }
}

export function buildNetworkDetections(ip?: IpProfile): DetectionItem[] {
  if (!ip) {
    return [
      {
        key: 'ip-provider',
        label: 'IP 基础信息',
        status: 'error',
        summary: '无法获取公网 IP 基础信息。',
        evidence: ['公共 IP Provider 请求失败或被当前网络阻止。'],
        recommendation: '可以稍后重试，或在自托管环境中接入自己的 IP intelligence provider。',
        scoreImpact: -10,
      },
    ]
  }

  const hosting: DetectionItem = {
    key: 'hosting',
    label: 'Hosting / 机房风险',
    status: ip.networkType === 'hosting' ? 'high' : ip.networkType === 'unknown' ? 'unknown' : 'low',
    summary:
      ip.networkType === 'hosting'
        ? '当前 IP 看起来可能来自数据中心或托管服务商。'
        : ip.networkType === 'unknown'
          ? '当前 ASN/ISP 信息不足，暂时无法可靠判断网络类型。'
          : '当前 IP 未显示明显机房或托管服务商特征。',
    evidence: [
      `ISP: ${ip.isp ?? '未知'}`,
      `Organization: ${ip.organization ?? '未知'}`,
      `ASN: ${ip.asn ?? '未知'}`,
    ],
    recommendation:
      ip.networkType === 'hosting'
        ? '某些网站可能会对数据中心 IP 使用更严格的风险检测；本结果仅用于了解网络画像。'
        : '继续结合黑名单、DNS 和 WebRTC 结果判断整体网络环境。',
    scoreImpact: ip.networkType === 'hosting' ? -25 : ip.networkType === 'unknown' ? -4 : 12,
  }

  const accessType: DetectionItem = {
    key: 'access-type',
    label: '接入类型',
    status: ip.networkType === 'residential' || ip.networkType === 'mobile' ? 'clean' : 'unknown',
    summary:
      ip.networkType === 'residential'
        ? '当前 IP 看起来更接近住宅宽带。'
        : ip.networkType === 'mobile'
          ? '当前 IP 看起来更接近手机运营商网络。'
          : '未能确认当前 IP 属于住宅或移动网络。',
    evidence: [`推断类型: ${ip.networkType}`],
    recommendation: '网络类型是评分参考之一，不代表任何平台会给出相同判断。',
    scoreImpact: ip.networkType === 'residential' || ip.networkType === 'mobile' ? 12 : 0,
  }

  return [accessType, hosting]
}

export function buildOptionalProviderDetections(): DetectionItem[] {
  return [
    {
      key: 'vpn-proxy-tor',
      label: 'VPN / Proxy / Tor',
      status: 'not_configured',
      summary: '尚未配置 VPN、代理或 Tor 出口节点数据源。',
      evidence: ['可扩展接入 IPQualityScore、IP2Location、MaxMind、Tor Exit Node List、FireHOL 等。'],
      recommendation: '自托管时可以在 Provider 层接入可信数据源；未配置不代表一定没有风险。',
      scoreImpact: 0,
    },
    {
      key: 'blacklist',
      label: '黑名单检测',
      status: 'not_configured',
      summary: '尚未配置威胁情报或公开黑名单 Provider。',
      evidence: ['页面会区分未配置、未检测、未命中和命中风险等状态。'],
      recommendation: '当前没有发现明显黑名单命中，但未配置 Provider 时不应视为完整结论。',
      scoreImpact: 0,
    },
    {
      key: 'dns-leak',
      label: 'DNS 泄漏检测',
      status: 'not_checked',
      summary: '第一版提供 DNS 泄漏解释和扩展接口，未运行专用 DNS resolver 检测。',
      evidence: ['完整 DNS 泄漏检测通常需要自托管域名、权威 DNS 服务器和请求关联机制。'],
      recommendation: '如果 DNS 解析器位置与 IP 位置明显不一致，可能会让网络环境看起来不稳定。',
      scoreImpact: 0,
    },
  ]
}
