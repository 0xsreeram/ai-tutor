import { useState, useEffect, useMemo } from 'react';
import API from '../api/client';
import LessonCard from '../components/LessonCard';
import { SkeletonLessonCard } from '../components/Skeleton';
import { BookOpen, Search, Filter } from 'lucide-react';

const topics = ['all', 'html', 'css', 'javascript', 'react', 'nodejs', 'expressjs', 'databases', 'git', 'system-design'];
const topicLabels = { all: 'All Topics', html: 'HTML', css: 'CSS', javascript: 'JavaScript', react: 'React', nodejs: 'Node.js', expressjs: 'Express.js', databases: 'Databases', git: 'Git', 'system-design': 'System Design' };
const topicIcons = { all: '📚', html: '🌐', css: '🎨', javascript: '⚡', react: '⚛️', nodejs: '🟢', expressjs: '🚂', databases: '🗄️', git: '📦', 'system-design': '🏗️' };

export default function Modules() {
    const [lessons, setLessons] = useState([]);
    const [activeTopic, setActiveTopic] = useState('all');
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        API.get('/lessons').then(res => { setLessons(res.data); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    const filtered = useMemo(() => {
        let result = lessons;
        if (activeTopic !== 'all') result = result.filter(l => l.topic === activeTopic);
        if (search) result = result.filter(l => l.title.toLowerCase().includes(search.toLowerCase()) || l.description.toLowerCase().includes(search.toLowerCase()));
        return result;
    }, [activeTopic, search, lessons]);

    return (
        <div className="min-h-screen pb-10 px-4 sm:px-6 pt-6">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0 shadow-lg"
                        style={{ boxShadow: '0 4px 15px rgba(6,182,212,0.3)' }}>
                        <BookOpen size={22} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>Learning Modules</h1>
                        <p className="text-sm" style={{ color: 'var(--color-text-dim)' }}>{lessons.length} lessons across 9 topics</p>
                    </div>
                </div>

                {/* Search & Filter */}
                <div className="bento-card p-5 mb-6">
                    <div className="relative">
                        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-dim)' }} />
                        <input type="text" value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-11" placeholder="Search lessons..." />
                    </div>
                    <div className="flex flex-wrap gap-2 mt-4">
                        {topics.map(topic => (
                            <button key={topic} onClick={() => setActiveTopic(topic)}
                                className="px-4 py-2 rounded-xl text-xs font-medium transition-all duration-200 flex items-center gap-2"
                                style={{
                                    background: activeTopic === topic ? 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))' : 'var(--color-surface-light)',
                                    color: activeTopic === topic ? 'white' : 'var(--color-text-muted)',
                                    boxShadow: activeTopic === topic ? '0 4px 12px var(--color-primary-alpha)' : 'none',
                                    border: activeTopic === topic ? 'none' : '1px solid var(--color-border)'
                                }}>
                                <span>{topicIcons[topic]}</span>
                                {topicLabels[topic]}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Lessons */}
                {loading ? (
                    <div className="grid sm:grid-cols-2 gap-4">
                        {[1, 2, 3, 4, 5, 6].map(i => <SkeletonLessonCard key={i} />)}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="bento-card p-16 text-center">
                        <Filter size={40} className="mx-auto mb-4" style={{ color: 'var(--color-text-faint)' }} />
                        <h3 className="text-lg font-semibold font-display" style={{ color: 'var(--color-text-secondary)' }}>No lessons found</h3>
                        <p className="text-sm mt-1" style={{ color: 'var(--color-text-dim)' }}>Try a different topic or search term</p>
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 gap-4">
                        {filtered.map(lesson => <LessonCard key={lesson._id} lesson={lesson} />)}
                    </div>
                )}
            </div>
        </div>
    );
}
