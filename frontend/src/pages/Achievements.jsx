import { useState, useEffect } from 'react';
import API from '../api/client';
import { useToast } from '../context/ToastContext';
import { Award, Sparkles, Lock, Loader2, CheckCircle } from 'lucide-react';

const allBadges = [
    { id: 'first_lesson', name: 'First Step', description: 'Complete your first lesson', icon: '🎯', xp: 25 },
    { id: 'five_lessons', name: 'Fast Learner', description: 'Complete 5 lessons', icon: '📚', xp: 25 },
    { id: 'all_lessons', name: 'Scholar', description: 'Complete all lessons', icon: '🎓', xp: 25 },
    { id: 'streak_3', name: 'On Fire', description: '3-day learning streak', icon: '🔥', xp: 25 },
    { id: 'streak_7', name: 'Dedicated', description: '7-day learning streak', icon: '💪', xp: 25 },
    { id: 'streak_30', name: 'Unstoppable', description: '30-day learning streak', icon: '🏆', xp: 25 },
    { id: 'xp_100', name: 'Centurion', description: 'Earn 100 XP', icon: '💯', xp: 25 },
    { id: 'xp_500', name: 'Expert', description: 'Earn 500 XP', icon: '⭐', xp: 25 },
    { id: 'quiz_master', name: 'Quiz Master', description: 'Score 100% on a quiz', icon: '🧠', xp: 25 }
];

export default function Achievements() {
    const [earned, setEarned] = useState([]);
    const [totalXP, setTotalXP] = useState(0);
    const [loading, setLoading] = useState(true);
    const [checking, setChecking] = useState(false);
    const toast = useToast();

    useEffect(() => {
        API.get('/users/badges').then(res => { setEarned(res.data.badges || []); setTotalXP(res.data.totalXP || 0); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    const checkBadges = async () => {
        setChecking(true);
        try {
            const { data } = await API.post('/users/check-badges');
            setEarned(data.allBadges);
            setTotalXP(data.totalXP);
            if (data.newBadges.length > 0) data.newBadges.forEach(b => toast.success(`🎉 Badge earned: ${b.name}!`));
            else toast.info('No new badges earned yet. Keep learning!');
        } catch { toast.error('Failed to check badges'); }
        setChecking(false);
    };

    const earnedIds = earned.map(b => b.id);
    const progressPercent = Math.round((earned.length / allBadges.length) * 100);

    if (loading) return <div className="min-h-screen pt-6 flex items-center justify-center"><Loader2 className="animate-spin" size={32} style={{ color: 'var(--color-primary)' }} /></div>;

    return (
        <div className="min-h-screen pb-10 px-4 sm:px-6 pt-6">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-secondary flex items-center justify-center flex-shrink-0 shadow-lg"
                            style={{ boxShadow: '0 4px 15px rgba(245,158,11,0.3)' }}>
                            <Award size={22} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>Achievements</h1>
                            <p className="text-sm" style={{ color: 'var(--color-text-dim)' }}>{earned.length}/{allBadges.length} badges earned</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="px-5 py-3 rounded-xl" style={{ background: 'var(--color-primary-alpha)', border: '1px solid var(--color-primary-alpha)' }}>
                            <div className="text-xs" style={{ color: 'var(--color-text-dim)' }}>Total XP</div>
                            <div className="text-xl font-bold font-display gradient-text">{totalXP}</div>
                        </div>
                        <button onClick={checkBadges} disabled={checking} className="btn-primary py-2.5 px-5 text-sm">
                            {checking ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />} Check Badges
                        </button>
                    </div>
                </div>

                {/* Progress bar */}
                <div className="bento-card p-5 mb-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium" style={{ color: 'var(--color-text-muted)' }}>Badge Progress</span>
                        <span className="text-sm font-bold gradient-text">{progressPercent}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full" style={{ background: 'var(--color-surface-light)' }}>
                        <div className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${progressPercent}%`, background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))' }} />
                    </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {allBadges.map(badge => {
                        const isEarned = earnedIds.includes(badge.id);
                        const earnedBadge = earned.find(b => b.id === badge.id);
                        return (
                            <div key={badge.id} className={`bento-card p-6 transition-all duration-300 relative overflow-hidden ${!isEarned ? 'grayscale opacity-50' : ''}`}>
                                {isEarned && <div className="absolute top-0 left-0 bottom-0 w-1 bg-gradient-to-b from-amber-400 via-primary to-secondary rounded-l-[20px]" />}
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="text-3xl">{badge.icon}</div>
                                    <div className="flex-1">
                                        <div className="font-semibold text-sm font-display" style={{ color: isEarned ? 'var(--color-text)' : 'var(--color-text-dim)' }}>{badge.name}</div>
                                        <div className="text-xs" style={{ color: 'var(--color-text-dim)' }}>+{badge.xp} XP</div>
                                    </div>
                                    {isEarned ?
                                        <CheckCircle size={16} style={{ color: 'var(--color-success)' }} /> :
                                        <Lock size={14} style={{ color: 'var(--color-text-faint)' }} />
                                    }
                                </div>
                                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{badge.description}</p>
                                {isEarned && earnedBadge?.earnedAt && <div className="text-[10px] mt-2" style={{ color: 'var(--color-text-faint)' }}>Earned {new Date(earnedBadge.earnedAt).toLocaleDateString()}</div>}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
