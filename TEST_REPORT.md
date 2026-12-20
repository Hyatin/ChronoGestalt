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
