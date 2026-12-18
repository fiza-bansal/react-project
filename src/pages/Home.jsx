
import { Link } from "react-router-dom";

const features = [
  [
    "💻",
    "Solve Coding Problems",
    "Explore programming challenges across different topics and difficulty levels. Practice writing efficient solutions using the online compiler.",
  ],
  [
    "🧪",
    "Run Test Cases",
    "Execute your code against test cases to check your output, identify errors, and improve your problem-solving skills.",
  ],
  [
    "⚡",
    "Quick Match",
    "Challenge yourself with programming quizzes. Choose your preferred language, topic, and difficulty to test your knowledge.",
  ],
  [
    "📈",
    "Track Your Progress",
    "Keep track of your learning journey. Your solved problems, quiz performance, and progress are recorded in Skill Track.",
  ],
];

const steps = [
  ["01", "Create Your Account", "Sign up or log in to access your personal coding and learning space."],
  ["02", "Choose a Challenge", "Select a coding problem or start a Quick Match quiz based on your interests."],
  ["03", "Practice & Improve", "Write code, execute test cases, and attempt quizzes to strengthen your skills."],
  ["04", "Track Your Growth", "Visit Skill Track to monitor your performance and see how far you have progressed."],
];

function CodePreview() {
  return (
    <div className="code-card">
      <div className="code-header">
        <div className="code-dots">
          <span className="dot red" />
          <span className="dot yellow" />
          <span className="dot green" />
        </div>
        <span className="code-title">two_sum.py</span>
        <span className="code-tag">&#10003; Accepted</span>
      </div>

      <div className="code-body">
        <div>
          <span className="line-number">1</span>
          <span className="comment"># Two Sum - Classic Array Problem</span>
        </div>
        <div><span className="line-number">2</span></div>
        <div>
          <span className="line-number">3</span>
          <span className="keyword">def </span>
          <span className="function-name">twoSum</span>(nums, target):
        </div>
        <div><span className="line-number">4</span>    seen = &#123;&#125;</div>
        <div>
          <span className="line-number">5</span>
          &nbsp;&nbsp;&nbsp;&nbsp;<span className="keyword">for </span>i, num
          <span className="keyword"> in </span>
          <span className="function-name">enumerate</span>(nums):
        </div>
        <div><span className="line-number">6</span>        complement = target - num</div>
        <div>
          <span className="line-number">7</span>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="keyword">if </span>
          complement <span className="keyword">in </span>seen:
        </div>
        <div>
          <span className="line-number">8</span>
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="keyword">return </span>
          [seen[complement], i]
        </div>
        <div><span className="line-number">9</span>        seen[num] = i</div>
        <div>
          <span className="line-number">10</span>
          &nbsp;&nbsp;&nbsp;&nbsp;<span className="keyword">return </span>[]
        </div>
        <div><span className="line-number">11</span></div>
        <div>
          <span className="line-number">12</span>
          <span className="comment"># Time: O(n) - Space: O(n)</span>
        </div>
      </div>

      <div className="code-footer">
        <span>✓ Test Cases Passed</span>
        <strong>&#10003; Accepted</strong>
      </div>
    </div>
  );
}

function Home() {
  return (
    <main className="home-page">

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="hero-badge">
              <span className="badge-dot" /> Your Coding Journey Starts Here
            </div>

            <h1>
              Learn to Code.
              <br />
              <span className="green-text">Practice</span> with Purpose.
              <br />
              <span className="blue-text">Track</span> Your Growth.
            </h1>

            <p className="hero-sub">
              Algo Arena is a coding practice platform where you can solve
              programming problems, execute test cases, play interactive
              quizzes, and track your learning progress — all in one place.
            </p>

            <div className="hero-cta">
              <Link className="button primary-button" to="/problems">
                Explore Problems &rarr;
              </Link>

              <Link className="button ghost-button" to="/battle">
                Try Quick Match
              </Link>
            </div>

            <div className="hero-stats">
              <div>
                <strong>Code</strong>
                <span>Practice Problems</span>
              </div>
              <div>
                <strong>Quiz</strong>
                <span>Test Your Knowledge</span>
              </div>
              <div>
                <strong>Grow</strong>
                <span>Track Progress</span>
              </div>
            </div>
          </div>

          <CodePreview />
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="content-container">
          <p className="section-label">// What You Can Do</p>
          <h2 className="section-title">Everything in One Arena</h2>
          <p className="section-sub">
            Practice, test your knowledge, and keep improving with every challenge.
          </p>

          <div className="features-grid">
            {features.map(([icon, title, text]) => (
              <article className="feature-card" key={title}>
                <div className="feature-icon">{icon}</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-section">
        <div className="content-container centered-content">
          <p className="section-label">// How It Works</p>
          <h2 className="section-title">Your Journey in 4 Simple Steps</h2>

          <div className="steps-grid">
            {steps.map(([number, title, text]) => (
              <article className="step-card" key={number}>
                <div className="step-number">{number}</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="cta-section">
        <div className="cta-inner">
          <h2>Ready to Enter the Arena?</h2>
          <p>
            Start solving problems, challenge yourself with quizzes,
            and track every step of your progress.
          </p>

          <div className="cta-buttons">
            <Link className="button primary-button" to="/problems">
              Get Started
            </Link>

            <Link className="button ghost-button" to="/battle">
              Try Quick Match
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="main-footer">
        <div className="content-container footer-content">
          <div>
            <Link className="nav-logo" to="/">
              <span className="bracket">&#123;</span>
              Algo Arena
              <span className="bracket">&#125;</span>
            </Link>

            <p>
              Your space to practice coding, test your knowledge,
              and track your growth.
            </p>
          </div>

          <div>
            <h4>Explore</h4>
            <p><Link to="/problems">Coding Problems</Link></p>
            <p><Link to="/battle">Quick Match</Link></p>
            <p><Link to="/skill-track">Skill Track</Link></p>
          </div>
        </div>

        <div className="footer-bottom">
          © 2026 Algo Arena. Built for learners, by learners.
          <span>&#123; code · learn · conquer &#125;</span>
        </div>
      </footer>

    </main>
  );
}

export default Home;
