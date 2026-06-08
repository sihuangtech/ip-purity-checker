import { SiGithub } from '@icons-pack/react-simple-icons'
import {
  Activity,
  AlertCircle,
  BookOpen,
  Moon,
  Network,
  Play,
  Shield,
  Sun,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { Report } from './components/Report'
import { runAudit } from './lib/report'
import type { AuditReport } from './lib/types'

type Theme = 'light' | 'dark'
type Page = 'home' | 'privacy'

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') {
    return 'light'
  }

  const stored = window.localStorage.getItem('ipuri-theme')
  if (stored === 'light' || stored === 'dark') {
    return stored
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [page, setPage] = useState<Page>('home')
  const [report, setReport] = useState<AuditReport | null>(null)
  const [isChecking, setIsChecking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('ipuri-theme', theme)
  }, [theme])

  const featureCards = useMemo(
    () => [
      ['公网 IP 与地理位置', '展示 IP、国家、地区、城市、时区和 Provider 来源。'],
      ['ASN / ISP / 网络类型', '根据 ASN、ISP 和组织信息推断住宅宽带、移动网络、机房或未知类型。'],
      ['风险评分解释', '0 到 100 分综合评分，并清楚展示加分、扣分和未检测项。'],
      ['VPN / Proxy / Tor 预留', 'Provider 架构可接入 IPinfo、IPQualityScore、Tor Exit Node List 等数据源。'],
      ['黑名单与 DNS 泄漏', '未配置时正常展示状态，后续可接入威胁情报和自托管 DNS 检测。'],
      ['WebRTC 本地检测', '浏览器端检测 candidate 暴露，默认不上传或保存检测结果。'],
    ],
    [],
  )

  async function handleCheck() {
    setIsChecking(true)
    setError(null)

    try {
      const nextReport = await runAudit()
      setReport(nextReport)
      window.setTimeout(() => document.getElementById('report')?.scrollIntoView({ behavior: 'smooth' }), 100)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '检测过程中发生未知错误。')
    } finally {
      setIsChecking(false)
    }
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <button className="brand-button" type="button" onClick={() => setPage('home')}>
          <span className="brand-mark">
            <Shield size={20} />
          </span>
          <span>
            <strong>IPurity</strong>
            <small>开源 IP 纯净度检测工具</small>
          </span>
        </button>
        <nav className="nav-actions" aria-label="Primary">
          <button type="button" onClick={() => setPage('home')}>
            <Activity size={16} />
            检测
          </button>
          <button type="button" onClick={() => setPage('privacy')}>
            <BookOpen size={16} />
            Privacy
          </button>
          <a href="https://github.com/sihuangtech/ip-purity-checker" target="_blank" rel="noreferrer">
            <SiGithub size={16} />
            GitHub
          </a>
          <button
            className="icon-button"
            type="button"
            title="切换深色/浅色模式"
            aria-label="切换深色/浅色模式"
            onClick={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </nav>
      </header>

      {page === 'privacy' ? (
        <main className="content-page">
          <p className="eyebrow">Privacy by default</p>
          <h1>隐私说明</h1>
          <div className="prose-card">
            <p>
              IPurity 默认不需要登录，不接入追踪广告，不默认启用统计分析，也不会把 WebRTC 检测结果上传或保存。
            </p>
            <h2>会处理哪些信息</h2>
            <p>
              点击检测时，浏览器会请求公共 IP intelligence Provider 获取当前公网 IP、地理位置、ASN、ISP 和组织信息。
              WebRTC candidate 检测在浏览器本地运行，用于提示是否存在本地或公网地址暴露。
            </p>
            <h2>哪些信息可能发送到服务端</h2>
            <p>
              第一版是静态前端应用，默认直接从浏览器访问公共 Provider。自托管者如果增加后端代理或商业 Provider，
              应在自己的部署中说明请求日志、保留周期和 API Key 使用方式。
            </p>
            <h2>是否保存检测结果</h2>
            <p>
              默认不保存检测报告。页面刷新后报告会消失。自托管用户可以通过代码控制是否增加服务端存储、日志脱敏或完全禁用日志。
            </p>
            <h2>定位边界</h2>
            <p>
              本工具用于透明、教育性、隐私友好的网络诊断，不应用于绕过平台规则、滥用服务或规避安全检测。
            </p>
          </div>
        </main>
      ) : (
        <main>
          <section className="hero-section">
            <div className="hero-copy">
              <p className="eyebrow">Open-source network reputation diagnostics</p>
              <h1>IPurity</h1>
              <p className="hero-subtitle">Know what your IP says about you.</p>
              <p className="hero-subtitle cn">看清你的 IP 在互联网上的样子。</p>
              <p className="hero-description">
                一个可自部署的 IP 信誉度、IP 纯净度与网络环境检测网站，用于了解公网 IP、地理位置、ASN、ISP、机房/VPN/代理/Tor 风险、
                黑名单、DNS 泄漏、WebRTC 暴露和综合风险评分。
              </p>
              <div className="hero-actions">
                <button className="primary-button" type="button" onClick={handleCheck} disabled={isChecking}>
                  <Play size={18} />
                  {isChecking ? 'Checking...' : 'Check My IP'}
                </button>
                <a className="secondary-button" href="#features">
                  <Network size={18} />
                  查看能力
                </a>
              </div>
              {error ? (
                <div className="error-banner" role="alert">
                  <AlertCircle size={18} />
                  {error}
                </div>
              ) : null}
            </div>
            <div className="hero-panel" aria-label="IPurity capability summary">
              <div className="signal-row high">
                <span>Hosting risk</span>
                <strong>Provider-ready</strong>
              </div>
              <div className="signal-row low">
                <span>WebRTC leak</span>
                <strong>Local only</strong>
              </div>
              <div className="signal-row medium">
                <span>DNS leak</span>
                <strong>Extensible</strong>
              </div>
              <div className="signal-row neutral">
                <span>Blacklist</span>
                <strong>Optional</strong>
              </div>
            </div>
          </section>

          <section className="feature-section" id="features">
            <div className="section-heading">
              <p className="eyebrow">产品闭环</p>
              <h2>检测、解释、建议，一次完成</h2>
            </div>
            <div className="grid feature-grid">
              {featureCards.map(([title, description]) => (
                <article className="card feature-card" key={title}>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </section>

          {report ? <Report report={report} /> : null}
        </main>
      )}

      <footer className="site-footer">
        <span>MIT Licensed</span>
        <span>Transparent diagnostics, not a bypass guide.</span>
      </footer>
    </div>
  )
}

export default App
