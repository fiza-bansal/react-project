
import { useEffect, useRef, useState } from "react";

const LANGUAGES = {
  python: {
    label: "Python",
    compiler: "python-3.14",
  },
  java: {
    label: "Java",
    compiler: "openjdk-25",
  },
  cpp: {
    label: "C++",
    compiler: "g++-15",
  },
  javascript: {
    label: "JavaScript",
    compiler: "nodejs-24",
  },
};

function Compiler({
  starterCode = {},
  testCases = [],
  onJudgeResult,
}) {
  const compilerRef = useRef(null);
  const widgetRef = useRef(null);
  const testCasesRef = useRef(testCases);
  const judgeCallbackRef = useRef(onJudgeResult);
  const initializedLanguagesRef = useRef(new Set());
  const readyRef = useRef(false);

  const [language, setLanguage] = useState("python");
  const [output, setOutput] = useState("");
  const [judgeResult, setJudgeResult] = useState(null);
  const [compilerReady, setCompilerReady] = useState(false);

  const fallbackCode = {
    python: 'print("Hello, AlgoArena!")',
    java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, AlgoArena!");\n    }\n}',
    cpp: '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, AlgoArena!" << endl;\n    return 0;\n}',
    javascript: 'console.log("Hello, AlgoArena!");',
  };

  function getStarterCode(key) {
    return starterCode?.[key] || fallbackCode[key];
  }

  useEffect(() => {
    testCasesRef.current = testCases;
  }, [testCases]);

  useEffect(() => {
    judgeCallbackRef.current = onJudgeResult;
  }, [onJudgeResult]);

  function configureTests(widget) {
    if (!widget || !widget.setTests) return;

    try {
      widget.setTests({
        tests: testCasesRef.current.map((test) => ({
          input: test.input,
          expected_output: test.expected,
        })),
        checker: "trim",
        scoring: "all_or_nothing",
      });
    } catch (error) {
      console.error("Unable to configure tests:", error);
    }
  }

  function initializeWidget(widget) {
    if (!widget || readyRef.current) return;

    widgetRef.current = widget;
    configureTests(widget);

    // Load the starter code for all four languages.
    Object.entries(LANGUAGES).forEach(([key, item]) => {
      const changed = widget.setLanguage(item.compiler);

      if (changed !== false) {
        widget.setCode(getStarterCode(key));
        initializedLanguagesRef.current.add(key);
      }
    });

    // Start with Python selected.
    widget.setLanguage(LANGUAGES.python.compiler);

    if (compilerRef.current) {
      compilerRef.current.setAttribute(
        "data-lang",
        LANGUAGES.python.compiler
      );
    }

    readyRef.current = true;
    setCompilerReady(true);

    console.log("OnlineCompiler initialized");
  }

  useEffect(() => {
    const compiler = compilerRef.current;
    if (!compiler) return;

    function handleReady(event) {
      const widget =
        event.detail?.widget ||
        window.OnlineCompilerWidget?.get?.(compiler);

      initializeWidget(widget);
    }

    function handleResult(event) {
      const result = event.detail;

      setOutput(
        result?.error ||
        result?.output ||
        "Program executed with no output."
      );
    }

    function handleJudged(event) {
      const result = event.detail;

      setJudgeResult(result);

      if (typeof judgeCallbackRef.current === "function") {
        judgeCallbackRef.current(result);
      }
    }

    function handleError(event) {
      setOutput(
        event.detail?.message || "Compiler error occurred."
      );
    }

    compiler.addEventListener("runcode:ready", handleReady);
    compiler.addEventListener("runcode:result", handleResult);
    compiler.addEventListener("runcode:judged", handleJudged);
    compiler.addEventListener("runcode:error", handleError);

    // Important: also check if the widget initialized
    // before React attached the event listener.
    try {
      const existingWidget =
        window.OnlineCompilerWidget?.get?.(compiler);

      if (existingWidget) {
        initializeWidget(existingWidget);
      }
    } catch (error) {
      console.log("Waiting for OnlineCompiler:", error);
    }

    return () => {
      compiler.removeEventListener("runcode:ready", handleReady);
      compiler.removeEventListener("runcode:result", handleResult);
      compiler.removeEventListener("runcode:judged", handleJudged);
      compiler.removeEventListener("runcode:error", handleError);
    };
  }, []);

  // Update tests when the problem changes.
  useEffect(() => {
    if (widgetRef.current) {
      configureTests(widgetRef.current);
      setJudgeResult(null);
      setOutput("");
    }
  }, [testCases]);

  // Load new starter code when a different problem is opened.
  useEffect(() => {
    const widget = widgetRef.current;

    if (!widget || !compilerReady) return;

    Object.entries(LANGUAGES).forEach(([key, item]) => {
      const changed = widget.setLanguage(item.compiler);

      if (changed !== false) {
        widget.setCode(getStarterCode(key));
      }
    });

    widget.setLanguage(LANGUAGES[language].compiler);

    if (compilerRef.current) {
      compilerRef.current.setAttribute(
        "data-lang",
        LANGUAGES[language].compiler
      );
    }

    initializedLanguagesRef.current = new Set(
      Object.keys(LANGUAGES)
    );

    setJudgeResult(null);
    setOutput("");
  }, [starterCode, compilerReady]);

  function handleLanguageChange(event) {
    const selected = event.target.value;
    const selectedLanguage = LANGUAGES[selected];
    const widget = widgetRef.current;

    setLanguage(selected);
    setJudgeResult(null);
    setOutput("");

    if (!widget) return;

    const changed = widget.setLanguage(
      selectedLanguage.compiler
    );

    if (changed === false) {
      setOutput(
        `${selectedLanguage.label} is not available in the compiler.`
      );
      return;
    }

    if (compilerRef.current) {
      compilerRef.current.setAttribute(
        "data-lang",
        selectedLanguage.compiler
      );
    }

    // Only load starter code if this language has not
    // already been initialized. This preserves user edits.
    if (!initializedLanguagesRef.current.has(selected)) {
      widget.setCode(getStarterCode(selected));
      initializedLanguagesRef.current.add(selected);
    }
  }

  return (
    <div className="algo-compiler">
      <div className="compiler-heading-row">
        <h2>AlgoArena Compiler</h2>

        <div className="compiler-language">
          <label htmlFor="compiler-language">
            Select Language
          </label>

          <select
            id="compiler-language"
            value={language}
            onChange={handleLanguageChange}
          >
            {Object.entries(LANGUAGES).map(([key, item]) => (
              <option key={key} value={key}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div
        ref={compilerRef}
        className="runcode"
        data-key="9b676e18c0ad6a0586a3fd593350460d"
        data-lang="python-3.14"
        data-lang-select="false"
      >
        <pre>{getStarterCode("python")}</pre>
      </div>

      {!compilerReady && (
        <p className="compiler-connecting">
          Connecting to compiler...
        </p>
      )}

      <h3>Execution Result</h3>

      <pre className="compiler-output">
        {output || "Run your code to see the output."}
      </pre>

      {judgeResult && (
        <div className="judge-result">
          <h3>
            {judgeResult.verdict === "accepted"
              ? "Accepted!"
              : "Not Accepted"}
          </h3>

          <p>{judgeResult.summary}</p>
          <p>
            Tests Passed: {judgeResult.passed} / {judgeResult.total}
          </p>
          <p>Score: {judgeResult.score}%</p>
        </div>
      )}
    </div>
  );
}

export default Compiler;
