
import { Link, useNavigate } from "react-router-dom";
import {
  Code2,
  LayoutDashboard,
  Plus,
  History,
  Settings as SettingsIcon,
  User,
  Lock,
  Bell,
  Save,
  LogOut,
  Eye,
  EyeOff,
  X,
  KeyRound,
  MessageCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import api from "../services/api";

import Landing3D from "../components/Landing3D";

function Settings() {
  const navigate = useNavigate();

  // Profile
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  // Preferences
  const [language, setLanguage] = useState(
    localStorage.getItem("defaultLanguage") || "JavaScript"
  );

  const [notifications, setNotifications] = useState(
    localStorage.getItem("notifications") !== "false"
  );

  // Page states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Password modal states
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Load user profile
  useEffect(() => {
    let active = true;

    const fetchProfile = async () => {
      try {
        const response = await api.get("/auth/me");

        if (!active) return;

        setName(response.data.user.name || "");
        setEmail(response.data.user.email || "");
      } catch (err) {
        if (!active) return;

        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          localStorage.removeItem("isLoggedIn");

          navigate("/login", { replace: true });
        } else {
          setError(
            err.response?.data?.message ||
              "Unable to load your profile."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      active = false;
    };
  }, [navigate]);

  // Save profile and preferences
  const handleSave = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!name.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.put("/auth/me", {
        name: name.trim(),
        email: email.trim(),
      });

      const updatedUser = response.data.user;

      setName(updatedUser.name);
      setEmail(updatedUser.email);

      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);

          localStorage.setItem(
            "user",
            JSON.stringify({
              ...parsedUser,
              ...updatedUser,
            })
          );
        } catch {
          // Ignore invalid cached user data
        }
      }

      localStorage.setItem("defaultLanguage", language);
      localStorage.setItem("notifications", String(notifications));

      setMessage("Profile and preferences saved successfully!");
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("isLoggedIn");

        navigate("/login", { replace: true });
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to save your changes."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // Cancel unsaved changes
  const handleCancel = async () => {
    setMessage("");
    setError("");

    try {
      setLoading(true);

      const response = await api.get("/auth/me");

      setName(response.data.user.name || "");
      setEmail(response.data.user.email || "");

      setLanguage(
        localStorage.getItem("defaultLanguage") || "JavaScript"
      );

      setNotifications(
        localStorage.getItem("notifications") !== "false"
      );
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("isLoggedIn");

        navigate("/login", { replace: true });
      } else {
        setError("Unable to reload your profile.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("isLoggedIn");

    navigate("/login", { replace: true });
  };

  // Open password modal
  const openPasswordModal = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordMessage("");
    setPasswordError("");

    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);

    setShowPasswordModal(true);
  };

  // Close password modal
  const closePasswordModal = () => {
    if (changingPassword) return;

    setShowPasswordModal(false);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordMessage("");
    setPasswordError("");
  };

  // Change password through backend
  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword.length > 72) {
      setPasswordError(
        "New password must not exceed 72 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "New password must differ from the current password."
      );
      return;
    }

    try {
      setChangingPassword(true);

      const response = await api.put("/auth/change-password", {
        currentPassword,
        newPassword,
        confirmPassword,
      });

      setPasswordMessage(
        response.data.message || "Password changed successfully."
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      // Require login again after password change
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("isLoggedIn");

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1800);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("isLoggedIn");

        navigate("/login", { replace: true });
      } else {
        setPasswordError(
          err.response?.data?.message ||
            "Unable to change password. Please try again."
        );
      }
    } finally {
      setChangingPassword(false);
    }
  };

  // User initials
  const initials =
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "U";

  return (
    <div className="settings-page">
      <Landing3D />
      {/* SIDEBAR */}
      <aside className="settings-sidebar">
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

          <Link to="/history" className="dashboard-nav-item">
            <History size={19} />
            Review History
          </Link>

          {/* AI CHAT */}
          <Link to="/ai-chat" className="dashboard-nav-item">
            <MessageCircle size={19} />
            AI Chat
          </Link>

          <Link
            to="/settings"
            className="dashboard-nav-item active"
          >
            <SettingsIcon size={19} />
            Settings
          </Link>
        </nav>

        <button
          type="button"
          className="dashboard-nav-item"
          onClick={handleLogout}
          style={{
            marginTop: "auto",
            width: "100%",
            border: "none",
            background: "transparent",
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="settings-main">
        <header className="settings-header">
          <div>
            <p className="dashboard-breadcrumb">
              Workspace / Settings
            </p>

            <h1>Settings</h1>

            <p>
              Manage your profile and CodeGuard AI preferences.
            </p>
          </div>
        </header>

        {loading && (
          <p role="status" style={{ marginBottom: "16px" }}>
            Loading profile...
          </p>
        )}

        {message && (
          <p
            role="status"
            style={{ color: "green", marginBottom: "16px" }}
          >
            {message}
          </p>
        )}

        {error && (
          <p
            role="alert"
            style={{ color: "crimson", marginBottom: "16px" }}
          >
            {error}
          </p>
        )}

        {/* PROFILE SECTION */}
        <section className="settings-section">
          <div className="settings-section-title">
            <div className="settings-title-icon">
              <User size={19} />
            </div>

            <div>
              <h2>Profile Information</h2>
              <p>Update your personal account information.</p>
            </div>
          </div>

          <form onSubmit={handleSave}>
            <fieldset
              disabled={loading || saving}
              style={{
                border: "none",
                padding: 0,
                margin: 0,
                minWidth: 0,
              }}
            >
              <div className="settings-profile">
                <div className="settings-avatar">{initials}</div>

                <div>
                  <h3>{name || "Developer Account"}</h3>
                  <p>
                    Your profile information is used across your
                    CodeGuard AI workspace.
                  </p>
                </div>
              </div>

              <div className="settings-grid">
                <div className="settings-field">
                  <label htmlFor="settings-name">Full Name</label>

                  <input
                    id="settings-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="settings-email">
                    Email Address
                  </label>

                  <input
                    id="settings-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    maxLength={254}
                    required
                  />
                </div>
              </div>

              {/* REVIEW PREFERENCES */}
              <div className="settings-divider" />

              <div className="settings-section-title">
                <div className="settings-title-icon">
                  <Code2 size={19} />
                </div>

                <div>
                  <h2>Review Preferences</h2>
                  <p>
                    Configure your default code review preferences.
                  </p>
                </div>
              </div>

              <div className="settings-grid">
                <div className="settings-field">
                  <label htmlFor="settings-language">
                    Default Programming Language
                  </label>

                  <select
                    id="settings-language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                  >
                    <option>JavaScript</option>
                    <option>Python</option>
                    <option>Java</option>
                    <option>C++</option>
                    <option>C</option>
                    <option>TypeScript</option>
                    <option>PHP</option>
                  </select>
                </div>

                <div className="settings-field">
                  <label htmlFor="settings-mode">
                    Analysis Mode
                  </label>

                  <select
                    id="settings-mode"
                    defaultValue="AI + Static Analysis"
                    disabled
                  >
                    <option>AI + Static Analysis</option>
                    <option>AI Analysis Only</option>
                    <option>Static Analysis Only</option>
                  </select>
                </div>
              </div>

              {/* NOTIFICATIONS */}
              <div className="settings-divider" />

              <div className="settings-option">
                <div className="settings-option-icon">
                  <Bell size={19} />
                </div>

                <div className="settings-option-text">
                  <strong>Review Notifications</strong>

                  <span>
                    Notification preference for completed code reviews.
                  </span>
                </div>

                <label className="settings-toggle">
                  <input
                    type="checkbox"
                    checked={notifications}
                    onChange={(e) =>
                      setNotifications(e.target.checked)
                    }
                  />
                  <span />
                </label>
              </div>

              {/* SECURITY */}
              <div className="settings-divider" />

              <div className="settings-security">
                <div className="settings-title-icon">
                  <Lock size={19} />
                </div>

                <div>
                  <h2>Security</h2>
                  <p>Manage your account security settings.</p>

                  <button
                    type="button"
                    className="settings-secondary-btn"
                    onClick={openPasswordModal}
                  >
                    <KeyRound size={16} />
                    Change Password
                  </button>
                </div>
              </div>

              {/* SAVE BUTTONS */}
              <div className="settings-actions">
                <button
                  type="button"
                  className="settings-cancel-btn"
                  onClick={handleCancel}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="settings-save-btn"
                  disabled={saving || loading}
                >
                  <Save size={17} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </fieldset>
          </form>
        </section>
      </main>

      {/* CHANGE PASSWORD MODAL */}
      {showPasswordModal && (
        <div
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closePasswordModal();
            }
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "rgba(10, 15, 30, 0.72)",
            backdropFilter: "blur(5px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="password-modal-title"
            style={{
              position: "relative",
              width: "100%",
              maxWidth: "460px",
              padding: "28px",
              borderRadius: "18px",
              background: "#ffffff",
              color: "#172033",
              boxShadow: "0 24px 80px rgba(0,0,0,0.25)",
            }}
          >
            <button
              type="button"
              onClick={closePasswordModal}
              disabled={changingPassword}
              aria-label="Close password dialog"
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                border: "none",
                background: "transparent",
                cursor: "pointer",
              }}
            >
              <X size={20} />
            </button>

            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                background: "#eef2ff",
                color: "#4f46e5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "18px",
              }}
            >
              <Lock size={24} />
            </div>

            <h2
              id="password-modal-title"
              style={{ marginBottom: "8px" }}
            >
              Change Password
            </h2>

            <p style={{ color: "#64748b", marginBottom: "22px" }}>
              Enter your current password and choose a new one.
              You will need to log in again after changing it.
            </p>

            {passwordMessage && (
              <p
                role="status"
                style={{ color: "green", marginBottom: "14px" }}
              >
                {passwordMessage}
              </p>
            )}

            {passwordError && (
              <p
                role="alert"
                style={{ color: "crimson", marginBottom: "14px" }}
              >
                {passwordError}
              </p>
            )}

            <form onSubmit={handleChangePassword}>
              {/* CURRENT PASSWORD */}
              <div
                className="settings-field"
                style={{ marginBottom: "16px" }}
              >
                <label htmlFor="current-password">
                  Current Password
                </label>

                <div style={{ position: "relative" }}>
                  <input
                    id="current-password"
                    type={showCurrentPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) =>
                      setCurrentPassword(e.target.value)
                    }
                    autoComplete="current-password"
                    required
                    style={{ width: "100%", paddingRight: "44px" }}
                  />

                  <button
                    type="button"
                    aria-label={
                      showCurrentPassword
                        ? "Hide current password"
                        : "Show current password"
                    }
                    onClick={() =>
                      setShowCurrentPassword(!showCurrentPassword)
                    }
                    style={{
                      position: "absolute",
                      right: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      display: "flex",
                    }}
                  >
                    {showCurrentPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* NEW PASSWORD */}
              <div
                className="settings-field"
                style={{ marginBottom: "16px" }}
              >
                <label htmlFor="new-password">New Password</label>

                <div style={{ position: "relative" }}>
                  <input
                    id="new-password"
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
                    required
                    style={{ width: "100%", paddingRight: "44px" }}
                  />

                  <button
                    type="button"
                    aria-label={
                      showNewPassword
                        ? "Hide new password"
                        : "Show new password"
                    }
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    style={{
                      position: "absolute",
                      right: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      display: "flex",
                    }}
                  >
                    {showNewPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                <small style={{ color: "#64748b" }}>
                  Use at least 8 characters.
                </small>
              </div>

              {/* CONFIRM PASSWORD */}
              <div
                className="settings-field"
                style={{ marginBottom: "22px" }}
              >
                <label htmlFor="confirm-password">
                  Confirm New Password
                </label>

                <div style={{ position: "relative" }}>
                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) =>
                      setConfirmPassword(e.target.value)
                    }
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
                    required
                    style={{ width: "100%", paddingRight: "44px" }}
                  />

                  <button
                    type="button"
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirmation password"
                        : "Show confirmation password"
                    }
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    style={{
                      position: "absolute",
                      right: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      display: "flex",
                    }}
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="settings-save-btn"
                disabled={changingPassword}
                style={{
                  width: "100%",
                  justifyContent: "center",
                  marginBottom: "10px",
                }}
              >
                <Lock size={17} />
                {changingPassword
                  ? "Updating Password..."
                  : "Update Password"}
              </button>

              <button
                type="button"
                className="settings-cancel-btn"
                onClick={closePasswordModal}
                disabled={changingPassword}
                style={{ width: "100%" }}
              >
                Cancel
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default Settings;

