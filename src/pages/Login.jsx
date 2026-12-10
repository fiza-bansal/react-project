import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../auth";

function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  function handleLogin(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    const result = loginUser(
      email.trim().toLowerCase(),
      password
    );

    if (!result.success) {
      setError(result.message);
      return;
    }

    onLoginSuccess();
    navigate("/skill-track");
  }

  return (
    <main className="page auth-page">
      <div className="auth-card">
        <div className="auth-icon">{"{ }"}</div>

        <p className="auth-tag">WELCOME BACK</p>

        <h1>Login to Algo Arena</h1>

        <p className="auth-description">
          Continue your coding journey and keep growing your skills.
        </p>

        <form onSubmit={handleLogin} noValidate>
          <div className="auth-field">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
            />
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button className="auth-submit" type="submit">
            Login →
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account? <Link to="/signup">Create Account</Link>
        </div>
      </div>
    </main>
  );
}

export default Login;