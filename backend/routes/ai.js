const express = require('express');
const auth = require('../middleware/auth');
const { getOrchestrator } = require('../agents/orchestrator');

const router = express.Router();

// POST /api/ai/chat — general AI tutor chat
router.post('/chat', auth, async (req, res) => {
    try {
        const { message, context } = req.body;
        if (!message) return res.status(400).json({ error: 'Message is required' });

        const orchestrator = getOrchestrator();
        const response = await orchestrator.chat(message, context || '');
        res.json({ response });
    } catch (error) {
        console.error('AI chat error:', error);
        res.status(500).json({ error: 'AI chat failed' });
    }
});

// POST /api/ai/explain — explain a concept
router.post('/explain', auth, async (req, res) => {
    try {
        const { topic, level } = req.body;
        if (!topic) return res.status(400).json({ error: 'Topic is required' });

        const orchestrator = getOrchestrator();
        const explanation = await orchestrator.explainConcept(topic, level || 'beginner');
        res.json({ explanation });
    } catch (error) {
        console.error('Explain error:', error);
        res.status(500).json({ error: 'Failed to explain concept' });
    }
});

// POST /api/ai/exercise — generate an exercise
router.post('/exercise', auth, async (req, res) => {
    try {
        const { topic, difficulty, language } = req.body;
        if (!topic) return res.status(400).json({ error: 'Topic is required' });

        const orchestrator = getOrchestrator();
        const exercise = await orchestrator.generateExercise(topic, difficulty || 'beginner', language || 'javascript');
        res.json({ exercise });
    } catch (error) {
        console.error('Exercise error:', error);
        res.status(500).json({ error: 'Failed to generate exercise' });
    }
});

// POST /api/ai/quiz — generate a quiz
router.post('/quiz', auth, async (req, res) => {
    try {
        const { topic, difficulty, numQuestions } = req.body;
        if (!topic) return res.status(400).json({ error: 'Topic is required' });

        const orchestrator = getOrchestrator();
        const quiz = await orchestrator.generateQuiz(topic, difficulty || 'beginner', numQuestions || 5);
        res.json({ quiz });
    } catch (error) {
        console.error('Quiz error:', error);
        res.status(500).json({ error: 'Failed to generate quiz' });
    }
});

// POST /api/ai/quiz/evaluate — evaluate quiz answers
router.post('/quiz/evaluate', auth, async (req, res) => {
    try {
        const { questions, answers } = req.body;
        if (!questions || !answers) return res.status(400).json({ error: 'Questions and answers are required' });

        const orchestrator = getOrchestrator();
        const results = await orchestrator.evaluateQuiz(questions, answers);
        res.json({ results });
    } catch (error) {
        console.error('Quiz evaluate error:', error);
        res.status(500).json({ error: 'Failed to evaluate quiz' });
    }
});

// POST /api/ai/learning-plan — generate learning plan
router.post('/learning-plan', auth, async (req, res) => {
    try {
        const { track, level, goals } = req.body;
        if (!track) return res.status(400).json({ error: 'Track is required' });

        const orchestrator = getOrchestrator();
        const plan = await orchestrator.createLearningPlan(track, level || 'beginner', goals || '');
        res.json({ plan });
    } catch (error) {
        console.error('Learning plan error:', error);
        res.status(500).json({ error: 'Failed to generate learning plan' });
    }
});

// POST /api/ai/lesson-flow — full lesson flow (explain + exercise + quiz)
router.post('/lesson-flow', auth, async (req, res) => {
    try {
        const { topic, difficulty } = req.body;
        if (!topic) return res.status(400).json({ error: 'Topic is required' });

        const orchestrator = getOrchestrator();
        const flow = await orchestrator.lessonFlow(topic, difficulty || 'beginner');
        res.json(flow);
    } catch (error) {
        console.error('Lesson flow error:', error);
        res.status(500).json({ error: 'Failed to generate lesson flow' });
    }
});

module.exports = router;
