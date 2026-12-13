require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { apiLimiter, aiLimiter, authLimiter } = require('./middleware/rateLimiter');
const { logger, requestLogger } = require('./utils/logger');
const { recordHttpRequest, getMetricsSnapshot } = require('./utils/metrics');
const { getOrchestrator } = require('./agents/orchestrator');
const { docsRouter } = require('./docs/openapi');

// Import routes
const authRoutes = require('./routes/auth');
const lessonRoutes = require('./routes/lessons');
const codeRoutes = require('./routes/code');
const aiRoutes = require('./routes/ai');
const projectRoutes = require('./routes/projects');
const progressRoutes = require('./routes/progress');
const snippetRoutes = require('./routes/snippets');
const noteRoutes = require('./routes/notes');
const userRoutes = require('./routes/users');

function createApp() {
    const app = express();

    app.set('trust proxy', 1);

    // Security & middleware
    app.use(helmet());
    app.use(cors({
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        credentials: true
    }));
    app.use(express.json({ limit: '5mb' }));
    app.use(requestLogger);

    // HTTP metrics tracking
    app.use((req, res, next) => {
        res.on('finish', () => recordHttpRequest(res.statusCode));
        next();
    });

    // Rate limiting
    app.use('/api/', apiLimiter);
    app.use('/api/auth', authLimiter);
    app.use('/api/ai', aiLimiter);

    // OpenAPI documentation
    app.use('/api/docs', docsRouter);

    // Routes
    app.use('/api/auth', authRoutes);
    app.use('/api/lessons', lessonRoutes);
    app.use('/api/code', codeRoutes);
    app.use('/api/ai', aiRoutes);
    app.use('/api/projects', projectRoutes);
    app.use('/api/progress', progressRoutes);
    app.use('/api/snippets', snippetRoutes);
    app.use('/api/notes', noteRoutes);
    app.use('/api/users', userRoutes);

    // Health check & operational status
    app.get('/api/health', (req, res) => {
        const dbStates = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
        const dbState = dbStates[mongoose.connection.readyState] || 'unknown';
        const metrics = getMetricsSnapshot();

        res.json({
            status: 'ok',
            timestamp: new Date().toISOString(),
            database: dbState,
            aiMode: getOrchestrator().getAgent('tutor').hasLiveKey() ? 'live' : 'demo',
            uptimeSeconds: metrics.uptimeSeconds,
            metrics: {
                httpRequests: metrics.http.totalRequests,
                aiCalls: metrics.ai.totalCalls,
                aiAvgLatencyMs: metrics.ai.avgLatencyMs
            }
        });
    });

    // Error handler
    app.use((err, req, res, next) => {
        logger.error('unhandled_express_error', {
            requestId: req.requestId,
            error: err.message
        });
        if (res.headersSent) return next(err);
        res.status(err.status || 500).json({ error: 'Something went wrong!' });
    });

    return app;
}

async function start() {
    const PORT = process.env.PORT || 5001;
    await connectDB();
    const app = createApp();
    const server = app.listen(PORT, () => {
        logger.info('server_started', {
            port: PORT,
            apiUrl: `http://localhost:${PORT}/api`,
            docsUrl: `http://localhost:${PORT}/api/docs`
        });
    });

    const shutdown = async (signal) => {
        logger.info('server_shutting_down', { signal });
        server.close(async () => {
            await mongoose.connection.close().catch(() => {});
            process.exit(0);
        });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

    return server;
}

if (require.main === module) {
    start();
}

module.exports = { createApp, start };
