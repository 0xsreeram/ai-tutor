const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
    title: { type: String, required: true },
    topic: {
        type: String,
        required: true,
        enum: ['html', 'css', 'javascript', 'react', 'nodejs', 'expressjs', 'databases', 'git', 'system-design']
    },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    order: { type: Number, default: 0 },
    description: { type: String, required: true },
    content: { type: String, required: true },
    codeExamples: [{
        title: String,
        language: String,
        code: String
    }],
    objectives: [String],
    estimatedMinutes: { type: Number, default: 30 },
    tags: [String]
}, { timestamps: true });

lessonSchema.index({ topic: 1, order: 1 });
lessonSchema.index({ difficulty: 1 });

module.exports = mongoose.model('Lesson', lessonSchema);
