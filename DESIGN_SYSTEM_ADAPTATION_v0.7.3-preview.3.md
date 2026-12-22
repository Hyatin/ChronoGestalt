# ChronoGestalt × Hyatin Design System v1.0.0 — visual adaptation candidate

Candidate display version: **0.7.3-preview.3** (private candidate, not deployed).
Research protocol version: **0.7.3-preview.2** (unchanged; immutable bundle `data/preview-073-2/` retained).
Baseline commit: `a3577a747a92fe4d6e6e24f1c0e2d9de40679d10` (public preview.2).
Design source: `/home/hyatin/Mainweb/HYATIN_DESIGN_SYSTEM.md` and `/home/hyatin/Mainweb/hyatin-design-tokens.css`, Mainweb commit `1a82a43fa4a571335ec1bff4c0175fc7c7b9cd8b`.
This is an engineering/visual adaptation record. It is not a new scientific-validity conclusion and does not resume formal research collection.

## 1. Scope and freeze boundaries

| Scope | Screens / regions | Treatment |
|---|---|---|
| A. Public product UI | `landing`, `consent`, `timing-health` (standalone tool), report outer shell/typography/cards/controls, public header/footer on those screens | Hyatin Design System v1.0.0: neutral background (`#ffffff` / `#05070b`), card (`#0f1216` dark), blue accent (`#0071df` / `#0091ff`), Geist + CJK stack, Geist Mono, 10px controls, 14px cards/panels, 56px nav, 150ms transitions, Lucide inline icons, thin borders, no teal wash/glow/heavy shadows |
| B. Frozen experiment scope | `tutorial`, `intro`, `stimulus` board, `gap`, `answer` selection, `interrupted`, `exit`, all stimulus cards/logs/progress/selection chrome, and the report's actual `.task-window` ideal waiting simulation | Kept on original `ui/style.css` and preview.2 behavior; no public scope class/variable applies |
| C. Project brand | Official concentric-circle mark, wordmark accent, role portraits/character illustrations and role-specific poster palette | Brand teal retained via `--cg-*` tokens; logo geometry unchanged; share-card generator untouched |

Conservative freeze decisions recorded for owner confirmation: consent/entry and report outer containers were adapted because they are non-experimental product UI; tutorial, in-session gameplay/selection, interruption/exit and all formal stimuli remain byte-for-byte on the original CSS path. No back-to-project-page link was added because no such control existed and product functionality is frozen.

## 2. Implementation and isolation

- Added `src/ui/hyatin-tokens.css`: embedded Hyatin Design System v1.0.0 tokens with source commit provenance; public semantic values copied from Mainweb. Public tokens are scoped to `html[data-ui-scope="hyatin-public"]` (light) and `...[data-theme="dark"]` rather than global `:root`, preventing leakage into frozen screens and preventing the historic `--muted` / `--accent` semantic collision. `--cg-*` brand tokens stay on their official prefix.
- Added self-hosted Geist / Geist Mono woff2 subsets (`src/ui/fonts/`, 11 files copied from Mainweb `_next/static/media`, same `@font-face` unicode ranges/fallbacks) and served them same-origin with `font/woff2`. No runtime dependency on Mainweb, external font service, CSS framework or component library.
- Added `src/ui/hyatin-public.css`: scoped public UI styling plus an explicit frozen boundary resetting legacy tokens/typography on `.ideal-display` and `.report-ideal .task-window`. Report outer width/padding matches baseline so the embedded simulation keeps its exact box; public mobile gutter elsewhere is 16px.
- Added `src/ui/public-ui.mjs` (loaded only in the preview.3 namespace): toggles `data-ui-scope` only on public screens; reads/writes Mainweb-compatible `localStorage.theme` (`light`/`dark`/`system`) and `localStorage.locale` (`en`/`zh`) with existing defaults kept; follows `prefers-color-scheme` only while on public landing/consent; never changes theme during frozen experiment screens or from external storage changes; renders small inline Lucide icons (Moon, Sun, Activity, Minus, ArrowUpRight) for public header/cards and restores original glyphs on frozen screens.
- `src/ui/app.mjs`, `src/candidate/game-v4.mjs`: minimal version-gated hooks (no active `designUI` on old preview namespaces); no changes to session allocation, timing, scoring, report content/logic, worker protocol or stimulus renderer.
- `scripts/build-preview.mjs`, `src/preview-assets.mjs`, `src/server.mjs`: new `--preview0733` build and `/preview-073-3/` immutable namespace, exact new asset allowlist, `version: 0.7.3-preview.3` with `protocolVersion: 0.7.3-preview.2`; historical preview.2 builds/routes and asset lists unchanged. `deploy/mainweb-chronogestalt-route.ts` and `deploy/preview-073-3.sh` prepare (not execute) future allowlisted deployment/rollback.
- `ui/style.css`, `ui/scene.mjs`, `ui/run.mjs`, `ui/character-report.mjs/css`, `ui/timing-health.*`, `src/engine/**`, `src/experiments/**`, `src/candidate/{presentation-v2,board,log-templates-v2,random*,strategies,feedback*,task-worker*,report*,preview-registry,extra-registry,registry*}` and the character report pack are unchanged. Existing rows 12→20, three stimuli, ties, mode B, and dual-Worker isolation are untouched.
- Added files: `src/ui/hyatin-tokens.css`, `src/ui/hyatin-public.css`, `src/ui/public-ui.mjs`, `src/ui/fonts/*.woff2` + `PROVENANCE.md`, `scripts/design-acceptance.mjs`, `tests/design-system.test.mjs`, `deploy/preview-073-3.sh`, this document. Modified: `src/ui/app.mjs`, `src/candidate/game-v4.mjs`, `src/preview-assets.mjs`, `src/server.mjs`, `scripts/build-preview.mjs`, `scripts/browser-experience.mjs` (preview.3 flag + direct-fixture scope isolation), `scripts/check-preview-public.mjs` (future preview.3 flag), `deploy/mainweb-chronogestalt-route.ts` (future exact allowlist), `package.json`/`package-lock.json` display version, plus acceptance/status docs. No Mainweb file, service, proxy, DNS or tunnel was edited.

## 3. Research protocol and hashes (verified unchanged)

| Mode | Version | SHA-256 |
|---|---|---|
| Main (`simple`/`full`) | 0.7.3-preview.2 | `e1add0019e76bde54576945e252da167ac6541d8a7edd36c43fd80fe8ee045f8` |
| Progress Extra | 0.7.3-extra-progress-preview.2 | `e23b21fbecd70c498fa82057f11f2fe9483b69cdd31df0f56631d5deed78719c` |
| Long Extra | 0.7.3-extra-long-preview.2 | `c06b60d5eb210d424875ca83c6c16675ce39e41e0e3adfffd210b1fea59c90b3` |

Display version 0.7.3-preview.3 is managed separately in `package.json` and the immutable bundle manifest. The candidate reuses the same protocol objects/hashes only after style/layout equivalence checks below.

## 4. Acceptance evidence

Evidence is local/ignored under `test-results/design-v0733/` and `test-results/v0733-*` (never public). Automated engineering evidence is not human visual/UX or scientific acceptance.

### 4.1 Public visual adaptation

- Real headless Chromium before/after screenshots: `test-results/design-v0733/before/` (immutable preview.2 bundle) and `after/` (built candidate), plus pre-change live baseline `test-results/design-v0733/before-live/`; 27 paired page screenshots covering landing, consent, timing health and report outer/ideal at 320/390/768/1280 widths, zh/en, light/dark.
- `scripts/design-acceptance.mjs` PASS: 13 landing layouts (320×640, 390×844, 768×1024, 1280×900; zh/en; light/dark) have no horizontal overflow, header overlap, off-screen button, or clipped card text; all four entrances (`simple`, `full`, `progress`, `long`) are present and clickable; consent/timing-health/report layouts fit at 320/390/1280. Real touch tap at 320px opens consent; theme/language/motion controls work and persist theme/locale in localStorage.
- Actual Geist and Geist Mono loaded (`document.fonts.status=loaded`, `document.fonts.check` true; same-origin `font/woff2` 200 responses). Computed public tokens dark: `--background: oklch(0.13 0.01 260)`, `--card: oklch(0.18 0.01 260)`, `--primary: oklch(0.65 0.2 250)`; light `--background: oklch(1 0 0)`; button radius 10px, card radius 14px, nav 56px, native duration transition 0.15s, card shadow none; brand mark color resolves to `--cg-accent`. All 92 embedded public token declarations compared against Mainweb `hyatin-design-tokens.css` match exactly (0 mismatches); font subset SHA-256 provenance recorded in `src/ui/fonts/PROVENANCE.md`.
- Theme compatibility PASS: stored `theme=light` + `locale=en` loads light/English; `system` follows emulated OS dark↔light changes and resolves on return to public UI; explicit `light` ignores OS change; entering the tutorial removes public scope, keeps legacy Inter/tutorial styles and `data-theme=dark` while OS switches to light; exiting restores public scope and the current system theme.
- Report outer containers/controls restyled; role content, portraits, conclusion wording and share-card generator untouched. Report simulation `.ideal-display`/`.task-window` validated frozen below.

### 4.2 Frozen experiment invariance

- `scripts/design-acceptance.mjs` PASS comparing immutable preview.2 against candidate with the same browser, fixed root seed `0123456789abcdef0123456789abcdef`, language, theme, viewport and controlled frames (177 condition fixtures per build = 354 comparisons):
  - All 20 main questions × 3 conditions (60 stimuli) at 1280×900 dark/en: computed styles, element geometry, HTML hash, log text/capacity and card selection states are byte-hash identical.
  - Key main Q05, Q07, Q08, Q09, Q10, Q12, Q16, Q18, Q20 × 3 conditions at 390×844 light/zh, 320×640 dark/zh and 768×1024 light/en: identical.
  - All Progress Extra 4×3 and Long Extra 2×3 conditions at desktop and mobile matrices: identical; log row counts respect capacity (Q16 1/3/6; blank 0; static 1; dynamic ≤ configured lines; 6-row dynamic cap).
  - Real tutorial → practice → answer → selection (fastest/slowest) flow computed-style hashes identical (`eea91e4f…`); real practice board, logs, progress bar and selection chrome receive no public CSS.
  - Browser smoke `node scripts/browser-experience.mjs --preview0733 --bundle --preview=smoke` PASS (mobile 320 real practice/round, six rankings/tie/reselect, keyboard Space, touch, exit cleanup, no page upload).
- Representative computed style / layout table (identical baseline vs candidate; candidate values from `test-results/design-v0733/key-styles-summary.json`, desktop 1280×900 dark/en):

| Fixture | Activity / capacity / rendered rows | Key frozen values |
|---|---|---|
| Q05 | A I00/cap3/0 rows; B I02/cap6/6; C I01/cap3/1 | Task window 312×280, radius 10px, Inter; panel 110px; progress track 15px visible; prompt 110px / 27px; header 94px |
| Q07 | A I04/6/6; B I03/6/6; C I02/6/6 | Log 10.902px / 16px; task/panel/progress/prompt/header as above |
| Q08 | A I03/6/6; B I05/6/6; C I04/6/6 | Same frozen geometry/typography |
| Q09 | A I00/3/0; B I00/3/0; C I03/6/6 | Same frozen geometry/typography |
| Q10 | A I00/3/0; B I03/6/6; C I03/6/6 | Same frozen geometry/typography |
| Q12 | A I00/3/0; B I03/6/6; C I03/6/6 | Same frozen geometry/typography |
| Q16 | A I03/6/6; B I03/1/1; C I03/3/3 | Explicit 6/1/3 density preserved |
| Q18 | A I03/6/6; B I03/6/6; C I03/6/6 | Matched 6-row templates preserved |
| Q20 | A I03/6/6; B I01/3/1; C I03/6/6 | Same frozen geometry/typography |
| Progress XP01–XP04 | 12 conditions, all I03/6/6 | Identical desktop and 390×844 mobile |
| Long XL01–XL02 | 6 conditions, all I03/6/6 | Identical desktop and 390×844 mobile |

### 4.3 Ideal waiting interfaces and share posters

- All 10 roles (`FLOW`, `MOMENTUM`, `ACTIVITY`, `RHYTHM`, `CLARITY`, `SIGNAL`, `MINIMAL`, `HARMONY`, `MIXED`, `INSUFFICIENT`) render identical `.report-ideal .task-window` DOM and computed styles/geometry (including injected log line, progress fill, hidden MINIMAL details state and active activity config) in baseline vs candidate (10/10 hashes equal).
- 20 bilingual dynamic 1080×1350 share poster PNG bytes are identical in baseline vs candidate (SHA-256 match for all 10 roles × zh/en; canvas code/portraits untouched). Reference hashes in `test-results/design-v0733/acceptance.json`.
- Candidate real browser `--preview=character-roles --ideal-check` PASS: 120 synthetic report-content checks, 10 actual ideal simulations with pause/replay/complete/end and Worker release, 20 real PNG captures, no clipping; evidence `test-results/v0733-bundle-character-roles/` (10 `ideal-*.json`, `synthetic-*-ideal-{complete,ended}.png`).

### 4.4 Real playback, resources and release checks

- `npm test`: **57/57 PASS** (`test-results/v0733-source-tests.log`), including new design token scope/provenance/hash tests and historical regressions; frozen source module diff against baseline `a3577a7` empty.
- Real Chromium flows on immutable preview.3 bundle (same automated harness; engineering evidence only):
  - Standard complete: 12 rounds / 36 stimuli, 1280×900 zh, 192.000 s planned, 192.020/191.887 s task/visible, max absolute task/visual error 0.7/16.2 ms; real report + ideal replay completed; final zero tracked timers/intervals/rAF/Workers.
  - Full complete: 20 rounds / 60 stimuli, 390×844 en, 346.500 s planned, 346.534/346.429 s task/visible, max 0.9/14.3 ms; passed all 20 questions incl. Q16/Q18/Q20; final zero tracked resources/Workers.
  - Progress representative: XP01 1 round / 3 stimuli, 390×844 en, 30.000 s planned, 30.002/29.999 s task/visible, max 0.6/0.8 ms; report reached, final zero resources/Workers.
  - Long representative: XL01 1 round / 3 stimuli, 1280×900 zh, 60.000 s planned, 60.002/59.995 s task/visible, max 0.6/4.1 ms; report reached, final zero resources/Workers.
  - All flows: peak two Workers, final zero; feedback INIT keys exactly `activityState,config,progressState,runId,type`, task INIT keys exactly `durationMs,runId,taskState,type`; same-origin GET-only; zero JS exceptions. Evidence `test-results/v0733-bundle-{simple,full,progress,long}/`.
- Additional browser checks: smoke PASS; `character-layout` PASS 28 layouts / 72 Q18 templates / six-row capacity; `character-roles --ideal-check` PASS (120 report-content checks, 10 real ideal lifecycles with pause/replay/complete/end and Worker release, 20 PNGs); `timing-health` PASS 28 homepage layouts and bilingual complete/cancel/return/copy summary (`normal`, Worker/RAF present).
- Candidate security/test isolation PASS (`tests/design-system.test.mjs`): exact 74-asset allowlist, `font/woff2` MIME, old preview.2 namespace excludes new design files, release/acceptance/design/traces/report-preview/Inspector/candidate/internal paths 404, POST 403, `demoOnly:true`, `researchEnabled:false`. Live preview.2 remains served by unchanged PID 2636683 (`/api/protocol` version 0.7.3-preview.2; Inspector 404; private 8766 PID 2238011 unchanged). No public deployment performed; rollback of successful public release NOT RUN.

## 5. Candidate preview and future deployment

Candidate preview (private/loopback only; do not expose publicly):

```
PORT=8773 node src/server.mjs --preview-073-3
# On administrator machine: ssh -L 8773:127.0.0.1:8773 <pi-host>
# Open http://127.0.0.1:8773/chronogestalt/
```

The server is demo-only, GET-only, noindex/no-store/CSP, denies Inspector/candidate/release/acceptance/internal paths, returns `researchEnabled:false` / `demoOnly:true`, and never forwards Mainweb cookies/credentials.

Future public activation (separate task after owner approval; NOT EXECUTED this round): stage with `bash deploy/preview-073-3.sh stage` against a backup, verify isolated 8876 smoke and exact new asset hashes, then `activate` (scoped Mainweb build swap + scoped Chrono user drop-in `--preview-073-3`), followed by `node scripts/check-preview-public.mjs --preview0733` and real public smoke. Rollback: `bash deploy/preview-073-3.sh rollback` verifies saved BUILD_IDs, restores preview.2 route/drop-in/build, restarts only the scoped services and rechecks protocol/Inspector denial. Public preview.2 remains live and untouched by this round; no Mainweb, CookWhat, proxy, DNS or tunnel edits were made.

## 6. Context differences, limitations and open items for owner

- Visual context changes by design: public landing/consent/timing-health/report outer UI use neutral Hyatin surfaces, blue accent and Geist; frozen experiment screens (`tutorial` onward through selection/exit) deliberately revert to the preview.2 dark-teal/Inter environment and original header glyphs. This boundary is intentional to keep stimuli/decision context unchanged, but it is a visible pre/post-experiment context difference and is recorded separately from the unchanged protocol hashes.
- Report outer typography/padding/card background changed (allowed); the actual `.task-window` simulation keeps identical DOM, computed style and box dimensions (report shell width/padding aligned to baseline). Position of the ideal card on the page may shift because outer report typography changed.
- No back-to-Mainweb-project link was added because none existed and product features are frozen; propose for owner decision.
- Theme/locale persistence uses Mainweb-compatible localStorage keys only on public UI; old preview bundles are unaffected. Existing default locale remains Chinese; stored `en`/`zh` and `light`/`dark`/`system` are honored. OS theme changes are ignored while frozen experiment screens are active; stored theme preference resolves on return to public UI.
- Public pages load two additional local stylesheets and self-hosted Geist subsets (same-origin GET only; no runtime Mainweb dependency). Real flow timing/resource checks below show no introduced Worker/timing anomaly; this remains engineering evidence, not human UX/scientific validation.
- NOT RUN: public candidate deployment/HTTPS postflight, full rollback rehearsal, physical phones/high-DPI/real touch hardware, Firefox/WebKit visual matrix, screen-reader/human accessibility audit, human visual acceptance, and any new scientific-validity conclusion. Million-sample randomization audits and large historical performance reruns were intentionally not repeated because engines/registries/workers and resource-release code were untouched; existing regression suite passed.
