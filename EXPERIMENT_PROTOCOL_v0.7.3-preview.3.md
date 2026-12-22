# ChronoGestalt experiment presentation protocol v0.7.3-preview.3

## 1. Versions and hashes

- Application display version: **0.7.3-preview.3**
- Experimental presentation protocol version: **0.7.3-preview.3**
  - Extras: `0.7.3-extra-progress-preview.3`, `0.7.3-extra-long-preview.3`
- Base protocol: **0.7.3-preview.2** (historical, immutable bundle `data/preview-073-2/` retained)
- Presentation metadata changes: `presentationVersion: same-screen-sequential-v6-hyatin`, `rendererVersion: scene-log-v2-board.5-hyatin`, `baseProtocolVersion: 0.7.3-preview.2`, `visualDesignVersion: hyatin-design-system-v1.0.0`.

| Mode | Preview.2 (historical) | Preview.3 (unified visual) |
|---|---|---|
| Main | `e1add0019e76bde54576945e252da167ac6541d8a7edd36c43fd80fe8ee045f8` | `0f4e0584bff8d35a376c1ebe868ed2563c5e646edf13514fbd7ac6bb82cf08ee` |
| Progress Extra | `e23b21fbecd70c498fa82057f11f2fe9483b69cdd31df0f56631d5deed78719c` | `5ceb45cfffdad8677fe49e209c2e4fdff5fcc4ad238011bc32aec799a049e233` |
| Long Extra | `c06b60d5eb210d424875ca83c6c16675ce39e41e0e3adfffd210b1fea59c90b3` | `2e3fc7ede957dc1ed9c8ad0177bef0e4872baf32d93f2b56a4fb825c357d4728` |

Preview.2 and preview.3 are **different experimental presentation versions** and must not be pooled without separate scientific evaluation.

## 2. What is unchanged (algorithms / mechanism / controls)

- All 20 main + Progress 4 + Long 2 questions, condition IDs, activities (I00–I05), frequencies, progress strategies, duration specs, scene assignments and completion events are unchanged objects inherited directly from `POLISHED_PROTOCOL` / `POLISHED_EXTRAS`.
- 12-round standard / 20-round full sharing first 12 rounds; independently shuffled core/extension; three sequential stimuli per trial; fastest/slowest/all-tie interaction; mode B unknown duration; dual-Worker causal isolation and INIT allowlists; 100% only on task completion; progress/feedback/log event algorithms and timing; Q16 1/3/6 lines; Q18 matched templates; scoring/role rules/report generation/content; validity thresholds; resource release; export/HTTPS privacy boundaries.
- `src/engine/**`, `src/experiments/**`, candidate strategy/feedback/worker/randomization/report modules, `ui/scene.mjs`, `ui/run.mjs`, `ui/board.mjs` and log templates are byte-unchanged from preview.2.

## 3. What changed (observed presentation environment)

- Whole application now uses Hyatin Design System v1.0.0 (Mainweb `1a82a43`): light `#ffffff` / dark `#05070b`, dark card `#0f1216`, blue primary `#0071df` / `#0091ff`, Geist + CJK and Geist Mono, 10px controls, 14px cards/panels, 56px navigation, Lucide inline icons, neutral thin borders; legacy teal/glow theme removed from all pages including guide, practice, formal experiment, selection, transitions, report outer content, ideal simulation and timing check. Official brand mark keeps its brand colors; role portraits/character report content and share-poster role accents remain role-specific.
- Experiment stimuli/comparison screens: same card/log/panel/progress geometry and log capacity; font family Inter → Geist (body/UI) and system monospace → Geist Mono (logs). At ≤375px compact mobile, log font-size is capped at `min(11.5px, 100cqi/25.5)` so Geist Mono's vertical metrics keep six-row fit without clipping; row height/line-height and capacity stay unchanged. Body line-height 1.55 is retained on experiment screens for geometry; top navigation height unified to 56px; progress fill/track, status, card borders/backgrounds and selection highlights use public tokens (primary blue; slowest remains semantic amber with hourglass + text).
- Ideal waiting interface inside report is now publicly themed (same DOM/capacity/activities/lifecycle; neutral surfaces/blue/Geist Mono logs instead of legacy teal simulation chrome); report outer shell uses public typography/cards.
- Share posters: 1080×1350 dynamic generation now produces neutral light/dark variants (10 roles × zh/en × light/dark = 40 combinations) with Geist typography, role-specific accent color (deep palette in light, light palette in dark), official logo/portraits/full faces/quotes/real stats/slogans/URL/non-diagnostic text preserved.
- Added first-paint `ui/theme-init.js` blocking head script (same-origin, no inline script, CSP unchanged) applying stored/system theme + public scope before body render; added bilingual landing-only project-page link (desktop text, compact mobile icon with localized aria-label/title).
- Preview.3 public configuration uses the new hashes; server `/api/protocol` returns `version: 0.7.3-preview.3`, `protocolVersion: 0.7.3-preview.3`, `researchEnabled: false`.

## 4. Control consistency intent and limitations

- All three A/B/C conditions of a trial receive the same public theme tokens, fonts, radii, borders and card/log/progress sizing; only planned experimental differences (scene/activity format/frequency/progress strategy/log content/duration/line capacity) differ. I05 remains visually distinct (letter-spaced visual log) using the public primary accent instead of legacy teal.
- Controlled fixture comparison checks shared geometry/colour consistency within each trial and verifies unchanged log content/row counts. Engineering presentation equivalence is not a new scientific-validity claim; human/pilot review of the new visual context and any historical pooling remain pending under the separate research review.
- Historical preview.2 bundle, protocol record and acceptance evidence are retained; rollback to preview.2 remains available.

## 5. Patch release 0.7.3-preview.4 — Motion control removal rationale

- Display version `0.7.3-preview.4` is a UI patch to `0.7.3-preview.3`; experimental presentation protocol remains **0.7.3-preview.3** with all three hashes unchanged.
- Removed the manual Motion button and its icon/aria state/toggle handler. `reducedMotion` is initialized only from the operating-system `prefers-reduced-motion: reduce` media query; `theme-init.js` still applies `data-motion="reduced"` before first paint and the CSS `:root[data-motion=reduced]` / `@media(prefers-reduced-motion: reduce)` accessibility rules remain. `created.presentation.reducedMotion` stays recorded from the same system-derived value, matching actual rendering.
- Protocol verification: no question, condition, config, duration, activity, frequency, progress strategy, log template/capacity, timing/validity threshold, worker message, randomization, scoring, report content or share poster logic changed. The removed control only affected CSS page/UI transitions and an in-memory presentation metadata toggle; formal experiment task/window/progress/log updates and ideal simulation are Worker/rAF driven and were already independent of the CSS toggle (the character-report ideal replay handler does not branch on reducedMotion). Session presentation configuration remains fixed at start. Therefore protocol objects/hashes are unchanged and no new protocol version is created; this rationale is recorded instead of silently changing presentation semantics.
- Historical immutable `data/preview-073-2/` and `data/preview-073-3/` packages remain untouched; patch release builds independently as `data/preview-073-4/` (`version: 0.7.3-preview.4`, `protocolVersion: 0.7.3-preview.3`).

## 6. Patch release 0.7.3-preview.5 — interaction logic fixes rationale

- Display version `0.7.3-preview.5`; experimental presentation protocol remains **0.7.3-preview.3** with all three hashes unchanged.
- Changes are application UI state/event/lifecycle fixes only: consent language/theme preserves selected mode; state-preserving language refresh; report settings unlock/refresh metadata; cancel-exit restoration; preview initial configuration race; async start busy/lock; Extra replay session cleanup; guarded poster save; ideal simulation running-state guards; timing copy fallback reuse; skip-round duplicate guard. No question, condition, config, duration, activity, frequency, progress strategy, log/template/capacity, timing/validity threshold, Worker protocol/isolation, randomization, scoring, report statistics/content, or poster generation logic changed.
- Full rationale, defect table, and regression evidence are in `INTERACTION_LOGIC_AUDIT_v0.7.3-preview.5.md`; previous immutable bundles (`data/preview-073-2/`, `-3/`, `-4/`) are retained and this patch builds independently as `data/preview-073-5/`.
