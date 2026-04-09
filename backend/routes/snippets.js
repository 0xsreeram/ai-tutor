const router = require('express').Router();
const auth = require('../middleware/auth');
const Snippet = require('../models/Snippet');

// Get user's snippets
router.get('/', auth, async (req, res) => {
    try {
        const snippets = await Snippet.find({ userId: req.userId }).sort({ updatedAt: -1 });
        res.json(snippets);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get public snippets
router.get('/public', async (req, res) => {
    try {
        const snippets = await Snippet.find({ isPublic: true }).sort({ createdAt: -1 }).limit(20).populate('userId', 'name');
        res.json(snippets);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Create snippet
router.post('/', auth, async (req, res) => {
    try {
        const snippet = new Snippet({ ...req.body, userId: req.userId });
        await snippet.save();
        res.status(201).json(snippet);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Update snippet
router.put('/:id', auth, async (req, res) => {
    try {
        const snippet = await Snippet.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, req.body, { new: true });
        if (!snippet) return res.status(404).json({ error: 'Snippet not found' });
        res.json(snippet);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Delete snippet
router.delete('/:id', auth, async (req, res) => {
    try {
        await Snippet.findOneAndDelete({ _id: req.params.id, userId: req.userId });
        res.json({ message: 'Snippet deleted' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
