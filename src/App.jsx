import { useEffect, useRef, useState } from "react";
import CodeEditor from "./editor/Editor";
import EventDashboard from "./dashboard/EventDashboard";

function App() {
  const [logs, setLogs] = useState([]);
  const [theme, setTheme] = useState("vs-dark");
  const [language, setLanguage] = useState("javascript");
  const [dashboardWidth, setDashboardWidth] = useState(360);
  const [isResizing, setIsResizing] = useState(false);
  const mainLayoutRef = useRef(null);

  const addLog = (msg) => {
    setLogs((prev) => [...prev, msg]);
  };

  const clearLogs = () => {
    setLogs([]);
  };

  const handleRun = () => {
    addLog("Action: Run");
  };

  const handleSave = () => {
    addLog("Action: Save");
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "vs-dark" ? "light" : "vs-dark";
      addLog(`Action: Theme -> ${next}`);
      return next;
    });
  };

  const handleLanguageChange = (e) => {
    const nextLanguage = e.target.value;
    setLanguage(nextLanguage);
    addLog(`Action: Language -> ${nextLanguage}`);
  };

  useEffect(() => {
    if (!isResizing) {
      return;
    }

    const handleMouseMove = (event) => {
      const layoutRect = mainLayoutRef.current?.getBoundingClientRect();
      if (!layoutRect) {
        return;
      }

      const nextWidth = layoutRect.right - event.clientX;
      const clampedWidth = Math.max(280, Math.min(520, nextWidth));
      setDashboardWidth(clampedWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing]);

  return (
    <div className="app">
      <div className="topbar">
        <button onClick={handleRun}>Run</button>
        <button onClick={handleSave}>Save</button>
        <button onClick={toggleTheme}>Toggle Theme</button>
        <select
          value={language}
          onChange={handleLanguageChange}
          aria-label="Language"
        >
          <option value="javascript">JavaScript</option>
          <option value="typescript">TypeScript</option>
          <option value="json">JSON</option>
        </select>
      </div>

      <div ref={mainLayoutRef} className="main">
        <CodeEditor
          addLog={addLog}
          theme={theme}
          language={language}
        />
        <div
          className="pane-resizer"
          onMouseDown={() => setIsResizing(true)}
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize dashboard"
        />
        <EventDashboard
          logs={logs}
          onClear={clearLogs}
          width={dashboardWidth}
        />
      </div>
    </div>
  );
}

export default App;