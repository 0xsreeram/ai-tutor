import { useState, useEffect } from 'react';
import API from '../api/client';
import LessonCard from '../components/LessonCard';
import { SkeletonLessonCard } from '../components/Skeleton';
import { Bookmark, BookmarkX } from 'lucide-react';

export default function Bookmarks() {
    const [bookmarks, setBookmarks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        API.get('/users/bookmarks').then(res => { setBookmarks(res.data); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    return (
        <div className="min-h-screen pb-10 px-4 sm:px-6 pt-6">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center flex-shrink-0 shadow-lg"
                        style={{ boxShadow: '0 4px 15px rgba(245,158,11,0.3)' }}>
                        <Bookmark size={22} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>Bookmarks</h1>
                        <p className="text-sm" style={{ color: 'var(--color-text-dim)' }}>Your saved lessons for quick access</p>
                    </div>
                </div>

                {loading ? (
                    <div className="space-y-3">{[1, 2, 3].map(i => <SkeletonLessonCard key={i} />)}</div>
                ) : bookmarks.length === 0 ? (
                    <div className="bento-card p-16 text-center">
                        <BookmarkX size={48} className="mx-auto mb-4" style={{ color: 'var(--color-text-faint)' }} />
                        <h3 className="text-lg font-semibold font-display" style={{ color: 'var(--color-text-secondary)' }}>No bookmarks yet</h3>
                        <p className="text-sm mt-1" style={{ color: 'var(--color-text-dim)' }}>Bookmark lessons from the Modules page to save them here</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {bookmarks.map(lesson => <LessonCard key={lesson._id} lesson={lesson} />)}
                    </div>
                )}
            </div>
        </div>
    );
}
