const express = require('express');
const Project = require('../models/Project');
const auth = require('../middleware/auth');
const { getOrchestrator } = require('../agents/orchestrator');

const router = express.Router();

// GET /api/projects — list projects
router.get('/', async (req, res) => {
    try {
        const { topic, difficulty } = req.query;
        const filter = {};
        if (topic) filter.topic = topic;
        if (difficulty) filter.difficulty = difficulty;

        const projects = await Project.find(filter).sort({ createdAt: -1 });
        res.json(projects);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch projects' });
    }
});

// POST /api/projects/suggest — AI project suggestion
router.post('/suggest', auth, async (req, res) => {
    try {
        const { topic, difficulty, preferences } = req.body;
        if (!topic) return res.status(400).json({ error: 'Topic is required' });

        const orchestrator = getOrchestrator();
        const suggestion = await orchestrator.suggestProject(topic, difficulty || 'beginner', preferences || '');

        // Save to DB
        const project = await Project.create({
            ...suggestion,
            topic,
            isAiGenerated: true
        });

        res.json({ project });
    } catch (error) {
        console.error('Project suggest error:', error);
        res.status(500).json({ error: 'Failed to suggest project' });
    }
});

module.exports = router;
