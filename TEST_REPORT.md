# Acceptance evidence — 2026-12-20

Environment: Raspberry Pi 5 ARM64, Node 24.23.0, installed Chromium headless, isolated ephemeral loopback HTTP. Actual desktop/mobile hardware other than the Pi was unavailable. No real participant data.

| Acceptance | Result | Evidence / limitation |
|---|---|---|
| A01 | PASS | Every strategy, identical virtual prefix across 5/12/20 s. |
| A02 | PASS (program isolation) | Strict feedback DTO rejects extra sensitive keys; source prefix independent of duration; actual independent worker-thread and Chromium Dedicated Worker execution. No guarantee of separate OS processes. |
| A03 | PASS | All 11 strategies × 100 seeds at 0.1/5/60/300/3600 s virtual checkpoints; success, cancellation, failure, terminal idempotence. |
| A04 | PASS | Stochastic seed reproducibility/difference, common task/strategy seeds and stable SHA-256 configuration. Live timer scheduling is observed separately and need not reproduce exactly. |
| A05 | PASS (accelerated) | All 60 configured conditions run in Chromium at 350 ms; test-only HTTP fixture executes complete 12-round UI, report, continuation through 20, final report and ties. Actual configured-length complete UI and independently selected full-mode session NOT RUN. |
| A06 | PASS (allocation subset) | 100 seeds, 36 duration/order combinations, 6/10 metric counts. Formal sample/report distribution calibration NOT RUN. |
| A07 | PASS (short smoke) | All 60 browser runs timing valid under candidate threshold; observed visible 327.7–350.8 ms for 350 ms planned, receipt-to-render 0.1–14.6 ms. Abort test PASS. Full configured-length measurements, real visibility transitions, refresh estimate and desktop/mobile device checks NOT RUN. |
| A08 | PARTIAL | SQLite synthetic-only authorization, order, rejection/rollback, idempotency, finish, withdrawal, no credential export and demo HTTP denial PASS. Formal ingestion, schema completeness, offline retry, rate limiting, backup deletion NOT RUN/not implemented. Export CLI exists; file export acceptance pending. |
| A09 | PARTIAL | 11 automated tests PASS; all module syntax checks PASS; bilingual landing/practice, accelerated 20 rounds and mobile viewport smoke PASS. No build dependencies; lint/typecheck and dedicated keyboard, sustained memory profiling NOT RUN. |
| A10 | PARTIAL | Before/after existing units active and listeners unchanged; temporary candidate 8765 health PASS, stop/port release PASS. No production config writes. Application-level health/config diff and backup restore NOT RUN. |

Commands executed: `npm test` (11 tests passed, zero failures, 1.22 s); `node scripts/browser-smoke.mjs` (60 short real stimuli, 33.1 s wall, 2.66 s user + 0.67 s sys reported by shell); `node scripts/browser-smoke.mjs --flows` (12 + 8 accelerated UI PASS); `find src tests scripts -name '*.mjs' -print0 | xargs -0 -n1 node --check` PASS. Candidate server RSS/HWM 60,032 kB; workspace payload 220 KiB before final docs; host 3.4 GiB available RAM after tests (not an application-specific peak), 160 GiB free disk. No claim of formal research readiness or all acceptance criteria passed.

M6 additional evidence: synthetic file-backed SQLite backup/restore with closed writer PASS (row equality); export CLI JSONL and all four CSV SHA256 checks PASS. Candidate loopback 8765 health and stop PASS; all eight checked existing services remain active; 8765 free afterward. User-unit verification attempted but unavailable (`Failed to lookup RuntimeDirectory path`); unit not installed. Production application-level checks/config diff still NOT RUN.

## v0.6.1 experience candidate — 2026-12-20

Raspberry Pi 5 / headless Chromium; production services not modified. Separate full, unaccelerated sessions with automated choices, not human reaction times. Candidate `0.6.1-experience-draft.1` (see EXPERIENCE_PROTOCOL_v0.6.1.md).

| Actual session | Desktop Chinese 12 | Mobile English 20 |
|---|---:|---:|
| Viewport | 1280 × 900 | 390 × 844 |
| Wall time including tutorial and choices | 188.465 s (3:08) | 326.230 s (5:26) |
| Planned task time | 162.900 s | 287.400 s |
| Measured visible task time | 162.542 s | 286.867 s |
| Valid stimuli | 36/36 | 60/60 |
| Max absolute timing error | 22 ms | 23.3 ms |
| Max completion receipt-to-render latency | 6.4 ms | 16 ms |

- PASS: `npm test` 16/16, including original non-anticipation, independent Worker messaging, monotonic/completion, seed and store/privacy regressions; candidate registry, 100-seed block/scene assignment, ranking and descriptive report tests. Module syntax and `git diff --check` PASS.
- PASS: `npm run test:experience` exit 0. Both sessions use actual configured durations, three stimuli each round, fixed scene per trial, correct block membership, all-tie response, quickest disabled for slowest, revise/continue, report at 12 and 20, restart and exit during practice. No JS exceptions, horizontal viewport overflow or non-local/non-GET page requests. POST session rejected (403). Scene/control configuration checks are not independent human stimulus equivalence validation.
- PASS: local service bound only to 127.0.0.1:8765, health demoOnly=true/researchEnabled=false, active and original hashes returned separately; eight existing services active before/after. Server RSS/HWM 59,104 kB after startup; host available RAM 3,698 MiB after tests; browser peak resource use NOT MEASURED. No system service, DNS, tunnel or proxy changes. No formal participant data.
- Screenshots (actual viewport, scrollable content may extend below fold): `test-results/v061/{desktop,mobile}-{home,animation,answer,report}.png`, plus `desktop-dark.png`. Synthetic timing evidence `test-results/v061/timings.json`. Local ignored files, approximately 1 MiB total; rerun `npm run test:experience` to regenerate. The legacy smoke command now invokes the current real-duration runner.
- NOT RUN: human experience/product acceptance, physical mobile devices, manual keyboard/screen-reader assessment, PNG download interaction, interruption/visibility regression beyond exit and existing baseline tests, browser peak resource measurement. Full automation is faster than human target because choices are programmatic; 6–7 minute human target remains unverified. No clinical or psychometric validation; scientific review pending (partial ties, timing/hold/gap, Q09/Q10 duration matching, tutorial priming, scene effects).

## v0.6.2 preview — 2026-12-20

- PASS `npm test`: 20/20 (including 16 existing tests). Exact original hash `54927bec99dd6c18d3bc21212351a62a1389c29d1c3c62db2e4f5fb3e9e094e9`, experience hash `69e6855a168917309971740c13676b09fbece80e2f112f9828228a0dab82a051`. All 20 sandbox questions tested with 3s/120s and unchanged seeds/config; virtual-clock frame/event prefixes identical before completion. 60 representative complete traces from actual feedback and activity source, not hand-authored; engine emits 100% only on task complete.
- PASS staged Mainweb build (Next.js webpack) and isolated port 8876: homepage, CookWhat, game, Inspector, manifest, strategies, traces and Worker GET 200, write 403, private store 404. Stage server stopped; original build retained. Only Mainweb restarted for activation; no Tunnel/DNS changes.
- PASS public HTTPS GET game/Inspector (308 canonical slash removal then 200), three JSONs (20 questions, 11 progress/6 activity strategy descriptions, 20 × 3 traces), asset + Worker GET 200. Noindex, no-store, CSP present; no Set-Cookie on reviewed JSON. Public `/api/health` demoOnly true/researchEnabled false. POST session 403; store/.env 404. Homepage and CookWhat 200 before/after; account probe `/api/site-auth/me` 405 unchanged; eight checked services active (mainweb, cookwhat, cookwhat-v1, cookwhat-vision-mvp, cloudflared, sing-box, PostgreSQL, tailscaled). No live account/mail/production write tests performed.
- Scientific limitations: P04 stall threshold is 12s, longer than original Q02/Q09 and current Q02/Q09; neither illustrates recovery. No protocol change made. Q09/Q10 candidate duration differs; Q17 uses safety fallback. Virtual traces use deterministic scheduler ordering; real browser timing differs. Exact seed reproduction applies to algorithm/event sequence, not wall-clock rendering. Stall measured on unchanged consecutive progress ticks, not interpolation. Human research approval pending.
- PASS Chromium local browser `node scripts/browser-inspector.mjs`: all Q01–Q20 independently selected, all 60 actual-duration conditions completed in parallel mode, sequential Q04 3s sandbox, single legacy condition, 120s sandbox stop, desktop/mobile viewport and prefixed game entry. Earlier harness-only failures (nested article count, automatic same-origin favicon GET) corrected; rerun exit 0. Public Chromium `--public`: full practice plus one real game round, actual Q01 three conditions, stop and viewport checks PASS; no unexpected network writes or JS exceptions. Screenshots in ignored `test-results/v062/`. Full 12/20 gameplay regression remains v0.6.1 evidence; not repeated for this routing-only change.
- PASS backup rollback drill: verified previous BUILD_ID, booted old Mainweb build on temporary loopback 8876; homepage/CookWhat 200, both ChronoGestalt entries 404, stopped temporary service. No live rollback needed.
- Resource sample after public JSON traffic: ChronoGestalt process RSS/HWM 80,256 kB; user unit cgroup peak 38,322,176 bytes (different accounting), CPU 0.447s since start. Host available RAM 3,597 MiB, swap nearly full (pre-existing), disk free 159 GiB; staged Next build 249 MiB, retained previous build 27 MiB. Browser peak not measured. Server traces response ~2.07 MB uncompressed, cached in memory; no participant data or added external dependencies.

## R0 (2026-12-20)
- PASS 20/20 Node tests, both listener access boundaries, no-store, denied upload, historical hash and prefix regression.
- PASS staged Mainweb scoped route, anonymous public exclusions and cache checks; see SECURITY_AUDIT_v0.6.3.md.
- PASS private real Chromium: all 20 questions, 60 actual conditions, sequential/legacy/sandbox/stop; desktop and mobile viewport screenshots `test-results/v063-r0/inspector*.png`. Public 12-round real browser verification and rollback rehearsal remain NOT RUN at this checkpoint.

### R1
- PASS 20/20 Node; `node scripts/browser-experience.mjs --r1-smoke` passed actual practice, five viewport widths, fastest/slowest/pressed state, reselect, tie, exit and GET-only network. Screenshots in `test-results/v063-r1/`. Full 12/20 play and remaining accessibility matrix NOT RUN for this stage.
- R0 rollback rehearsal PASS: pre-R0 Mainweb backup started independently on port 8876 with R0 backend; homepage/CookWhat/game 200 and Inspector 404.

### R2 implementation checkpoint
- PASS 22/22 Node tests including eight role thresholds, two fallbacks, ties, randomized label mapping, invalid answers and immutable protocol hash. Actual browser 12/20 report/replay test started, result pending; other R2 report tests NOT RUN at checkpoint.
- R2 actual desktop 12-round run (first R2 UI snapshot, Chromium): 36/36 conditions, wall 197.636 s including practice and report replay; planned stimulus total 162.900 s; actual visible 162.556 s; max visible timing error 23.3 ms; max task timing error 1.4 ms, median 0.6 ms; max completion-frame rendering delay 13.1 ms. Report and replay screenshot `test-results/v063-r2/desktop-report.png`, `desktop-ideal.png`; 11 distinct, 1 tied. Full 20-round run in progress, not yet accepted. This is automated engineering evidence, not human acceptance.

### R2 continuation
- Actual desktop 12 and mobile 20 completed, 96 real stimuli. Full mobile wall 334.283s, 287.400s planned, 286.754s visible, 23.9ms max visible error, 14.9ms max completion paint delay. See private timings.json in test-results/v063-r2.
- `node scripts/browser-experience.mjs --roles`: all ten profiles rendered in Chinese desktop and English mobile, 20 real 1080×720 PNG encodes checked, replay replacement/restart releases both workers. Browser screenshots test-results/v063-roles. Synthetic classification fixtures are not user data; human evaluation pending. PNG download anchor intercepted, not OS save dialog.

### R3 public release
- HTTPS 12 actual rounds (36 stimuli) completed in 199.022s; max visible timing deviation 35ms, frame-to-paint 16.2ms. Script post-run assertion failed due to browser automatic same-origin favicon GET (not a collection request); all gameplay checks completed, anonymous POST separately returned 403. Public game/home/CookWhat 200; Inspector and three JSONs, inspector/app.mjs, candidate manifest/game 404; HEAD protected resource 403, no-store, DYNAMIC. Human review still required.
