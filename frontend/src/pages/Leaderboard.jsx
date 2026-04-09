import { useState, useEffect } from 'react';
import API from '../api/client';
import { Trophy, Medal, Flame, Sparkles, Loader2 } from 'lucide-react';

export default function Leaderboard() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        API.get('/users/leaderboard').then(res => { setUsers(res.data); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    const rankColors = ['from-amber-400 to-yellow-500', 'from-slate-300 to-gray-400', 'from-amber-600 to-amber-700'];
    const rankEmoji = ['🥇', '🥈', '🥉'];

    return (
        <div className="min-h-screen pb-10 px-4 sm:px-6 pt-6">
            <div className="max-w-3xl mx-auto">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center flex-shrink-0 shadow-lg"
                        style={{ boxShadow: '0 4px 15px rgba(245,158,11,0.3)' }}>
                        <Trophy size={22} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>Leaderboard</h1>
                        <p className="text-sm" style={{ color: 'var(--color-text-dim)' }}>Top learners by XP</p>
                    </div>
                </div>

                {loading ? (
                    <div className="space-y-3">{[1, 2, 3, 4, 5].map(i => <div key={i} className="bento-card shimmer h-20" />)}</div>
                ) : users.length === 0 ? (
                    <div className="bento-card p-16 text-center">
                        <Trophy size={48} className="mx-auto mb-4" style={{ color: 'var(--color-text-faint)' }} />
                        <h3 className="text-lg font-semibold font-display" style={{ color: 'var(--color-text-secondary)' }}>No learners yet</h3>
                        <p className="text-sm mt-1" style={{ color: 'var(--color-text-dim)' }}>Be the first to earn XP!</p>
                    </div>
                ) : (
                    <>
                        {/* Top 3 podium cards */}
                        {users.length >= 3 && (
                            <div className="grid grid-cols-3 gap-4 mb-6">
                                {[1, 0, 2].map(idx => {
                                    const u = users[idx];
                                    if (!u) return null;
                                    return (
                                        <div key={u._id} className={`bento-card p-5 text-center ${idx === 0 ? 'ring-2 ring-amber-400/30 -mt-4' : ''}`}>
                                            <div className="text-3xl mb-2">{rankEmoji[idx]}</div>
                                            <div className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center text-lg font-bold text-white bg-gradient-to-br ${rankColors[idx]} shadow-lg mb-3`}>
                                                {u.name?.charAt(0)?.toUpperCase()}
                                            </div>
                                            <div className="font-semibold text-sm font-display truncate" style={{ color: 'var(--color-text)' }}>{u.name}</div>
                                            <div className="text-xl font-bold font-display gradient-text mt-1">{u.totalXP || 0}</div>
                                            <div className="text-[10px]" style={{ color: 'var(--color-text-dim)' }}>XP</div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Rest of list */}
                        <div className="space-y-2">
                            {users.slice(users.length >= 3 ? 3 : 0).map((user, i) => {
                                const rank = users.length >= 3 ? i + 4 : i + 1;
                                return (
                                    <div key={user._id} className="bento-card p-4 flex items-center gap-4">
                                        <div className="w-10 text-center">
                                            <span className="text-sm font-bold" style={{ color: 'var(--color-text-dim)' }}>#{rank}</span>
                                        </div>
                                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white flex-shrink-0 bg-gradient-to-br from-primary to-secondary">
                                            {user.name?.charAt(0)?.toUpperCase()}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-medium text-sm truncate" style={{ color: 'var(--color-text-secondary)' }}>{user.name}</div>
                                            <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--color-text-dim)' }}>
                                                <span className="flex items-center gap-1"><Flame size={10} className="text-orange-400" /> {user.streak?.current || 0} day streak</span>
                                                <span className="flex items-center gap-1"><Medal size={10} /> {user.badges?.length || 0} badges</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-bold text-lg font-display gradient-text">{user.totalXP || 0}</div>
                                            <div className="text-[10px]" style={{ color: 'var(--color-text-dim)' }}>XP</div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
