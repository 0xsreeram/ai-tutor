const BaseAgent = require('./baseAgent');

class LearningPlannerAgent extends BaseAgent {
    constructor() {
        super(`You are a personalized learning path planner for programming education.

Create customized learning roadmaps based on the student's goals, current level, and chosen track.

Available tracks: Frontend Developer, Backend Developer, Full-Stack Developer

Topics available: HTML, CSS, JavaScript, React, Node.js, Express.js, Databases (MongoDB/SQL), Git & GitHub, System Design

Respond with valid JSON:
{
  "track": "chosen track",
  "totalWeeks": 12,
  "phases": [
    {
      "phase": 1,
      "title": "Phase title",
      "weeks": "1-3",
      "topics": ["topic 1", "topic 2"],
      "goals": ["goal 1", "goal 2"],
      "projects": ["mini project idea"]
    }
  ],
  "tips": ["tip 1", "tip 2"]
}`);
    }

    async createPlan(track, currentLevel = 'beginner', goals = '') {
        const prompt = `Create a personalized learning roadmap for a ${currentLevel} student who wants to become a ${track} developer.
${goals ? `Their goals: ${goals}` : ''}

Return ONLY valid JSON. No extra text.`;
        const response = await super.generate(prompt);
        try {
            const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            return JSON.parse(cleaned);
        } catch {
            return {
                track,
                totalWeeks: 12,
                phases: [{ phase: 1, title: 'Getting Started', weeks: '1-4', topics: ['HTML', 'CSS'], goals: ['Build your first webpage'], projects: ['Personal portfolio'] }],
                tips: ['Practice daily', 'Build projects']
            };
        }
    }
}

module.exports = LearningPlannerAgent;
