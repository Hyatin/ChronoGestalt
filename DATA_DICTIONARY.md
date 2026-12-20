# Draft data dictionary

Session: sessionId (opaque UUID), seed (uint32), mode (simple/full), language (zh/en), protocol/config hash, parameters and frozen trials. Mode B is invariant.
Trial: questionId Q01–Q20, block core/extension, orderIndex zero-based, assignmentId (null for demo), conditions in presentation order, metric. Response: groups ordered fastest to slowest (labels A/B/C, ties retained), status valid/invalid, responseMs, secondary and quality. No responses during playback.
Run: condition id and label, durationMs (planned, task-only), taskSeed and strategySeed (uint32), config, task traces (elapsedMs from task clock), feedback frames (elapsedMs from feedback clock, seq, progress 0–1, state, activityDelta, requestedHz), visible timing and quality. Clock origins differ; do not subtract relative timestamps from separate contexts without conversion.
No identifying personal information. Demo records are in memory only. Draft protocol does not authorize participant collection.
