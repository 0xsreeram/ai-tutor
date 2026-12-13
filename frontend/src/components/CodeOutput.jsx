import { useEffect, useMemo, useRef, useState } from 'react';
import { ShieldCheck, Terminal, Eye } from 'lucide-react';

const EXECUTION_TIMEOUT_MS = 2500;

function buildJsSandboxDoc(code, runId) {
    const serializedCode = JSON.stringify(code);
    return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body>
<script>
(function() {
  var runId = ${runId};
  function send(type, text) {
    parent.postMessage({ source: 'ai-tutor-sandbox', runId: runId, type: type, text: String(text) }, '*');
  }
  function formatArgs(args) {
    return Array.prototype.slice.call(args).map(function(a) {
      if (typeof a === 'object' && a !== null) {
        try { return JSON.stringify(a, null, 2); } catch (e) { return String(a); }
      }
      return String(a);
    }).join(' ');
  }
  console.log = function() { send('log', formatArgs(arguments)); };
  console.info = function() { send('info', 'ℹ️ ' + formatArgs(arguments)); };
  console.warn = function() { send('warn', '⚠️ ' + formatArgs(arguments)); };
  console.error = function() { send('error', '❌ ' + formatArgs(arguments)); };
  window.onerror = function(msg) { send('error', '❌ ' + msg); return true; };
  try {
    var userCode = ${serializedCode};
    (new Function(userCode))();
    send('done', '');
  } catch (err) {
    send('error', '❌ ' + (err && err.message ? err.message : String(err)));
    send('done', '');
  }
})();
</script>
</body>
</html>`;
}

function buildPreviewDoc(code, language) {
    if (language === 'css') {
        return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  body { font-family: system-ui, sans-serif; padding: 16px; margin: 0; color: #0f172a; background: #ffffff; }
  ${code}
</style>
</head>
<body>
  <div class="preview-shell">
    <nav class="navbar"><strong>Preview Navbar</strong> <span>Home • Docs • About</span></nav>
    <main class="card">
      <h1>CSS Live Sandbox</h1>
      <p>Your CSS rules apply directly to this isolated preview document.</p>
      <button class="btn">Sample Button</button>
    </main>
  </div>
</body>
</html>`;
    }
    return code;
}

export default function CodeOutput({ code, language, runNonce = 0 }) {
    const [runState, setRunState] = useState({ runId: -1, logs: [], timedOut: false });
    const [viewOverride, setViewOverride] = useState(null);
    const iframeRef = useRef(null);

    const viewMode = language === 'javascript' ? 'console' : (viewOverride || 'preview');

    const srcDoc = useMemo(() => {
        if (!code) return '';
        if (language === 'javascript') return buildJsSandboxDoc(code, runNonce);
        return buildPreviewDoc(code, language);
    }, [code, language, runNonce]);

    useEffect(() => {
        if (!code || language !== 'javascript') return;

        const collected = [];
        let finished = false;

        const timer = setTimeout(() => {
            if (!finished) {
                finished = true;
                setRunState({
                    runId: runNonce,
                    timedOut: true,
                    logs: [...collected, `⏱️ Execution timed out after ${EXECUTION_TIMEOUT_MS / 1000}s (terminated isolated sandbox)`]
                });
                if (iframeRef.current) {
                    iframeRef.current.srcdoc = '<!DOCTYPE html><html></html>';
                }
            }
        }, EXECUTION_TIMEOUT_MS);

        const handleMessage = (event) => {
            if (event.source !== iframeRef.current?.contentWindow) return;
            const data = event.data;
            if (!data || data.source !== 'ai-tutor-sandbox' || data.runId !== runNonce) return;

            if (data.type === 'done') {
                finished = true;
                clearTimeout(timer);
                setRunState({
                    runId: runNonce,
                    timedOut: false,
                    logs: collected.length > 0 ? [...collected] : ['✅ Code executed successfully in isolated sandbox (no output)']
                });
                return;
            }
            collected.push(data.text);
            setRunState({ runId: runNonce, timedOut: false, logs: [...collected] });
        };

        window.addEventListener('message', handleMessage);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('message', handleMessage);
        };
    }, [code, language, runNonce]);

    const activeLogs = runState.runId === runNonce ? runState.logs : [];
    const timedOut = runState.runId === runNonce ? runState.timedOut : false;

    return (
        <div className="font-mono text-sm space-y-2 h-full flex flex-col">
            <div className="flex items-center justify-between gap-3 pb-3 mb-1" style={{ borderBottom: '1px solid var(--color-border)' }}>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
                    </div>
                    <span className="text-xs flex items-center gap-1.5" style={{ color: 'var(--color-text-dim)' }}>
                        <ShieldCheck size={13} className="text-emerald-400" />
                        Sandboxed {language.toUpperCase()} {timedOut ? '(Terminated)' : ''}
                    </span>
                </div>

                {language !== 'javascript' && (
                    <div className="flex gap-1 text-xs font-sans">
                        <button
                            onClick={() => setViewOverride('preview')}
                            className={`px-2.5 py-1 rounded-lg flex items-center gap-1 ${viewMode === 'preview' ? 'bg-cyan-500/20 text-cyan-300' : ''}`}
                            style={{ color: viewMode === 'preview' ? undefined : 'var(--color-text-dim)' }}
                        >
                            <Eye size={12} /> Preview
                        </button>
                        <button
                            onClick={() => setViewOverride('source')}
                            className={`px-2.5 py-1 rounded-lg flex items-center gap-1 ${viewMode === 'source' ? 'bg-cyan-500/20 text-cyan-300' : ''}`}
                            style={{ color: viewMode === 'source' ? undefined : 'var(--color-text-dim)' }}
                        >
                            <Terminal size={12} /> Info
                        </button>
                    </div>
                )}
            </div>

            {language === 'javascript' ? (
                <>
                    <iframe
                        key={runNonce}
                        ref={iframeRef}
                        title="Sandboxed JavaScript Runner"
                        sandbox="allow-scripts"
                        srcDoc={srcDoc}
                        className="hidden"
                    />
                    <div className="space-y-1.5 flex-1 overflow-auto">
                        {activeLogs.map((line, i) => (
                            <div
                                key={i}
                                className="text-sm py-0.5 whitespace-pre-wrap break-words"
                                style={{
                                    color: line.startsWith('❌') || line.startsWith('⏱️')
                                        ? '#ef4444'
                                        : line.startsWith('⚠️')
                                            ? '#f59e0b'
                                            : 'var(--color-text-secondary)'
                                }}
                            >
                                <span style={{ color: 'var(--color-text-dim)' }} className="mr-2 text-xs select-none">{i + 1}</span>
                                {line}
                            </div>
                        ))}
                    </div>
                </>
            ) : viewMode === 'preview' ? (
                <iframe
                    title="Sandboxed HTML/CSS Preview"
                    sandbox="allow-scripts"
                    srcDoc={srcDoc}
                    className="w-full flex-1 min-h-[260px] rounded-xl bg-white border"
                    style={{ borderColor: 'var(--color-border)' }}
                />
            ) : (
                <div className="text-xs space-y-1" style={{ color: 'var(--color-text-dim)' }}>
                    <p>Rendered inside a null-origin <code>&lt;iframe sandbox=&quot;allow-scripts&quot;&gt;</code>.</p>
                    <p>Parent DOM, cookies, and authentication storage are strictly isolated.</p>
                </div>
            )}
        </div>
    );
}
