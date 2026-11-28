
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  Code2,
  LayoutDashboard,
  Plus,
  History,
  Settings,
  ShieldCheck,
  AlertTriangle,
  Bug,
  Zap,
  CheckCircle2,
  ChevronRight,
  ArrowLeft,
  Lightbulb,
  FileCode2,
  Info,
  CircleCheck,
  AlertCircle,
  Eye,
  EyeOff,
  Copy,
  Download,
} from "lucide-react";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import Landing3D from "../components/Landing3D";

function ReviewResult() {
  const location = useLocation();
  const navigate = useNavigate();

  const review = location.state?.review;

  const language =
    location.state?.language ||
    review?.language ||
    "Unknown";

  const fileName =
    location.state?.fileName ||
    review?.fileName ||
    review?.file_name ||
    "Pasted code";

  const submittedCode =
    location.state?.code ||
    review?.sourceCode ||
    review?.source_code ||
    review?.original_code ||
    "";

  const [expandedFixes, setExpandedFixes] = useState({});
  const [copiedIssue, setCopiedIssue] = useState(null);
  const [downloadingPDF, setDownloadingPDF] = useState(false);

  // Handle missing review data
  if (
    !review ||
    typeof review !== "object" ||
    !Array.isArray(review.issues)
  ) {
    return (
      <div className="result-page">
      <Landing3D />
        <main className="result-main">
          <section className="result-panel-card">
            <div className="recommendation-icon">
              <FileCode2 size={24} />
            </div>

            <h2>No Review Available</h2>

            <p>
              Please submit your code for AI analysis before
              viewing the review results.
            </p>

            <Link to="/new-review" className="back-review-btn">
              <ArrowLeft size={16} />
              Start New Review
            </Link>
          </section>
        </main>
      </div>
    );
  }

  // Review score
  const score = Math.max(
    0,
    Math.min(
      100,
      Number.isFinite(Number(review.score))
        ? Number(review.score)
        : 0
    )
  );

  const issues = review.issues;

  const strengths = Array.isArray(review.strengths)
    ? review.strengths
    : [];

  const limitations = Array.isArray(review.limitations)
    ? review.limitations
    : [];

  const overallAssessment =
    review.overallAssessment ||
    review.overall_assessment ||
    review.summary ||
    "No overall assessment was provided.";

  // Severity counts
  const severityCounts = {
    Critical: 0,
    High: 0,
    Medium: 0,
    Low: 0,
    Info: 0,
  };

  issues.forEach((issue) => {
    const severity = String(
      issue?.severity || ""
    ).toLowerCase();

    if (severity === "critical") {
      severityCounts.Critical++;
    } else if (severity === "high") {
      severityCounts.High++;
    } else if (severity === "medium") {
      severityCounts.Medium++;
    } else if (severity === "low") {
      severityCounts.Low++;
    } else {
      severityCounts.Info++;
    }
  });

  const totalIssues = issues.length;

  const overallLabel =
    score >= 85
      ? "Good Quality"
      : score >= 70
      ? "Needs Improvement"
      : "Requires Attention";

  // Severity CSS class
  const getSeverityClass = (severity) => {
    switch (String(severity || "").toLowerCase()) {
      case "critical":
        return "critical";
      case "high":
        return "high";
      case "medium":
        return "medium";
      case "low":
        return "low";
      default:
        return "info";
    }
  };

  // Category icon
  const getCategoryIcon = (category) => {
    switch (String(category || "").toLowerCase()) {
      case "security":
        return ShieldCheck;
      case "bug":
        return Bug;
      case "performance":
        return Zap;
      case "code quality":
        return Lightbulb;
      default:
        return Info;
    }
  };

  // Expand or collapse suggested fix
  const toggleFix = (index) => {
    setExpandedFixes((previous) => ({
      ...previous,
      [index]: !previous[index],
    }));
  };

  // Copy corrected code
  const copyFixedCode = async (fixedCode, index) => {
    if (
      typeof fixedCode !== "string" ||
      !fixedCode.trim()
    ) {
      return;
    }

    try {
      await navigator.clipboard.writeText(fixedCode);

      setCopiedIssue(index);

      setTimeout(() => {
        setCopiedIssue((current) =>
          current === index ? null : current
        );
      }, 2000);
    } catch (error) {
      console.error("Failed to copy code:", error);

      alert(
        "Unable to copy code. Please copy the code manually."
      );
    }
  };

  // Generate and download PDF report
  const downloadPDFReport = () => {
    setDownloadingPDF(true);

    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      const margin = 14;
      const contentWidth = pageWidth - margin * 2;

      const reportDate = new Date().toLocaleString();

      // Professional report header
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageWidth, 38, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("CodeGuard AI", margin, 15);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.text("AI-Powered Code Review Report", margin, 23);

      doc.setFontSize(8);
      doc.text(`Generated: ${reportDate}`, margin, 31);

      let y = 47;

      // Helper: add a section heading
      const addSectionHeading = (title) => {
        if (y > pageHeight - 25) {
          doc.addPage();
          y = 18;
        }

        doc.setTextColor(30, 41, 59);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text(title, margin, y);

        y += 7;
      };

      // Helper: add long text and handle page breaks
      const addTextSection = (title, content) => {
        addSectionHeading(title);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(55, 65, 81);

        const text = String(content || "Not provided");
        const lines = doc.splitTextToSize(
          text,
          contentWidth
        );

        const lineHeight = 4.5;

        lines.forEach((line) => {
          if (y > pageHeight - 18) {
            doc.addPage();
            y = 18;
          }

          doc.text(line, margin, y);
          y += lineHeight;
        });

        y += 6;
      };

      // Review overview
      addSectionHeading("Review Overview");

      autoTable(doc, {
        startY: y,
        theme: "grid",
        margin: {
          left: margin,
          right: margin,
          bottom: 18,
        },
        head: [["Property", "Details"]],
        body: [
          ["File Name", String(fileName)],
          ["Programming Language", String(language)],
          ["Review Score", `${score}/100`],
          ["Assessment", overallLabel],
          ["Total Issues", String(totalIssues)],
        ],
        styles: {
          font: "helvetica",
          fontSize: 9,
          cellPadding: 3,
          overflow: "linebreak",
        },
        headStyles: {
          fillColor: [37, 99, 235],
          textColor: 255,
        },
        columnStyles: {
          0: { cellWidth: 55 },
          1: { cellWidth: contentWidth - 55 },
        },
      });

      y = doc.lastAutoTable.finalY + 10;

      // Severity summary
      addSectionHeading("Severity Summary");

      autoTable(doc, {
        startY: y,
        theme: "grid",
        margin: {
          left: margin,
          right: margin,
          bottom: 18,
        },
        head: [["Severity", "Count"]],
        body: [
          ["Critical", String(severityCounts.Critical)],
          ["High", String(severityCounts.High)],
          ["Medium", String(severityCounts.Medium)],
          ["Low", String(severityCounts.Low)],
          ["Info", String(severityCounts.Info)],
        ],
        styles: {
          font: "helvetica",
          fontSize: 9,
          cellPadding: 3,
        },
        headStyles: {
          fillColor: [37, 99, 235],
          textColor: 255,
        },
      });

      y = doc.lastAutoTable.finalY + 10;

      // Overall assessment
      addTextSection(
        "Overall Assessment",
        overallAssessment
      );

      // Individual issue details
      if (issues.length > 0) {
        addSectionHeading("Detailed Findings");

        const issueRows = issues.map((issue, index) => [
          String(index + 1),
          String(issue.title || `Issue ${index + 1}`),
          String(issue.category || "General"),
          String(issue.severity || "Info"),
          String(issue.line ?? "N/A"),
          String(
            issue.description || "No description provided"
          ),
          String(
            issue.suggestion || "No suggestion provided"
          ),
          String(
            issue.fixedCode || "No corrected code provided"
          ),
        ]);

        autoTable(doc, {
          startY: y,
          theme: "grid",
          margin: {
            left: margin,
            right: margin,
            top: 18,
            bottom: 18,
          },
          head: [[
            "#",
            "Issue",
            "Category",
            "Severity",
            "Line",
            "Description",
            "Suggested Fix",
            "Corrected Code",
          ]],
          body: issueRows,
          styles: {
            font: "helvetica",
            fontSize: 7,
            cellPadding: 2,
            overflow: "linebreak",
            valign: "top",
          },
          headStyles: {
            fillColor: [37, 99, 235],
            textColor: 255,
            fontSize: 7,
          },
          columnStyles: {
            0: { cellWidth: 7 },
            1: { cellWidth: 24 },
            2: { cellWidth: 18 },
            3: { cellWidth: 15 },
            4: { cellWidth: 10 },
            5: { cellWidth: 34 },
            6: { cellWidth: 34 },
            7: { cellWidth: 36 },
          },
        });

        y = doc.lastAutoTable.finalY + 10;
      }

      // Code strengths
      addTextSection(
        "Code Strengths",
        strengths.length > 0
          ? strengths
              .map((item) => `- ${String(item)}`)
              .join("\n")
          : "No specific strengths were reported."
      );

      // Analysis limitations
      addTextSection(
        "Analysis Limitations",
        limitations.length > 0
          ? limitations
              .map((item) => `- ${String(item)}`)
              .join("\n")
          : "AI-generated findings should be verified through testing and manual inspection."
      );

      // Submitted source code
      if (submittedCode.trim()) {
        addSectionHeading("Submitted Source Code");

        doc.setFont("courier", "normal");
        doc.setFontSize(7);
        doc.setTextColor(30, 41, 59);

        const codeLines = doc.splitTextToSize(
          submittedCode,
          contentWidth
        );

        codeLines.forEach((line) => {
          if (y > pageHeight - 18) {
            doc.addPage();
            y = 18;
          }

          doc.text(line, margin, y);
          y += 3.5;
        });
      }

      // Add footer to every page
      const totalPages = doc.internal.getNumberOfPages();

      for (let page = 1; page <= totalPages; page++) {
        doc.setPage(page);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.setTextColor(100, 116, 139);

        doc.text(
          "CodeGuard AI | AI-assisted analysis. Verify findings before deployment.",
          margin,
          pageHeight - 8
        );

        doc.text(
          `Page ${page} of ${totalPages}`,
          pageWidth - margin,
          pageHeight - 8,
          { align: "right" }
        );
      }

      // Safe output filename
      const safeFileName = String(fileName)
        .replace(/\.[^/.]+$/, "")
        .replace(/[^a-zA-Z0-9_-]/g, "_")
        .slice(0, 60) || "code_review";

      doc.save(
        `CodeGuard_AI_${safeFileName}_Report.pdf`
      );
    } catch (error) {
      console.error("PDF generation failed:", error);

      alert(
        "Unable to generate the PDF report. Please try again."
      );
    } finally {
      setDownloadingPDF(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("isLoggedIn");

    window.location.replace("/login");
  };

  return (
    <div className="result-page">
      {/* SIDEBAR */}
      <aside className="result-sidebar">
        <div className="dashboard-logo">
          <div className="dashboard-logo-icon">
            <Code2 size={22} />
          </div>

          <span>
            CodeGuard <b>AI</b>
          </span>
        </div>

        <nav className="dashboard-nav">
          <Link
            to="/dashboard"
            className="dashboard-nav-item"
          >
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link
            to="/new-review"
            className="dashboard-nav-item"
          >
            <Plus size={19} />
            New Review
          </Link>

          <Link
            to="/history"
            className="dashboard-nav-item"
          >
            <History size={19} />
            Review History
          </Link>

          <Link
            to="/settings"
            className="dashboard-nav-item"
          >
            <Settings size={19} />
            Settings
          </Link>
        </nav>

        <div className="result-sidebar-bottom">
          <div className="result-engine-status">
            <span className="result-status-dot"></span>

            <div>
              <strong>AI Engine</strong>
              <small>Analysis Ready</small>
            </div>
          </div>

          <button
            type="button"
            className="result-logout-btn"
            onClick={handleLogout}
          >
            <ArrowLeft size={17} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="result-main">
        {/* HEADER */}
        <header className="result-header">
          <div>
            <p className="dashboard-breadcrumb">
              Workspace / Review Result
            </p>

            <h1>Code Review Results</h1>

            <p>
              AI analysis completed for{" "}
              <strong>{fileName}</strong>
            </p>

            <p>
              Programming Language:{" "}
              <strong>{language}</strong>
            </p>
          </div>

          <div className="result-header-actions">
            <button
              type="button"
              className="back-review-btn"
              onClick={downloadPDFReport}
              disabled={downloadingPDF}
            >
              <Download size={16} />
              {downloadingPDF
                ? "Generating PDF..."
                : "Download PDF Report"}
            </button>

            <Link
              to="/new-review"
              className="back-review-btn"
            >
              <ArrowLeft size={16} />
              New Review
            </Link>
          </div>
        </header>

        {/* FILE INFORMATION */}
        <section className="result-file-info">
          <div className="result-file-icon">
            <Code2 size={23} />
          </div>

          <div className="result-file-details">
            <strong>{fileName}</strong>
            <span>{language}</span>
          </div>

          <div className="result-analysis-complete">
            <CheckCircle2 size={17} />
            Analysis Complete
          </div>
        </section>

        {/* SCORE AND SEVERITY CARDS */}
        <section className="result-score-grid">
          <div className="result-score-card overall">
            <div className="score-circle">
              <span>{score}</span>
              <small>/100</small>
            </div>

            <div>
              <span className="score-label">
                Estimated Score
              </span>

              <h3>{overallLabel}</h3>

              <p>
                AI-estimated code quality and security score.
              </p>
            </div>
          </div>

          {[
            {
              label: "Critical",
              count: severityCounts.Critical,
              icon: AlertTriangle,
              className: "security",
            },
            {
              label: "High",
              count: severityCounts.High,
              icon: ShieldCheck,
              className: "reliability",
            },
            {
              label: "Medium",
              count: severityCounts.Medium,
              icon: Bug,
              className: "performance",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                className="result-mini-card"
                key={item.label}
              >
                <div
                  className={`result-mini-icon ${item.className}`}
                >
                  <Icon size={20} />
                </div>

                <span>{item.label}</span>

                <strong>{item.count}</strong>

                <div className="result-progress">
                  <div
                    style={{
                      width: `${
                        totalIssues > 0
                          ? (item.count / totalIssues) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </section>

        {/* SEVERITY SUMMARY */}
        <section className="review-summary">
          {[
            {
              label: "Critical",
              count: severityCounts.Critical,
              className: "critical",
              icon: AlertTriangle,
            },
            {
              label: "High",
              count: severityCounts.High,
              className: "high",
              icon: AlertTriangle,
            },
            {
              label: "Medium",
              count: severityCounts.Medium,
              className: "medium",
              icon: Bug,
            },
            {
              label: "Low",
              count: severityCounts.Low,
              className: "fixed",
              icon: CheckCircle2,
            },
            {
              label: "Info",
              count: severityCounts.Info,
              className: "fixed",
              icon: Info,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                className={`summary-item ${item.className}`}
                key={item.label}
              >
                <Icon size={19} />

                <div>
                  <strong>{item.count}</strong>
                  <span>{item.label}</span>
                </div>
              </div>
            );
          })}
        </section>

        {/* REPORT CONTENT */}
        <section className="result-content">
          <div className="issues-panel">
            <div className="result-panel-header">
              <div>
                <h2>AI Review Report</h2>

                <p>
                  Findings generated by CodeGuard AI
                </p>
              </div>

              <span className="issue-total">
                {totalIssues} Issues Found
              </span>
            </div>

            {/* OVERALL ASSESSMENT */}
            <div className="result-panel-card">
              <div className="result-panel-header">
                <h3>Overall Assessment</h3>

                {score >= 85 ? (
                  <CircleCheck size={22} />
                ) : (
                  <AlertCircle size={22} />
                )}
              </div>

              <p>{overallAssessment}</p>
            </div>

            {/* ISSUE CARDS */}
            {totalIssues > 0 ? (
              <div className="issues-list">
                {issues.map((issue, index) => {
                  const Icon = getCategoryIcon(
                    issue.category
                  );

                  const severityClass = getSeverityClass(
                    issue.severity
                  );

                  const fixedCode =
                    typeof issue.fixedCode === "string"
                      ? issue.fixedCode
                      : "";

                  const isExpanded = Boolean(
                    expandedFixes[index]
                  );

                  return (
                    <article
                      className="issue-card"
                      key={`${issue.title || "issue"}-${index}`}
                    >
                      <div className="issue-top">
                        <div className="issue-title">
                          <div className="issue-icon">
                            <Icon size={20} />
                          </div>

                          <div>
                            <h3>
                              {issue.title ||
                                `Issue ${index + 1}`}
                            </h3>

                            <p>
                              {issue.category || "General"}
                              {issue.line
                                ? ` • Line ${issue.line}`
                                : ""}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`severity-badge ${severityClass}`}
                        >
                          {issue.severity || "Info"}
                        </span>
                      </div>

                      <div className="issue-description">
                        <strong>Problem</strong>

                        <p>
                          {issue.description ||
                            "No description was provided."}
                        </p>
                      </div>

                      <div className="issue-suggestion">
                        <Lightbulb size={18} />

                        <div>
                          <strong>Suggested Fix</strong>

                          <p>
                            {issue.suggestion ||
                              "No specific suggestion was provided."}
                          </p>
                        </div>
                      </div>

                      <div className="fix-actions">
                        <button
                          type="button"
                          className="view-fix-button"
                          onClick={() => toggleFix(index)}
                        >
                          {isExpanded ? (
                            <>
                              <EyeOff size={17} />
                              Hide Fix
                            </>
                          ) : (
                            <>
                              <Eye size={17} />
                              View Fix
                            </>
                          )}
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="fixed-code-container">
                          <div className="fixed-code-header">
                            <div>
                              <CheckCircle2 size={18} />

                              <strong>
                                Suggested Fixed Code
                              </strong>
                            </div>

                            {fixedCode.trim() !== "" && (
                              <button
                                type="button"
                                className="copy-code-button"
                                onClick={() =>
                                  copyFixedCode(
                                    fixedCode,
                                    index
                                  )
                                }
                              >
                                {copiedIssue === index ? (
                                  <>
                                    <CheckCircle2 size={16} />
                                    Copied!
                                  </>
                                ) : (
                                  <>
                                    <Copy size={16} />
                                    Copy Code
                                  </>
                                )}
                              </button>
                            )}
                          </div>

                          {fixedCode.trim() !== "" ? (
                            <pre className="fixed-code-block">
                              <code>{fixedCode}</code>
                            </pre>
                          ) : (
                            <div className="no-fixed-code">
                              <AlertTriangle size={20} />

                              <div>
                                <strong>
                                  Reliable fix unavailable
                                </strong>

                                <p>
                                  AI could not generate a
                                  reliable corrected code
                                  snippet for this issue.
                                  Follow the suggested fix
                                  and verify the changes
                                  manually.
                                </p>
                              </div>
                            </div>
                          )}

                          <p className="fix-disclaimer">
                            Review and test AI-generated code
                            before applying it to your project.
                          </p>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="result-panel-card">
                <CircleCheck size={28} />

                <h3>No Issues Reported</h3>

                <p>
                  The AI did not identify any issues in the
                  submitted code. This does not guarantee
                  that the code is completely bug-free or
                  secure.
                </p>
              </div>
            )}

            {/* STRENGTHS */}
            <div className="result-panel-card">
              <h3>Code Strengths</h3>

              {strengths.length > 0 ? (
                <ul className="review-list">
                  {strengths.map((strength, index) => (
                    <li key={index}>{strength}</li>
                  ))}
                </ul>
              ) : (
                <p>No specific strengths were reported.</p>
              )}
            </div>

            {/* LIMITATIONS */}
            <div className="result-panel-card">
              <h3>Analysis Limitations</h3>

              {limitations.length > 0 ? (
                <ul className="review-list">
                  {limitations.map((limitation, index) => (
                    <li key={index}>{limitation}</li>
                  ))}
                </ul>
              ) : (
                <p>
                  The review is AI-generated. Verify important
                  findings with tests and manual inspection.
                </p>
              )}
            </div>

            {/* SOURCE CODE */}
            {submittedCode && (
              <div className="result-panel-card">
                <h3>Submitted Source Code</h3>

                <p>
                  Code submitted for this review:
                </p>

                <pre className="review-source-code">
                  <code>{submittedCode}</code>
                </pre>
              </div>
            )}
          </div>

          {/* RIGHT PANEL */}
          <aside className="result-side-panel">
            <div className="result-panel-card">
              <h3>Review Summary</h3>

              <div className="summary-score">
                <strong>{score}</strong>
                <span>/100</span>
              </div>

              <p>
                {totalIssues > 0
                  ? `${totalIssues} findings were reported. Review Critical and High severity issues first.`
                  : "No issues were reported. Additional testing is still recommended."}
              </p>

              <div className="summary-divider" />

              <div className="summary-stat">
                <span>Programming Language</span>
                <strong>{language}</strong>
              </div>

              <div className="summary-stat">
                <span>File</span>
                <strong>{fileName}</strong>
              </div>

              <div className="summary-stat">
                <span>Code Characters</span>
                <strong>{submittedCode.length}</strong>
              </div>

              <div className="summary-stat">
                <span>Total Issues</span>
                <strong>{totalIssues}</strong>
              </div>

              <button
                type="button"
                className="back-review-btn pdf-download-side-btn"
                onClick={downloadPDFReport}
                disabled={downloadingPDF}
              >
                <Download size={16} />
                {downloadingPDF
                  ? "Generating PDF..."
                  : "Download PDF Report"}
              </button>
            </div>

            {/* RECOMMENDATION */}
            <div className="result-panel-card recommendation">
              <div className="recommendation-icon">
                <Lightbulb size={19} />
              </div>

              <h3>Recommended Next Step</h3>

              <p>
                Fix Critical and High severity issues first.
                Then run tests and analyze the updated code
                again.
              </p>

              <Link
                to="/new-review"
                className="back-review-btn"
              >
                Review More Code
                <ChevronRight size={15} />
              </Link>
            </div>
          </aside>
        </section>

        {/* FOOTER */}
        <footer className="result-footer">
          <p>
            CodeGuard AI provides AI-assisted findings.
            Verify results and test suggested fixes before
            deploying code.
          </p>
        </footer>
      </main>
    </div>
  );
}

export default ReviewResult;

