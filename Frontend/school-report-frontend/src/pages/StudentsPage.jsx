import { useEffect, useState } from "react";
import axios from "axios";
import StudentProfile from "./StudentProfile";

const API_URL = "http://localhost:3000";

function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [classes, setClasses] = useState([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [success, setSuccess] = useState("");
  const [profileStudentId, setProfileStudentId] = useState(null);

  // Handle viewing student profile
  const handleViewProfile = (studentId) => {
    setProfileStudentId(studentId);
  };

  // Fetch all students
  const fetchStudents = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/students/get-students`, {
        withCredentials: true,
        params: {
          page: 1,
          limit: 100,
        },
      });

      setStudents(response.data.students || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load students");
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/api/classes/get-class-list`,
        { withCredentials: true },
      );

      setClasses(response.data.classList || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load classes");
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, []);

  // View individual student
  const handleViewStudent = async (studentId) => {
    try {
      setDetailsLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/api/students/student/${studentId}`,
        {
          withCredentials: true,
        },
      );

      setSelectedStudent(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load student details");
    } finally {
      setDetailsLoading(false);
    }
  };

  if (profileStudentId) {
    return (
      <StudentProfile
        studentId={profileStudentId}
        onBack={() => setProfileStudentId(null)}
      />
    );
  }

  if (loading) {
    return <p>Loading students...</p>;
  }

  if (error && students.length === 0) {
    return <p className="error-message">{error}</p>;
  }

  const handleEditStudent = async (studentId) => {
    try {
      setError("");
      setSuccess("");

      const response = await axios.get(
        `${API_URL}/api/students/student/${studentId}`,
        { withCredentials: true },
      );

      setEditingStudent(response.data.data);
      setShowEditModal(true);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load student");
    }
  };

  const handleUpdateStudent = async (e) => {
    e.preventDefault();

    try {
      setUpdating(true);
      setError("");

      await axios.put(
        `${API_URL}/api/students/update-student/${editingStudent._id}`,
        {
          firstName: editingStudent.firstName,
          secondName: editingStudent.secondName,
          surname: editingStudent.surname,
          email: editingStudent.email,
          phone: editingStudent.phone,
          studentClass:
            editingStudent.studentClass?._id || editingStudent.studentClass,
          section: editingStudent.section,
          status: editingStudent.status,
        },
        { withCredentials: true },
      );

      setSuccess("Student details updated successfully!");
      setShowEditModal(false);
      setEditingStudent(null);

      await fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update student");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="students-container">
      <h2>All Students</h2>
      <p>View all registered students in the school.</p>
      {success && <div className="success-message">{success}</div>}
      {error && <p className="error-message">{error}</p>}

      <div className="students-table-wrapper">
        <table className="students-table">
          <thead>
            <tr>
              <th>S/N</th>
              <th>Full Name</th>
              <th>Admission Number</th>
              <th>Class</th>
              <th>Section</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {students.length > 0 ? (
              students.map((student, index) => (
                <tr key={student._id}>
                  <td>{index + 1}</td>

                  <td>
                    {student.firstName} {student.secondName} {student.surname}
                  </td>

                  <td>{student.admissionNumber}</td>

                  <td>{student.studentClass?.className || "N/A"}</td>

                  <td>{student.section}</td>

                  <td>
                    <span className={`student-status ${student.status}`}>
                      {student.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="edit-btn"
                      onClick={() => handleEditStudent(student._id)}
                    >
                      Edit
                    </button>
                    <button
                      className="view-btn"
                      onClick={() => handleViewStudent(student._id)}
                    >
                      View
                    </button>
                    <button
                      className="profile-btn"
                      onClick={() => handleViewProfile(student._id)}
                    >
                      Profile
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7">No students found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Student Details Modal */}
      {selectedStudent && (
        <div className="modal-overlay">
          <div className="confirmation-modal student-details-modal">
            <h3>Student Details</h3>

            <div className="student-details">
              <p>
                <strong>Full Name:</strong> {selectedStudent.firstName}{" "}
                {selectedStudent.secondName} {selectedStudent.surname}
              </p>

              <p>
                <strong>Admission Number:</strong>{" "}
                {selectedStudent.admissionNumber}
              </p>

              <p>
                <strong>Email:</strong> {selectedStudent.email}
              </p>

              <p>
                <strong>Phone:</strong> {selectedStudent.phone || "N/A"}
              </p>

              <p>
                <strong>Class:</strong>{" "}
                {selectedStudent.studentClass?.className || "N/A"}
              </p>

              <p>
                <strong>Section:</strong> {selectedStudent.section}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                <span className={`student-status ${selectedStudent.status}`}>
                  {selectedStudent.status}
                </span>
              </p>
            </div>

            <div className="modal-actions">
              <button
                className="cancel-btn"
                onClick={() => setSelectedStudent(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Details loading indicator */}
      {detailsLoading && (
        <div className="modal-overlay">
          <div className="confirmation-modal">
            <p>Loading student details...</p>
          </div>
        </div>
      )}

      {showEditModal && editingStudent && (
        <div className="modal-overlay">
          <div className="confirmation-modal student-edit-modal">
            <h3>Edit Student Details</h3>

            <form onSubmit={handleUpdateStudent}>
              <label>First Name</label>
              <input
                type="text"
                value={editingStudent.firstName || ""}
                onChange={(e) =>
                  setEditingStudent({
                    ...editingStudent,
                    firstName: e.target.value,
                  })
                }
                required
              />

              <label>Second Name</label>
              <input
                type="text"
                value={editingStudent.secondName || ""}
                onChange={(e) =>
                  setEditingStudent({
                    ...editingStudent,
                    secondName: e.target.value,
                  })
                }
                required
              />

              <label>Surname</label>
              <input
                type="text"
                value={editingStudent.surname || ""}
                onChange={(e) =>
                  setEditingStudent({
                    ...editingStudent,
                    surname: e.target.value,
                  })
                }
                required
              />

              <label>Email</label>
              <input
                type="email"
                value={editingStudent.email || ""}
                onChange={(e) =>
                  setEditingStudent({
                    ...editingStudent,
                    email: e.target.value,
                  })
                }
                required
              />

              <label>Phone</label>
              <input
                type="text"
                value={editingStudent.phone || ""}
                onChange={(e) =>
                  setEditingStudent({
                    ...editingStudent,
                    phone: e.target.value,
                  })
                }
              />

              <label>Class</label>
              <select
                value={
                  editingStudent.studentClass?._id ||
                  editingStudent.studentClass?.className ||
                  ""
                }
                onChange={(e) =>
                  setEditingStudent({
                    ...editingStudent,
                    studentClass: e.target.value,
                  })
                }
                required
              >
                <option value="">Select Class</option>

                {classes.map((schoolClass) => (
                  <option key={schoolClass._id} value={schoolClass._id}>
                    {schoolClass.className}
                  </option>
                ))}
              </select>

              <label>Section</label>
              <select
                value={editingStudent.section || ""}
                onChange={(e) =>
                  setEditingStudent({
                    ...editingStudent,
                    section: e.target.value,
                  })
                }
                required
              >
                <option value="">Select Section</option>
                <option value="Junior">Junior</option>
                <option value="Senior">Senior</option>
              </select>

              <label>Status</label>
              <select
                value={editingStudent.status || ""}
                onChange={(e) =>
                  setEditingStudent({
                    ...editingStudent,
                    status: e.target.value,
                  })
                }
                required
              >
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingStudent(null);
                  }}
                  disabled={updating}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="approve-btn"
                  disabled={updating}
                >
                  {updating ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentsPage;
