# Changelog

## 0.7.3-preview.6

- 集成 10 种结果的 20 张成品海报，按报告语言和角色 ID 加载对应的原始 1080×1920 PNG。报告支持完整预览、原图下载与浏览器文件分享。
- 保留长篇报告、原始角色插画、实验统计和等待界面。科研呈现协议继续使用 `0.7.3-preview.3` 及原有 Main、Progress、Long 哈希。
- 以 `preview-073-6` 独立构建和精确名单发布。素材目录、内部校验、私有 Inspector 和研究采集继续受限。

## 0.7.3-preview.5 (interaction logic audit patch, 2026-12-23)
- Fixed P1/P2 interaction defects: consent language/theme resets/lost mode; Extra/non-character report settings locked; exit confirmation cancellation/state restoration; early pre-configuration landing race; async start double-click/settings race; Extra report replay session leakage; character poster early-fallback/duplicate-click guard; ideal simulation Stop/Start state consistency; duplicated reportShownAt on language refresh; timing copy fallback reuse; skip-round duplicate guard. Full matrix and pre/post evidence in `INTERACTION_LOGIC_AUDIT_v0.7.3-preview.5.md`.
- Experimental presentation protocol verified unchanged (`0.7.3-preview.3`, main `0f4e0584…`, progress `5ceb45cf…`, long `2e3fc7ed…`); independent patch bundle `data/preview-073-5/` / `/preview-073-5/`, historical packages preview.4/3/2 retained.
- PASS: 59/59 Node tests; interaction-acceptance browser suite (consent/settings/four entrances/exit cancel/six rankings/main report/ideal lifecycle/Extra replay/timing health); smoke; timing-health 28 layouts; visibility interrupt; all-10-role report/ideal lifecycle regression. Public deployment activated 2026-12-23: HTTPS `0.7.3-preview.5` / protocolVersion `0.7.3-preview.3` unchanged hashes, 75 exact assets/189 denials, public interaction acceptance suite/smoke/first-paint/reduced-motion PASS, Mainweb/CookWhat 200, research disabled.

## 0.7.3-preview.4 (patch: remove redundant Motion control, 2026-12-22)
- Removed the standalone header Motion button (icon, title/aria state, click handler, disabled-state update) from the shared UI. Operating-system `prefers-reduced-motion` remains supported via `theme-init.js` first-paint `data-motion`, CSS `:root[data-motion=reduced]` and `@media(prefers-reduced-motion: reduce)`; `reducedMotion` now reflects only system preference and `presentation.reducedMotion` metadata remains consistent. No experiment/Worker/log/progress/ideal/report/poster logic changed.
- Experimental presentation protocol verified unchanged (`0.7.3-preview.3`, hashes main `0f4e0584…`, progress `5ceb45cf…`, long `2e3fc7ed…`); rationale recorded in `EXPERIMENT_PROTOCOL_v0.7.3-preview.3.md`. Independent patch bundle `data/preview-073-4/` / namespace `/preview-073-4/`; published `data/preview-073-3/` immutable package retained.
- PASS: 58/58 Node tests (new source/bundle patch test); targeted Chromium smoke + timing-health 28 layouts with OS reduced-motion check; updated acceptance scripts remove stale `#motion` checks; screenshots confirm natural zh/en dark/light desktop/mobile header spacing. Public deployment activated; HTTPS version `0.7.3-preview.4` / protocolVersion `0.7.3-preview.3` with unchanged hashes, 75 exact assets/171 denials, public first-paint and reduced-motion checks PASS, Mainweb/CookWhat 200; deploy health retry helper now silently absorbs expected startup connection refusals until final failure.

## 0.7.3-preview.3 (full-application Hyatin unification, 2026-12-22)
- Owner expanded the visual scope to the entire application. Unified every page to Hyatin Design System v1.0.0 (Mainweb `1a82a43`): neutral black/white surfaces, blue accent, Geist/Geist Mono, 10px controls, 14px cards/panels, 56px nav, Lucide inline icons, thin borders, no legacy teal page/glow theme — including guide, practice, formal experiment cards/logs/progress/selection, reports, ideal waiting simulation and 40 light/dark share poster variants. Official Logo colors, role portraits/accents and semantic/experimental condition distinctions retained.
- Added first-paint blocking same-origin `theme-init.js` (no inline script, CSP unchanged) fixing the legacy teal flash; added bilingual landing-only project-page link; Mainweb-compatible theme/locale storage with experiment presentation locking.
- New experimental presentation protocol **0.7.3-preview.3** with new hashes (main `0f4e0584…`, progress `5ceb45cf…`, long `2e3fc7ed…`); historical preview.2 bundle/protocol/hashes retained and not poolable without review. Algorithms, questions, timing, randomization, dual-Worker isolation, scoring/report logic and data collection restrictions unchanged.
- PASS: 57/57 Node tests; full visual acceptance (62 before/82 after screenshots, 177 condition fixtures/build identical geometry/log/DOM with public theme, 44-screen legacy colour scan 0 hits, 4 first-paint scenarios, 40 unique 1080×1350 posters visually checked); smoke/layout/timing-health/10-role ideal lifecycle checks; real Chromium standard 12/36 (192 s, max task/visual 1.0/16.2 ms), full 20/60 (346.5 s, 1.2/8.4 ms), Progress and Long representatives (30/60 s) all valid with peak 2/final 0 Workers. Public deployment activated 2026-12-22 22:59:35 CET (new Mainweb BUILD_ID `olkzWENQWBLhvzWvTOB0Z`; preview.2 build retained; HTTPS protocol preview.3, 75 exact assets/153 denials, first-paint and public smoke PASS; research disabled).

## 0.7.3-preview.2 (public preview, activated 2026-12-22)
- Ordinary dynamic log history increases from three to six visible rows; Q16 explicit density and blank/static conditions preserved. Separate presentation protocol/hashes; no changes to event generation, timing, random allocation or scoring. Complete 20-question and Extra parameter table in `EXPERIMENT_PROTOCOL_v0.7.3-preview.2.md`.
- Role-dependent ideal examples use compact status or six-row dynamic panels, optional MINIMAL technical details, top-aligned history and Stop simulation instead of Pause; MIXED/INSUFFICIENT remain neutral.
- Bilingual 1080×1350 share posters use original portraits, both role names, quotes, real report counts, role palette, fixed slogans, product URL and non-diagnostic disclosure.
- Acceptance PASS: 55/55 source checks; actual Q16/Q18, 28 layouts, full display-capacity recording, 120 report-content checks, ten ideal lifecycles, 20 final PNGs visually checked, private standard 12/36, full 20/60 with stage reports and Extra representatives; public HTTPS rollout with exact assets, deny-list and real 12/20/Extra postflight. Rollback retained; research collection remains disabled.

## 0.7.3-preview.1 (public preview, 2026-12-21)
- New versioned top-aligned fixed-capacity log presentation and neutral preparation badge; same scientific design, thresholds, template data, and random streams.
- Full original role content and portraits loaded only at report time, real choice evidence, article navigation, bilingual reports, PNG portrait cards and manual independent simulation controls. Pause cancels current simulation; replay begins afresh.
- Clear Worker callback ownership, compact completed in-memory demo records, bounded interruption history and separate foreground/focus diagnostics. Private full-session acceptance and R0 security postflight passed; original owner incident not reproduced. Public full standard/deep sessions and two Extra representative real rounds passed.

## 0.7.2-preview.3 (2026-12-21)
- Record phase-specific Worker startup, task, message and render timing using aligned monotonic clocks; classify observed interruption stages without weakening the existing validity rule. Copy only aggregate in-memory diagnostic summaries. External cloud incident remains unconfirmed.
- Add optional standalone Timing Health Check, real synthetic Worker/RTT/rAF/timer/visibility measurements, bilingual report, cancellation and clipboard copy; no persistence or research upload.
- Explicitly highlight only the quick challenge and separate lower-priority Beta Extra section. Immutable app namespace `/preview-072-3/`; scientific protocol and hashes remain preview.2, all core algorithms and stimuli unchanged.
- Public rollout verified: second real standard session 12/36 complete, first attempt's distinct Worker startup interruption retained as unresolved; 47 exact assets/75 private denials, actual responsive home and standalone check. No research activation. See TEST_REPORT.md for observed limits and evidence.

## 0.7.2-preview.2 (2026-12-21)
- Repair a reproduced cold-load race: both Worker entry modules must be ready and feedback INIT acknowledged before starting the task clock. Keep existing timing validity gates and causal isolation. Neutral cards remain pending until the first actual frame.
- In-memory technical reason and boolean diagnostics distinguish foreground loss, task/visual timing, startup, Worker/message/renderer errors and timeout; no new upload, storage or duration/strategy disclosure in diagnostics.
- Start directly from practice, Extra tutorial and report/resume/extension actions; existing formal single-click next-round behavior retained. New lifecycle/presentation versions and hashes, immutable `/preview-072-2/` game-only namespace, previous release retained.
- Verified cold-load delay, 4× CPU slowdown, deliberate invalid frame delay, background cancellation, Worker failures and mobile direct navigation; 11 targeted Node checks and full live standard 12/36 pass, no million-session audits repeated.

## 0.7.2-preview.1 (2026-12-21)
- M1: versioned SHA-256-derived 128-bit task/progress/activity/log states, preserve audited allocation and historical numeric-seed replay. Strict new Worker DTOs, intentional matched states, no duration leakage; 11 × 1M domain checks plus roots, zero observed state collisions.
- M2: fixed ABC sequential card layout in all four challenges; readable uniform logs, pending placeholders, static completion, prominent bilingual instructions and in-place ranking. Independent preview protocol hashes; no question/duration/strategy/report redefinition.
- M3: real 12/20/4/2 sessions, actual Q18 at four viewports, seven layout sizes, all 216 templates, keyboard/touch, all six rankings/tie/reselect, intermediate reporting, background/exit cleanup; 47 tests pass. See TEST_REPORT.md.
- M4: authorized experience-only public preview, independent exact game-only asset namespace, restrictive proxy + backend, no research collection. Staged deployment and R0-safe rollback scripts, no DNS/tunnel changes.

## 0.7.1-candidate.2/.3 and extra draft.2/.3 (private only)
- Same-screen sequential ABC card presentation, frozen completed cards, direct in-place ranking/reselect/tie and single-action next/report; mobile stacking and width-adaptive matched log text, no content change. Presentation-only `.2` remains separately reproducible.
- `.3`: 128-bit browser CSPRNG root, labeled SHA-256 domains, xoshiro128** / rejection-sampled Fisher–Yates, canonical per-question draws; preserve uint32 Worker interfaces and paired/shared controls. Four million virtual allocation audit, targeted real browser and boundary evidence; independent hashes, no public deployment or research collection.

## 0.7.1-candidate.1 / extra-progress and extra-long draft.1 (private)
- L1: supplied 216-slot log library with kind-specific selection and Q18 matched pools, independently seeded identifiers and local display traces.
- L2: versioned private game with frozen historical allocation/report behavior and optional lab navigation.
- L3: independent Progress/Long registries, gap Task Worker, shared-in-triad duration/seed, optional private ratings, interim reports and Inspector review.
- L4: focused allocation, isolation, content, real-duration browser, security and resource acceptance; evidence indexed locally. No public or research activation.

## 0.6.0-draft.1
- M0: audited host and established development constraints and isolated port candidate.
- M1: seeded online progress engine and isolated worker protocol with causal tests.
- M2: draft 20-question registry, allocation, ranking, report statistics and data dictionary.
- M3: bilingual demo UI, timing recorder, local-only HTTP service and descriptive report.
- M4: isolated synthetic SQLite test store and export CLI; research ingress remains disabled.
- M5: browser smoke and accelerated UI acceptance, timing correction, HTTP privacy checks; remaining acceptance gaps documented.
- M6: private deployment candidate, startup/stop and synthetic backup/export checks, rollback documentation; no installation or public rollout.

## 0.6.1-experience-draft.1
- Replaced ranking dropdown with two-step best/worst large card selection, with all-tie and revise options; partial ties are explicitly deferred in the experience candidate only.
- Added bilingual scientific-game homepage, consent, practice, shared visual system, mobile/layout and theme/motion controls; simulated task scene renderer with event-derived technical logs.
- Added separate experience duration/scene/protocol configuration; retained v0.6.0 registry, strategy engine, seed assignment and synthetic data-layer defaults.
- Added descriptive multi-dimensional pairwise report, illustrative ideal interface and locally downloaded PNG card. Core report remains available from round 12.
- Real-duration Chromium acceptance runner and new unit/regression checks; screenshots and timing summaries ignored locally.
- Passed 16 automated tests plus separate real-duration 12/20-round Chromium sessions (188.465s / 326.230s; 96 valid stimuli); human acceptance pending. Local loopback demo started, research disabled.

## 0.6.2-preview.1 (2026-12-20)
- Added independent Inspector: 20-question manifest, original/experience protocols, seeded sequential/single/parallel real Worker playback, duration sandbox, timing diagnostics, progress curves and local synthetic trace download.
- Added machine-readable strategy reference and 60 representative synthetic virtual-clock traces generated by the actual engine; unchanged legacy and experience protocol hashes.
- Relative Worker URLs and prefix-aware page assets; explicit public resource allowlists, noindex headers/meta, no research collection, no upstream site cookies.
- Added dedicated persistent loopback user service and Mainweb route adapter; staged build, backup and rollback. Existing Cloudflare Tunnel/DNS unchanged.
- Verified 20/20 automated tests, 60 actual browser conditions, public browser smoke and old-build rollback drill; public preview enabled, not formal data collection.

## v0.6.3 — R0 security hotfix (2026-12-20)
- Removed Inspector and review exports from public allowlist; default Node denies them independently. Separate private loopback listener retains historical review capabilities.
- R1: prominent bilingual instructions, clear selection status and tie entry; existing stimulus configuration unchanged.
- R2 in progress: explicit original-condition contrasts, 8 descriptive role rules + 2 fallback states, independent simulated report preview. Browser acceptance pending.

- R2: completed real-duration full browser run, role renderer/PNG checks, replay cleanup; moved replay control before example.
- R3: v0.6.3 public product preview; real HTTPS session and security retest; historic protocol unchanged.
- E0–E2 candidate: independent Worker implementations and domain-separated PRNG; P12 power, P13 bounded adaptive residual with ablations, P14 cap, P15 paired trajectories, residual-v2 and causal activity scheduling; historical engine untouched.
- E3: independent candidate registry, private browser game and Inspector, candidate report mapping, trial and long-tail review exports. No historic config changes.
- E4: final 30-test regression, two full actual Inspector seeds, 120s browser work, real candidate 12/20 sessions, role PNG/replay and interruption checks; private review metadata hash and quantitative review package; candidate remains unapproved and inaccessible publicly.
- E4 acceptance supplement: real extension report/exit/continue at every 12–19 round, mobile-emulated touch, Chromium per-round resource observations, Firefox 161 legacy/candidate smoke, private evidence inventory and final remote/public isolation checks. Application and frozen protocols unchanged.
