import { useState } from "react";
import axios from "axios";
import "../App.css";
import API_URL from "../config/api";

function Login({ onLoginSuccess, onApplyClick, onBackToHome }) {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await axios.post(
        `${API_URL}/api/auth/login-user`,
        { loginId, password },
        { withCredentials: true },
      );

      if (response.data.message === "Login successful") {
        onLoginSuccess(response.data.user);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          {" "}
          <img
            src="/bright-future-logo.png"
            alt="Bright Future School Logo"
            className="school-logo"
          />
        </div>

        <h1>Welcome Back</h1>
        <p className="login-subtitle">
          Sign in to your School Management Dashboard
        </p>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label htmlFor="loginId">Login ID</label>
            <input
              id="loginId"
              type="text"
              placeholder="Enter your login ID"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="password-input">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="login-footer">School Management System © 2026</p>
      </div>

      <p className="apply-link">
        Don't have an account?{" "}
        <button type="button" onClick={onApplyClick}>
          Apply for Admission
        </button>
      </p>
      <button type="button" className="back-home-btn" onClick={onBackToHome}>
        ← Back to Home
      </button>
    </div>
  );
}

export default Login;
