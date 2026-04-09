import { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react';

const ToastContext = createContext(null);

let toastId = 0;

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'info', duration = 4000) => {
        const id = ++toastId;
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration);
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const toast = {
        success: (msg) => addToast(msg, 'success'),
        error: (msg) => addToast(msg, 'error'),
        info: (msg) => addToast(msg, 'info'),
        warning: (msg) => addToast(msg, 'warning')
    };

    const icons = { success: CheckCircle2, error: AlertCircle, info: Info, warning: AlertTriangle };
    const colors = {
        success: { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.25)', text: '#34d399' },
        error: { bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.25)', text: '#f87171' },
        info: { bg: 'rgba(99,102,241,0.12)', border: 'rgba(99,102,241,0.25)', text: '#818cf8' },
        warning: { bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.25)', text: '#fbbf24' }
    };

    return (
        <ToastContext.Provider value={toast}>
            {children}
            <div className="fixed bottom-4 right-4 z-[100] space-y-2 max-w-sm">
                {toasts.map(t => {
                    const Icon = icons[t.type];
                    const c = colors[t.type];
                    return (
                        <div key={t.id} className="flex items-center gap-3 px-4 py-3 rounded-xl backdrop-blur-xl shadow-xl animate-slide-up"
                            style={{ background: c.bg, border: `1px solid ${c.border}` }}>
                            <Icon size={18} style={{ color: c.text }} className="flex-shrink-0" />
                            <span className="text-sm flex-1" style={{ color: 'var(--color-text)' }}>{t.message}</span>
                            <button onClick={() => removeToast(t.id)} className="p-1 rounded hover:bg-white/10 transition-colors flex-shrink-0">
                                <X size={14} style={{ color: 'var(--color-text-dim)' }} />
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);
