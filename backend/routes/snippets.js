const router = require('express').Router();
const auth = require('../middleware/auth');
const Snippet = require('../models/Snippet');
const { z, validate, validateObjectId } = require('../middleware/validate');
const { logger } = require('../utils/logger');

const snippetCreateSchema = z.object({
    title: z.string().trim().min(1, 'Title is required').max(150),
    code: z.string().min(1, 'Code is required').max(50000),
    language: z.enum(['javascript', 'html', 'css', 'jsx', 'typescript', 'python']).optional().default('javascript'),
    description: z.string().trim().max(500).optional().default(''),
    isPublic: z.boolean().optional().default(false),
    tags: z.array(z.string().trim().max(40)).max(15).optional().default([])
});

const snippetUpdateSchema = snippetCreateSchema.partial();

// Get user's snippets
router.get('/', auth, async (req, res) => {
    try {
        const snippets = await Snippet.find({ userId: req.userId }).sort({ updatedAt: -1 });
        res.json(snippets);
    } catch (err) {
        logger.error('get_snippets_error', { error: err.message });
        res.status(500).json({ error: 'Failed to fetch snippets' });
    }
});

// Get public snippets
router.get('/public', async (req, res) => {
    try {
        const snippets = await Snippet.find({ isPublic: true })
            .sort({ createdAt: -1 })
            .limit(20)
            .populate('userId', 'name');
        res.json(snippets);
    } catch (err) {
        logger.error('get_public_snippets_error', { error: err.message });
        res.status(500).json({ error: 'Failed to fetch public snippets' });
    }
});

// Create snippet
router.post('/', auth, validate(snippetCreateSchema), async (req, res) => {
    try {
        const { title, code, language, description, isPublic, tags } = req.body;
        const snippet = await Snippet.create({
            userId: req.userId,
            title,
            code,
            language,
            description,
            isPublic,
            tags
        });
        res.status(201).json(snippet);
    } catch (err) {
        logger.error('create_snippet_error', { error: err.message });
        res.status(500).json({ error: 'Failed to create snippet' });
    }
});

// Update snippet
router.put('/:id', auth, validateObjectId('id'), validate(snippetUpdateSchema), async (req, res) => {
    try {
        const updates = {};
        for (const key of ['title', 'code', 'language', 'description', 'isPublic', 'tags']) {
            if (req.body[key] !== undefined) updates[key] = req.body[key];
        }
        const snippet = await Snippet.findOneAndUpdate(
            { _id: req.params.id, userId: req.userId },
            { $set: updates },
            { new: true, runValidators: true }
        );
        if (!snippet) return res.status(404).json({ error: 'Snippet not found' });
        res.json(snippet);
    } catch (err) {
        logger.error('update_snippet_error', { error: err.message });
        res.status(500).json({ error: 'Failed to update snippet' });
    }
});

// Delete snippet
router.delete('/:id', auth, validateObjectId('id'), async (req, res) => {
    try {
        const deleted = await Snippet.findOneAndDelete({ _id: req.params.id, userId: req.userId });
        if (!deleted) return res.status(404).json({ error: 'Snippet not found' });
        res.json({ message: 'Snippet deleted' });
    } catch (err) {
        logger.error('delete_snippet_error', { error: err.message });
        res.status(500).json({ error: 'Failed to delete snippet' });
    }
});

module.exports = router;
