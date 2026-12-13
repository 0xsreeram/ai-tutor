const express = require('express');
const CodeSubmission = require('../models/CodeSubmission');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { z, objectIdSchema, validate } = require('../middleware/validate');
const { getOrchestrator } = require('../agents/orchestrator');
const { logger } = require('../utils/logger');

const router = express.Router();

const submitCodeSchema = z.object({
    code: z.string().trim().min(1, 'Code is required').max(50000, 'Code exceeds 50KB limit'),
    language: z.enum(['javascript', 'html', 'css', 'jsx', 'typescript', 'python']).optional().default('javascript'),
    exerciseId: objectIdSchema.nullable().optional(),
    exerciseDescription: z.string().max(2000).optional().default('')
});

const debugCodeSchema = z.object({
    code: z.string().trim().min(1, 'Code is required').max(50000, 'Code exceeds 50KB limit'),
    error: z.string().max(4000).optional().default(''),
    language: z.enum(['javascript', 'html', 'css', 'jsx', 'typescript', 'python']).optional().default('javascript')
});

// POST /api/code/submit — submit code for AI review
router.post('/submit', auth, validate(submitCodeSchema), async (req, res) => {
    try {
        const { code, language, exerciseId, exerciseDescription } = req.body;

        const orchestrator = getOrchestrator();
        const review = await orchestrator.reviewCode(code, language, exerciseDescription);
        const numericScore = Math.max(0, Math.min(100, Number(review.score) || 0));
        const passed = numericScore >= 70;

        let xpAwarded = 0;
        if (passed) {
            const alreadyPassed = exerciseId
                ? await CodeSubmission.exists({ userId: req.userId, exerciseId, status: 'passed' })
                : false;
            if (!alreadyPassed) {
                xpAwarded = exerciseId ? 15 : 10;
                await User.findByIdAndUpdate(req.userId, { $inc: { totalXP: xpAwarded } });
            }
        }

        const submission = await CodeSubmission.create({
            userId: req.userId,
            exerciseId: exerciseId || null,
            code,
            language,
            feedback: review.overallFeedback || JSON.stringify(review),
            score: numericScore,
            status: passed ? 'passed' : 'reviewed'
        });

        res.json({ submission, review, xpAwarded });
    } catch (error) {
        logger.error('code_submit_error', { error: error.message });
        res.status(500).json({ error: 'Failed to submit code' });
    }
});

// POST /api/code/debug — debug code
router.post('/debug', auth, validate(debugCodeSchema), async (req, res) => {
    try {
        const { code, error: codeError, language } = req.body;

        const orchestrator = getOrchestrator();
        const analysis = await orchestrator.debugCode(code, codeError, language);
        res.json({ analysis });
    } catch (error) {
        logger.error('code_debug_error', { error: error.message });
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
        logger.error('fetch_submissions_error', { error: error.message });
        res.status(500).json({ error: 'Failed to fetch submissions' });
    }
});

module.exports = router;
