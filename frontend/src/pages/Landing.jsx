import { Link } from 'react-router-dom';
import { Sparkles, Code2, Brain, BarChart3, Zap, BookOpen, MessageSquare, FolderGit2, ArrowRight, Shield, Users } from 'lucide-react';

const features = [
    { icon: Brain, title: 'AI-Powered Tutoring', desc: '7 specialized AI agents that adapt to your pace and learning style.', color: 'from-cyan-400 to-teal-500' },
    { icon: Code2, title: 'Interactive Code Editor', desc: 'Write, run, and debug code in your browser with Monaco Editor.', color: 'from-violet-400 to-purple-500' },
    { icon: BarChart3, title: 'Progress Tracking', desc: 'Detailed analytics and personalized learning recommendations.', color: 'from-emerald-400 to-green-500' },
    { icon: Zap, title: 'Instant Feedback', desc: 'AI code reviews, debugging help, and improvement suggestions.', color: 'from-amber-400 to-yellow-500' },
    { icon: BookOpen, title: '9+ Learning Tracks', desc: 'HTML, CSS, JavaScript, React, Node.js, Express, MongoDB & more.', color: 'from-pink-400 to-rose-500' },
    { icon: FolderGit2, title: 'Project Builder', desc: 'Real-world project ideas with step-by-step implementation guides.', color: 'from-blue-400 to-indigo-500' }
];

const stats = [
    { value: '7', label: 'AI Agents', icon: Brain },
    { value: '9+', label: 'Courses', icon: BookOpen },
    { value: '50+', label: 'Exercises', icon: Code2 },
    { value: '24/7', label: 'Available', icon: Zap }
];

export default function Landing() {
    return (
        <div className="min-h-screen pt-16">
            {/* Hero */}
            <section className="relative overflow-hidden py-28 sm:py-40">
                {/* Aurora background blobs */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full blur-[140px] opacity-60 aurora-animate"
                        style={{ background: 'linear-gradient(135deg, rgba(6,182,212,0.15), rgba(139,92,246,0.12))' }} />
                    <div className="absolute bottom-1/3 right-1/4 w-[500px] h-[500px] rounded-full blur-[120px] opacity-50 aurora-animate"
                        style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.12), rgba(245,158,11,0.08))', animationDelay: '2s' }} />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full"
                        style={{ border: '1px solid var(--color-border)' }} />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full"
                        style={{ border: '1px solid var(--color-border)', opacity: 0.5 }} />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full"
                        style={{ border: '1px solid var(--color-border)', opacity: 0.25 }} />
                </div>

                <div className="relative max-w-5xl mx-auto px-4 text-center">
                    <div className="animate-fade-in inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm mb-10 gradient-border"
                        style={{ background: 'var(--color-surface-light)', color: 'var(--color-text-muted)' }}>
                        <Sparkles size={14} style={{ color: 'var(--color-primary-light)' }} /> Powered by AI Agents & OpenRouter AI
                    </div>

                    <h1 className="animate-slide-up text-5xl sm:text-7xl lg:text-8xl font-extrabold font-display tracking-tight leading-[1.05]">
                        <span className="gradient-text">Master Full-Stack</span><br />
                        <span style={{ color: 'var(--color-text)' }}>Development</span>
                    </h1>

                    <p className="opacity-0 animate-slide-up-delay mt-8 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
                        Your personal AI coding mentor that explains concepts, generates exercises, reviews your code, and guides your learning journey.
                    </p>

                    <div className="opacity-0 animate-slide-up-delay-2 mt-12 flex flex-wrap justify-center gap-4">
                        <Link to="/signup" className="btn-primary text-base px-10 py-4 shadow-lg" style={{ boxShadow: 'var(--shadow-btn)' }}>
                            <Sparkles size={18} /> Start Learning Free <ArrowRight size={16} />
                        </Link>
                        <Link to="/modules" className="btn-secondary text-base px-10 py-4">
                            <BookOpen size={18} /> Explore Courses
                        </Link>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="py-14" style={{ borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)', background: 'var(--color-bg-secondary)' }}>
                <div className="max-w-5xl mx-auto px-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
                        {stats.map((s, i) => (
                            <div key={i} className="text-center group">
                                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 group-hover:scale-110 transition-all duration-300"
                                    style={{ background: 'var(--color-primary-alpha)', border: '1px solid var(--color-border)' }}>
                                    <s.icon size={24} style={{ color: 'var(--color-primary-light)' }} />
                                </div>
                                <div className="text-4xl sm:text-5xl font-bold font-display gradient-text">{s.value}</div>
                                <div className="text-sm mt-2" style={{ color: 'var(--color-text-dim)' }}>{s.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features — Bento Grid */}
            <section className="py-24 px-4">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-3xl sm:text-5xl font-bold font-display text-center mb-4">
                        Everything You Need to <span className="gradient-text">Learn Coding</span>
                    </h2>
                    <p className="text-center max-w-2xl mx-auto mb-16" style={{ color: 'var(--color-text-dim)' }}>
                        A complete learning ecosystem powered by specialized AI agents working together.
                    </p>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {features.map((f, i) => (
                            <div key={i} className="bento-card p-7 group cursor-default">
                                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-5 group-hover:scale-110 group-hover:shadow-lg transition-all duration-300`}
                                    style={{ boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}>
                                    <f.icon size={26} className="text-white" />
                                </div>
                                <h3 className="text-lg font-semibold font-display mb-2" style={{ color: 'var(--color-text)' }}>{f.title}</h3>
                                <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Learning Tracks */}
            <section className="py-24 px-4" style={{ background: 'var(--color-bg-secondary)' }}>
                <div className="max-w-5xl mx-auto text-center">
                    <h2 className="text-3xl sm:text-5xl font-bold font-display mb-4">
                        Choose Your <span className="gradient-text">Learning Path</span>
                    </h2>
                    <p className="mb-14" style={{ color: 'var(--color-text-dim)' }}>Personalized roadmaps tailored to your career goals.</p>
                    <div className="grid sm:grid-cols-3 gap-6">
                        {[
                            { title: 'Frontend Developer', topics: 'HTML, CSS, JavaScript, React', emoji: '🎨', color: 'from-cyan-500 to-teal-500' },
                            { title: 'Backend Developer', topics: 'Node.js, Express, MongoDB, System Design', emoji: '⚙️', color: 'from-emerald-500 to-green-500' },
                            { title: 'Full-Stack Developer', topics: 'All 9 topics + Projects', emoji: '🚀', color: 'from-violet-500 to-purple-600' }
                        ].map((track, i) => (
                            <Link to="/signup" key={i} className="bento-card p-9 group cursor-pointer text-left sm:text-center">
                                <div className="text-5xl mb-5">{track.emoji}</div>
                                <h3 className="text-xl font-bold font-display mb-3" style={{ color: 'var(--color-text)' }}>{track.title}</h3>
                                <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{track.topics}</p>
                                <div className={`mt-5 h-1 w-0 group-hover:w-full bg-gradient-to-r ${track.color} rounded transition-all duration-500`} />
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Trust */}
            <section className="py-16 px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="grid sm:grid-cols-3 gap-6">
                        {[
                            { icon: Shield, title: 'Free Forever', desc: 'No credit card needed. Learn at your own pace.' },
                            { icon: Users, title: 'Join Learners', desc: 'Be part of a growing community of developers.' },
                            { icon: Sparkles, title: 'AI Powered', desc: 'Cutting-edge Gemini AI models guide your learning.' }
                        ].map((item, i) => (
                            <div key={i} className="text-center">
                                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-3" style={{ background: 'var(--color-primary-alpha)' }}>
                                    <item.icon size={22} style={{ color: 'var(--color-primary-light)' }} />
                                </div>
                                <h3 className="font-semibold font-display mb-1" style={{ color: 'var(--color-text)' }}>{item.title}</h3>
                                <p className="text-sm" style={{ color: 'var(--color-text-dim)' }}>{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-24 px-4">
                <div className="max-w-3xl mx-auto bento-card p-14 text-center pulse-glow relative overflow-hidden gradient-border">
                    <div className="absolute inset-0 pointer-events-none aurora-bg" />
                    <div className="relative">
                        <h2 className="text-3xl sm:text-4xl font-bold font-display mb-5">Ready to Start <span className="gradient-text">Learning</span>?</h2>
                        <p className="mb-10" style={{ color: 'var(--color-text-muted)' }}>Join and let your AI tutor guide you from beginner to full-stack developer.</p>
                        <Link to="/signup" className="btn-primary text-base px-12 py-4 shadow-lg" style={{ boxShadow: 'var(--shadow-btn)' }}>
                            <Sparkles size={18} /> Get Started Free <ArrowRight size={16} />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-10 px-4" style={{ borderTop: '1px solid var(--color-border)' }}>
                <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-4 text-sm" style={{ color: 'var(--color-text-dim)' }}>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                            <Sparkles size={12} className="text-white" />
                        </div>
                        <span>AI Tutor — Learn Full-Stack Development with AI</span>
                    </div>
                    <div>Powered by OpenRouter AI</div>
                </div>
            </footer>
        </div>
    );
}
