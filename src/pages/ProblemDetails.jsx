import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Compiler from "../Compiler";
import "./ProblemDetails.css";
import { updateUserProgress } from "../auth";
import { getProblems, getProblemById } from "../problemService";

function ProblemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentId = Number(id);
  const [problem, setProblem] = useState(null);
  const [allProblems, setAllProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    async function loadProblem() {
      setLoading(true);
      setError("");
      setProblem(null);
      try {
        const [problemData, problemsData] = await Promise.all([getProblemById(currentId), getProblems()]);
        if (isMounted) {
          setProblem(problemData);
          setAllProblems(problemsData);
        }
      } catch (err) {
        if (isMounted) setError("Unable to load this problem. Please check JSON Server.");
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    if (Number.isInteger(currentId) && currentId > 0) loadProblem();
    else { setError("Invalid problem ID."); setLoading(false); }
    return () => { isMounted = false; };
  }, [currentId]);

  const handleJudgeResult = (result) => {
    if (!result || !result.verdict || !problem) return;
    const accepted = result.verdict === "accepted";
    updateUserProgress((oldProgress) => {
      const progress = oldProgress || {};
      const solvedProblems = progress.solvedProblems || [];
      const topicSolved = progress.topicSolved || {};
      const skills = progress.skills || {};
      const totalSubmissions = (progress.totalSubmissions || 0) + 1;
      const acceptedSubmissions = (progress.acceptedSubmissions || 0) + (accepted ? 1 : 0);
      const alreadySolved = solvedProblems.includes(currentId);
      let newXP = progress.totalXP || 0;
      let newSolvedProblems = [...solvedProblems];
      let newTopicSolved = { ...topicSolved };
      if (accepted && !alreadySolved) {
        const xpPoints = { Easy: 50, Medium: 100, Hard: 150 };
        newXP += xpPoints[problem.difficulty] || 0;
        newSolvedProblems.push(currentId);
        newTopicSolved[problem.topic] = (newTopicSolved[problem.topic] || 0) + 1;
      }
      const topicTotals = {};
      allProblems.forEach((item) => { topicTotals[item.topic] = (topicTotals[item.topic] || 0) + 1; });
      const updatedSkills = { ...skills };
      Object.keys(topicTotals).forEach((topicName) => {
        updatedSkills[topicName] = Math.round(((newTopicSolved[topicName] || 0) / topicTotals[topicName]) * 100);
      });
      const accuracy = Math.round((acceptedSubmissions / totalSubmissions) * 100);
      return { ...progress, problemsSolved: newSolvedProblems.length, solvedProblems: newSolvedProblems, totalXP: newXP, totalSubmissions, acceptedSubmissions, accuracy, topicSolved: newTopicSolved, skills: updatedSkills };
    });
  };

  if (loading) return <main className="page problem-details-page"><div className="content-container"><p>Loading problem...</p></div></main>;
  if (error || !problem) return <main className="page problem-details-page"><div className="content-container"><h1>Problem not found</h1><p>{error}</p><Link to="/problems">Back to Problems</Link></div></main>;

  // Navigation follows the same newest-first order used on the Problems page.
  const orderedProblems = [...allProblems].sort((a, b) => Number(b.id) - Number(a.id));
  const currentIndex = orderedProblems.findIndex((item) => Number(item.id) === currentId);
  const previousProblem = currentIndex > 0 ? orderedProblems[currentIndex - 1] : null;
  const nextProblem = currentIndex >= 0 && currentIndex < orderedProblems.length - 1 ? orderedProblems[currentIndex + 1] : null;

  return (
    <main className="page problem-details-page">
      <div className="details-topbar">
        <Link to="/problems" className="back-link">← All Problems</Link>
        <span>PROBLEM {currentIndex + 1} OF {orderedProblems.length}</span>
        <div className="problem-navigation">
          <button className="button ghost-button" disabled={!previousProblem} onClick={() => previousProblem && navigate(`/problems/${previousProblem.id}`)}>← Previous</button>
          <button className="button primary-button" disabled={!nextProblem} onClick={() => nextProblem && navigate(`/problems/${nextProblem.id}`)}>Next →</button>
        </div>
      </div>
      <div className="details-layout">
        <section className="details-panel description-panel">
          <p className="section-label">// Problem Description</p>
          <h1>{problem.title}</h1>
          <span className={`difficulty ${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span>
          <p className="problem-description">{problem.description}</p>
          <h3>Sample Input</h3><pre>{problem.input}</pre>
          <h3>Expected Output</h3><pre>{problem.output}</pre>
          <h3>Test Cases</h3>
          {(problem.testCases || []).map((test, index) => <div className="sample-case" key={index}><strong>Example {index + 1}</strong><p>Input: {test.input}</p><p>Expected: {test.expected}</p></div>)}
        </section>
        <section className="details-panel editor-panel">
          <Compiler key={problem.id} starterCode={problem.starterCode || {}} testCases={problem.testCases || []} onJudgeResult={handleJudgeResult} />
        </section>
      </div>
    </main>
  );
}

export default ProblemDetails;
