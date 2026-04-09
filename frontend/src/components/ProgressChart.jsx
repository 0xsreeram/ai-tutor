export default function ProgressChart({ completed = 0, total = 9 }) {
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    const radius = 56, strokeWidth = 12, circumference = 2 * Math.PI * radius;
    const offset = circumference - (pct / 100) * circumference;

    return (
        <div className="flex flex-col items-center">
            <svg width="150" height="150" viewBox="0 0 150 150">
                <circle cx="75" cy="75" r={radius} fill="none" stroke="var(--color-surface-light)" strokeWidth={strokeWidth} />
                <circle cx="75" cy="75" r={radius} fill="none" stroke="url(#auroraProgressGrad)" strokeWidth={strokeWidth}
                    strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
                    transform="rotate(-90 75 75)" style={{ transition: 'stroke-dashoffset 1s ease', filter: 'drop-shadow(0 0 6px rgba(6,182,212,0.3))' }} />
                <defs>
                    <linearGradient id="auroraProgressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#06b6d4" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                </defs>
                <text x="75" y="70" textAnchor="middle" className="text-2xl font-bold" style={{ fontFamily: 'Outfit, Inter, sans-serif' }} fill="var(--color-text)">{pct}%</text>
                <text x="75" y="90" textAnchor="middle" className="text-xs" fill="var(--color-text-dim)">{completed}/{total} Done</text>
            </svg>
        </div>
    );
}
