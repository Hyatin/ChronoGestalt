# ChronoGestalt v0.6.1 — experience candidate

Protocol ID: `0.6.1-experience-draft.1`. This is a local demonstration candidate, not an approved research protocol. Original `0.6.0-draft.1` registry, parameters, hash and synthetic data path remain intact. Experience sessions explicitly select the new registry and hash; they are never written to the legacy store. The HTTP protocol endpoint advertises the active experience and the legacy metadata. No collection is enabled.

## Timing and scientific impact

All tasks still use mode B. Duration is sent only to the Task Worker. Progress/activity strategies, parameters, seed rules, ordinal counterbalancing and completion semantics have not changed. Every question keeps its three original conditions. The new duration allocation is independent of strategy order and retains the distinct duration permutations for Q04/Q15.

| Question | v0.6.0 s | v0.6.1 s | Reason and limitation |
|---|---:|---:|---|
| Q01 | 6 | 3.8 | Compare early growth; less late saturation. |
| Q02 | 8 | 5 | Still samples continuous, stepwise, and fixed initial jump/plateau; shorter plateau exposure. |
| Q03 | 10 | 6.5 | P07 reaches its 90% cap at 5s, while slower strategies continue; smaller post-cap interval. |
| Q04 | 5/6/7 | 3/4/5 | Keep 1s differences and full duration permutation; relative difference is larger. |
| Q05 | 6 | 3.5 | Presence vs static vs sparse dynamic activity; fewer 1Hz events. |
| Q06 | 6 | 4 | Frequency contrast maintained, fewer low-frequency samples. |
| Q07 | 6 | 3.5 | Representation comparison, shorter exposure to semantic content. |
| Q08 | 6 | 3.5 | Visual vs numeric/technical activity comparison, fewer events. |
| Q09 | 8 | 7 | Retain long P04 stall and compensation interval. |
| Q10 | 8 | 4 | Continuous-growth control, now duration differs from Q09; cannot estimate an interaction across these questions without recoupling/calibration. |
| Q11 | 8 | 5 | Preserve frequency trend, with less evolution/time-varying contrast. |
| Q12 | 8 | 4.5 | Presence of progress vs activity, reduced asymptotic exposure. |
| Q13 | 8 | 5 | Stochastic contrast has fewer update steps. |
| Q14 | 8 | 5 | Retains cap-reaching times (P11 60/80/95% caps at 3/4/4.75s). |
| Q15 | 6/7/8 | 3/4/5 | Retain duration permutation, less exposure to upper cap; altered relative contrasts. |
| Q16 | 6 | 3.5 | Visible line counts still fill at 5Hz; fewer accumulated events. |
| Q17 | 6 | 3.5 | 5/10/15Hz safety fallback retained; fewer samples. |
| Q18 | 6 | 3.5 | Keep task relevance contrast, less semantic exposure. |
| Q19 | 12 | 8 | Adaptive vs random vs fixed activity rates retained, shorter observation of adaptation. |
| Q20 | 15 | 9 | Retains fast-cap depletion and activity-compensation comparison; reduced late waiting. |

Gap 1000 → 450 ms (only between stimuli), completion hold 500 → 220 ms. Uninterrupted planned playback/hold/gap total 181.62s core and 318.60s full, excluding tutorial, reading, responses, startup and interruptions. Human targets 3–4 / 6–7 minutes are estimates, not guaranteed. Shortening reduces exposure and changes temporal contrasts; do not combine across versions, interpret shorter results as equivalent estimates, or infer unchanged effect sizes.

## Presentation and responses

- Four fixed neutral simulated scenarios: software installation, simulated content generation, video rendering, data processing. Version `scene-0.6.1-draft.1`; allocation `fixed-by-question-v1`, balanced by block (three of each scene in core, two of each in extension). Within each question all A/B/C share scene/title/geometry/theme and non-target layout, with experiment-specific differences only. Scene is recorded on trial/condition/run and **not** sent to Feedback Worker. Scene is confounded with question identity, not an independently randomized factor. No actual installation, AI generation, rendering or external services are performed; activity log text comes only from received simulated task events.
- Theme, motion and language are selectable before session, locked during challenge and recorded as presentation settings. No flashing. Motion reduction affects ornamental UI, not progress stimulus. A/B/C presentation order and core/extension order stay randomized. Practice is one shortened unscored round using first allocated question's conditions at 950 ms and install scene; practice may prime that question, so a separate independently seeded tutorial must be evaluated before formal use. No practice results enter responses.
- Answer version `best-worst-or-all-tie-v1`: choose quickest, then slowest among remaining two; middle derived. User may revise before submitting or choose all indistinguishable; old partial ties are temporarily unavailable, **not** silently converted to strict orders. Prior protocol still accepts partial ties. Optional metrics hide in a disclosure, with 1–7 chip controls and no response required. Each round has a break screen so users can pause; no automatic countdown to answer. At 12–20 completed rounds report is accessible regardless of validity count.
- Report uses observed pairwise comparisons within selected questions (Q05/Q09/Q10 dynamic vs absent; Q01/Q03 linear vs other growth patterns; Q06/Q09/Q10/Q17 15Hz vs lower nonzero frequency); numerator is occasions when the target felt quicker, denominator includes all such observed pairs, including ties. Counts are correlated descriptive observations, not probabilities, causal/validated effects, or personality measures. A playful label requires at least two relevant valid rounds and wins greater than losses, otherwise a context explorer. Ideal UI is illustrative, not a measured optimal recommendation. Saved PNG excludes IDs and raw timings; no upload or social API.

Before research: calibrate Q09/Q10 matched duration if testing interaction, validate scene effects and tutorial priming, evaluate partial ties and reduced hold/gap, optional measure missingness, ranking reliability, accessibility, completion rates and ethics. Independent human product usability evaluation remains required.
