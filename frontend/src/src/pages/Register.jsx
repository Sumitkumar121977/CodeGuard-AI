import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Code2,
  UserPlus,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";

import api from "../services/api";
import Landing3D from "../components/Landing3D";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Password visibility states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Check whether passwords match
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Check minimum password length
    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/register", {
        name: name.trim(),
        email: email.trim(),
        password,
      });

      setSuccess(
        response.data.message || "Account created successfully!"
      );

      // Redirect to login after successful registration
      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Landing3D />
      {/* LEFT SIDE */}
      <div className="auth-left">
        <div className="auth-brand">
          <div className="logo-icon">
            <Code2 size={22} />
          </div>

          <span>CodeGuard</span>
          <span className="logo-ai">AI</span>
        </div>

        <div className="auth-content">
          <div className="auth-badge">
            <UserPlus size={15} />
            Create Your Developer Workspace
          </div>

          <h1>
            Start building
            <br />
            <span>better code.</span>
          </h1>

          <p>
            Create your CodeGuard AI account and get access to
            intelligent code reviews, security analysis and
            code-quality insights.
          </p>

          <div className="auth-feature">
            <CheckCircle2 size={18} />

            <div>
              <strong>Everything in one workspace</strong>

              <small>
                Review code, track issues and monitor your
                code-quality improvements.
              </small>
            </div>
          </div>
        </div>

        <div className="auth-footer">
          © 2026 CodeGuard AI
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="auth-right">
        <div className="login-card">
          <div className="login-card-header">
            <h2>Create account</h2>

            <p>
              Set up your developer workspace to get started.
            </p>
          </div>

          {/* REGISTRATION FORM */}
          <form onSubmit={handleRegister}>
            {/* NAME */}
            <div className="input-group">
              <label htmlFor="name">Full name</label>

              <input
                id="name"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                maxLength={100}
                required
              />
            </div>

            {/* EMAIL */}
            <div className="input-group">
              <label htmlFor="register-email">
                Email address
              </label>

              <input
                id="register-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                maxLength={150}
                required
              />
            </div>

            {/* PASSWORD */}
            <div className="input-group">
              <label htmlFor="register-password">
                Password
              </label>

              <div className="password-input-wrapper">
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="input-group">
              <label htmlFor="confirm-password">
                Confirm password
              </label>

              <div className="password-input-wrapper">
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword((prev) => !prev)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  aria-pressed={showConfirmPassword}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <p
                role="alert"
                style={{
                  color: "#ef4444",
                  marginTop: "12px",
                }}
              >
                {error}
              </p>
            )}

            {/* SUCCESS MESSAGE */}
            {success && (
              <p
                role="status"
                style={{
                  color: "#22c55e",
                  marginTop: "12px",
                }}
              >
                {success}
              </p>
            )}

            {/* CREATE ACCOUNT BUTTON */}
            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}

              {!loading && <ArrowRight size={17} />}
            </button>
          </form>

          {/* DIVIDER */}
          <div className="auth-divider">
            <span>OR</span>
          </div>

          {/* LOGIN LINK */}
          <p className="signup-text">
            Already have an account?

            <Link to="/login">
              {" "}Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;