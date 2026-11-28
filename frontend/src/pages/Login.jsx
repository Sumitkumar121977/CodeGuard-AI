import { useState } from "react";
import {
  Code2,
  ShieldCheck,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import Landing3D from "../components/Landing3D";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      setSuccess("Login successful! Redirecting...");

      setTimeout(() => {
        navigate("/dashboard");
      }, 700);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to login. Please check your backend connection."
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
            <ShieldCheck size={15} />
            Secure Developer Workspace
          </div>

          <h1>
            Welcome
            <br />
            <span>back, developer.</span>
          </h1>

          <p>
            Sign in to continue reviewing your code,
            tracking vulnerabilities and improving your
            software quality.
          </p>

          <div className="auth-feature">
            <ShieldCheck size={18} />

            <div>
              <strong>AI-powered analysis</strong>

              <small>
                Detect bugs, security issues and code-quality problems.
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
            <h2>Sign in</h2>

            <p>
              Enter your credentials to access your workspace.
            </p>
          </div>

          {/* LOGIN FORM */}
          <form onSubmit={handleLogin}>
            {/* EMAIL */}
            <div className="input-group">
              <label htmlFor="email">Email address</label>

              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            {/* PASSWORD */}
            <div className="input-group">
              <div className="password-label">
                <label htmlFor="password">Password</label>

                <a
                  href="#forgot"
                  onClick={(e) => {
                    e.preventDefault();
                    setError("Password reset is not implemented yet.");
                  }}
                >
                  Forgot password?
                </a>
              </div>

              {/* PASSWORD INPUT WITH EYE BUTTON */}
              <div className="password-input-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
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

            {/* ERROR MESSAGE */}
            {error && (
              <p
                role="alert"
                style={{ color: "#ef4444", marginTop: "12px" }}
              >
                {error}
              </p>
            )}

            {/* SUCCESS MESSAGE */}
            {success && (
              <p
                role="status"
                style={{ color: "#22c55e", marginTop: "12px" }}
              >
                {success}
              </p>
            )}

            {/* SIGN IN BUTTON */}
            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>

          {/* DIVIDER */}
          <div className="auth-divider">
            <span>OR</span>
          </div>

          {/* REGISTER LINK */}
          <p className="auth-footer">
            Don't have an account?{" "}

            <Link to="/register" className="create-account">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;