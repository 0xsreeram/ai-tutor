import ReactMarkdown from 'react-markdown';

export default function MarkdownRenderer({ content, className = '' }) {
    if (!content) return null;

    return (
        <div className={`markdown-content ${className}`}>
            <ReactMarkdown
                components={{
                    a: ({ ...props }) => (
                        <a {...props} target="_blank" rel="noopener noreferrer" />
                    ),
                    code: ({ className: codeClassName, children, ...props }) => {
                        const isBlock = Boolean(codeClassName) || String(children).includes('\n');
                        if (isBlock) {
                            return (
                                <code className={codeClassName} {...props}>
                                    {children}
                                </code>
                            );
                        }
                        return <code {...props}>{children}</code>;
                    }
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}
