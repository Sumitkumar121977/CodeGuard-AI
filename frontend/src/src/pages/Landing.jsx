import { Link } from "react-router-dom";
import Landing3D from "../components/Landing3D";

import {
  ShieldCheck,
  Bug,
  Zap,
  Code2,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Lock,
  BarChart3,
} from "lucide-react";

function Landing() {
  return (
    <div className="landing">

  <Landing3D />
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="logo">
          <div className="logo-icon">
            <Code2 size={22} />
          </div>
          <span>CodeGuard</span>
          <span className="logo-ai">AI</span>
        </div>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#security">Security</a>
        </div>

        <div className="nav-buttons">
          <Link to="/login" className="login-btn">
  Login
</Link>
          <Link to="/register" className="nav-cta">
      Get Started
     <ArrowRight size={16} />
      </Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">

        <div className="hero-badge">
          <Sparkles size={15} />
          AI-Powered Code Intelligence
        </div>

        <h1>
          Write better code.
          <br />
          <span>Ship with confidence.</span>
        </h1>

        <p className="hero-description">
          Analyze your source code with AI-powered security,
          bug detection, performance analysis and code-quality
          insights — all in one place.
        </p>

        <div className="hero-buttons">
         <Link to="/login" className="primary-btn">
             Start Reviewing Code
         <ArrowRight size={18} />
    </Link>

          <a className="secondary-btn" href="#features">
            Explore Features
          </a>
        </div>

        {/* CODE PREVIEW */}
        <div className="code-window">

          <div className="window-header">
            <div className="window-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>

            <div className="file-name">
              <Code2 size={14} />
              example.js
            </div>

            <div className="ai-status">
              <span className="status-dot"></span>
              AI Analysis Complete
            </div>
          </div>

          <div className="code-content">

            <div className="code-lines">
              <div>
                <span className="line-number">1</span>
                <span className="keyword">function</span>{" "}
                <span className="function-name">login</span>
                (username, password) {"{"}
              </div>

              <div>
                <span className="line-number">2</span>
                {"  "}
                <span className="keyword">const</span> query =
              </div>

              <div className="highlight-line">
                <span className="line-number">3</span>
                {"    "}
                db.query(
                <span className="string">
                  `SELECT * FROM users WHERE name='$&#123;username&#125;'`
                </span>
                );
              </div>

              <div>
                <span className="line-number">4</span>
                {"  "}
                <span className="keyword">return</span> query;
              </div>

              <div>
                <span className="line-number">5</span>
                {"}"}
              </div>
            </div>

            <div className="issue-panel">

              <div className="issue-header">
                <ShieldCheck size={18} />
                Security Issue
              </div>

              <div className="severity">
                <span>HIGH</span>
                SQL Injection
              </div>

              <p>
                User input is directly inserted into the SQL query.
                Use parameterized queries to prevent SQL injection.
              </p>

              <Link to="/login" className="fix-btn">
                View Suggested Fix
                <ArrowRight size={14} />
              </Link>

            </div>

          </div>
        </div>

      </section>

      {/* TRUST */}
      <section className="trust-section">
        <p>BUILT FOR DEVELOPERS WHO CARE ABOUT CODE QUALITY</p>

        <div className="trust-items">
          <span>
            <CheckCircle2 size={17} /> Security
          </span>

          <span>
            <CheckCircle2 size={17} /> Reliability
          </span>

          <span>
            <CheckCircle2 size={17} /> Performance
          </span>

          <span>
            <CheckCircle2 size={17} /> Maintainability
          </span>
        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section" id="features">

        <div className="section-heading">
          <div className="small-label">
            <Sparkles size={15} />
            POWERFUL ANALYSIS
          </div>

          <h2>
            Everything you need to
            <span> improve your code.</span>
          </h2>

          <p>
            CodeGuard AI combines AI-powered analysis with
            rule-based and static analysis techniques.
          </p>
        </div>

        <div className="feature-grid">

          <div className="feature-card">
            <div className="feature-icon purple">
              <ShieldCheck size={25} />
            </div>

            <h3>Security Analysis</h3>

            <p>
              Detect security vulnerabilities and understand
              their potential impact before they become problems.
            </p>

            <a href="#security">
              Explore security
              <ArrowRight size={15} />
            </a>
          </div>

          <div className="feature-card">
            <div className="feature-icon red">
              <Bug size={25} />
            </div>

            <h3>Bug Detection</h3>

            <p>
              Identify logical errors, potential bugs and
              problematic code patterns with AI assistance.
            </p>

            <a href="#features">
              Find bugs
              <ArrowRight size={15} />
            </a>
          </div>

          <div className="feature-card">
            <div className="feature-icon blue">
              <Zap size={25} />
            </div>

            <h3>Performance</h3>

            <p>
              Discover inefficient code and get practical
              recommendations for improving performance.
            </p>

            <a href="#features">
              Optimize code
              <ArrowRight size={15} />
            </a>
          </div>

          <div className="feature-card">
            <div className="feature-icon green">
              <BarChart3 size={25} />
            </div>

            <h3>Quality Score</h3>

            <p>
              Get an overall view of security, reliability,
              readability and maintainability.
            </p>

            <a href="#features">
              View scoring
              <ArrowRight size={15} />
            </a>
          </div>

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section" id="how-it-works">

        <div className="section-heading">
          <div className="small-label">
            <Code2 size={15} />
            SIMPLE WORKFLOW
          </div>

          <h2>
            Review code in
            <span> three steps.</span>
          </h2>
        </div>

        <div className="steps">

          <div className="step">
            <div className="step-number">01</div>
            <h3>Submit your code</h3>
            <p>
              Paste your source code into the editor or upload
              your source files.
            </p>
          </div>

          <div className="step-line"></div>

          <div className="step">
            <div className="step-number">02</div>
            <h3>AI analyzes it</h3>
            <p>
              AI and static analysis examine your code for
              bugs, security issues and quality problems.
            </p>
          </div>

          <div className="step-line"></div>

          <div className="step">
            <div className="step-number">03</div>
            <h3>Fix with confidence</h3>
            <p>
              Get severity levels, explanations, suggestions
              and recommended fixes.
            </p>
          </div>

        </div>
      </section>

      {/* SECURITY CTA */}
      <section className="security-section" id="security">

        <div className="security-content">

          <div className="security-icon">
            <Lock size={30} />
          </div>

          <div>
            <div className="small-label">
              <ShieldCheck size={15} />
              CODE SECURITY
            </div>

            <h2>
              Find vulnerabilities
              <br />
              <span>before attackers do.</span>
            </h2>

            <p>
              Get actionable security insights with clear
              explanations and suggested corrections.
            </p>
          </div>

          <Link to="/login" className="primary-btn">
            Analyze Your Code
            <ArrowRight size={18} />
          </Link>

        </div>
      </section>

      {/* FINAL CTA */}
      <section className="final-cta">

        <div className="small-label">
          <Sparkles size={15} />
          READY TO CODE BETTER?
        </div>

        <h2>
          Your next code review
          <br />
          <span>starts here.</span>
        </h2>

        <p>
          Build cleaner, safer and more reliable software
          with AI-powered code intelligence.
        </p>

        <Link to="/register" className="primary-btn">
          Get Started Free
          <ArrowRight size={18} />
        </Link>

      </section>

      {/* FOOTER */}
      <footer>

        <div className="footer-brand">
          <div className="logo">
            <div className="logo-icon">
              <Code2 size={19} />
            </div>
            <span>CodeGuard</span>
            <span className="logo-ai">AI</span>
          </div>

          <p>
            AI-powered code review and security intelligence.
          </p>
        </div>

        <div className="footer-right">
          <span>© 2026 CodeGuard AI</span>
          <span>Built for developers</span>
        </div>

      </footer>

    </div>
  );
}

export default Landing;