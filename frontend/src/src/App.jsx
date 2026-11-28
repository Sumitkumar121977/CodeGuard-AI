import { BrowserRouter, Routes, Route } from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import NewReview from "./pages/Newreview";
import ReviewResult from "./pages/Reviewresult";
import History from "./pages/History";
import Settings from "./pages/Setting";
import AIChat from "./pages/AIChat";
import ComplexityAnalyzer from "./pages/ComplexityAnalyzer";

import ProtectedRoute from "./ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes: Login ke bina bhi open honge */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes: Login karna zaroori hai */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/new-review" element={<NewReview />} />
          <Route path="/review-result" element={<ReviewResult />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/ai-chat" element={<AIChat />} />
        </Route>
        <Route
    path="/complexity-analyzer"
    element={<ComplexityAnalyzer />}
/>

      </Routes>
    </BrowserRouter>
  );
}

export default App;