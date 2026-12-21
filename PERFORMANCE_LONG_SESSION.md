# 0.7.3 long-session audit — checkpoint

## Scope and known observations

Owner's original physical desktop round 9 delay and round 10 interruption (one displayed visibility) lack a captured phase summary. Root cause **unknown**. A real foreground loss is still grounds for rejecting the attempt; blur alone is not hidden. No timing threshold widened. Static audit found retained per-frame `trace`, `taskTrace`, `visible`, and `timingPhases.frames` in completed in-memory response rows and interruption history. This is unnecessary for current descriptive scoring, but does not by itself prove a leak or attribute the incident. New candidate compacts response runs to aggregates after dispatching the existing local test event, bounds interrupted summaries to 20, clears Worker handlers and pending frames on dispose; older immutable bundles remain untouched. No upload. Phase preparation/cleanup timings and separate visibility/focus observations are in memory. Remaining unimplemented audit items: complete round-transition phase timeline, per-round interval counts and listener ownership by type, full matched baseline heap/process measurements; no claim of leak freedom.

## Evidence so far (2026-12-21)

Baseline preview.3: fresh complete 20-round mobile-emulated Chromium at 390×844, all 60 scored stimuli valid, no interruption, peak 2 / final 0 Workers. `test-results/v0723-bundle-full/{timings,audit}.json` (private). Candidate `data/preview-073-dev4/` same test seed: first complete 20-round session within ongoing same-tab `--repeat=3` run. Actual first-session values below, no accelerated time. Dev4 contains M1 log alignment, compact retention, Worker cleanup, character content; later dev7 includes report-only refinements and neutral preparing badge, requiring further final-candidate checks.

| Rounds | Baseline max task/visual error ms | Candidate 1 max task/visual error ms | Candidate 1 max preparation ms | Candidate 1 JS used heap bytes at round boundaries |
|---|---:|---:|---:|---:|
| 1–8 | 0.7 / 6.0 | 0.7 / 11.7 | 68.1 | 1,758,504–2,662,696 |
| 9–12 | 0.6 / 15.5 | 0.7 / 7.3 | 56.2 | 1,943,212–2,803,436 |
| 13–20 | 2.5 / 14.0 | 0.7 / 8.3 | 70.1 | 2,066,204–2,852,404 |

At first session return to home: JS used heap 2,516,668 bytes, 0 active Workers, 0 tracked timeouts and 0 tracked rAF callbacks; CDP DOM counters 725 nodes/54 listeners (subject to garbage collection). Baseline harness did not record heap or detailed startup measurements, so these are NOT matched before/after memory results. Baseline and first candidate did not reproduce the original failure. The later session is running at checkpoint. Process RSS sampler uses sum of Chromium process tree RSS (shared pages may be counted multiple times, not PSS); unrelated process RSS is excluded. It started after first few rounds. Full source test CPU activity overlapped session 2; retain this limitation, do not claim clean isolated benchmarking.

## Reproducible recovery

- Current live same-tab test command: `node scripts/browser-experience.mjs --preview=full --bundle --preview073 --release=data/preview-073-dev4 --repeat=3`. Node PID 2395210; Chromium 2395222 at start. Check actual process state before restarting. Inspect `test-results/v073-bundle-full-continuous/{resources.json,timings-1.json,timings-2.json,timings-3.json,audit.json,process-rss.txt}`. Final `audit.json` and three complete timings files are required; partial files are not PASS. Do not start a parallel competing process accidentally. Test harness samples CDP heap, DOM/listeners, phase summaries, active Workers, current scheduled timeouts/rAF and visibility at each answer boundary; interval counts and browser PSS not measured.
- Final candidate build currently `data/preview-073-dev7/`. New builds choose fresh `--output` directories, do not overwrite immutable bundles. For actual candidate tests: `node scripts/browser-experience.mjs --preview=character-layout --bundle --preview073 --release=data/preview-073-dev7`; `node scripts/browser-experience.mjs --preview=character-roles --bundle --preview073 --release=data/preview-073-dev7 --ideal-check`; repeat `--preview=simple`, `--preview=progress`, `--preview=long`, `--preview=full --repeat=3` and test interruption/fault/resume paths using the new namespace. For the latter, adapt fixture-only paths that still refer to the old unprefixed private route; do not mark as passing before execution. Original baseline test complete, no need to rerun its already verified timing sequence solely for timing.
- After comprehensive candidate acceptance, build immutable `data/preview-073` and verify byte/hash identity with the accepted build; only then stage production and create local acceptance record. Never mark acceptance PASS for incomplete evidence. No public activation during this checkpoint.

## Continuation at 14:07 CET

Second complete same-tab session passed all 20 rounds. Third continues; no observed timing interruption so far. The second session maximum absolute task/visual errors by group were 0.8/10.0, 0.7/8.4 and 0.8/6.9 ms. At return home, 2,922,264 bytes of JS used heap, 0 tracked timeouts/rAF/Workers; DOM counter 1,016 nodes/134 listeners (GC-sensitive). Summed sampled browser RSS peak to this point 1,216,144 KiB (not PSS). Final dev7 synthetic report/layout checks and two short fault/visibility checks ran during third session; CPU contention is a confound.

Final candidate sequential real tests have been queued (shell waits for prior browser PIDs 2395210 and 2400053 to exit): `for mode in simple progress long full; do node scripts/browser-experience.mjs --preview="$mode" --bundle --preview073 --release=data/preview-073-dev7 --stage-reports >"test-results/v073-final-$mode.log" 2>&1 || break; done`. Do not launch duplicates while the queue is active. The new stage flag tests reports at rounds 12–19 from actually completed responses, without fixture restoration, on final full run. Each final run samples intervals as well as timeouts/rAF; the earlier continuous run did not instrument intervals. Final home release check also added. These queued commands are not completed evidence until successful exit and finalized JSON.

## Completed same-tab stability run at 14:11 CET

**PASS (dev4): 3 × 20 rounds, 180/180 valid scored stimuli, 1,039.5 seconds of planned real task time, no interruptions**, plus real practice in each session and completed ideal replay at the end. Single Chromium tab and browser process, mobile emulation 390×844, identical deterministic allocation for comparison. Peak 2 / final 0 Workers; all sampled round-boundary timeouts, rAF and Workers zero. Actual INIT allowlist audited for 380 Worker initializations (includes practice and ideal example); no Feedback T, task seed, question or root. All actual running frames were below 100% before verified completion. Private evidence `test-results/v073-bundle-full-continuous/{audit,resources,timings-1,timings-2,timings-3}.json` and actual screenshots. Note: this checks dev4, not byte-identical dev7; no browser reload between sessions, but dev7 later adds preparation badge and report UI refinements. No claim that all final acceptance is complete.

| Session / rounds | Max abs task / visible error ms | Max prep / first paint / last paint ms | Max message / feedback frame interval ms | Used heap bytes at round boundaries |
|---|---:|---:|---:|---:|
| 1 / 1–8 | 0.7 / 11.7 | 68.1 / 12.6 / 3.4 | 19.9 / 121.3 | 1,758,504–2,662,696 |
| 1 / 9–12 | 0.7 / 7.3 | 56.2 / 8.5 / 2.4 | 0.4 / 103.2 | 1,943,212–2,803,436 |
| 1 / 13–20 | 0.7 / 8.3 | 70.1 / 9.6 / 1.6 | 1.0 / 103.1 | 2,066,204–2,852,404 |
| 2 / 1–8 | 0.8 / 10.0 | 70.6 / 11.1 / 7.3 | 4.1 / 111.8 | 2,146,856–3,184,792 |
| 2 / 9–12 | 0.7 / 8.4 | 54.9 / 13.5 / 13.5 | 0.4 / 103.1 | 2,584,392–2,980,996 |
| 2 / 13–20 | 0.8 / 6.9 | 64.6 / 7.9 / 1.2 | 4.2 / 108.3 | 1,925,120–3,399,184 |
| 3 / 1–8 | 3.1 / 9.6 | 72.5 / 10.7 / 4.2 | 2.9 / 109.8 | 2,001,484–3,279,000 |
| 3 / 9–12 | 0.6 / 14.9 | 52.2 / 15.9 / 5.0 | 2.2 / 103.0 | 1,960,176–2,859,904 |
| 3 / 13–20 | 0.7 / 8.4 | 70.7 / 9.4 / 1.3 | 1.0 / 103.3 | 2,216,268–3,110,636 |

Summed process RSS first/peak/last 1,059,408 / 1,216,144 / 1,212,464 KiB (5-sec samples; includes shared pages, not PSS). First and second home heap 2,516,668 and 2,922,264 bytes; third final round heap 2,653,020, DOM 303 nodes/42 listener objects, final browser closed. Neither late-session timing nor JS-heap sustained worsening demonstrated in this environment. RSS rose and did not return to first sampled value before browser close; allocator/cache/GC and detached DOM objects not independently isolated. Not proof of leak freedom and not a reproduction or definitive fix of owner's physical browser failure. Raw timestamps and trial details remain private. Final queue PID 2401581; separate queued Q18 test after it: `node scripts/browser-experience.mjs --preview=actual-q18 --bundle --preview073 --release=data/preview-073-dev7 >test-results/v073-final-actual-q18.log 2>&1`. Check actual process state and final log exits before rerunning.

## Final candidate dev7 (14:24 CET)

Complete standard 12/36, Progress 4/12 and Long 2/6 passed in separate real Chromium sessions. At home the used-heap samples were 2,495,860, 3,129,824 and 7,448,724 bytes, respectively; all four tracked resource counters (Worker, timeout, interval, rAF) were zero. Long's used heap at start/round 1/round 2/home was 1,042,212 / 3,104,816 / 7,388,376 / 7,448,724 bytes. This is a material observed heap increase, not a confirmed retained leak: no forced GC or retained-object heap snapshots, and no repeated Long session measurement. The process exited normally. Timing stayed valid (0.7 ms max task error, 8.9 ms visual), so no demonstrated causal relationship to interruptions. Continued memory investigation on owner's device remains warranted. Dev4 vs dev7 byte comparison shows only four files changed: `candidate/board.mjs`, `ui/app.mjs`, `ui/character-report.css`, `ui/character-report.mjs`; Worker implementation and protocol metadata unchanged. Final full 20 plus stage reports underway.

## Harness recovery at 14:36 CET

The first final full test finished 12 rounds and showed actual round 13 answer after report continuation; stale `intro` wait then timed out. No browser product stall in CDP inspection. First Q18 attempt failed before playback (bundle registry alias mismatch). Both harness errors fixed in `scripts/browser-experience.mjs`; untouched application bundle dev7. Failed/partial evidence preserved as `v073-bundle-full-harness-stage12` and `v073-final-actual-q18-harness-import.log`. Corrected sequential Q18→full real runs launched with the same dev7 bundle, log paths `test-results/v073-final-actual-q18.log`, `test-results/v073-final-full.log`. Older fault/skip script also waited for removed intro; after it exits, rerun with corrected direct transition expectation. Final gate still pending.
