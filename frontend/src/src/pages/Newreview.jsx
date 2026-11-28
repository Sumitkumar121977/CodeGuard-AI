import { Link, useNavigate } from "react-router-dom";
import {
  Code2,
  LayoutDashboard,
  Plus,
  History,
  Settings,
  Upload,
  Play,
  FileCode2,
  ChevronDown,
  ShieldCheck,
  Bug,
  Zap,
  X,
  LoaderCircle,
} from "lucide-react";
import { useState } from "react";
import api from "../services/api";

import Landing3D from "../components/Landing3D";

function NewReview() {
  const navigate = useNavigate();

  const [language, setLanguage] = useState("JavaScript");

  const [code, setCode] = useState("");

  const [fileName, setFileName] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");

  // Supported file extensions and languages
  const languageMap = {
    js: "JavaScript",
    jsx: "JavaScript",
    ts: "TypeScript",
    tsx: "TypeScript",
    py: "Python",
    java: "Java",
    cpp: "C++",
    c: "C",
    php: "PHP",
  };

  // Handle source file upload
  const handleFile = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedExtensions =
      /\.(js|jsx|ts|tsx|py|java|cpp|c|php)$/i;

    if (!allowedExtensions.test(file.name)) {
      setError("Please select a supported source-code file.");
      event.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      setError("File size must be less than 1 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setCode(String(reader.result ?? ""));
      setFileName(file.name);
      setError("");

      const extension = file.name
        .split(".")
        .pop()
        .toLowerCase();

      setLanguage(languageMap[extension] || "JavaScript");
    };

    reader.onerror = () => {
      setError("Unable to read this file. Please try another file.");
    };

    reader.readAsText(file);
  };

  // Remove selected file
  const handleRemoveFile = () => {
    setFileName("");
    setError("");

    const input = document.getElementById("source-code-file");

    if (input) {
      input.value = "";
    }
  };

  // Analyze code using Groq AI backend
  const handleAnalyze = async () => {
    if (!code.trim()) {
      setError("Please paste or upload code before analyzing.");
      return;
    }

    if (isAnalyzing) return;

    setIsAnalyzing(true);
    setError("");

    try {
    const response = await api.post("/ai/review", {
    code,
    language,
    fileName: fileName || "Pasted code",
});

      if (response.data?.success && response.data?.review) {
        navigate("/review-result", {
          state: {
            review: response.data.review,
            language: response.data.language || language,
            fileName: fileName || "Pasted code",
            code,
          },
        });
      } else {
        setError(
          response.data?.message ||
          "AI analysis did not return a review. Please try again."
        );
      }
    } catch (err) {
      console.error(
        "Code review request failed:",
        err.response?.data || err.message
      );

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", {
          replace: true,
          state: {
            message: "Your session may have expired. Please log in again.",
          },
        });

        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to analyze code. Please check your connection and try again."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="review-page">
      <Landing3D />

      {/* SIDEBAR */}
      <aside className="review-sidebar">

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

          <Link
            to="/new-review"
            className="dashboard-nav-item active"
          >
            <Plus size={19} />
            New Review
          </Link>

          <Link to="/history" className="dashboard-nav-item">
            <History size={19} />
            Review History
          </Link>

          <Link to="/settings" className="dashboard-nav-item">
            <Settings size={19} />
            Settings
          </Link>

        </nav>

      </aside>

      {/* MAIN */}
      <main className="review-main">

        {/* HEADER */}
        <header className="review-header">

          <div>
            <p className="dashboard-breadcrumb">
              Workspace / New Review
            </p>

            <h1>New Code Review</h1>

            <p className="review-subtitle">
              Analyze your code for bugs, security issues and
              quality problems.
            </p>
          </div>

        </header>

        {/* REVIEW WORKSPACE */}
        <section className="review-workspace">

          {/* LEFT EDITOR */}
          <div className="code-editor-card">

            <div className="editor-header">

              <div className="editor-title">
                <FileCode2 size={18} />
                <span>Source Code</span>
              </div>

              <div className="language-selector">

                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  disabled={isAnalyzing}
                  aria-label="Programming language"
                >
                  <option>JavaScript</option>
                  <option>Python</option>
                  <option>Java</option>
                  <option>C++</option>
                  <option>C</option>
                  <option>TypeScript</option>
                  <option>PHP</option>
                </select>

                <ChevronDown size={15} />

              </div>

            </div>

            {/* CODE EDITOR */}
            <div className="code-editor">

              <div className="line-numbers">
                {code.split("\n").map((_, index) => (
                  <span key={index}>
                    {index + 1}
                  </span>
                ))}
              </div>

              <textarea
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setError("");
                }}
                spellCheck="false"
                disabled={isAnalyzing}
                placeholder="Paste your source code here..."
                aria-label="Source code editor"
              />

            </div>

            {/* EDITOR FOOTER */}
            <div className="editor-footer">

              <span>
                {code.length} characters
              </span>

              <span>
                {language}
              </span>

            </div>

          </div>

          {/* RIGHT PANEL */}
          <div className="review-options">

            {/* UPLOAD */}
            <div className="upload-card">

              <div className="upload-icon">
                <Upload size={21} />
              </div>

              <h3>Upload Source File</h3>

              <p>
                Upload a source-code file instead of
                pasting code manually.
              </p>

              <label className="upload-btn">

                <Upload size={16} />
                Choose File

                <input
                  id="source-code-file"
                  type="file"
                  onChange={handleFile}
                  disabled={isAnalyzing}
                  accept=".js,.jsx,.ts,.tsx,.py,.java,.cpp,.c,.php"
                />

              </label>

              {fileName && (
                <div className="selected-file">

                  <FileCode2 size={15} />

                  <span title={fileName}>
                    {fileName}
                  </span>

                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    disabled={isAnalyzing}
                    aria-label="Remove selected file"
                    title="Remove selected file"
                  >
                    <X size={15} />
                  </button>

                </div>
              )}

            </div>

            {/* ANALYSIS */}
            <div className="analysis-card">

              <h3>AI Analysis</h3>

              <p>
                CodeGuard AI will analyze your code for:
              </p>

              <div className="analysis-item">
                <ShieldCheck size={17} />
                <span>Security vulnerabilities</span>
              </div>

              <div className="analysis-item">
                <Bug size={17} />
                <span>Bugs and logical errors</span>
              </div>

              <div className="analysis-item">
                <Zap size={17} />
                <span>Performance problems</span>
              </div>

              <div className="analysis-item">
                <Code2 size={17} />
                <span>Code quality & readability</span>
              </div>

            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div
                className="review-error"
                role="alert"
              >
                {error}
              </div>
            )}

            {/* REVIEW BUTTON */}
            <button
              type="button"
              className="start-review-btn"
              onClick={handleAnalyze}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="review-spinner"
                  />
                  Analyzing Code...
                </>
              ) : (
                <>
                  <Play size={18} />
                  Analyze Code
                </>
              )}
            </button>

          </div>

        </section>

      </main>

    </div>
  );
}

export default NewReview;