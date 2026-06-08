# Privacy Design

IPurity is designed as a privacy-friendly diagnostic tool.

## Default Behavior

- No login
- No tracking ads
- No default analytics
- No default server-side report storage
- WebRTC detection runs in the browser

## Data Processed

The app may process:

- Current public IP address
- Country, region, city and timezone
- ISP, organization and ASN
- Browser WebRTC ICE candidates
- Optional provider responses when configured by a self-hoster

## Browser-Local Data

WebRTC candidate inspection is local by default. The result is used to render the report and is not sent to a storage service.

## Self-Hosted Control

Self-hosters can decide:

- Which providers to enable
- Whether to use server-side proxies
- Whether logs are disabled, minimized or retained
- Whether report export or storage is allowed

Any deployment that adds analytics, logging or persistent storage should disclose that clearly to users.
