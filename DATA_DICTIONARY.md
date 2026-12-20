# Draft data dictionary

Session: sessionId (opaque UUID), seed (uint32), mode (simple/full), language (zh/en), protocol/config hash, parameters and frozen trials. Mode B is invariant.
Trial: questionId Q01–Q20, block core/extension, orderIndex zero-based, assignmentId (null for demo), conditions in presentation order, metric. Response: groups ordered fastest to slowest (labels A/B/C, ties retained), status valid/invalid, responseMs, secondary and quality. No responses during playback.
Run: condition id and label, durationMs (planned, task-only), taskSeed and strategySeed (uint32), config, task traces (elapsedMs from task clock), feedback frames (elapsedMs from feedback clock, seq, progress 0–1, state, activityDelta, requestedHz), visible timing and quality. Clock origins differ; do not subtract relative timestamps from separate contexts without conversion.
No identifying personal information. Demo records are in memory only. Draft protocol does not authorize participant collection.

## v0.6.1 experience candidate

Session explicitly selects `0.6.1-experience-draft.1` and its separate config hash; `presentation` contains theme, reducedMotion and sceneVersion. Trial and run add `scene` (`install`, `generate`, `render`, `data`); trial responses also retain questionId and protocol. `visible[].presented` records displayed width and actual activity text emitted by scene renderer. Practice not recorded in responses; interruption attempts retained in memory separately. Allowed response groups are strictly ordered singleton groups or a single all-tied group; legacy still retains partial ties. No real data writes, demo remains memory-only.

## v0.7.0 private candidate
`durationSpec` mode shared, paired, permutation and valuesMs; `seedVersion`, independent taskSeed/strategySeed/logSeed and derived progressSeed/activitySeed recorded per condition. Candidate record fields never travel in feedback INIT except config and strategySeed. `presented.pixelWidth`, `trackWidth`, `dpr`, logical frames, taskTrace, visible timestamps, actualActivityHz, precompleteProgress, taskToVisibleMs, quality and interruptions remain in page memory. Review exports synthetic only, virtual/actual separate. Report observations are descriptive; tutorial and report replay excluded from valid trial responses.
Browser response records also carry `block`, protocolHash, recordedAtMono, fastest/slowest, tie, reselectCount; timing record carries visual start, task terminal absolute timestamp, feedback receipt and visual terminal monotonic timestamps. Extension continuation and report-exposure events recorded in memory, no upload. Candidate manifest has separate `reviewHash` over the merged design/vers​ion/contrast metadata; playback registry hash is unchanged.
