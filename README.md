# ChronoGestalt / 时间统感

Private v0.7.1 draft: SSH-forward port 8766, then open `http://127.0.0.1:8766/candidate/v2/` for the unchanged 12/20 structure with new logs and two independent Beta Extra labs. `http://127.0.0.1:8766/inspector/` offers review selectors and private exports. See `EXPERIMENT_PROTOCOL_v0.7.1.md`. Public default, historic hashes and research-off policy remain unchanged.

Bilingual mode-B waiting-perception game. Active demo: `0.6.1-experience-draft.1`, preserving original `0.6.0-draft.1` research engineering baseline. No research uploads, accounts, external AI or telemetry.

```sh
npm ci --offline --ignore-scripts
npm test
npm start
```

Open http://127.0.0.1:8765/ on the host. For real-duration browser acceptance (12 and 20 separate sessions, takes about nine minutes): `npm run test:experience`. Screenshots and timing summaries are under ignored `test-results/v061/`.

See DEVELOPMENT_STATUS.md, TEST_REPORT.md, EXPERIENCE_PROTOCOL_v0.6.1.md, DATA_DICTIONARY.md and DEPLOYMENT.md. The normative original draft is ChronoGestalt_MVP_Spec_v0.6.0.md.

Public demo only: https://hyatin.com/chronogestalt/ . Inspector is private: `node src/server.mjs --inspector` on loopback 8766; use SSH forwarding. See DEPLOYMENT.md. Private actual browser check: `node scripts/browser-inspector.mjs`.

v0.6.3 public preview retains historic experience. v0.7.0-candidate.1 is private, not approved for research. See `EXPERIMENT_PROTOCOL_v0.7.0-candidate.1.md`, `STRATEGY_SPEC_v0.7.0-candidate.1.md`, and `DEPLOYMENT.md`. `node scripts/candidate-review.mjs` regenerates synthetic review locally; `node scripts/browser-experience.mjs --candidate`, `node scripts/browser-inspector.mjs --candidate`, and `node scripts/candidate-worker-prefix.mjs` exercise independent private candidate. Do not publish evidence or enable collection.

Targeted outstanding-acceptance scripts: `node scripts/browser-experience.mjs --candidate --intermediate` (real 19 rounds, every extension report and exit flow, resource samples), `node scripts/browser-firefox.mjs` (installed Firefox real practice smoke for both versions). Prior evidence remains in restricted ignored `test-results/`; the private index lists evidence paths and sizes without duplicating trajectories. Human/physical-device research acceptance is separate.
