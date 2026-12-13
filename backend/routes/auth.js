const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { z, validate } = require('../middleware/validate');
const { logger } = require('../utils/logger');

const router = express.Router();

const registerSchema = z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80, 'Name must be at most 80 characters'),
    email: z.string().trim().email('Invalid email address').toLowerCase(),
    password: z.string().min(6, 'Password must be at least 6 characters').max(128, 'Password too long'),
    learningTrack: z.enum(['frontend', 'backend', 'fullstack']).optional().default('fullstack')
});

const loginSchema = z.object({
    email: z.string().trim().email('Invalid email address').toLowerCase(),
    password: z.string().min(1, 'Password is required')
});

function formatUserPayload(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        learningTrack: user.learningTrack,
        totalXP: user.totalXP || 0,
        createdAt: user.createdAt
    };
}

// POST /api/auth/register
router.post('/register', validate(registerSchema), async (req, res) => {
    try {
        const { name, email, password, learningTrack } = req.body;

        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ error: 'Email already registered' });

        const salt = await bcrypt.genSalt(12);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            learningTrack
        });

        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.status(201).json({
            token,
            user: formatUserPayload(user)
        });
    } catch (error) {
        logger.error('register_failed', { error: error.message });
        res.status(500).json({ error: 'Registration failed' });
    }
});

// POST /api/auth/login
router.post('/login', validate(loginSchema), async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({
            token,
            user: formatUserPayload(user)
        });
    } catch (error) {
        logger.error('login_failed', { error: error.message });
        res.status(500).json({ error: 'Login failed' });
    }
});

// GET /api/auth/me
router.get('/me', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (error) {
        logger.error('auth_me_failed', { error: error.message });
        res.status(500).json({ error: 'Failed to fetch user' });
    }
});

module.exports = router;
