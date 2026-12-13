const mongoose = require('mongoose');

const codeSubmissionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    exerciseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exercise' },
    code: { type: String, required: true },
    language: { type: String, default: 'javascript' },
    feedback: { type: String, default: '' },
    score: { type: Number, min: 0, max: 100, default: 0 },
    status: { type: String, enum: ['pending', 'reviewed', 'passed', 'failed'], default: 'pending' }
}, { timestamps: true });

codeSubmissionSchema.index({ userId: 1, createdAt: -1 });
codeSubmissionSchema.index({ exerciseId: 1 });

module.exports = mongoose.model('CodeSubmission', codeSubmissionSchema);
