<p align="center"><img src="docs/assets/chronogestalt-logo.png" width="170" alt="Official ChronoGestalt wordmark and concentric-circle logo"></p>

# ChronoGestalt / 时间统感

**Time is measured. Waiting is felt.**

[English](README.md) · [简体中文](README.zh-CN.md)

[Try the public demo](https://hyatin.com/chronogestalt/) · [Project website](https://hyatin.com/projects/chronogestalt)

![Application 0.7.3-preview.6](https://img.shields.io/badge/application-0.7.3--preview.6-176e5b)
![Product milestone archived](https://img.shields.io/badge/status-product%20milestone%20archived-555)
![Native JavaScript and Node.js 24+](https://img.shields.io/badge/stack-native%20JavaScript%20%2F%20Node.js%2024%2B-185a8d)

ChronoGestalt is a bilingual human–computer interaction prototype for exploring **how waiting feels**. The public demo runs application `0.7.3-preview.6` on Experimental Presentation Protocol `0.7.3-preview.3`. The interface uses Hyatin Design System v1.0.0. Product development for this milestone is complete. The next phase is scientific review. Formal data collection is closed (`demoOnly: true`, `researchEnabled: false`).

![ChronoGestalt public homepage showing the standard and full challenges](docs/assets/home.webp)

## Research question

Elapsed time can be measured by a clock. **Subjective waiting experience** is how a person experiences that interval. In an unpredictable computation, the system may begin without knowing the total work, the time remaining, or when it will finish. This raises an HCI and **time perception** question. How does **progress feedback** shape the experience when the underlying duration is controlled?

The **finite visual progress budget** treats the progress indicator’s pre-completion range as a limited amount of visible movement. **Adaptive stochastic progress feedback** explores using bounded randomness and permitted signals, such as recent activity, to pace that movement. These are engineering ideas for generating and comparing feedback conditions. Whether those differences affect perceived duration or preference, and under which conditions, remains a research question. The current evidence establishes implementation behavior and release integrity.

## What you can try

| Experience | What it offers |
|---|---|
| Standard challenge | 12 rounds and 36 stimulus presentations |
| Full challenge | 20 rounds and 60 stimulus presentations. Reports are available after rounds 12–19, with an option to continue, and after round 20. |
| Ranking | Three sequential feedback experiences per round. Choose the fastest-feeling and slowest-feeling experiences, or mark all three indistinguishable. |
| Progress Extra and Long Extra | Separate labs for progress strategies and longer waits, with their own experience summaries |
| Waiting profile | A personal, multidimensional summary of choices, with eight role profiles, two special outcomes (MIXED and INSUFFICIENT), and ten interactive illustrative waiting interfaces |
| Share poster | 20 original 1080 × 1920 PNGs across ten outcomes and two languages. Preview and download the original file, or share the PNG through a browser that supports file sharing. |
| Interface and timing | Responsive Chinese and English UI, light and dark themes with an OS-based default, and a Timing Health Check |

The role profiles are descriptive and have yet to receive psychometric validation. The suggested waiting interfaces are illustrations.

## Architecture

Native browser modules render the experience and coordinate ES module Web Workers. A Node.js server serves a versioned bundle on a self-hosted Raspberry Pi 5.

```mermaid
flowchart TD
    Pi["Raspberry Pi 5 · Node.js release server"] --> UI
    subgraph Browser["Browser"]
        UI["Bilingual UI and stimulus renderer"] --> CTL["Experiment controller"]
        PROTO["Versioned protocol"] --> ALLOC["Randomization and stimulus allocation"]
        ALLOC --> CTL
        CTL -->|"Duration and task random state"| TASK["Task Simulator Worker"]
        CTL -->|"Feedback config and separate random states"| FB["Feedback Strategy Worker"]
        TASK -->|"Allowlisted start, activity and terminal events via MessagePort"| FB
        TASK -->|"Task trace"| LIFE["Timing validation and run lifecycle"]
        FB -->|"Frames · successful completion triggers 100%"| UI
        UI -->|"Visible timing"| LIFE
        LIFE -->|"Validated runs and cleanup"| CTL
        CTL -->|"Recorded choices"| REPORT["Profile report, ideal replay and static poster"]
    end
```

The controller gives the planned duration only to the Task Simulator Worker. The Feedback Strategy Worker receives its own configuration and random states. Its allowlisted event stream contains lifecycle and activity signals, with no planned duration or task seed. Progress stays below 100% while the task is running. The successful `TASK_COMPLETE` event makes the terminal frame show 100%. The controller checks observed task and visible elapsed times and releases Workers, ports, animation frames, and timers on the applicable terminal path. See the [presentation protocol](EXPERIMENT_PROTOCOL_v0.7.3-preview.3.md) and [Worker runner](src/ui/run.mjs).

**Round flow:** Allocate → present A, B and C in sequence → record a ranking or tie → next round or eligible report → optional continuation through round 20.

## Interface gallery

| Experiment | Results report · developer demo |
|---|---|
| ![Three sequential stimulus cards during an active wait](docs/assets/experiment.webp) | ![Multidimensional MIXED profile with report statistics](docs/assets/report.webp) |

| Ideal waiting interface · synthetic fixture | Share poster · synthetic fixture | Mobile homepage |
|---|---|---|
| ![Interactive waiting simulation in its completed state](docs/assets/ideal-wait.webp) | ![Original ACTIVITY poster shown in the share panel](docs/assets/poster-preview.webp) | ![Responsive homepage in dark mode](docs/assets/mobile-home.webp) |

The gallery reuses preview.6 browser acceptance captures. Report views show developer-run choices or synthetic fixtures. [Capture provenance](docs/PREVIEW_0736_ARCHIVE.md#screenshot-provenance--截图来源)

## Engineering evidence

Preview.6 passed **59/59 source tests**. Real-duration browser checks covered the standard 12-round and full 20-round flows, reports and continuation after rounds 12–19, and a representative round in each Extra. All ten ideal-interface lifecycles passed. The release verified 20 downloads byte for byte, 60 QR decodes, 96 public resource hashes and 225 public-access denial assertions. The Main, Progress and Long protocol hashes match the prior release.

The initial concurrent long-flow checks hit existing timing limits. Serial reruns passed with the same limits. Physical-device share sheets, phone-camera QR scans, WeChat, Xiaohongshu and the live rollback rehearsal remain **NOT RUN**. Historical large-scale randomization and performance studies were kept as prior evidence. These checks support software acceptance. Scientific validity remains open.

[Evidence index and milestone archive](docs/PREVIEW_0736_ARCHIVE.md) · [Test report](TEST_REPORT.md) · [Poster and QR evidence](SHARE_POSTERS_v0.7.3-preview.6.md) · [Deployment and rollback](DEPLOYMENT.md)

## Product milestones

The v0.6.0 specification and prototype established the unknown-duration, dual-Worker model and versioned allocation. The private v0.7.0/v0.7.1 work extended strategy and activity scheduling, independent allocation and Extra labs. The v0.7.2 preview exercised the public experiment and isolated timing diagnostics. The v0.7.3 preview series added the long-form character reports and interactive waiting examples, unified the design system, audited interaction state, and finished with the original cinematic posters.

The annotated tag `v0.7.3-preview.6` preserves delivery commit `3ab6dfe`. [Git milestones and dates](docs/PREVIEW_0736_ARCHIVE.md#development-history--开发历程) · [Changelog](CHANGELOG.md) · [Development status](DEVELOPMENT_STATUS.md)

## Next phase · scientific review

1. Establish the theoretical foundations and review the literature.
2. Formulate research questions and hypotheses.
3. Review the experimental design and variable controls.
4. Define the feedback strategies mathematically.
5. Assess randomization, order effects and repeated exposure.
6. Plan statistical analysis and sample size.
7. Review role assignment and psychometric validity.
8. Examine priming from interim reports and poster exposure.
9. Plan pilot testing, ethics review and preregistration.
10. Begin formal data collection only after approval.

## Run locally

Use Node.js 24+ from the repository root. The release builder expects a fresh output directory.

```sh
node scripts/build-preview.mjs --preview0736 --output=data/preview-073-6
node src/server.mjs --preview-073-6
```

Open [the loopback demo](http://127.0.0.1:8765/chronogestalt/). Use `npm test` for source tests. [Original engineering brief](ChronoGestalt_MVP_Spec_v0.6.0.md) · [Local operation and historical releases](DEPLOYMENT.md)
