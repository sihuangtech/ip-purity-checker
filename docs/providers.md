# Provider Extension Guide

IPurity is intentionally not bound to a single commercial API. Detection modules should normalize provider output into small internal types before the UI sees it.

## Current Modules

- Basic IP profile: implemented with `ipwho.is`
- VPN / proxy / Tor: extension placeholder
- Blacklist: extension placeholder
- DNS leak: extension placeholder
- WebRTC: browser-local implementation

## Adding a Provider

1. Create a provider class in `src/lib/providers.ts` or a new file under `src/lib/providers/`.
2. Keep the public method narrow, for example `lookup(ip?: string)`.
3. Return `ProviderResult<T>` so failed API calls do not break the page.
4. Convert provider-specific fields to `IpProfile` or `DetectionItem`.
5. Display `not_configured` when API keys are missing.
6. Display `error` when a configured provider fails.

## Secret Handling

Never expose commercial API keys through `VITE_` variables. Use a server-side proxy:

- Vercel Functions
- Cloudflare Workers
- Node.js API route
- Any self-hosted backend

The frontend can call the proxy without learning the provider secret.

## Suggested Providers

- IPinfo for IP profile enrichment
- IPQualityScore for VPN/proxy/fraud signals
- AbuseIPDB for abuse confidence and reports
- IP2Location or MaxMind for geolocation and proxy databases
- Tor Project exit list for Tor exit node detection
- FireHOL for public threat intelligence lists
