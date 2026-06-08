import {
  AlertTriangle,
  CheckCircle2,
  DatabaseZap,
  Globe2,
  MapPin,
  RadioTower,
  ShieldCheck,
  Wifi,
} from 'lucide-react'
import type { CSSProperties } from 'react'
import { networkTypeLabel } from '../lib/classifiers'
import type { AuditReport, DetectionItem } from '../lib/types'
import { StatusBadge } from './StatusBadge'

const icons = [ShieldCheck, Globe2, DatabaseZap, RadioTower, Wifi, AlertTriangle]

function DetailRow({ label, value }: { label: string; value?: string | number }) {
  return (
    <div className="detail-row">
      <span>{label}</span>
      <strong>{value ?? '未知'}</strong>
    </div>
  )
}

function DetectionCard({ item, index }: { item: DetectionItem; index: number }) {
  const Icon = icons[index % icons.length]

  return (
    <article className="card detection-card">
      <div className="card-heading">
        <div className="icon-chip">
          <Icon size={18} />
        </div>
        <div>
          <h3>{item.label}</h3>
          <p>{item.summary}</p>
        </div>
        <StatusBadge status={item.status} />
      </div>
      <ul className="evidence-list">
        {item.evidence.map((evidence) => (
          <li key={evidence}>{evidence}</li>
        ))}
      </ul>
      <p className="recommendation">{item.recommendation}</p>
    </article>
  )
}

export function Report({ report }: { report: AuditReport }) {
  return (
    <section className="report-section" id="report">
      <div className="report-topline">
        <div>
          <p className="eyebrow">检测报告</p>
          <h2>IPurity Report</h2>
          <p>检测时间: {new Date(report.createdAt).toLocaleString()}</p>
        </div>
        <div
          className="score-ring"
          style={{ '--score': report.score.score } as CSSProperties}
          aria-label={`综合评分 ${report.score.score}`}
        >
          <strong>{report.score.score}</strong>
          <span>/ 100</span>
        </div>
      </div>

      <div className="score-explain">
        <div>
          <h3>{report.score.band.label}</h3>
          <p>{report.score.band.description}</p>
        </div>
        <div className="score-columns">
          <div>
            <h4>加分原因</h4>
            {report.score.positive.length > 0 ? (
              report.score.positive.map((item) => <p key={item}>{item}</p>)
            ) : (
              <p>暂未发现明确加分项。</p>
            )}
          </div>
          <div>
            <h4>扣分原因</h4>
            {report.score.negative.length > 0 ? (
              report.score.negative.map((item) => <p key={item}>{item}</p>)
            ) : (
              <p>暂未发现明确扣分项。</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid two-columns">
        <article className="card">
          <div className="card-heading">
            <div className="icon-chip">
              <Globe2 size={18} />
            </div>
            <div>
              <h3>公网 IP 信息</h3>
              <p>来自公共 IP intelligence provider 的基础画像。</p>
            </div>
          </div>
          <div className="detail-grid">
            <DetailRow label="IP" value={report.ip?.ip} />
            <DetailRow label="国家" value={report.ip?.country} />
            <DetailRow label="地区" value={report.ip?.region} />
            <DetailRow label="城市" value={report.ip?.city} />
            <DetailRow label="时区" value={report.ip?.timezone} />
            <DetailRow label="网络类型" value={report.ip ? networkTypeLabel(report.ip.networkType) : '未知'} />
          </div>
        </article>

        <article className="card">
          <div className="card-heading">
            <div className="icon-chip">
              <MapPin size={18} />
            </div>
            <div>
              <h3>ASN / ISP</h3>
              <p>用于判断网络来源和机房/住宅/移动特征。</p>
            </div>
          </div>
          <div className="detail-grid">
            <DetailRow label="ISP" value={report.ip?.isp} />
            <DetailRow label="Organization" value={report.ip?.organization} />
            <DetailRow label="ASN 编号" value={report.ip?.asn} />
            <DetailRow label="ASN 名称" value={report.ip?.asnName} />
            <DetailRow label="Provider" value={report.ip?.provider} />
          </div>
        </article>
      </div>

      <div className="grid detection-grid">
        {report.detections.map((item, index) => (
          <DetectionCard item={item} index={index} key={item.key} />
        ))}
      </div>

      <article className="card disclaimer-card">
        <div className="card-heading">
          <div className="icon-chip">
            <CheckCircle2 size={18} />
          </div>
          <div>
            <h3>建议与免责声明</h3>
            <p>检测结果是网络诊断参考，不是任何第三方平台的最终判断。</p>
          </div>
        </div>
        <p>
          当前检测结果不代表所有网站都会给出相同判断，不同平台可能使用不同风控数据库。本工具不应用于绕过平台规则、
          滥用服务或规避安全检测，用户应遵守当地法律和平台服务条款。
        </p>
      </article>
    </section>
  )
}
