const mongoose = require('mongoose');

const snippetSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    code: { type: String, required: true },
    language: { type: String, default: 'javascript' },
    description: { type: String, default: '' },
    isPublic: { type: Boolean, default: false },
    tags: [String]
}, { timestamps: true });

snippetSchema.index({ userId: 1, updatedAt: -1 });
snippetSchema.index({ isPublic: 1, createdAt: -1 });

module.exports = mongoose.model('Snippet', snippetSchema);
