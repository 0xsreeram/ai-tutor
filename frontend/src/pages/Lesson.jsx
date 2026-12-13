import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/client';
import MarkdownRenderer from '../components/MarkdownRenderer';
import { useToast } from '../context/ToastContext';
import { BookOpen, ChevronLeft, Code2, Sparkles, CheckCircle2, Loader2, Bookmark, BrainCircuit } from 'lucide-react';

export default function Lesson() {
    const { id } = useParams();
    const toast = useToast();
    const [lesson, setLesson] = useState(null);
    const [exercises, setExercises] = useState([]);
    const [loadedId, setLoadedId] = useState(null);
    const [completing, setCompleting] = useState(false);
    const [completed, setCompleted] = useState(false);
    const [bookmarked, setBookmarked] = useState(false);

    // Interactive AI Quiz state
    const [quiz, setQuiz] = useState(null);
    const [quizLoading, setQuizLoading] = useState(false);
    const [answers, setAnswers] = useState([]);
    const [quizResults, setQuizResults] = useState(null);

    const loading = loadedId !== id;

    useEffect(() => {
        let active = true;
        Promise.all([
            API.get(`/lessons/${id}`),
            API.get('/users/bookmarks').catch(() => ({ data: [] })),
            API.get('/progress').catch(() => ({ data: { progress: [] } }))
        ])
            .then(([lessonRes, bookmarksRes, progressRes]) => {
                if (!active) return;
                setLesson(lessonRes.data.lesson);
                setExercises(lessonRes.data.exercises || []);
                const bookmarkIds = (bookmarksRes.data || []).map((b) => b._id || b);
                setBookmarked(bookmarkIds.includes(id));
                const prog = (progressRes.data.progress || []).find(
                    (p) => (p.lessonId?._id || p.lessonId) === id
                );
                setCompleted(prog?.status === 'completed');
            })
            .catch(() => { })
            .finally(() => {
                if (active) setLoadedId(id);
            });
        return () => { active = false; };
    }, [id]);

    const markComplete = async () => {
        setCompleting(true);
        try {
            const { data } = await API.post('/progress/update', { lessonId: id, status: 'completed' });
            setCompleted(true);
            toast.success(data.xpAwarded > 0 ? `Lesson completed! +${data.xpAwarded} XP` : 'Lesson marked complete!');
        } catch {
            toast.error('Failed to update lesson progress');
        }
        setCompleting(false);
    };

    const toggleBookmark = async () => {
        try {
            const { data } = await API.post(`/users/bookmarks/${id}`);
            setBookmarked(data.bookmarked);
            toast.success(data.bookmarked ? 'Lesson bookmarked!' : 'Removed from bookmarks');
        } catch {
            toast.error('Failed to update bookmark');
        }
    };

    const generateQuiz = async () => {
        if (!lesson) return;
        setQuizLoading(true);
        setQuizResults(null);
        try {
            const { data } = await API.post('/ai/quiz', {
                topic: lesson.title,
                difficulty: lesson.difficulty || 'beginner',
                numQuestions: 3
            });
            setQuiz(data.quiz);
            setAnswers(new Array(data.quiz?.questions?.length || 0).fill(null));
        } catch {
            toast.error('Failed to generate quiz');
        }
        setQuizLoading(false);
    };

    const submitQuiz = async () => {
        if (!quiz?.questions?.length) return;
        setQuizLoading(true);
        try {
            const { data } = await API.post('/ai/quiz/evaluate', {
                questions: quiz.questions,
                answers
            });
            setQuizResults(data.results);
            const progRes = await API.post('/progress/update', {
                lessonId: id,
                quizScore: data.results.score
            });
            const xpMsg = progRes.data?.xpAwarded ? ` (+${progRes.data.xpAwarded} XP)` : '';
            toast.success(`Quiz scored ${data.results.score}%${xpMsg}`);
        } catch {
            toast.error('Failed to grade quiz');
        }
        setQuizLoading(false);
    };

    if (loading) return <div className="min-h-screen pt-6 flex items-center justify-center"><Loader2 className="animate-spin" size={32} style={{ color: 'var(--color-primary)' }} /></div>;
    if (!lesson) return <div className="min-h-screen pt-6 flex items-center justify-center" style={{ color: 'var(--color-text-dim)' }}>Lesson not found</div>;

    return (
        <div className="min-h-screen pb-10 px-4 sm:px-6 pt-6">
            <div className="max-w-4xl mx-auto">
                <Link to="/modules" className="flex items-center gap-2 text-sm mb-6 transition-colors hover:text-cyan-400" style={{ color: 'var(--color-text-dim)' }}>
                    <ChevronLeft size={16} /> Back to Modules
                </Link>

                <div className="bento-card p-5 sm:p-7 mb-6">
                    <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2 text-sm mb-2" style={{ color: 'var(--color-text-dim)' }}>
                                <BookOpen size={14} /> {lesson.topic.toUpperCase()} • {lesson.difficulty} • {lesson.estimatedMinutes} min
                            </div>
                            <h1 className="text-xl sm:text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>{lesson.title}</h1>
                            <p className="mt-2" style={{ color: 'var(--color-text-muted)' }}>{lesson.description}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <button
                                onClick={toggleBookmark}
                                className="btn-secondary py-2.5 px-3.5 text-sm"
                                title={bookmarked ? 'Remove bookmark' : 'Bookmark lesson'}
                            >
                                <Bookmark size={16} className={bookmarked ? 'fill-amber-400 text-amber-400' : ''} />
                            </button>
                            <button onClick={markComplete} disabled={completing} className="btn-primary py-2.5 px-5 text-sm">
                                {completing ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                                {completed ? 'Completed' : 'Mark Complete'}
                            </button>
                        </div>
                    </div>
                    {lesson.objectives?.length > 0 && (
                        <div className="mt-5 pt-5" style={{ borderTop: '1px solid var(--color-border)' }}>
                            <h3 className="text-sm font-semibold font-display mb-2" style={{ color: 'var(--color-primary-light)' }}>Learning Objectives</h3>
                            <ul className="space-y-1.5">
                                {lesson.objectives.map((obj, i) => (
                                    <li key={i} className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-text-muted)' }}>
                                        <Sparkles size={12} className="text-amber-400 flex-shrink-0" /> {obj}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                <div className="bento-card p-5 sm:p-7 mb-6">
                    <MarkdownRenderer content={lesson.content} />
                </div>

                {lesson.codeExamples?.length > 0 && (
                    <div className="bento-card p-5 sm:p-7 mb-6">
                        <h2 className="text-lg font-semibold font-display mb-4 flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                            <Code2 size={20} style={{ color: 'var(--color-secondary)' }} /> Code Examples
                        </h2>
                        <div className="space-y-4">
                            {lesson.codeExamples.map((ex, i) => (
                                <div key={i}>
                                    <h3 className="text-sm font-medium mb-2 font-display" style={{ color: 'var(--color-text-muted)' }}>{ex.title}</h3>
                                    <pre className="rounded-2xl p-4 overflow-x-auto" style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                                        <code className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{ex.code}</code>
                                    </pre>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {exercises.length > 0 && (
                    <div className="bento-card p-5 sm:p-7 mb-6">
                        <h2 className="text-lg font-semibold font-display mb-4 flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                            <Sparkles size={20} className="text-amber-400" /> Practice Exercises
                        </h2>
                        <div className="space-y-3">
                            {exercises.map((ex) => (
                                <div key={ex._id} className="p-4 rounded-xl transition-colors" style={{ background: 'var(--color-surface-light)', border: '1px solid var(--color-border)' }}>
                                    <h3 className="font-medium font-display" style={{ color: 'var(--color-text-secondary)' }}>{ex.title}</h3>
                                    <p className="text-sm mt-1" style={{ color: 'var(--color-text-dim)' }}>{ex.description}</p>
                                    <Link
                                        to="/editor"
                                        state={{
                                            starterCode: ex.starterCode,
                                            language: ex.language === 'jsx' ? 'javascript' : ex.language || 'javascript',
                                            exerciseId: ex._id,
                                            exerciseTitle: ex.title,
                                            exerciseDescription: ex.description
                                        }}
                                        className="inline-flex items-center gap-2 text-sm mt-2 transition-colors hover:text-cyan-300"
                                        style={{ color: 'var(--color-primary-light)' }}
                                    >
                                        <Code2 size={14} /> Open in Editor
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Interactive AI Knowledge Check */}
                <div className="bento-card p-5 sm:p-7">
                    <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
                        <h2 className="text-lg font-semibold font-display flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                            <BrainCircuit size={20} style={{ color: 'var(--color-primary-light)' }} /> AI Knowledge Check
                        </h2>
                        <button onClick={generateQuiz} disabled={quizLoading} className="btn-secondary py-2 px-4 text-sm">
                            {quizLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                            {quiz ? 'Regenerate Quiz' : 'Generate Lesson Quiz'}
                        </button>
                    </div>

                    {quiz?.questions?.length > 0 && (
                        <div className="space-y-5">
                            {quiz.questions.map((q, qIdx) => (
                                <div key={q.id || qIdx} className="p-4 rounded-xl" style={{ background: 'var(--color-surface-light)', border: '1px solid var(--color-border)' }}>
                                    <p className="font-medium text-sm mb-3" style={{ color: 'var(--color-text)' }}>
                                        {qIdx + 1}. {q.question}
                                    </p>
                                    <div className="space-y-2">
                                        {q.options?.map((opt, oIdx) => {
                                            const selected = answers[qIdx] === oIdx;
                                            const evalItem = quizResults?.results?.[qIdx];
                                            const isCorrectOpt = evalItem && evalItem.correctAnswer === oIdx;
                                            const isWrongSelected = evalItem && selected && !evalItem.isCorrect;

                                            return (
                                                <button
                                                    key={oIdx}
                                                    type="button"
                                                    disabled={Boolean(quizResults)}
                                                    onClick={() => setAnswers((prev) => prev.map((a, i) => (i === qIdx ? oIdx : a)))}
                                                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm transition-all border ${
                                                        isCorrectOpt
                                                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                                            : isWrongSelected
                                                                ? 'bg-red-500/15 border-red-500/40 text-red-300'
                                                                : selected
                                                                    ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-200'
                                                                    : 'border-transparent hover:border-white/10'
                                                    }`}
                                                    style={!selected && !isCorrectOpt && !isWrongSelected ? { background: 'var(--color-bg)', color: 'var(--color-text-secondary)' } : undefined}
                                                >
                                                    {opt}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {quizResults?.results?.[qIdx]?.explanation && (
                                        <p className="text-xs mt-3" style={{ color: 'var(--color-text-dim)' }}>
                                            💡 {quizResults.results[qIdx].explanation}
                                        </p>
                                    )}
                                </div>
                            ))}

                            {quizResults ? (
                                <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-between">
                                    <span className="font-semibold text-sm" style={{ color: 'var(--color-text)' }}>
                                        Score: {quizResults.score}% ({quizResults.correct}/{quizResults.total} correct)
                                    </span>
                                    <button onClick={generateQuiz} className="btn-primary py-2 px-4 text-xs">Try Another Quiz</button>
                                </div>
                            ) : (
                                <button
                                    onClick={submitQuiz}
                                    disabled={quizLoading || answers.some((a) => a === null)}
                                    className="btn-primary py-2.5 px-5 text-sm disabled:opacity-40"
                                >
                                    Submit Quiz Answers
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
