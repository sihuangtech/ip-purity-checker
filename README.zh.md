# IPurity

开源 IP 纯净度检测工具。

看清你的 IP 在互联网上的样子。

IPurity 是一个开源、可自部署的 IP 纯净度检测工具，用于检测网络信誉、代理、VPN、Tor、机房、黑名单、DNS 泄漏和 WebRTC 泄漏等网络环境风险。

本项目定位是透明、教育性、隐私友好的网络诊断工具，不是用于绕过平台风控的教程。

英文文档见 [README.md](./README.md)。

## 功能

- 查询当前公网 IP、国家、地区、城市和时区
- 展示 ISP、Organization、ASN 编号和 ASN 名称
- 基于启发式规则判断网络类型：住宅宽带、手机运营商、机房或未知
- 提供 0 到 100 分的可解释 IP 纯净度评分
- 预留 VPN、代理、Tor、机房和黑名单检测模块
- 提供 DNS 泄漏说明模块，并预留自托管 DNS 检测扩展点
- 在浏览器端检测 WebRTC candidate 暴露情况
- 生成包含状态、证据和实用建议的检测报告页
- 支持浅色模式和深色模式
- 提供隐私说明页，默认不需要登录
- 支持部署到 Vercel、Cloudflare Pages 和普通 Node.js 静态服务器

## 技术栈

- Vite 8
- React 19
- TypeScript 6
- lucide-react
- React Simple Icons
- pnpm

## 本地开发

```bash
pnpm install
pnpm dev
```

构建生产版本：

```bash
pnpm build
```

预览生产构建：

```bash
pnpm preview
```

## 部署

### Vercel

- 框架预设：Vite
- 构建命令：`pnpm build`
- 输出目录：`dist`

### Cloudflare Pages

- 框架预设：Vite
- 构建命令：`pnpm build`
- 输出目录：`dist`

### Node.js 静态服务器

先构建静态资源，再使用任意静态文件服务器托管 `dist` 目录。

```bash
pnpm build
pnpm preview --host 0.0.0.0
```

## 环境变量

第一版不需要 API Key 也可以运行。

```bash
VITE_IP_PROVIDER=ipwho
VITE_ENABLE_OPTIONAL_PROVIDERS=false
```

不要把商业 API 密钥放进 `VITE_` 环境变量。Vite 客户端环境变量会暴露给浏览器。付费 Provider 应通过服务端代理、Vercel Function、Cloudflare Worker 或 Node.js API 端点调用。

## Provider 架构

Provider 代码位于 `src/lib/providers.ts`。当前应用内置 `ipwho.is` 公共 Provider，用于获取基础 IP 情报。

详细 Provider 文档见 [docs/providers.zh.md](./docs/providers.zh.md)。

未来可以接入：

- IPinfo
- IPQualityScore
- AbuseIPDB
- IP2Location
- MaxMind
- Tor Exit Node List
- FireHOL IP Lists

推荐扩展方式：

1. 新增 Provider 类，并提供稳定的 `id`、`label` 和查询方法。
2. 返回标准化数据，不要把 Provider 原始响应结构暴露给 UI 组件。
3. 使用 `DetectionItem` 表示模块状态，例如 `not_configured`、`not_checked`、`clean`、`low`、`medium`、`high`、`critical` 或 `error`。
4. 需要密钥的请求应放在服务端执行。

## 评分规则

详细评分文档见 [docs/scoring.zh.md](./docs/scoring.zh.md)。

评分从中性基准开始，根据检测证据加权调整：

- 住宅宽带或手机运营商信号会加分。
- 机房或数据中心信号会扣分。
- 网络类型未知会少量扣分，因为结果不够确定。
- WebRTC 暴露本地或公网 candidate 会扣分。
- WebRTC 被禁用或受到浏览器隐私保护时会少量加分。
- VPN、代理、Tor、黑名单和 DNS 模块在未配置时保持中性。

评分区间：

- 90-100：非常干净
- 70-89：基本干净
- 50-69：中等风险
- 30-49：高风险
- 0-29：非常高风险

评分是可解释的诊断摘要，不是通用信誉结论。

## 隐私设计

详细隐私文档见 [docs/privacy.zh.md](./docs/privacy.zh.md)。

IPurity 默认遵循：

- 不需要登录
- 不接入追踪广告
- 不默认启用统计分析
- 不默认保存检测报告
- WebRTC 检测在浏览器本地执行

用户点击 **Check My IP** 后，浏览器会请求已配置的 IP 情报 Provider，以获取当前公网 IP 和相关元数据。WebRTC candidate 结果默认只在浏览器内处理，不会上传。

自托管用户可以自行控制日志、Provider、API Key 和数据保留策略。

## 路线图

- 为需要密钥的 API 增加服务端 Provider 代理模板
- 增加可选 Tor 出口节点 Provider
- 增加 AbuseIPDB 或 FireHOL 黑名单 Provider
- 基于自托管权威 DNS 流程实现 DNS 泄漏检测
- 支持不默认保存用户 IP 的报告导出
- 增加 Provider 健康状态和置信度展示
- 增加英文和中文界面国际化

## 免责声明

本工具检测结果仅供参考。不同网站和平台可能使用不同的 IP 风控数据库、检测规则和安全策略。IPurity 不保证检测结果与任何第三方平台完全一致。

本工具不应用于绕过平台规则、滥用服务或规避安全检测。用户应遵守当地法律和平台服务条款。

## 开源协议

本项目使用 MIT License。详见 [LICENSE](./LICENSE)。
