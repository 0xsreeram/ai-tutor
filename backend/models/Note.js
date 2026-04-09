const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    lessonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' },
    title: { type: String, required: true, trim: true },
    content: { type: String, default: '' },
    tags: [String],
    color: { type: String, default: 'default' }
}, { timestamps: true });

noteSchema.index({ userId: 1, lessonId: 1 });

module.exports = mongoose.model('Note', noteSchema);
