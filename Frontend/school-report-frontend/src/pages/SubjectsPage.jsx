import { useEffect, useState } from "react";
import axios from "axios";
import "../App.css";

const API_URL = "http://localhost:3000";

function SubjectsPage() {
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);

  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [academicSession, setAcademicSession] = useState("First Term");
  const [classId, setClassId] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch subjects and classes
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [subjectResponse, classResponse] = await Promise.all([
        axios.get(`${API_URL}/api/subjects/get-subjects`, {
          withCredentials: true,
        }),
        axios.get(`${API_URL}/api/classes/get-class-list`, {
          withCredentials: true,
        }),
      ]);

      setSubjects(subjectResponse.data.subjects || []);
      setClasses(classResponse.data.classList || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load subjects and classes.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Create subject
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await axios.post(
        `${API_URL}/api/subjects/create-subject`,
        {
          subjectName,
          subjectCode,
          academicSession,
          classId,
        },
        {
          withCredentials: true,
        },
      );

      setSuccess(response.data.message || "Subject created successfully.");

      // Clear form
      setSubjectName("");
      setSubjectCode("");
      setAcademicSession("First Term");
      setClassId("");

      // Refresh subject list
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create subject. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Display assigned classes
  const getClassNames = (assignedClasses) => {
    if (!assignedClasses || assignedClasses.length === 0) {
      return "Not assigned";
    }

    const classArray = Array.isArray(assignedClasses)
      ? assignedClasses
      : [assignedClasses];

    return classArray
      .map((item) => {
        if (typeof item === "object" && item !== null) {
          return `${item.className || "Class"} (${item.section || "N/A"})`;
        }

        return "Class assigned";
      })
      .join(", ");
  };

  return (
    <div className="subjects-page">
      <div className="management-page-header">
        <div>
          <h2>Subject Management</h2>
          <p>Create and manage school subjects.</p>
        </div>

        <div className="management-count">
          <strong>{subjects.length}</strong>
          <span>Total Subjects</span>
        </div>
      </div>

      {error && <div className="management-alert error">{error}</div>}

      {success && <div className="management-alert success">{success}</div>}

      {/* Add Subject Form */}
      <div className="management-form-card">
        <h3>Add New Subject</h3>

        <form onSubmit={handleSubmit}>
          <div className="management-form-grid">
            <div className="management-form-group">
              <label>Subject Name</label>
              <input
                type="text"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                placeholder="e.g. Mathematics"
                required
              />
            </div>

            <div className="management-form-group">
              <label>Subject Code</label>
              <input
                type="text"
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                placeholder="e.g. MTH101"
                required
              />
            </div>

            <div className="management-form-group">
              <label>Academic Session</label>
              <select
                value={academicSession}
                onChange={(e) => setAcademicSession(e.target.value)}
                required
              >
                <option value="First Term">First Term</option>
                <option value="Second Term">Second Term</option>
                <option value="Third Term">Third Term</option>
              </select>
            </div>

            <div className="management-form-group">
              <label>Assign to Class</label>
              <select
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                required
              >
                <option value="">Select a class</option>

                {classes.map((schoolClass) => (
                  <option key={schoolClass._id} value={schoolClass._id}>
                    {schoolClass.className} - {schoolClass.section}
                  </option>
                ))}
              </select>

              {classes.length === 0 && !loading && (
                <small>No classes found. Create a class first.</small>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="management-submit-btn"
            disabled={submitting || classes.length === 0}
          >
            {submitting ? "Creating Subject..." : "Add Subject"}
          </button>
        </form>
      </div>

      {/* Subjects Table */}
      <div className="management-table-card">
        <div className="management-table-header">
          <div>
            <h3>All Subjects</h3>
            <p>Subjects registered in the school.</p>
          </div>

          <button
            type="button"
            className="management-refresh-btn"
            onClick={fetchData}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {loading ? (
          <p className="management-empty">Loading subjects...</p>
        ) : subjects.length === 0 ? (
          <p className="management-empty">No subjects have been added yet.</p>
        ) : (
          <div className="management-table-wrapper">
            <table className="management-table">
              <thead>
                <tr>
                  <th>S/N</th>
                  <th>Subject Name</th>
                  <th>Subject Code</th>
                  <th>Academic Session</th>
                  <th>Assigned Class</th>
                </tr>
              </thead>

              <tbody>
                {subjects.map((subject, index) => (
                  <tr key={subject._id}>
                    <td>{index + 1}</td>
                    <td>{subject.subjectName}</td>
                    <td>{subject.subjectCode}</td>
                    <td>{subject.academicSession}</td>
                    <td>{getClassNames(subject.classId)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default SubjectsPage;
