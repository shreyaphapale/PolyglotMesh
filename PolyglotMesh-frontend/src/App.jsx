import React, { useState } from "react";

const examples = {
  python: "print('Hello from PolyglotMesh!')\n\nfor i in range(1, 4):\n    print('Python run:', i)",
  javascript: "console.log('Hello from PolyglotMesh!');\n\nfor (let i = 1; i <= 3; i++) {\n  console.log('JavaScript run:', i);\n}"
};

export default function App() {
  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState(examples.python);
  const [output, setOutput] = useState("Your program output will appear here.");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("Ready");

  function changeLanguage(value) {
    setLanguage(value);
    setCode(examples[value]);
    setOutput("Your program output will appear here.");
    setStatus("Ready");
  }

  async function runCode() {
    setBusy(true);
    setStatus("Running");
    setOutput("Connecting to PolyglotMesh backend...");
    try {
      const response = await fetch("http://localhost:8081/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, code })
      });
      const data = await response.json();
      if (!response.ok || data.success === false) {
        setOutput(data.error || data.message || `Request failed (${response.status})`);
        setStatus("Execution error");
      } else {
        setOutput(data.output ?? "Execution completed. No output returned.");
        setStatus("Completed");
      }
    } catch (error) {
      setOutput("Could not connect to the backend.\n\n1. Start Spring Boot on port 8081.\n2. Check http://localhost:8081/api/health\n3. If the browser reports a CORS error, enable CORS for http://localhost:5173 in the backend.");
      setStatus("Backend offline");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">P</span><span>Polyglot<span className="accent">Mesh</span><small>POLYGLOT EXECUTION ENVIRONMENT</small></span></a>
        <div className="top-right"><span className="live-dot" /> LOCAL DEVELOPMENT <span className="version">v1.0</span></div>
      </header>

      <main>
        <section className="hero">
          <div className="eyebrow">GRAALVM · MULTI-LANGUAGE RUNTIME</div>
          <h1>One workspace.<br/><span>Multiple languages.</span></h1>
          <p>Write, execute, and inspect code through the PolyglotMesh runtime.</p>
          <div className="hero-tags"><span>● Python</span><span>● JavaScript</span><span>◈ Restricted Context</span></div>
        </section>

        <section className="workspace">
          <div className="workspace-head">
            <div><span className="window-dots"><i/><i/><i/></span><strong>Playground</strong><span className="path">/ workspace / main</span></div>
            <span className="backend-label"><i/> API · localhost:8081</span>
          </div>
          <div className="toolbar">
            <label htmlFor="language">LANGUAGE</label>
            <select id="language" value={language} onChange={e => changeLanguage(e.target.value)}>
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
            </select>
            <span className="file-name">▤ main.{language === "python" ? "py" : "js"}</span>
            <button className="run-button" onClick={runCode} disabled={busy}><span>▶</span> {busy ? "Running..." : "Run code"}</button>
          </div>

          <div className="editor-label"><span>01</span> EDITOR <span className="muted">• UTF-8</span></div>
          <textarea className="code-editor" spellCheck="false" value={code} onChange={e => setCode(e.target.value)} aria-label="Code editor" />

          <div className="output-head"><div><span className="terminal-icon">⌘</span><strong>OUTPUT CONSOLE</strong></div><span className={`status ${status === "Completed" ? "ok" : status === "Backend offline" || status === "Execution error" ? "bad" : ""}`}>{status}</span></div>
          <pre className="output">{output}</pre>
          <div className="workspace-foot"><span>PolyglotMesh Runtime</span><span>Python · JavaScript</span></div>
        </section>

        <section className="feature-row">
          <article><b>01</b><div><strong>Multi-language</strong><p>Switch between supported runtimes.</p></div></article>
          <article><b>02</b><div><strong>Restricted execution</strong><p>Uses GraalVM context access controls.</p></div></article>
          <article><b>03</b><div><strong>REST API</strong><p>Requests are sent to the Spring Boot backend.</p></div></article>
        </section>
      </main>
      <footer><span>© 2026 PolyglotMesh</span><span>Built with Spring Boot · GraalVM · React</span></footer>
    </div>
  );
}