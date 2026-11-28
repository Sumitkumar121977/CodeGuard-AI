
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Code2,
  LayoutDashboard,
  Plus,
  History,
  Settings,
  Bell,
  ShieldCheck,
  Bug,
  BarChart3,
  ChevronRight,
  LogOut,
  RefreshCw,
  MessageCircle,
  Gauge,
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import api from "../services/api";
import Dashboard3D from "../components/Dashboard3D";

const SEVERITY_COLORS = {
  Critical: "#262626",
  High: "#525252",
  Medium: "#858585",
  Low: "#b8b8b8",
};

function Dashboard() {
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get the currently logged-in user's details
  const getCurrentUser = () => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  };

  const user = getCurrentUser();

  // Get the logged-in user's name dynamically
  const userName =
    user.name ||
    user.username ||
    user.email?.split("@")[0] ||
    "Developer";

  // Fetch reviews from the backend
  const fetchReviews = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/reviews");

      const fetchedReviews = Array.isArray(response.data?.reviews)
        ? response.data.reviews
        : [];

      setReviews(fetchedReviews);
    } catch (err) {
      console.error(
        "Dashboard reviews error:",
        err.response?.data || err.message
      );

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("isLoggedIn");

        navigate("/login", {
          replace: true,
          state: {
            message: "Please log in to access your dashboard.",
          },
        });

        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to load your review data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  // Dashboard statistics
  const totalReviews = reviews.length;

  const totalIssues = reviews.reduce((total, review) => {
    return (
      total +
      (Array.isArray(review.issues) ? review.issues.length : 0)
    );
  }, 0);

  const averageScore =
    totalReviews > 0
      ? Math.round(
          reviews.reduce(
            (total, review) => total + (Number(review.score) || 0),
            0
          ) / totalReviews
        )
      : 0;

  const highCriticalIssues = reviews.reduce((total, review) => {
    const counts = review.severityCounts || {};

    return (
      total +
      (Number(counts.High) || 0) +
      (Number(counts.Critical) || 0)
    );
  }, 0);

  const criticalIssues = reviews.reduce((total, review) => {
    return total + (Number(review.severityCounts?.Critical) || 0);
  }, 0);

  const highIssues = reviews.reduce((total, review) => {
    return total + (Number(review.severityCounts?.High) || 0);
  }, 0);

  const getIssueCount = (review) => {
    return Array.isArray(review.issues) ? review.issues.length : 0;
  };

  // Determine the highest severity present in a review
  const getSeverity = (review) => {
    const counts = review.severityCounts || {};

    if (Number(counts.Critical) > 0) return "Critical";
    if (Number(counts.High) > 0) return "High";
    if (Number(counts.Medium) > 0) return "Medium";
    if (Number(counts.Low) > 0) return "Low";

    const issues = Array.isArray(review.issues) ? review.issues : [];

    if (issues.length === 0) return "Clean";

    return "Info";
  };

  // Aggregate severity counts across all reviews
  const severityData = ["Critical", "High", "Medium", "Low"].map(
    (severity) => ({
      name: severity,
      value: reviews.reduce((total, review) => {
        const counts = review.severityCounts;

        if (
          counts &&
          counts[severity] !== undefined &&
          counts[severity] !== null
        ) {
          return total + (Number(counts[severity]) || 0);
        }

        const issues = Array.isArray(review.issues) ? review.issues : [];

        return (
          total +
          issues.filter(
            (issue) =>
              String(issue.severity || "").toLowerCase() ===
              severity.toLowerCase()
          ).length
        );
      }, 0),
    })
  );

  // Prepare recent reviews for the bar chart
  const reviewChartData = [...reviews]
    .slice(0, 7)
    .reverse()
    .map((review, index) => ({
      name: (
        review.fileName ||
        review.file_name ||
        `Review ${index + 1}`
      ).slice(0, 14),

      Score: Math.max(
        0,
        Math.min(100, Number(review.score) || 0)
      ),

      Issues: getIssueCount(review),
    }));

  // Open a saved review
  const handleViewReview = async (reviewId) => {
    try {
      const response = await api.get(`/reviews/${reviewId}`);
      const savedReview = response.data?.review;

      if (!savedReview) {
        setError("Unable to open this review.");
        return;
      }

      navigate("/review-result", {
        state: {
          review: {
            ...savedReview,

            score:
              savedReview.score ??
              savedReview.overall_score ??
              0,

            overallAssessment:
              savedReview.overallAssessment ||
              savedReview.overall_assessment ||
              savedReview.summary ||
              "",

            issues: Array.isArray(savedReview.issues)
              ? savedReview.issues
              : [],

            strengths: Array.isArray(savedReview.strengths)
              ? savedReview.strengths
              : [],

            limitations: Array.isArray(savedReview.limitations)
              ? savedReview.limitations
              : [],
          },

          language: savedReview.language || "Unknown",

          fileName:
            savedReview.fileName ||
            savedReview.file_name ||
            "Pasted code",

          code:
            savedReview.sourceCode ||
            savedReview.source_code ||
            savedReview.original_code ||
            "",

          reviewId: savedReview.id,
        },
      });
    } catch (err) {
      console.error(
        "Open dashboard review error:",
        err.response?.data || err.message
      );

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("isLoggedIn");

        navigate("/login", { replace: true });
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to open this review."
      );
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("isLoggedIn");

    window.location.replace("/login");
  };

  const recentReviews = reviews.slice(0, 5);

  // User avatar
  const getUserInitial = () => {
    return userName.charAt(0).toUpperCase();
  };

  const reviewsWithoutIssues = reviews.filter(
    (review) => getIssueCount(review) === 0
  ).length;

  const cleanReviewPercentage =
    totalReviews > 0
      ? Math.round((reviewsWithoutIssues / totalReviews) * 100)
      : 0;

  return (
    <div className="dashboard-page">
      <Dashboard3D />
      {/* SIDEBAR */}
      <aside className="dashboard-sidebar">
        <div className="dashboard-logo">
          <div className="dashboard-logo-icon">
            <Code2 size={22} />
          </div>

          <span>
            CodeGuard <b>AI</b>
          </span>
        </div>

        <nav className="dashboard-nav">
          <Link to="/dashboard" className="dashboard-nav-item active">
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link to="/new-review" className="dashboard-nav-item">
            <Plus size={19} />
            New Review
          </Link>

          <Link to="/history" className="dashboard-nav-item">
            <History size={19} />
            Review History
          </Link>

          <Link to="/ai-chat" className="dashboard-nav-item">
            <MessageCircle size={19} />
            AI Chat
          </Link>

          <Link
            to="/complexity-analyzer"
            className="dashboard-nav-item"
          >
            <Gauge size={19} />
            Complexity Analyzer
          </Link>

          <Link to="/settings" className="dashboard-nav-item">
            <Settings size={19} />
            Settings
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-ai-status">
            <div className="status-dot"></div>

            <div>
              <strong>AI Engine</strong>
              <span>Connected</span>
            </div>
          </div>

          <button
            className="sidebar-logout"
            onClick={handleLogout}
            type="button"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">
        {/* HEADER */}
        <header className="dashboard-header">
          <div>
            <p className="dashboard-breadcrumb">
              Workspace / Dashboard
            </p>

            <h1>Dashboard</h1>
          </div>

          <div className="dashboard-header-right">
            <button
              className="notification-btn"
              type="button"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={20} />
            </button>

            <div
              className="dashboard-avatar"
              title={userName}
            >
              {getUserInitial()}
            </div>
          </div>
        </header>

        {/* WELCOME */}
        <section className="dashboard-welcome">
          <div>
            <p className="welcome-small">
              Welcome, {userName} 👋
            </p>

            <h2>Ready to review some code?</h2>

            <p>
              Analyze your code for security vulnerabilities, bugs and
              quality issues using AI.
            </p>
          </div>

          <Link
            to="/new-review"
            className="dashboard-review-btn"
          >
            <Plus size={19} />
            New Code Review
          </Link>
        </section>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="review-error" role="alert">
            <p>{error}</p>

            <button
              type="button"
              onClick={fetchReviews}
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        )}

        {/* STATISTICS */}
        <section className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon blue">
                <Code2 size={21} />
              </div>
            </div>

            <p>Total Reviews</p>
            <h3>{loading ? "..." : totalReviews}</h3>

            <span className="stat-description">
              Completed code reviews
            </span>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon red">
                <Bug size={21} />
              </div>
            </div>

            <p>Issues Found</p>
            <h3>{loading ? "..." : totalIssues}</h3>

            <span className="stat-description">
              Across your saved reviews
            </span>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon green">
                <ShieldCheck size={21} />
              </div>
            </div>

            <p>Average Review Score</p>
            <h3>{loading ? "..." : `${averageScore}%`}</h3>

            <span className="stat-description">
              Average AI-assigned score
            </span>
          </div>

          <div className="stat-card">
            <div className="stat-card-top">
              <div className="stat-icon purple">
                <BarChart3 size={21} />
              </div>
            </div>

            <p>High/Critical Issues</p>
            <h3>{loading ? "..." : highCriticalIssues}</h3>

            <span className="stat-description">
              Issues to prioritize
            </span>
          </div>
        </section>

        {/* ANALYTICS CHARTS */}
        <section className="dashboard-grid analytics-grid">
          {/* PIE CHART */}
          <div className="dashboard-panel analytics-panel">
            <div className="panel-header">
              <div>
                <h3>Issue Severity Distribution</h3>
                <p>Severity breakdown across saved reviews</p>
              </div>
            </div>

            {loading ? (
              <p className="history-empty">
                Loading analytics...
              </p>
            ) : severityData.every((item) => item.value === 0) ? (
              <div className="history-empty">
                <ShieldCheck size={25} />
                <p>No severity data available yet.</p>
              </div>
            ) : (
              <div className="analytics-chart">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={severityData.filter(
                        (item) => item.value > 0
                      )}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      outerRadius={85}
                      label={({ name, value }) =>
                        `${name}: ${value}`
                      }
                    >
                      {severityData
                        .filter((item) => item.value > 0)
                        .map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={SEVERITY_COLORS[entry.name]}
                          />
                        ))}
                    </Pie>

                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* BAR CHART */}
          <div className="dashboard-panel analytics-panel">
            <div className="panel-header">
              <div>
                <h3>Review Analysis</h3>
                <p>Score and issue count for recent reviews</p>
              </div>
            </div>

            {loading ? (
              <p className="history-empty">
                Loading analytics...
              </p>
            ) : reviewChartData.length === 0 ? (
              <div className="history-empty">
                <Code2 size={25} />
                <p>
                  Complete a code review to see your analytics.
                </p>
              </div>
            ) : (
              <div className="analytics-chart">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={reviewChartData}
                    margin={{
                      top: 10,
                      right: 10,
                      left: 0,
                      bottom: 35,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis
                      dataKey="name"
                      angle={-25}
                      textAnchor="end"
                      interval={0}
                      height={65}
                      tick={{ fontSize: 11 }}
                    />

                    <YAxis />
                    <Tooltip />
                    <Legend />

                    <Bar
                      dataKey="Score"
                      fill="#262626"
                      radius={[5, 5, 0, 0]}
                    />

                    <Bar
                      dataKey="Issues"
                      fill="#a3a3a3"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </section>

        {/* DASHBOARD GRID */}
        <section className="dashboard-grid">
          {/* RECENT REVIEWS */}
          <div className="dashboard-panel recent-panel">
            <div className="panel-header">
              <div>
                <h3>Recent Reviews</h3>
                <p>Your latest code analysis</p>
              </div>

              <Link to="/history" className="view-all">
                View all
                <ChevronRight size={16} />
              </Link>
            </div>

            <div className="reviews-table">
              <div className="review-table-header">
                <span>File</span>
                <span>Issues</span>
                <span>Severity</span>
                <span>Score</span>
              </div>

              {loading ? (
                <p className="history-empty">
                  Loading reviews...
                </p>
              ) : recentReviews.length === 0 ? (
                <div className="history-empty">
                  <Code2 size={25} />

                  <p>
                    No reviews yet. Start by reviewing your code!
                  </p>

                  <Link
                    to="/new-review"
                    className="dashboard-review-btn"
                  >
                    <Plus size={17} />
                    Start a Review
                  </Link>
                </div>
              ) : (
                recentReviews.map((review) => {
                  const issues = getIssueCount(review);
                  const severity = getSeverity(review);

                  const score = Math.max(
                    0,
                    Math.min(100, Number(review.score) || 0)
                  );

                  return (
                    <button
                      type="button"
                      className="review-row dashboard-review-row"
                      key={review.id}
                      onClick={() => handleViewReview(review.id)}
                      title="Open review details"
                    >
                      <div className="review-file">
                        <div className="file-icon">
                          <Code2 size={17} />
                        </div>

                        <div>
                          <strong>
                            {review.fileName ||
                              review.file_name ||
                              "Pasted code"}
                          </strong>

                          <span>
                            {review.language || "Unknown"}
                          </span>
                        </div>
                      </div>

                      <span className="issue-count">
                        {issues}
                      </span>

                      <span
                        className={`severity ${severity.toLowerCase()}`}
                      >
                        {severity}
                      </span>

                      <div className="review-score">
                        <span>{score}%</span>

                        <div className="mini-progress">
                          <div
                            style={{ width: `${score}%` }}
                          ></div>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* QUALITY OVERVIEW */}
          <div className="dashboard-panel quality-panel">
            <div className="panel-header">
              <div>
                <h3>Quality Overview</h3>
                <p>Average score of saved reviews</p>
              </div>

              <div className="overall-score">
                {loading ? "..." : averageScore}
                <span>/100</span>
              </div>
            </div>

            <div className="quality-list">
              <div className="quality-item">
                <div>
                  <span>Average Review Score</span>
                  <strong>
                    {loading ? "..." : `${averageScore}%`}
                  </strong>
                </div>

                <div className="quality-progress">
                  <div
                    style={{ width: `${averageScore}%` }}
                  ></div>
                </div>
              </div>

              <div className="quality-item">
                <div>
                  <span>Reviews Without Issues</span>
                  <strong>
                    {loading
                      ? "..."
                      : `${cleanReviewPercentage}%`}
                  </strong>
                </div>

                <div className="quality-progress">
                  <div
                    style={{
                      width: `${cleanReviewPercentage}%`,
                    }}
                  ></div>
                </div>
              </div>

              <div className="quality-item">
                <div>
                  <span>Critical Issues</span>
                  <strong>
                    {loading ? "..." : criticalIssues}
                  </strong>
                </div>
              </div>

              <div className="quality-item">
                <div>
                  <span>High Issues</span>
                  <strong>
                    {loading ? "..." : highIssues}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;

