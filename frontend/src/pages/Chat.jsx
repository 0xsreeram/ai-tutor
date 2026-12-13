import { useState, useRef, useEffect } from 'react';
import ChatMessage from '../components/ChatMessage';
import { Send, Sparkles, Trash2, Lightbulb, Square } from 'lucide-react';

const quickPrompts = [
    'Explain closures in JavaScript',
    'How does React useState work?',
    'What is REST API design?',
    'Explain CSS Flexbox vs Grid',
    'How to connect Node.js to MongoDB?',
    'What is Git branching strategy?'
];

const WELCOME_MSG = {
    role: 'assistant',
    content: "👋 Hi! I'm your AI coding tutor. Ask me anything about full-stack development — concepts, debugging, code reviews, project ideas, or career advice. I remember our conversation context and stream responses in real time!"
};

export default function Chat() {
    const [messages, setMessages] = useState([WELCOME_MSG]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [aiMode, setAiMode] = useState('');
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);
    const abortRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => () => abortRef.current?.abort(), []);

    const stopStreaming = () => {
        abortRef.current?.abort();
        setLoading(false);
    };

    const sendMessage = async (text) => {
        const message = (text ?? input).trim();
        if (!message || loading) return;

        setInput('');
        const historyPayload = messages
            .slice(1)
            .slice(-10)
            .map((m) => ({ role: m.role, content: m.content }));

        setMessages((prev) => [
            ...prev,
            { role: 'user', content: message },
            { role: 'assistant', content: '', isStreaming: true }
        ]);
        setLoading(true);

        const controller = new AbortController();
        abortRef.current = controller;

        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/ai/chat/stream', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify({ message, history: historyPayload }),
                signal: controller.signal
            });

            if (!res.ok || !res.body) {
                throw new Error('Streaming request failed');
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const frames = buffer.split('\n\n');
                buffer = frames.pop() || '';

                for (const frame of frames) {
                    const line = frame.split('\n').find((l) => l.startsWith('data:'));
                    if (!line) continue;
                    const payloadStr = line.slice(5).trim();
                    try {
                        const data = JSON.parse(payloadStr);
                        if (data.token) {
                            setMessages((prev) => {
                                const updated = [...prev];
                                const last = updated[updated.length - 1];
                                if (last && last.role === 'assistant') {
                                    updated[updated.length - 1] = {
                                        ...last,
                                        content: last.content + data.token
                                    };
                                }
                                return updated;
                            });
                        }
                        if (data.done && data.mode) {
                            setAiMode(data.mode);
                        }
                    } catch {
                        // Ignore malformed SSE chunk
                    }
                }
            }
        } catch (err) {
            if (err.name !== 'AbortError') {
                setMessages((prev) => {
                    const updated = [...prev];
                    updated[updated.length - 1] = {
                        role: 'assistant',
                        content: '❌ Sorry, I could not process your request. Please try again.'
                    };
                    return updated;
                });
            }
        } finally {
            setMessages((prev) =>
                prev.map((m, idx) => (idx === prev.length - 1 ? { ...m, isStreaming: false } : m))
            );
            setLoading(false);
            abortRef.current = null;
            inputRef.current?.focus();
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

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
                            <div className="flex items-center gap-2">
                                <h1 className="font-semibold text-sm font-display" style={{ color: 'var(--color-text)' }}>AI Tutor</h1>
                                {aiMode && (
                                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${aiMode === 'live' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'}`}>
                                        {aiMode === 'live' ? 'Live SSE' : 'Demo Mode'}
                                    </span>
                                )}
                            </div>
                            <p className="text-xs" style={{ color: 'var(--color-text-dim)' }}>Multi-turn Streaming Tutor • OpenRouter AI</p>
                        </div>
                    </div>
                    <button
                        onClick={() => { stopStreaming(); setMessages([WELCOME_MSG]); }}
                        className="p-2.5 rounded-xl text-red-400/60 hover:text-red-400 hover:bg-red-400/10 transition-all"
                        title="Clear chat"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
                    {messages.map((msg, i) => (
                        <ChatMessage key={i} role={msg.role} content={msg.content} isStreaming={msg.isStreaming} />
                    ))}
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
                                <button
                                    key={i}
                                    onClick={() => sendMessage(p)}
                                    className="text-xs px-4 py-2 rounded-full transition-all duration-200 hover:scale-105 gradient-border"
                                    style={{ background: 'var(--color-surface-light)', color: 'var(--color-text-muted)' }}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Input */}
                <div className="p-3">
                    <div className="bento-card flex items-end gap-2 p-3" style={{ borderRadius: '18px' }}>
                        <textarea
                            ref={inputRef}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            rows={1}
                            placeholder="Ask your AI tutor anything..."
                            className="flex-1 bg-transparent border-0 outline-none resize-none text-sm py-2 px-2"
                            style={{ color: 'var(--color-text-secondary)', maxHeight: '120px' }}
                        />
                        {loading ? (
                            <button
                                onClick={stopStreaming}
                                className="btn-secondary p-3 rounded-xl flex-shrink-0 text-red-400"
                                title="Stop generating"
                            >
                                <Square size={16} />
                            </button>
                        ) : (
                            <button
                                onClick={() => sendMessage()}
                                disabled={!input.trim()}
                                className="btn-primary p-3 rounded-xl disabled:opacity-30 flex-shrink-0"
                            >
                                <Send size={16} />
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
