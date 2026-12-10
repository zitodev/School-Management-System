import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:3000";

function StudentProfile({ studentId, onBack }) {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [report, setReport] = useState(null);
  const [academicSession, setAcademicSession] = useState("First Term");
  const [academicYear, setAcademicYear] = useState("2026/2027");
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState("");

  useEffect(() => {
    const fetchStudentProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${API_URL}/api/students/student/${studentId}`,
          { withCredentials: true },
        );

        setStudent(response.data.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load student profile.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStudentProfile();
  }, [studentId]);

  const fetchAcademicResults = async () => {
    try {
      setReportLoading(true);
      setReportError("");
      setReport(null);

      const response = await axios.get(`${API_URL}/api/reports/${studentId}`, {
        withCredentials: true,
        params: {
          academicSession,
          academicYear,
        },
      });

      setReport(response.data.reportCard);
    } catch (err) {
      setReportError(
        err.response?.data?.message || "Unable to load academic results.",
      );
    } finally {
      setReportLoading(false);
    }
  };

  if (loading) {
    return <p>Loading student profile...</p>;
  }

  if (error) {
    return (
      <div className="student-profile-container">
        <button onClick={onBack} className="back-btn">
          Back to Students
        </button>
        <p className="error-message">{error}</p>
      </div>
    );
  }

  if (!student) return null;

  const fullName = [student.firstName, student.secondName, student.surname]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="student-profile-container">
      <button onClick={onBack} className="back-btn">
        ← Back to Students
      </button>

      <div className="profile-header">
        <div className="profile-avatar">
          {student.firstName?.charAt(0).toUpperCase()}
        </div>

        <div>
          <h2>{fullName}</h2>
          <p>{student.admissionNumber}</p>
          <span className={`student-status ${student.status}`}>
            {student.status}
          </span>
        </div>
      </div>

      <div className="profile-section">
        <h3>Personal Information</h3>

        <div className="profile-grid">
          <div>
            <label>First Name</label>
            <p>{student.firstName || "N/A"}</p>
          </div>

          <div>
            <label>Second Name</label>
            <p>{student.secondName || "N/A"}</p>
          </div>

          <div>
            <label>Surname</label>
            <p>{student.surname || "N/A"}</p>
          </div>

          <div>
            <label>Email Address</label>
            <p>{student.email || "N/A"}</p>
          </div>

          <div>
            <label>Phone Number</label>
            <p>{student.phone || "N/A"}</p>
          </div>
        </div>
      </div>

      <div className="profile-section">
        <h3>Admission Details</h3>

        <div className="profile-grid">
          <div>
            <label>Admission Number</label>
            <p>{student.admissionNumber || "N/A"}</p>
          </div>

          <div>
            <label>Current Class</label>
            <p>{student.studentClass?.className || "N/A"}</p>
          </div>

          <div>
            <label>Section</label>
            <p>{student.section || "N/A"}</p>
          </div>

          <div>
            <label>Admission Status</label>
            <p>{student.status || "N/A"}</p>
          </div>
        </div>
      </div>

      <div className="profile-section">
        <h3>Academic Results</h3>

        <div className="result-filters">
          <div>
            <label>Academic Session</label>
            <select
              value={academicSession}
              onChange={(e) => setAcademicSession(e.target.value)}
            >
              <option value="First Term">First Term</option>
              <option value="Second Term">Second Term</option>
              <option value="Third Term">Third Term</option>
            </select>
          </div>

          <div>
            <label>Academic Year</label>
            <input
              type="text"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              placeholder="2026/2027"
            />
          </div>

          <button onClick={fetchAcademicResults} disabled={reportLoading}>
            {reportLoading ? "Loading..." : "View Results"}
          </button>
        </div>

        {reportError && <p className="error-message">{reportError}</p>}

        {report && (
          <>
            <div className="results-table-wrapper">
              <table className="students-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Score</th>
                    <th>Grade</th>
                  </tr>
                </thead>

                <tbody>
                  {report.subjects.map((item, index) => (
                    <tr key={item.subject?._id || index}>
                      <td>
                        {item.subject?.subjectName ||
                          item.subject?.name ||
                          "N/A"}
                      </td>
                      <td>{item.score}</td>
                      <td>{item.grade}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="result-summary">
              <div>
                <label>Total Subjects</label>
                <h3>{report.summary.totalSubjects}</h3>
              </div>

              <div>
                <label>Total Score</label>
                <h3>{report.summary.totalScore}</h3>
              </div>

              <div>
                <label>Average</label>
                <h3>{report.summary.averageScore}%</h3>
              </div>

              <div>
                <label>Overall Grade</label>
                <h3>{report.summary.overallGrade}</h3>
              </div>

              <div>
                <label>Class Position</label>
                <h3>
                  {report.summary.classPosition} of {report.summary.classSize}
                </h3>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="profile-section">
        <h3>Attendance Records</h3>
        <p className="coming-soon">
          Attendance records will be displayed here.
        </p>
      </div>
    </div>
  );
}

export default StudentProfile;
