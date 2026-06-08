import type { IpNetworkType } from './types'

const hostingHints = [
  'amazon',
  'aws',
  'azure',
  'microsoft',
  'google cloud',
  'google llc',
  'cloudflare',
  'digitalocean',
  'linode',
  'akamai',
  'ovh',
  'hetzner',
  'oracle',
  'alibaba',
  'tencent',
  'vultr',
  'choopa',
  'leaseweb',
  'contabo',
  'host',
  'hosting',
  'data center',
  'datacenter',
  'colo',
  'server',
  'cdn',
]

const mobileHints = [
  'mobile',
  'wireless',
  'cellular',
  'lte',
  '5g',
  '4g',
  'verizon wireless',
  't-mobile',
  'att mobility',
  'china mobile',
  'china unicom',
  'china telecom',
]

const residentialHints = [
  'comcast',
  'charter',
  'spectrum',
  'cox',
  'frontier',
  'bt',
  'virgin media',
  'orange',
  'telekom',
  'telefonica',
  'broadband',
  'fiber',
  'ftth',
  'cable',
  'dsl',
  'residential',
]

export function classifyNetworkType(parts: Array<string | undefined>): IpNetworkType {
  const text = parts.filter(Boolean).join(' ').toLowerCase()

  if (hostingHints.some((hint) => text.includes(hint))) {
    return 'hosting'
  }

  if (mobileHints.some((hint) => text.includes(hint))) {
    return 'mobile'
  }

  if (residentialHints.some((hint) => text.includes(hint))) {
    return 'residential'
  }

  return 'unknown'
}

export function networkTypeLabel(type: IpNetworkType) {
  const labels: Record<IpNetworkType, string> = {
    residential: '住宅宽带',
    mobile: '手机运营商',
    hosting: '机房 / 托管服务商',
    unknown: '未知类型',
  }

  return labels[type]
}
