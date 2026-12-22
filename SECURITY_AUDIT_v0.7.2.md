# Security acceptance — 0.7.2-preview.1 (2026-12-21)

## 0.7.3-preview.2 scope
New game-only immutable namespace `/preview-073-2/` using unchanged character asset allowlist. Reference PNG, protocol review document, acceptance receipt, test evidence and internal exports are never public assets. Public POST remains disabled; no data collection/telemetry.
- Public postflight PASS (2026-12-22): HTTPS `version`/`protocolVersion` 0.7.3-preview.2 with all three separate hashes; 60 exact SHA-256 asset comparisons in `/preview-073-2/`; historical `/preview-073/` game-v4 bytes retained and compared with local immutable bundle; 126 double-layer 404 denials across HTTPS proxy, loopback backend and prefixed backend (42 paths: Inspector, candidate/review exports, release/acceptance manifests, design/traces, protocol/reference/test/internal evidence and SQLite); POST `/api/sessions` 403 on public and local layers; `/api/health` reports `researchEnabled:false`; noindex/no-store/CSP `worker-src 'self'`, `referrer-policy`; Mainweb, `/cook/` and `/projects/cookwhat` HTTP 200. Evidence `test-results/v0732-public-security/assets.json` (private, not deployed). No telemetry, upload or participant collection.

## 0.7.3 preview candidate — private checkpoint

Actual 19:36 CET HTTPS postflight PASS: 60 exact asset SHA-256 comparisons, historical entry bytes preserved, 105 404 denials across HTTPS proxy/backend/prefixed backend, POST403 on both layers, research false, noindex/no-store/CSP. Private Inspector still loopback 200 and public 404. Mainweb/CookWhat HTTPS 200. Evidence `test-results/v073-public-security/assets.json` and `test-results/v073-production/activated.txt`. Only game-essential assets (including original report JSON and portraits) public; no client-code confidentiality claim.

Source test verifies exact 60-asset candidate allowlist, original JSON and ten WebP bytes, denial of authoring Markdown, preview HTML, release manifest, candidate/Inspector review paths and POST 403. Candidate bundle excludes internal documentation and raw test evidence. Research false, no external telemetry, image/content fetch same origin only at report time. Proposed proxy route includes exact same named assets; production proxy deployment and postflight NOT RUN. Live API confirmed previous 0.7.2-preview.3 with research disabled; no production change. Client-essential code and report content remain inspectable; this is not a confidentiality guarantee.

## Preview.3 targeted recheck (2026-12-21)

- PASS public HTTPS exact SHA-256 comparison of all 47 game-only assets plus historical entry assets; same preview.2 protocol hashes, app version preview.3. 75 denials across HTTPS proxy, local backend and prefixed local backend including inspector, candidate/review exports, release manifests, audit/test evidence, internal health documentation and SQLite. POST `/api/sessions` 403 on both layers, health reports `researchEnabled:false`; homepage noindex/no-store, CSP `worker-src 'self'`. No telemetry or persisted diagnostics.
- Timing check uses a separate synthetic Worker; copy summary explicit user action, no identifiers, seeds, true experiment duration, condition maps, strategy config or trajectories. Diagnostic FRAME timestamp is outbound only; stripped before render. INIT and task port allowlists unchanged. Client-essential code remains inspectable; no claim of client-side secrecy. Private Inspector unchanged loopback-only.
- Mainweb home, CookWhat project and `/cook/` HTTPS 200; production CookWhat and private Inspector PID unchanged. R0 remains in both backend and scoped Mainweb proxy, including rollback. Actual security evidence `test-results/v0723-public-security/assets.json` (private ignored).

## Preview.2 targeted recheck (2026-12-21)

- 42 exact HTTPS asset hashes, 60 denials across HTTPS/direct/prefixed backend including the new namespace release manifest, design, trace and diagnostic evidence paths; POST403 and researchEnabled=false. Previous release assets remain accessible through their unchanged allowlist, not review exports.
- New READY and INITIALIZED messages carry no strategy values, T, task state or root. INIT fields remain identical to preview.1. In-memory interruption reasons and flags have no transport, persistent storage, public API or raw timing/strategy values in the interruption UI.
- Mainweb home and CookWhat HTTPS 200, both services active; Chrono public and private services active, private 8766 manifest 200. No change to DNS, tunnel, recruitment or research activation. R0-safe rollback to preview.1 documented in DEPLOYMENT.md. Evidence `test-results/v0722-public-security/assets.json`.

## Historical preview.1 checks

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
