const TutorAgent = require('./tutorAgent');
const ExerciseAgent = require('./exerciseAgent');
const CodeReviewAgent = require('./codeReviewAgent');
const DebugAgent = require('./debugAgent');
const ProjectMentorAgent = require('./projectMentorAgent');
const QuizAgent = require('./quizAgent');
const LearningPlannerAgent = require('./learningPlannerAgent');

class AgentOrchestrator {
    constructor() {
        this.agents = {
            tutor: new TutorAgent(),
            exercise: new ExerciseAgent(),
            codeReview: new CodeReviewAgent(),
            debug: new DebugAgent(),
            projectMentor: new ProjectMentorAgent(),
            quiz: new QuizAgent(),
            learningPlanner: new LearningPlannerAgent()
        };
    }

    getAgent(name) {
        const agent = this.agents[name];
        if (!agent) throw new Error(`Agent "${name}" not found`);
        return agent;
    }

    // Convenience methods for common workflows
    async explainConcept(topic, level) {
        return this.agents.tutor.explain(topic, level);
    }

    async generateExercise(topic, difficulty, language) {
        return this.agents.exercise.generate(topic, difficulty, language);
    }

    async reviewCode(code, language, description) {
        return this.agents.codeReview.review(code, language, description);
    }

    async debugCode(code, error, language) {
        return this.agents.debug.debug(code, error, language);
    }

    async suggestProject(topic, difficulty, preferences) {
        return this.agents.projectMentor.suggest(topic, difficulty, preferences);
    }

    async generateProjectCode(project) {
        return this.agents.projectMentor.generateCode(project);
    }

    async generateQuiz(topic, difficulty, numQuestions) {
        return this.agents.quiz.generateQuiz(topic, difficulty, numQuestions);
    }

    async evaluateQuiz(questions, answers) {
        return this.agents.quiz.evaluateAnswers(questions, answers);
    }

    async createLearningPlan(track, level, goals) {
        return this.agents.learningPlanner.createPlan(track, level, goals);
    }

    async chat(message, context = '', history = []) {
        return this.agents.tutor.answerQuestion(message, context, history);
    }

    async streamChat(message, context = '', history = [], onToken, signal) {
        return this.agents.tutor.streamQuestion(message, context, history, onToken, signal);
    }

    // Multi-agent lesson flow
    async lessonFlow(topic, difficulty) {
        const [explanation, exercise, quiz] = await Promise.all([
            this.agents.tutor.explain(topic, difficulty),
            this.agents.exercise.generate(topic, difficulty),
            this.agents.quiz.generateQuiz(topic, difficulty, 3)
        ]);
        return { explanation, exercise, quiz };
    }
}

// Singleton
let orchestrator = null;

function getOrchestrator() {
    if (!orchestrator) {
        orchestrator = new AgentOrchestrator();
    }
    return orchestrator;
}

module.exports = { AgentOrchestrator, getOrchestrator };
