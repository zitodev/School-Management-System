import { useEffect, useState } from "react";
import axios from "axios";
import "../App.css";

const API_URL = "http://localhost:3000";

function AdmissionApplication({ onBackToLogin, onBackToHome }) {
  const [formData, setFormData] = useState({
    firstName: "",
    secondName: "",
    surname: "",
    email: "",
    phone: "",
    classId: "",
    section: "",
    password: "",
    confirmPassword: "",
  });

  const [classes, setClasses] = useState([]);
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch available classes
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/api/classes/get-class-list`,
        );

        setClasses(response.data.classList || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load school classes",
        );
      } finally {
        setLoadingClasses(false);
      }
    };

    fetchClasses();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Submit admission application
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await axios.post(
        `${API_URL}/api/admission/application`,
        formData,
      );

      setSuccess(
        response.data.message || "Application submitted successfully!",
      );

      setFormData({
        firstName: "",
        secondName: "",
        surname: "",
        email: "",
        phone: "",
        classId: "",
        section: "",
        password: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to submit application");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admission-page">
      <div className="admission-card">
        <div className="admission-header">
          <div className="login-logo">
            {" "}
            <img
              src="/bright-future-logo.png"
              alt="Bright Future School Logo"
              className="school-logo"
            />
          </div>
          <br />
          <h1>Student Admission</h1>
          <p>Complete the form below to apply for admission.</p>
        </div>

        {error && <div className="login-error">{error}</div>}

        {success && (
          <div className="success-message">
            {success}
            <p>Your application is awaiting administrative review.</p>
            <button
              type="button"
              className="login-button"
              onClick={onBackToLogin}
            >
              Return to Login
            </button>
          </div>
        )}

        {!success && (
          <form onSubmit={handleSubmit}>
            <h3>Applicant Information</h3>

            <div className="admission-form-grid">
              <div className="form-group">
                <label>First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Second Name</label>
                <input
                  type="text"
                  name="secondName"
                  value={formData.secondName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Surname</label>
              <input
                type="text"
                name="surname"
                value={formData.surname}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <h3>Academic Information</h3>

            <div className="form-group">
              <label>Select Class</label>
              <select
                name="classId"
                value={formData.classId}
                onChange={handleChange}
                required
                disabled={loadingClasses}
              >
                <option value="">
                  {loadingClasses ? "Loading classes..." : "Select Class"}
                </option>

                {classes.map((schoolClass) => (
                  <option key={schoolClass._id} value={schoolClass._id}>
                    {schoolClass.className}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Section</label>
              <select
                name="section"
                value={formData.section}
                onChange={handleChange}
                required
              >
                <option value="">Select Section</option>
                <option value="Junior">Junior</option>
                <option value="Senior">Senior</option>
              </select>
            </div>

            <h3>Account Information</h3>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                minLength={6}
                required
              />
            </div>

            <div className="form-group">
              <label>Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                minLength={6}
                required
              />
            </div>

            <button
              type="submit"
              className="login-button"
              disabled={submitting || loadingClasses}
            >
              {submitting ? "Submitting..." : "Submit Application"}
            </button>
          </form>
        )}

        <p className="admission-footer">
          Already have an account?{" "}
          <button type="button" onClick={onBackToLogin}>
            Sign In
          </button>{" "}
          <br />
          <button
            type="button"
            className="back-home-btn"
            onClick={onBackToHome}
          >
            Back to Home
          </button>
        </p>

        <p className="login-footer">School Management System © 2026</p>
      </div>
    </div>
  );
}

export default AdmissionApplication;
