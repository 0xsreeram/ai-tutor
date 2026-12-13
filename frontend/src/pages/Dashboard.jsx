import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import API from '../api/client';
import ProgressChart from '../components/ProgressChart';
import LessonCard from '../components/LessonCard';
import OnboardingTour from '../components/OnboardingTour';
import { SkeletonLessonCard, SkeletonStatCard } from '../components/Skeleton';
import { BookOpen, Code2, Trophy, Clock, Sparkles, ArrowRight, MessageSquare, FolderGit2, Flame, Award } from 'lucide-react';

export default function Dashboard() {
    const { user } = useAuth();
    const toast = useToast();
    const [lessons, setLessons] = useState([]);
    const [stats, setStats] = useState({ completed: 0, totalLessons: 0, averageQuizScore: 0, totalExercises: 0, totalTimeMinutes: 0 });
    const [streak, setStreak] = useState({ current: 0, longest: 0 });
    const [showOnboarding, setShowOnboarding] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [lessonsRes, progressRes, streakRes, profileRes] = await Promise.all([
                    API.get('/lessons'),
                    API.get('/progress').catch(() => ({ data: { stats: {} } })),
                    API.post('/users/streak').catch(() => ({ data: { current: 0, longest: 0 } })),
                    API.get('/users/profile').catch(() => ({ data: {} }))
                ]);
                setLessons(lessonsRes.data.slice(0, 4));
                if (progressRes.data.stats) setStats(progressRes.data.stats);
                setStreak(streakRes.data);
                if (profileRes.data && !profileRes.data.onboardingCompleted) setShowOnboarding(true);
                API.post('/users/check-badges').then(({ data }) => {
                    if (data.newBadges?.length > 0) data.newBadges.forEach(b => toast.success(`🎉 Badge earned: ${b.name}!`));
                }).catch(() => { });
            } catch (err) { console.error(err); }
            finally { setLoading(false); }
        };
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const completeOnboarding = () => {
        setShowOnboarding(false);
        API.post('/users/onboarding').catch(() => { });
        toast.success('Welcome aboard! 🚀');
    };

    const trackEmoji = { frontend: '🎨', backend: '⚙️', fullstack: '🚀' };
    const trackLabel = { frontend: 'Frontend Developer', backend: 'Backend Developer', fullstack: 'Full-Stack Developer' };

    const statItems = [
        { label: 'Completed', value: stats.completed || 0, icon: Trophy, cardClass: 'indigo' },
        { label: 'In Progress', value: stats.inProgress || 0, icon: BookOpen, cardClass: 'cyan' },
        { label: 'Exercises', value: stats.totalExercises || 0, icon: Code2, cardClass: 'emerald' },
        { label: 'Quiz Avg', value: `${stats.averageQuizScore || 0}%`, icon: Sparkles, cardClass: 'amber' },
        { label: 'Time Spent', value: `${stats.totalTimeMinutes || 0}m`, icon: Clock, cardClass: 'rose' }
    ];

    return (
        <div className="min-h-screen pb-10 px-4 sm:px-6 pt-6">
            {showOnboarding && <OnboardingTour onComplete={completeOnboarding} />}
            <div className="max-w-6xl mx-auto">
                {/* Welcome + Streak — big bento card */}
                <div className="bento-card p-6 sm:p-8 mb-6 relative overflow-hidden">
                    <div className="absolute inset-0 aurora-bg pointer-events-none" />
                    <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold font-display" style={{ color: 'var(--color-text)' }}>
                                Welcome back, <span className="gradient-text">{user?.name || 'Learner'}</span> 👋
                            </h1>
                            <p className="text-sm mt-2" style={{ color: 'var(--color-text-muted)' }}>
                                {trackEmoji[user?.learningTrack]} {trackLabel[user?.learningTrack] || 'Full-Stack Developer'} Track
                            </p>
                        </div>
                        <div className="flex gap-3 items-center">
                            {/* Streak badge */}
                            <div className="flex items-center gap-2.5 px-5 py-3 rounded-xl" style={{ background: 'var(--color-accent-alpha)', border: '1px solid rgba(245,158,11,0.2)' }}>
                                <Flame size={20} className="text-amber-400" />
                                <div>
                                    <div className="text-lg font-bold text-amber-400">{streak.current}</div>
                                    <div className="text-[10px]" style={{ color: 'var(--color-text-dim)' }}>Day Streak</div>
                                </div>
                            </div>
                            <Link to="/chat" className="btn-primary py-2.5 px-5 text-sm"><MessageSquare size={15} /> AI Chat</Link>
                            <Link to="/editor" className="btn-secondary py-2.5 px-5 text-sm"><Code2 size={15} /> Editor</Link>
                        </div>
                    </div>
                </div>

                {/* Stats — bento grid */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                    {loading ? (
                        [1, 2, 3, 4, 5].map(i => <SkeletonStatCard key={i} />)
                    ) : (
                        statItems.map((s, i) => (
                            <div key={i} className={`stat-card ${s.cardClass}`}>
                                <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3"
                                    style={{ background: 'var(--color-primary-alpha)' }}>
                                    <s.icon size={18} style={{ color: 'var(--color-primary-light)' }} />
                                </div>
                                <div className="text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>{s.value}</div>
                                <div className="text-xs mt-1" style={{ color: 'var(--color-text-dim)' }}>{s.label}</div>
                            </div>
                        ))
                    )}
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    <div className="bento-card p-6">
                        <h2 className="text-base font-semibold font-display mb-4" style={{ color: 'var(--color-text-secondary)' }}>Your Progress</h2>
                        <ProgressChart completed={stats.completed || 0} total={stats.totalCurriculumLessons || 9} />
                        <Link to="/progress" className="flex items-center justify-center gap-2 text-sm mt-4 transition-colors" style={{ color: 'var(--color-primary-light)' }}>
                            View Details <ArrowRight size={14} />
                        </Link>
                    </div>
                    <div className="lg:col-span-2 space-y-3">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-semibold font-display" style={{ color: 'var(--color-text-secondary)' }}>Recommended Lessons</h2>
                            <Link to="/modules" className="text-sm flex items-center gap-1 transition-colors" style={{ color: 'var(--color-primary-light)' }}>
                                View All <ArrowRight size={14} />
                            </Link>
                        </div>
                        {loading ? (
                            <div className="space-y-3">{[1, 2, 3].map(i => <SkeletonLessonCard key={i} />)}</div>
                        ) : (
                            <div className="space-y-3">{lessons.map(lesson => <LessonCard key={lesson._id} lesson={lesson} />)}</div>
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid sm:grid-cols-4 gap-4 mt-6">
                    {[
                        { to: '/chat', icon: MessageSquare, title: 'Ask AI Tutor', desc: 'Get help with concepts', color: 'from-cyan-400 to-teal-500' },
                        { to: '/projects', icon: FolderGit2, title: 'Project Ideas', desc: 'AI-powered suggestions', color: 'from-violet-400 to-purple-500' },
                        { to: '/achievements', icon: Award, title: 'Achievements', desc: 'View your badges', color: 'from-amber-400 to-orange-500' },
                        { to: '/editor', icon: Code2, title: 'Practice Code', desc: 'Write & run code', color: 'from-emerald-400 to-green-500' }
                    ].map((action, i) => (
                        <Link key={i} to={action.to} className="bento-card p-6 group">
                            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-all duration-300`}
                                style={{ boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
                                <action.icon size={22} className="text-white" />
                            </div>
                            <h3 className="font-semibold font-display" style={{ color: 'var(--color-text)' }}>{action.title}</h3>
                            <p className="text-sm mt-1" style={{ color: 'var(--color-text-dim)' }}>{action.desc}</p>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
