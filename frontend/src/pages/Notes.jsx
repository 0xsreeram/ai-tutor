import { useState, useEffect } from 'react';
import API from '../api/client';
import { useToast } from '../context/ToastContext';
import { StickyNote, Plus, Trash2, Save, X, Loader2 } from 'lucide-react';

const noteColors = {
    default: { bg: 'var(--color-surface)', border: 'var(--color-border)' },
    blue: { bg: 'rgba(6,182,212,0.08)', border: 'rgba(6,182,212,0.2)' },
    green: { bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)' },
    amber: { bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' },
    rose: { bg: 'rgba(244,63,94,0.08)', border: 'rgba(244,63,94,0.2)' }
};

export default function Notes() {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ title: '', content: '', color: 'default' });
    const [saving, setSaving] = useState(false);
    const toast = useToast();

    useEffect(() => {
        API.get('/notes').then(res => { setNotes(res.data); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    const openNew = () => { setForm({ title: '', content: '', color: 'default' }); setEditing('new'); };
    const openEdit = (note) => { setForm({ title: note.title, content: note.content, color: note.color || 'default' }); setEditing(note._id); };

    const saveNote = async () => {
        if (!form.title.trim()) { toast.warning('Title is required'); return; }
        setSaving(true);
        try {
            if (editing === 'new') {
                const { data } = await API.post('/notes', form);
                setNotes(prev => [data, ...prev]);
                toast.success('Note created!');
            } else {
                const { data } = await API.put(`/notes/${editing}`, form);
                setNotes(prev => prev.map(n => n._id === editing ? data : n));
                toast.success('Note updated!');
            }
            setEditing(null);
        } catch { toast.error('Failed to save note'); }
        setSaving(false);
    };

    const deleteNote = async (id) => {
        try {
            await API.delete(`/notes/${id}`);
            setNotes(prev => prev.filter(n => n._id !== id));
            toast.success('Note deleted');
        } catch { toast.error('Failed to delete note'); }
    };

    return (
        <div className="min-h-screen pb-10 px-4 sm:px-6 pt-6">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center flex-shrink-0 shadow-lg"
                            style={{ boxShadow: '0 4px 15px rgba(245,158,11,0.3)' }}>
                            <StickyNote size={22} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold font-display" style={{ color: 'var(--color-text)' }}>Notes</h1>
                            <p className="text-sm" style={{ color: 'var(--color-text-dim)' }}>{notes.length} notes</p>
                        </div>
                    </div>
                    <button onClick={openNew} className="btn-primary py-2.5 px-5 text-sm"><Plus size={16} /> New Note</button>
                </div>

                {/* Edit modal */}
                {editing && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setEditing(null)} />
                        <div className="relative w-full max-w-lg bento-card p-6 animate-scale-in">
                            <div className="flex items-center justify-between mb-5">
                                <h3 className="font-semibold font-display" style={{ color: 'var(--color-text)' }}>{editing === 'new' ? 'New Note' : 'Edit Note'}</h3>
                                <button onClick={() => setEditing(null)} className="p-1.5 rounded-xl hover:bg-white/10 transition-colors" style={{ color: 'var(--color-text-dim)' }}><X size={18} /></button>
                            </div>
                            <input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="input-field mb-3" placeholder="Note title..." />
                            <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} className="input-field resize-none mb-3" rows={6} placeholder="Write your notes..." />
                            <div className="flex items-center gap-2 mb-4">
                                <span className="text-xs" style={{ color: 'var(--color-text-dim)' }}>Color:</span>
                                {Object.keys(noteColors).map(c => (
                                    <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                                        className="w-7 h-7 rounded-xl border-2 transition-all hover:scale-110"
                                        style={{ background: noteColors[c].bg, borderColor: form.color === c ? 'var(--color-primary)' : noteColors[c].border }} />
                                ))}
                            </div>
                            <button onClick={saveNote} disabled={saving} className="btn-primary w-full justify-center py-3">
                                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save Note
                            </button>
                        </div>
                    </div>
                )}

                {loading ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3].map(i => <div key={i} className="bento-card shimmer h-40" />)}
                    </div>
                ) : notes.length === 0 ? (
                    <div className="bento-card p-16 text-center">
                        <StickyNote size={48} className="mx-auto mb-4" style={{ color: 'var(--color-text-faint)' }} />
                        <h3 className="text-lg font-semibold font-display" style={{ color: 'var(--color-text-secondary)' }}>No notes yet</h3>
                        <p className="text-sm mt-1" style={{ color: 'var(--color-text-dim)' }}>Create your first note to get started</p>
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {notes.map(note => (
                            <div key={note._id} className="bento-card p-5 cursor-pointer group"
                                style={{ background: noteColors[note.color || 'default']?.bg, borderColor: noteColors[note.color || 'default']?.border }}
                                onClick={() => openEdit(note)}>
                                <div className="flex items-start justify-between mb-2">
                                    <h3 className="font-semibold text-sm font-display truncate" style={{ color: 'var(--color-text-secondary)' }}>{note.title}</h3>
                                    <button onClick={e => { e.stopPropagation(); deleteNote(note._id); }}
                                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-xl text-red-400/60 hover:text-red-400 hover:bg-red-400/10 transition-all">
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                                <p className="text-xs line-clamp-3" style={{ color: 'var(--color-text-muted)' }}>{note.content || 'Empty note'}</p>
                                {note.lessonId && <div className="text-[10px] mt-2 px-2.5 py-1 rounded-lg inline-block" style={{ background: 'var(--color-primary-alpha)', color: 'var(--color-primary-light)' }}>{note.lessonId.title}</div>}
                                <div className="text-[10px] mt-2" style={{ color: 'var(--color-text-faint)' }}>{new Date(note.updatedAt).toLocaleDateString()}</div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
