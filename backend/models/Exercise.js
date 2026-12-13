const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema({
    lessonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    starterCode: { type: String, default: '' },
    solution: { type: String, default: '' },
    hints: [String],
    topic: { type: String, required: true },
    language: { type: String, default: 'javascript' }
}, { timestamps: true });

exerciseSchema.index({ lessonId: 1 });
exerciseSchema.index({ topic: 1, difficulty: 1 });

module.exports = mongoose.model('Exercise', exerciseSchema);
