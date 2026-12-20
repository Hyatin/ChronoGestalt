# Security acceptance — 0.7.2-preview.1 (2026-12-21)

Status: PASS for the tested preview boundary; not formal research approval or a comprehensive penetration test.

| Gate | Observed result |
|---|---|
| Live HTTPS and version | 200 after canonical redirect; version 0.7.2-preview.1; noindex/nofollow, no-store, CSP |
| Proxy + backend | 16 private-path probes each against public HTTPS, direct backend root and prefixed backend (48 denials, 404); Inspector, review manifests/strategies/traces, candidate routes, internal evidence/docs/DB blocked |
| Write boundary | Empty simulated POST denied 403; health researchEnabled=false; actual browser sessions observed no non-GET traffic |
| Public assets | 39 exact release asset hashes matched; minimal runtime allowlist, no private review exports or raw traces |
| Private access | Loopback 8766 candidate manifest 200, correct protocol; no public forwarding |
| Causal isolation | Actual dual Worker INIT audited; feedback receives only independent states/config and allowed signals, no T/root/task seed/question ID or duration candidates. 3s vs120s dense/gap prefix verified; success only sets 100% |
| Production boundary | Homepage and CookWhat 200, both services active, CookWhat PID unchanged; no DNS/tunnel changes; no cookies/identity forwarded by adapter |

Browser-required strategy code, parameters and templates are inherently inspectable. The allowlist protects private review resources, not secrets embedded in necessary client code. Historical public legacy runtime assets remain available under their existing explicit allowlist, without private review routes; new page uses the versioned release exclusively.

Actual evidence: `test-results/v072-public-security/https.txt`, `assets.json`, browser `audit.json` files and `test-results/v072-acceptance/sha256sums.txt`. Local evidence is ignored by Git and not accessible through the public adapter. No participant records or credentials are included in the repository or release artifact. Research consent, recruitment, data collection and formal protocol approval remain disabled/pending independently of public preview approval.

Rollback preserves R0 rather than reviving the earlier public Inspector. See DEPLOYMENT.md. The first failed activation restored the prior release; full post-success rollback was not executed. No claim is made of exhaustive security testing, anonymous traffic invisibility (ordinary infrastructure access logging may exist), or protection against analysis of public client code.
