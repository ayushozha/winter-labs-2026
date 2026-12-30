SELECT trace_id, span_id, parent_span_id, name, status, duration_ms, toString(start_ns) AS start_ns
FROM spans
ORDER BY trace_id, start_ns
FORMAT JSONEachRow
