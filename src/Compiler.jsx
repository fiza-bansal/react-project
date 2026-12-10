import { useEffect, useRef, useState } from "react";

function Compiler({
  starterCode = 'print("Hello, AlgoArena!")',
  testCases = [],
  onJudgeResult,
}) {
  const compilerRef = useRef(null);
  const widgetRef = useRef(null);
  const testCasesRef = useRef(testCases);

  const [output, setOutput] = useState("");
  const [judgeResult, setJudgeResult] = useState(null);
  const [compilerReady, setCompilerReady] = useState(false);

  // Keep the latest test cases available to the widget
  useEffect(() => {
    testCasesRef.current = testCases;
  }, [testCases]);

  // Convert our problem test cases into compiler test format
  function configureTests(widget) {
    if (!widget || !testCasesRef.current.length) return;

    widget.setTests({
      tests: testCasesRef.current.map((test) => ({
        input: test.input,
        expected_output: test.expected,
      })),
      checker: "trim",
      scoring: "all_or_nothing",
    });
  }

  useEffect(() => {
    const compiler = compilerRef.current;

    if (!compiler) return;

    function handleReady(event) {
      const widget = event.detail?.widget;

      if (!widget) return;

      widgetRef.current = widget;
      configureTests(widget);
      setCompilerReady(true);

      console.log("OnlineCompiler is ready");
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

      if (typeof onJudgeResult === "function") {
        onJudgeResult(result);
      }

      console.log("Judge result:", result);
    }

    function handleError(event) {
      setOutput(event.detail?.message || "Compiler error occurred.");
    }

    compiler.addEventListener("runcode:ready", handleReady);
    compiler.addEventListener("runcode:result", handleResult);
    compiler.addEventListener("runcode:judged", handleJudged);
    compiler.addEventListener("runcode:error", handleError);

    return () => {
      compiler.removeEventListener("runcode:ready", handleReady);
      compiler.removeEventListener("runcode:result", handleResult);
      compiler.removeEventListener("runcode:judged", handleJudged);
      compiler.removeEventListener("runcode:error", handleError);
    };
  }, [onJudgeResult]);

  // Update tests when a different problem is opened
  // Update editor and tests when a different problem is opened
useEffect(() => {
  if (widgetRef.current) {
    configureTests(widgetRef.current);

    if (typeof widgetRef.current.setCode === "function") {
      widgetRef.current.setCode(starterCode);
    }

    setJudgeResult(null);
    setOutput("");
  }
}, [testCases, starterCode]);

  return (
    <div className="algo-compiler">
      <h2>AlgoArena Compiler</h2>

      <div
        ref={compilerRef}
        className="runcode"
        data-key="9b676e18c0ad6a0586a3fd593350460d"
        data-lang="python-3.14"
      >
        <pre>{starterCode}</pre>
      </div>

      {!compilerReady && (
        <p>Connecting to compiler...</p>
      )}

      <h3>Execution Result</h3>
      <pre>{output || "Run your code to see the output."}</pre>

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