import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/client';
import { BookOpen, ChevronLeft, Code2, Sparkles, CheckCircle2, Loader2 } from 'lucide-react';

export default function Lesson() {
    const { id } = useParams();
    const [lesson, setLesson] = useState(null);
    const [exercises, setExercises] = useState([]);
    const [loading, setLoading] = useState(true);
    const [completing, setCompleting] = useState(false);

    useEffect(() => {
        API.get(`/lessons/${id}`).then(res => {
            setLesson(res.data.lesson);
            setExercises(res.data.exercises || []);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, [id]);

    const markComplete = async () => {
        setCompleting(true);
        try { await API.post('/progress/update', { lessonId: id, status: 'completed' }); }
        catch (err) { console.error(err); }
        setCompleting(false);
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
                        <button onClick={markComplete} disabled={completing} className="btn-primary py-2.5 px-5 text-sm flex-shrink-0">
                            {completing ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                            Mark Complete
                        </button>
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
                    <div className="markdown-content" dangerouslySetInnerHTML={{ __html: renderMarkdown(lesson.content) }} />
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
                    <div className="bento-card p-5 sm:p-7">
                        <h2 className="text-lg font-semibold font-display mb-4 flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                            <Sparkles size={20} className="text-amber-400" /> Practice Exercises
                        </h2>
                        <div className="space-y-3">
                            {exercises.map((ex, i) => (
                                <div key={i} className="p-4 rounded-xl transition-colors" style={{ background: 'var(--color-surface-light)', border: '1px solid var(--color-border)' }}>
                                    <h3 className="font-medium font-display" style={{ color: 'var(--color-text-secondary)' }}>{ex.title}</h3>
                                    <p className="text-sm mt-1" style={{ color: 'var(--color-text-dim)' }}>{ex.description}</p>
                                    <Link to="/editor" className="inline-flex items-center gap-2 text-sm mt-2 transition-colors hover:text-cyan-300" style={{ color: 'var(--color-primary-light)' }}>
                                        <Code2 size={14} /> Open in Editor
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function renderMarkdown(text) {
    if (!text) return '';
    return text
        .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/^### (.+)$/gm, '<h3>$1</h3>')
        .replace(/^## (.+)$/gm, '<h2>$1</h2>')
        .replace(/^# (.+)$/gm, '<h1>$1</h1>')
        .replace(/^- (.+)$/gm, '<li>$1</li>')
        .replace(/\n/g, '<br/>');
}
