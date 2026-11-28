
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Code2,
  LayoutDashboard,
  Plus,
  History as HistoryIcon,
  Settings,
  Search,
  Filter,
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  RefreshCw,
  MessageCircle,
} from "lucide-react";
import api from "../services/api";

import Landing3D from "../components/Landing3D";

function History() {
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch reviews belonging to the logged-in user
  const fetchReviews = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/reviews");

      setReviews(
        Array.isArray(response.data.reviews)
          ? response.data.reviews
          : []
      );
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to load review history. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  // Get the highest severity from a review
  const getSeverity = (review) => {
    const counts = review.severityCounts || {};

    if (Number(counts.Critical) > 0) return "Critical";
    if (Number(counts.High) > 0) return "High";
    if (Number(counts.Medium) > 0) return "Medium";
    if (Number(counts.Low) > 0) return "Low";

    return (review.issues || []).length === 0 ? "Clean" : "Low";
  };

  // Filter reviews by search text and severity
  const filteredReviews = reviews.filter((review) => {
    const fileName = review.fileName || "Pasted code";
    const language = review.language || "";

    const matchesSearch =
      fileName.toLowerCase().includes(search.toLowerCase()) ||
      language.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || getSeverity(review) === filter;

    return matchesSearch && matchesFilter;
  });

  // Summary values calculated from actual database results
  const totalIssues = reviews.reduce(
    (total, review) =>
      total + (Array.isArray(review.issues) ? review.issues.length : 0),
    0
  );

  const averageScore =
    reviews.length > 0
      ? Math.round(
          reviews.reduce(
            (total, review) => total + Number(review.score || 0),
            0
          ) / reviews.length
        )
      : 0;

  const cleanReviews = reviews.filter(
    (review) =>
      !Array.isArray(review.issues) || review.issues.length === 0
  ).length;

  // Open saved review details
  const handleView = async (reviewId) => {
    try {
      const response = await api.get(`/reviews/${reviewId}`);

      navigate("/review-result", {
        state: {
          review: response.data.review,
          language: response.data.review.language,
          fileName: response.data.review.fileName || "Pasted code",
          code: response.data.review.sourceCode || "",
          reviewId: response.data.review.id,
        },
      });
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to open this review."
      );
    }
  };

  // Delete a saved review
  const handleDelete = async (reviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/reviews/${reviewId}`);

      setReviews((currentReviews) =>
        currentReviews.filter((review) => review.id !== reviewId)
      );

      setError("");
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to delete this review."
      );
    }
  };

  return (
    <div className="history-page">
      <Landing3D />
      {/* SIDEBAR */}
      <aside className="history-sidebar">
        <div className="dashboard-logo">
          <div className="dashboard-logo-icon">
            <Code2 size={22} />
          </div>

          <span>
            CodeGuard <b>AI</b>
          </span>
        </div>

        <nav className="dashboard-nav">
          <Link to="/dashboard" className="dashboard-nav-item">
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link to="/new-review" className="dashboard-nav-item">
            <Plus size={19} />
            New Review
          </Link>

          <Link to="/history" className="dashboard-nav-item active">
            <HistoryIcon size={19} />
            Review History
          </Link>
          <Link to="/ai-chat" className="sidebar-link">
    <MessageCircle size={18} />
    <span>AI Chat</span>
</Link>


          <Link to="/settings" className="dashboard-nav-item">
            <Settings size={19} />
            Settings
          </Link>
        </nav>
      </aside>

      {/* MAIN */}
      <main className="history-main">
        {/* HEADER */}
        <header className="history-header">
          <div>
            <p className="dashboard-breadcrumb">
              Workspace / Review History
            </p>

            <h1>Review History</h1>

            <p>View and track your previous code analyses.</p>
          </div>

          <Link to="/new-review" className="history-new-btn">
            <Plus size={17} />
            New Review
          </Link>
        </header>

        {/* SUMMARY */}
        <section className="history-summary">
          <div className="history-summary-card">
            <div className="history-summary-icon purple">
              <Code2 size={19} />
            </div>

            <div>
              <span>Total Reviews</span>
              <strong>{reviews.length}</strong>
            </div>
          </div>

          <div className="history-summary-card">
            <div className="history-summary-icon red">
              <AlertTriangle size={19} />
            </div>

            <div>
              <span>Issues Found</span>
              <strong>{totalIssues}</strong>
            </div>
          </div>

          <div className="history-summary-card">
            <div className="history-summary-icon green">
              <ShieldCheck size={19} />
            </div>

            <div>
              <span>Average Score</span>
              <strong>{averageScore}%</strong>
            </div>
          </div>

          <div className="history-summary-card">
            <div className="history-summary-icon blue">
              <CheckCircle2 size={19} />
            </div>

            <div>
              <span>Clean Reviews</span>
              <strong>{cleanReviews}</strong>
            </div>
          </div>
        </section>

        {/* TABLE PANEL */}
        <section className="history-panel">
          <div className="history-toolbar">
            <div className="history-search">
              <Search size={17} />

              <input
                type="text"
                placeholder="Search reviews..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="history-filter">
              <Filter size={16} />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="All">All Severities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
                <option value="Clean">Clean</option>
              </select>
            </div>

            <button
              type="button"
              className="history-view-btn"
              onClick={fetchReviews}
              disabled={loading}
              title="Refresh history"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="history-empty" role="alert">
              {error}
            </div>
          )}

          {/* TABLE */}
          <div className="history-table">
            <div className="history-table-head">
              <span>File</span>
              <span>Score</span>
              <span>Issues</span>
              <span>Severity</span>
              <span>Date</span>
              <span>Actions</span>
            </div>

            {loading ? (
              <div className="history-empty">
                Loading review history...
              </div>
            ) : filteredReviews.length > 0 ? (
              filteredReviews.map((review) => {
                const fileName = review.fileName || "Pasted code";
                const score = Number(review.score || 0);
                const issues = Array.isArray(review.issues)
                  ? review.issues
                  : [];
                const severity = getSeverity(review);
                const dateValue = review.created_at || review.createdAt;
                const date = dateValue
                  ? new Date(dateValue).toLocaleDateString("en-US", {
                      month: "short",
                      day: "2-digit",
                      year: "numeric",
                    })
                  : "—";

                return (
                  <div
                    className="history-table-row"
                    key={review.id}
                  >
                    {/* FILE */}
                    <div className="history-file">
                      <div className="history-file-icon">
                        <Code2 size={17} />
                      </div>

                      <div>
                        <strong>{fileName}</strong>
                        <span>{review.language}</span>
                      </div>
                    </div>

                    {/* SCORE */}
                    <div className="history-score">
                      <strong>{score}%</strong>

                      <div className="history-score-bar">
                        <div
                          style={{
                            width: `${Math.min(100, Math.max(0, score))}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* ISSUES */}
                    <span className="history-issues">
                      {issues.length}
                    </span>

                    {/* SEVERITY */}
                    <span
                      className={`history-severity ${severity.toLowerCase()}`}
                    >
                      {severity}
                    </span>

                    {/* DATE */}
                    <span className="history-date">{date}</span>

                    {/* ACTIONS */}
                    <div className="history-row-actions">
                      <button
                        type="button"
                        className="history-view-btn"
                        onClick={() => handleView(review.id)}
                      >
                        View
                        <ChevronRight size={14} />
                      </button>

                      <button
                        type="button"
                        className="history-delete-btn"
                        onClick={() => handleDelete(review.id)}
                        title="Delete review"
                        aria-label={`Delete ${fileName}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="history-empty">
                {reviews.length === 0
                  ? "No saved reviews yet. Analyze some code to get started."
                  : "No reviews match your search or severity filter."}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default History;

