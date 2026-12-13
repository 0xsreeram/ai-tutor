import { useState, useEffect } from 'react';
import API from '../api/client';
import ProgressChart from '../components/ProgressChart';
import { SkeletonStatCard } from '../components/Skeleton';
import { exportProgressPDF } from '../utils/exportPDF';
import { BarChart3, Trophy, Clock, Sparkles, BookOpen, Code2, Loader2, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#06b6d4', '#8b5cf6', '#f59e0b', '#10b981', '#f43f5e', '#22d3ee', '#a78bfa', '#f97316', '#14b8a6'];

export default function Progress() {
    const [progress, setProgress] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        API.get('/progress').then(res => { setProgress(res.data.progress || []); setStats(res.data.stats || {}); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    const chartData = progress.map(p => ({
        name: p.lessonId?.title?.split(' ').slice(0, 2).join(' ') || 'Lesson',
        quiz: p.quizScore,
        exercises: p.exercisesCompleted
    }));

    const statItems = [
        { label: 'Lessons Completed', value: stats.completed || 0, icon: Trophy, cardClass: 'emerald' },
        { label: 'Exercises Done', value: stats.totalExercises || 0, icon: Code2, cardClass: 'cyan' },
        { label: 'Avg Quiz Score', value: `${stats.averageQuizScore || 0}%`, icon: Sparkles, cardClass: 'amber' },
        { label: 'Time Invested', value: `${stats.totalTimeMinutes || 0}m`, icon: Clock, cardClass: 'rose' }
    ];

    if (loading) return (
        <div className="min-h-screen pb-10 px-4 sm:px-6 pt-6">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg"><BarChart3 size={22} className="text-white" /></div>
                    <div><div className="shimmer rounded-lg h-7 w-48 mb-1" /><div className="shimmer rounded-lg h-4 w-64" /></div>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">{[1, 2, 3, 4].map(i => <SkeletonStatCard key={i} />)}</div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen pb-10 px-4 sm:px-6 pt-6">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0 shadow-lg"
                            style={{ boxShadow: '0 4px 15px rgba(6,182,212,0.3)' }}>
                            <BarChart3 size={22} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>Learning Progress</h1>
                            <p className="text-sm" style={{ color: 'var(--color-text-dim)' }}>Track your full-stack development journey</p>
                        </div>
                    </div>
                    <button onClick={() => exportProgressPDF(stats, progress)} className="btn-secondary py-2.5 px-5 text-sm">
                        <Download size={16} /> Export PDF
                    </button>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {statItems.map((s, i) => (
                        <div key={i} className={`stat-card ${s.cardClass}`}>
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3"
                                style={{ background: 'var(--color-primary-alpha)' }}>
                                <s.icon size={18} style={{ color: 'var(--color-primary-light)' }} />
                            </div>
                            <div className="text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>{s.value}</div>
                            <div className="text-xs mt-1" style={{ color: 'var(--color-text-dim)' }}>{s.label}</div>
                        </div>
                    ))}
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    <div className="bento-card p-6 flex flex-col items-center justify-center">
                        <h2 className="text-base font-semibold font-display mb-4" style={{ color: 'var(--color-text-secondary)' }}>Overall Completion</h2>
                        <ProgressChart completed={stats.completed || 0} total={stats.totalCurriculumLessons || 9} />
                    </div>

                    <div className="lg:col-span-2 bento-card p-6">
                        <h2 className="text-base font-semibold font-display mb-4" style={{ color: 'var(--color-text-secondary)' }}>Quiz Scores by Lesson</h2>
                        {chartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={chartData}>
                                    <XAxis dataKey="name" tick={{ fill: 'var(--color-text-faint)', fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fill: 'var(--color-text-faint)', fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '14px', color: 'var(--color-text)' }} />
                                    <Bar dataKey="quiz" radius={[8, 8, 0, 0]}>
                                        {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-[250px]" style={{ color: 'var(--color-text-faint)' }}>
                                <BarChart3 size={40} className="opacity-30 mb-3" />
                                <p className="text-sm">Complete lessons to see your quiz scores here</p>
                            </div>
                        )}
                    </div>
                </div>

                {progress.length > 0 && (
                    <div className="bento-card p-5 sm:p-6 mt-6">
                        <h2 className="text-base font-semibold font-display mb-4 flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}><BookOpen size={18} /> Lesson Details</h2>
                        <div className="space-y-2">
                            {progress.map((p, i) => (
                                <div key={i} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-4 rounded-xl transition-colors"
                                    style={{ background: 'var(--color-surface-light)', border: '1px solid var(--color-border)' }}>
                                    <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${p.status === 'completed' ? 'bg-emerald-400' : p.status === 'in-progress' ? 'bg-amber-400' : 'bg-zinc-600'}`} />
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-sm truncate" style={{ color: 'var(--color-text-secondary)' }}>{p.lessonId?.title || 'Lesson'}</div>
                                        <div className="text-xs" style={{ color: 'var(--color-text-dim)' }}>{p.lessonId?.topic} • {p.status}</div>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm">
                                        <span style={{ color: 'var(--color-text-dim)' }}>Quiz: <strong style={{ color: 'var(--color-text-secondary)' }}>{p.quizScore}%</strong></span>
                                        <span style={{ color: 'var(--color-text-dim)' }}>Exercises: <strong style={{ color: 'var(--color-text-secondary)' }}>{p.exercisesCompleted}</strong></span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
