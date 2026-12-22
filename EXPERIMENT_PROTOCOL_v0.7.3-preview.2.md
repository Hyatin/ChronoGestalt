# 0.7.3-preview.2 — visible log history candidate

Engineering presentation changes only; not an approved research protocol. Baseline `8d3ce5f` / 0.7.3-preview.1. All 216 templates, Q18 matching, sources/scheduler, timing, random domains, assignment, strategy formulas and scoring unchanged. Configuration `lines` was 3 by default; `sceneView` appends one received activity and removes oldest children until the configured limit. Worker configuration validates but does not use `lines` for event generation or progress. The prior 158px panel with 22px rows already fits six; top alignment retained. The renderer does not invent activity, so a low-frequency condition may not fill six rows. I00 renders zero, I01 one fixed line, irrespective of legacy capacity 3. No changed line count is applied during random allocation: the protocol capacity is overlaid on the already allocated condition identity, preserving every seed, timing and order.

| Trial | Activity A/B/C | Before config | After config | Actual maximum visible | Reason |
|---|---|---|---|---|---|
| Q01 | I00/I00/I00 | 3/3/3 | 3/3/3 | 0/0/0 | no information |
| Q02 | I00/I00/I00 | 3/3/3 | 3/3/3 | 0/0/0 | no information |
| Q03 | I00/I00/I00 | 3/3/3 | 3/3/3 | 0/0/0 | no information |
| Q04 | I00/I00/I00 | 3/3/3 | 3/3/3 | 0/0/0 | no information |
| Q05 | I00/I01/I02 | 3/3/3 | 3/3/6 | 0/1/6 | presence and dynamics already differ; no extra events |
| Q06 | I03/I03/I03 | 3/3/3 | 6/6/6 | 6/6/6 | same capacity across frequency contrasts |
| Q07 | I02/I03/I04 | 3/3/3 | 6/6/6 | 6/6/6 | same capacity across readability |
| Q08 | I03/I04/I05 | 3/3/3 | 6/6/6 | 6/6/6 | same capacity across format |
| Q09 | I00/I00/I03 | 3/3/3 | 3/3/6 | 0/0/6 | retain paired anchors |
| Q10 | I00/I03/I03 | 3/3/3 | 3/6/6 | 0/6/6 | same dynamic capacity as Q09 |
| Q11 | I03/I03/I03 | 3/3/3 | 6/6/6 | 6/6/6 | same capacity across temporal distribution |
| Q12 | I00/I03/I03 | 3/3/3 | 3/6/6 | 0/6/6 | channel contrast retained |
| Q13 | I00/I00/I00 | 3/3/3 | 3/3/3 | 0/0/0 | no information |
| Q14 | I00/I00/I00 | 3/3/3 | 3/3/3 | 0/0/0 | no information |
| Q15 | I00/I00/I00 | 3/3/3 | 3/3/3 | 0/0/0 | no information |
| Q16 | I03/I03/I03 | 1/3/6 | 1/3/6 | 1/3/6 | explicit density manipulation, frozen |
| Q17 | I03/I03/I03 | 3/3/3 | 6/6/6 | 6/6/6 | same capacity across regularity |
| Q18 | I03/I03/I03 | 3/3/3 | 6/6/6 | 6/6/6 | equal capacity and existing matched templates |
| Q19 | I03/I03/I03 | 3/3/3 | 6/6/6 | 6/6/6 | same capacity across adaptive modes |
| Q20 | I01/I03/I03 | 3/3/3 | 3/6/6 | 1/6/6 | static preserved; dynamic matched |
| XP01 | I03/I03/I03 | 3/3/3 | 6/6/6 | 6/6/6 | same capacity across P13 validation |
| XP02 | I03/I03/I03 | 3/3/3 | 6/6/6 | 6/6/6 | same capacity across P13 validation |
| XP03 | I03/I03/I03 | 3/3/3 | 6/6/6 | 6/6/6 | ablation controlled |
| XP04 | I03/I03/I03 | 3/3/3 | 6/6/6 | 6/6/6 | ablation controlled |
| XL01 | I03/I03/I03 | 3/3/3 | 6/6/6 | 6/6/6 | same capacity across long strategies |
| XL02 | I03/I03/I03 | 3/3/3 | 6/6/6 | 6/6/6 | same capacity across long strategies |

The table gives renderer limits, not fabricated event counts. Real density and retention may affect perception: these data must not be pooled as an unchanged stimulus with preview.1. Q07/Q08 retain prior semantic/format differences; Q18 retains equal-length controls, not guaranteed equivalence of meaning. Q05/Q09/Q10/Q12/Q20 changed dynamic exposure relative to static/blank by design, requiring research review. Q16 is the explicit exception.

Hashes: main `e1add0019e76bde54576945e252da167ac6541d8a7edd36c43fd80fe8ee045f8`; Progress `e23b21fbecd70c498fa82057f11f2fe9483b69cdd31df0f56631d5deed78719c`; Long `c06b60d5eb210d424875ca83c6c16675ce39e41e0e3adfffd210b1fea59c90b3`. Historical preview.1 release remains immutable. Public product preview activated 2026-12-22 after engineering acceptance; not an approved research protocol, and formal research data collection remains disabled. This presentation candidate must not be pooled with preview.1 as an unchanged stimulus.
