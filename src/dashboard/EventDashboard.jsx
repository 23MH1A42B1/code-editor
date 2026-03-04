import { useEffect, useMemo, useRef, useState } from "react";

const FILTERS = ["All", "keydown", "keyup", "input", "Action"];

function EventDashboard({ logs, onClear, width }) {
  const [activeFilter, setActiveFilter] = useState("All");
  const [isAutoScrollPaused, setIsAutoScrollPaused] =
    useState(false);
  const [pendingLogsCount, setPendingLogsCount] = useState(0);
  const logListRef = useRef(null);
  const previousLogsLengthRef = useRef(logs.length);

  const filteredLogs = useMemo(() => {
    if (activeFilter === "All") {
      return logs;
    }

    return logs.filter((log) => {
      if (activeFilter === "Action") {
        return log.startsWith("Action:");
      }

      return log.toLowerCase().startsWith(activeFilter);
    });
  }, [logs, activeFilter]);

  useEffect(() => {
    const previousLength = previousLogsLengthRef.current;

    if (isAutoScrollPaused && logs.length > previousLength) {
      setPendingLogsCount(
        (prev) => prev + (logs.length - previousLength)
      );
    }

    if (logs.length < previousLength) {
      setPendingLogsCount(0);
    }

    previousLogsLengthRef.current = logs.length;
  }, [logs, isAutoScrollPaused]);

  useEffect(() => {
    if (!isAutoScrollPaused) {
      setPendingLogsCount(0);
    }
  }, [isAutoScrollPaused]);

  useEffect(() => {
    if (isAutoScrollPaused || !logListRef.current) {
      return;
    }

    logListRef.current.scrollTop =
      logListRef.current.scrollHeight;
  }, [filteredLogs, isAutoScrollPaused]);

  const handleClear = () => {
    setPendingLogsCount(0);
    onClear();
  };

  const toggleAutoScroll = () => {
    setIsAutoScrollPaused((prev) => !prev);
  };

  const jumpToLatest = () => {
    if (logListRef.current) {
      logListRef.current.scrollTop =
        logListRef.current.scrollHeight;
    }

    setPendingLogsCount(0);
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!isAutoScrollPaused) {
        return;
      }

      const target = event.target;
      const tagName = target?.tagName?.toLowerCase?.();
      const isTypingTarget =
        tagName === "input" ||
        tagName === "textarea" ||
        target?.isContentEditable;

      if (isTypingTarget) {
        return;
      }

      if (event.key.toLowerCase() === "j") {
        event.preventDefault();
        jumpToLatest();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isAutoScrollPaused]);

  return (
    <div
      className="dashboard"
      data-test-id="event-dashboard"
      style={{ width }}
    >
      <div className="dashboard-header">
        <h3>Event Logs</h3>
        <span className="log-count">{logs.length}</span>
      </div>

      <div className="dashboard-controls">
        <div className="filter-group">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`filter-chip${
                activeFilter === filter ? " active" : ""
              }`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="dashboard-actions">
          <button
            type="button"
            className={`pause-scroll-btn${
              isAutoScrollPaused ? " active" : ""
            }`}
            onClick={toggleAutoScroll}
          >
            {isAutoScrollPaused ? "Resume" : "Pause"}
          </button>
          {isAutoScrollPaused && pendingLogsCount > 0 && (
            <button
              type="button"
              className="pending-logs-badge"
              onClick={jumpToLatest}
              title="Jump to latest logs"
            >
              +{pendingLogsCount}
            </button>
          )}
          <button
            type="button"
            className="clear-logs-btn"
            onClick={handleClear}
          >
            Clear
          </button>
        </div>
      </div>

      <div
        ref={logListRef}
        className="event-log-list"
        data-test-id="event-log-list"
      >
        {filteredLogs.length === 0 ? (
          <div className="event-log-empty">
            No events for selected filter.
          </div>
        ) : (
          filteredLogs.map((log, i) => {
            const eventType =
              log.split("|")[0]?.trim() || "event";

            return (
              <div
                key={i}
                className="event-log-entry"
                data-test-id="event-log-entry"
              >
                <span className="event-log-badge">
                  {eventType}
                </span>
                <span className="event-log-text">{log}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default EventDashboard;