const express = require('express');
const auth = require('../middleware/auth');
const { z, validate } = require('../middleware/validate');
const { getOrchestrator } = require('../agents/orchestrator');
const { getMetricsSnapshot } = require('../utils/metrics');
const { logger } = require('../utils/logger');

const router = express.Router();

const historyItemSchema = z.object({
    role: z.enum(['user', 'assistant', 'model']),
    content: z.string().max(8000).optional(),
    parts: z.union([z.string().max(8000), z.array(z.any())]).optional()
});

const chatSchema = z.object({
    message: z.string().trim().min(1, 'Message is required').max(6000, 'Message is too long'),
    context: z.string().max(4000).optional().default(''),
    history: z.array(historyItemSchema).max(20).optional().default([])
});

const explainSchema = z.object({
    topic: z.string().trim().min(1, 'Topic is required').max(200),
    level: z.enum(['beginner', 'intermediate', 'advanced']).optional().default('beginner')
});

const exerciseSchema = z.object({
    topic: z.string().trim().min(1, 'Topic is required').max(200),
    difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional().default('beginner'),
    language: z.string().trim().max(30).optional().default('javascript')
});

const quizSchema = z.object({
    topic: z.string().trim().min(1, 'Topic is required').max(200),
    difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional().default('beginner'),
    numQuestions: z.coerce.number().int().min(1).max(10).optional().default(5)
});

const quizEvaluateSchema = z.object({
    questions: z.array(z.object({
        id: z.union([z.number(), z.string()]).optional(),
        correctAnswer: z.number().int().min(0).max(10),
        explanation: z.string().optional().default('')
    })).min(1, 'At least one question is required'),
    answers: z.array(z.number().int().nullable())
});

const learningPlanSchema = z.object({
    track: z.string().trim().min(1, 'Track is required').max(100),
    level: z.enum(['beginner', 'intermediate', 'advanced']).optional().default('beginner'),
    goals: z.string().max(1000).optional().default('')
});

const lessonFlowSchema = z.object({
    topic: z.string().trim().min(1, 'Topic is required').max(200),
    difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional().default('beginner')
});

// POST /api/ai/chat — multi-turn AI tutor chat
router.post('/chat', auth, validate(chatSchema), async (req, res) => {
    try {
        const { message, context, history } = req.body;
        const orchestrator = getOrchestrator();
        const response = await orchestrator.chat(message, context, history);
        res.json({ response, mode: orchestrator.getAgent('tutor').hasLiveKey() ? 'live' : 'demo' });
    } catch (error) {
        logger.error('ai_chat_route_error', { error: error.message });
        res.status(500).json({ error: 'AI chat failed' });
    }
});

// POST /api/ai/chat/stream — SSE streaming AI tutor chat
router.post('/chat/stream', auth, validate(chatSchema), async (req, res) => {
    const { message, context, history } = req.body;

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    if (typeof res.flushHeaders === 'function') res.flushHeaders();

    const abortController = new AbortController();
    req.on('close', () => {
        if (!res.writableEnded) abortController.abort();
    });

    try {
        const orchestrator = getOrchestrator();
        const result = await orchestrator.streamChat(
            message,
            context,
            history,
            (token) => {
                if (!res.writableEnded) {
                    res.write(`data: ${JSON.stringify({ token })}\n\n`);
                }
            },
            abortController.signal
        );

        if (!res.writableEnded) {
            res.write(`data: ${JSON.stringify({ done: true, mode: result.mode })}\n\n`);
            res.end();
        }
    } catch (error) {
        logger.error('ai_stream_route_error', { error: error.message });
        if (!res.writableEnded) {
            res.write(`data: ${JSON.stringify({ error: 'AI streaming failed' })}\n\n`);
            res.end();
        }
    }
});

// POST /api/ai/explain — explain a concept (TTL cached)
router.post('/explain', auth, validate(explainSchema), async (req, res) => {
    try {
        const { topic, level } = req.body;
        const orchestrator = getOrchestrator();
        const explanation = await orchestrator.explainConcept(topic, level);
        res.json({ explanation });
    } catch (error) {
        logger.error('ai_explain_error', { error: error.message });
        res.status(500).json({ error: 'Failed to explain concept' });
    }
});

// POST /api/ai/exercise — generate an exercise
router.post('/exercise', auth, validate(exerciseSchema), async (req, res) => {
    try {
        const { topic, difficulty, language } = req.body;
        const orchestrator = getOrchestrator();
        const exercise = await orchestrator.generateExercise(topic, difficulty, language);
        res.json({ exercise });
    } catch (error) {
        logger.error('ai_exercise_error', { error: error.message });
        res.status(500).json({ error: 'Failed to generate exercise' });
    }
});

// POST /api/ai/quiz — generate a quiz
router.post('/quiz', auth, validate(quizSchema), async (req, res) => {
    try {
        const { topic, difficulty, numQuestions } = req.body;
        const orchestrator = getOrchestrator();
        const quiz = await orchestrator.generateQuiz(topic, difficulty, numQuestions);
        res.json({ quiz });
    } catch (error) {
        logger.error('ai_quiz_error', { error: error.message });
        res.status(500).json({ error: 'Failed to generate quiz' });
    }
});

// POST /api/ai/quiz/evaluate — evaluate quiz answers
router.post('/quiz/evaluate', auth, validate(quizEvaluateSchema), async (req, res) => {
    try {
        const { questions, answers } = req.body;
        const orchestrator = getOrchestrator();
        const results = await orchestrator.evaluateQuiz(questions, answers);
        res.json({ results });
    } catch (error) {
        logger.error('ai_quiz_evaluate_error', { error: error.message });
        res.status(500).json({ error: 'Failed to evaluate quiz' });
    }
});

// POST /api/ai/learning-plan — generate learning plan
router.post('/learning-plan', auth, validate(learningPlanSchema), async (req, res) => {
    try {
        const { track, level, goals } = req.body;
        const orchestrator = getOrchestrator();
        const plan = await orchestrator.createLearningPlan(track, level, goals);
        res.json({ plan });
    } catch (error) {
        logger.error('ai_learning_plan_error', { error: error.message });
        res.status(500).json({ error: 'Failed to generate learning plan' });
    }
});

// POST /api/ai/lesson-flow — full lesson flow (explain + exercise + quiz)
router.post('/lesson-flow', auth, validate(lessonFlowSchema), async (req, res) => {
    try {
        const { topic, difficulty } = req.body;
        const orchestrator = getOrchestrator();
        const flow = await orchestrator.lessonFlow(topic, difficulty);
        res.json(flow);
    } catch (error) {
        logger.error('ai_lesson_flow_error', { error: error.message });
        res.status(500).json({ error: 'Failed to generate lesson flow' });
    }
});

// GET /api/ai/metrics — AI agent telemetry
router.get('/metrics', auth, (req, res) => {
    const snapshot = getMetricsSnapshot();
    res.json({
        mode: getOrchestrator().getAgent('tutor').hasLiveKey() ? 'live' : 'demo',
        ...snapshot.ai
    });
});

module.exports = router;
