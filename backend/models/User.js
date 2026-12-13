const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    learningTrack: {
        type: String,
        enum: ['frontend', 'backend', 'fullstack'],
        default: 'fullstack'
    },
    completedLessons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }],
    createdProjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }],
    avatar: { type: String, default: '' },
    bio: { type: String, default: '', maxlength: 200 },
    bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }],
    badges: [{
        id: String,
        name: String,
        description: String,
        icon: String,
        earnedAt: { type: Date, default: Date.now }
    }],
    streak: {
        current: { type: Number, default: 0 },
        longest: { type: Number, default: 0 },
        lastActiveDate: { type: Date }
    },
    preferences: {
        theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
        emailNotifications: { type: Boolean, default: true },
        showOnLeaderboard: { type: Boolean, default: true }
    },
    onboardingCompleted: { type: Boolean, default: false },
    totalXP: { type: Number, default: 0 }
}, { timestamps: true });

userSchema.index({ 'preferences.showOnLeaderboard': 1, totalXP: -1 });

module.exports = mongoose.model('User', userSchema);
