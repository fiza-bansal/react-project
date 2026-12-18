
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getProblems, saveProblem } from "../problemService";
import { getCurrentUser } from "../auth";
import { generateAIProblem } from "../aiProblemService";
import "./AIProblemGenerator.css";

// Custom dropdown component
function CustomDropdown({ label, value, options, onChange }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="ai-custom-dropdown">
      <span className="ai-dropdown-label">{label}</span>

      <button
        type="button"
        className={`ai-dropdown-trigger ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <span>{value || `Select ${label}`}</span>
        <span className={`ai-dropdown-arrow ${isOpen ? "rotated" : ""}`}>
          ▾
        </span>
      </button>

      {isOpen && (
        <div className="ai-dropdown-options">
          {options.map((option) => (
            <button
              type="button"
              key={option}
              className={`ai-dropdown-option ${
                value === option ? "selected" : ""
              }`}
              onClick={() => {
                onChange(option);
                setIsOpen(false);
              }}
            >
              {option}
              {value === option && <span>✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Problems() {
  const navigate = useNavigate();

  const [problems, setProblems] = useState([]);
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [topic, setTopic] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [generatorOpen, setGeneratorOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Easy");
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generatorError, setGeneratorError] = useState("");
  const [preview, setPreview] = useState(null);
  const [duplicateWarning, setDuplicateWarning] = useState(false);

  const currentUser = getCurrentUser();

  async function refreshProblems() {
    const data = await getProblems();
    setProblems(
      [...data].sort((a, b) => Number(b.id) - Number(a.id))
    );
  }

  useEffect(() => {
    async function loadProblems() {
      try {
        await refreshProblems();
      } catch (err) {
        setError("Unable to load problems. Please check JSON Server.");
      } finally {
        setLoading(false);
      }
    }

    loadProblems();
  }, []);

  const topics = useMemo(
    () => [...new Set(problems.map((problem) => problem.topic))].sort(),
    [problems]
  );

  useEffect(() => {
    if (!selectedTopic && topics.length) {
      setSelectedTopic(topics[0]);
    }
  }, [topics, selectedTopic]);

  const filteredProblems = problems.filter((problem) => {
    const matchesSearch = problem.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesDifficulty =
      difficulty === "All" || problem.difficulty === difficulty;

    const matchesTopic = topic === "All" || problem.topic === topic;

    return matchesSearch && matchesDifficulty && matchesTopic;
  });

  async function handleGenerate() {
    setGeneratorError("");
    setPreview(null);
    setDuplicateWarning(false);

    if (!selectedTopic) {
      setGeneratorError("Please select a topic.");
      return;
    }

    setGenerating(true);

    try {
      const generated = await generateAIProblem(
        selectedTopic,
        selectedDifficulty
      );

      setPreview(generated);

      const duplicate = problems.some(
        (item) =>
          item.title.trim().toLowerCase() ===
          generated.title.trim().toLowerCase()
      );

      setDuplicateWarning(duplicate);
    } catch (err) {
      setGeneratorError(
        err.message || "Unable to generate a problem."
      );
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave() {
    if (!preview) return;

    setSaving(true);
    setGeneratorError("");

    try {
      const saved = await saveProblem(preview);

      await refreshProblems();

      setGeneratorOpen(false);
      setPreview(null);
      setSearch("");
      setDifficulty("All");
      setTopic("All");

      navigate(`/problems/${saved.id}`);
    } catch (err) {
      setGeneratorError(
        err.message || "Unable to save the problem."
      );
    } finally {
      setSaving(false);
    }
  }

  function closeGenerator() {
    if (generating || saving) return;

    setGeneratorOpen(false);
    setPreview(null);
    setGeneratorError("");
    setDuplicateWarning(false);
  }

  if (loading) {
    return (
      <main className="page problems-page">
        <div className="content-container">
          <p>Loading problems...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="page problems-page">
        <div className="content-container">
          <p>{error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="page problems-page">
      <section className="problems-header">
        <div className="content-container">
          <div className="header-row">
            <div>
              <p className="section-label">// Problem Set</p>
              <h1 className="page-title">Coding Challenges</h1>
            </div>

            <div className="problems-header-actions">
              {currentUser ? (
                <button
                  className="ai-generate-button"
                  onClick={() => setGeneratorOpen(true)}
                >
                  <span aria-hidden="true">✦</span> Generate with AI
                </button>
              ) : (
                <Link
                  className="ai-generate-button"
                  to="/login"
                >
                  Log in to generate with AI
                </Link>
              )}

              <label className="search-bar">
                <span aria-hidden="true">⌕</span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search problems..."
                  aria-label="Search problems"
                />
              </label>
            </div>
          </div>

          <div className="filter-row">
            <button
              className={`filter-chip ${
                difficulty === "All" && topic === "All" ? "active" : ""
              }`}
              onClick={() => {
                setDifficulty("All");
                setTopic("All");
              }}
            >
              All
            </button>

            {["Easy", "Medium", "Hard"].map((level) => (
              <button
                key={level}
                className={`filter-chip ${level.toLowerCase()} ${
                  difficulty === level ? "active" : ""
                }`}
                onClick={() => setDifficulty(level)}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="problems-layout content-container">
        <section>
          <div className="problem-table">
            <div className="table-head">
              <span>#</span>
              <span>Title</span>
              <span>Difficulty</span>
            </div>

            {filteredProblems.map((problem, index) => (
              <article className="problem-row" key={problem.id}>
                <span className="row-number">{index + 1}</span>

                <div className="row-title-wrap">
                  <Link
                    to={`/problems/${problem.id}`}
                    className="problem-title-link"
                  >
                    <strong>{problem.title}</strong>
                  </Link>

                  <div className="row-tags">
                    {(problem.tags || []).map((tag) => (
                      <span className="tag" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <span
                  className={`difficulty ${problem.difficulty.toLowerCase()}`}
                >
                  {problem.difficulty}
                </span>
              </article>
            ))}
          </div>

          {filteredProblems.length === 0 && (
            <p className="empty-state">
              No problems match those filters.
            </p>
          )}
        </section>

        <aside className="sidebar">
          <div className="sidebar-card">
            <h2>🗂️ Topics</h2>

            <div className="sidebar-body topic-list">
              {topics.map((item) => (
                <button
                  className={`topic-row ${
                    topic === item ? "selected" : ""
                  }`}
                  key={item}
                  onClick={() =>
                    setTopic(topic === item ? "All" : item)
                  }
                >
                  <span>{item}</span>
                  <small>
                    {
                      problems.filter(
                        (problem) => problem.topic === item
                      ).length
                    }
                  </small>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <footer className="simple-footer">
        © 2026 Algo Arena.{" "}
        <span>{"{ code · learn · conquer }"}</span>
      </footer>

      {generatorOpen && (
        <div
          className="ai-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeGenerator();
            }
          }}
        >
          <section
            className="ai-generator-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-generator-title"
          >
            <div className="ai-modal-header">
              <div>
                <p className="section-label">// AI Problem Studio</p>
                <h2 id="ai-generator-title">
                  Generate a coding problem
                </h2>
                <p>
                  Choose a topic and difficulty. Gemini will create one
                  question with starter code for all four languages.
                </p>
              </div>

              <button
                className="ai-modal-close"
                onClick={closeGenerator}
                aria-label="Close"
                disabled={generating || saving}
              >
                ×
              </button>
            </div>

            {!preview ? (
              <div className="ai-generator-form">
                <CustomDropdown
                  label="Topic"
                  value={selectedTopic}
                  options={topics}
                  onChange={setSelectedTopic}
                />

                <CustomDropdown
                  label="Difficulty"
                  value={selectedDifficulty}
                  options={["Easy", "Medium", "Hard"]}
                  onChange={setSelectedDifficulty}
                />

                <div className="ai-language-note">
                  <strong>Included automatically</strong>
                  <span>Python · Java · C++ · JavaScript</span>
                  <span>3 shared test cases</span>
                </div>

                {generatorError && (
                  <p className="ai-error">{generatorError}</p>
                )}

                <button
                  className="ai-primary-action"
                  onClick={handleGenerate}
                  disabled={generating || !selectedTopic}
                >
                  {generating ? (
                    <span className="ai-loading-inline">
                      <span
                        className="ai-spinner"
                        aria-hidden="true"
                      />
                      Generating problem...
                    </span>
                  ) : (
                    "✦ Generate problem"
                  )}
                </button>
              </div>
            ) : (
              <div className="ai-preview">
                <div className="ai-preview-meta">
                  <span>{preview.topic}</span>
                  <span
                    className={`difficulty ${preview.difficulty.toLowerCase()}`}
                  >
                    {preview.difficulty}
                  </span>
                  <span>Read-only preview</span>
                </div>

                <h3>{preview.title}</h3>
                <p className="ai-preview-description">
                  {preview.description}
                </p>

                <h4>Sample Input</h4>
                <pre>{preview.input}</pre>

                <h4>Expected Output</h4>
                <pre>{preview.output}</pre>

                <h4>Starter code languages</h4>
                <div className="ai-language-pills">
                  <span>Python</span>
                  <span>Java</span>
                  <span>C++</span>
                  <span>JavaScript</span>
                </div>

                <h4>Test cases ({preview.testCases.length})</h4>

                <div className="ai-test-list">
                  {preview.testCases.map((test, index) => (
                    <div className="ai-test-card" key={index}>
                      <strong>Test {index + 1}</strong>
                      <p>
                        <b>Input:</b> <code>{test.input}</code>
                      </p>
                      <p>
                        <b>Expected:</b>{" "}
                        <code>{test.expected}</code>
                      </p>
                    </div>
                  ))}
                </div>

                {duplicateWarning && (
                  <p className="ai-warning">
                    A problem with this exact title already exists.
                    You can still save it if you want.
                  </p>
                )}

                {generatorError && (
                  <p className="ai-error">{generatorError}</p>
                )}

                <div className="ai-preview-actions">
                  <button
                    className="ai-secondary-action"
                    onClick={() => {
                      setPreview(null);
                      setGeneratorError("");
                      setDuplicateWarning(false);
                    }}
                    disabled={saving}
                  >
                    Discard / Generate another
                  </button>

                  <button
                    className="ai-primary-action"
                    onClick={handleSave}
                    disabled={saving}
                  >
                    {saving ? "Saving..." : duplicateWarning ? "Save anyway" : "Save problem"}
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

export default Problems;
