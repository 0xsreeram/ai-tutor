import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Mail, Lock, User, AlertCircle, Sparkles, Github, Chrome, Check } from 'lucide-react';

const tracks = [
    { value: 'fullstack', label: 'Full-Stack Developer', emoji: '🚀', desc: 'All 9 topics + projects', color: 'from-violet-500 to-purple-600' },
    { value: 'frontend', label: 'Frontend Developer', emoji: '🎨', desc: 'HTML, CSS, JS, React', color: 'from-cyan-500 to-teal-500' },
    { value: 'backend', label: 'Backend Developer', emoji: '⚙️', desc: 'Node, Express, MongoDB', color: 'from-emerald-500 to-green-500' }
];

export default function Signup() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [track, setTrack] = useState('fullstack');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(name, email, password, track);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const passwordStrength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;
    const strengthColors = ['', 'bg-red-400', 'bg-amber-400', 'bg-emerald-400'];
    const strengthLabels = ['', 'Weak', 'Good', 'Strong'];

    return (
        <div className="min-h-screen pt-16 flex">
            {/* Left aurora panel */}
            <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center p-12 overflow-hidden">
                <div className="absolute inset-0 aurora-bg" />
                <div className="absolute top-1/3 right-1/3 w-[450px] h-[450px] rounded-full blur-[140px] aurora-animate"
                    style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(6,182,212,0.12))' }} />
                <div className="absolute bottom-1/4 left-1/4 w-[350px] h-[350px] rounded-full blur-[120px] aurora-animate"
                    style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.08), rgba(139,92,246,0.12))', animationDelay: '2s' }} />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full"
                    style={{ border: '1px solid var(--color-border)' }} />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full"
                    style={{ border: '1px solid var(--color-border)', opacity: 0.5 }} />

                <div className="relative text-center max-w-md">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-secondary to-primary flex items-center justify-center mx-auto mb-8 shadow-xl"
                        style={{ boxShadow: '0 8px 30px rgba(139,92,246,0.3)' }}>
                        <Sparkles size={36} className="text-white" />
                    </div>
                    <h2 className="text-3xl font-bold font-display mb-4" style={{ color: 'var(--color-text)' }}>Start Your<br /><span className="gradient-text">Coding Journey</span></h2>
                    <p style={{ color: 'var(--color-text-muted)' }} className="leading-relaxed">Join learners mastering full-stack development with AI-powered tutoring, interactive exercises, and real projects.</p>
                    <div className="flex justify-center gap-6 mt-8 text-sm" style={{ color: 'var(--color-text-dim)' }}>
                        <span>Free to Start</span><span style={{ color: 'var(--color-secondary)' }}>•</span><span>No Credit Card</span><span style={{ color: 'var(--color-secondary)' }}>•</span><span>Cancel Anytime</span>
                    </div>
                </div>
            </div>

            {/* Right form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center px-4 py-12">
                <div className="w-full max-w-md">
                    {/* Step dots */}
                    <div className="flex items-center justify-center gap-2 mb-6 lg:justify-start">
                        {[1, 2, 3].map(step => (
                            <div key={step} className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                                    style={{
                                        background: step <= 2 ? 'var(--color-primary-alpha)' : 'var(--color-surface-light)',
                                        color: step <= 2 ? 'var(--color-primary-light)' : 'var(--color-text-dim)',
                                        border: step <= 2 ? '1px solid var(--color-primary)' : '1px solid var(--color-border)'
                                    }}>
                                    {step}
                                </div>
                                {step < 3 && <div className="w-8 h-0.5 rounded" style={{ background: step < 2 ? 'var(--color-primary)' : 'var(--color-border)' }} />}
                            </div>
                        ))}
                    </div>

                    <div className="text-center mb-8 lg:text-left">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-secondary to-primary flex items-center justify-center mx-auto lg:mx-0 mb-5 shadow-xl"
                            style={{ boxShadow: '0 8px 25px rgba(139,92,246,0.3)' }}>
                            <UserPlus size={26} className="text-white" />
                        </div>
                        <h1 className="text-3xl font-bold font-display" style={{ color: 'var(--color-text)' }}>Create Account</h1>
                        <p className="text-sm mt-2" style={{ color: 'var(--color-text-dim)' }}>Start your coding journey today</p>
                    </div>

                    {error && (
                        <div className="flex items-center gap-2 p-4 mb-5 rounded-xl text-sm animate-shake"
                            style={{ background: 'var(--color-danger-alpha)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
                            <AlertCircle size={16} /> {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="text-sm mb-2 block font-medium" style={{ color: 'var(--color-text-muted)' }}>Full Name</label>
                            <div className="relative">
                                <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-dim)' }} />
                                <input type="text" value={name} onChange={e => setName(e.target.value)} className="input-field pl-11" placeholder="John Doe" required />
                            </div>
                        </div>
                        <div>
                            <label className="text-sm mb-2 block font-medium" style={{ color: 'var(--color-text-muted)' }}>Email</label>
                            <div className="relative">
                                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-dim)' }} />
                                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-field pl-11" placeholder="you@example.com" required />
                            </div>
                        </div>
                        <div>
                            <label className="text-sm mb-2 block font-medium" style={{ color: 'var(--color-text-muted)' }}>Password</label>
                            <div className="relative">
                                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-dim)' }} />
                                <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="input-field pl-11" placeholder="Min 6 characters" required minLength={6} />
                            </div>
                            {/* Password strength */}
                            {password.length > 0 && (
                                <div className="mt-2 flex items-center gap-2">
                                    <div className="flex gap-1 flex-1">
                                        {[1, 2, 3].map(level => (
                                            <div key={level} className={`h-1 flex-1 rounded-full transition-all ${level <= passwordStrength ? strengthColors[passwordStrength] : ''}`}
                                                style={{ background: level <= passwordStrength ? undefined : 'var(--color-surface-light)' }} />
                                        ))}
                                    </div>
                                    <span className="text-xs" style={{ color: passwordStrength === 3 ? '#34d399' : passwordStrength === 2 ? '#fbbf24' : '#f87171' }}>
                                        {strengthLabels[passwordStrength]}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Track cards */}
                        <div>
                            <label className="text-sm mb-3 block font-medium" style={{ color: 'var(--color-text-muted)' }}>Learning Track</label>
                            <div className="grid grid-cols-3 gap-3">
                                {tracks.map(t => (
                                    <button key={t.value} type="button" onClick={() => setTrack(t.value)}
                                        className="p-4 rounded-xl border text-center transition-all duration-200 cursor-pointer relative overflow-hidden"
                                        style={{
                                            background: track === t.value ? 'var(--color-primary-alpha)' : 'var(--color-bg)',
                                            borderColor: track === t.value ? 'var(--color-primary)' : 'var(--color-border)',
                                            boxShadow: track === t.value ? '0 0 0 1px var(--color-primary-alpha), 0 4px 15px var(--color-primary-alpha)' : 'none'
                                        }}>
                                        {track === t.value && (
                                            <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                                                <Check size={10} className="text-white" />
                                            </div>
                                        )}
                                        <div className="text-2xl mb-1.5">{t.emoji}</div>
                                        <div className="text-xs font-medium leading-tight" style={{ color: 'var(--color-text-secondary)' }}>{t.label}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5 disabled:opacity-50">
                            {loading ? <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white" /> : <><UserPlus size={18} /> Create Account</>}
                        </button>
                    </form>

                    {/* Social */}
                    <div className="mt-6">
                        <div className="relative flex items-center gap-3 my-6">
                            <div className="flex-1 h-px" style={{ background: 'var(--color-border)' }} />
                            <span className="text-xs" style={{ color: 'var(--color-text-dim)' }}>or continue with</span>
                            <div className="flex-1 h-px" style={{ background: 'var(--color-border)' }} />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <button className="btn-secondary py-3 justify-center text-sm" disabled>
                                <Chrome size={16} /> Google
                            </button>
                            <button className="btn-secondary py-3 justify-center text-sm" disabled>
                                <Github size={16} /> GitHub
                            </button>
                        </div>
                    </div>

                    <p className="text-center text-sm mt-8" style={{ color: 'var(--color-text-dim)' }}>
                        Already have an account? <Link to="/login" className="font-medium transition-colors" style={{ color: 'var(--color-primary-light)' }}>Log In</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
