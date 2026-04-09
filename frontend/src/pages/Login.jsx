import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Mail, Lock, AlertCircle, Sparkles, Github, Chrome } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen pt-16 flex">
            {/* Left aurora panel */}
            <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center p-12 overflow-hidden">
                <div className="absolute inset-0 aurora-bg" />
                <div className="absolute top-1/3 left-1/3 w-[450px] h-[450px] rounded-full blur-[140px] aurora-animate"
                    style={{ background: 'linear-gradient(135deg, rgba(6,182,212,0.15), rgba(139,92,246,0.12))' }} />
                <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] rounded-full blur-[120px] aurora-animate"
                    style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.12), rgba(245,158,11,0.08))', animationDelay: '2s' }} />
                {/* Decorative rings */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full"
                    style={{ border: '1px solid var(--color-border)' }} />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full"
                    style={{ border: '1px solid var(--color-border)', opacity: 0.5 }} />

                <div className="relative text-center max-w-md">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto mb-8 shadow-xl"
                        style={{ boxShadow: '0 8px 30px rgba(6,182,212,0.3)' }}>
                        <Sparkles size={36} className="text-white" />
                    </div>
                    <h2 className="text-3xl font-bold font-display mb-4" style={{ color: 'var(--color-text)' }}>Welcome Back to<br /><span className="gradient-text">AI Tutor</span></h2>
                    <p style={{ color: 'var(--color-text-muted)' }} className="leading-relaxed">Continue your coding journey with personalized AI-powered lessons, code reviews, and project guidance.</p>
                    <div className="flex justify-center gap-6 mt-8 text-sm" style={{ color: 'var(--color-text-dim)' }}>
                        <span>7 AI Agents</span><span style={{ color: 'var(--color-primary)' }}>•</span><span>9+ Topics</span><span style={{ color: 'var(--color-primary)' }}>•</span><span>Free</span>
                    </div>
                </div>
            </div>

            {/* Right form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center px-4 py-12">
                <div className="w-full max-w-md">
                    <div className="text-center mb-8 lg:text-left">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center mx-auto lg:mx-0 mb-5 shadow-xl"
                            style={{ boxShadow: '0 8px 25px rgba(6,182,212,0.3)' }}>
                            <LogIn size={26} className="text-white" />
                        </div>
                        <h1 className="text-3xl font-bold font-display" style={{ color: 'var(--color-text)' }}>Log In</h1>
                        <p className="text-sm mt-2" style={{ color: 'var(--color-text-dim)' }}>Enter your credentials to continue learning</p>
                    </div>

                    {error && (
                        <div className="flex items-center gap-2 p-4 mb-5 rounded-xl text-sm animate-shake"
                            style={{ background: 'var(--color-danger-alpha)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
                            <AlertCircle size={16} /> {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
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
                                <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="input-field pl-11" placeholder="••••••••" required />
                            </div>
                        </div>
                        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5 disabled:opacity-50">
                            {loading ? <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white" /> : <><LogIn size={18} /> Log In</>}
                        </button>
                    </form>

                    {/* Social login placeholders */}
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
                        Don't have an account? <Link to="/signup" className="font-medium transition-colors" style={{ color: 'var(--color-primary-light)' }}>Sign Up</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
