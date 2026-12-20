# ChronoGestalt

- Engineering baseline: ChronoGestalt_MVP_Spec_v0.6.0.md. All parameters are draft.
- All stimuli use mode B. Dedicated task and feedback workers communicate through strict allowlisted messages; only task worker receives duration and task seed. Activity prefixes are duration-independent.
- Only successful completion reaches 100%; monotonic progress; record seeds, configuration and observed traces separately from planned time.
- Core 12 and extension 8 independently shuffled; three sequential stimuli per trial; ties preserved; report available after every completed round from 12 to 20.
- Reports are descriptive, not diagnostic. No external AI, telemetry, paid APIs or research collection without approval.
- Develop on develop; test and commit each milestone independently. Never merge main automatically, commit secrets/data, or change existing services, proxy, DNS or tunnel.
- Use isolated loopback port 8765 and local data under ignored data/. Prefer dependency-free native browser modules and Node built-ins; run `npm test`.
- Maintain DEVELOPMENT_STATUS.md, CHANGELOG.md and honest PASS/FAIL/NOT RUN acceptance evidence.
- v0.6.1 experience candidate: retain original registry and synthetic-store defaults; select experience config explicitly, with a separate version/hash. Scene is presentation-only and never part of feedback DTO. UI ranking is two-step best/worst or all-tie (partial ties deliberately disabled only in experience candidate). No research upload or public deploy.
- v0.6.2: explicitly authorized public preview under `/chronogestalt` only; noindex, read-only, no participant collection. Keep protocol hashes unchanged; Inspector uses existing Worker/renderer and independent sandbox allocations, no duration in feedback INIT. Never forward homepage credentials/cookies to demo server. Mainweb integration is narrowly allowlisted; back up before changes; no tunnel/DNS or unrelated service changes.
- v0.6.3 R0 supersedes v0.6.2: Inspector, review exports and all inspector assets must remain private; default backend and public proxy both deny. Private listener 8766 via SSH forwarding only. Preserve this protection during rollback. New research candidates must not replace the ordinary public game protocol without explicit approval.
- v0.7.0 candidate code and review exports are private-only, independent of both immutable historic registries. Candidate config has no trial ID, T, duration distribution, task seed or log text in feedback INIT; separate domain seeds for allocation, presentation, duration, task, progress, activity, log content. Candidate assets must be denied on public and prefixed routes. No activation without Hyatin approval.
