import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import API from '../api/client';
import { Settings as SettingsIcon, User, Moon, Sun, Bell, Eye, Save, Loader2 } from 'lucide-react';

export default function Settings() {
    const { user, updateUser } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const toast = useToast();
    const [profile, setProfile] = useState({ name: '', bio: '', learningTrack: 'fullstack' });
    const [prefs, setPrefs] = useState({ emailNotifications: true, showOnLeaderboard: true });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState('');

    useEffect(() => {
        API.get('/users/profile').then(res => {
            setProfile({ name: res.data.name, bio: res.data.bio || '', learningTrack: res.data.learningTrack });
            if (res.data.preferences) setPrefs(res.data.preferences);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    const saveProfile = async () => {
        setSaving('profile');
        try {
            const { data } = await API.put('/users/profile', profile);
            updateUser({ name: data.name, bio: data.bio, learningTrack: data.learningTrack });
            toast.success('Profile updated!');
        }
        catch { toast.error('Failed to update profile'); }
        setSaving('');
    };

    const savePrefs = async () => {
        setSaving('prefs');
        try { await API.put('/users/preferences', prefs); toast.success('Preferences saved!'); }
        catch { toast.error('Failed to save preferences'); }
        setSaving('');
    };

    if (loading) return <div className="min-h-screen pt-6 flex items-center justify-center"><Loader2 className="animate-spin" size={32} style={{ color: 'var(--color-primary)' }} /></div>;

    return (
        <div className="min-h-screen pb-10 px-4 sm:px-6 pt-6">
            <div className="max-w-3xl mx-auto">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-secondary to-purple-600 flex items-center justify-center flex-shrink-0 shadow-lg"
                        style={{ boxShadow: '0 4px 15px rgba(139,92,246,0.3)' }}>
                        <SettingsIcon size={22} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>Settings</h1>
                        <p className="text-sm" style={{ color: 'var(--color-text-dim)' }}>Manage your profile and preferences</p>
                    </div>
                </div>

                {/* Profile */}
                <div className="bento-card p-6 mb-6">
                    <h2 className="text-base font-semibold font-display mb-5 flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                        <User size={18} style={{ color: 'var(--color-primary)' }} /> Profile
                    </h2>
                    <div className="space-y-5">
                        <div className="flex items-center gap-4 mb-5">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-2xl font-bold text-white shadow-lg relative"
                                style={{ boxShadow: '0 4px 15px rgba(6,182,212,0.3)' }}>
                                {profile.name?.charAt(0)?.toUpperCase() || 'U'}
                                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-400 border-2 flex items-center justify-center" style={{ borderColor: 'var(--color-surface)' }}>
                                    <div className="w-2 h-2 rounded-full bg-white" />
                                </div>
                            </div>
                            <div>
                                <div className="font-semibold" style={{ color: 'var(--color-text)' }}>{user?.email}</div>
                                <div className="text-sm" style={{ color: 'var(--color-text-dim)' }}>Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'recently'}</div>
                            </div>
                        </div>
                        <div>
                            <label className="text-sm mb-2 block font-medium" style={{ color: 'var(--color-text-muted)' }}>Name</label>
                            <input type="text" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} className="input-field" />
                        </div>
                        <div>
                            <label className="text-sm mb-2 block font-medium" style={{ color: 'var(--color-text-muted)' }}>Bio</label>
                            <textarea value={profile.bio} onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))} className="input-field resize-none" rows={3} placeholder="Tell us about yourself..." maxLength={200} />
                            <div className="text-xs text-right mt-1" style={{ color: 'var(--color-text-dim)' }}>{profile.bio.length}/200</div>
                        </div>
                        <div>
                            <label className="text-sm mb-2 block font-medium" style={{ color: 'var(--color-text-muted)' }}>Learning Track</label>
                            <select value={profile.learningTrack} onChange={e => setProfile(p => ({ ...p, learningTrack: e.target.value }))}
                                className="input-field" style={{ background: 'var(--color-bg)' }}>
                                <option value="fullstack">🚀 Full-Stack Developer</option>
                                <option value="frontend">🎨 Frontend Developer</option>
                                <option value="backend">⚙️ Backend Developer</option>
                            </select>
                        </div>
                        <button onClick={saveProfile} disabled={!!saving} className="btn-primary py-2.5 px-6 text-sm">
                            {saving === 'profile' ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save Profile
                        </button>
                    </div>
                </div>

                {/* Appearance */}
                <div className="bento-card p-6 mb-6">
                    <h2 className="text-base font-semibold font-display mb-5 flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                        {theme === 'dark' ? <Moon size={18} style={{ color: 'var(--color-primary)' }} /> : <Sun size={18} style={{ color: 'var(--color-primary)' }} />} Appearance
                    </h2>
                    <div className="flex items-center justify-between p-5 rounded-xl" style={{ background: 'var(--color-surface-light)', border: '1px solid var(--color-border)' }}>
                        <div>
                            <div className="font-medium text-sm" style={{ color: 'var(--color-text-secondary)' }}>Theme</div>
                            <div className="text-xs" style={{ color: 'var(--color-text-dim)' }}>Switch between dark and light mode</div>
                        </div>
                        <button onClick={toggleTheme} className="btn-secondary py-2.5 px-5 text-sm">
                            {theme === 'dark' ? <><Sun size={14} /> Light Mode</> : <><Moon size={14} /> Dark Mode</>}
                        </button>
                    </div>
                </div>

                {/* Preferences */}
                <div className="bento-card p-6">
                    <h2 className="text-base font-semibold font-display mb-5 flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                        <Bell size={18} style={{ color: 'var(--color-primary)' }} /> Preferences
                    </h2>
                    <div className="space-y-3">
                        {[
                            { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive learning reminders and updates', icon: Bell },
                            { key: 'showOnLeaderboard', label: 'Show on Leaderboard', desc: 'Display your profile on the public leaderboard', icon: Eye }
                        ].map(item => (
                            <div key={item.key} className="flex items-center justify-between p-5 rounded-xl" style={{ background: 'var(--color-surface-light)', border: '1px solid var(--color-border)' }}>
                                <div>
                                    <div className="font-medium text-sm" style={{ color: 'var(--color-text-secondary)' }}>{item.label}</div>
                                    <div className="text-xs" style={{ color: 'var(--color-text-dim)' }}>{item.desc}</div>
                                </div>
                                <button onClick={() => setPrefs(p => ({ ...p, [item.key]: !p[item.key] }))}
                                    className="w-12 h-7 rounded-full transition-all duration-300 relative"
                                    style={{ background: prefs[item.key] ? 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))' : 'var(--color-surface-hover)' }}>
                                    <div className="absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all duration-300"
                                        style={{ left: prefs[item.key] ? '26px' : '3px' }} />
                                </button>
                            </div>
                        ))}
                        <button onClick={savePrefs} disabled={!!saving} className="btn-primary py-2.5 px-6 text-sm mt-2">
                            {saving === 'prefs' ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save Preferences
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
