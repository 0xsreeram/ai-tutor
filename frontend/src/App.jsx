import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import PageTransition from './components/PageTransition';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Modules from './pages/Modules';
import Lesson from './pages/Lesson';
import CodeEditor from './pages/CodeEditor';
import Chat from './pages/Chat';
import Projects from './pages/Projects';
import Progress from './pages/Progress';
import Settings from './pages/Settings';
import Bookmarks from './pages/Bookmarks';
import Notes from './pages/Notes';
import Achievements from './pages/Achievements';
import Leaderboard from './pages/Leaderboard';

function AppContent() {
    const location = useLocation();
    const { user } = useAuth();
    const isPublicPage = ['/', '/login', '/signup'].includes(location.pathname);

    return (
        <>
            <Navbar />
            {/* Authenticated pages render inside .main-content which is offset by sidebar */}
            <div className={user && !isPublicPage ? 'main-content' : ''}>
                <AnimatePresence mode="wait">
                    <Routes location={location} key={location.pathname}>
                        <Route path="/" element={<PageTransition><Landing /></PageTransition>} />
                        <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
                        <Route path="/signup" element={<PageTransition><Signup /></PageTransition>} />
                        <Route path="/dashboard" element={<ProtectedRoute><PageTransition><Dashboard /></PageTransition></ProtectedRoute>} />
                        <Route path="/modules" element={<ProtectedRoute><PageTransition><Modules /></PageTransition></ProtectedRoute>} />
                        <Route path="/lesson/:id" element={<ProtectedRoute><PageTransition><Lesson /></PageTransition></ProtectedRoute>} />
                        <Route path="/editor" element={<ProtectedRoute><PageTransition><CodeEditor /></PageTransition></ProtectedRoute>} />
                        <Route path="/chat" element={<ProtectedRoute><PageTransition><Chat /></PageTransition></ProtectedRoute>} />
                        <Route path="/projects" element={<ProtectedRoute><PageTransition><Projects /></PageTransition></ProtectedRoute>} />
                        <Route path="/progress" element={<ProtectedRoute><PageTransition><Progress /></PageTransition></ProtectedRoute>} />
                        <Route path="/settings" element={<ProtectedRoute><PageTransition><Settings /></PageTransition></ProtectedRoute>} />
                        <Route path="/bookmarks" element={<ProtectedRoute><PageTransition><Bookmarks /></PageTransition></ProtectedRoute>} />
                        <Route path="/notes" element={<ProtectedRoute><PageTransition><Notes /></PageTransition></ProtectedRoute>} />
                        <Route path="/achievements" element={<ProtectedRoute><PageTransition><Achievements /></PageTransition></ProtectedRoute>} />
                        <Route path="/leaderboard" element={<ProtectedRoute><PageTransition><Leaderboard /></PageTransition></ProtectedRoute>} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </AnimatePresence>
            </div>
        </>
    );
}

export default function App() {
    return (
        <ThemeProvider>
            <ToastProvider>
                <AuthProvider>
                    <BrowserRouter>
                        <AppContent />
                    </BrowserRouter>
                </AuthProvider>
            </ToastProvider>
        </ThemeProvider>
    );
}
