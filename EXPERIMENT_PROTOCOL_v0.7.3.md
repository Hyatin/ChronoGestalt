# 0.7.3-preview.1 candidate presentation protocol

Status: public product preview activated 2026-12-21 following private engineering acceptance; no research approval or collection. The scientific base is 0.7.2-preview.2 (public app preview.3 at baseline `409fa61`).

`CHARACTER_PROTOCOL` and `CHARACTER_EXTRAS` retain the same question objects, duration distributions, strategy/configuration, ranking, timing thresholds, log content, seeds and allocation. New presentation metadata: `same-screen-sequential-v4`, `scene-log-v2-board.3-top`. Log lines occupy the existing fixed viewport from the top instead of bottom; visible line counts remain 1/3/6. Preparing is a neutral badge before the real initial frame. ABC positions, sequential playback and actual completion gate are unchanged. Presentation changes may influence perception; old and new study data are not presumed interchangeable.

| Mode | SHA-256 |
|---|---|
| Main | `e7a4f22a35661bef74ef50d27ea12f5e6f15d22d77a3a5284ac5b671bdb950f4` |
| Progress | `48387fff2fba46aa4db5fe986a11f3e7157d22a0dfb8536775602cac69b45fa5` |
| Long | `aa4ff6a50f3b18fa71e36e1b7ff9e9d22b220c2b3f733578f30b01c97144a48c` |

Historic release namespaces and hashes preserved. `character-report-v1` is a separate content version, not a scoring version. Diagnostic summary additions and minimal retained public-demo records do not change Worker INIT fields or scoring. Full private trace definitions remain in the engine; current public preview does not store raw arrays after a response. See `PERFORMANCE_LONG_SESSION.md`.
