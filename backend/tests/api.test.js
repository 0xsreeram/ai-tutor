const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { createApp } = require('../server');
const { resetMetrics } = require('../utils/metrics');

let server;
let baseUrl;
let authToken;

test.before(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';
    process.env.OPENROUTER_API_KEY = 'your-openrouter-api-key-here';
    resetMetrics();

    const app = createApp();
    await new Promise((resolve) => {
        server = app.listen(0, '127.0.0.1', resolve);
    });
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
    authToken = jwt.sign({ userId: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET, { expiresIn: '1h' });
});

test.after(async () => {
    if (server) {
        await new Promise((resolve) => server.close(resolve));
    }
});

test('GET /api/health returns service status and X-Request-Id header', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.ok(res.headers.get('x-request-id'));

    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.aiMode, 'demo');
    assert.ok(typeof body.uptimeSeconds === 'number');
});

test('GET /api/docs/openapi.json returns valid OpenAPI 3.0 spec', async () => {
    const res = await fetch(`${baseUrl}/api/docs/openapi.json`);
    assert.equal(res.status, 200);
    const spec = await res.json();
    assert.equal(spec.openapi, '3.0.3');
    assert.ok(spec.paths['/ai/chat/stream']);
});

test('Protected endpoints reject unauthenticated requests with 401', async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(res.status, 401);

    const aiRes = await fetch(`${baseUrl}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'Hello' })
    });
    assert.equal(aiRes.status, 401);
});

test('ObjectId params and Zod body validation reject bad inputs with 400', async () => {
    const badLessonRes = await fetch(`${baseUrl}/api/lessons/not-a-valid-objectid`);
    assert.equal(badLessonRes.status, 400);

    const shortPwRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Test User', email: 'test@example.com', password: '123' })
    });
    assert.equal(shortPwRes.status, 400);
    const shortPwBody = await shortPwRes.json();
    assert.match(shortPwBody.error, /6 characters/);

    const badNoteRes = await fetch(`${baseUrl}/api/notes`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ title: '' })
    });
    assert.equal(badNoteRes.status, 400);

    const badBookmarkRes = await fetch(`${baseUrl}/api/users/bookmarks/invalid-id`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` }
    });
    assert.equal(badBookmarkRes.status, 400);
});

test('POST /api/ai/chat/stream streams SSE tokens and completes cleanly', async () => {
    const res = await fetch(`${baseUrl}/api/ai/chat/stream`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({
            message: 'What is event loop?',
            history: [{ role: 'user', content: 'Hi' }]
        })
    });

    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /text\/event-stream/);

    const text = await res.text();
    assert.match(text, /"token"/);
    assert.match(text, /"done":true/);
});

test('GET /api/ai/metrics returns telemetry counters for authenticated user', async () => {
    const res = await fetch(`${baseUrl}/api/ai/metrics`, {
        headers: { Authorization: `Bearer ${authToken}` }
    });
    assert.equal(res.status, 200);
    const metrics = await res.json();
    assert.equal(metrics.mode, 'demo');
    assert.ok(metrics.totalCalls >= 1);
});
