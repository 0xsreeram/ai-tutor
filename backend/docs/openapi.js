const express = require('express');

const openApiSpec = {
    openapi: '3.0.3',
    info: {
        title: 'AI Agent Tutor API',
        version: '2.0.0',
        description: 'Full-stack AI-powered interactive coding platform with multi-agent orchestration, SSE streaming, sandboxed execution, and gamified progress tracking.'
    },
    servers: [
        { url: '/api', description: 'API Base Path' }
    ],
    components: {
        securitySchemes: {
            BearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT'
            }
        }
    },
    paths: {
        '/health': {
            get: {
                tags: ['Operations'],
                summary: 'Service health check with DB & AI telemetry',
                responses: { 200: { description: 'Service is healthy' } }
            }
        },
        '/auth/register': {
            post: {
                tags: ['Auth'],
                summary: 'Register a new user',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['name', 'email', 'password'],
                                properties: {
                                    name: { type: 'string' },
                                    email: { type: 'string', format: 'email' },
                                    password: { type: 'string', minLength: 6 },
                                    learningTrack: { type: 'string', enum: ['frontend', 'backend', 'fullstack'] }
                                }
                            }
                        }
                    }
                },
                responses: { 201: { description: 'User registered' }, 400: { description: 'Validation error' } }
            }
        },
        '/auth/login': {
            post: {
                tags: ['Auth'],
                summary: 'Authenticate and receive JWT token',
                responses: { 200: { description: 'Authenticated' }, 401: { description: 'Invalid credentials' } }
            }
        },
        '/auth/me': {
            get: {
                tags: ['Auth'],
                security: [{ BearerAuth: [] }],
                summary: 'Get current authenticated user profile',
                responses: { 200: { description: 'User profile' }, 401: { description: 'Unauthorized' } }
            }
        },
        '/lessons': {
            get: {
                tags: ['Curriculum'],
                summary: 'List lessons with optional topic, difficulty, q search, and pagination',
                parameters: [
                    { name: 'topic', in: 'query', schema: { type: 'string' } },
                    { name: 'difficulty', in: 'query', schema: { type: 'string' } },
                    { name: 'q', in: 'query', schema: { type: 'string' } },
                    { name: 'paginated', in: 'query', schema: { type: 'boolean' } }
                ],
                responses: { 200: { description: 'Lesson list' } }
            }
        },
        '/lessons/{id}': {
            get: {
                tags: ['Curriculum'],
                summary: 'Get lesson details and linked exercises',
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                responses: { 200: { description: 'Lesson and exercises' }, 400: { description: 'Invalid ID' }, 404: { description: 'Not found' } }
            }
        },
        '/ai/chat': {
            post: {
                tags: ['AI Agents'],
                security: [{ BearerAuth: [] }],
                summary: 'Multi-turn tutor chat completion',
                responses: { 200: { description: 'AI response' } }
            }
        },
        '/ai/chat/stream': {
            post: {
                tags: ['AI Agents'],
                security: [{ BearerAuth: [] }],
                summary: 'Real-time Server-Sent Events (SSE) streaming tutor chat',
                responses: { 200: { description: 'text/event-stream token stream' } }
            }
        },
        '/ai/explain': {
            post: {
                tags: ['AI Agents'],
                security: [{ BearerAuth: [] }],
                summary: 'Explain a programming concept (TTL cached)',
                responses: { 200: { description: 'Markdown explanation' } }
            }
        },
        '/ai/exercise': {
            post: {
                tags: ['AI Agents'],
                security: [{ BearerAuth: [] }],
                summary: 'Generate a practice coding exercise',
                responses: { 200: { description: 'Generated exercise JSON' } }
            }
        },
        '/ai/quiz': {
            post: {
                tags: ['AI Agents'],
                security: [{ BearerAuth: [] }],
                summary: 'Generate a multiple-choice quiz',
                responses: { 200: { description: 'Quiz JSON' } }
            }
        },
        '/ai/quiz/evaluate': {
            post: {
                tags: ['AI Agents'],
                security: [{ BearerAuth: [] }],
                summary: 'Grade quiz answers and return explanations',
                responses: { 200: { description: 'Evaluation results' } }
            }
        },
        '/ai/learning-plan': {
            post: {
                tags: ['AI Agents'],
                security: [{ BearerAuth: [] }],
                summary: 'Generate a personalized multi-week learning roadmap',
                responses: { 200: { description: 'Learning plan JSON' } }
            }
        },
        '/ai/lesson-flow': {
            post: {
                tags: ['AI Agents'],
                security: [{ BearerAuth: [] }],
                summary: 'Run parallel multi-agent pipeline (Tutor + Exercise + Quiz)',
                responses: { 200: { description: 'Combined lesson flow' } }
            }
        },
        '/ai/metrics': {
            get: {
                tags: ['Operations'],
                security: [{ BearerAuth: [] }],
                summary: 'Inspect AI agent latency, cache hits, and fallback telemetry',
                responses: { 200: { description: 'AI metrics snapshot' } }
            }
        },
        '/code/submit': {
            post: {
                tags: ['Code'],
                security: [{ BearerAuth: [] }],
                summary: 'Submit code for AI code review and XP award',
                responses: { 200: { description: 'Review & submission record' } }
            }
        },
        '/code/debug': {
            post: {
                tags: ['Code'],
                security: [{ BearerAuth: [] }],
                summary: 'Debug code with AI Debugging Agent',
                responses: { 200: { description: 'Debugging analysis' } }
            }
        },
        '/code/submissions': {
            get: {
                tags: ['Code'],
                security: [{ BearerAuth: [] }],
                summary: 'Get user submission history',
                responses: { 200: { description: 'Recent submissions' } }
            }
        },
        '/progress': {
            get: {
                tags: ['Progress & Gamification'],
                security: [{ BearerAuth: [] }],
                summary: 'Get user learning progress and aggregate stats',
                responses: { 200: { description: 'Progress and stats' } }
            }
        },
        '/progress/update': {
            post: {
                tags: ['Progress & Gamification'],
                security: [{ BearerAuth: [] }],
                summary: 'Update lesson status, quiz score, or study time and award XP',
                responses: { 200: { description: 'Updated progress with XP awarded' } }
            }
        },
        '/projects': {
            get: {
                tags: ['Projects'],
                summary: 'List curriculum and AI-generated projects',
                responses: { 200: { description: 'Projects list' } }
            }
        },
        '/projects/suggest': {
            post: {
                tags: ['Projects'],
                security: [{ BearerAuth: [] }],
                summary: 'Generate a personalized project idea via Project Mentor Agent',
                responses: { 200: { description: 'Saved project suggestion' } }
            }
        },
        '/projects/{id}/starter-code': {
            post: {
                tags: ['Projects'],
                security: [{ BearerAuth: [] }],
                summary: 'Generate starter code scaffold for a project',
                responses: { 200: { description: 'Starter code & architecture guide' } }
            }
        },
        '/notes': {
            get: { tags: ['Notes'], security: [{ BearerAuth: [] }], summary: 'List user notes', responses: { 200: { description: 'Notes list' } } },
            post: { tags: ['Notes'], security: [{ BearerAuth: [] }], summary: 'Create a note', responses: { 201: { description: 'Note created' } } }
        },
        '/snippets': {
            get: { tags: ['Snippets'], security: [{ BearerAuth: [] }], summary: 'List user snippets', responses: { 200: { description: 'Snippets list' } } },
            post: { tags: ['Snippets'], security: [{ BearerAuth: [] }], summary: 'Save a snippet', responses: { 201: { description: 'Snippet created' } } }
        },
        '/snippets/public': {
            get: { tags: ['Snippets'], summary: 'List public community snippets', responses: { 200: { description: 'Public snippets' } } }
        },
        '/users/profile': {
            get: { tags: ['Users'], security: [{ BearerAuth: [] }], summary: 'Get profile', responses: { 200: { description: 'User profile' } } },
            put: { tags: ['Users'], security: [{ BearerAuth: [] }], summary: 'Update profile', responses: { 200: { description: 'Updated profile' } } }
        },
        '/users/preferences': {
            put: { tags: ['Users'], security: [{ BearerAuth: [] }], summary: 'Update user preferences safely', responses: { 200: { description: 'Updated preferences' } } }
        },
        '/users/bookmarks/{lessonId}': {
            post: { tags: ['Users'], security: [{ BearerAuth: [] }], summary: 'Toggle lesson bookmark', responses: { 200: { description: 'Updated bookmarks' } } }
        },
        '/users/leaderboard': {
            get: { tags: ['Progress & Gamification'], security: [{ BearerAuth: [] }], summary: 'Get XP leaderboard', responses: { 200: { description: 'Leaderboard rankings' } } }
        },
        '/users/check-badges': {
            post: { tags: ['Progress & Gamification'], security: [{ BearerAuth: [] }], summary: 'Evaluate and award achievement badges', responses: { 200: { description: 'Newly earned badges' } } }
        }
    }
};

const docsRouter = express.Router();

docsRouter.get('/openapi.json', (req, res) => {
    res.json(openApiSpec);
});

docsRouter.get('/', (req, res) => {
    res.setHeader('Content-Security-Policy', "default-src 'self' https://unpkg.com; style-src 'self' 'unsafe-inline' https://unpkg.com; script-src 'self' 'unsafe-inline' https://unpkg.com; img-src 'self' data:;");
    res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>AI Agent Tutor — API Documentation</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.onload = () => {
      SwaggerUIBundle({ url: '/api/docs/openapi.json', dom_id: '#swagger-ui' });
    };
  </script>
</body>
</html>`);
});

module.exports = { openApiSpec, docsRouter };
