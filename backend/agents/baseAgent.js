const { logger } = require('../utils/logger');
const { recordAiCall } = require('../utils/metrics');

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const DEFAULT_MODEL = process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-001';
const DEFAULT_TIMEOUT_MS = 30000;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_CACHE_ENTRIES = 100;

const responseCache = new Map();

function isConfiguredApiKey(key) {
    return Boolean(key && key !== 'your-openrouter-api-key-here' && !key.startsWith('your-'));
}

function getCachedResponse(key) {
    const entry = responseCache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
        responseCache.delete(key);
        return null;
    }
    return entry.value;
}

function setCachedResponse(key, value) {
    if (responseCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = responseCache.keys().next().value;
        if (oldestKey) responseCache.delete(oldestKey);
    }
    responseCache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

function clearResponseCache() {
    responseCache.clear();
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

class BaseAgent {
    constructor(systemPrompt, options = {}) {
        this.systemPrompt = systemPrompt;
        this.model = options.model || DEFAULT_MODEL;
        this.timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;
        this.agentName = this.constructor.name;
    }

    getApiKey() {
        return process.env.OPENROUTER_API_KEY;
    }

    hasLiveKey() {
        return isConfiguredApiKey(this.getApiKey());
    }

    _buildMessages(history = [], userMessage) {
        const messages = [{ role: 'system', content: this.systemPrompt }];
        if (Array.isArray(history)) {
            for (const entry of history.slice(-12)) {
                if (!entry || !entry.role) continue;
                const role = entry.role === 'model' ? 'assistant' : entry.role;
                if (role !== 'user' && role !== 'assistant') continue;
                const content = Array.isArray(entry.parts)
                    ? entry.parts.map((p) => p?.text || p).join('')
                    : String(entry.content ?? entry.parts ?? '');
                if (content.trim()) {
                    messages.push({ role, content });
                }
            }
        }
        messages.push({ role: 'user', content: userMessage });
        return messages;
    }

    _buildFallbackResponse(prompt) {
        const preview = String(prompt).slice(0, 140).replace(/\s+/g, ' ').trim();
        return `### Demo Mode Response\n\n> **Note:** \`OPENROUTER_API_KEY\` is not configured with a live key in \`backend/.env\`, so you are seeing a local fallback response.\n\n**Your request:** ${preview}\n\n#### Key Guidance\n- Break the problem down into small, testable steps.\n- Check inputs, edge cases, and console/network output as you iterate.\n- Add a valid \`OPENROUTER_API_KEY\` in \`backend/.env\` to enable live \`${this.model}\` responses.`;
    }

    async _fetchWithRetry(body, retries = 2) {
        const apiKey = this.getApiKey();
        let lastError = null;

        for (let attempt = 0; attempt <= retries; attempt++) {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), this.timeoutMs);

            try {
                const res = await fetch(OPENROUTER_URL, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${apiKey}`,
                        'Content-Type': 'application/json',
                        'HTTP-Referer': process.env.CLIENT_URL || 'http://localhost:5173',
                        'X-Title': 'AI Tutor'
                    },
                    body: JSON.stringify(body),
                    signal: controller.signal
                });

                clearTimeout(timer);

                if (res.ok) {
                    return res;
                }

                const errText = await res.text();
                const isRetryable = res.status === 429 || res.status >= 500;
                lastError = new Error(`OpenRouter API error: ${res.status} ${errText}`);

                if (!isRetryable || attempt === retries) {
                    throw lastError;
                }

                await sleep(300 * Math.pow(2, attempt));
            } catch (err) {
                clearTimeout(timer);
                lastError = err;
                if (attempt === retries) throw lastError;
                await sleep(300 * Math.pow(2, attempt));
            }
        }

        throw lastError;
    }

    async _callAPI(messages) {
        const res = await this._fetchWithRetry({ model: this.model, messages });
        const data = await res.json();
        const content = data?.choices?.[0]?.message?.content;
        if (!content) {
            throw new Error('Empty AI completion response');
        }
        return content;
    }

    async generate(prompt, options = {}) {
        const startedAt = Date.now();
        const cacheKey = options.useCache ? `${this.agentName}:${this.model}:${prompt}` : null;

        if (cacheKey) {
            const cached = getCachedResponse(cacheKey);
            if (cached !== null) {
                recordAiCall({ agent: this.agentName, durationMs: Date.now() - startedAt, cached: true });
                return cached;
            }
        }

        if (!this.hasLiveKey()) {
            const fallback = this._buildFallbackResponse(prompt);
            recordAiCall({ agent: this.agentName, durationMs: Date.now() - startedAt, fallback: true });
            return fallback;
        }

        try {
            const messages = [{ role: 'system', content: this.systemPrompt }, { role: 'user', content: prompt }];
            const result = await this._callAPI(messages);
            if (cacheKey) setCachedResponse(cacheKey, result);
            recordAiCall({ agent: this.agentName, durationMs: Date.now() - startedAt });
            return result;
        } catch (error) {
            logger.error('ai_generate_failed', { agent: this.agentName, error: error.message });
            if (options.fallbackOnError !== false) {
                recordAiCall({ agent: this.agentName, durationMs: Date.now() - startedAt, fallback: true, failed: true });
                return this._buildFallbackResponse(prompt);
            }
            recordAiCall({ agent: this.agentName, durationMs: Date.now() - startedAt, failed: true });
            throw new Error('AI generation failed. Please try again.');
        }
    }

    async chat(history, message) {
        const startedAt = Date.now();

        if (!this.hasLiveKey()) {
            const fallback = this._buildFallbackResponse(message);
            recordAiCall({ agent: this.agentName, durationMs: Date.now() - startedAt, fallback: true });
            return fallback;
        }

        try {
            const messages = this._buildMessages(history, message);
            const result = await this._callAPI(messages);
            recordAiCall({ agent: this.agentName, durationMs: Date.now() - startedAt });
            return result;
        } catch (error) {
            logger.error('ai_chat_failed', { agent: this.agentName, error: error.message });
            recordAiCall({ agent: this.agentName, durationMs: Date.now() - startedAt, fallback: true, failed: true });
            return this._buildFallbackResponse(message);
        }
    }

    async streamChat(history, message, onToken, signal) {
        const startedAt = Date.now();

        const emitFallbackStream = async () => {
            const fallback = this._buildFallbackResponse(message);
            const words = fallback.split(/(\s+)/);
            for (const token of words) {
                if (signal?.aborted) break;
                onToken(token);
                await sleep(12);
            }
            recordAiCall({ agent: this.agentName, durationMs: Date.now() - startedAt, fallback: true, streamed: true });
            return { content: fallback, mode: 'demo' };
        };

        if (!this.hasLiveKey()) {
            return emitFallbackStream();
        }

        try {
            const messages = this._buildMessages(history, message);
            const res = await fetch(OPENROUTER_URL, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.getApiKey()}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': process.env.CLIENT_URL || 'http://localhost:5173',
                    'X-Title': 'AI Tutor'
                },
                body: JSON.stringify({ model: this.model, messages, stream: true }),
                signal
            });

            if (!res.ok || !res.body) {
                const errText = await res.text().catch(() => '');
                throw new Error(`OpenRouter stream error: ${res.status} ${errText}`);
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
            let fullContent = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';

                for (const line of lines) {
                    const trimmed = line.trim();
                    if (!trimmed.startsWith('data:')) continue;
                    const payload = trimmed.slice(5).trim();
                    if (payload === '[DONE]') continue;
                    try {
                        const parsed = JSON.parse(payload);
                        const delta = parsed?.choices?.[0]?.delta?.content;
                        if (delta) {
                            fullContent += delta;
                            onToken(delta);
                        }
                    } catch {
                        // Ignore partial/keep-alive SSE frames
                    }
                }
            }

            recordAiCall({ agent: this.agentName, durationMs: Date.now() - startedAt, streamed: true });
            return { content: fullContent, mode: 'live' };
        } catch (error) {
            if (signal?.aborted) {
                return { content: '', mode: 'aborted' };
            }
            logger.error('ai_stream_failed', { agent: this.agentName, error: error.message });
            return emitFallbackStream();
        }
    }
}

BaseAgent.clearResponseCache = clearResponseCache;
BaseAgent.isConfiguredApiKey = isConfiguredApiKey;

module.exports = BaseAgent;
