import { useState } from "react";
import axios from "axios";

import { useAuth } from "../context/AuthContext";
import ReportCard from "../components/ReportCard";
import "../App.css";

const API_URL = "http://localhost:3000";

function ReportPage() {
  const { user, setUser } = useAuth();

  const [report, setReport] = useState(null);
  const [academicYear, setAcademicYear] = useState("2026/2027");
  const [academicSession, setAcademicSession] = useState("First Term");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogout = async () => {
    try {
      await axios.post(
        `${API_URL}/api/auth/logout`,
        {},
        { withCredentials: true },
      );

      setUser(null);
    } catch (err) {
      console.error("Logout failed:", err);
      setError("Unable to logout. Please try again.");
    }
  };

  const handleGenerateReport = async () => {
    try {
      setLoading(true);
      setError("");
      setReport(null);

      // Get the student's profile ID from the logged-in account
      const studentId = user.profileId;

      if (!studentId) {
        setError("Student profile not found.");
        return;
      }

      const response = await axios.get(`${API_URL}/api/reports/${studentId}`, {
        params: {
          academicYear,
          academicSession,
        },
        withCredentials: true,
      });

      setReport(response.data.reportCard);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your result. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="student-dashboard">
      <div className="student-dashboard-header">
        <div>
          <img
            src="/bright-future-logo.png"
            alt="Bright Future School Logo"
            className="school-logo"
          />
          <h2>Student Dashboard</h2>
          <p>Welcome, {user?.loginId}</p>
        </div>

        <div className="student-header-actions">
          <span>Student Portal</span>

          <button className="student-logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="student-result-section">
        <h3>My Academic Results</h3>

        <p>Select your academic year and term to view your result.</p>

        <div className="student-result-filters">
          <div>
            <label>Academic Year</label>
            <input
              type="text"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              placeholder="2026/2027"
            />
          </div>

          <div>
            <label>Academic Term</label>
            <select
              value={academicSession}
              onChange={(e) => setAcademicSession(e.target.value)}
            >
              <option value="First Term">First Term</option>
              <option value="Second Term">Second Term</option>
              <option value="Third Term">Third Term</option>
            </select>
          </div>

          <button onClick={handleGenerateReport} disabled={loading}>
            {loading ? "Loading Result..." : "View My Result"}
          </button>
        </div>

        {error && <p className="error-message">{error}</p>}

        {report && (
          <div className="student-report-display">
            <ReportCard report={report} />
          </div>
        )}
      </div>
    </div>
  );
}

export default ReportPage;
