const express = require('express');
const Progress = require('../models/Progress');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/progress — user's learning progress
router.get('/', auth, async (req, res) => {
    try {
        const progress = await Progress.find({ userId: req.userId })
            .populate('lessonId', 'title topic difficulty')
            .sort({ updatedAt: -1 });

        const user = await User.findById(req.userId).select('completedLessons learningTrack');

        const stats = {
            totalLessons: progress.length,
            completed: progress.filter(p => p.status === 'completed').length,
            inProgress: progress.filter(p => p.status === 'in-progress').length,
            averageQuizScore: progress.length > 0
                ? Math.round(progress.reduce((sum, p) => sum + p.quizScore, 0) / progress.length)
                : 0,
            totalExercises: progress.reduce((sum, p) => sum + p.exercisesCompleted, 0),
            totalTimeMinutes: progress.reduce((sum, p) => sum + p.timeSpentMinutes, 0)
        };

        res.json({ progress, stats, learningTrack: user?.learningTrack });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch progress' });
    }
});

// POST /api/progress/update — update lesson progress
router.post('/update', auth, async (req, res) => {
    try {
        const { lessonId, status, quizScore, exercisesCompleted, timeSpentMinutes } = req.body;
        if (!lessonId) return res.status(400).json({ error: 'Lesson ID is required' });

        const update = {};
        if (status) update.status = status;
        if (quizScore !== undefined) update.quizScore = quizScore;
        if (exercisesCompleted !== undefined) update.exercisesCompleted = exercisesCompleted;
        if (timeSpentMinutes !== undefined) update.$inc = { timeSpentMinutes };
        if (status === 'completed') update.completedAt = new Date();

        const progress = await Progress.findOneAndUpdate(
            { userId: req.userId, lessonId },
            { ...update, userId: req.userId, lessonId },
            { upsert: true, new: true }
        );

        // Update user's completed lessons
        if (status === 'completed') {
            await User.findByIdAndUpdate(req.userId, {
                $addToSet: { completedLessons: lessonId }
            });
        }

        res.json(progress);
    } catch (error) {
        console.error('Progress update error:', error);
        res.status(500).json({ error: 'Failed to update progress' });
    }
});

module.exports = router;
