import clsx from 'clsx'
import type { CheckStatus } from '../lib/types'

const labelMap: Record<CheckStatus, string> = {
  clean: '干净',
  low: '低风险',
  medium: '中等风险',
  high: '高风险',
  critical: '严重风险',
  unknown: '未知',
  not_configured: '未配置',
  not_checked: '未检测',
  error: '错误',
}

export function StatusBadge({ status }: { status: CheckStatus }) {
  return <span className={clsx('status-badge', `status-${status}`)}>{labelMap[status]}</span>
}
