const express = require('express');
const Lesson = require('../models/Lesson');
const Exercise = require('../models/Exercise');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/lessons — list all lessons
router.get('/', async (req, res) => {
    try {
        const { topic, difficulty } = req.query;
        const filter = {};
        if (topic) filter.topic = topic;
        if (difficulty) filter.difficulty = difficulty;

        const lessons = await Lesson.find(filter)
            .select('title topic difficulty description order estimatedMinutes objectives')
            .sort({ topic: 1, order: 1 });
        res.json(lessons);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch lessons' });
    }
});

// GET /api/lessons/:id — single lesson with full content
router.get('/:id', async (req, res) => {
    try {
        const lesson = await Lesson.findById(req.params.id);
        if (!lesson) return res.status(404).json({ error: 'Lesson not found' });

        const exercises = await Exercise.find({ lessonId: lesson._id });
        res.json({ lesson, exercises });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch lesson' });
    }
});

module.exports = router;
