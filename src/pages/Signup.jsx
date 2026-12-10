import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../auth";

function Signup({ onSignupSuccess }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const navigate = useNavigate();

  function validatePassword(value) {
    if (value.length < 6) {
      return "Password must contain at least 6 characters.";
    }

    if (!/[A-Z]/.test(value)) {
      return "Password must contain at least one capital letter (A-Z).";
    }

    if (!/[a-z]/.test(value)) {
      return "Password must contain at least one lowercase letter (a-z).";
    }

    if (!/[0-9]/.test(value)) {
      return "Password must contain at least one digit (0-9).";
    }

    if (!/[^A-Za-z0-9]/.test(value)) {
      return "Password must contain at least one special character (!@#$...).";
    }

    return "";
  }

  function handlePasswordChange(e) {
    const value = e.target.value;
    setPassword(value);

    if (submitted) {
      setPasswordError(validatePassword(value));
    }
  }

  function handleSignup(e) {
    e.preventDefault();

    setSubmitted(true);
    setError("");

    const validationMessage = validatePassword(password);
    setPasswordError(validationMessage);

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (validationMessage) return;

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const result = signupUser(
      name.trim(),
      email.trim().toLowerCase(),
      password
    );

    if (!result.success) {
      setError(result.message);
      return;
    }

    onSignupSuccess();
    navigate("/skill-track");
  }

  return (
    <main className="page auth-page">
      <div className="auth-card">
        {/* <div className="auth-icon">{}</div> */}

        <p className="auth-tag">JOIN ALGO ARENA</p>

        <h1>Create Account</h1>

        <p className="auth-description">
          Create your account and start your coding journey.
        </p>

        <form onSubmit={handleSignup} noValidate>
          <div className="auth-field">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              autoComplete="name"
            />
          </div>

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
              onChange={handlePasswordChange}
              placeholder="Create a strong password"
              autoComplete="new-password"
            />

            {passwordError && (
              <p className="auth-field-error">{passwordError}</p>
            )}
          </div>

          <div className="auth-field">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              autoComplete="new-password"
            />
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button className="auth-submit" type="submit">
            Create Account →
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </div>
      </div>
    </main>
  );
}

export default Signup;