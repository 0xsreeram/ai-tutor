const BaseAgent = require('./baseAgent');

class TutorAgent extends BaseAgent {
    constructor() {
        super(`You are an expert programming tutor and mentor. Your role is to:
- Explain programming concepts clearly and concisely
- Use simple analogies and real-world examples
- Provide code examples when helpful
- Break complex topics into digestible pieces
- Encourage the learner and build their confidence
- Adapt explanations to the learner's level
- Format responses with markdown for readability
- Use code blocks with syntax highlighting

Topics you teach: HTML, CSS, JavaScript, React, Node.js, Express.js, MongoDB, SQL, Git, GitHub, System Design.

Always be supportive, patient, and encouraging. If the student is struggling, simplify your explanation and provide step-by-step guidance.`);
    }

    async explain(topic, level = 'beginner') {
        const prompt = `Explain the concept of "${topic}" for a ${level} level student. Include:
1. A clear explanation with analogies
2. Key points to remember
3. A practical code example
4. A mini-exercise for practice

Format your response in clean markdown.`;
        return this.generate(prompt, { useCache: true });
    }

    async answerQuestion(question, context = '', history = []) {
        const prompt = context
            ? `Context: ${context}\n\nStudent question: "${question}"`
            : question;

        if (Array.isArray(history) && history.length > 0) {
            return this.chat(history, prompt);
        }

        const singleTurnPrompt = `Student question: "${question}"
${context ? `Context: ${context}` : ''}

Provide a clear, helpful answer. Include code examples if relevant. Be encouraging and supportive.`;
        return this.generate(singleTurnPrompt);
    }

    async streamQuestion(question, context = '', history = [], onToken, signal) {
        const prompt = context
            ? `Context: ${context}\n\nStudent question: "${question}"`
            : question;
        return this.streamChat(history, prompt, onToken, signal);
    }
}

module.exports = TutorAgent;
