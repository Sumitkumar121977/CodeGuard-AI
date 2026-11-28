import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
Gauge,
Code2,
Clock3,
HardDrive,
Zap,
LoaderCircle,
AlertCircle,
CheckCircle2,
Lightbulb,
Copy,
Upload,
ArrowLeft,
FileCode2,
X,
} from "lucide-react";

import api from "../services/api";
import Landing3D from "../components/Landing3D";

const MAX_FILE_SIZE = 30000;

// All 17 supported programming languages and file extensions
const SUPPORTED_FILES = {
// Original languages
cpp: "C++",
cc: "C++",
cxx: "C++",
c: "C",
h: "C",
hpp: "C++",
py: "Python",
js: "JavaScript",
jsx: "JavaScript",
mjs: "JavaScript",
cjs: "JavaScript",
java: "Java",
ts: "TypeScript",
tsx: "TypeScript",
php: "PHP",

// 10 additional languages
go: "Go",
rs: "Rust",
cs: "C#",
rb: "Ruby",
kt: "Kotlin",
kts: "Kotlin",
swift: "Swift",
dart: "Dart",
r: "R",
scala: "Scala",
sc: "Scala",
pl: "Perl",
};

const SUPPORTED_LANGUAGES = [
"C++",
"C",
"Java",
"Python",
"JavaScript",
"TypeScript",
"PHP",
"Go",
"Rust",
"C#",
"Ruby",
"Kotlin",
"Swift",
"Dart",
"R",
"Scala",
"Perl",
];

function ComplexityAnalyzer() {
const fileInputRef = useRef(null);

const [code, setCode] = useState("");
const [language, setLanguage] = useState("C++");
const [fileName, setFileName] = useState("");
const [analysis, setAnalysis] = useState(null);
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
const [copyMessage, setCopyMessage] = useState("");

// ==========================================
// HANDLE SOURCE FILE UPLOAD
// ==========================================

const handleFileUpload = async (event) => {
const file = event.target.files?.[0];


// Allow selecting the same file again later.
event.target.value = "";

if (!file) return;

const extension = file.name.split(".").pop()?.toLowerCase();
const detectedLanguage = SUPPORTED_FILES[extension];

if (!detectedLanguage) {
  setError(
    "Unsupported file type. Supported languages: C, C++, Python, Java, JavaScript, TypeScript, PHP, Go, Rust, C#, Ruby, Kotlin, Swift, Dart, R, Scala and Perl."
  );
  return;
}

if (file.size > MAX_FILE_SIZE) {
  setError("File size must not exceed 30 KB.");
  return;
}

try {
  const uploadedCode = await file.text();

  if (!uploadedCode.trim()) {
    setError("The selected file is empty.");
    return;
  }

  if (uploadedCode.length > MAX_FILE_SIZE) {
    setError("Code must not exceed 30,000 characters.");
    return;
  }

  setCode(uploadedCode);
  setLanguage(detectedLanguage);
  setFileName(file.name);
  setAnalysis(null);
  setError("");
  setCopyMessage("");
} catch {
  setError("Unable to read this file. Please try another file.");
}


};

// ==========================================
// CLEAR UPLOADED FILE
// ==========================================

const clearUploadedFile = () => {
setFileName("");
setError("");


if (fileInputRef.current) {
  fileInputRef.current.value = "";
}


};

// ==========================================
// ANALYZE CODE
// ==========================================

const analyzeCode = async () => {
if (!code.trim()) {
setError("Please upload a code file or paste code before analyzing.");
return;
}


if (code.length > MAX_FILE_SIZE) {
  setError("Code must not exceed 30,000 characters.");
  return;
}

setLoading(true);
setError("");
setAnalysis(null);
setCopyMessage("");

try {
  const response = await api.post("/ai/analyze-complexity", {
    code,
    language,
  });

  if (response.data?.success && response.data.analysis) {
    setAnalysis(response.data.analysis);
  } else {
    setError(
      response.data?.message || "Unable to analyze the code."
    );
  }
} catch (err) {
  setError(
    err.response?.data?.message ||
      "Analysis failed. Please check your backend connection."
  );
} finally {
  setLoading(false);
}


};

// ==========================================
// COPY OPTIMIZED CODE
// ==========================================

const copyCode = async () => {
if (!analysis?.optimizedCode) return;


try {
  await navigator.clipboard.writeText(analysis.optimizedCode);
  setCopyMessage("Optimized code copied!");
  setError("");
} catch {
  setError("Could not copy code. Please copy it manually.");
}


};

// ==========================================
// STYLES
// ==========================================

const cardStyle = {
background: "#111827",
border: "1px solid #263244",
borderRadius: "14px",
padding: "20px",
boxSizing: "border-box",
};

const headingStyle = {
color: "#f1f5f9",
fontSize: "18px",
fontWeight: "600",
marginBottom: "14px",
};

const buttonStyle = {
display: "inline-flex",
alignItems: "center",
justifyContent: "center",
gap: "9px",
padding: "11px 16px",
background: "#1e293b",
color: "#e5e7eb",
border: "1px solid #334155",
borderRadius: "9px",
fontWeight: "600",
cursor: "pointer",
textDecoration: "none",
fontSize: "14px",
};

// ==========================================
// UI
// ==========================================

return (
<div
className="complexity-page"
style={{
minHeight: "100vh",
background: "#080d18",
color: "#e5e7eb",
padding: "24px",
boxSizing: "border-box",
position: "relative",
isolation: "isolate",
}}
> <Landing3D />


  <div style={{ maxWidth: "1200px", margin: "0 auto" }}>

    {/* HEADER AND DASHBOARD NAVIGATION */}

    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "16px",
        flexWrap: "wrap",
        marginBottom: "28px",
      }}
    >
      <Link to="/dashboard" style={buttonStyle}>
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <span
        style={{
          color: "#64748b",
          fontSize: "13px",
        }}
      >
        CodeGuard AI / Complexity Analyzer
      </span>
    </header>

    {/* PAGE TITLE */}

    <div style={{ marginBottom: "28px" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          marginBottom: "10px",
        }}
      >
        <Gauge size={30} color="#60a5fa" />

        <h1 style={{ fontSize: "30px", margin: 0 }}>
          Complexity Analyzer
        </h1>
      </div>

      <p style={{ color: "#94a3b8", lineHeight: 1.7 }}>
        Analyze algorithmic time complexity, auxiliary space, and
        possible code optimizations with CodeGuard AI.
      </p>
    </div>

    {/* SOURCE CODE PANEL */}

    <section style={cardStyle}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginBottom: "20px",
        }}
      >
        <Code2 size={21} color="#60a5fa" />

        <h2 style={{ ...headingStyle, margin: 0 }}>
          Source Code
        </h2>
      </div>

      {/* FILE UPLOAD */}

      <div
        style={{
          padding: "20px",
          marginBottom: "22px",
          background: "#0b1220",
          border: "1px dashed #475569",
          borderRadius: "12px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <Upload size={26} color="#60a5fa" />

          <div style={{ flex: 1, minWidth: "180px" }}>
            <h3
              style={{
                margin: "0 0 6px",
                fontSize: "16px",
                color: "#f1f5f9",
              }}
            >
              Upload your code file
            </h3>

            <p
              style={{
                margin: 0,
                color: "#94a3b8",
                fontSize: "13px",
                lineHeight: 1.6,
              }}
            >
              Supported: 17 programming languages including
              C, C++, Python, Java, JavaScript, Go, Rust,
              C#, Ruby, Kotlin, Swift, Dart, R, Scala and Perl.
              Maximum 30 KB.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            style={{
              ...buttonStyle,
              background: "#2563eb",
              border: "none",
              color: "#ffffff",
              opacity: loading ? 0.6 : 1,
            }}
          >
            <Upload size={17} />
            Choose File
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".c,.h,.cpp,.cc,.cxx,.hpp,.py,.js,.jsx,.mjs,.cjs,.java,.ts,.tsx,.php,.go,.rs,.cs,.rb,.kt,.kts,.swift,.dart,.r,.scala,.sc,.pl"
            onChange={handleFileUpload}
            style={{ display: "none" }}
            aria-label="Upload source code file"
          />
        </div>

        {fileName && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              flexWrap: "wrap",
              marginTop: "18px",
              padding: "12px",
              background: "#172033",
              borderRadius: "8px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                minWidth: 0,
              }}
            >
              <FileCode2 size={20} color="#34d399" />

              <div style={{ minWidth: 0 }}>
                <strong
                  style={{
                    display: "block",
                    overflowWrap: "anywhere",
                  }}
                >
                  {fileName}
                </strong>

                <span
                  style={{
                    color: "#94a3b8",
                    fontSize: "12px",
                  }}
                >
                  Language detected: {language}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={clearUploadedFile}
              aria-label="Remove uploaded file name"
              title="Clear uploaded file selection"
              disabled={loading}
              style={{
                ...buttonStyle,
                padding: "7px",
              }}
            >
              <X size={16} />
            </button>
          </div>
        )}
      </div>

      {/* LANGUAGE SELECTOR */}

      <label
        htmlFor="complexity-language"
        style={{
          display: "block",
          marginBottom: "8px",
          color: "#cbd5e1",
        }}
      >
        Programming Language
      </label>

      <select
        id="complexity-language"
        value={language}
        disabled={loading}
        onChange={(e) => {
          setLanguage(e.target.value);
          setAnalysis(null);
          setError("");
        }}
        style={{
          width: "100%",
          maxWidth: "300px",
          padding: "12px",
          background: "#0b1220",
          color: "#e5e7eb",
          border: "1px solid #334155",
          borderRadius: "8px",
          marginBottom: "18px",
        }}
      >
        {SUPPORTED_LANGUAGES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      {/* CODE EDITOR */}

      <label
        htmlFor="complexity-code"
        style={{
          display: "block",
          marginBottom: "8px",
          color: "#cbd5e1",
        }}
      >
        Paste or edit your code
      </label>

      <textarea
        id="complexity-code"
        value={code}
        onChange={(e) => {
          setCode(e.target.value);
          setAnalysis(null);
          setError("");
        }}
        placeholder={`// Example: Analyze this C++ code


for (int i = 0; i < n; i++) {
for (int j = 0; j < n; j++) {
cout << i + j;
}
}`}
spellCheck={false}
maxLength={MAX_FILE_SIZE}
disabled={loading}
style={{
width: "100%",
minHeight: "300px",
resize: "vertical",
boxSizing: "border-box",
padding: "18px",
background: "#080d18",
color: "#d1fae5",
border: "1px solid #334155",
borderRadius: "10px",
fontFamily: "Consolas, monospace",
fontSize: "14px",
lineHeight: 1.7,
outline: "none",
}}
/>


      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
          marginTop: "14px",
        }}
      >
        <span style={{ color: "#64748b", fontSize: "13px" }}>
          {code.length}/{MAX_FILE_SIZE} characters
        </span>

        <button
          type="button"
          onClick={analyzeCode}
          disabled={loading || !code.trim()}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "9px",
            padding: "13px 20px",
            background: loading ? "#334155" : "#2563eb",
            color: "#ffffff",
            border: "none",
            borderRadius: "9px",
            fontWeight: "600",
            cursor: loading ? "wait" : "pointer",
            opacity: loading || !code.trim() ? 0.65 : 1,
          }}
        >
          {loading ? (
            <LoaderCircle
              size={18}
              style={{
                animation: "spin 1s linear infinite",
              }}
            />
          ) : (
            <Zap size={18} />
          )}

          {loading ? "Analyzing..." : "Analyze Complexity"}
        </button>
      </div>
    </section>

    {/* ERROR MESSAGE */}

    {error && (
      <div
        role="alert"
        style={{
          marginTop: "20px",
          padding: "15px",
          background: "#35151c",
          border: "1px solid #7f1d1d",
          borderRadius: "10px",
          color: "#fecaca",
          display: "flex",
          gap: "10px",
          alignItems: "center",
        }}
      >
        <AlertCircle size={20} />
        <span>{error}</span>
      </div>
    )}

    {/* ANALYSIS RESULTS */}

    {analysis && (
      <div style={{ marginTop: "28px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "16px",
            marginBottom: "20px",
          }}
        >
          <div style={cardStyle}>
            <Clock3 color="#60a5fa" size={25} />

            <p style={{ color: "#94a3b8" }}>
              Time Complexity
            </p>

            <h2 style={{ fontSize: "22px" }}>
              Worst Case
            </h2>

            <p
              style={{
                fontSize: "24px",
                color: "#60a5fa",
                fontWeight: "700",
                overflowWrap: "anywhere",
              }}
            >
              {analysis.timeComplexity?.worstCase || "Not provided"}
            </p>
          </div>

          <div style={cardStyle}>
            <HardDrive color="#c084fc" size={25} />

            <p style={{ color: "#94a3b8" }}>
              Auxiliary Space
            </p>

            <p
              style={{
                fontSize: "24px",
                color: "#c084fc",
                fontWeight: "700",
                overflowWrap: "anywhere",
              }}
            >
              {analysis.spaceComplexity || "Not provided"}
            </p>
          </div>
        </div>

        {/* TIME COMPLEXITY BREAKDOWN */}

        <div style={{ ...cardStyle, marginBottom: "20px" }}>
          <h2 style={headingStyle}>
            <Clock3
              size={19}
              style={{
                verticalAlign: "middle",
                marginRight: "9px",
              }}
            />
            Time Complexity Breakdown
          </h2>

          {[
            ["Best Case", analysis.timeComplexity?.bestCase],
            ["Average Case", analysis.timeComplexity?.averageCase],
            ["Worst Case", analysis.timeComplexity?.worstCase],
          ].map(([label, value]) => (
            <div
              key={label}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "16px",
                padding: "13px 0",
                borderBottom: "1px solid #263244",
              }}
            >
              <span style={{ color: "#cbd5e1" }}>
                {label}
              </span>

              <strong
                style={{
                  color: "#93c5fd",
                  overflowWrap: "anywhere",
                  textAlign: "right",
                }}
              >
                {value || "Not provided"}
              </strong>
            </div>
          ))}

          <p
            style={{
              marginTop: "18px",
              color: "#94a3b8",
              lineHeight: 1.7,
            }}
          >
            Input size: {analysis.inputSize || "Not specified"}
          </p>
        </div>

        {/* EXPLANATION */}

        <div style={{ ...cardStyle, marginBottom: "20px" }}>
          <h2 style={headingStyle}>
            <CheckCircle2
              size={20}
              color="#34d399"
              style={{
                verticalAlign: "middle",
                marginRight: "9px",
              }}
            />
            Analysis Explanation
          </h2>

          {(Array.isArray(analysis.explanation)
            ? analysis.explanation
            : []
          ).map((item, index) => (
            <p
              key={index}
              style={{
                color: "#cbd5e1",
                lineHeight: 1.8,
              }}
            >
              {index + 1}. {item}
            </p>
          ))}
        </div>

        {/* OPTIMIZATION SUGGESTIONS */}

        <div style={{ ...cardStyle, marginBottom: "20px" }}>
          <h2 style={headingStyle}>
            <Lightbulb
              size={21}
              color="#fbbf24"
              style={{
                verticalAlign: "middle",
                marginRight: "9px",
              }}
            />
            Optimization Suggestions
          </h2>

          {Array.isArray(analysis.optimizations) &&
          analysis.optimizations.length > 0 ? (
            analysis.optimizations.map((item, index) => (
              <p
                key={index}
                style={{
                  color: "#cbd5e1",
                  lineHeight: 1.8,
                }}
              >
                {index + 1}. {item}
              </p>
            ))
          ) : (
            <p style={{ color: "#94a3b8" }}>
              No specific optimization suggestions were returned.
            </p>
          )}
        </div>

        {/* OPTIMIZED CODE */}

        {analysis.optimizedCode && (
          <div style={{ ...cardStyle, marginBottom: "20px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <h2 style={headingStyle}>
                Suggested Optimized Code
              </h2>

              <button
                type="button"
                onClick={copyCode}
                style={buttonStyle}
              >
                <Copy size={16} />
                Copy Code
              </button>
            </div>

            {copyMessage && (
              <p style={{ color: "#34d399" }}>
                {copyMessage}
              </p>
            )}

            <pre
              style={{
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                padding: "16px",
                background: "#080d18",
                borderRadius: "8px",
                color: "#a7f3d0",
                lineHeight: 1.7,
                overflowX: "auto",
              }}
            >
              {analysis.optimizedCode}
            </pre>
          </div>
        )}

        {/* ASSUMPTIONS AND LIMITATIONS */}

        <div style={cardStyle}>
          <h2 style={headingStyle}>Assumptions</h2>

          {(Array.isArray(analysis.assumptions)
            ? analysis.assumptions
            : []
          ).map((item, index) => (
            <p
              key={index}
              style={{
                color: "#cbd5e1",
                lineHeight: 1.7,
              }}
            >
              • {item}
            </p>
          ))}

          <h2 style={{ ...headingStyle, marginTop: "24px" }}>
            Limitations
          </h2>

          {(Array.isArray(analysis.limitations)
            ? analysis.limitations
            : []
          ).map((item, index) => (
            <p
              key={index}
              style={{
                color: "#94a3b8",
                lineHeight: 1.7,
              }}
            >
              • {item}
            </p>
          ))}
        </div>
      </div>
    )}

    {/* FOOTER */}

    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "16px",
        flexWrap: "wrap",
        marginTop: "28px",
      }}
    >
      <p
        style={{
          color: "#64748b",
          fontSize: "12px",
          lineHeight: 1.7,
          flex: 1,
          minWidth: "220px",
        }}
      >
        AI-generated complexity estimates are not guaranteed to be
        correct. Review the reasoning and assumptions before relying
        on optimization suggestions. Code is not executed or
        benchmarked by this analyzer.
      </p>

      <Link to="/dashboard" style={buttonStyle}>
        <ArrowLeft size={17} />
        Back to Dashboard
      </Link>
    </div>
  </div>
</div>


);
}

export default ComplexityAnalyzer;
