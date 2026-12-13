const router = require('express').Router();
const auth = require('../middleware/auth');
const Note = require('../models/Note');
const { z, objectIdSchema, validate, validateObjectId } = require('../middleware/validate');
const { logger } = require('../utils/logger');

const noteCreateSchema = z.object({
    title: z.string().trim().min(1, 'Title is required').max(150),
    content: z.string().trim().min(1, 'Content is required').max(20000),
    lessonId: objectIdSchema.nullable().optional(),
    tags: z.array(z.string().trim().max(40)).max(15).optional().default([]),
    color: z.string().trim().max(30).optional().default('#06b6d4')
});

const noteUpdateSchema = noteCreateSchema.partial();

// Get user's notes
router.get('/', auth, async (req, res) => {
    try {
        const query = { userId: req.userId };
        if (req.query.lessonId) {
            if (!objectIdSchema.safeParse(req.query.lessonId).success) {
                return res.status(400).json({ error: 'Invalid lessonId format' });
            }
            query.lessonId = req.query.lessonId;
        }
        const notes = await Note.find(query).sort({ updatedAt: -1 }).populate('lessonId', 'title topic');
        res.json(notes);
    } catch (err) {
        logger.error('get_notes_error', { error: err.message });
        res.status(500).json({ error: 'Failed to fetch notes' });
    }
});

// Create note
router.post('/', auth, validate(noteCreateSchema), async (req, res) => {
    try {
        const { title, content, lessonId, tags, color } = req.body;
        const note = await Note.create({
            userId: req.userId,
            title,
            content,
            lessonId: lessonId || undefined,
            tags,
            color
        });
        res.status(201).json(note);
    } catch (err) {
        logger.error('create_note_error', { error: err.message });
        res.status(500).json({ error: 'Failed to create note' });
    }
});

// Update note
router.put('/:id', auth, validateObjectId('id'), validate(noteUpdateSchema), async (req, res) => {
    try {
        const updates = {};
        for (const key of ['title', 'content', 'lessonId', 'tags', 'color']) {
            if (req.body[key] !== undefined) updates[key] = req.body[key];
        }
        const note = await Note.findOneAndUpdate(
            { _id: req.params.id, userId: req.userId },
            { $set: updates },
            { new: true, runValidators: true }
        );
        if (!note) return res.status(404).json({ error: 'Note not found' });
        res.json(note);
    } catch (err) {
        logger.error('update_note_error', { error: err.message });
        res.status(500).json({ error: 'Failed to update note' });
    }
});

// Delete note
router.delete('/:id', auth, validateObjectId('id'), async (req, res) => {
    try {
        const deleted = await Note.findOneAndDelete({ _id: req.params.id, userId: req.userId });
        if (!deleted) return res.status(404).json({ error: 'Note not found' });
        res.json({ message: 'Note deleted' });
    } catch (err) {
        logger.error('delete_note_error', { error: err.message });
        res.status(500).json({ error: 'Failed to delete note' });
    }
});

module.exports = router;
