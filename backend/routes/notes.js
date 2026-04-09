const router = require('express').Router();
const auth = require('../middleware/auth');
const Note = require('../models/Note');

// Get user's notes
router.get('/', auth, async (req, res) => {
    try {
        const query = { userId: req.userId };
        if (req.query.lessonId) query.lessonId = req.query.lessonId;
        const notes = await Note.find(query).sort({ updatedAt: -1 }).populate('lessonId', 'title topic');
        res.json(notes);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Create note
router.post('/', auth, async (req, res) => {
    try {
        const note = new Note({ ...req.body, userId: req.userId });
        await note.save();
        res.status(201).json(note);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Update note
router.put('/:id', auth, async (req, res) => {
    try {
        const note = await Note.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, req.body, { new: true });
        if (!note) return res.status(404).json({ error: 'Note not found' });
        res.json(note);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Delete note
router.delete('/:id', auth, async (req, res) => {
    try {
        await Note.findOneAndDelete({ _id: req.params.id, userId: req.userId });
        res.json({ message: 'Note deleted' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
