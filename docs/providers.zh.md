# Provider 扩展指南

IPurity 有意不绑定某一个商业 API。检测模块应先把 Provider 输出标准化为项目内部的小型类型，再交给 UI 使用。

## 当前模块

- 基础 IP 画像：已使用 `ipwho.is` 实现
- VPN / 代理 / Tor：扩展占位模块
- 黑名单：扩展占位模块
- DNS 泄漏：扩展占位模块
- WebRTC：浏览器本地实现

## 添加 Provider

1. 在 `src/lib/providers.ts` 或 `src/lib/providers/` 下创建 Provider 类。
2. 保持公开方法足够窄，例如 `lookup(ip?: string)`。
3. 返回 `ProviderResult<T>`，避免 API 请求失败导致页面崩溃。
4. 将 Provider 专属字段转换为 `IpProfile` 或 `DetectionItem`。
5. API Key 缺失时展示 `not_configured`。
6. 已配置 Provider 但请求失败时展示 `error`。

## 密钥处理

不要通过 `VITE_` 环境变量暴露商业 API Key。应使用服务端代理：

- Vercel Functions
- Cloudflare Workers
- Node.js API route
- 任意自托管后端

前端可以调用代理接口，而不需要知道 Provider 密钥。

## 推荐 Provider

- IPinfo：用于补充 IP 画像
- IPQualityScore：用于 VPN、代理和欺诈风险信号
- AbuseIPDB：用于滥用置信度和举报记录
- IP2Location 或 MaxMind：用于地理位置和代理数据库
- Tor Project exit list：用于 Tor 出口节点检测
- FireHOL：用于公开威胁情报列表
