import { useState, useRef, useEffect } from 'react';
import API from '../api/client';
import ChatMessage from '../components/ChatMessage';
import { Send, Sparkles, Trash2, Lightbulb } from 'lucide-react';

const quickPrompts = [
    'Explain closures in JavaScript',
    'How does React useState work?',
    'What is REST API design?',
    'Explain CSS Flexbox vs Grid',
    'How to connect Node.js to MongoDB?',
    'What is Git branching strategy?'
];

export default function Chat() {
    const [messages, setMessages] = useState([
        { role: 'assistant', content: "👋 Hi! I'm your AI coding tutor. Ask me anything about full-stack development — concepts, debugging, code reviews, project ideas, or career advice. Let's learn together!" }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    const sendMessage = async (text) => {
        const message = text || input.trim();
        if (!message || loading) return;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: message }]);
        setLoading(true);
        try {
            const { data } = await API.post('/ai/chat', { message });
            setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
        } catch {
            setMessages(prev => [...prev, { role: 'assistant', content: '❌ Sorry, I couldn\'t process your request. Please check your API key and try again.' }]);
        }
        setLoading(false);
        inputRef.current?.focus();
    };

    const handleKeyDown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

    return (
        <div className="h-[calc(100vh-var(--topbar-height))]">
            <div className="h-full flex flex-col max-w-4xl mx-auto">
                {/* Header */}
                <div className="bento-card mx-3 mt-3 px-5 py-3.5 flex items-center justify-between" style={{ borderRadius: '16px' }}>
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg"
                            style={{ boxShadow: '0 4px 15px rgba(6,182,212,0.3)' }}>
                            <Sparkles size={20} className="text-white" />
                        </div>
                        <div>
                            <h1 className="font-semibold text-sm font-display" style={{ color: 'var(--color-text)' }}>AI Tutor</h1>
                            <p className="text-xs" style={{ color: 'var(--color-text-dim)' }}>Powered by OpenRouter AI</p>
                        </div>
                    </div>
                    <button onClick={() => setMessages([messages[0]])} className="p-2.5 rounded-xl text-red-400/60 hover:text-red-400 hover:bg-red-400/10 transition-all" title="Clear chat">
                        <Trash2 size={16} />
                    </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
                    {messages.map((msg, i) => <ChatMessage key={i} role={msg.role} content={msg.content} />)}
                    {loading && (
                        <div className="flex gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-sm font-bold text-white flex-shrink-0 shadow-lg" style={{ boxShadow: '0 4px 12px rgba(6,182,212,0.2)' }}>AI</div>
                            <div className="px-5 py-4 rounded-2xl rounded-tl-sm" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
                                <div className="flex items-center gap-1.5">
                                    <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Quick prompts */}
                {messages.length <= 1 && (
                    <div className="px-4 pb-2">
                        <div className="flex items-center gap-2 text-xs mb-3" style={{ color: 'var(--color-text-dim)' }}>
                            <Lightbulb size={12} /> Try asking:
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {quickPrompts.map((p, i) => (
                                <button key={i} onClick={() => sendMessage(p)}
                                    className="text-xs px-4 py-2 rounded-full transition-all duration-200 hover:scale-105 gradient-border"
                                    style={{ background: 'var(--color-surface-light)', color: 'var(--color-text-muted)' }}>
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Input */}
                <div className="p-3">
                    <div className="bento-card flex items-end gap-2 p-3" style={{ borderRadius: '18px' }}>
                        <textarea ref={inputRef} value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown}
                            rows={1} placeholder="Ask your AI tutor anything..."
                            className="flex-1 bg-transparent border-0 outline-none resize-none text-sm py-2 px-2"
                            style={{ color: 'var(--color-text-secondary)', maxHeight: '120px' }} />
                        <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
                            className="btn-primary p-3 rounded-xl disabled:opacity-30 flex-shrink-0">
                            <Send size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
