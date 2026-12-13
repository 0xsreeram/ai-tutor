const BaseAgent = require('./baseAgent');

class QuizAgent extends BaseAgent {
    constructor() {
        super(`You are a quiz generator for programming education. Create engaging multiple-choice quizzes.

Always respond with valid JSON:
{
  "title": "Quiz title",
  "questions": [
    {
      "id": 1,
      "question": "The question text",
      "options": ["A) option", "B) option", "C) option", "D) option"],
      "correctAnswer": 0,
      "explanation": "Why this is correct"
    }
  ]
}

Make questions that test understanding, not just memorization. Include code snippets when relevant.`);
    }

    async generateQuiz(topic, difficulty = 'beginner', numQuestions = 5) {
        const prompt = `Create a ${difficulty} level quiz about "${topic}" with ${numQuestions} multiple-choice questions.
Return ONLY valid JSON. No extra text.`;
        const response = await super.generate(prompt);
        try {
            const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            return JSON.parse(cleaned);
        } catch {
            return {
                title: `${topic} Quiz`,
                questions: [{
                    id: 1,
                    question: `What is ${topic}?`,
                    options: ['A) Option 1', 'B) Option 2', 'C) Option 3', 'D) Option 4'],
                    correctAnswer: 0,
                    explanation: 'Please try generating the quiz again.'
                }]
            };
        }
    }

    evaluateAnswers(questions, userAnswers = []) {
        if (!Array.isArray(questions) || questions.length === 0) {
            return { score: 0, correct: 0, total: 0, results: [] };
        }
        let correct = 0;
        const results = questions.map((q, i) => {
            const isCorrect = userAnswers[i] === q.correctAnswer;
            if (isCorrect) correct++;
            return {
                questionId: q.id ?? i + 1,
                isCorrect,
                correctAnswer: q.correctAnswer,
                userAnswer: userAnswers[i],
                explanation: q.explanation
            };
        });
        return {
            score: Math.round((correct / questions.length) * 100),
            correct,
            total: questions.length,
            results
        };
    }
}

module.exports = QuizAgent;
