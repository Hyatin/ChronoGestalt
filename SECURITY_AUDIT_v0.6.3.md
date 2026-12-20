# R0 security audit — 2026-12-20

Baseline 3cacdde: public inspector page, three synthetic JSON exports and four inspector assets were allowed by both Mainweb and Node. No evidence of participant records or secrets in those exports. Browser gameplay still necessarily exposes client-side stimulus configurations; this is not cryptographic blinding. Previously downloaded or third-party cached content cannot be recalled.

Node default listener denies inspector at both root and prefixed paths. Explicit `--inspector` uses separate loopback port 8766, unprefixed paths only. Mainweb exact allowlist no longer includes inspector pages/assets or export aliases. No tunnel/DNS changes. Demo upload disabled.

External anonymous GET verification 2026-12-20 13:43 CET: `/chronogestalt/inspector`, trailing slash, `manifest.json`, `strategies.json`, `traces.json`, `app.mjs`, `style.css`, `design.mjs`, `diagnostics.mjs`, uppercase, `%69nspector`, query variant, and root-under-prefix JSON aliases all returned 404 application/json, no-store, CDN DYNAMIC (CSS BYPASS). HEAD manifest 403 no-store DYNAMIC. No cache purge required for observed responses. Homepage/CookWhat/game/normal asset 200 and eight existing services active during initial verification. Both listeners confirmed bound to 127.0.0.1 only; private manifest 200.

Mainweb edited only scoped adapter, backed up source and build metadata to `/home/hyatin/Mainweb/backup/chronogestalt-v063-20261220/` (directory private). Independent staged build passed homepage/CookWhat/game/asset and inspector deny checks on 8876; activated with prior build retained at `/opt/mainweb/cookwhat-1.3.0-752085c-562cb6aa4082/.next.bak-chronogestalt-v063-20261220`. Keep Node R0 protection during any proxy rollback. Do not roll back Node to an exposed revision. See DEPLOYMENT.md.

Automated suite 20/20 passed, including listeners and immutable old protocol regression. Human validation not performed.
Private browser: all 20 questions / 60 real-duration conditions passed, including sequential play, legacy, temporary duration override and cancellation. Public full 12-round browser verification and rollback rehearsal NOT RUN at this checkpoint.
Rollback rehearsal completed subsequently: backup build booted independently on 8876; homepage, CookWhat and game 200; Inspector 404 through retained R0 backend. No production rollback performed.

R3/E3 continuation: public HTTPS game/footer v0.6.3 200; Inspector and manifest/strategies/traces/app.mjs 404, HEAD 403 no-store Cloudflare DYNAMIC; candidate game/manifest/report.mjs 404. After both isolated services restarted, direct 8765 denied Inspector/candidate (404), 8766 returned private manifest/game/report 200, even private server rejects prefixed candidate 404. Public POST 403, homepage and CookWhat 200. No DNS/tunnel changes; R0 secured proxy retained in rollback.
