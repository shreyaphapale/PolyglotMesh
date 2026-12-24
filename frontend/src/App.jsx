
import { useEffect, useState } from "react";
import "./index.css";
import "./theme.css";
import "./App.css";

const API_BASE = "http://localhost:8081";

const examples = {
  python: `print("Hello from PolyglotMesh!")

for i in range(1, 4):
    print("Python run:", i)`,

  javascript: `console.log("Hello from PolyglotMesh!");

for (let i = 1; i <= 3; i++) {
  console.log("JavaScript run:", i);
}`,

  java: `
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from PolyglotMesh!");
    }
}`
};

const languageNames = {
  python: "Python",
  javascript: "JavaScript",
  java: "Java"
};

const navItems = [
  ["Home", "⌂"],
  ["Dashboard", "▦"],
  ["Comparator", "⇄"],
  ["History", "◷"],
  ["Settings", "⚙"]
];

const defaultPreferences = {
  fontSize: 13,
  showLineNumbers: true,
  theme: "dark"
};

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The workspace still works if browser storage is unavailable.
  }
}

function formatDate(value) {
  return new Date(value).toLocaleString();
}

export default function App() {
  const [language, setLanguage] = useState("python");
  const [drafts, setDrafts] = useState({ ...examples });
  const [output, setOutput] = useState("Ready to execute your code.");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("Ready");
  const [backend, setBackend] = useState("Checking");
  const [activeNav, setActiveNav] = useState("Home");
  const [executionTime, setExecutionTime] = useState(null);
  // Polyglot Comparator states
const [comparatorCodes, setComparatorCodes] = useState(() => ({
  python: examples.python ?? "",
  java: examples.java ?? "",
  javascript: examples.javascript ?? ""
}));

const [comparatorResults, setComparatorResults] = useState({});
const [comparatorBusy, setComparatorBusy] = useState(false);

  const [historyFilter, setHistoryFilter] = useState("all");
  const [historyStatus, setHistoryStatus] = useState("all");
  const [historySearch, setHistorySearch] = useState("");
  const [expandedHistory, setExpandedHistory] = useState(null);

  // Clear History dialog states
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [historyNotice, setHistoryNotice] = useState("");

  // Execution history
  const [history, setHistory] = useState(() => {
    const saved = readStorage("polyglotmesh-history", []);
    return Array.isArray(saved) ? saved : [];
  });

  // Workspace preferences
  const [preferences, setPreferences] = useState(() => ({
    ...defaultPreferences,
    ...readStorage("polyglotmesh-preferences", {})
  }));

  const code = drafts[language];

  // Filter execution history
  const filteredHistory = history.filter(item => {
    const matchesLanguage =
      historyFilter === "all" ||
      item.language === historyFilter;

    const matchesStatus =
      historyStatus === "all" ||
      item.status === historyStatus;

    const search = historySearch.trim().toLowerCase();

    const matchesSearch =
      !search ||
      [
        languageNames[item.language],
        item.status,
        item.code,
        item.output
      ].some(value =>
        String(value ?? "").toLowerCase().includes(search)
      );

    return matchesLanguage && matchesStatus && matchesSearch;
  });

  // Check backend when application loads
  useEffect(() => {
    checkBackend();
  }, []);

  // Save history whenever it changes
  useEffect(() => {
    writeStorage("polyglotmesh-history", history);
  }, [history]);

  // Save preferences whenever they change
  useEffect(() => {
    writeStorage("polyglotmesh-preferences", preferences);
  }, [preferences]);

  async function checkBackend() {
    setBackend("Checking");

    try {
      const response = await fetch(`${API_BASE}/api/health`);
      setBackend(response.ok ? "Online" : "Offline");
    } catch {
      setBackend("Offline");
    }
  }

  function changeLanguage(value) {
    if (busy) return;

    setLanguage(value);
    setOutput("Ready to execute your code.");
    setStatus("Ready");
    setExecutionTime(null);
  }

  function updateCode(value) {
    setDrafts(previous => ({
      ...previous,
      [language]: value
    }));
  }

  function addHistory(entry) {
    setHistory(previous => [entry, ...previous].slice(0, 100));
  }

  // Execute code through backend
  async function runCode() {
    if (busy) return;

    if (!code.trim()) {
      setOutput("Please enter some code first.");
      setStatus("Execution error");
      return;
    }

    setBusy(true);
    setStatus("Running");
    setOutput("Connecting to PolyglotMesh backend...");
    setExecutionTime(null);

    const start = performance.now();
    const runLanguage = language;
    const runSource = code;

    try {
      const response = await fetch(`${API_BASE}/api/execute`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          language:
            runLanguage === "javascript" ? "js" : runLanguage,
          code: runSource
        })
      });

      const elapsed = Math.round(performance.now() - start);
      const data = await response.json();
      const duration = data.executionTimeMs ?? elapsed;
      const failed = !response.ok || data.success === false;

      const result = failed
        ? String(
            data.error ||
            data.message ||
            `Request failed (${response.status})`
          )
        : String(
            data.output ?? "Execution completed. No output returned."
          );

      setExecutionTime(duration);
      setOutput(result);
      setStatus(failed ? "Execution error" : "Completed");

      if (response.ok) {
        setBackend("Online");
      }

      addHistory({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        language: runLanguage,
        code: runSource,
        output: result,
        status: failed ? "Error" : "Success",
        duration,
        date: new Date().toISOString()
      });

    } catch (error) {
      const result =
        "Could not connect to the backend or read its response.\n\n" +
        "1. Start Spring Boot on port 8081.\n" +
        "2. Check http://localhost:8081/api/health\n" +
        "3. Check the backend response and CORS settings if required.\n\n" +
        error.message;

      setOutput(result);
      setStatus("Backend offline");
      setBackend("Offline");

      addHistory({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        language: runLanguage,
        code: runSource,
        output: result,
        status: "Error",
        duration: Math.round(performance.now() - start),
        date: new Date().toISOString()
      });

    } finally {
      setBusy(false);
    }
  }

  // Execute all languages in the Polyglot Comparator
async function runComparison() {
  if (comparatorBusy) return;

  const languages = ["python", "java", "javascript"];

  const emptyLanguage = languages.find(
    item => !comparatorCodes[item]?.trim()
  );

  if (emptyLanguage) {
    setComparatorResults(previous => ({
      ...previous,
      [emptyLanguage]: {
        success: false,
        output: "Please enter code for this language.",
        duration: null
      }
    }));
    return;
  }

  setComparatorBusy(true);
  setComparatorResults({});

  try {
    const results = await Promise.all(
      languages.map(async item => {
        const source = comparatorCodes[item];
        const start = performance.now();

        try {
          const response = await fetch(`${API_BASE}/api/execute`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              language: item === "javascript" ? "js" : item,
              code: source
            })
          });

          const elapsed = Math.round(performance.now() - start);
          const data = await response.json();
          const duration = data.executionTimeMs ?? elapsed;
          const failed = !response.ok || data.success === false;

          const result = failed
            ? String(data.error || data.message || `Request failed (${response.status})`)
            : String(data.output ?? "Execution completed. No output returned.");

          addHistory({
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            language: item,
            code: source,
            output: result,
            status: failed ? "Error" : "Success",
            duration,
            date: new Date().toISOString()
          });

          return {
            language: item,
            success: !failed,
            output: result,
            duration
          };

        } catch (error) {
          const duration = Math.round(performance.now() - start);
          const result = `Execution failed: ${error.message}`;

          addHistory({
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            language: item,
            code: source,
            output: result,
            status: "Error",
            duration,
            date: new Date().toISOString()
          });

          return {
            language: item,
            success: false,
            output: result,
            duration
          };
        }
      })
    );

    const formattedResults = {};

    results.forEach(item => {
      formattedResults[item.language] = item;
    });

    setComparatorResults(formattedResults);

  } finally {
    setComparatorBusy(false);
  }
}
  // Reopen previous execution in editor
  function openHistoryItem(item) {
    if (busy) return;

    setLanguage(item.language);

    setDrafts(previous => ({
      ...previous,
      [item.language]: item.code
    }));

    setOutput(item.output);
    setExecutionTime(item.duration);

    setStatus(
      item.status === "Success"
        ? "Completed"
        : "Execution error"
    );

    setActiveNav("Home");

    requestAnimationFrame(() => {
      document.getElementById("workspace")?.scrollIntoView({
        behavior: "smooth"
      });
    });
  }

  function startCoding() {
    document.getElementById("workspace")?.scrollIntoView({
      behavior: "smooth"
    });
  }

  // Dashboard statistics
  const totalExecutions = history.length;

  const successfulExecutions = history.filter(
    item => item.status === "Success"
  ).length;

  const failedExecutions =
    totalExecutions - successfulExecutions;

  const successRate = totalExecutions
    ? Math.round(
        (successfulExecutions / totalExecutions) * 100
      )
    : 0;

  const averageTime = totalExecutions
    ? Math.round(
        history.reduce(
          (sum, item) => sum + (Number(item.duration) || 0),
          0
        ) / totalExecutions
      )
    : 0;

  const languageCounts = {
    python: history.filter(
      item => item.language === "python"
    ).length,

    javascript: history.filter(
      item => item.language === "javascript"
    ).length,

    java: history.filter(
      item => item.language === "java"
    ).length
  };

  // Automatic Comparator Analysis
const comparisonEntries = [
  comparatorResults.python,
  comparatorResults.java,
  comparatorResults.javascript
].filter(Boolean);

const allLanguagesCompleted = comparisonEntries.length === 3;

const allExecutionsSuccessful =
  allLanguagesCompleted &&
  comparisonEntries.every(item => item.success);

const comparisonOutputsMatch =
  allExecutionsSuccessful &&
  new Set(
    comparisonEntries.map(item =>
      item.output.replace(/\r\n/g, "\n").trim()
    )
  ).size === 1;

const fastestLanguage = allExecutionsSuccessful
  ? comparisonEntries.reduce((fastest, item) =>
      Number(item.duration) < Number(fastest.duration)
        ? item
        : fastest
    )
  : null;

const comparisonAverageTime = allExecutionsSuccessful
  ? Math.round(
      comparisonEntries.reduce(
        (sum, item) => sum + Number(item.duration || 0),
        0
      ) / 3
    )
  : null;

  return (
    <div className="app-shell" data-theme={preferences.theme}>

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-logo">P</div>
          <span>PolyglotMesh</span>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">

          {navItems.map(([name, icon]) => (
            <button
              type="button"
              key={name}
              className={`nav-item ${
                activeNav === name ? "active" : ""
              }`}
              aria-current={
                activeNav === name ? "page" : undefined
              }
              onClick={() => setActiveNav(name)}
            >
              <span className="nav-icon" aria-hidden="true">
                {icon}
              </span>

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

          <span
            className={`status-dot ${
              backend === "Online" ? "online" : ""
            }`}
          />

          {backend === "Checking"
            ? "Checking Backend..."
            : `Backend ${backend}`}

          <button
            type="button"
            onClick={checkBackend}
            aria-label="Refresh backend status"
            title="Refresh backend status"
          >
            ↻
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-area">

        {/* HOME / CODE WORKSPACE */}

        {activeNav === "Home" && (
          <>

            <section className="hero-section">

              <div className="hero-copy">

                <span className="hero-kicker">
                  MULTILINGUAL CODE EXECUTION PLATFORM
                </span>

                <h1>POLYGLOTMESH</h1>

                <p>
                  Write. Run. Explore — in multiple programming
                  languages,
                  <br />
                  all in one place.
                </p>

                <div className="hero-actions">

                  <button
                    type="button"
                    className="primary-button"
                    onClick={startCoding}
                  >
                    Start Coding →
                  </button>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setActiveNav("Dashboard")}
                  >
                    View Dashboard
                  </button>

                </div>

              </div>

              <div className="hero-visual" aria-hidden="true">

                <div className="glow-orbit orbit-a" />
                <div className="glow-orbit orbit-b" />

                <div className="globe">
                  <div className="globe-line vertical" />
                  <div className="globe-line horizontal" />
                  <div className="globe-highlight" />
                </div>

                <div className="floating-language float-python">
                  Py Python
                </div>

                <div className="floating-language float-java">
                  ☕ Java
                </div>

                <div className="floating-language float-js">
                  JS JavaScript
                </div>

              </div>

            </section>

            {/* CODE WORKSPACE */}

            <section className="workspace-panel" id="workspace">

              <div className="language-bar">

                <div className="language-options">

                  {["python", "java", "javascript"].map(item => (
                    <button
                      type="button"
                      key={item}
                      className={`language-tab ${
                        language === item ? "selected" : ""
                      }`}
                      onClick={() => changeLanguage(item)}
                      disabled={busy}
                      aria-pressed={language === item}
                    >

                      <span className={`language-symbol ${item}`}>
                        {item === "python"
                          ? "Py"
                          : item === "java"
                          ? "J"
                          : "JS"}
                      </span>

                      {languageNames[item]}

                    </button>
                  ))}

                  <button
                    type="button"
                    className="more-button"
                    onClick={() =>
                      setOutput(
                        "More languages will be added in a future update."
                      )
                    }
                  >
                    More ⌄
                  </button>

                </div>

              </div>

              <div className="editor-grid">

                {/* EDITOR */}

                <div className="editor-pane">

                  <div className="pane-header">

                    <div className="window-dots">
                      <i />
                      <i />
                      <i />
                    </div>

                    <span>
                      main.
                      {language === "javascript"
                        ? "js"
                        : language === "python"
                        ? "py"
                        : "java"}
                    </span>

                  </div>

                  <div
                    className="editor-body"
                    style={{
                      "--editor-font-size":
                        `${preferences.fontSize}px`
                    }}
                  >

                    {preferences.showLineNumbers && (
                      <div
                        className="line-numbers"
                        aria-hidden="true"
                      >
                        {code.split("\n").map((_, index) => (
                          <span key={index}>
                            {index + 1}
                          </span>
                        ))}
                      </div>
                    )}

                    <textarea
                      className="code-input"
                      value={code}
                      onChange={e => updateCode(e.target.value)}
                      spellCheck={false}
                      autoCapitalize="off"
                      autoComplete="off"
                      autoCorrect="off"
                      aria-label="Code editor"
                    />

                  </div>

                </div>

                {/* OUTPUT */}

                <div className="output-pane">

                  <div className="pane-header output-header">

                    <strong>
                      <span>›_</span> Output
                    </strong>

                    <span
                      className={`status-label ${
                        status === "Completed"
                          ? "ok"
                          : status.includes("error") ||
                            status.includes("offline")
                          ? "bad"
                          : ""
                      }`}
                    >
                      {status}
                    </span>

                  </div>

                  <pre
                    className="output-content"
                    aria-live="polite"
                  >
                    {output}
                  </pre>

                </div>

              </div>

              <div className="workspace-footer">

                <div className="execution-metrics">

                  <span>
                    Execution Time:{" "}
                    <b>
                      {executionTime !== null
                        ? `${executionTime} ms`
                        : "—"}
                    </b>
                  </span>

                  <span className="metric-divider">|</span>

                  <span>
                    Memory: <b>—</b>
                  </span>

                </div>

                <button
                  type="button"
                  className="run-button"
                  onClick={runCode}
                  disabled={busy}
                >
                  {busy ? "Running..." : "▶ Run Code"}
                </button>

              </div>

            </section>

          </>
        )}

{/* POLYGLOT COMPARATOR */}

{activeNav === "Comparator" && (
  <section className="pm-page pm-comparator-page">

    <div className="pm-page-heading">
      <span className="hero-kicker">MULTI-LANGUAGE ANALYSIS</span>
      <h1>Polyglot Comparator</h1>
      <p>
        Write and execute the same logic in three programming
        languages and compare their results.
      </p>
    </div>

    <div className="pm-comparator-grid">

      {["python", "java", "javascript"].map(item => (
        <div className="pm-comparator-editor" key={item}>

          <div className="pm-comparator-editor-heading">
            <span className={`language-symbol ${item}`}>
              {item === "python" ? "Py" : item === "java" ? "J" : "JS"}
            </span>

            <strong>{languageNames[item]}</strong>
          </div>

          <textarea
            className="pm-comparator-textarea"
            value={comparatorCodes[item]}
            onChange={event =>
              setComparatorCodes(previous => ({
                ...previous,
                [item]: event.target.value
              }))
            }
            spellCheck={false}
            placeholder={`Write your ${languageNames[item]} code here...`}
          />

          {comparatorResults[item] && (
            <div className="pm-comparator-result">

              <div className="pm-comparator-result-heading">
                <strong>Execution Result</strong>

                <span className={
                  comparatorResults[item].success
                    ? "pm-comparator-success"
                    : "pm-comparator-error"
                }>
                  {comparatorResults[item].success
                    ? "Success"
                    : "Failed"}
                </span>
              </div>

              <pre>{comparatorResults[item].output}</pre>

              <small>
                Execution time: {comparatorResults[item].duration} ms
              </small>

            </div>
          )}

        </div>
      ))}

    </div>

    <div className="pm-comparator-actions">

      <button
        type="button"
        className="primary-button"
        onClick={runComparison}
        disabled={comparatorBusy}
      >
        {comparatorBusy
          ? "Executing all languages..."
          : "⇄ Compare All Languages"}
      </button>

      <span>
        {comparatorBusy
          ? "Please wait while your programs execute."
          : "Execute Python, Java and JavaScript together."}
      </span>
    </div>

    {/* AUTOMATIC COMPARISON SUMMARY */}
    {allLanguagesCompleted && (
      <div className="pm-comparison-summary">

        <div className="pm-comparison-summary-heading">
          <div>
            <span className="hero-kicker">RESULT ANALYSIS</span>
            <h2>Comparison Summary</h2>
            <p>Automatic analysis of all three executions.</p>
          </div>

          <span className="pm-comparison-summary-icon">✦</span>
        </div>

        <div className="pm-comparison-summary-grid">

          <div className="pm-comparison-stat">
            <span>Output consistency</span>
            <strong className={
              !allExecutionsSuccessful
                ? ""
                : comparisonOutputsMatch
                  ? "pm-comparison-good"
                  : "pm-comparison-bad"
            }>
              {!allExecutionsSuccessful
                ? "Not comparable"
                : comparisonOutputsMatch
                  ? "Outputs Match"
                  : "Outputs Differ"}
            </strong>
          </div>

          <div className="pm-comparison-stat">
            <span>Successful executions</span>
            <strong>
              {comparisonEntries.filter(item => item.success).length} / 3
            </strong>
          </div>

          <div className="pm-comparison-stat">
            <span>Fastest language</span>
            <strong>
              {fastestLanguage
                ? languageNames[fastestLanguage.language]
                : "Not available"}
            </strong>
          </div>

          <div className="pm-comparison-stat">
            <span>Average execution time</span>
            <strong>
              {comparisonAverageTime !== null
                ? `${comparisonAverageTime} ms`
                : "Not available"}
            </strong>
          </div>

        </div>

        {!allExecutionsSuccessful && (
          <p className="pm-comparison-warning">
            Some executions failed. Performance comparison is available
            only when all three executions succeed.
          </p>
        )}

      </div>
    )}

  </section>
)}
        {/* DASHBOARD */}

        {activeNav === "Dashboard" && (

          <section className="pm-page">

            <div className="pm-page-heading">

              <span className="hero-kicker">
                WORKSPACE OVERVIEW
              </span>

              <h1>Dashboard</h1>

              <p>Track your code execution activity.</p>

            </div>

            <div className="pm-stats-grid">

              <div className="pm-stat">
                <span>Total executions</span>
                <strong>{totalExecutions}</strong>
              </div>

              <div className="pm-stat">
                <span>Successful runs</span>
                <strong className="pm-success">
                  {successfulExecutions}
                </strong>
              </div>

              <div className="pm-stat">
                <span>Failed runs</span>
                <strong className="pm-error">
                  {failedExecutions}
                </strong>
              </div>

              <div className="pm-stat">
                <span>Success rate</span>
                <strong>{successRate}%</strong>
              </div>

            </div>

            <div className="pm-card">

              <h2>Language usage</h2>

              {Object.entries(languageCounts).map(
                ([key, count]) => (

                  <div
                    className="pm-language-row"
                    key={key}
                  >

                    <div className="pm-row-between">
                      <span>{languageNames[key]}</span>
                      <b>
  {count} runs · {
    totalExecutions
      ? Math.round((count / totalExecutions) * 100)
      : 0
  }%
</b>
                    </div>

                    <div className="pm-progress">

                      <div
                        style={{
                          width: `${
                            totalExecutions
                              ? (count / totalExecutions) * 100
                              : 0
                          }%`
                        }}
                      />

                    </div>

                  </div>

                )
              )}

            </div>


<div className="pm-card pm-outcome-card">

  <div className="pm-outcome-heading">
    <div>
      <h2>Execution overview</h2>
      <p>Success and failure distribution</p>
    </div>
    <span className="pm-outcome-total">
      {totalExecutions} Runs
    </span>
  </div>

  <div className="pm-outcome-content">

    <div className="pm-outcome-chart">
      <div
        className="pm-outcome-ring"
        style={{
          "--success": `${
            totalExecutions
              ? (successfulExecutions / totalExecutions) * 100
              : 0
          }%`
        }}
      >
        <div className="pm-outcome-center">
          <strong>{successRate}%</strong>
          <span>Success</span>
        </div>
      </div>
    </div>

    <div className="pm-outcome-legend">

      <div>
        <span className="pm-outcome-dot success-dot"></span>
        <span>Successful executions</span>
        <strong>{successfulExecutions}</strong>
      </div>

      <div>
        <span className="pm-outcome-dot error-dot"></span>
        <span>Failed executions</span>
        <strong>{failedExecutions}</strong>
      </div>

    </div>

  </div>

</div>

           <div className="pm-card pm-performance-card">
  <div className="pm-performance-heading">
    <div>
      <h2>Execution Performance</h2>
      <p>Runtime insights from your execution history</p>
    </div>
    <span className="pm-performance-icon">⚡</span>
  </div>

  <div className="pm-performance-main">
    <div>
      <strong>{totalExecutions ? `${averageTime} ms` : "—"}</strong>
      <span>Average execution time</span>
    </div>

    <div className="pm-performance-divider"></div>

    <div>
      <strong>{totalExecutions}</strong>
      <span>Total recorded runs</span>
    </div>
  </div>

  <p className="pm-performance-note">
    Statistics are calculated from the latest 100 execution attempts saved in this browser.
  </p>
</div>

            <div className="pm-card dashboard-recent">
  <div className="dashboard-recent-heading">
    <div>
      <h2>Recent Executions</h2>
      <p>Your latest coding activity</p>
    </div>

    <button
      type="button"
      className="secondary-button"
      onClick={() => setActiveNav("History")}
    >
      View All →
    </button>
  </div>

  {history.length === 0 ? (
    <div className="dashboard-recent-empty">
      <p>No executions yet.</p>
      <button
        type="button"
        className="primary-button"
        onClick={() => setActiveNav("Home")}
      >
        Start Coding
      </button>
    </div>
  ) : (
    <div className="dashboard-recent-list">
      {history.slice(0, 4).map(item => (
        <div className="dashboard-recent-item" key={item.id}>
          <div className={`history-language-icon ${item.language}`}>
            {item.language === "python"
              ? "Py"
              : item.language === "java"
              ? "J"
              : "JS"}
          </div>

          <div className="dashboard-recent-info">
            <strong>{languageNames[item.language]}</strong>
            <small>
              {formatDate(item.date)} · {item.duration} ms
            </small>
          </div>

          <span
            className={`history-status ${
              item.status === "Success"
                ? "history-status-success"
                : "history-status-error"
            }`}
          >
            {item.status}
          </span>

          <button
            type="button"
            className="dashboard-open-button"
            onClick={() => openHistoryItem(item)}
          >
            Open →
          </button>
        </div>
      ))}
    </div>
  )}
</div>

            <button
              type="button"
              className="primary-button"
              onClick={() => setActiveNav("Home")}
            >
              Back to Workspace
            </button>

          </section>

        )}

        {/* HISTORY */}

        {activeNav === "History" && (

          <section className="history-console">

            {/* HISTORY HEADER */}

            <header className="history-console-header">

              <div>

                <span className="hero-kicker">
                  WORKSPACE / EXECUTION LOG
                </span>

                <h1>Execution History</h1>

                <p>
                  Explore execution activity, inspect results and
                  revisit previous code.
                </p>

              </div>

              <div className="history-header-actions">

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setActiveNav("Home")}
                >
                  ← Workspace
                </button>

                <button
                  type="button"
                  className="history-clear-action"
                  disabled={history.length === 0}
                  onClick={() => {
                    setHistoryNotice("");
                    setShowClearConfirm(true);
                  }}
                >

                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 6h18M8 6V4h8v2M5 6l1 15h12l1-15" />
                    <path d="M10 10v7M14 10v7" />
                  </svg>

                  Clear History

                </button>

              </div>

            </header>

            {/* CLEAR HISTORY CONFIRMATION */}

            {showClearConfirm && (

              <div className="history-confirm-overlay">

                <div
                  className="history-confirm-dialog"
                  role="alertdialog"
                  aria-modal="true"
                  aria-labelledby="clear-history-title"
                  aria-describedby="clear-history-description"
                >

                  <h2 id="clear-history-title">
                    Clear execution history?
                  </h2>

                  <p id="clear-history-description">
                    All saved execution records will be permanently
                    deleted from this browser. This action cannot
                    be undone.
                  </p>

                  <div className="history-confirm-actions">

                    <button
                      type="button"
                      className="secondary-button"
                      autoFocus
                      onClick={() => setShowClearConfirm(false)}
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      className="history-confirm-delete"
                      onClick={() => {
                        setHistory([]);
                        setHistoryFilter("all");
                        setHistoryStatus("all");
                        setHistorySearch("");
                        setExpandedHistory(null);
                        setShowClearConfirm(false);
                        setHistoryNotice(
                          "History cleared successfully!"
                        );
                      }}
                    >
                      Clear History
                    </button>

                  </div>

                </div>

              </div>

            )}

            {/* SUCCESS NOTIFICATION */}

            {historyNotice && (

              <div className="history-notice" role="status">

                {historyNotice}

                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() => setHistoryNotice("")}
                >
                  ×
                </button>

              </div>

            )}

            {/* HISTORY METRICS */}

            <div className="history-metrics">

              {[
                {
                  label: "Total executions",
                  value: totalExecutions,
                  detail: "Recorded runs",
                  type: "total"
                },
                {
                  label: "Success rate",
                  value: totalExecutions
                    ? `${successRate}%`
                    : "—",
                  detail: `${successfulExecutions} successful`,
                  type: "success"
                },
                {
                  label: "Failed runs",
                  value: failedExecutions,
                  detail: "Errors recorded",
                  type: "error"
                },
                {
                  label: "Average runtime",
                  value: totalExecutions
                    ? `${averageTime} ms`
                    : "—",
                  detail: "Per execution",
                  type: "runtime"
                }
              ].map(metric => (

                <div
                  className={`history-metric history-metric-${metric.type}`}
                  key={metric.type}
                >

                  <span className="history-metric-label">
                    {metric.label}
                  </span>

                  <strong>{metric.value}</strong>

                  <small>{metric.detail}</small>

                </div>

              ))}

            </div>

            {/* LANGUAGE DISTRIBUTION */}

            <div className="history-distribution">

              <div className="history-section-heading">

                <div>
                  <h2>Language distribution</h2>
                  <p>
                    Share of recorded executions by language
                  </p>
                </div>

                <span className="history-count">
                  {totalExecutions} runs
                </span>

              </div>

              <div
                className="history-distribution-bar"
                aria-label="Execution distribution by language"
              >

                {Object.entries(languageCounts).map(
                  ([key, count]) => (

                    <div
                      key={key}
                      className={`history-segment ${key}`}
                      style={{
                        width: `${
                          totalExecutions
                            ? (count / totalExecutions) * 100
                            : 0
                        }%`
                      }}
                      title={`${languageNames[key]}: ${count} runs`}
                    />

                  )
                )}

              </div>

              <div className="history-legend">

                {Object.entries(languageCounts).map(
                  ([key, count]) => (

                    <div
                      className="history-legend-item"
                      key={key}
                    >

                      <span
                        className={`history-color-dot ${key}`}
                      />

                      <span>{languageNames[key]}</span>

                      <b>
                        {totalExecutions
                          ? Math.round(
                              (count / totalExecutions) * 100
                            )
                          : 0}%
                      </b>

                    </div>

                  )
                )}

              </div>

            </div>

            {/* EXECUTION LOG */}

            <div className="history-log">

              <div className="history-section-heading">

                <div>
                  <h2>Execution log</h2>
                  <p>
                    Inspect your recent execution records
                  </p>
                </div>

                <span className="history-count">
                  {filteredHistory.length} records
                </span>

              </div>

              {/* SEARCH AND FILTERS */}

              <div className="history-toolbar">

                <input
                  className="history-search"
                  type="search"
                  placeholder="Search code, output or language..."
                  aria-label="Search execution history"
                  value={historySearch}
                  onChange={e =>
                    setHistorySearch(e.target.value)
                  }
                />

                <select
                  aria-label="Filter by language"
                  value={historyFilter}
                  onChange={e =>
                    setHistoryFilter(e.target.value)
                  }
                >
                  <option value="all">All languages</option>
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                  <option value="javascript">
                    JavaScript
                  </option>
                </select>

                <select
                  aria-label="Filter by status"
                  value={historyStatus}
                  onChange={e =>
                    setHistoryStatus(e.target.value)
                  }
                >
                  <option value="all">All statuses</option>
                  <option value="Success">Success</option>
                  <option value="Error">Error</option>
                </select>

              </div>

              {/* EMPTY HISTORY OR RECORDS */}

              {filteredHistory.length === 0 ? (

                <div className="history-empty">

                  <div className="history-empty-icon">◷</div>

                  <h3>
                    {history.length
                      ? "No matching executions"
                      : "No executions yet"}
                  </h3>

                  <p>
                    {history.length
                      ? "Try changing your search or filters."
                      : "Run code in the workspace to build your execution history."}
                  </p>

                  {history.length ? (

                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => {
                        setHistoryFilter("all");
                        setHistoryStatus("all");
                        setHistorySearch("");
                      }}
                    >
                      Reset filters
                    </button>

                  ) : (

                    <button
                      type="button"
                      className="primary-button"
                      onClick={() => setActiveNav("Home")}
                    >
                      Start Coding
                    </button>

                  )}

                </div>

              ) : (

                <div className="history-records">

                  {filteredHistory.map(item => (

                    <article
                      className="history-record"
                      key={item.id}
                    >

                      <button
                        type="button"
                        className="history-record-toggle"
                        aria-expanded={
                          expandedHistory === item.id
                        }
                        onClick={() =>
                          setExpandedHistory(previous =>
                            previous === item.id
                              ? null
                              : item.id
                          )
                        }
                      >

                        <span
                          className={`history-language-icon ${item.language}`}
                        >
                          {item.language === "python"
                            ? "Py"
                            : item.language === "java"
                            ? "J"
                            : "JS"}
                        </span>

                        <span className="history-record-info">

                          <strong>
                            {languageNames[item.language] ||
                              item.language}
                          </strong>

                          <small>
                            {formatDate(item.date)} ·{" "}
                            {item.duration ?? 0} ms
                          </small>

                        </span>

                        <span
                          className={`history-status ${
                            item.status === "Success"
                              ? "history-status-success"
                              : "history-status-error"
                          }`}
                        >
                          {item.status}
                        </span>

                        <span className="history-chevron">
                          {expandedHistory === item.id
                            ? "▴"
                            : "▾"}
                        </span>

                      </button>

                      {expandedHistory === item.id && (

                        <div className="history-record-details">

                          <h3>Source code</h3>

                          <pre>{item.code}</pre>

                          <h3>Execution output</h3>

                          <pre>
                            {item.output || "No output"}
                          </pre>

                          <button
                            type="button"
                            className="secondary-button"
                            disabled={busy}
                            onClick={() =>
                              openHistoryItem(item)
                            }
                          >
                            Open in Editor →
                          </button>

                        </div>

                      )}

                    </article>

                  ))}

                </div>

              )}

              {/* HISTORY FOOTER */}

              {history.length > 0 && (

                <div className="history-log-footer">
                  <span>
                    Stored locally in this browser
                  </span>
                </div>

              )}

            </div>

          </section>

        )}

        {/* SETTINGS */}

        
{/* SETTINGS */}

{activeNav === "Settings" && (
  <section className="pm-page pm-settings-page">

    <div className="pm-page-heading">
      <span className="hero-kicker">WORKSPACE PREFERENCES</span>
      <h1>Settings</h1>
      <p>Personalize your PolyglotMesh coding environment.</p>
    </div>

    <div className="pm-settings-grid">

      {/* APPEARANCE */}

      <div className="pm-card pm-settings-card">
        <div className="pm-settings-card-heading">
          <div className="pm-settings-icon">◐</div>
          <div>
            <h2>Appearance</h2>
            <p>Customize the look and feel of your workspace.</p>
          </div>
        </div>

        <div className="pm-setting">
          <div>
            <strong>Color theme</strong>
            <small>Choose how PolyglotMesh looks on your device.</small>
          </div>

          <select
            value={preferences.theme}
            onChange={e =>
              setPreferences(previous => ({
                ...previous,
                theme: e.target.value
              }))
            }
          >
            <option value="dark">Dark mode</option>
            <option value="light">Light mode</option>
          </select>
        </div>
      </div>

      {/* EDITOR SETTINGS */}

      <div className="pm-card pm-settings-card">
        <div className="pm-settings-card-heading">
          <div className="pm-settings-icon">⌘</div>
          <div>
            <h2>Editor preferences</h2>
            <p>Adjust your coding editor for a comfortable experience.</p>
          </div>
        </div>

        <div className="pm-setting">
          <div>
            <strong>Editor font size</strong>
            <small>Adjust the size of code displayed in the editor.</small>
          </div>

          <select
            value={preferences.fontSize}
            onChange={e =>
              setPreferences(previous => ({
                ...previous,
                fontSize: Number(e.target.value)
              }))
            }
          >
            {[12, 13, 14, 15, 16, 18, 20].map(size => (
              <option key={size} value={size}>
                {size} px
              </option>
            ))}
          </select>
        </div>

        <div className="pm-setting">
          <div>
            <strong>Show line numbers</strong>
            <small>Display line numbers beside your code.</small>
          </div>

          <label className="pm-toggle">
            <input
              type="checkbox"
              checked={preferences.showLineNumbers}
              onChange={e =>
                setPreferences(previous => ({
                  ...previous,
                  showLineNumbers: e.target.checked
                }))
              }
            />
            <span className="pm-toggle-slider"></span>
          </label>
        </div>

        <div className="pm-settings-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() =>
              setPreferences(previous => ({
                ...previous,
                fontSize: defaultPreferences.fontSize,
                showLineNumbers: defaultPreferences.showLineNumbers
              }))
            }
          >
            Reset editor settings
          </button>
        </div>
      </div>

      {/* BACKEND CONNECTION */}

      <div className="pm-card pm-settings-card">
        <div className="pm-settings-card-heading">
          <div className="pm-settings-icon">⌁</div>
          <div>
            <h2>Backend connection</h2>
            <p>Monitor your PolyglotMesh server connection.</p>
          </div>
        </div>

        <div className="pm-connection-status">
          <div>
            <strong>Connection status</strong>
            <small>Spring Boot backend availability</small>
          </div>

          <span
            className={`pm-status-badge ${
              String(backend).toLowerCase().includes("online")
                ? "online"
                : "offline"
            }`}
          >
            <span className="pm-status-dot"></span>
            {backend}
          </span>
        </div>

        <div className="pm-setting pm-server-setting">
          <div>
            <strong>Server endpoint</strong>
            <small>{API_BASE}</small>
          </div>
        </div>

        <div className="pm-settings-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={checkBackend}
          >
            ↻ Check connection
          </button>
        </div>
      </div>

      {/* ABOUT */}

      <div className="pm-card pm-settings-card pm-about-card">
        <div className="pm-settings-card-heading">
          <div className="pm-settings-icon">P</div>
          <div>
            <h2>About PolyglotMesh</h2>
            <p>Your multilingual code execution workspace.</p>
          </div>
        </div>

        <div className="pm-about-details">
          <div>
            <span>Application</span>
            <strong>PolyglotMesh</strong>
          </div>
          <div>
            <span>Frontend</span>
            <strong>React</strong>
          </div>
          <div>
            <span>Backend</span>
            <strong>Spring Boot</strong>
          </div>
          <div>
            <span>Execution engine</span>
            <strong>GraalVM</strong>
          </div>
        </div>
      </div>

    </div>
  </section>
)}


        {/* FOOTER */}

        <footer className="page-footer">

          <span>© 2026 PolyglotMesh</span>

          <span>
            Built with Spring Boot · GraalVM · React
          </span>

        </footer>

      </main>

    </div>
  );
}
