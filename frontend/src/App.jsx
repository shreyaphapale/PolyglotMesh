
import { useState } from "react";
import "./App.css";

function App() {
  const [language, setLanguage] = useState("Java");
  const [code, setCode] = useState(
    'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello PolyglotMesh!");\n  }\n}'
  );
  const [output, setOutput] = useState("Your output will appear here.");

  const runCode = () => {
    setOutput("Frontend is ready! Connect your Java backend to execute code.");
  };

  return (
    <div className="app">
      <header className="navbar">
        <h1>⚡ PolyglotMesh</h1>
        <span>Online Code Execution Platform</span>
      </header>

      <main className="container">
        <section className="welcome">
          <h2>Welcome to PolyglotMesh 👋</h2>
          <p>Write, run and test code in multiple programming languages.</p>
        </section>

        <section className="workspace">
          <div className="editor">
            <div className="editor-header">
              <h3>Code Editor</h3>
              <select value={language}
                onChange={(e) => setLanguage(e.target.value)}>
                <option>Java</option>
                <option>Python</option>
                <option>JavaScript</option>
                <option>C</option>
                <option>CPP</option>
              </select>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck="false"
            />

            <button onClick={runCode}>▶ Run Code</button>
          </div>

          <div className="output">
            <h3>Execution Output</h3>
            <pre>{output}</pre>
          </div>
        </section>
      </main>

      <footer>© 2026 PolyglotMesh | All rights reserved.</footer>
    </div>
  );
}

export default App;
