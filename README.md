# ChronoGestalt / 时间统感

Bilingual mode-B waiting-perception game. Active demo: `0.6.1-experience-draft.1`, preserving original `0.6.0-draft.1` research engineering baseline. No research uploads, accounts, external AI or telemetry.

```sh
npm ci --offline --ignore-scripts
npm test
npm start
```

Open http://127.0.0.1:8765/ on the host. For real-duration browser acceptance (12 and 20 separate sessions, takes about nine minutes): `npm run test:experience`. Screenshots and timing summaries are under ignored `test-results/v061/`.

See DEVELOPMENT_STATUS.md, TEST_REPORT.md, EXPERIENCE_PROTOCOL_v0.6.1.md, DATA_DICTIONARY.md and DEPLOYMENT.md. The normative original draft is ChronoGestalt_MVP_Spec_v0.6.0.md.

Public research preview (not an approved experiment): https://hyatin.com/chronogestalt/ and https://hyatin.com/chronogestalt/inspector/ . Inspector JSON paths `manifest.json`, `strategies.json`, `traces.json` under `/chronogestalt/inspector/`. Deployment/rollback: DEPLOYMENT.md. Local Inspector actual browser check: `node scripts/browser-inspector.mjs`.
