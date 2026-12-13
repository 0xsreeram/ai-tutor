const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    lessonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
    status: { type: String, enum: ['not-started', 'in-progress', 'completed'], default: 'not-started' },
    quizScore: { type: Number, min: 0, max: 100, default: 0 },
    quizAttempted: { type: Boolean, default: false },
    exercisesCompleted: { type: Number, default: 0 },
    timeSpentMinutes: { type: Number, default: 0 },
    completedAt: Date
}, { timestamps: true });

progressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);
