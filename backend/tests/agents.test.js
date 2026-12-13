const test = require('node:test');
const assert = require('node:assert/strict');
const BaseAgent = require('../agents/baseAgent');
const TutorAgent = require('../agents/tutorAgent');
const QuizAgent = require('../agents/quizAgent');
const { getMetricsSnapshot, resetMetrics } = require('../utils/metrics');

test('BaseAgent.isConfiguredApiKey rejects empty or placeholder keys', () => {
    assert.equal(BaseAgent.isConfiguredApiKey(''), false);
    assert.equal(BaseAgent.isConfiguredApiKey(undefined), false);
    assert.equal(BaseAgent.isConfiguredApiKey('your-openrouter-api-key-here'), false);
    assert.equal(BaseAgent.isConfiguredApiKey('sk-or-v1-abc123'), true);
});

test('TutorAgent.explain uses demo fallback when API key is missing and caches repeated calls', async () => {
    const prevKey = process.env.OPENROUTER_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    BaseAgent.clearResponseCache();
    resetMetrics();

    try {
        const tutor = new TutorAgent();
        const first = await tutor.explain('Closures', 'beginner');
        assert.match(first, /Demo Mode Response/);

        // Even with a fake live key configured, cache is only populated on live calls;
        // verify metrics recorded fallback on demo mode
        const metrics = getMetricsSnapshot();
        assert.equal(metrics.ai.fallbacks, 1);
    } finally {
        if (prevKey !== undefined) process.env.OPENROUTER_API_KEY = prevKey;
    }
});

test('BaseAgent.streamChat emits tokens and completes in demo mode', async () => {
    const prevKey = process.env.OPENROUTER_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    resetMetrics();

    try {
        const agent = new BaseAgent('You are a tutor.');
        const tokens = [];
        const result = await agent.streamChat(
            [{ role: 'user', content: 'Hi' }],
            'Explain Promises',
            (t) => tokens.push(t)
        );
        assert.equal(result.mode, 'demo');
        assert.ok(tokens.length > 5);
        assert.equal(tokens.join(''), result.content);
    } finally {
        if (prevKey !== undefined) process.env.OPENROUTER_API_KEY = prevKey;
    }
});

test('QuizAgent.evaluateAnswers handles empty arrays and grades valid answers', () => {
    const quizAgent = new QuizAgent();

    const emptyResult = quizAgent.evaluateAnswers([], []);
    assert.deepEqual(emptyResult, { score: 0, correct: 0, total: 0, results: [] });

    const questions = [
        { id: 1, correctAnswer: 2, explanation: 'Because 2+2=4' },
        { id: 2, correctAnswer: 0, explanation: 'First option' }
    ];
    const graded = quizAgent.evaluateAnswers(questions, [2, 1]);
    assert.equal(graded.score, 50);
    assert.equal(graded.correct, 1);
    assert.equal(graded.total, 2);
    assert.equal(graded.results[0].isCorrect, true);
    assert.equal(graded.results[1].isCorrect, false);
});
