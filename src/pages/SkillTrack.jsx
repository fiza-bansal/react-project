import { getCurrentUser } from "../auth";
import { Link } from "react-router-dom";

function ProgressCard({ label, value }) {
  return (
    <div className="progress-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function SkillProgress({ name, percent }) {
  return (
    <div className="skill-row">
      <div className="skill-label-row">
        <span>{name}</span>
        <strong>{percent}%</strong>
      </div>

      <div className="skill-bar">
        <span style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

function SkillTrack() {
  const user = getCurrentUser();

  if (!user) {
    return (
      <main className="page skilltrack-page">
        <div className="content-container skilltrack-shell">
          <h1>Please Login First</h1>
          <p>Login to view your personal SkillTrack dashboard.</p>

          <Link className="button primary-button" to="/login">
            Go to Login
          </Link>
        </div>
      </main>
    );
  }

  const progress = user.progress || {};

  const totalXP = progress.totalXP || 0;
  const problemsSolved = progress.problemsSolved || 0;
  const currentStreak = progress.currentStreak || 0;
  const accuracy = progress.accuracy || 0;

  const progressStats = [
    {
      label: "Problem Solved",
      value: problemsSolved,
    },
    {
      label: "Current Streak",
      value: `${currentStreak} Days`,
    },
    {
      label: "Total XP",
      value: totalXP,
    },
    {
      label: "Accuracy",
      value: `${accuracy}%`,
    },
  ];

  // Weekly goal display (temporary lifetime count)
  const weeklyCompleted = Math.min(problemsSolved, 10);

  const allSkills = {
    Arrays: 0,
    Strings: 0,
    Stacks: 0,
    "Linked Lists": 0,
    Trees: 0,
    "Dynamic Programming": 0,
    Graphs: 0,
    Heaps: 0,
    ...(progress.skills || {}),
  };

  const skills = Object.entries(allSkills).map(
    ([name, percent]) => ({
      name,
      percent: Math.min(100, Math.max(0, Number(percent) || 0)),
    })
  );

  const strongAreas = skills
    .filter((skill) => skill.percent >= 60)
    .map((skill) => skill.name);

  const weakAreas = skills
    .filter((skill) => skill.percent < 40)
    .map((skill) => skill.name);

  const levelProgress = Math.min(
    (totalXP / 3000) * 100,
    100
  );

  return (
    <main className="page skilltrack-page">
      <div className="content-container skilltrack-shell">
        <header className="skilltrack-header">
          <div>
            <p className="section-label">// Learning Dashboard</p>
            <h1 className="page-title">SkillTrack</h1>
            <p className="section-sub">
              Track your coding journey and improve your skills.
            </p>
          </div>

          <div className="greeting-box">
            <span>Hello {user.name} 👋</span>
          </div>
        </header>

        <section className="stats-grid">
          {progressStats.map((item) => (
            <ProgressCard
              key={item.label}
              label={item.label}
              value={item.value}
            />
          ))}
        </section>

        <div className="skilltrack-layout">
          <section className="main-column">
            <div className="panel-card">
              <h2>My Skills</h2>

              <div className="skill-list">
                {skills.map((skill) => (
                  <SkillProgress
                    key={skill.name}
                    name={skill.name}
                    percent={skill.percent}
                  />
                ))}
              </div>
            </div>

            <div className="two-column-grid">
              <div className="panel-card mini-panel">
                <h2>💪 Strong Areas</h2>

                <ul className="area-list">
                  {strongAreas.length > 0 ? (
                    strongAreas.map((area) => (
                      <li key={area}>{area}</li>
                    ))
                  ) : (
                    <li>Keep practicing to build your strengths!</li>
                  )}
                </ul>
              </div>

              <div className="panel-card mini-panel">
                <h2>🎯 Needs Improvement</h2>

                <ul className="area-list">
                  {weakAreas.length > 0 ? (
                    weakAreas.map((area) => (
                      <li key={area}>{area}</li>
                    ))
                  ) : (
                    <li>Great work! Keep improving your skills.</li>
                  )}
                </ul>
              </div>
            </div>
          </section>

          <aside className="side-column">
            <div className="panel-card">
              <h2>Weekly Goal</h2>

              <div className="goal-box">
                <p>Solve 10 Problems</p>

                <strong>
                  {weeklyCompleted} / 10 Completed
                </strong>

                <div className="progress-bar goal-bar">
                  <span
                    style={{
                      width: `${(weeklyCompleted / 10) * 100}%`,
                    }}
                  />
                </div>

                <Link
                  className="button primary-button practice-button"
                  to="/problems"
                >
                  Continue Practice
                </Link>
              </div>
            </div>

            <div className="panel-card">
              <h2>Your Coding Level</h2>

              <div className="level-box">
                <p className="level-name">
                  {totalXP >= 3000
                    ? "Algorithm Explorer"
                    : "Problem Solver"}
                </p>

                <strong>{totalXP} / 3000 XP</strong>

                <div className="progress-bar level-bar">
                  <span style={{ width: `${levelProgress}%` }} />
                </div>

                <p className="level-note">
                  {totalXP >= 3000
                    ? "Congratulations! You reached Algorithm Explorer 🚀"
                    : `${3000 - totalXP} XP more to reach Algorithm Explorer 🚀`}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default SkillTrack;