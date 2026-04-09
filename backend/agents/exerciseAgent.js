const BaseAgent = require('./baseAgent');

class ExerciseAgent extends BaseAgent {
    constructor() {
        super(`You are a programming exercise generator. Create engaging, practical coding exercises that help students learn by doing. 

Always respond with valid JSON in this exact format:
{
  "title": "Exercise title",
  "description": "Detailed description of what to build",
  "difficulty": "beginner|intermediate|advanced",
  "starterCode": "// Starting code template",
  "hints": ["Hint 1", "Hint 2"],
  "solution": "// Complete solution code",
  "testCriteria": "What the solution should accomplish"
}`);
    }

    async generate(topic, difficulty = 'beginner', language = 'javascript') {
        const prompt = `Create a ${difficulty} level coding exercise about "${topic}" in ${language}.
Return ONLY valid JSON with the structure specified in your instructions. No extra text.`;
        const response = await super.generate(prompt);
        try {
            const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            return JSON.parse(cleaned);
        } catch {
            return {
                title: `${topic} Exercise`,
                description: response,
                difficulty,
                starterCode: `// Write your ${topic} code here`,
                hints: ['Think about the core concept', 'Break it into smaller steps'],
                solution: '',
                testCriteria: 'Complete the exercise as described'
            };
        }
    }
}

module.exports = ExerciseAgent;
