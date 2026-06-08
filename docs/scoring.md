# Scoring Rules

IPurity uses an explainable 0 to 100 score. The goal is to summarize risk signals in a user-friendly way, not to claim universal truth.

## Bands

- 90-100: Very clean
- 70-89: Mostly clean
- 50-69: Medium risk
- 30-49: High risk
- 0-29: Very high risk

## Signals

Positive signals:

- Residential broadband classification
- Mobile carrier classification
- Browser privacy protections that mask WebRTC candidates

Negative signals:

- Hosting, datacenter or cloud provider classification
- WebRTC local IP candidate exposure
- WebRTC public candidate exposure
- Provider errors that prevent a reliable profile

Neutral signals:

- Optional providers that are not configured
- DNS leak module before a dedicated DNS server is configured
- Blacklist module before a threat intelligence provider is configured

## Important Limitation

Different platforms use different databases and risk models. The IPurity score should be read as a transparent diagnostic summary, not as a guarantee of how any website will classify the same IP.
