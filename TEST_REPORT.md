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
