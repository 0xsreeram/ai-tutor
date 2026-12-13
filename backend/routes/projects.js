const express = require('express');
const Project = require('../models/Project');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { z, validate, validateObjectId } = require('../middleware/validate');
const { getOrchestrator } = require('../agents/orchestrator');
const { logger } = require('../utils/logger');

const router = express.Router();

const suggestProjectSchema = z.object({
    topic: z.string().trim().min(1, 'Topic is required').max(100),
    difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional().default('beginner'),
    preferences: z.string().trim().max(500).optional().default('')
});

// GET /api/projects — list projects
router.get('/', async (req, res) => {
    try {
        const { topic, difficulty } = req.query;
        const filter = {};
        if (topic) filter.topic = String(topic);
        if (difficulty) filter.difficulty = String(difficulty);

        const projects = await Project.find(filter).sort({ createdAt: -1 });
        res.json(projects);
    } catch (error) {
        logger.error('fetch_projects_error', { error: error.message });
        res.status(500).json({ error: 'Failed to fetch projects' });
    }
});

// POST /api/projects/suggest — AI project suggestion
router.post('/suggest', auth, validate(suggestProjectSchema), async (req, res) => {
    try {
        const { topic, difficulty, preferences } = req.body;

        const orchestrator = getOrchestrator();
        const suggestion = await orchestrator.suggestProject(topic, difficulty, preferences);

        const project = await Project.create({
            title: String(suggestion.title || `${topic} Project`),
            description: String(suggestion.description || 'Build a hands-on full-stack project.'),
            topic,
            difficulty: ['beginner', 'intermediate', 'advanced'].includes(suggestion.difficulty) ? suggestion.difficulty : difficulty,
            features: Array.isArray(suggestion.features) ? suggestion.features.map(String) : [],
            steps: Array.isArray(suggestion.steps) ? suggestion.steps.map(String) : [],
            techStack: Array.isArray(suggestion.techStack) ? suggestion.techStack.map(String) : [],
            estimatedHours: Number(suggestion.estimatedHours) || 5,
            learningOutcomes: Array.isArray(suggestion.learningOutcomes) ? suggestion.learningOutcomes.map(String) : [],
            userId: req.userId,
            isAiGenerated: true
        });

        await User.findByIdAndUpdate(req.userId, { $addToSet: { createdProjects: project._id } });

        res.json({ project });
    } catch (error) {
        logger.error('project_suggest_error', { error: error.message });
        res.status(500).json({ error: 'Failed to suggest project' });
    }
});

// POST /api/projects/:id/starter-code — generate starter code for a project
router.post('/:id/starter-code', auth, validateObjectId('id'), async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ error: 'Project not found' });

        if (project.starterCode) {
            return res.json({
                starterCode: project.starterCode,
                codeExplanation: project.codeExplanation
            });
        }

        const orchestrator = getOrchestrator();
        const generated = await orchestrator.generateProjectCode(project);

        project.starterCode = String(generated.starterCode || '');
        project.codeExplanation = String(generated.codeExplanation || '');
        await project.save();

        res.json({
            starterCode: project.starterCode,
            codeExplanation: project.codeExplanation
        });
    } catch (error) {
        logger.error('project_starter_code_error', { error: error.message });
        res.status(500).json({ error: 'Failed to generate starter code' });
    }
});

module.exports = router;
