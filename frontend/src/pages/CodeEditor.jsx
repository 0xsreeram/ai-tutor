import { useState, useCallback, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import CodeOutput from '../components/CodeOutput';
import MarkdownRenderer from '../components/MarkdownRenderer';
import API from '../api/client';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Play, Send, Bug, Sparkles, Code2, Loader2, Save, FolderOpen, Trash2, X, History, Globe } from 'lucide-react';

export default function CodeEditor() {
    const location = useLocation();
    const exerciseState = location.state;

    const [code, setCode] = useState(() => exerciseState?.starterCode || '// Write your code here\nconsole.log("Hello, World!");');
    const [language, setLanguage] = useState(() => exerciseState?.language || 'javascript');
    const [exerciseMeta] = useState(() => exerciseState?.exerciseId ? {
        id: exerciseState.exerciseId,
        title: exerciseState.exerciseTitle,
        description: exerciseState.exerciseDescription
    } : null);
    const [output, setOutput] = useState(null);
    const [runNonce, setRunNonce] = useState(0);
    const [feedback, setFeedback] = useState(null);
    const [loading, setLoading] = useState('');
    const [snippets, setSnippets] = useState([]);
    const [publicSnippets, setPublicSnippets] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [showSnippets, setShowSnippets] = useState(false);
    const [snippetTab, setSnippetTab] = useState('mine');
    const [showHistory, setShowHistory] = useState(false);
    const [snippetTitle, setSnippetTitle] = useState('');
    const [isPublicSnippet, setIsPublicSnippet] = useState(false);
    const [showSaveModal, setShowSaveModal] = useState(false);
    const { theme } = useTheme();
    const toast = useToast();

    useEffect(() => {
        API.get('/snippets').then((res) => setSnippets(res.data)).catch(() => { });
        API.get('/snippets/public').then((res) => setPublicSnippets(res.data)).catch(() => { });
        API.get('/code/submissions').then((res) => setSubmissions(res.data)).catch(() => { });
    }, []);

    const handleRun = useCallback(() => {
        setRunNonce((n) => n + 1);
        setOutput({ code, language });
        setFeedback(null);
    }, [code, language]);

    const handleReview = async () => {
        setLoading('review');
        try {
            const { data } = await API.post('/code/submit', {
                code,
                language,
                exerciseId: exerciseMeta?.id || null,
                exerciseDescription: exerciseMeta?.description || ''
            });
            setFeedback({ type: 'review', data: data.review });
            if (data.submission) {
                setSubmissions((prev) => [data.submission, ...prev]);
            }
            if (data.xpAwarded > 0) {
                toast.success(`Submission passed! +${data.xpAwarded} XP`);
            }
        } catch {
            setFeedback({ type: 'error', data: 'Failed to review code.' });
        }
        setLoading('');
    };

    const handleDebug = async () => {
        setLoading('debug');
        try {
            const { data } = await API.post('/code/debug', { code, language });
            setFeedback({ type: 'debug', data: data.analysis });
        } catch {
            setFeedback({ type: 'error', data: 'Failed to debug code.' });
        }
        setLoading('');
    };

    const handleExplain = async () => {
        setLoading('explain');
        try {
            const { data } = await API.post('/ai/chat', {
                message: `Explain this ${language} code line by line:\n\n\`\`\`${language}\n${code}\n\`\`\``
            });
            setFeedback({ type: 'explain', data: data.response });
        } catch {
            setFeedback({ type: 'error', data: 'Failed to explain code.' });
        }
        setLoading('');
    };

    const saveSnippet = async () => {
        if (!snippetTitle.trim()) { toast.warning('Enter a title'); return; }
        try {
            const { data } = await API.post('/snippets', {
                title: snippetTitle,
                code,
                language,
                isPublic: isPublicSnippet
            });
            setSnippets((prev) => [data, ...prev]);
            if (isPublicSnippet) setPublicSnippets((prev) => [data, ...prev]);
            setShowSaveModal(false);
            setSnippetTitle('');
            setIsPublicSnippet(false);
            toast.success('Snippet saved! 💾');
        } catch { toast.error('Failed to save snippet'); }
    };

    const loadSnippet = (s) => {
        setCode(s.code);
        setLanguage(s.language || 'javascript');
        setShowSnippets(false);
        setShowHistory(false);
        toast.info(`Loaded: ${s.title || s.language}`);
    };

    const deleteSnippet = async (id) => {
        try {
            await API.delete(`/snippets/${id}`);
            setSnippets((prev) => prev.filter((s) => s._id !== id));
            toast.success('Snippet deleted');
        } catch { toast.error('Failed to delete'); }
    };

    return (
        <div className="h-[calc(100vh-var(--topbar-height))]">
            <div className="h-full flex flex-col">
                {/* Toolbar */}
                <div className="flex items-center gap-2 px-3 py-2 mx-3 mt-3 rounded-2xl flex-wrap bento-card" style={{ borderRadius: '16px' }}>
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg"
                        style={{ boxShadow: '0 4px 12px rgba(6,182,212,0.2)' }}>
                        <Code2 size={16} className="text-white" />
                    </div>
                    <select value={language} onChange={(e) => setLanguage(e.target.value)}
                        className="py-1.5 px-3 rounded-xl text-sm outline-none transition-colors"
                        style={{ background: 'var(--color-surface-light)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>
                        <option value="javascript">JavaScript</option><option value="html">HTML</option><option value="css">CSS</option>
                    </select>
                    {exerciseMeta?.title && (
                        <span className="text-xs px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-300 truncate max-w-[200px]" title={exerciseMeta.description}>
                            Exercise: {exerciseMeta.title}
                        </span>
                    )}
                    <div className="flex-1" />
                    <div className="flex gap-1.5 flex-wrap">
                        <button onClick={() => setShowHistory(true)} className="btn-secondary py-1.5 px-3 text-sm rounded-xl" title="Submission history">
                            <History size={14} /> <span className="hidden md:inline">History</span>
                        </button>
                        <button onClick={() => setShowSnippets(true)} className="btn-secondary py-1.5 px-3 text-sm rounded-xl"><FolderOpen size={14} /> <span className="hidden sm:inline">Load</span></button>
                        <button onClick={() => setShowSaveModal(true)} className="btn-secondary py-1.5 px-3 text-sm rounded-xl"><Save size={14} /> <span className="hidden sm:inline">Save</span></button>
                        <button onClick={handleRun} className="btn-primary py-1.5 px-3 sm:px-4 text-sm rounded-xl"><Play size={14} /> <span className="hidden sm:inline">Run</span></button>
                        <button onClick={handleReview} disabled={!!loading} className="btn-secondary py-1.5 px-3 text-sm rounded-xl">
                            {loading === 'review' ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} <span className="hidden sm:inline">Review</span>
                        </button>
                        <button onClick={handleDebug} disabled={!!loading} className="btn-secondary py-1.5 px-3 text-sm rounded-xl">
                            {loading === 'debug' ? <Loader2 size={14} className="animate-spin" /> : <Bug size={14} />} <span className="hidden sm:inline">Debug</span>
                        </button>
                        <button onClick={handleExplain} disabled={!!loading} className="btn-secondary py-1.5 px-3 text-sm rounded-xl">
                            {loading === 'explain' ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />} <span className="hidden sm:inline">Explain</span>
                        </button>
                    </div>
                </div>

                {/* Editor + Output */}
                <div className="flex-1 grid lg:grid-cols-2 gap-3 p-3 min-h-0">
                    <div className="overflow-hidden flex flex-col rounded-2xl" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                        <div className="px-4 py-2 text-xs font-medium flex items-center gap-3" style={{ background: 'var(--color-surface-light)', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-dim)' }}>
                            <div className="flex items-center gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" /><div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" /><div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
                            </div>
                            <span>Editor — {language}</span>
                        </div>
                        <div className="flex-1">
                            <Editor height="100%" language={language} value={code} onChange={(val) => setCode(val || '')}
                                theme={theme === 'dark' ? 'vs-dark' : 'light'}
                                options={{ fontSize: 14, minimap: { enabled: false }, scrollBeyondLastLine: false, padding: { top: 12 }, lineNumbers: 'on', roundedSelection: true, automaticLayout: true, wordWrap: 'on' }} />
                        </div>
                    </div>
                    <div className="overflow-auto flex flex-col rounded-2xl" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                        <div className="px-4 py-2 text-xs font-medium" style={{ background: 'var(--color-surface-light)', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-dim)' }}>📋 Output / AI Feedback</div>
                        <div className="flex-1 p-4 overflow-auto">
                            {feedback?.type === 'error' && <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{feedback.data}</div>}
                            {feedback?.type === 'review' && (
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <div className="text-3xl font-bold font-display gradient-text">{feedback.data.score}/100</div>
                                        <div className="text-sm" style={{ color: 'var(--color-text-dim)' }}>Code Quality Score</div>
                                    </div>
                                    {feedback.data.positives?.map((p, i) => <div key={i} className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-400">✅ {p}</div>)}
                                    {feedback.data.improvements?.map((p, i) => <div key={i} className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-sm text-amber-400">💡 {p}</div>)}
                                    <div className="p-3 rounded-xl text-sm" style={{ background: 'var(--color-primary-alpha)', border: '1px solid var(--color-primary-alpha)', color: 'var(--color-text-secondary)' }}>
                                        <MarkdownRenderer content={feedback.data.overallFeedback} />
                                    </div>
                                </div>
                            )}
                            {feedback?.type === 'debug' && <MarkdownRenderer content={feedback.data} className="text-sm" />}
                            {feedback?.type === 'explain' && <MarkdownRenderer content={feedback.data} className="text-sm" />}
                            {output && !feedback && <CodeOutput code={output.code} language={output.language} runNonce={runNonce} />}
                            {!output && !feedback && (
                                <div className="flex flex-col items-center justify-center h-full text-sm" style={{ color: 'var(--color-text-faint)' }}>
                                    <Play size={40} className="mb-3 opacity-30" /><p>Click <strong style={{ color: 'var(--color-text-muted)' }}>Run</strong> to execute in isolated sandbox</p><p className="mt-1">or use AI tools for feedback</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Save Modal */}
            {showSaveModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowSaveModal(false)} />
                    <div className="relative w-full max-w-sm bento-card p-6 animate-scale-in">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold font-display" style={{ color: 'var(--color-text)' }}>Save Snippet</h3>
                            <button onClick={() => setShowSaveModal(false)} className="p-1.5 rounded-xl hover:bg-white/10 transition-colors" style={{ color: 'var(--color-text-dim)' }}><X size={18} /></button>
                        </div>
                        <input type="text" value={snippetTitle} onChange={(e) => setSnippetTitle(e.target.value)} className="input-field mb-3" placeholder="Snippet title..." />
                        <label className="flex items-center gap-2 text-xs mb-4 cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>
                            <input type="checkbox" checked={isPublicSnippet} onChange={(e) => setIsPublicSnippet(e.target.checked)} />
                            Share publicly with the community
                        </label>
                        <button onClick={saveSnippet} className="btn-primary w-full justify-center py-2.5"><Save size={16} /> Save</button>
                    </div>
                </div>
            )}

            {/* Load Snippets Modal */}
            {showSnippets && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowSnippets(false)} />
                    <div className="relative w-full max-w-md bento-card p-6 animate-scale-in max-h-[70vh] flex flex-col">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold font-display" style={{ color: 'var(--color-text)' }}>Snippets</h3>
                            <button onClick={() => setShowSnippets(false)} className="p-1.5 rounded-xl hover:bg-white/10 transition-colors" style={{ color: 'var(--color-text-dim)' }}><X size={18} /></button>
                        </div>
                        <div className="flex gap-2 mb-3">
                            <button onClick={() => setSnippetTab('mine')} className={`px-3 py-1.5 rounded-xl text-xs font-medium ${snippetTab === 'mine' ? 'bg-cyan-500/20 text-cyan-300' : ''}`} style={{ color: snippetTab === 'mine' ? undefined : 'var(--color-text-dim)' }}>My Snippets</button>
                            <button onClick={() => setSnippetTab('public')} className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1 ${snippetTab === 'public' ? 'bg-cyan-500/20 text-cyan-300' : ''}`} style={{ color: snippetTab === 'public' ? undefined : 'var(--color-text-dim)' }}><Globe size={12} /> Community</button>
                        </div>
                        <div className="flex-1 overflow-auto space-y-2">
                            {(snippetTab === 'mine' ? snippets : publicSnippets).length === 0 ? (
                                <div className="text-center py-8 text-sm" style={{ color: 'var(--color-text-dim)' }}>No snippets available</div>
                            ) : (snippetTab === 'mine' ? snippets : publicSnippets).map((s) => (
                                <div key={s._id} className="flex items-center gap-3 p-3 rounded-xl cursor-pointer group transition-colors"
                                    style={{ background: 'var(--color-surface-light)', border: '1px solid var(--color-border)' }}
                                    onClick={() => loadSnippet(s)}>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-sm truncate" style={{ color: 'var(--color-text-secondary)' }}>{s.title}</div>
                                        <div className="text-xs" style={{ color: 'var(--color-text-dim)' }}>
                                            {s.language} • {s.userId?.name ? `by ${s.userId.name} • ` : ''}{new Date(s.updatedAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                    {snippetTab === 'mine' && (
                                        <button onClick={(e) => { e.stopPropagation(); deleteSnippet(s._id); }}
                                            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-xl text-red-400/60 hover:text-red-400 hover:bg-red-400/10 transition-all">
                                            <Trash2 size={14} />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Submission History Modal */}
            {showHistory && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowHistory(false)} />
                    <div className="relative w-full max-w-md bento-card p-6 animate-scale-in max-h-[70vh] flex flex-col">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold font-display" style={{ color: 'var(--color-text)' }}>Submission History</h3>
                            <button onClick={() => setShowHistory(false)} className="p-1.5 rounded-xl hover:bg-white/10 transition-colors" style={{ color: 'var(--color-text-dim)' }}><X size={18} /></button>
                        </div>
                        <div className="flex-1 overflow-auto space-y-2">
                            {submissions.length === 0 ? (
                                <div className="text-center py-8 text-sm" style={{ color: 'var(--color-text-dim)' }}>No code reviews submitted yet</div>
                            ) : submissions.map((sub) => (
                                <div key={sub._id} onClick={() => loadSnippet(sub)}
                                    className="p-3 rounded-xl cursor-pointer transition-colors"
                                    style={{ background: 'var(--color-surface-light)', border: '1px solid var(--color-border)' }}>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-medium uppercase" style={{ color: 'var(--color-primary-light)' }}>{sub.language}</span>
                                        <span className={`text-xs font-semibold ${sub.status === 'passed' ? 'text-emerald-400' : 'text-amber-400'}`}>
                                            {sub.score}/100 ({sub.status})
                                        </span>
                                    </div>
                                    <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--color-text-dim)' }}>{sub.feedback}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
