import { useState, useCallback, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import CodeOutput from '../components/CodeOutput';
import API from '../api/client';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Play, Send, Bug, Sparkles, Code2, Loader2, Save, FolderOpen, Trash2, X } from 'lucide-react';

export default function CodeEditor() {
    const [code, setCode] = useState('// Write your code here\nconsole.log("Hello, World!");');
    const [language, setLanguage] = useState('javascript');
    const [output, setOutput] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [loading, setLoading] = useState('');
    const [snippets, setSnippets] = useState([]);
    const [showSnippets, setShowSnippets] = useState(false);
    const [snippetTitle, setSnippetTitle] = useState('');
    const [showSaveModal, setShowSaveModal] = useState(false);
    const { theme } = useTheme();
    const toast = useToast();

    useEffect(() => {
        API.get('/snippets').then(res => setSnippets(res.data)).catch(() => { });
    }, []);

    const handleRun = useCallback(() => { setOutput({ code, language }); setFeedback(null); }, [code, language]);

    const handleReview = async () => {
        setLoading('review');
        try { const { data } = await API.post('/code/submit', { code, language }); setFeedback({ type: 'review', data: data.review }); }
        catch { setFeedback({ type: 'error', data: 'Failed to review code.' }); }
        setLoading('');
    };

    const handleDebug = async () => {
        setLoading('debug');
        try { const { data } = await API.post('/code/debug', { code, language }); setFeedback({ type: 'debug', data: data.analysis }); }
        catch { setFeedback({ type: 'error', data: 'Failed to debug code.' }); }
        setLoading('');
    };

    const handleExplain = async () => {
        setLoading('explain');
        try { const { data } = await API.post('/ai/chat', { message: `Explain this ${language} code line by line:\n\n${code}` }); setFeedback({ type: 'explain', data: data.response }); }
        catch { setFeedback({ type: 'error', data: 'Failed to explain code.' }); }
        setLoading('');
    };

    const saveSnippet = async () => {
        if (!snippetTitle.trim()) { toast.warning('Enter a title'); return; }
        try {
            const { data } = await API.post('/snippets', { title: snippetTitle, code, language });
            setSnippets(prev => [data, ...prev]);
            setShowSaveModal(false);
            setSnippetTitle('');
            toast.success('Snippet saved! 💾');
        } catch { toast.error('Failed to save snippet'); }
    };

    const loadSnippet = (s) => { setCode(s.code); setLanguage(s.language); setShowSnippets(false); toast.info(`Loaded: ${s.title}`); };

    const deleteSnippet = async (id) => {
        try {
            await API.delete(`/snippets/${id}`);
            setSnippets(prev => prev.filter(s => s._id !== id));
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
                    <select value={language} onChange={e => setLanguage(e.target.value)}
                        className="py-1.5 px-3 rounded-xl text-sm outline-none transition-colors"
                        style={{ background: 'var(--color-surface-light)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>
                        <option value="javascript">JavaScript</option><option value="html">HTML</option><option value="css">CSS</option>
                    </select>
                    <div className="flex-1" />
                    <div className="flex gap-1.5 flex-wrap">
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
                            <Editor height="100%" language={language} value={code} onChange={val => setCode(val || '')}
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
                                    <div className="p-3 rounded-xl text-sm" style={{ background: 'var(--color-primary-alpha)', border: '1px solid var(--color-primary-alpha)', color: 'var(--color-text-secondary)' }}>{feedback.data.overallFeedback}</div>
                                </div>
                            )}
                            {feedback?.type === 'debug' && <div className="markdown-content text-sm" dangerouslySetInnerHTML={{ __html: formatMd(feedback.data) }} />}
                            {feedback?.type === 'explain' && <div className="markdown-content text-sm" dangerouslySetInnerHTML={{ __html: formatMd(feedback.data) }} />}
                            {output && !feedback && <CodeOutput code={output.code} language={output.language} />}
                            {!output && !feedback && (
                                <div className="flex flex-col items-center justify-center h-full text-sm" style={{ color: 'var(--color-text-faint)' }}>
                                    <Play size={40} className="mb-3 opacity-30" /><p>Click <strong style={{ color: 'var(--color-text-muted)' }}>Run</strong> to see output</p><p className="mt-1">or use AI tools for feedback</p>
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
                        <input type="text" value={snippetTitle} onChange={e => setSnippetTitle(e.target.value)} className="input-field mb-4" placeholder="Snippet title..." />
                        <button onClick={saveSnippet} className="btn-primary w-full justify-center py-2.5"><Save size={16} /> Save</button>
                    </div>
                </div>
            )}

            {/* Load Modal */}
            {showSnippets && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowSnippets(false)} />
                    <div className="relative w-full max-w-md bento-card p-6 animate-scale-in max-h-[70vh] flex flex-col">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-semibold font-display" style={{ color: 'var(--color-text)' }}>Your Snippets</h3>
                            <button onClick={() => setShowSnippets(false)} className="p-1.5 rounded-xl hover:bg-white/10 transition-colors" style={{ color: 'var(--color-text-dim)' }}><X size={18} /></button>
                        </div>
                        <div className="flex-1 overflow-auto space-y-2">
                            {snippets.length === 0 ? (
                                <div className="text-center py-8 text-sm" style={{ color: 'var(--color-text-dim)' }}>No saved snippets yet</div>
                            ) : snippets.map(s => (
                                <div key={s._id} className="flex items-center gap-3 p-3 rounded-xl cursor-pointer group transition-colors"
                                    style={{ background: 'var(--color-surface-light)', border: '1px solid var(--color-border)' }}
                                    onClick={() => loadSnippet(s)}>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-sm truncate" style={{ color: 'var(--color-text-secondary)' }}>{s.title}</div>
                                        <div className="text-xs" style={{ color: 'var(--color-text-dim)' }}>{s.language} • {new Date(s.updatedAt).toLocaleDateString()}</div>
                                    </div>
                                    <button onClick={e => { e.stopPropagation(); deleteSnippet(s._id); }}
                                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-xl text-red-400/60 hover:text-red-400 hover:bg-red-400/10 transition-all">
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function formatMd(text) {
    if (!text) return '';
    return text.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/^### (.+)$/gm, '<h3>$1</h3>').replace(/^## (.+)$/gm, '<h2>$1</h2>').replace(/^# (.+)$/gm, '<h1>$1</h1>').replace(/^- (.+)$/gm, '<li>$1</li>').replace(/\n/g, '<br/>');
}
