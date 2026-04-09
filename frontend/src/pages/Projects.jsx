import { useState, useEffect } from 'react';
import API from '../api/client';
import { SkeletonProjectCard } from '../components/Skeleton';
import { FolderGit2, Sparkles, Clock, Signal, Loader2, Layers } from 'lucide-react';

export default function Projects() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [topic, setTopic] = useState('react');
    const [difficulty, setDifficulty] = useState('beginner');

    useEffect(() => {
        API.get('/projects').then(res => { setProjects(res.data); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    const generateProject = async () => {
        setGenerating(true);
        try { const { data } = await API.post('/projects/suggest', { topic, difficulty }); setProjects(prev => [data.project, ...prev]); }
        catch { console.error('Failed to generate'); }
        setGenerating(false);
    };

    const difficultyColors = { beginner: 'text-emerald-400', intermediate: 'text-amber-400', advanced: 'text-red-400' };

    return (
        <div className="min-h-screen pb-10 px-4 sm:px-6 pt-6">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-secondary flex items-center justify-center flex-shrink-0 shadow-lg"
                        style={{ boxShadow: '0 4px 15px rgba(139,92,246,0.3)' }}>
                        <FolderGit2 size={22} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>Project Builder</h1>
                        <p className="text-sm" style={{ color: 'var(--color-text-dim)' }}>Get AI-powered project ideas with step-by-step guides</p>
                    </div>
                </div>

                {/* Generator */}
                <div className="bento-card p-5 sm:p-6 mb-8 gradient-border">
                    <h2 className="text-base font-semibold font-display mb-4 flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                        <Sparkles size={16} className="text-amber-400" /> Generate Project Idea
                    </h2>
                    <div className="flex flex-wrap gap-3 items-end">
                        <div>
                            <label className="text-xs mb-1.5 block font-medium" style={{ color: 'var(--color-text-dim)' }}>Topic</label>
                            <select value={topic} onChange={e => setTopic(e.target.value)}
                                className="py-2.5 px-4 rounded-xl text-sm outline-none transition-colors"
                                style={{ background: 'var(--color-surface-light)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>
                                <option value="html">HTML/CSS</option><option value="javascript">JavaScript</option>
                                <option value="react">React</option><option value="nodejs">Node.js</option><option value="fullstack">Full-Stack</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs mb-1.5 block font-medium" style={{ color: 'var(--color-text-dim)' }}>Difficulty</label>
                            <select value={difficulty} onChange={e => setDifficulty(e.target.value)}
                                className="py-2.5 px-4 rounded-xl text-sm outline-none transition-colors"
                                style={{ background: 'var(--color-surface-light)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>
                                <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
                            </select>
                        </div>
                        <button onClick={generateProject} disabled={generating} className="btn-primary py-2.5 px-6 text-sm">
                            {generating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />} Generate
                        </button>
                    </div>
                </div>

                {/* Projects Grid */}
                {loading ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3].map(i => <SkeletonProjectCard key={i} />)}
                    </div>
                ) : projects.length === 0 ? (
                    <div className="bento-card p-16 text-center">
                        <FolderGit2 size={48} className="mx-auto mb-4" style={{ color: 'var(--color-text-faint)' }} />
                        <h3 className="text-lg font-semibold font-display" style={{ color: 'var(--color-text-secondary)' }}>No projects yet</h3>
                        <p className="text-sm mt-1" style={{ color: 'var(--color-text-dim)' }}>Generate your first project idea above!</p>
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {projects.map((project, i) => (
                            <div key={project._id || i} className="bento-card p-6 flex flex-col overflow-hidden relative">
                                {project.isAiGenerated && <div className="absolute top-0 left-0 bottom-0 w-1 bg-gradient-to-b from-primary via-secondary to-accent rounded-l-[20px]" />}
                                <div className="flex items-start justify-between mb-3">
                                    <h3 className="font-semibold text-base font-display leading-tight" style={{ color: 'var(--color-text)' }}>{project.title}</h3>
                                    {project.isAiGenerated && <Sparkles size={14} className="text-amber-400 flex-shrink-0 mt-1" />}
                                </div>
                                <p className="text-sm mb-4 line-clamp-3" style={{ color: 'var(--color-text-muted)' }}>{project.description}</p>
                                {project.features?.length > 0 && (
                                    <div className="mb-4">
                                        <h4 className="text-[10px] font-semibold mb-2 uppercase tracking-wider" style={{ color: 'var(--color-text-dim)' }}>Features</h4>
                                        <div className="flex flex-wrap gap-1.5">
                                            {project.features.slice(0, 4).map((f, j) => (
                                                <span key={j} className="text-[11px] px-2.5 py-1 rounded-lg" style={{ background: 'var(--color-primary-alpha)', color: 'var(--color-primary-light)' }}>{f}</span>
                                            ))}
                                            {project.features.length > 4 && <span className="text-[11px]" style={{ color: 'var(--color-text-dim)' }}>+{project.features.length - 4} more</span>}
                                        </div>
                                    </div>
                                )}
                                {project.steps?.length > 0 && (
                                    <div className="mb-4 flex-1">
                                        <h4 className="text-[10px] font-semibold mb-2 uppercase tracking-wider" style={{ color: 'var(--color-text-dim)' }}>Steps</h4>
                                        <ol className="space-y-1 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                                            {project.steps.slice(0, 4).map((s, j) => (
                                                <li key={j} className="flex gap-2"><span className="font-bold" style={{ color: 'var(--color-primary-light)' }}>{j + 1}.</span> {s}</li>
                                            ))}
                                        </ol>
                                    </div>
                                )}
                                <div className="flex items-center gap-3 mt-auto pt-3 text-xs" style={{ borderTop: '1px solid var(--color-border)', color: 'var(--color-text-dim)' }}>
                                    <span className={`flex items-center gap-1 ${difficultyColors[project.difficulty] || ''}`}><Signal size={10} /> {project.difficulty}</span>
                                    <span className="flex items-center gap-1"><Clock size={10} /> {project.estimatedHours}h</span>
                                    <span className="flex items-center gap-1 truncate"><Layers size={10} /> {project.techStack?.join(', ')}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
