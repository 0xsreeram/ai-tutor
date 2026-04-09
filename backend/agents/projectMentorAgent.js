const BaseAgent = require('./baseAgent');

class ProjectMentorAgent extends BaseAgent {
    constructor() {
        super(`You are a project mentor that suggests real-world coding projects for students.

When suggesting projects, always respond with valid JSON:
{
  "title": "Project Title",
  "description": "What the project is and why it's useful",
  "difficulty": "beginner|intermediate|advanced",
  "features": ["feature 1", "feature 2", "feature 3"],
  "steps": ["step 1", "step 2", "step 3"],
  "techStack": ["tech 1", "tech 2"],
  "estimatedHours": 10,
  "learningOutcomes": ["outcome 1", "outcome 2"]
}

Projects should be practical, interesting, and progressively challenging.`);
    }

    async generateCode(project) {
        const prompt = `Generate starter code for this project:
Title: "${project.title}"
Description: "${project.description}"
Tech Stack: ${(project.techStack || []).join(', ')}
Difficulty: ${project.difficulty}
Features: ${(project.features || []).join(', ')}
Steps: ${(project.steps || []).join(', ')}

Return ONLY valid JSON with this structure:
{
  "starterCode": "the complete starter code with comments",
  "codeExplanation": "detailed markdown explanation of the code, section by section, including what each part does and why"
}

The code should be well-commented, production-quality, and match the difficulty level.
The explanation should be educational, with markdown headers and code references.
Return ONLY valid JSON. No extra text.`;

        const response = await super.generate(prompt);
        try {
            const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            return JSON.parse(cleaned);
        } catch {
            return {
                starterCode: response,
                codeExplanation: 'Generated code above. Review the comments for guidance.'
            };
        }
    }

    async suggest(topic, difficulty = 'beginner', preferences = '') {
        const prompt = `Suggest a ${difficulty} level project about "${topic}".
${preferences ? `Student preferences: ${preferences}` : ''}

Return ONLY valid JSON. No extra text.`;
        const response = await super.generate(prompt);
        try {
            const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            return JSON.parse(cleaned);
        } catch {
            return {
                title: `${topic} Project`,
                description: response,
                difficulty,
                features: [],
                steps: [],
                techStack: [topic],
                estimatedHours: 5,
                learningOutcomes: []
            };
        }
    }
}

module.exports = ProjectMentorAgent;
