# v0.7.1 private candidate and Beta Extra — draft, approval pending

Normative supplement: `ChronoGestalt_v0.7.1_BetaExtra_Log_Implementation_Spec.md`. This is a private engineering preview; no real participant collection. The historical game remains available unchanged and the public default is not switched.

| Protocol | SHA-256 |
|---|---|
| 0.6.0 | `54927bec99dd6c18d3bc21212351a62a1389c29d1c3c62db2e4f5fb3e9e094e9` |
| 0.6.1 | `69e6855a168917309971740c13676b09fbece80e2f112f9828228a0dab82a051` |
| 0.7.0-candidate.1 | `19b84799e1833913e33f5cbc55e9224d4fa9912f38e158ace68741fde455b3ca` |
| 0.7.1-candidate.1 | `6a6da5a62419e1199ab30cf1f13b08dfc3bf97b368a5fb8b7cbd5180ec7b766f` |
| 0.7.1-extra-progress-draft.1 | `7bed78e0e70086a4a9bb48f8abd1dd5fa9eca9b61e0b5d8a64181a58135e784e` |
| 0.7.1-extra-long-draft.1 | `87fd0935022f1218b32a3f1ce7f83cb6031bd238d9d8a21434c2910dbbeb260c` |

Private review manifest SHA-256: `2552a1d175ace2871a3d923cf14bd67445a2883c60b22b854cd8a79c24b3ce88` (registry/hash, renderer provenance, contrasts and limitations; distinct from playback hashes).

## Content
`synthetic-log-v2-draft.1`: canonical SHA-256 `18b762c37f6e8c7ee63e195b2711ce7e28c760efd9ffa5597faa78c4b8b98f8a` (recursive sorted object keys, original arrays, compact UTF-8 JSON). The browser ESM exports all 216 slots from the supplied JSON, with equality checked by test. Renderer implementation commit `31fa92d`, version `scene-log-v2-draft.1`. The old renderer remains available. Template selection and decimal/hex values use separate domain seeds; consecutive displayed identical template IDs advance one slot. Q18 uses corresponding matched 32-character pools, not the rich scene pools; Q18 presentation mode stays outside feedback config. Only received activity events can update logs. Existing dimensions, single-line ellipsis, and 1/3/6 visible rows remain. Mobile truncation is an observed limitation, not semantic equivalence. Q07/Q08 retain visual format and semantic confounds.

## Independent labs
All trials have three sequential conditions, render scene, I03 5 Hz/3 lines, shared uniformly drawn duration/task seed, common strategy/log seeds, independently shuffled trial and display order. Allocation is separately domain-separated by lab protocol. The same canonical P07/P12/P13 and ablation parameters are reused.

| Question | Shared T seconds | A/B/C | Source |
|---|---|---|---|
| XP01 | 8/10/12 | P07/P12/P13 | dense |
| XP02 | 12/15/18 | P07/P12/P13 | dense |
| XP03 | 12/15/18 | P13/deterministic/noactivity | gap |
| XP04 | 22/26/30 | P13/nobudget/noactivity | gap |
| XL01 | 20/30/40 | P07/P12/P13 | dense |
| XL02 | 60/90/120 | P07/P12/P13 | dense |

Dense: 25 ms event source. Gap: same source only outside [3,7) seconds of each fixed 12-second period, no backlog. Independent Task Worker entry uses identical INIT keys. Feedback INIT remains exactly type/runId/config/strategySeed. Source/profile/scene/log seed/duration stay outside feedback. No duration-based prefix modulation. Real timer jitter may change which most recent event is shown in a slot; compare matched event IDs and count actual received/displayed events, not assumed perfect clock alignment.

Predeclared contrasts: XP01/02 and XL01/02 C–A/C–B; XP03 A–B/A–C; XP04 A–B. B–C in XP03/04 is not a single-factor contrast. Lab cohorts are self-selected; fatigue, learning, order and anticipated wait length are confounds. Rankings/pairs are not independent. No validated psychological scale or diagnostic inference. Optional 0–6 item demo is disabled by default, private `?ratings=1` changes the effective config hash; missing means skipped, not zero. No persistence/upload.

## Private access
SSH forward `8766:127.0.0.1:8766` to the existing host, then `/candidate/v2/` on local port 8766. `/inspector/` offers v2/Progress/Long selectors, seed, sandbox, sequence/parallel, formulas and private JSON; `/candidate/v2/manifest.json` exports the registry/hash and review metadata. Old `/candidate/game/` remains v0.7.0. Production route and 8765 deny candidate paths, including prefixed paths, and no new public allowlist. See TEST_REPORT.md for automated observations versus pending human/approval gates.

## Independent same-screen and randomization candidates (2026-12-20)

`.2` adds `same-screen-sequential-v1` / `scene-log-v2-board.1`, preserving historical allocation, `.1` questions, controls and report mapping. `.3` adds `sha256-xoshiro128ss-reject-v1` / `domain-isolated-unbiased-v1`, 128-bit root and unchanged uint32 Worker interfaces; methodology and four-million-session audit in `RANDOMIZATION_AUDIT.md`.

| Private candidate version | SHA-256 |
|---|---|
| 0.7.1-candidate.2 | `0a3b09d22d8665dd8054814fd44bdba35a2c8cbd80dc9aeee611ae1b854615d2` |
| 0.7.1-extra-progress-draft.2 | `46e140b60360d90d1e9469e35617135a358389d72cbe162aa5e572b2440b9924` |
| 0.7.1-extra-long-draft.2 | `43f818e6077f4e625c676802ba07d4971957b8f3aa0d6024e69c3c8f302b7352` |
| 0.7.1-candidate.3 | `cc2ae950e9678335e53946d67e5783ec10102f37cf97a67d4d7dc1452217ca56` |
| 0.7.1-extra-progress-draft.3 | `ae9028a86e18ee46a277027c4146c4e0e870c45604597aac8420143f3699db57` |
| 0.7.1-extra-long-draft.3 | `e3b85dc53a3f51792bd05f135a074a3d58c9c5b0d3356b5531e795e0878542f9` |

Three identical card structures exist from round start; inactive cards have neutral placeholders, then exactly one active card and frozen completed cards. Existing completion dwell/gap, task/feedback protocol, frequencies, log templates, timing thresholds and ranking/report rules are unchanged. Cards keep fixed A/B/C positions. After all finish, original cards are selectable, with green fastest/amber slowest, tie and reselect. One action advances directly or opens available report; practice is unscored. Desktop three columns, <=760px stacked. Identical proportional single-line mono font and fixed log geometry for all cards; Q18 tested at 320/375/390/1280px. All 72 matched templates fit at tested widths. New renderer affects perceptual context; no pooling with `.1`, `.2` or historic experiments without explicit review. Optional rating mode retains separately hashed configuration.

Private `/candidate/v2/board/` (new `.3`) and `/candidate/v2/board/manifest.json`; `.2` reproduction `/candidate/v2/board/legacy/` and its manifest; historical `.1` `/candidate/v2/` and manifest unchanged. `.3` root is stored in memory as 32 lowercase hex characters; never sent to either Worker or persisted. Public release and research ingress remain disabled.
