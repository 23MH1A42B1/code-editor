import { useEffect, useRef, useState } from "react";
import useDebounce from "./useDebounce";

function CodeEditor({ addLog }) {
  const editorRef = useRef(null);
  const highlightCallCountRef = useRef(0);
  const chordRef = useRef({
    active: false,
    timer: null,
  });

  const [content, setContent] = useState("");
  const [undoStack, setUndoStack] = useState([""]);
  const [redoStack, setRedoStack] = useState([]);

  const debouncedHighlight = useDebounce(() => {
    highlightCallCountRef.current += 1;
  }, 200);

  useEffect(() => {
    window.getEditorState = () => ({
      content,
      historySize: undoStack.length,
    });

    window.getHighlightCallCount = () =>
      highlightCallCountRef.current;
  }, [content, undoStack]);

  useEffect(() => {
    return () => {
      if (chordRef.current.timer) {
        clearTimeout(chordRef.current.timer);
      }
    };
  }, []);

  const resetChord = () => {
    chordRef.current.active = false;
    if (chordRef.current.timer) {
      clearTimeout(chordRef.current.timer);
      chordRef.current.timer = null;
    }
  };

  const setSelection = (start, end = start) => {
    requestAnimationFrame(() => {
      if (!editorRef.current) {
        return;
      }
      editorRef.current.focus();
      editorRef.current.setSelectionRange(start, end);
    });
  };

  const applyEditorChange = (newValue, nextStart, nextEnd = nextStart) => {
    setContent(newValue);
    setUndoStack((prev) => {
      if (prev[prev.length - 1] === newValue) {
        return prev;
      }
      return [...prev, newValue];
    });
    setRedoStack([]);
    debouncedHighlight();
    setSelection(nextStart, nextEnd);
  };

  const handleUndo = () => {
    if (undoStack.length <= 1) {
      return;
    }

    const newUndo = [...undoStack];
    const currentState = newUndo.pop();
    const previousState = newUndo[newUndo.length - 1];

    setUndoStack(newUndo);
    setRedoStack((prev) => [currentState, ...prev]);
    setContent(previousState);
    debouncedHighlight();
    setSelection(previousState.length);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) {
      return;
    }

    const [nextState, ...rest] = redoStack;

    setRedoStack(rest);
    setUndoStack((prev) => [...prev, nextState]);
    setContent(nextState);
    debouncedHighlight();
    setSelection(nextState.length);
  };

  const handleInput = (e) => {
    const nextValue = e.currentTarget.value;
    setContent(nextValue);
    setUndoStack((prev) => {
      if (prev[prev.length - 1] === nextValue) {
        return prev;
      }
      return [...prev, nextValue];
    });
    setRedoStack([]);
    debouncedHighlight();
    addLog(`input | length:${nextValue.length}`);
  };

  const handleKeyDown = (e) => {
    addLog(
      `keydown | key:${e.key} | code:${e.code} | ctrl:${e.ctrlKey} | meta:${e.metaKey} | shift:${e.shiftKey}`
    );

    const textarea = editorRef.current;
    if (!textarea) {
      return;
    }

    const isModifier = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();

    if (chordRef.current.active) {
      if (isModifier && key === "c") {
        e.preventDefault();
        resetChord();
        addLog("Action: Chord Success");
        return;
      }

      if (!["control", "meta", "shift", "alt"].includes(key)) {
        resetChord();
      }
    }

    if (isModifier && key === "k") {
      e.preventDefault();
      resetChord();
      chordRef.current.active = true;
      chordRef.current.timer = setTimeout(() => {
        resetChord();
      }, 2000);
      addLog("Chord Started");
      return;
    }

    if (isModifier && key === "s") {
      e.preventDefault();
      addLog("Action: Save");
      return;
    }

    if (isModifier && key === "z" && !e.shiftKey) {
      e.preventDefault();
      handleUndo();
      return;
    }

    if (isModifier && key === "z" && e.shiftKey) {
      e.preventDefault();
      handleRedo();
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const lineStart = content.lastIndexOf("\n", start - 1) + 1;

      if (e.shiftKey) {
        if (!content.startsWith("  ", lineStart)) {
          return;
        }

        const newValue =
          content.slice(0, lineStart) + content.slice(lineStart + 2);
        const nextStart = Math.max(lineStart, start - 2);
        const nextEnd = Math.max(lineStart, end - 2);

        applyEditorChange(newValue, nextStart, nextEnd);
        return;
      }

      const newValue =
        content.slice(0, lineStart) + "  " + content.slice(lineStart);
      applyEditorChange(newValue, start + 2, end + 2);
      return;
    }

    if (isModifier && (e.key === "/" || e.code === "Slash")) {
      e.preventDefault();

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const lines = content.split("\n");

      const startLine = content.slice(0, start).split("\n").length - 1;
      const endLine = content.slice(0, end).split("\n").length - 1;

      let shouldUncomment = true;
      for (let index = startLine; index <= endLine; index += 1) {
        if (!lines[index].trimStart().startsWith("//")) {
          shouldUncomment = false;
          break;
        }
      }

      for (let index = startLine; index <= endLine; index += 1) {
        if (shouldUncomment) {
          lines[index] = lines[index].replace(/^(\s*)\/\/\s?/, "$1");
        } else {
          lines[index] = `// ${lines[index]}`;
        }
      }

      const newValue = lines.join("\n");
      applyEditorChange(newValue, start, end);
      addLog("Action: Toggle Comment");
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const lineStart = content.lastIndexOf("\n", start - 1) + 1;
      const currentLine = content.slice(lineStart, start);
      const indent = (currentLine.match(/^\s*/) || [""])[0];

      const newValue =
        content.slice(0, start) + "\n" + indent + content.slice(end);
      const nextCursor = start + 1 + indent.length;

      applyEditorChange(newValue, nextCursor);
    }
  };

  const handleKeyUp = (e) => {
    addLog(
      `keyup | key:${e.key} | code:${e.code} | ctrl:${e.ctrlKey} | meta:${e.metaKey} | shift:${e.shiftKey}`
    );
  };

  const handleCompositionEvent = (e) => {
    const data = e.nativeEvent?.data || "";
    addLog(`${e.type} | data:${data}`);
  };

  return (
    <div className="editor-container" data-test-id="editor-container">
      <textarea
        ref={editorRef}
        className="editor-textarea"
        data-test-id="editor-input"
        role="textbox"
        aria-multiline="true"
        value={content}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onCompositionStart={handleCompositionEvent}
        onCompositionUpdate={handleCompositionEvent}
        onCompositionEnd={handleCompositionEvent}
        spellCheck={false}
      />
    </div>
  );
}

export default CodeEditor;
