# 0.7.2-preview.1 — product experience, not a research-approved protocol

## App release 0.7.2-preview.3 (2026-12-21)

The preview.3 game-only asset namespace adds observational timing diagnostics, an optional synthetic timing check and homepage styling. No experiment stimulus, allocation, timing-validity threshold, ranking, reporting or interstimulus/round presentation change. The three protocol versions/hashes below remain exactly the preview.2 versions; the public API distinguishes app `version` from `protocolVersion`. See `TIMING_HEALTH_CHECK.md`. Formal research collection remains disabled.

## 0.7.2-preview.2 lifecycle/presentation addendum (2026-12-21)

| Entry | Version | Canonical SHA-256 |
|---|---|---|
| Standard / full | `0.7.2-preview.2` | `614a340e704c3df071149fbcf518f021419ffa2ebadff60b614778b535769a8b` |
| Progress | `0.7.2-extra-progress-preview.2` | `5c35302badeb072df72bdbc53e875c7e43dd083c52ac91b6542c31c02fcfc008` |
| Long | `0.7.2-extra-long-preview.2` | `da547b7405a1dc191ff2060afc6f049904667b157b475fd9d6f0a46ae14d011a` |

`same-screen-sequential-v3`, `ready-before-task-v1`: load both real Worker entrypoints, await their READY messages and feedback INITIALIZED acknowledgement before task INIT. ACK exposes only run ID; task receives T independently as before. No T/root/task seed/question in feedback INIT. Same strict Worker config and states, same feedback/task engine, unchanged duration, activity, gap/completion intervals, tolerance and reporting rules. First actual frame activates the card; readiness and neutral loading are outside measured stimulus. Start directly after practice/tutorial or report continuation without a redundant intro. All previous hashes and release bytes retained. Diagnostics are reason codes and boolean flags in the in-memory session, not exported or uploaded. No research activation.

## Historical preview.1 definition

Baseline `831f9f4`, independently versioned preview (2026-12-21 Europe/Amsterdam). The previous registries, versions, allocation sequence and reports remain reproducible. The release is **not** authorized for participant recruitment, formal research, persistent answer/trajectory collection or telemetry.

| Entry | Version | SHA-256 of canonical private protocol |
|---|---|---|
| Standard 12 / full 20 | `0.7.2-preview.1` | `2d1cf7defb14a8b7fb00ee33a3c770267ae5b57efee0bb7468cf20cc8f6616ab` |
| Progress Strategy Lab | `0.7.2-extra-progress-preview.1` | `c51b7ab58cec3a6a21a90939842fda86e0246dfdb960e89737a92b0ff83e4bf1` |
| Long Wait Lab | `0.7.2-extra-long-preview.1` | `36a9bf8b705d6f00a9e7b5acc2ce71e7c08b320c79e8aeb7be5207b2c19a3b65` |

- `preview-registry.mjs` inherits the exact questions from the `.3` registries. Standard takes the first 12 of the independently shuffled core/extension allocation; full takes all 20. Six uniformly selected condition permutations map to fixed ABC positions; playback always A→B→C. Q09/Q10 share T and deliberately matched states; Extra duration selections and gap activity profile unchanged. See `EXPERIMENT_PROTOCOL_v0.7.1.md` for question definitions and `STRATEGY_SPEC_v0.7.2-preview.1.md` for seed interfaces.
- Identical strategy parameters, task 25ms activity source, schedule, 216 supplied log templates (72 Q18 matching), task completion/gap durations, and report contrasts. Presentation version `same-screen-sequential-v2`, renderer `scene-log-v2-board.2`: compact fixed cards, neutral pending bars, running highlight, terminal 100% including a previously hidden progress channel *only after completion*, final content frozen. Mobile uniformly suppresses decorative task-window header/file/status text, not activity events; font/spacing identical across the three conditions. A true terminal success event is the only route to 100%.
- Three complete stimuli before best/worst choice; distinct rank or all-tie, reselect, explicit confirmation, no automatic answer submission. Main profile uses the unchanged candidate-scoring engine; lab results are separate descriptors, no impact on the main profile. Stage reports 12–20; results in page memory only.
- The bundle exposes indispensable client parameters and executable stimulus code, but does not embed the private review manifest, rationales, traces, or audit exports. Published hashes are pinned against the full canonical private protocols (public runtime projection omits review-only fields, so must not be re-hashed as if canonical). Private `/candidate/v072/manifest.json` contains the exact canonically hashed objects. Public `/api/protocol` returns versions/hashes only.
- Experimental approval remains PENDING. No psychological or diagnostic claims. Device/participant validation, formal statistical inference and research activation are not part of this product release.
