import { useEffect, useState } from "react";
import axios from "axios";
import "../App.css";

const API_URL = "http://localhost:3000";

function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [firstName, setFirstName] = useState("");
  const [surname, setSurname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [assignSubject, setAssignSubject] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch teachers and subjects
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [teacherResponse, subjectResponse] = await Promise.all([
        axios.get(`${API_URL}/api/teachers/get-all-teachers`, {
          withCredentials: true,
        }),
        axios.get(`${API_URL}/api/subjects/get-subjects`, {
          withCredentials: true,
        }),
      ]);

      setTeachers(teacherResponse.data.teachers || []);
      setSubjects(subjectResponse.data.subjects || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load teachers and subjects.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle subject selection
  const handleSubjectChange = (subjectId) => {
    setAssignSubject((previous) =>
      previous.includes(subjectId)
        ? previous.filter((id) => id !== subjectId)
        : [...previous, subjectId],
    );
  };

  // Create teacher
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await axios.post(
        `${API_URL}/api/teachers/add-teacher`,
        {
          firstName,
          surname,
          email,
          password,
          confirmPassword,
          assignSubject,
        },
        {
          withCredentials: true,
        },
      );

      setSuccess(response.data.message || "Teacher successfully added.");

      setFirstName("");
      setSurname("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setAssignSubject([]);

      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to register teacher.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="teachers-page">
      <div className="management-page-header">
        <div>
          <h2>Teacher Management</h2>
          <p>Register teachers and assign subjects.</p>
        </div>

        <div className="management-count">
          <strong>{teachers.length}</strong>
          <span>Total Teachers</span>
        </div>
      </div>

      {error && <div className="management-alert error">{error}</div>}

      {success && <div className="management-alert success">{success}</div>}

      {/* Teacher Registration Form */}
      <div className="management-form-card">
        <h3>Register New Teacher</h3>

        <form onSubmit={handleSubmit}>
          <div className="management-form-grid">
            <div className="management-form-group">
              <label>First Name</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Enter first name"
                required
              />
            </div>

            <div className="management-form-group">
              <label>Surname</label>
              <input
                type="text"
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                placeholder="Enter surname"
                required
              />
            </div>

            <div className="management-form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                required
              />
            </div>

            <div className="management-form-group">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>

            <div className="management-form-group">
              <label>Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                required
              />
            </div>
          </div>

          {/* Multiple Subject Selection */}
          <div className="management-form-group teacher-subject-selection">
            <label>Assign Subjects</label>

            {subjects.length === 0 ? (
              <p>No subjects available. Create subjects first.</p>
            ) : (
              <div className="teacher-subject-list">
                {subjects.map((subject) => (
                  <label key={subject._id} className="teacher-subject-option">
                    <input
                      type="checkbox"
                      checked={assignSubject.includes(subject._id)}
                      onChange={() => handleSubjectChange(subject._id)}
                    />

                    <span>
                      {subject.subjectName} ({subject.subjectCode})
                    </span>
                  </label>
                ))}
              </div>
            )}

            <small>Selected subjects: {assignSubject.length}</small>
          </div>

          <button
            type="submit"
            className="management-submit-btn"
            disabled={submitting || subjects.length === 0}
          >
            {submitting ? "Registering Teacher..." : "Register Teacher"}
          </button>
        </form>
      </div>

      {/* Teachers Table */}
      <div className="management-table-card">
        <div className="management-table-header">
          <div>
            <h3>Registered Teachers</h3>
            <p>List of teachers and their assigned subjects.</p>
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
          <p className="management-empty">Loading teachers...</p>
        ) : teachers.length === 0 ? (
          <p className="management-empty">
            No teachers have been registered yet.
          </p>
        ) : (
          <div className="management-table-wrapper">
            <table className="management-table">
              <thead>
                <tr>
                  <th>S/N</th>
                  <th>Teacher Name</th>
                  <th>Email</th>
                  <th>Assigned Subjects</th>
                </tr>
              </thead>

              <tbody>
                {teachers.map((teacher, index) => (
                  <tr key={teacher._id}>
                    <td>{index + 1}</td>

                    <td>
                      {teacher.firstName} {teacher.surname}
                    </td>

                    <td>{teacher.email}</td>

                    <td>
                      {teacher.assignSubject?.length > 0
                        ? teacher.assignSubject
                            .map((subject) =>
                              typeof subject === "object"
                                ? subject.subjectName
                                : "Subject",
                            )
                            .join(", ")
                        : "No subject assigned"}
                    </td>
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

export default TeachersPage;
