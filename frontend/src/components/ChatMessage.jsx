import MarkdownRenderer from './MarkdownRenderer';

export default function ChatMessage({ role, content, isStreaming = false }) {
    const isUser = role === 'user';

    return (
        <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
            <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-bold text-white flex-shrink-0 shadow-lg ${isUser ? 'bg-gradient-to-br from-emerald-500 to-teal-500' : 'bg-gradient-to-br from-primary to-secondary'}`}
                style={{ boxShadow: isUser ? '0 4px 12px rgba(16,185,129,0.2)' : '0 4px 12px rgba(6,182,212,0.2)' }}
            >
                {isUser ? 'U' : 'AI'}
            </div>
            <div
                className={`max-w-[85%] sm:max-w-[75%] px-5 py-3.5 text-sm leading-relaxed ${isUser ? 'rounded-2xl rounded-tr-sm' : 'rounded-2xl rounded-tl-sm'}`}
                style={{
                    background: isUser ? 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))' : 'var(--color-surface)',
                    border: isUser ? 'none' : '1px solid var(--color-border)',
                    borderLeft: !isUser ? '3px solid' : undefined,
                    borderImage: !isUser ? 'linear-gradient(180deg, var(--color-primary), var(--color-secondary)) 1' : undefined,
                    color: isUser ? 'white' : 'var(--color-text-secondary)',
                    boxShadow: 'var(--shadow-card)'
                }}
            >
                {isUser ? (
                    <div className="whitespace-pre-wrap">{content}</div>
                ) : (
                    <>
                        <MarkdownRenderer content={content} />
                        {isStreaming && (
                            <span className="inline-block w-2 h-4 ml-1 align-middle bg-cyan-400 animate-pulse rounded-sm" />
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
