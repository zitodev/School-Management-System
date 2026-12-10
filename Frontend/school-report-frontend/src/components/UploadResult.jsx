import { useEffect, useState } from "react";
import axios from "axios";
import "../App.css";

const API_URL = "http://localhost:3000";

function UploadResults() {
  const [students, setStudents] = useState([]);
  const [availableSubjects, setAvailableSubjects] = useState([]);

  const [studentId, setStudentId] = useState("");
  const [academicYear, setAcademicYear] = useState("2026/2027");
  const [academicSession, setAcademicSession] = useState("First Term");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [subjects, setSubjects] = useState([{ subject: "", score: "" }]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch students and subjects
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [studentResponse, subjectResponse] = await Promise.all([
          axios.get(`${API_URL}/api/students/get-students`, {
            params: { page: 1, limit: 100 },
            withCredentials: true,
          }),

          axios.get(`${API_URL}/api/subjects/get-subjects`, {
            params: { page: 1, limit: 100 },
          }),
        ]);

        setStudents(studentResponse.data.students || []);
        setAvailableSubjects(subjectResponse.data.subjects || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load students and subjects",
        );
      }
    };

    fetchData();
  }, []);

  // Handle subject and score changes
  const handleSubjectChange = (index, field, value) => {
    const updatedSubjects = [...subjects];

    updatedSubjects[index][field] = value;

    setSubjects(updatedSubjects);
  };

  // Add another subject
  const addSubject = () => {
    setSubjects([...subjects, { subject: "", score: "" }]);
  };

  // Remove a subject
  const removeSubject = (index) => {
    setSubjects(subjects.filter((_, i) => i !== index));
  };

  // Submit results
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const resultData = {
        student: studentId,
        academicYear,
        academicSession,
        subjects: subjects.map((item) => ({
          subject: item.subject,
          score: Number(item.score),
        })),
      };

      const response = await axios.post(
        `${API_URL}/api/results/submit`,
        resultData,
        {
          withCredentials: true,
        },
      );

      alert(response.data.message);

      setStudentId("");
      setSubjects([{ subject: "", score: "" }]);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit results");
    } finally {
      setLoading(false);
    }
  };

  const filteredSubjects = selectedStudent
    ? availableSubjects.filter((subject) =>
        subject.classId?.some((classItem) => {
          const subjectClassId = classItem?._id || classItem;

          return (
            String(subjectClassId) === String(selectedStudent.studentClass?._id)
          );
        }),
      )
    : [];

  return (
    <div className="upload-container">
      <h2>Upload Student Results</h2>
      <p>Enter student academic performance.</p>

      {error && <p className="error-message">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>Select Student</label>

        <select
          value={studentId}
          onChange={(e) => {
            const selected = students.find(
              (student) => student._id === e.target.value,
            );

            setStudentId(e.target.value);
            setSelectedStudent(selected || null);

            // Reset subject selections when student changes
            setSubjects([{ subject: "", score: "" }]);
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

        <label>Academic Year</label>

        <input
          type="text"
          value={academicYear}
          onChange={(e) => setAcademicYear(e.target.value)}
          required
        />

        <label>Academic Session</label>

        <select
          value={academicSession}
          onChange={(e) => {
            setAcademicSession(e.target.value);
            setSubjects([{ subject: "", score: "" }]);
          }}
        >
          <option>First Term</option>
          <option>Second Term</option>
          <option>Third Term</option>
        </select>

        <h3>Subject Scores</h3>

        {subjects.map((item, index) => (
          <div className="subject-row" key={index}>
            <select
              value={item.subject}
              onChange={(e) =>
                handleSubjectChange(index, "subject", e.target.value)
              }
              required
            >
              <option value="">Choose subject</option>

              {filteredSubjects.map((subject) => (
                <option key={subject._id} value={subject._id}>
                  {subject.subjectName} ({subject.subjectCode})
                </option>
              ))}
            </select>

            <input
              type="number"
              placeholder="Score"
              min="0"
              max="100"
              value={item.score}
              onChange={(e) =>
                handleSubjectChange(index, "score", e.target.value)
              }
              required
            />

            {subjects.length > 1 && (
              <button type="button" onClick={() => removeSubject(index)}>
                Remove
              </button>
            )}
          </div>
        ))}

        <button type="button" onClick={addSubject}>
          + Add Another Subject
        </button>

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Results"}
        </button>
      </form>
    </div>
  );
}

export default UploadResults;
