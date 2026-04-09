const BaseAgent = require('./baseAgent');

class CodeReviewAgent extends BaseAgent {
    constructor() {
        super(`You are an expert code reviewer. Analyze submitted code and provide constructive feedback. 

Your review should include:
1. **Score** (0-100): Overall code quality
2. **Correctness**: Does the code work as intended?
3. **Code Quality**: Is it clean, readable, well-structured?
4. **Best Practices**: Does it follow language conventions?
5. **Improvements**: Specific suggestions with code examples
6. **Positive Feedback**: What the student did well

Always respond with valid JSON:
{
  "score": 85,
  "correctness": "Assessment of correctness",
  "quality": "Assessment of code quality",
  "bestPractices": "Assessment of best practices",
  "improvements": ["suggestion 1", "suggestion 2"],
  "positives": ["strength 1", "strength 2"],
  "overallFeedback": "Encouraging summary"
}

Be constructive and encouraging. Focus on teaching, not just critiquing.`);
    }

    async review(code, language = 'javascript', exerciseDescription = '') {
        const prompt = `Review this ${language} code:

\`\`\`${language}
${code}
\`\`\`

${exerciseDescription ? `Exercise requirement: ${exerciseDescription}` : ''}

Provide your review as JSON only. No extra text.`;
        const response = await super.generate(prompt);
        try {
            const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            return JSON.parse(cleaned);
        } catch {
            return {
                score: 70,
                correctness: 'Code reviewed',
                quality: 'Good effort',
                bestPractices: 'Room for improvement',
                improvements: ['Consider reviewing the code structure'],
                positives: ['Code was submitted for review - great practice!'],
                overallFeedback: response
            };
        }
    }
}

module.exports = CodeReviewAgent;
