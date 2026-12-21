
import { useEffect, useState } from "react";
import "./index.css";
import "./theme.css";
import "./App.css";
import { executeCode, checkBackendHealth } from "./api";

const examples = {
  python: `print("Hello from PolyglotMesh!")

for i in range(1, 4):
    print("Python run:", i)`,
  javascript: `console.log("Hello from PolyglotMesh!");

for (let i = 1; i <= 3; i++) {
  console.log("JavaScript run:", i);
}`,
  java: `// Java execution is not available yet.
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from PolyglotMesh!");
    }
}`
};

export default function App() {
  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState(examples.python);
  const [output, setOutput] = useState("Ready to execute your code.");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("Ready");
  const [backend, setBackend] = useState("Checking");
  const [activeNav, setActiveNav] = useState("Home");
  const [executionTime, setExecutionTime] = useState(null);

  async function checkBackend() {
    try {
      const response = await fetch("http://localhost:8081/api/health");
      setBackend(response.ok ? "Online" : "Offline");
    } catch {
      setBackend("Offline");
    }
  }

  useEffect(() => {
    checkBackend();
  }, []);

  function changeLanguage(value) {
    setLanguage(value);
    setCode(examples[value]);
    setOutput("Ready to execute your code.");
    setStatus("Ready");
    setExecutionTime(null);
  }

  async function runCode() {
    if (!code.trim()) {
      setOutput("Please enter some code first.");
      setStatus("Execution error");
      return;
    }
   
    setBusy(true);
    setStatus("Running");
    setOutput("Connecting to PolyglotMesh backend...");
    const start = performance.now();

    try {
      const response = await fetch("http://localhost:8081/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: language === "javascript" ? "js" : language,
          code
        })
      });

      const data = await response.json();
      setExecutionTime(
        data.executionTimeMs ?? Math.round(performance.now() - start)
      );

      if (!response.ok || data.success === false) {
        setOutput(data.error || data.message || `Request failed (${response.status})`);
        setStatus("Execution error");
      } else {
        setOutput(data.output ?? "Execution completed. No output returned.");
        setStatus("Completed");
        setBackend("Online");
      }
    } catch (error) {
      setOutput(
        "Could not connect to the backend.\n\n" +
        "1. Start Spring Boot on port 8081.\n" +
        "2. Check http://localhost:8081/api/health\n" +
        "3. Check backend CORS settings if required.\n\n" +
        error.message
      );
      setStatus("Backend offline");
      setBackend("Offline");
    } finally {
      setBusy(false);
    }
  }

  const navItems = [
    ["Home", "⌂"],
    ["Dashboard", "▦"],
    ["History", "◷"],
    ["Settings", "⚙"]
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">P</div>
          <span>PolyglotMesh</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(([name, icon]) => (
            <button
              key={name}
              className={`nav-item ${activeNav === name ? "active" : ""}`}
              onClick={() => setActiveNav(name)}
            >
              <span className="nav-icon">{icon}</span>
              {name}
            </button>
          ))}
        </nav>

        <div className="sidebar-promo">
          <div className="promo-rocket">🚀</div>
          <h3>Build. Run. Explore.</h3>
          <p>any language!</p>
        </div>

        <div className="sidebar-status">
          <span className={`status-dot ${backend === "Online" ? "online" : ""}`} />
          {backend === "Online" ? "Backend Online" :
           backend === "Checking" ? "Checking Backend..." : "Backend Offline"}
          <button onClick={checkBackend}>↻</button>
        </div>
      </aside>

      <main className="main-area">
        <section className="hero-section">
          <div className="hero-copy">
            <span className="hero-kicker">
              MULTILINGUAL CODE EXECUTION PLATFORM
            </span>

            <h1>PolyglotMesh</h1>
            <h2>Multilingual Code Execution Platform</h2>

            <p>
              Write. Run. Explore — in multiple programming languages,
              <br />
              all in one place.
            </p>

            <div className="hero-actions">
              <a href="#workspace" className="primary-button">
                Start Coding <span>→</span>
              </a>
              <a href="#workspace" className="secondary-button">
                View Dashboard
              </a>
            </div>
          </div>

          <div className="hero-visual">
            <div className="glow-orbit orbit-a" />
            <div className="glow-orbit orbit-b" />
            <div className="globe">
              <div className="globe-line vertical" />
              <div className="globe-line horizontal" />
              <div className="globe-highlight" />
            </div>
            <div className="floating-language float-python">🐍 Python</div>
            <div className="floating-language float-java">☕ Java</div>
            <div className="floating-language float-js">JS JavaScript</div>
          </div>
        </section>

        <section className="workspace-panel" id="workspace">
          <div className="language-bar">
            <div className="language-options">
              {["python", "java", "javascript"].map(item => (
                <button
                  key={item}
                  className={`language-tab ${language === item ? "selected" : ""}`}
                  onClick={() => changeLanguage(item)}
                >
                  <span className={`language-symbol ${item}`}>
                    {item === "python" ? "Py" : item === "java" ? "J" : "JS"}
                  </span>
                  {item === "javascript" ? "JavaScript" :
                   item[0].toUpperCase() + item.slice(1)}
                </button>
              ))}
              <button
                className="more-button"
                onClick={() => setOutput("More languages will be added in a future update.")}
              >
                More⌄
              </button>
            </div>
          </div>

          <div className="editor-grid">
            <div className="editor-pane">
              <div className="pane-header">
                <div className="window-dots">
                  <i /><i /><i />
                </div>
                <span>
                  main.{language === "javascript" ? "js" :
                         language === "python" ? "py" : "java"}
                </span>
              </div>

              <div className="editor-body">
                <div className="line-numbers">
                  {code.split("\n").map((_, index) => (
                    <span key={index}>{index + 1}</span>
                  ))}
                </div>

                <textarea
                  className="code-input"
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  spellCheck="false"
                  autoCapitalize="off"
                  autoComplete="off"
                  autoCorrect="off"
                  aria-label="Code editor"
                />
              </div>
            </div>

            <div className="output-pane">
              <div className="pane-header output-header">
                <strong><span>›_</span> Output</strong>
                <span className={`status-label ${status === "Completed" ? "ok" : status.includes("error") || status.includes("offline") ? "bad" : ""}`}>
                  {status}
                </span>
              </div>
              <pre className="output-content">{output}</pre>
            </div>
          </div>

          <div className="workspace-footer">
            <div className="execution-metrics">
              <span>ϟ Execution Time: <b>{executionTime !== null ? `${executionTime} ms` : "—"}</b></span>
              <span className="metric-divider">|</span>
              <span>◈ Memory: <b>—</b></span>
            </div>

            <button
              className="run-button"
              onClick={runCode}
              disabled={busy}
            >
              {busy ? "Running..." : "▶ Run Code"}
            </button>
          </div>
        </section>

        <footer className="page-footer">
          <span>© 2026 PolyglotMesh</span>
          <span>Built with Spring Boot · GraalVM · React</span>
        </footer>
      </main>
    </div>
  );
}
