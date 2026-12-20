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
