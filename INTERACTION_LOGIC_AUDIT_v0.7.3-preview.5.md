# ChronoGestalt interaction logic audit — patch 0.7.3-preview.5

Baseline: `ffa59620bc6366631dfdeb76b35a1d5b02a5e2a8` (production `0.7.3-preview.4`).
Patch display version: `0.7.3-preview.5`. Research presentation protocol: unchanged **`0.7.3-preview.3`** (hashes main `0f4e0584…`, progress `5ceb45cf…`, long `2e3fc7ed…`).
Scope: application state machine, screen transitions, event handlers, async/rapid input, reports, ideal simulation, timing check; no visual redesign, no research-method changes.

## 1. State model and interaction matrix

Screens: `landing`, `consent(mode)`, `tutorial`, `intro` (non-direct protocols), `stimulus`/board, `gap`, `answer`, `interrupted`, `exit`, `report` (main/extra), `timing-health`.
Allowed settings: header theme/language unlocked on `landing`, `consent`, `report`, `timing-health`? (timing-health intentionally locks during active check), experiment/tutorial/exit confirmation locked; on `report` language/theme re-render/update in place; on `consent` language/theme preserve selected challenge mode; on `landing` normal re-render; experiment locks theme/language/system-theme changes until report/exit.

| Page / operation | Expected behavior | Verification (preview.5) |
|---|---|---|
| Landing language/theme/keyboard/touch/reload | Persist locale/theme; stay landing; no duplicate nav; rapid toggles safe | `interaction-acceptance.mjs`: settings block PASS; mobile touch smoke/timing-health PASS |
| Project link | Landing-only external link; bilingual label; absent on consent/experiment/report | interaction script + design acceptance |
| Consent all four entrances | Language/theme switch stays consent, preserves simple/full/progress/long mode; agree enters correct tutorial; back returns landing; rapid double agree creates one session | interaction script consent block PASS |
| Tutorial/timing-health lock | Theme/language disabled; exit confirm can be cancelled back to exact tutorial/state; confirm exits | interaction script |
| Practice/formal stimulus | Locked settings; exit cancels workers; cancel restarts same round/practice safely; confirm exits releases Workers | interaction script practice block + smoke/interrupt |
| Selection | Six rankings, fastest/slowest classes, tie, change choice, no early selection; exit cancel restores exact answer DOM/state | interaction script practice block PASS |
| Main report | Settings unlock; language re-render preserves session/stats/report; theme in place; reportShownAt not duplicated; brand exit cancel returns report | interaction fixture main report PASS |
| Ideal simulation (all 10 roles / lifecycle) | Start/stop/replay/complete/end consistent; no status overwrite after stop/complete; language switch aborts/releases Workers; theme switch keeps run stable; repeated clicks safe | interaction script state checks + `character-roles --ideal-check` (10 roles) PASS |
| Save/share poster | Disabled until character report handler installed; double click emits one download; re-enabled after finish | interaction script saveGuard downloads=1 + source test |
| Extra report | Settings unlock; language/theme update in place; replay clears prior session/controller; brand on new consent goes landing | interaction script extra block PASS |
| Timing Health Check | Locked header during check; cancel aborts Worker; return unlocks; repeated enter/exit; subsequent challenge clean | interaction script timing block + timing-health harness PASS |
| Visibility/focus interruption | Rejects interrupted round, zero Workers/records, can retry/skip/exit | `browser-experience --preview=interrupt` harness PASS on preview.5 |

## 2. Confirmed defects, root causes, fixes and regression evidence

| ID | Severity | Defect | Reproduction (pre-fix preview.4) | Root cause | Fix |
|---|---|---|---|---|---|
| D1 | P1 | Consent language button returned to landing and lost selected challenge mode | `test-results/v0735-interaction/before-preview4-repro.json` (`consent`→`landing`, panel lost) | `languageButton.onclick` fell back to `landing()` for every screen except report; consent mode lived only in button closure | `consentMode` state; state-aware `rerenderForLanguage()` for landing/consent/report; language handler updates settings then re-renders current screen |
| D2 | P1 | Extra (and non-character) report header settings stayed locked | Extra report branch of `showReport()` returned before unlocking settings (disabled since start) | `settings(true)` was never balanced in `showReport` | `showReport()` calls `settings()` for main and Extra reports |
| D3 | P1 | Exit confirmation had no cancel path; exiting destroyed current screen state; report brand exit unresolvable | Interaction audit: exit screen only confirm/view/resume; no cancel button | `exit()` only replaced app and aborted controller; no state stash/restart callback | Added `#cancel-exit`; stash/restore exact DOM for non-running screens (tutorial/intro/answer/interrupted), restart active practice/formal round safely, re-render report on cancel; lock header on exit and restore lock state |
| D4 | P2 | Early click before preview configuration could start default/legacy session or be reset by async configure | Delayed `game-v4` audit before fix: landing buttons existed before `configureGame` resolved; preview.5 check `test-results/v0735-interaction/start-config-race.json` shows no `#simple`/app children before config, interactive landing after | `app.mjs` top-level auto-called `landing()` on import before async hash/config | Preview namespace (`/preview-`) skips auto landing until `configureGame`; legacy direct app behavior retained |
| D5 | P2 | Rapid/second Agree during async session creation could start concurrent session or switch settings; header enabled while busy | `start()` set `busy=false` before `configHash` await and set lock only after | Busy/lock lifecycle ordering | `settings(true)` before await and `busy=true` until tutorial rendered; `configHash` try/catch returns safely to landing |
| D6 | P2 | Extra report “Play again” entered consent while old session/controller still live; brand on consent opened exit confirmation | Source audit: `consent(session.mode)` without clearing session | Session cleanup omitted on replay path | Handler aborts controller, clears session/controller/busy, bumps startGeneration, unlocks settings, then `consent(mode)` |
| D7 | P2 | Character report save button initially used legacy fallback handler and lacked duplicate-click guard | Source audit: `save-card` bound to legacy `saveCard` until async character module replaced it; rapid clicks could export multiple times | Handler readiness/race and no in-flight lock | Character release starts with disabled save control; `renderCharacterContent` enables after binding; poster export guarded and disabled until blob/click completes |
| D8 | P2 | Ideal simulation status could be overwritten by Stop before start/after completion or stale async start; abort races | Source audit + interaction fixture | No running state; multiple abort/start paths updated status unconditionally | Local `idealRunning` state, guarded Stop/Start/End; completion/interruption only updates if still current; language switch aborts and releases Workers |
| D9 | P2 | Language refresh on report duplicated `reportShownAt`; direct click handlers passed Event as refresh flag | Source audit | `showReport()` always pushed metadata; new refresh parameter truthiness | Strict `refresh===true`; only non-refresh report showing records; refresh path used by language and exit-cancel report restore |
| D10 | P3 | Timing Health copy fallback appended a new textarea on every failed clipboard click | Source audit | Missing reuse in fallback branch | Reuses single `textarea[data-timing-copy]` fallback |
| D11 | P3 | Skip-round handler had no screen guard against duplicate invocation | Source audit of detached button double invocation | Handler always recorded/intro | Early return unless screen is `interrupted` |

No P0 defects were found in the audited application flows; research Worker/timing/scoring code was not changed.

## 3. Files changed (preview.5)

- `src/ui/app.mjs` — state-preserving rerender/language, consent mode, cancel exit/stash/restart, start busy/config safety, report refresh/unlock, extra replay cleanup, ideal state guard, skip-round guard, deferred preview landing.
- `src/ui/public-ui.mjs` — comment only (no behavior change).
- `src/ui/character-report.mjs` — enable save after handler ready, single in-flight guarded export.
- `src/ui/timing-health.mjs` — fallback textarea reuse.
- `src/candidate/game-v4.mjs` — design adapter detection for preview-073-5 namespace.
- `src/server.mjs`, `scripts/build-preview.mjs`, `deploy/mainweb-chronogestalt-route.ts`, new `deploy/preview-073-5.sh` — independent patch namespace/allowlist/deploy script.
- `scripts/browser-experience.mjs`, `scripts/check-preview-public.mjs`, `scripts/design-acceptance.mjs`, new `scripts/interaction-acceptance.mjs`, `tests/design-system.test.mjs` — preview.5 support and regression coverage.
- docs `CHANGELOG.md`, `DEVELOPMENT_STATUS.md`, `TEST_REPORT.md`, `DEPLOYMENT.md`, `EXPERIMENT_PROTOCOL_v0.7.3-preview.3.md`, `DESIGN_SYSTEM_ADAPTATION_v0.7.3-preview.3.md`.

## 4. Protocol / scientific mechanism impact

None to questions, Extra questions, 12/20 rounds, shared core, randomization, durations, progress/log/activity conditions, Q16/Q18, mode B, Worker causal isolation, completion/progress validity, scoring/role/report statistics or posters. The fixes are UI state/event/lifecycle only; research presentation protocol remains `0.7.3-preview.3` and all three hashes are unchanged. Rationale recorded in `EXPERIMENT_PROTOCOL_v0.7.3-preview.3.md`; no scientific validity claim.

## 5. Acceptance summary (to be updated with deploy postflight)

- `npm test`: **59/59 PASS** (`test-results/v0735-source-tests.log`).
- `scripts/interaction-acceptance.mjs`: PASS locally and on public HTTPS (`--public`) — settings/language/theme/four entrances/extra entrance/tutorial/exit cancel/answer restore/six rankings/tie/practice cleanup/main report fixture/ideal lifecycle/language abort/theme stability/save guard/extra report replay/timing health; evidence `test-results/v0735-interaction/acceptance.json`, `test-results/v0735-public-interaction/acceptance.json`, before repro and delayed-config race JSON.
- Existing targeted browser regressions on preview.5: smoke PASS, timing-health 28 layouts PASS, background-tab interrupt PASS, all 10 role report/ideal lifecycle (`character-roles --ideal-check`) PASS.
- Full real-duration complete 12/20 sessions and 40-poster visual re-review were not repeated because core experiment timing/Worker/log/report/poster algorithms and assets are unchanged; preview.4 evidence remains applicable with UI-only patch verified by smoke/real round, interruption, timing health and interaction fixtures.
- Public deployment PASS: activated 2026-12-23 as `0.7.3-preview.5`; Chrono PID `2922971` `--preview-073-5`, Mainweb PID `2923020` BUILD_ID `_EVumw713Q4zoLp8mmqA7` (previous preview.4 `vyxnOXoJ2zTa3rX1bdPbU` retained `.next.bak-chronogestalt-v0735-20261223`); HTTPS protocol `0.7.3-preview.5`/protocolVersion `0.7.3-preview.3` with unchanged hashes; health `demoOnly:true, researchEnabled:false`; POST403; `check-preview-public --preview0735` PASS 75 exact assets + 189 double-layer denials; public HTTPS interaction acceptance PASS (all consent/exit/report/ideal/extra/timing fixes); public smoke/first-paint/OS reduced-motion PASS; Mainweb/CookWhat HTTP 200 and design files untouched; private Inspector local 200/public 404 PID `2238011` unchanged; no temporary processes. Live rollback rehearsal NOT RUN; backup/old build retained.

## 6. Remaining limitations / not covered

Physical device/manual touch hardware, Firefox/WebKit matrix, screen-reader audit, browser bfcache full flow, and human/scientific review remain NOT RUN. The audit covers the enumerated application flows and fixtures; it does not claim absence of any other latent defect.
