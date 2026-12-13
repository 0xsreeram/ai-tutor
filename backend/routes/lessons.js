const express = require('express');
const Lesson = require('../models/Lesson');
const Exercise = require('../models/Exercise');
const { validateObjectId } = require('../middleware/validate');
const { logger } = require('../utils/logger');

const router = express.Router();

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/lessons — list all lessons (supports topic, difficulty, q search, and optional pagination)
router.get('/', async (req, res) => {
    try {
        const { topic, difficulty, q, page, limit, paginated } = req.query;
        const filter = {};
        if (topic) filter.topic = String(topic);
        if (difficulty) filter.difficulty = String(difficulty);
        if (q && String(q).trim()) {
            const safeRegex = new RegExp(escapeRegex(String(q).trim()), 'i');
            filter.$or = [
                { title: safeRegex },
                { description: safeRegex },
                { tags: safeRegex }
            ];
        }

        if (paginated === 'true') {
            const pageNum = Math.max(1, parseInt(page, 10) || 1);
            const pageSize = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
            const [items, total] = await Promise.all([
                Lesson.find(filter)
                    .select('title topic difficulty description order estimatedMinutes objectives tags')
                    .sort({ topic: 1, order: 1 })
                    .skip((pageNum - 1) * pageSize)
                    .limit(pageSize),
                Lesson.countDocuments(filter)
            ]);
            return res.json({ items, total, page: pageNum, limit: pageSize, totalPages: Math.ceil(total / pageSize) });
        }

        const lessons = await Lesson.find(filter)
            .select('title topic difficulty description order estimatedMinutes objectives tags')
            .sort({ topic: 1, order: 1 });
        res.json(lessons);
    } catch (error) {
        logger.error('fetch_lessons_error', { error: error.message });
        res.status(500).json({ error: 'Failed to fetch lessons' });
    }
});

// GET /api/lessons/:id — single lesson with full content
router.get('/:id', validateObjectId('id'), async (req, res) => {
    try {
        const lesson = await Lesson.findById(req.params.id);
        if (!lesson) return res.status(404).json({ error: 'Lesson not found' });

        const exercises = await Exercise.find({ lessonId: lesson._id });
        res.json({ lesson, exercises });
    } catch (error) {
        logger.error('fetch_lesson_detail_error', { error: error.message });
        res.status(500).json({ error: 'Failed to fetch lesson' });
    }
});

module.exports = router;
