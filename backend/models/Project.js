const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    topic: { type: String, required: true },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    features: [String],
    steps: [String],
    techStack: [String],
    estimatedHours: { type: Number, default: 5 },
    learningOutcomes: [String],
    starterCode: { type: String, default: '' },
    codeExplanation: { type: String, default: '' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isAiGenerated: { type: Boolean, default: false }
}, { timestamps: true });

projectSchema.index({ topic: 1, difficulty: 1 });
projectSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Project', projectSchema);
