const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'google/gemini-2.0-flash-001';

class BaseAgent {
    constructor(systemPrompt) {
        this.systemPrompt = systemPrompt;
        this.apiKey = process.env.OPENROUTER_API_KEY;
    }

    async _callAPI(messages) {
        const res = await fetch(OPENROUTER_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'http://localhost:5173',
                'X-Title': 'AI Tutor'
            },
            body: JSON.stringify({ model: MODEL, messages })
        });

        if (!res.ok) {
            const err = await res.text();
            console.error(`OpenRouter API error: ${res.status} ${err}`);
            throw new Error('AI generation failed. Please try again.');
        }

        const data = await res.json();
        return data.choices[0].message.content;
    }

    async generate(prompt) {
        try {
            const messages = [
                { role: 'system', content: this.systemPrompt },
                { role: 'user', content: prompt }
            ];
            return await this._callAPI(messages);
        } catch (error) {
            console.error(`Agent error: ${error.message}`);
            throw new Error('AI generation failed. Please try again.');
        }
    }

    async chat(history, message) {
        try {
            // Convert Gemini-style history [{role, parts}] to OpenAI-style [{role, content}]
            const messages = [{ role: 'system', content: this.systemPrompt }];
            if (history && history.length) {
                for (const entry of history) {
                    messages.push({
                        role: entry.role === 'model' ? 'assistant' : entry.role,
                        content: Array.isArray(entry.parts)
                            ? entry.parts.map(p => p.text || p).join('')
                            : entry.parts
                    });
                }
            }
            messages.push({ role: 'user', content: message });
            return await this._callAPI(messages);
        } catch (error) {
            console.error(`Chat error: ${error.message}`);
            throw new Error('AI chat failed. Please try again.');
        }
    }
}

module.exports = BaseAgent;
