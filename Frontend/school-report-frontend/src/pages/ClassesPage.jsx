import { useEffect, useState } from "react";
import axios from "axios";
import "../App.css";

const API_URL = "http://localhost:3000";

function ClassesPage() {
  const [classes, setClasses] = useState([]);
  const [className, setClassName] = useState("JSS1");
  const [section, setSection] = useState("Junior");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch all classes
  const fetchClasses = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/api/classes/get-class-list`,
        {
          withCredentials: true,
        },
      );

      setClasses(response.data.classList || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load classes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  // Create a new class
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await axios.post(
        `${API_URL}/api/classes/create-class`,
        {
          className,
          section,
        },
        {
          withCredentials: true,
        },
      );

      setSuccess(response.data.message || "Class created successfully.");

      setClassName("JSS1");
      setSection("Junior");

      await fetchClasses();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create class. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="classes-page">
      <div className="management-page-header">
        <div>
          <h2>Class Management</h2>
          <p>Create and manage school classes.</p>
        </div>

        <div className="management-count">
          <strong>{classes.length}</strong>
          <span>Total Classes</span>
        </div>
      </div>

      {error && <div className="management-alert error">{error}</div>}

      {success && <div className="management-alert success">{success}</div>}

      {/* Create Class Form */}
      <div className="management-form-card">
        <h3>Create New Class</h3>

        <form onSubmit={handleSubmit}>
          <div className="management-form-grid">
            <div className="management-form-group">
              <label>Class Name</label>

              <select
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                required
              >
                <option value="JSS1">JSS1</option>
                <option value="JSS2">JSS2</option>
                <option value="JSS3">JSS3</option>
                <option value="SS1">SS1</option>
                <option value="SS2">SS2</option>
                <option value="SS3">SS3</option>
              </select>
            </div>

            <div className="management-form-group">
              <label>Section</label>

              <select
                value={section}
                onChange={(e) => setSection(e.target.value)}
                required
              >
                <option value="Junior">Junior</option>
                <option value="Senior">Senior</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="management-submit-btn"
            disabled={submitting}
          >
            {submitting ? "Creating Class..." : "Create Class"}
          </button>
        </form>
      </div>

      {/* Class List */}
      <div className="management-table-card">
        <div className="management-table-header">
          <div>
            <h3>All Classes</h3>
            <p>Classes registered in the school.</p>
          </div>

          <button
            type="button"
            className="management-refresh-btn"
            onClick={fetchClasses}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {loading ? (
          <p className="management-empty">Loading classes...</p>
        ) : classes.length === 0 ? (
          <p className="management-empty">No classes have been created yet.</p>
        ) : (
          <div className="management-table-wrapper">
            <table className="management-table">
              <thead>
                <tr>
                  <th>S/N</th>
                  <th>Class Name</th>
                  <th>Section</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {classes.map((schoolClass, index) => (
                  <tr key={schoolClass._id}>
                    <td>{index + 1}</td>
                    <td>{schoolClass.className}</td>
                    <td>{schoolClass.section}</td>
                    <td>
                      <span
                        className={
                          schoolClass.status === "inactive"
                            ? "class-status inactive"
                            : "class-status active"
                        }
                      >
                        {schoolClass.status || "active"}
                      </span>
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

export default ClassesPage;
