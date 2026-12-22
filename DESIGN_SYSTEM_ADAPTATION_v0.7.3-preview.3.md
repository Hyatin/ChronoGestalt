# ChronoGestalt × Hyatin Design System v1.0.0 — full-application unification (0.7.3-preview.3; patch 0.7.3-preview.4)

> Patch 0.7.3-preview.4 removes only the redundant header Motion toggle (OS `prefers-reduced-motion` accessibility retained); visual design, experiment protocol hashes and all poster/ideal behavior are unchanged from sections below. Patch activated publicly 2026-12-22: Chrono PID 2811159 `--preview-073-4`, Mainweb BUILD_ID `vyxnOXoJ2zTa3rX1bdPbU`, protocolVersion `0.7.3-preview.3` hashes unchanged, 75 exact assets/171 denials, public smoke/reduced-motion/first-paint PASS, Mainweb/CookWhat 200.

Final display version: **0.7.3-preview.3**.
Final experimental presentation protocol: **0.7.3-preview.3** (new hashes; `0.7.3-preview.2` historical bundle/protocol retained).
Design source: `/home/hyatin/Mainweb/HYATIN_DESIGN_SYSTEM.md`, `/home/hyatin/Mainweb/hyatin-design-tokens.css`, Mainweb commit `1a82a43fa4a571335ec1bff4c0175fc7c7b9cd8b`.
Baseline before this round: candidate commit `a3fb6cae8dd388f106d6f6b01ebee6a7f5753783` (partial public-only adaptation) and historical `0.7.3-preview.2` (immutable `data/preview-073-2/`).
This is engineering/visual acceptance evidence, not a new scientific-validity conclusion.

## 1. Scope — whole application unified

Owner decision expanded the visual scope from non-experimental surfaces to the entire application. The previously confirmed preview.3 landing design (neutral black/white surfaces, blue accent, Geist/Geist Mono, 10px controls, 14px cards, 56px navigation, Lucide icons, thin borders, no teal wash/glow/heavy shadows) is now the visual basis everywhere:

| Area | Unified result |
|---|---|
| Public/preparation | Landing (unchanged confirmed layout + new landing-only back-link to `https://hyatin.com/projects/chronogestalt`, bilingual, desktop text/compact mobile icon), entrances, consent, guide/tutorial, practice, timing health, header/settings |
| Formal experiment | Intro/round prompt, ABC cards, task windows, titles/status/log panels, progress tracks/fills, blank/static/dynamic/I05 conditions, transitions/gaps, fastest/slowest/all-tie selection, interrupted/exit/staged report, all main/Extra modes |
| Reports | Outer typography/cards/buttons, all 10 roles + fallback reports, character articles, dimension cards, ideal waiting interface and its actual simulated animation/controls |
| Share posters | All 40 dynamic variants (10 roles × zh/en × light/dark), 1080×1350, neutral background, Geist typography, role palette as accent only, original logo/portraits/full faces/quotes/stats/slogans/URL/non-diagnostic text |

Retained by design: official Logo brand colors, original role illustrations and role-specific poster accents, semantic slowest amber (hourglass + text), I05 visual-log format distinction (now using public primary accent), and all planned experimental condition differences.

## 2. Implementation and isolation

- `src/ui/hyatin-tokens.css`: Hyatin Design System v1.0.0 tokens embedded with source commit provenance; 92 declarations verified identical to Mainweb source. Public light tokens now match `html[data-ui-scope="hyatin-public"][data-theme]`, dark tokens `...[data-theme="dark"]`; `--cg-*` brand tokens remain on the official prefix.
- `src/ui/hyatin-public.css`: full-application scope. Legacy layout stylesheets remain loaded for preserved geometry/capacity, while legacy colour variables (`--bg`, `--surface`, `--surface2`, `--text`, `--line`, `--ink`, `--glow`, `--shadow`) are remapped to public tokens; legacy selectors that used `--accent`/`--muted` for action/text colours are explicitly overridden with primary/semantic/muted-foreground roles. Experiment container/card/log/panel/progress geometry is preserved; body line-height 1.55 is kept on experiment screens; compact <=375px log font is capped at `min(11.5px, 100cqi/25.5)` so Geist Mono vertical metrics preserve six-row fit without truncation.
- `src/ui/public-ui.mjs`: sets the unified scope on every screen; Mainweb-compatible `localStorage.theme` (`light`/`dark`/`system`) and `locale` (`en`/`zh`); system-theme changes are followed only on landing/consent and ignored while an experiment is active; Lucide inline icons (Moon/Sun/Activity/Minus/ArrowUpRight/ArrowLeft); landing-only bilingual project link; no library dependency.
- `src/ui/theme-init.js`: classic same-origin blocking head script (injected only in preview.3 HTML before CSS/body, no inline script, CSP unchanged) resolves stored/system theme, locale and reduced-motion and sets `data-theme`, `data-ui-scope`, `lang`, `data-motion` before first paint.
- `src/ui/character-report.mjs`: poster generator redesigned to neutral light/dark themes with role accent (deep palette in light, light palette in dark), Geist fonts, preserved dynamic generation and all required content; save handler passes current resolved theme.
- Protocol: `UNIFIED_PROTOCOL` / `UNIFIED_EXTRAS` / `unifiedHash` in `src/candidate/preview-registry.mjs`; `POLISHED_PROTOCOL` (preview.2) retained immutable. Build-flag preview.3 emits the new protocol; app version checks support preview.3 while retaining preview.2.
- No changes to `src/engine/**`, `src/experiments/**`, strategy/feedback/worker/randomization/report algorithms, log templates, scene renderer, or character report pack. No Mainweb design-system/font fixes, other projects, proxy, DNS or tunnel changes.

## 3. First-paint theme flash — root cause and fix

- Cause: initial `ui/index.html` had no `data-theme`/`data-ui-scope`; legacy `:root` CSS painted the old dark teal background before the deferred module app initialized storage/system theme and applied the public scope. This produced the brief legacy teal flash on cold load/refresh.
- Fix: `ui/theme-init.js` executes synchronously in `<head>` before stylesheet paint/body parse, sets the public scope and resolved theme (stored `light`/`dark`/system matchMedia), locale and reduced motion. CSP unchanged (`default-src 'self'`, no inline script); no artificial delay/mask/loading animation.
- Evidence (`test-results/v0733-unified/first-paint/`, `checks.firstPaint` in `acceptance.json`): delayed-app cold load (cache disabled), stored-light over dark OS, throttled (140ms latency/200KB/s) system-light and system-dark scenarios all capture first rAF with `data-ui-scope=hyatin-public`, correct `data-theme`, `color-scheme`, `html/body background = oklch(0.13 0.01 260) dark / oklch(1 0 0) light`, empty app before module load, no legacy teal background; app initializes and succeeds afterward.

## 4. Experimental presentation change record and protocol

| Mode | Preview.2 historical | Preview.3 unified |
|---|---|---|
| Main | `e1add0019e76bde54576945e252da167ac6541d8a7edd36c43fd80fe8ee045f8` | `0f4e0584bff8d35a376c1ebe868ed2563c5e646edf13514fbd7ac6bb82cf08ee` |
| Progress | `e23b21fbecd70c498fa82057f11f2fe9483b69cdd31df0f56631d5deed78719c` | `5ceb45cfffdad8677fe49e209c2e4fdff5fcc4ad238011bc32aec799a049e233` |
| Long | `c06b60d5eb210d424875ca83c6c16675ce39e41e0e3adfffd210b1fea59c90b3` | `2e3fc7ede957dc1ed9c8ad0177bef0e4872baf32d93f2b56a4fb825c357d4728` |

See `EXPERIMENT_PROTOCOL_v0.7.3-preview.3.md` for the full unchanged/changed list. Presentation parameters changed (`presentationVersion same-screen-sequential-v6-hyatin`, `rendererVersion scene-log-v2-board.5-hyatin`, `baseProtocolVersion 0.7.3-preview.2`, `visualDesignVersion hyatin-design-system-v1.0.0`); questions/configs/conditions are inherited unchanged. Preview.2 and preview.3 are not poolable without separate scientific evaluation.

## 5. Acceptance evidence

### 5.1 Full-app visual checks (real Chromium)
- `scripts/design-acceptance.mjs` PASS: 13 landing layout states (1280/390/320/768; zh/en; light/dark) no overflow/header overlap/clipping; no legacy teal colour hits on landing; project link present only on landing with bilingual text/label and mobile icon-only fit; all four entrances/touch/settings interactions; fonts Geist + Geist Mono loaded same-origin; tokens/radii/nav/transition.
- `test-results/v0733-unified/before/` (62 baseline preview.2 screenshots) and `after/` (82 unified screenshots) cover landing, consent, guide/tutorial, practice playing/transition, answer, fastest/slowest selection, tie, exit, report top/ideal/dimensions, timing health, plus all 10 roles in dark/light and 40 poster PNGs (`after/posters/{dark,light}/`). Contact sheets `test-results/v0733-unified/contact-sheets/posters-{dark,light}-{zh,en}.png` visually checked all 40.
- Contrast: light foreground/bg 19.8, muted/bg 4.74, primary/bg 4.74, primary button 4.54, progress fill/track 3.77, slowest 6.85, brand/white 6.14; dark foreground/bg 17.38, muted/bg 6.23, primary/bg 6.23, primary button 6.23, progress fill/track 4.70, slowest 9.23, brand/bg 13.37.

### 5.2 Experiment condition/geometry invariance checks
`scripts/design-acceptance.mjs` PASS on 177 condition fixtures per build (8 viewport/language/theme matrices; all 20 main questions, key Q05/Q07/Q08/Q09/Q10/Q12/Q16/Q18/Q20 at 390/320/768, all Progress/Long conditions):
- Log text and card DOM hashes identical to historical preview.2 for the same fixed-seed/controlled-frame inputs; row counts/capacities preserved (blank 0, static 1, Q16 1/3/6, dynamic <=6, Q18 matched 6); I05 visual-log intent preserved; no log overflow.
- Card/task-window/progress-track/progress-fill/activity-panel/log-line/task-status width/height/line-height/font-size geometry identical to preview.2 across tested viewports; A/B/C cross-condition font/colour/geometry consistency within each trial; no card geometry jump after selection.
- New theme applies uniformly: Geist body/UI, Geist Mono logs, public card/log/primary colours, no legacy teal backgrounds in fixtures.

### 5.3 Real browser flows / reports / posters
- Real Chromium unified-bundle flows PASS (all stimuli timing-valid, peak two/final zero Workers, exact INIT allowlists, GET-only, zero JS exceptions, final tracked timers/intervals/rAF 0):
  - Standard complete 12 rounds / 36 stimuli, 1280×900 zh, 192.000 s planned, 192.020/191.936 s task/visible, max error 1.0/16.2 ms; report + ideal replay completed; heap 2,887,424 B.
  - Full complete 20 rounds / 60 stimuli, 390×844 en, 346.500 s planned, 346.532/346.428 s task/visible, max error 1.2/8.4 ms; report + ideal replay completed; heap 2,714,984 B.
  - Progress representative XP01 1/3, 390×844 en, 30.000 s planned, 30.001/29.999 s, max 0.6/0.5 ms; report; heap 2,077,640 B.
  - Long representative XL01 1/3, 1280×900 zh, 60.000 s planned, 60.002/59.999 s, max 0.8/0.6 ms; report; heap 3,114,516 B.
  - Evidence `test-results/v0733-bundle-{simple,full,progress,long}/`.
- Character report regression `--preview=character-roles --ideal-check` PASS: 120 synthetic report-content checks, 10 actual ideal lifecycles with pause/replay/complete/end and Worker release, 20 real PNG captures light theme; full 40-variant poster generation PASS (all 1080×1350, unique hashes, neutral dark/light backgrounds, 10 distinct role accents per theme; all 40 viewed via contact sheets).
- Character layout `--preview=character-layout` PASS: 28 layouts, all 72 Q18 templates, six-row capacity; timing-health PASS 28 homepage layouts + bilingual check; smoke PASS; source `npm test` 57/57 PASS (`test-results/v0733-source-tests.log`).

## 6. Preview, deployment and rollback

- Private candidate preview: `PORT=8773 node src/server.mjs --preview-073-3` (loopback only; SSH forward `ssh -L 8773:127.0.0.1:8773 <pi-host>`; `http://127.0.0.1:8773/chronogestalt/`).
- Public production activation (approved by owner) uses `deploy/preview-073-3.sh stage|activate|rollback` and the updated exact allowlist in `deploy/mainweb-chronogestalt-route.ts`; script health checks read full JSON via node (no `curl | grep -q`/SIGPIPE misjudgement). Backup paths `~/Mainweb/backup/chronogestalt-v0733-20261222`, `.next.cg-v0733`; previous build retained as `.next.bak-chronogestalt-v0733-20261222`; rollback restores preview.2 route/drop-in/build while preserving R0 Inspector denial and research-disabled state.
- Deployment status: **ACTIVATED 2026-12-22 22:59:35 CET** — ChronoGestalt PID 2799860 `--preview-073-3`; Mainweb PID 2799901 BUILD_ID `olkzWENQWBLhvzWvTOB0Z` (previous `YhvKDym3o-t5vUfsvq_Xe` retained `.next.bak-chronogestalt-v0733-20261222`); public protocol version/protocolVersion `0.7.3-preview.3` with new hashes; `check-preview-public.mjs --preview0733` PASS 75 exact assets / 153 denials; HTTPS first-paint and real smoke PASS; Mainweb/CookWhat 200; private Inspector unchanged. Full detail in `DEPLOYMENT.md` and `TEST_REPORT.md`.

## 7. Remaining limitations / NOT RUN

- Physical phones/high-DPI hardware, Firefox/WebKit visual matrix, screen-reader/human visual reading acceptance, and any new scientific-validity conclusion are NOT RUN; engineering evidence only.
- Million-sample randomization audits and large historical performance reruns intentionally not repeated (algorithms/registries/workers unchanged); affected visual/real-flow tests were rerun.
- Role-specific poster accent colours are used only as identification accents; if owner wants stronger role-colour presence in posters/reports, a follow-up visual refinement can be requested without protocol change.
