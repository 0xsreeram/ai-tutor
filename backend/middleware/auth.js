const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
    try {
        const header = req.header('Authorization');
        if (!header) return res.status(401).json({ error: 'No token provided' });

        const token = header.replace('Bearer ', '');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid or expired token' });
    }
};

module.exports = auth;
