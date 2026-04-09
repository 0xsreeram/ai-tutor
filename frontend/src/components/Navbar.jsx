import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { BookOpen, Code2, MessageSquare, FolderGit2, BarChart3, LayoutDashboard, LogOut, Sparkles, Menu, X, Sun, Moon, Settings, Bookmark, StickyNote, Award, Trophy, ChevronRight } from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Close sidebar on route change (mobile)
    // eslint-disable-next-line
    useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

    const mainLinks = user ? [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/modules', label: 'Modules', icon: BookOpen },
        { to: '/editor', label: 'Code Editor', icon: Code2 },
        { to: '/chat', label: 'AI Tutor', icon: MessageSquare },
        { to: '/projects', label: 'Projects', icon: FolderGit2 },
        { to: '/progress', label: 'Progress', icon: BarChart3 }
    ] : [];

    const extraLinks = user ? [
        { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
        { to: '/notes', label: 'Notes', icon: StickyNote },
        { to: '/achievements', label: 'Achievements', icon: Award },
        { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
        { to: '/settings', label: 'Settings', icon: Settings }
    ] : [];

    // -- Public Navbar (no user) --
    if (!user) {
        return (
            <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl backdrop-saturate-150 border-b" style={{ background: 'color-mix(in srgb, var(--color-bg) 85%, transparent)', borderColor: 'var(--color-border)' }}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="flex items-center justify-between h-16">
                        <Link to="/" className="flex items-center gap-2.5 group">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center group-hover:scale-110 transition-transform duration-200 shadow-lg" style={{ boxShadow: '0 4px 15px rgba(6,182,212,0.3)' }}>
                                <Sparkles size={18} className="text-white" />
                            </div>
                            <span className="text-lg font-bold font-display gradient-text">AI Tutor</span>
                        </Link>
                        <div className="flex items-center gap-3">
                            <button onClick={toggleTheme}
                                className="p-2.5 rounded-xl transition-all duration-200 hover:scale-105"
                                style={{ color: 'var(--color-text-faint)', background: 'var(--color-surface-light)' }}
                                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
                                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                            </button>
                            <Link to="/login" className="btn-secondary text-sm py-2 px-5">Log In</Link>
                            <Link to="/signup" className="btn-primary text-sm py-2 px-5">Sign Up</Link>
                        </div>
                    </div>
                </div>
            </nav>
        );
    }

    // -- Authenticated: Sidebar + Top bar --
    const currentLabel = mainLinks.find(l => l.to === location.pathname)?.label ||
                         extraLinks.find(l => l.to === location.pathname)?.label ||
                         'Page';

    return (
        <>
            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="px-5 py-5 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg" style={{ boxShadow: '0 4px 15px rgba(6,182,212,0.3)' }}>
                            <Sparkles size={20} className="text-white" />
                        </div>
                        <span className="text-xl font-bold font-display gradient-text">AI Tutor</span>
                    </div>

                    {/* User card */}
                    <div className="mx-4 mb-5 p-3 rounded-xl" style={{ background: 'var(--color-surface-light)', border: '1px solid var(--color-border)' }}>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                                {user.name?.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                                <div className="font-semibold text-sm truncate" style={{ color: 'var(--color-text)' }}>{user.name}</div>
                                <div className="text-xs truncate" style={{ color: 'var(--color-text-dim)' }}>{user.email}</div>
                            </div>
                        </div>
                    </div>

                    {/* Main nav links */}
                    <div className="px-3 space-y-1 flex-1">
                        <div className="text-[10px] font-semibold uppercase tracking-wider px-3 mb-2" style={{ color: 'var(--color-text-dim)' }}>Main</div>
                        {mainLinks.map((link) => (
                            <Link key={link.to} to={link.to}
                                className={`sidebar-link ${location.pathname === link.to ? 'active' : ''}`}>
                                <link.icon size={18} />
                                {link.label}
                            </Link>
                        ))}

                        <div className="text-[10px] font-semibold uppercase tracking-wider px-3 mb-2 mt-6" style={{ color: 'var(--color-text-dim)' }}>More</div>
                        {extraLinks.map((link) => (
                            <Link key={link.to} to={link.to}
                                className={`sidebar-link ${location.pathname === link.to ? 'active' : ''}`}>
                                <link.icon size={18} />
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Bottom actions */}
                    <div className="px-3 pb-5 space-y-2 mt-auto">
                        <button onClick={toggleTheme}
                            className="sidebar-link w-full"
                            style={{ color: 'var(--color-text-faint)' }}>
                            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                        </button>
                        <button onClick={logout}
                            className="sidebar-link w-full text-red-400/70 hover:text-red-400 hover:bg-red-400/10">
                            <LogOut size={18} />
                            Log Out
                        </button>
                    </div>
                </div>
            </aside>

            {/* Mobile overlay */}
            <div
                className={`sidebar-overlay ${sidebarOpen ? 'visible' : ''}`}
                onClick={() => setSidebarOpen(false)}
            />

            {/* Top bar — rendered inside main-content area (App.jsx handles the margin) */}
            <header className="sticky top-0 z-30 backdrop-blur-xl backdrop-saturate-150 border-b px-6"
                style={{ background: 'color-mix(in srgb, var(--color-bg) 85%, transparent)', borderColor: 'var(--color-border)', height: 'var(--topbar-height)' }}>
                <div className="flex items-center justify-between h-full">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-2 rounded-xl transition-all" style={{ color: 'var(--color-text-faint)', background: 'var(--color-surface-light)' }}>
                            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                        <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-text-dim)' }}>
                            <ChevronRight size={14} />
                            <span className="font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                                {currentLabel}
                            </span>
                        </div>
                    </div>
                    
                    {/* Centered Desktop Menu Bar */}
                    <div className="hidden lg:flex flex-1 items-center justify-center gap-8 px-4">
                        {mainLinks.map((link) => (
                            <Link key={link.to} to={link.to}
                                className={`flex items-center gap-2 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 ${location.pathname === link.to ? 'gradient-text' : ''}`}
                                style={{ color: location.pathname === link.to ? 'inherit' : 'var(--color-text-faint)' }}>
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    <div className="flex items-center gap-3">
                        <button onClick={toggleTheme}
                            className="p-2.5 rounded-xl transition-all duration-200 hover:scale-105 hidden sm:flex"
                            style={{ color: 'var(--color-text-faint)', background: 'var(--color-surface-light)' }}
                            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
                            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                        </button>
                        <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-full" style={{ background: 'var(--color-surface-light)', border: '1px solid var(--color-border)' }}>
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-[11px] font-bold text-white">
                                {user.name?.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{user.name}</span>
                        </div>
                    </div>
                </div>
            </header>
        </>
    );
}
