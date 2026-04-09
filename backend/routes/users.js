const router = require('express').Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// Get user profile & settings
router.get('/profile', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        res.json(user);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Update profile
router.put('/profile', auth, async (req, res) => {
    try {
        const { name, bio, avatar, learningTrack } = req.body;
        const user = await User.findByIdAndUpdate(req.userId, { name, bio, avatar, learningTrack }, { new: true }).select('-password');
        res.json(user);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Update preferences
router.put('/preferences', auth, async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(req.userId, { preferences: req.body }, { new: true }).select('-password');
        res.json(user);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Toggle bookmark
router.post('/bookmarks/:lessonId', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        const idx = user.bookmarks.indexOf(req.params.lessonId);
        if (idx >= 0) user.bookmarks.splice(idx, 1);
        else user.bookmarks.push(req.params.lessonId);
        await user.save();
        res.json({ bookmarks: user.bookmarks });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get bookmarks
router.get('/bookmarks', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId).populate('bookmarks');
        res.json(user.bookmarks);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get badges
router.get('/badges', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        res.json({ badges: user.badges, totalXP: user.totalXP });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Update streak (call on login/daily activity)
router.post('/streak', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        const today = new Date().toDateString();
        const lastActive = user.streak.lastActiveDate ? new Date(user.streak.lastActiveDate).toDateString() : null;

        if (lastActive !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            if (lastActive === yesterday.toDateString()) {
                user.streak.current += 1;
            } else if (lastActive !== today) {
                user.streak.current = 1;
            }
            user.streak.longest = Math.max(user.streak.longest, user.streak.current);
            user.streak.lastActiveDate = new Date();
            await user.save();
        }
        res.json(user.streak);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Mark onboarding complete
router.post('/onboarding', auth, async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.userId, { onboardingCompleted: true });
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Leaderboard
router.get('/leaderboard', auth, async (req, res) => {
    try {
        const users = await User.find({ 'preferences.showOnLeaderboard': true })
            .select('name avatar totalXP streak badges')
            .sort({ totalXP: -1 })
            .limit(50);
        res.json(users);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Check and award badges
router.post('/check-badges', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        const Progress = require('../models/Progress');
        const progressList = await Progress.find({ userId: req.userId });
        const completedCount = progressList.filter(p => p.status === 'completed').length;
        const earnedBadgeIds = user.badges.map(b => b.id);
        const newBadges = [];

        const badgeDefs = [
            { id: 'first_lesson', name: 'First Step', description: 'Complete your first lesson', icon: '🎯', condition: completedCount >= 1 },
            { id: 'five_lessons', name: 'Fast Learner', description: 'Complete 5 lessons', icon: '📚', condition: completedCount >= 5 },
            { id: 'all_lessons', name: 'Scholar', description: 'Complete all lessons', icon: '🎓', condition: completedCount >= 9 },
            { id: 'streak_3', name: 'On Fire', description: '3-day learning streak', icon: '🔥', condition: user.streak.current >= 3 },
            { id: 'streak_7', name: 'Dedicated', description: '7-day learning streak', icon: '💪', condition: user.streak.current >= 7 },
            { id: 'streak_30', name: 'Unstoppable', description: '30-day learning streak', icon: '🏆', condition: user.streak.current >= 30 },
            { id: 'xp_100', name: 'Centurion', description: 'Earn 100 XP', icon: '💯', condition: user.totalXP >= 100 },
            { id: 'xp_500', name: 'Expert', description: 'Earn 500 XP', icon: '⭐', condition: user.totalXP >= 500 },
            { id: 'quiz_master', name: 'Quiz Master', description: 'Score 100% on a quiz', icon: '🧠', condition: progressList.some(p => p.quizScore === 100) }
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
    } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
