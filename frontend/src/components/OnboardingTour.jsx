import { useState } from 'react';
import { ChevronRight, X, Sparkles, BookOpen, Code2, MessageSquare, BarChart3 } from 'lucide-react';

const steps = [
    { target: 'dashboard', title: 'Welcome to AI Tutor! 🎉', message: 'This is your Dashboard — your learning command center. Here you can see your progress, recommended lessons, and quick actions.', icon: Sparkles },
    { target: 'modules', title: 'Learning Modules 📚', message: 'Browse 9+ topics across HTML, CSS, JavaScript, React, Node.js and more. Filter by topic and start learning!', icon: BookOpen },
    { target: 'editor', title: 'Code Editor 💻', message: 'Write, run, and debug code right in your browser. Get AI code reviews, debugging help, and explanations.', icon: Code2 },
    { target: 'chat', title: 'AI Tutor Chat 🤖', message: 'Ask your personal AI tutor anything about full-stack development. Get instant, personalized answers.', icon: MessageSquare },
    { target: 'progress', title: 'Track Your Progress 📊', message: 'Monitor your learning journey with detailed analytics, quiz scores, and completion stats. Keep up the streak!', icon: BarChart3 }
];

export default function OnboardingTour({ onComplete }) {
    const [step, setStep] = useState(0);
    const [visible, setVisible] = useState(true);

    if (!visible) return null;

    const current = steps[step];
    const isLast = step === steps.length - 1;

    const handleNext = () => { if (isLast) { setVisible(false); onComplete?.(); } else setStep(s => s + 1); };
    const handleSkip = () => { setVisible(false); onComplete?.(); };

    return (
        <div className="fixed inset-0 z-[90] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleSkip} />
            <div className="relative w-full max-w-md mx-4 bento-card p-7 animate-scale-in" style={{ boxShadow: '0 25px 50px rgba(0,0,0,0.5)' }}>
                <button onClick={handleSkip} className="absolute top-4 right-4 p-1.5 rounded-xl hover:bg-white/10 transition-colors" style={{ color: 'var(--color-text-dim)' }}>
                    <X size={18} />
                </button>

                {/* Step indicators */}
                <div className="flex gap-1.5 mb-6">
                    {steps.map((_, i) => (
                        <div key={i} className="h-1.5 flex-1 rounded-full transition-all duration-500"
                            style={{ background: i <= step ? 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))' : 'var(--color-surface-light)' }} />
                    ))}
                </div>

                <div className="flex items-center gap-3 mb-5">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0 shadow-lg"
                        style={{ boxShadow: '0 4px 15px rgba(6,182,212,0.3)' }}>
                        <current.icon size={26} className="text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg font-display" style={{ color: 'var(--color-text)' }}>{current.title}</h3>
                        <p className="text-xs" style={{ color: 'var(--color-text-dim)' }}>Step {step + 1} of {steps.length}</p>
                    </div>
                </div>

                <p className="text-sm leading-relaxed mb-7" style={{ color: 'var(--color-text-muted)' }}>{current.message}</p>

                <div className="flex items-center justify-between">
                    <button onClick={handleSkip} className="text-sm px-4 py-2 rounded-xl transition-colors" style={{ color: 'var(--color-text-dim)' }}>
                        Skip Tour
                    </button>
                    <button onClick={handleNext} className="btn-primary py-2.5 px-6 text-sm">
                        {isLast ? 'Get Started' : 'Next'} <ChevronRight size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}
