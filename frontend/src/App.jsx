
import { useEffect, useState } from "react";
import "./index.css";

const API_BASE_URL = "http://localhost:8080/api";

const starterCode = {
  python: 'print("Welcome to PolyglotMesh!")\nprint("Code. Run. Repeat.")',
  javascript: 'console.log("Welcome to PolyglotMesh!");\nconsole.log("Code. Run. Repeat.");',
};

function App() {
  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState(starterCode.python);
  const [output, setOutput] = useState('Welcome to PolyglotMesh!\nCode. Run. Repeat.');
  const [isRunning, setIsRunning] = useState(false);
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [executionState, setExecutionState] = useState("Ready");

  useEffect(() => {
    checkBackend();
  }, []);

  async function checkBackend() {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      setBackendStatus(response.ok ? "Online" : "Offline");
    } catch {
      setBackendStatus("Offline");
    }
  }

  function changeLanguage(nextLanguage) {
    if (!starterCode[nextLanguage]) return;
    setLanguage(nextLanguage);
    setCode(starterCode[nextLanguage]);
    setOutput("Ready to execute your code.");
    setExecutionState("Ready");
  }

  async function runCode() {
    if (!code.trim()) {
      setOutput("Please enter some code before running.");
      setExecutionState("Error");
      return;
    }

    setIsRunning(true);
    setExecutionState("Running");
    setOutput("Executing your code...");

    try {
      const response = await fetch(`${API_BASE_URL}/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, code }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Execution request failed.");
      }

      const result =
        data.output ?? data.result ?? data.message ?? JSON.stringify(data, null, 2);

      setOutput(String(result));
      setExecutionState("Completed");
      setBackendStatus("Online");
    } catch (error) {
      setOutput(
        `Unable to execute code.\n\n${error.message}\n\nCheck that your Spring Boot backend is running on port 8080.`
      );
      setExecutionState("Error");
      if (error instanceof TypeError) setBackendStatus("Offline");
    } finally {
      setIsRunning(false);
    }
  }

  function clearEditor() {
    setCode("");
    setOutput("Editor cleared. Enter code to get started.");
    setExecutionState("Ready");
  }

  function resetEditor() {
    setCode(starterCode[language]);
    setOutput("Editor reset to starter code.");
    setExecutionState("Ready");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home">
          <span className="brand-mark">{"</>"}</span>
          <span>Polyglot<span className="brand-purple">Mesh</span></span>
        </a>

        <nav className="side-nav">
          <a className="nav-link active" href="#home"><span>⌂</span> Home</a>
          <a className="nav-link" href="#workspace"><span>▦</span> Dashboard</a>
          <a className="nav-link" href="#output"><span>◷</span> History</a>
          <a className="nav-link" href="#settings"><span>⚙</span> Settings</a>
        </nav>

        <div className="sidebar-promo">
          <div className="promo-rocket">🚀</div>
          <strong>Build. Run. Explore.</strong>
          <span>any language!</span>
        </div>

        <div className="sidebar-bottom">
          <span className={`status-dot ${backendStatus === "Online" ? "online" : ""}`} />
          <span>Backend {backendStatus}</span>
          <button onClick={checkBackend} title="Check backend">↻</button>
        </div>
      </aside>

      <main className="main-area" id="home">
        <header className="topbar">
          <span className="topbar-path">Workspace <span>/</span> Home</span>
          <div className="topbar-actions">
            <span className="theme-symbol">☼</span>
            <span className="profile-circle">S</span>
          </div>
        </header>

        <div className="page-content">
          <section className="hero-section">
            <div className="hero-copy">
              <span className="hero-kicker">MULTILINGUAL CODE EXECUTION PLATFORM</span>
              <h1>Polyglot<span>Mesh</span></h1>
              <h2>Multilingual Code Execution Platform</h2>
              <p>Write. Run. Explore — in multiple programming languages,<br className="desktop-break" /> all in one place.</p>
              <div className="hero-buttons">
                <a className="primary-link" href="#workspace">Start Coding <span>➜</span></a>
                <a className="outline-link" href="#workspace">View Dashboard</a>
              </div>
            </div>

            <div className="hero-art" aria-label="Glowing digital globe illustration">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="globe">
                <div className="globe-longitude" />
                <div className="globe-latitude" />
                <div className="globe-shine" />
              </div>
              <div className="language-float python-float"><b>🐍</b> Python</div>
              <div className="language-float java-float"><b>☕</b> Java</div>
              <div className="language-float js-float"><b>JS</b> JavaScript</div>
              <div className="more-float">and more...</div>
            </div>
          </section>

          <section className="workspace-panel" id="workspace">
            <div className="language-tabs">
              <button className={language === "python" ? "language-tab selected" : "language-tab"} onClick={() => changeLanguage("python")}>
                <span>🐍</span> Python
              </button>
              <button className="language-tab disabled-tab" disabled title="Java execution is not enabled in the current backend">
                <span>☕</span> Java
              </button>
              <button className={language === "javascript" ? "language-tab selected" : "language-tab"} onClick={() => changeLanguage("javascript")}>
                <span className="js-icon">JS</span> JavaScript
              </button>
              <span className="more-languages">More⌄</span>
              <button className="clear-button" onClick={clearEditor}>▤ Clear</button>
            </div>

            <div className="editor-output-grid">
              <section className="editor-area">
                <div className="editor-titlebar">
                  <span className="line-dots"><i /><i /><i /></span>
                  <span>{language === "python" ? "main.py" : "main.js"}</span>
                  <span className="editor-language">{language}</span>
                </div>
                <div className="code-wrap">
                  <div className="line-numbers">
                    {code.split("\n").map((_, index) => <span key={index}>{index + 1}</span>)}
                  </div>
                  <textarea
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                    spellCheck="false"
                    aria-label="Code editor"
                    className="code-input"
                  />
                </div>
              </section>

              <section className="output-area" id="output">
                <div className="output-titlebar">
                  <strong><span>›_</span> Output</strong>
                  <span className={`execution-status ${executionState === "Error" ? "error" : ""}`}>
                    <i /> {executionState === "Completed" ? "Execution Successful" : executionState}
                  </span>
                </div>
                <pre className="output-content">{output}</pre>
              </section>
            </div>

            <div className="workspace-footer">
              <div className="execution-info">
                <span>⚡ Execution Time: <b>—</b></span>
                <span className="footer-divider" />
                <span>◈ Memory: <b>—</b></span>
              </div>
              <button className="run-button" onClick={runCode} disabled={isRunning}>
                {isRunning ? "◌ Running..." : "▶ Run Code"}
              </button>
            </div>
          </section>

          <footer className="page-footer">
            <span>© 2026 PolyglotMesh</span>
            <span>Build. Run. Explore.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
