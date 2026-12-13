const router = require('express').Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Lesson = require('../models/Lesson');
const Progress = require('../models/Progress');
const { z, validate, validateObjectId } = require('../middleware/validate');
const { logger } = require('../utils/logger');

const updateProfileSchema = z.object({
    name: z.string().trim().min(2).max(80).optional(),
    bio: z.string().trim().max(200).optional(),
    avatar: z.string().trim().max(500).optional(),
    learningTrack: z.enum(['frontend', 'backend', 'fullstack']).optional()
});

const updatePreferencesSchema = z.object({
    theme: z.enum(['dark', 'light']).optional(),
    emailNotifications: z.boolean().optional(),
    showOnLeaderboard: z.boolean().optional()
});

// Get user profile & settings
router.get('/profile', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (err) {
        logger.error('get_profile_error', { error: err.message });
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
});

// Update profile
router.put('/profile', auth, validate(updateProfileSchema), async (req, res) => {
    try {
        const updates = {};
        for (const key of ['name', 'bio', 'avatar', 'learningTrack']) {
            if (req.body[key] !== undefined) updates[key] = req.body[key];
        }
        const user = await User.findByIdAndUpdate(
            req.userId,
            { $set: updates },
            { new: true, runValidators: true }
        ).select('-password');
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (err) {
        logger.error('update_profile_error', { error: err.message });
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

// Update preferences (merges fields rather than overwriting subdocument)
router.put('/preferences', auth, validate(updatePreferencesSchema), async (req, res) => {
    try {
        const setFields = {};
        for (const key of ['theme', 'emailNotifications', 'showOnLeaderboard']) {
            if (req.body[key] !== undefined) setFields[`preferences.${key}`] = req.body[key];
        }
        const user = await User.findByIdAndUpdate(
            req.userId,
            { $set: setFields },
            { new: true, runValidators: true }
        ).select('-password');
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (err) {
        logger.error('update_preferences_error', { error: err.message });
        res.status(500).json({ error: 'Failed to update preferences' });
    }
});

// Toggle bookmark
router.post('/bookmarks/:lessonId', auth, validateObjectId('lessonId'), async (req, res) => {
    try {
        const [user, lessonExists] = await Promise.all([
            User.findById(req.userId),
            Lesson.exists({ _id: req.params.lessonId })
        ]);
        if (!user) return res.status(404).json({ error: 'User not found' });
        if (!lessonExists) return res.status(404).json({ error: 'Lesson not found' });

        const targetId = req.params.lessonId;
        const idx = user.bookmarks.findIndex((id) => id.toString() === targetId);
        const bookmarked = idx < 0;
        if (idx >= 0) user.bookmarks.splice(idx, 1);
        else user.bookmarks.push(targetId);

        await user.save();
        res.json({ bookmarks: user.bookmarks, bookmarked });
    } catch (err) {
        logger.error('toggle_bookmark_error', { error: err.message });
        res.status(500).json({ error: 'Failed to update bookmark' });
    }
});

// Get bookmarks
router.get('/bookmarks', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId).populate('bookmarks');
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user.bookmarks || []);
    } catch (err) {
        logger.error('get_bookmarks_error', { error: err.message });
        res.status(500).json({ error: 'Failed to fetch bookmarks' });
    }
});

// Get badges
router.get('/badges', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json({ badges: user.badges, totalXP: user.totalXP });
    } catch (err) {
        logger.error('get_badges_error', { error: err.message });
        res.status(500).json({ error: 'Failed to fetch badges' });
    }
});

// Update streak (call on login/daily activity)
router.post('/streak', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        const today = new Date().toDateString();
        const lastActive = user.streak.lastActiveDate ? new Date(user.streak.lastActiveDate).toDateString() : null;

        if (lastActive !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            if (lastActive === yesterday.toDateString()) {
                user.streak.current += 1;
            } else {
                user.streak.current = 1;
            }
            user.streak.longest = Math.max(user.streak.longest, user.streak.current);
            user.streak.lastActiveDate = new Date();
            await user.save();
        }
        res.json(user.streak);
    } catch (err) {
        logger.error('update_streak_error', { error: err.message });
        res.status(500).json({ error: 'Failed to update streak' });
    }
});

// Mark onboarding complete
router.post('/onboarding', auth, async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(req.userId, { onboardingCompleted: true }, { new: true });
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json({ success: true });
    } catch (err) {
        logger.error('onboarding_error', { error: err.message });
        res.status(500).json({ error: 'Failed to update onboarding status' });
    }
});

// Leaderboard
router.get('/leaderboard', auth, async (req, res) => {
    try {
        const users = await User.find({ 'preferences.showOnLeaderboard': true })
            .select('name avatar totalXP streak badges')
            .sort({ totalXP: -1 })
            .limit(50);
        res.json(users);
    } catch (err) {
        logger.error('leaderboard_error', { error: err.message });
        res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
});

// Check and award badges
router.post('/check-badges', auth, async (req, res) => {
    try {
        const [user, progressList, totalCurriculumLessons] = await Promise.all([
            User.findById(req.userId),
            Progress.find({ userId: req.userId }),
            Lesson.countDocuments()
        ]);
        if (!user) return res.status(404).json({ error: 'User not found' });

        const completedCount = progressList.filter((p) => p.status === 'completed').length;
        const allLessonsTarget = Math.max(1, totalCurriculumLessons || 9);
        const earnedBadgeIds = user.badges.map((b) => b.id);
        const newBadges = [];

        const badgeDefs = [
            { id: 'first_lesson', name: 'First Step', description: 'Complete your first lesson', icon: '🎯', condition: completedCount >= 1 },
            { id: 'five_lessons', name: 'Fast Learner', description: 'Complete 5 lessons', icon: '📚', condition: completedCount >= 5 },
            { id: 'all_lessons', name: 'Scholar', description: 'Complete all lessons', icon: '🎓', condition: completedCount >= allLessonsTarget },
            { id: 'streak_3', name: 'On Fire', description: '3-day learning streak', icon: '🔥', condition: user.streak.current >= 3 },
            { id: 'streak_7', name: 'Dedicated', description: '7-day learning streak', icon: '💪', condition: user.streak.current >= 7 },
            { id: 'streak_30', name: 'Unstoppable', description: '30-day learning streak', icon: '🏆', condition: user.streak.current >= 30 },
            { id: 'xp_100', name: 'Centurion', description: 'Earn 100 XP', icon: '💯', condition: user.totalXP >= 100 },
            { id: 'xp_500', name: 'Expert', description: 'Earn 500 XP', icon: '⭐', condition: user.totalXP >= 500 },
            { id: 'quiz_master', name: 'Quiz Master', description: 'Score 100% on a quiz', icon: '🧠', condition: progressList.some((p) => p.quizScore === 100) }
        ];

        for (const badge of badgeDefs) {
            if (badge.condition && !earnedBadgeIds.includes(badge.id)) {
                newBadges.push({ id: badge.id, name: badge.name, description: badge.description, icon: badge.icon });
            }
        }

        if (newBadges.length > 0) {
            user.badges.push(...newBadges);
            user.totalXP += newBadges.length * 25;
            await user.save();
        }
        res.json({ newBadges, allBadges: user.badges, totalXP: user.totalXP });
    } catch (err) {
        logger.error('check_badges_error', { error: err.message });
        res.status(500).json({ error: 'Failed to check badges' });
    }
});

module.exports = router;
