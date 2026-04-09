const express = require('express');
const CodeSubmission = require('../models/CodeSubmission');
const auth = require('../middleware/auth');
const { getOrchestrator } = require('../agents/orchestrator');

const router = express.Router();

// POST /api/code/submit — submit code for AI review
router.post('/submit', auth, async (req, res) => {
    try {
        const { code, language, exerciseId, exerciseDescription } = req.body;
        if (!code) return res.status(400).json({ error: 'Code is required' });

        const orchestrator = getOrchestrator();
        const review = await orchestrator.reviewCode(code, language || 'javascript', exerciseDescription || '');

        const submission = await CodeSubmission.create({
            userId: req.userId,
            exerciseId: exerciseId || null,
            code,
            language: language || 'javascript',
            feedback: review.overallFeedback || JSON.stringify(review),
            score: review.score || 0,
            status: review.score >= 70 ? 'passed' : 'reviewed'
        });

        res.json({ submission, review });
    } catch (error) {
        console.error('Code submit error:', error);
        res.status(500).json({ error: 'Failed to submit code' });
    }
});

// POST /api/code/debug — debug code
router.post('/debug', auth, async (req, res) => {
    try {
        const { code, error: codeError, language } = req.body;
        if (!code) return res.status(400).json({ error: 'Code is required' });

        const orchestrator = getOrchestrator();
        const analysis = await orchestrator.debugCode(code, codeError || '', language || 'javascript');
        res.json({ analysis });
    } catch (error) {
        console.error('Debug error:', error);
        res.status(500).json({ error: 'Failed to debug code' });
    }
});

// GET /api/code/submissions — user's past submissions
router.get('/submissions', auth, async (req, res) => {
    try {
        const submissions = await CodeSubmission.find({ userId: req.userId })
            .sort({ createdAt: -1 })
            .limit(20);
        res.json(submissions);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch submissions' });
    }
});

module.exports = router;
