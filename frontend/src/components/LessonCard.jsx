import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const topicColors = {
    html: 'from-orange-400 to-red-500', css: 'from-blue-400 to-indigo-500', javascript: 'from-yellow-400 to-amber-500',
    react: 'from-cyan-400 to-blue-500', nodejs: 'from-green-400 to-emerald-500', expressjs: 'from-slate-400 to-zinc-500',
    databases: 'from-purple-400 to-violet-500', git: 'from-red-400 to-rose-500', 'system-design': 'from-primary to-secondary'
};

export default function LessonCard({ lesson }) {
    const gradient = topicColors[lesson.topic] || 'from-primary to-secondary';

    return (
        <Link to={`/lesson/${lesson._id}`} className="bento-card p-5 flex group transition-all duration-300">
            <div className={`w-1.5 rounded-full bg-gradient-to-b ${gradient} flex-shrink-0 mr-4 self-stretch`} />
            <div className="flex-1 min-w-0">
                <h3 className="font-semibold font-display text-base group-hover:text-cyan-300 transition-colors truncate" style={{ color: 'var(--color-text-secondary)' }}>{lesson.title}</h3>
                <p className="text-sm mt-1 line-clamp-2" style={{ color: 'var(--color-text-muted)' }}>{lesson.description}</p>
                <div className="flex items-center gap-3 mt-3 text-xs" style={{ color: 'var(--color-text-faint)' }}>
                    <span className="px-2.5 py-1 rounded-lg" style={{ background: 'var(--color-primary-alpha)', color: 'var(--color-primary-light)' }}>{lesson.topic}</span>
                    <span>{lesson.difficulty}</span>
                    <span>{lesson.estimatedMinutes} min</span>
                </div>
            </div>
            <ArrowRight size={18} className="self-center ml-3 opacity-0 group-hover:opacity-100 transition-all duration-300 -translate-x-2 group-hover:translate-x-0" style={{ color: 'var(--color-primary-light)' }} />
        </Link>
    );
}
