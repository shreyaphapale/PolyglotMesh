
import { useEffect, useState } from "react";
import "./index.css";

const API_BASE_URL = "http://localhost:8080/api";

const starterCode = {
  python: 'print("Hello, PolyglotMesh!")\n\nname = "Developer"\nprint("Welcome,", name)',
  javascript: 'console.log("Hello, PolyglotMesh!");\n\nconst name = "Developer";\nconsole.log("Welcome,", name);',
};

function App() {
  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState(starterCode.python);
  const [output, setOutput] = useState("Your program output will appear here.");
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

  function handleLanguageChange(event) {
    const selected = event.target.value;
    setLanguage(selected);
    setCode(starterCode[selected]);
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
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          language,
          code,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Execution request failed."
        );
      }

      const result =
        data.output ??
        data.result ??
        data.message ??
        JSON.stringify(data, null, 2);

      setOutput(String(result));
      setExecutionState("Completed");
      setBackendStatus("Online");
    } catch (error) {
      setOutput(
        `Unable to execute code.\n\n${error.message}\n\nCheck that your Spring Boot backend is running on port 8080.`
      );
      setExecutionState("Error");

      if (error instanceof TypeError) {
        setBackendStatus("Offline");
      }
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
        <div className="brand">
          <div className="brand-icon">ϟ</div>
          <div>
            <h2>PolyglotMesh</h2>
            <span>CODE PLAYGROUND</span>
          </div>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-heading">WORKSPACE</p>
          <a className="nav-link active" href="#editor">
            <span>▦</span> Code Editor
          </a>
          <a className="nav-link" href="#output">
            <span>⌘</span> Output Console
          </a>
        </div>

        <div className="sidebar-status">
          <p className="sidebar-heading">SYSTEM STATUS</p>
          <div className="status-line">
            <span
              className={`status-dot ${
                backendStatus === "Online" ? "online" : ""
              }`}
            />
            <span>Backend {backendStatus}</span>
          </div>
          <button className="refresh-status" onClick={checkBackend}>
            ↻ Check connection
          </button>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-avatar">PM</div>
          <div>
            <strong>Developer Workspace</strong>
            <span>Personal coding space</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace /</span>
            <strong> Code Playground</strong>
          </div>
          <div className="topbar-right">
            <span className="topbar-label">Online Code Execution Platform</span>
            <div className="profile-circle">S</div>
          </div>
        </header>

        <section className="page-content">
          <div className="welcome-section">
            <div className="eyebrow">DEVELOPER WORKSPACE</div>
            <h1>Build. Run. Create.</h1>
            <p>
              Write, experiment, and execute code in one simple workspace.
            </p>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-icon">{"{ }"}</span>
              <div>
                <strong>02</strong>
                <span>Supported languages</span>
              </div>
            </div>

            <div className="stat-card">
              <span className="stat-icon">ϟ</span>
              <div>
                <strong>Instant</strong>
                <span>Code execution</span>
              </div>
            </div>

            <div className="stat-card">
              <span className="stat-icon">◉</span>
              <div>
                <strong>{backendStatus}</strong>
                <span>Backend status</span>
              </div>
            </div>
          </div>

          <section className="workspace-grid">
            <div className="panel editor-panel" id="editor">
              <div className="panel-header">
                <div>
                  <span className="panel-kicker">YOUR CODING SPACE</span>
                  <h2>Code Editor</h2>
                </div>

                <div className="language-control">
                  <label htmlFor="language">Language</label>
                  <select
                    id="language"
                    value={language}
                    onChange={handleLanguageChange}
                  >
                    <option value="python">Python</option>
                    <option value="javascript">JavaScript</option>
                  </select>
                </div>
              </div>

              <div className="editor-toolbar">
                <span className="window-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="file-name">
                  {language === "python" ? "main.py" : "main.js"}
                </span>
                <span className="editor-mode">UTF-8</span>
              </div>

              <textarea
                className="code-input"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                spellCheck="false"
                aria-label="Code editor"
                placeholder="Write your code here..."
              />

              <div className="editor-footer">
                <span>{code.split("\n").length} lines</span>
                <span>{code.length} characters</span>
              </div>

              <div className="editor-actions">
                <div className="secondary-actions">
                  <button className="button-secondary" onClick={clearEditor}>
                    Clear
                  </button>
                  <button className="button-secondary" onClick={resetEditor}>
                    Reset
                  </button>
                </div>

                <button
                  className="run-button"
                  onClick={runCode}
                  disabled={isRunning}
                >
                  {isRunning ? "Running..." : "▶ Run Code"}
                </button>
              </div>
            </div>

            <div className="panel output-panel" id="output">
              <div className="panel-header output-heading">
                <div>
                  <span className="panel-kicker">PROGRAM RESULTS</span>
                  <h2>Execution Output</h2>
                </div>
                <span
                  className={`execution-badge ${
                    executionState === "Error" ? "error" : ""
                  }`}
                >
                  {executionState}
                </span>
              </div>

              <div className="console-window">
                <div className="console-topbar">
                  <span>TERMINAL</span>
                  <span>● ● ●</span>
                </div>
                <pre>{output}</pre>
              </div>

              <div className="output-footer">
                <span>
                  <span className="status-dot online" />
                  Console ready
                </span>
                <span>PolyglotMesh</span>
              </div>
            </div>
          </section>

          <footer className="page-footer">
            <span>© 2026 PolyglotMesh</span>
            <span>Build your ideas, one line at a time.</span>
          </footer>
        </section>
      </main>
    </div>
  );
}

export default App;
