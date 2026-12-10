import { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:3000";

const ReportSearch = ({ onGenerate }) => {
  const [studentId, setStudentId] = useState("");
  const [academicYear, setAcademicYear] = useState("2026/2027");
  const [academicSession, setAcademicSession] = useState("First Term");
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Fetch students and subjects
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [studentResponse, subjectResponse] = await Promise.all([
          axios.get(`${API_URL}/api/students/get-students`, {
            params: { page: 1, limit: 100 },
            withCredentials: true,
          }),
        ]);

        setStudents(studentResponse.data.students || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load students and subjects",
        );
      }
    };

    fetchData();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    onGenerate({
      studentId,
      academicYear,
      academicSession,
    });
  };

  return (
    <div className="search-container">
      <h2>Generate Student Report</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label>Student ID</label>

          <select
            value={studentId}
            onChange={(e) => {
              const selected = students.find(
                (student) => student._id === e.target.value,
              );

              setStudentId(e.target.value);
              setSelectedStudent(selected || null);
            }}
            required
          >
            <option value="">Choose student</option>

            {students.map((student) => (
              <option key={student._id} value={student._id}>
                {student.firstName} {student.secondName} {student.surname} -{" "}
                {student.admissionNumber}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Academic Year</label>
          <input
            type="text"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            required
          />
        </div>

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

        <button type="submit">Generate Report Card</button>
      </form>
    </div>
  );
};

export default ReportSearch;
