const express = require('express');
const Progress = require('../models/Progress');
const User = require('../models/User');
const Lesson = require('../models/Lesson');
const auth = require('../middleware/auth');
const { z, objectIdSchema, validate } = require('../middleware/validate');
const { logger } = require('../utils/logger');

const router = express.Router();

const progressUpdateSchema = z.object({
    lessonId: objectIdSchema,
    status: z.enum(['not-started', 'in-progress', 'completed']).optional(),
    quizScore: z.number().min(0).max(100).optional(),
    exercisesCompleted: z.number().int().min(0).max(1000).optional(),
    timeSpentMinutes: z.number().int().min(0).max(600).optional()
});

// GET /api/progress — user's learning progress
router.get('/', auth, async (req, res) => {
    try {
        const [progress, user, totalCurriculumLessons] = await Promise.all([
            Progress.find({ userId: req.userId })
                .populate('lessonId', 'title topic difficulty')
                .sort({ updatedAt: -1 }),
            User.findById(req.userId).select('completedLessons learningTrack totalXP'),
            Lesson.countDocuments()
        ]);

        const quizEntries = progress.filter((p) => p.quizAttempted || p.quizScore > 0);
        const averageQuizScore = quizEntries.length > 0
            ? Math.round(quizEntries.reduce((sum, p) => sum + p.quizScore, 0) / quizEntries.length)
            : 0;

        const stats = {
            totalLessons: progress.length,
            totalCurriculumLessons,
            completed: progress.filter((p) => p.status === 'completed').length,
            inProgress: progress.filter((p) => p.status === 'in-progress').length,
            averageQuizScore,
            totalExercises: progress.reduce((sum, p) => sum + p.exercisesCompleted, 0),
            totalTimeMinutes: progress.reduce((sum, p) => sum + p.timeSpentMinutes, 0),
            totalXP: user?.totalXP || 0
        };

        res.json({ progress, stats, learningTrack: user?.learningTrack });
    } catch (error) {
        logger.error('fetch_progress_error', { error: error.message });
        res.status(500).json({ error: 'Failed to fetch progress' });
    }
});

// POST /api/progress/update — update lesson progress & award XP
router.post('/update', auth, validate(progressUpdateSchema), async (req, res) => {
    try {
        const { lessonId, status, quizScore, exercisesCompleted, timeSpentMinutes } = req.body;

        const existing = await Progress.findOne({ userId: req.userId, lessonId });

        const setFields = {};
        if (status) setFields.status = status;
        if (quizScore !== undefined) {
            setFields.quizScore = quizScore;
            setFields.quizAttempted = true;
        }
        if (exercisesCompleted !== undefined) setFields.exercisesCompleted = exercisesCompleted;
        if (status === 'completed' && !existing?.completedAt) {
            setFields.completedAt = new Date();
        }

        const updateOp = {
            $setOnInsert: { userId: req.userId, lessonId }
        };
        if (Object.keys(setFields).length > 0) {
            updateOp.$set = setFields;
        }
        if (timeSpentMinutes !== undefined && timeSpentMinutes > 0) {
            updateOp.$inc = { timeSpentMinutes };
        }

        const progress = await Progress.findOneAndUpdate(
            { userId: req.userId, lessonId },
            updateOp,
            { upsert: true, new: true, runValidators: true }
        );

        let xpAwarded = 0;
        const userUpdates = {};

        if (status === 'completed' && existing?.status !== 'completed') {
            xpAwarded += 50;
            userUpdates.$addToSet = { completedLessons: lessonId };
        }
        if (quizScore !== undefined && quizScore >= 70 && (existing?.quizScore ?? 0) < 70) {
            xpAwarded += 20;
        }
        if (xpAwarded > 0) {
            userUpdates.$inc = { totalXP: xpAwarded };
        }

        if (Object.keys(userUpdates).length > 0) {
            await User.findByIdAndUpdate(req.userId, userUpdates);
        }

        res.json({ ...progress.toObject(), xpAwarded });
    } catch (error) {
        logger.error('progress_update_error', { error: error.message });
        res.status(500).json({ error: 'Failed to update progress' });
    }
});

module.exports = router;
