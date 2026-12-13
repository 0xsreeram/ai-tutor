const metrics = {
    startedAt: new Date().toISOString(),
    http: {
        totalRequests: 0,
        errors5xx: 0
    },
    ai: {
        totalCalls: 0,
        streamCalls: 0,
        cacheHits: 0,
        fallbacks: 0,
        failures: 0,
        totalLatencyMs: 0,
        byAgent: {}
    }
};

function recordHttpRequest(statusCode) {
    metrics.http.totalRequests += 1;
    if (statusCode >= 500) metrics.http.errors5xx += 1;
}

function recordAiCall({ agent = 'unknown', durationMs = 0, cached = false, fallback = false, failed = false, streamed = false }) {
    metrics.ai.totalCalls += 1;
    if (streamed) metrics.ai.streamCalls += 1;
    if (cached) metrics.ai.cacheHits += 1;
    if (fallback) metrics.ai.fallbacks += 1;
    if (failed) metrics.ai.failures += 1;
    metrics.ai.totalLatencyMs += durationMs;

    if (!metrics.ai.byAgent[agent]) {
        metrics.ai.byAgent[agent] = { calls: 0, cacheHits: 0, fallbacks: 0, failures: 0, totalLatencyMs: 0 };
    }
    const entry = metrics.ai.byAgent[agent];
    entry.calls += 1;
    if (cached) entry.cacheHits += 1;
    if (fallback) entry.fallbacks += 1;
    if (failed) entry.failures += 1;
    entry.totalLatencyMs += durationMs;
}

function getMetricsSnapshot() {
    const avgAiLatencyMs = metrics.ai.totalCalls > 0
        ? Math.round(metrics.ai.totalLatencyMs / metrics.ai.totalCalls)
        : 0;
    return {
        startedAt: metrics.startedAt,
        uptimeSeconds: Math.round(process.uptime()),
        http: { ...metrics.http },
        ai: {
            ...metrics.ai,
            avgLatencyMs: avgAiLatencyMs
        }
    };
}

function resetMetrics() {
    metrics.http.totalRequests = 0;
    metrics.http.errors5xx = 0;
    metrics.ai.totalCalls = 0;
    metrics.ai.streamCalls = 0;
    metrics.ai.cacheHits = 0;
    metrics.ai.fallbacks = 0;
    metrics.ai.failures = 0;
    metrics.ai.totalLatencyMs = 0;
    metrics.ai.byAgent = {};
}

module.exports = { recordHttpRequest, recordAiCall, getMetricsSnapshot, resetMetrics };
