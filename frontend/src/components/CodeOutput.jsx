import { useMemo } from 'react';

export default function CodeOutput({ code, language }) {
    const output = useMemo(() => {
        if (!code) return [];
        try {
            const logs = [];
            const fakeConsole = {
                log: (...args) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ')),
                error: (...args) => logs.push('❌ ' + args.join(' ')), warn: (...args) => logs.push('⚠️ ' + args.join(' ')),
                info: (...args) => logs.push('ℹ️ ' + args.join(' '))
            };
            if (language === 'javascript') { const fn = new Function('console', code); fn(fakeConsole); }
            else if (language === 'html') { logs.push('📄 HTML preview not available in console'); }
            else if (language === 'css') { logs.push('🎨 CSS output not available in console'); }
            return logs.length > 0 ? logs : ['✅ Code executed successfully (no output)'];
        } catch (err) { return [`❌ ${err.message}`]; }
    }, [code, language]);

    return (
        <div className="font-mono text-sm space-y-1.5">
            <div className="flex items-center gap-3 pb-3 mb-3" style={{ borderBottom: '1px solid var(--color-border)' }}>
                <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
                </div>
                <span className="text-xs" style={{ color: 'var(--color-text-dim)' }}>Terminal — {language}</span>
            </div>
            {output.map((line, i) => (
                <div key={i} className="text-sm py-0.5" style={{ color: line.startsWith('❌') ? '#ef4444' : line.startsWith('⚠️') ? '#f59e0b' : 'var(--color-text-secondary)' }}>
                    <span style={{ color: 'var(--color-text-dim)' }} className="mr-2 text-xs select-none">{i + 1}</span>{line}
                </div>
            ))}
        </div>
    );
}
