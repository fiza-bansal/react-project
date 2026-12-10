import { useEffect, useRef, useState } from "react";
import { updateUserProgress } from "../auth";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL = "gemini-3.5-flash-lite";

async function generateReactQuestions() {
  if (!API_KEY) {
    throw new Error("Gemini API key is missing. Check your .env file.");
  }

  const prompt = `
Generate exactly 5 unique multiple-choice questions about React.js.

Cover different topics such as:
- Components
- Props
- State and useState
- useEffect
- JSX
- Event handling
- Conditional rendering
- Lists and keys

Requirements:
- Each question must have exactly 4 options.
- Only one option must be correct.
- Questions should be beginner to intermediate level.
- Generate different questions each time.
- Include a short explanation of the correct answer.

Return ONLY a valid JSON array in this format:
[
  {
    "question": "Question text",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": "Correct option text",
    "topic": "React Hooks",
    "difficulty": "Easy",
    "explanation": "Explanation of the answer"
  }
]
`;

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

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error?.message || "Gemini API request failed."
    );
  }

  const generatedText =
    data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!generatedText) {
    throw new Error("No questions were generated. Please try again.");
  }

  const questions = JSON.parse(generatedText);

  if (!Array.isArray(questions) || questions.length !== 5) {
    throw new Error("Invalid quiz received. Please try again.");
  }

  questions.forEach((q) => {
    if (
      !q.question ||
      !Array.isArray(q.options) ||
      q.options.length !== 4 ||
      !q.options.includes(q.answer) ||
      !q.topic ||
      !q.difficulty
    ) {
      throw new Error("Generated questions have an invalid format.");
    }
  });

  return questions;
}

function Battle() {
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

  // Prevent awarding XP more than once per match
  const xpAwardedRef = useRef(false);

  // Save Battleground XP to SkillTrack when match finishes
  useEffect(() => {
    if (!finished || questions.length === 0) return;

    if (xpAwardedRef.current) return;

    xpAwardedRef.current = true;

    updateUserProgress((oldProgress) => {
      return {
        ...oldProgress,
        totalXP: (oldProgress.totalXP || 0) + score,
      };
    });
  }, [finished, questions.length, score]);

  // Timer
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

  // Start a new match and fetch fresh questions
  async function startBattle() {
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

    // Allow one XP award for the new match
    xpAwardedRef.current = false;

    try {
      const freshQuestions = await generateReactQuestions();

      setQuestions(freshQuestions);
      setStarted(true);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function submitAnswer() {
    if (!selectedAnswer || answered) return;

    if (selectedAnswer === questions[currentQuestion].answer) {
      setScore((previous) => previous + 50);
    }

    setAnswered(true);
  }

  function nextQuestion() {
    if (currentQuestion === questions.length - 1) {
      setFinished(true);
      return;
    }

    setCurrentQuestion((previous) => previous + 1);
    setSelectedAnswer("");
    setAnswered(false);
  }

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return (
      String(minutes).padStart(2, "0") +
      ":" +
      String(remainingSeconds).padStart(2, "0")
    );
  }

  function backToArena() {
    setStarted(false);
    setFinished(false);
    setQuestions([]);
    setError("");
  }

  const question = questions[currentQuestion];

  return (
    <main className="page solo-battleground">
      <header className="battle-header">
        <p className="battle-tag">ALGO ARENA / REACT BATTLEGROUND</p>

        <div className="battle-icon">⚔️</div>

        <h1>React Battleground</h1>

        <p className="battle-subtitle">
          Test your React knowledge. Answer smart. Earn XP.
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
            onClick={startBattle}
            disabled={loading}
          >
            Try Again
          </button>

          <button
            type="button"
            className="battle-back-btn"
            onClick={backToArena}
          >
            Back to Quick Match
          </button>
        </section>
      ) : !started && !finished ? (
        /* Quick Match Home Screen */
        <section className="battle-section">
          <div className="battle-section-heading">
            <h2>Quick Match</h2>
            <p>One focused challenge. Five questions. Five minutes.</p>
          </div>

          <div className="battle-modes">
            <article className="battle-mode-card selected">
              <div className="quick-match-top">
                <div className="mode-icon">⚡</div>
                <span className="quick-match-label">
                  {loading ? "PREPARING MATCH" : "AVAILABLE NOW"}
                </span>
              </div>

              <h3>Quick Match</h3>

              <p>
                Test your React knowledge with fresh questions.
                Answer correctly, earn XP and beat the timer.
              </p>

              <div className="mode-details">
                <span>⏱ 5 Minutes</span>
                <span>🎯 5 Questions</span>
                <span>🏆 250 XP Max</span>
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
            {question.topic} · {question.difficulty}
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