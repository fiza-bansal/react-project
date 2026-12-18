
import { useEffect, useRef, useState } from "react";
import { updateUserProgress } from "../auth";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL = "gemini-3.5-flash-lite";

const subjects = ["C", "C++", "Java", "Python", "JavaScript"];

const difficulties = [
  {
    name: "Beginner",
    description: "Basic concepts and fundamentals",
  },
  {
    name: "Intermediate",
    description: "Practical knowledge and applications",
  },
  {
    name: "Pro",
    description: "Advanced concepts and challenging questions",
  },
];

const subjectTopics = {
  C: [
    "Basics", "Data Types", "Variables", "Operators",
    "Conditional Statements", "Loops", "Functions",
    "Arrays", "Strings", "Pointers", "Structures",
    "Unions", "Recursion", "Dynamic Memory Allocation",
    "File Handling", "Storage Classes", "Preprocessor",
  ],

  "C++": [
    "Basics", "Data Types", "Operators", "Conditional Statements",
    "Loops", "Functions", "Arrays", "Strings", "Pointers",
    "Object Oriented Programming", "Classes and Objects",
    "Inheritance", "Polymorphism", "Encapsulation", "Abstraction",
    "Constructors", "Destructors", "Function Overloading",
    "STL", "Vectors", "Maps", "Templates", "Exception Handling",
  ],

  Java: [
    "Basics", "Data Types", "Operators", "Conditional Statements",
    "Loops", "Methods", "Arrays", "Strings", "OOP",
    "Classes and Objects", "Inheritance", "Polymorphism",
    "Encapsulation", "Abstraction", "Constructors", "Interfaces",
    "Exception Handling", "Collections", "ArrayList",
    "LinkedList", "HashMap", "HashSet", "Multithreading",
    "JDBC", "File Handling",
  ],

  Python: [
    "Basics", "Variables", "Data Types", "Operators",
    "Conditional Statements", "Loops", "Functions",
    "Lists", "Tuples", "Sets", "Dictionaries", "Strings",
    "List Comprehension", "Lambda Functions", "Recursion",
    "OOP", "Classes and Objects", "Inheritance",
    "Exception Handling", "File Handling",
    "Modules and Packages", "Decorators",
  ],

  JavaScript: [
    "Basics", "Variables", "Data Types", "Operators",
    "Conditional Statements", "Loops", "Functions",
    "Arrays", "Objects", "Strings", "Arrow Functions",
    "DOM Manipulation", "Events", "Promises", "Async Await",
    "Callbacks", "Closures", "Hoisting", "ES6",
    "Array Methods", "OOP", "Classes", "Fetch API",
    "JSON", "Event Loop",
  ],
};

// Makes validation case-insensitive and ignores extra spaces.
function normalizeTopic(topic) {
  return topic.trim().toLowerCase().replace(/\s+/g, " ");
}

// Checks whether the entered topic belongs to the selected subject.
function isValidTopic(subject, topic) {
  if (!subject || !topic.trim()) return false;

  const topics = subjectTopics[subject] || [];
  const enteredTopic = normalizeTopic(topic);

  return topics.some(
    (item) => normalizeTopic(item) === enteredTopic
  );
}


async function generateQuestions(subject, topic, difficulty) {
  if (!API_KEY) {
    throw new Error("Gemini API key is missing. Check your .env file.");
  }

  const difficultyInstructions = {
    Beginner:
      "Test basic concepts, definitions, and simple examples. Keep questions easy to understand.",

    Intermediate:
      "Test practical understanding, application of concepts, and code-based questions.",

    Pro:
      "Test advanced concepts, challenging code outputs, debugging, and deeper technical knowledge.",
  };

  const prompt = `
Generate exactly 5 unique multiple-choice questions.

Selected programming language: ${subject}
Selected topic: ${topic}
Selected difficulty: ${difficulty}

Difficulty instructions:
${difficultyInstructions[difficulty]}

Requirements:
- Every question must focus specifically on ${topic} in ${subject}.
- Do not generate unrelated questions.
- Follow the selected difficulty.
- Each question must have exactly 4 options.
- Only one option must be correct.
- Generate different questions each time.
- Include a short explanation of the correct answer.
- Make sure all questions are technically accurate.
- The answer must exactly match one of the four options.
- Do not include markdown or text outside the JSON.

Return a JSON array in this format:
[
  {
    "question": "Question text",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": "Correct option text",
    "topic": "${topic}",
    "difficulty": "${difficulty}",
    "explanation": "Explanation of the answer"
  }
]
`;

  const maxAttempts = 3;
  let data;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": API_KEY,
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: prompt }],
              },
            ],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.9,
            },
          }),
        }
      );

      data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const error = new Error(
          data.error?.message || `Gemini API error: ${response.status}`
        );

        error.status = response.status;

        // Retry temporary server and rate-limit errors.
        if (
          [429, 500, 502, 503, 504].includes(response.status) &&
          attempt < maxAttempts
        ) {
          await new Promise((resolve) =>
            setTimeout(resolve, 1500 * Math.pow(2, attempt - 1))
          );

          continue;
        }

        throw error;
      }

      break;
    } catch (err) {
      if (err.status) {
        throw err;
      }

      // Retry temporary network errors.
      if (attempt === maxAttempts) {
        throw new Error(
          "Unable to connect to Gemini. Please check your internet and try again."
        );
      }

      await new Promise((resolve) =>
        setTimeout(resolve, 1500 * Math.pow(2, attempt - 1))
      );
    }
  }

  const generatedText =
    data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!generatedText) {
    throw new Error(
      data?.promptFeedback?.blockReason
        ? `Question generation was blocked: ${data.promptFeedback.blockReason}`
        : "Gemini did not return questions. Please try again."
    );
  }

  let questions;

  try {
    questions = JSON.parse(generatedText);
  } catch {
    throw new Error("Gemini returned an invalid question format.");
  }

  if (!Array.isArray(questions) || questions.length !== 5) {
    throw new Error("Invalid quiz received. Please try again.");
  }

  questions.forEach((question) => {
    if (
      !question.question ||
      !Array.isArray(question.options) ||
      question.options.length !== 4 ||
      !question.options.includes(question.answer) ||
      !question.explanation
    ) {
      throw new Error("Generated questions have an invalid format.");
    }
  });

  return questions;
}

function Battle() {
  // User preferences
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] =
    useState("Beginner");

  const [topicError, setTopicError] = useState("");

  // Quiz states
  const [questions, setQuestions] = useState([]);
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300);

  const xpAwardedRef = useRef(false);

  // Award XP when the match finishes.
  useEffect(() => {
    if (!finished || questions.length === 0) return;
    if (xpAwardedRef.current) return;

    xpAwardedRef.current = true;

    updateUserProgress((oldProgress) => ({
      ...oldProgress,
      totalXP: (oldProgress.totalXP || 0) + score,
    }));
  }, [finished, questions.length, score]);

  // Five-minute timer.
  useEffect(() => {
    if (!started || finished) return;

    if (timeLeft <= 0) {
      setFinished(true);
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [started, finished, timeLeft]);

  // Handle subject selection.
  function handleSubjectChange(e) {
    setSelectedSubject(e.target.value);
    setSelectedTopic("");
    setTopicError("");
    setError("");
  }

  // Handle topic input and validation.
  function handleTopicChange(e) {
  setSelectedTopic(e.target.value);
  setTopicError("");
  setError("");
}

function handleTopicBlur() {
  if (!selectedTopic.trim()) {
    setTopicError("");
    return;
  }

  if (!isValidTopic(selectedSubject, selectedTopic)) {
    setTopicError(
      `Invalid topic for ${selectedSubject}. Please enter a valid topic.`
    );
  } else {
    setTopicError("");
  }
}

  // Start a new match.
  async function startBattle() {
    if (!selectedSubject) {
      setError("Please select a programming language.");
      return;
    }

    if (!selectedTopic.trim()) {
      setTopicError("Please enter a topic.");
      return;
    }

    if (!isValidTopic(selectedSubject, selectedTopic)) {
      setTopicError(
        `Invalid topic for ${selectedSubject}. Please enter a valid topic.`
      );
      return;
    }

    setTopicError("");
    setLoading(true);
    setError("");

    setStarted(false);
    setFinished(false);
    setQuestions([]);
    setCurrentQuestion(0);
    setSelectedAnswer("");
    setScore(0);
    setAnswered(false);
    setTimeLeft(300);

    xpAwardedRef.current = false;

    try {
      const freshQuestions = await generateQuestions(
        selectedSubject,
        selectedTopic.trim(),
        selectedDifficulty
      );

      setQuestions(freshQuestions);
      setStarted(true);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Check selected answer.
  function submitAnswer() {
    if (!selectedAnswer || answered) return;

    if (selectedAnswer === questions[currentQuestion].answer) {
      setScore((previous) => previous + 50);
    }

    setAnswered(true);
  }

  // Move to the next question.
  function nextQuestion() {
    if (currentQuestion === questions.length - 1) {
      setFinished(true);
      return;
    }

    setCurrentQuestion((previous) => previous + 1);
    setSelectedAnswer("");
    setAnswered(false);
  }

  // Format timer as MM:SS.
  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return (
      String(minutes).padStart(2, "0") +
      ":" +
      String(remainingSeconds).padStart(2, "0")
    );
  }

  // Return to Quick Match setup.
  function backToArena() {
    setStarted(false);
    setFinished(false);
    setQuestions([]);
    setError("");
    setCurrentQuestion(0);
    setSelectedAnswer("");
    setScore(0);
    setAnswered(false);
    setTimeLeft(300);
  }

  const question = questions[currentQuestion];

  return (
    <main className="page solo-battleground">
      <header className="battle-header">
        <p className="battle-tag">ALGO ARENA / BATTLEGROUND</p>

        <div className="battle-icon">⚔️</div>

        <h1>Quick Match</h1>

        <p className="battle-subtitle">
          Choose your programming language, topic and difficulty.
        </p>
      </header>

      {/* Error Screen */}
      {error ? (
        <section className="battle-result">
          <div className="battle-icon">⚠️</div>

          <h2>Unable to Start Match</h2>

          <p className="battle-feedback">{error}</p>

          <button
            type="button"
            className="start-battle-btn"
            onClick={() => setError("")}
          >
            Go Back
          </button>
        </section>
      ) : !started && !finished ? (
        /* Quick Match Setup Screen */
        <section className="battle-section">
          <div className="battle-section-heading">
            <h2>Personalised Quick Match</h2>
            <p>
              Choose what you want to learn and select your difficulty.
            </p>
          </div>

          <div className="mode-details">
            <span>⏱ 5 Minutes</span>
            <span>🎯 5 Questions</span>
            <span>🏆 250 XP Max</span>
          </div>

          <div className="battle-modes">
            <article className="battle-mode-card selected">
              <div className="quick-match-top">
                <div className="mode-icon">⚡</div>

                <span className="quick-match-label">
                  {loading ? "PREPARING MATCH" : "AVAILABLE NOW"}
                </span>
              </div>

              <h3>1. Choose Your Subject</h3>

              <p>
                Select the programming language you want to practise.
              </p>

              <div className="battle-subject-input">
                <label htmlFor="subjectInput">
                  Programming Language
                </label>

                <select
                  id="subjectInput"
                  value={selectedSubject}
                  onChange={handleSubjectChange}
                  disabled={loading}
                >
                  <option value="">Select a language</option>

                  {subjects.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>
              </div>

              <div className="battle-subject-input">
                <label htmlFor="topicInput">
                  Enter Your Topic
                </label>

                <input
  id="topicInput"
  type="text"
  placeholder="e.g. Strings, Loops, Inheritance..."
  value={selectedTopic}
  onChange={handleTopicChange}
  onBlur={handleTopicBlur}
  disabled={!selectedSubject || loading}
  className={topicError ? "topic-invalid" : ""}
/>

                {topicError ? (
                  <small className="topic-error-message">
                    {topicError}
                  </small>
                ) : (
                  <small>
                    {selectedSubject
                      ? `Enter a topic related to ${selectedSubject}.`
                      : "Select a programming language first."}
                  </small>
                )}
              </div>

              <h3 className="battle-choice-heading">
                2. Choose Difficulty
              </h3>

              <div className="battle-difficulty-list">
                {difficulties.map((level) => (
                  <button
                    type="button"
                    key={level.name}
                    className={`battle-difficulty-btn ${
                      selectedDifficulty === level.name ? "active" : ""
                    }`}
                    onClick={() => setSelectedDifficulty(level.name)}
                    disabled={loading}
                  >
                    <span>
                      <strong>{level.name}</strong>
                      <small>{level.description}</small>
                    </span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="quick-match-start"
                onClick={startBattle}
                disabled={loading}
              >
                {loading ? (
  <span className="battle-loading-inline">
    <span className="battle-spinner" />
    Generating Questions...
  </span>
) : (
  "Start Quick Match →"
)}
              </button>
            </article>
          </div>
        </section>
      ) : finished ? (
        /* Result Screen */
        <section className="battle-result">
          <div className="battle-icon">🏆</div>

          <p className="battle-tag">MATCH FINISHED</p>

          <h2>Battle Completed!</h2>

          <p className="result-caption">Your final score</p>

          <h1>{score} XP</h1>

          <p>
            Correct answers: {score / 50} out of {questions.length}
          </p>

          <p>
            {selectedSubject} · {selectedTopic} · {selectedDifficulty}
          </p>

          <p>+{score} XP added to your SkillTrack!</p>

          {timeLeft <= 0 && <p>Time is up!</p>}

          <button
            type="button"
            className="start-battle-btn"
            onClick={startBattle}
            disabled={loading}
          >
            {loading ? "Generating Questions..." : "Play Again"}
          </button>

          <button
            type="button"
            className="battle-back-btn"
            onClick={backToArena}
          >
            Back to Quick Match
          </button>
        </section>
      ) : (
        /* Active Quiz */
        <section className="battle-question-panel">
          <div className="question-top">
            <span>
              Question {currentQuestion + 1} of {questions.length}
            </span>

            <strong>⏱ {formatTime(timeLeft)}</strong>
          </div>

          <div className="question-progress">
            <div
              style={{
                width:
                  ((currentQuestion + 1) / questions.length) * 100 + "%",
              }}
            />
          </div>

          <p className="battle-tag">
            {selectedSubject} · {selectedTopic} · {selectedDifficulty}
          </p>

          <h2>{question.question}</h2>

          <div className="battle-options">
            {question.options.map((option, index) => (
              <button
                type="button"
                key={option}
                disabled={answered}
                className={`battle-option ${
                  selectedAnswer === option ? "chosen" : ""
                } ${
                  answered && option === question.answer ? "correct" : ""
                } ${
                  answered &&
                  selectedAnswer === option &&
                  selectedAnswer !== question.answer
                    ? "incorrect"
                    : ""
                }`}
                onClick={() => setSelectedAnswer(option)}
              >
                <span>{String.fromCharCode(65 + index)}.</span> {option}
              </button>
            ))}
          </div>

          {answered && (
            <div className="battle-feedback">
              <strong>
                {selectedAnswer === question.answer
                  ? "Correct! +50 XP"
                  : `Incorrect! Correct answer: ${question.answer}`}
              </strong>

              <p>{question.explanation}</p>
            </div>
          )}

          {!answered ? (
            <button
              type="button"
              className="start-battle-btn"
              disabled={!selectedAnswer}
              onClick={submitAnswer}
            >
              Submit Answer
            </button>
          ) : (
            <button
              type="button"
              className="start-battle-btn"
              onClick={nextQuestion}
            >
              {currentQuestion === questions.length - 1
                ? "View Results"
                : "Next Question"}
            </button>
          )}
        </section>
      )}
    </main>
  );
}

export default Battle;
