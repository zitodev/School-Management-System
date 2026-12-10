import { useState, useEffect } from "react";
import axios from "axios";
import "../App.css";
import { useAuth } from "../context/AuthContext";
const API_URL = "http://localhost:3000";

function TeacherDashboard({ onLogout }) {
  const { user } = useAuth();
  const [activePage, setActivePage] = useState("overview");
  const [subjects, setSubjects] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [subjectError, setSubjectError] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [students, setStudents] = useState([]);
  const [scores, setScores] = useState({});
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentError, setStudentError] = useState("");
  const [academicSession, setAcademicSession] = useState("First Term");
  const [academicYear, setAcademicYear] = useState("2026/2027");
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submittedResults, setSubmittedResults] = useState([]);
  const [loadingSubmitted, setLoadingSubmitted] = useState(false);
  const [submittedError, setSubmittedError] = useState("");
  const [filterSession, setFilterSession] = useState("First Term");
  const [filterYear, setFilterYear] = useState("2026/2027");

  const fetchStudents = async (subjectId) => {
    try {
      setLoadingStudents(true);
      setStudentError("");
      setStudents([]);
      setScores({});
      setSelectedClass("");

      const response = await axios.get(
        `${API_URL}/api/teachers/students/${subjectId}`,
        { withCredentials: true },
      );

      setStudents(response.data.students || []);
    } catch (error) {
      setStudentError(
        error.response?.data?.message || "Unable to retrieve students.",
      );
    } finally {
      setLoadingStudents(false);
    }
  };

  const fetchMySubjects = async () => {
    try {
      setLoadingSubjects(true);
      setSubjectError("");

      const response = await axios.get(`${API_URL}/api/teachers/my-subjects`, {
        withCredentials: true,
      });

      setSubjects(response.data.subjects || []);
    } catch (error) {
      setSubjectError(
        error.response?.data?.message ||
          "Unable to retrieve your assigned subjects.",
      );
    } finally {
      setLoadingSubjects(false);
    }
  };

  const fetchSubmittedResults = async () => {
    try {
      setLoadingSubmitted(true);
      setSubmittedError("");

      const response = await axios.get(
        `${API_URL}/api/results/teacher-submitted`,
        {
          params: {
            academicSession: filterSession,
            academicYear: filterYear,
          },
          withCredentials: true,
        },
      );

      setSubmittedResults(response.data.results || []);
    } catch (error) {
      setSubmittedError(
        error.response?.data?.message ||
          "Unable to retrieve submitted results.",
      );
      setSubmittedResults([]);
    } finally {
      setLoadingSubmitted(false);
    }
  };

  useEffect(() => {
    if (activePage === "subjects" || activePage === "results") {
      fetchMySubjects();
    }

    if (activePage === "submitted") {
      fetchSubmittedResults();
    }
  }, [activePage]);

  const menuItems = [
    { id: "overview", label: "Dashboard" },
    { id: "subjects", label: "My Subjects" },
    { id: "results", label: "Record Results" },
    { id: "submitted", label: "Submitted Results" },
  ];

  const handleSubmitResults = async () => {
    if (!selectedSubject || !selectedClass) {
      setSubmitMessage("Please select a subject and class.");
      return;
    }

    const filteredStudents = students.filter(
      (student) => student.studentClass?._id === selectedClass,
    );

    if (filteredStudents.length === 0) {
      setSubmitMessage("No students found in this class.");
      return;
    }

    const missingScore = filteredStudents.some(
      (student) =>
        scores[student._id] === undefined || scores[student._id] === "",
    );

    if (missingScore) {
      setSubmitMessage("Please enter scores for all students.");
      return;
    }

    const invalidScore = filteredStudents.some(
      (student) =>
        Number(scores[student._id]) < 0 || Number(scores[student._id]) > 100,
    );

    if (invalidScore) {
      setSubmitMessage("Scores must be between 0 and 100.");
      return;
    }

    const results = filteredStudents.map((student) => ({
      student: student._id,
      score: Number(scores[student._id]),
    }));

    try {
      setSubmitting(true);
      setSubmitMessage("");

      const response = await axios.post(
        `${API_URL}/api/results/submit-class`,
        {
          subject: selectedSubject,
          classId: selectedClass,
          academicSession,
          academicYear,
          results,
        },
        { withCredentials: true },
      );

      setSubmitMessage(response.data.message);
      setScores({});
    } catch (error) {
      setSubmitMessage(
        error.response?.data?.message || "Unable to submit results.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrintResults = () => {
    window.print();
  };

  const totalScore = submittedResults.reduce(
    (total, result) => total + Number(result.score || 0),
    0,
  );

  const classAverage =
    submittedResults.length > 0
      ? (totalScore / submittedResults.length).toFixed(2)
      : 0;

  const printDate = new Date().toLocaleDateString();

  return (
    <div className="teacher-dashboard">
      <aside className="teacher-sidebar">
        <img
          src="/bright-future-logo.png"
          alt="Bright Future School Logo"
          className="school-logo"
        />
        <h2>BRIGHT FUTURE SCHOOL</h2>
        <p>Teacher Portal</p>
        <p>{user?.teacherName || "Teacher"}</p>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={activePage === item.id ? "active" : ""}
              onClick={() => setActivePage(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button onClick={onLogout} className="teacher-logout">
          Logout
        </button>
      </aside>

      <main className="teacher-main">
        <header className="teacher-header">
          <h2>{menuItems.find((item) => item.id === activePage)?.label}</h2>
          <span>Teacher Portal</span>
        </header>

        <section className="teacher-content">
          {activePage === "overview" && (
            <div>
              <h3>Welcome to your dashboard</h3>
              <p>Manage your assigned subjects and student results here.</p>
            </div>
          )}

          {activePage === "subjects" && (
            <div>
              <div className="teacher-section-heading">
                <h3>My Assigned Subjects</h3>
                <p>View the subjects and classes assigned to you.</p>
              </div>

              {loadingSubjects && <p>Loading your subjects...</p>}

              {subjectError && <p className="error-message">{subjectError}</p>}

              {!loadingSubjects && !subjectError && subjects.length === 0 && (
                <p>You have not been assigned any subjects yet.</p>
              )}

              <div className="teacher-subject-grid">
                {subjects.map((subject) => (
                  <div className="teacher-subject-card" key={subject._id}>
                    <h4>{subject.subjectName}</h4>

                    <p>
                      <strong>Subject Code:</strong> {subject.subjectCode}
                    </p>

                    <p>
                      <strong>Academic Session:</strong>{" "}
                      {subject.academicSession}
                    </p>

                    <div>
                      <strong>Assigned Classes:</strong>

                      {subject.classId?.map((schoolClass) => (
                        <span
                          className="teacher-class-tag"
                          key={schoolClass._id}
                        >
                          {schoolClass.className} ({schoolClass.section})
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activePage === "results" && (
            <div>
              <div className="teacher-section-heading">
                <h3>Record Student Results</h3>
                <p>
                  Select a subject and class to prepare the class mark sheet.
                </p>
              </div>

              <div className="result-selection">
                <label>Select Subject</label>

                <select
                  value={selectedSubject}
                  onChange={(e) => {
                    const subjectId = e.target.value;
                    setSelectedSubject(subjectId);

                    if (subjectId) {
                      fetchStudents(subjectId);
                    } else {
                      setStudents([]);
                      setSelectedClass("");
                      setScores({});
                    }
                  }}
                >
                  <div className="result-selection">
                    <label>Academic Session</label>

                    <select
                      value={academicSession}
                      onChange={(e) => setAcademicSession(e.target.value)}
                    >
                      <option value="First Term">First Term</option>
                      <option value="Second Term">Second Term</option>
                      <option value="Third Term">Third Term</option>
                    </select>

                    <label style={{ marginTop: "15px" }}>Academic Year</label>

                    <input
                      type="text"
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      placeholder="e.g. 2026/2027"
                    />
                  </div>
                  <option value="">Choose subject</option>

                  {subjects.map((subject) => (
                    <option key={subject._id} value={subject._id}>
                      {subject.subjectName}
                    </option>
                  ))}
                </select>
              </div>

              {selectedSubject && (
                <div className="result-selection">
                  <label>Select Class</label>

                  <select
                    value={selectedClass}
                    onChange={(e) => {
                      setSelectedClass(e.target.value);
                      setScores({});
                    }}
                  >
                    <option value="">Choose class</option>

                    {subjects
                      .find((subject) => subject._id === selectedSubject)
                      ?.classId?.map((schoolClass) => (
                        <option key={schoolClass._id} value={schoolClass._id}>
                          {schoolClass.className} ({schoolClass.section})
                        </option>
                      ))}
                  </select>
                </div>
              )}

              {loadingStudents && <p>Loading students...</p>}

              {studentError && <p className="error-message">{studentError}</p>}

              {selectedClass && !loadingStudents && (
                <div className="result-mark-sheet">
                  <h3>Class Mark Sheet</h3>

                  {students.length === 0 ? (
                    <p>No students found in this class.</p>
                  ) : (
                    <div className="table-responsive">
                      <table className="management-table">
                        <thead>
                          <tr>
                            <th>S/N</th>
                            <th>Student Name</th>
                            <th>Admission Number</th>
                            <th>Score (100)</th>
                          </tr>
                        </thead>

                        <tbody>
                          {students
                            .filter(
                              (student) =>
                                student.studentClass?._id === selectedClass,
                            )
                            .map((student, index) => (
                              <tr key={student._id}>
                                <td>{index + 1}</td>

                                <td>
                                  {student.firstName} {student.secondName || ""}{" "}
                                  {student.surname}
                                </td>

                                <td>{student.admissionNumber}</td>

                                <td>
                                  <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    placeholder="Enter score"
                                    value={scores[student._id] ?? ""}
                                    onChange={(e) =>
                                      setScores((previous) => ({
                                        ...previous,
                                        [student._id]: e.target.value,
                                      }))
                                    }
                                  />
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                      <div className="submit-results-area">
                        {submitMessage && (
                          <p className="submit-message">{submitMessage}</p>
                        )}

                        <button
                          type="button"
                          className="submit-results-btn"
                          onClick={handleSubmitResults}
                          disabled={submitting || students.length === 0}
                        >
                          {submitting ? "Submitting..." : "Submit Results"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activePage === "submitted" && (
            <div>
              <div className="teacher-section-heading">
                <h3>Submitted Results</h3>
                <p>View your previously submitted student scores.</p>
              </div>

              <div className="result-selection">
                <label>Academic Session</label>

                <select
                  value={filterSession}
                  onChange={(e) => setFilterSession(e.target.value)}
                >
                  <option value="First Term">First Term</option>
                  <option value="Second Term">Second Term</option>
                  <option value="Third Term">Third Term</option>
                </select>

                <label style={{ marginTop: "15px" }}>Academic Year</label>

                <input
                  type="text"
                  value={filterYear}
                  onChange={(e) => setFilterYear(e.target.value)}
                  placeholder="e.g. 2026/2027"
                />

                <button
                  className="submit-results-btn"
                  onClick={fetchSubmittedResults}
                  disabled={loadingSubmitted}
                  style={{ marginTop: "15px" }}
                >
                  {loadingSubmitted ? "Loading..." : "Filter Results"}
                </button>
              </div>

              {loadingSubmitted && <p>Loading submitted results...</p>}

              {submittedError && (
                <p className="error-message">{submittedError}</p>
              )}

              {!loadingSubmitted && !submittedError && (
                <div className="result-mark-sheet">
                  <div className="official-mark-sheet-header">
                    <img
                      src="/bright-future-logo.png"
                      alt="Bright Future School Logo"
                      className="school-logo"
                    />
                    <h1>BRIGHT FUTURE SCHOOL</h1>
                    <h3>STUDENT RESULT MARK SHEET</h3>
                    <p>Academic Performance Record</p>
                    <p>
                      <strong>Teacher:</strong> {user?.teacherName || "Teacher"}
                    </p>
                    <p>
                      <strong>Subject:</strong>{" "}
                      {submittedResults[0]?.subject?.subjectName || "N/A"}
                    </p>

                    <p>
                      <strong>Class:</strong>{" "}
                      {submittedResults[0]?.student?.studentClass?.className ||
                        "N/A"}
                    </p>

                    <div className="official-result-details">
                      <p>
                        <strong>Academic Session:</strong> {filterSession}
                      </p>

                      <p>
                        <strong>Academic Year:</strong> {filterYear}
                      </p>

                      <p>
                        <strong>Total Students:</strong>{" "}
                        {submittedResults.length}
                      </p>

                      <p>
                        <strong>Class Average:</strong> {classAverage}%
                      </p>

                      <p>
                        <strong>Date Printed:</strong> {printDate}
                      </p>
                    </div>
                  </div>
                  <div className="print-controls">
                    <button
                      type="button"
                      className="print-results-btn"
                      onClick={handlePrintResults}
                      disabled={submittedResults.length === 0}
                    >
                      Print Mark Sheet
                    </button>
                  </div>
                  <h3>Submitted Results ({submittedResults.length})</h3>

                  {submittedResults.length === 0 ? (
                    <p>No submitted results found for this selection.</p>
                  ) : (
                    <div className="table-responsive">
                      <table className="management-table">
                        <thead>
                          <tr>
                            <th>S/N</th>
                            <th>Student Name</th>
                            <th>Admission Number</th>
                            <th>Class</th>
                            <th>Subject</th>
                            <th>Score</th>
                            <th>Grade</th>
                          </tr>
                        </thead>

                        <tbody>
                          {submittedResults.map((result, index) => (
                            <tr key={result._id}>
                              <td>{index + 1}</td>

                              <td>
                                {result.student?.firstName}{" "}
                                {result.student?.secondName || ""}{" "}
                                {result.student?.surname}
                              </td>

                              <td>{result.student?.admissionNumber}</td>

                              <td>{result.student?.studentClass?.className}</td>

                              <td>{result.subject?.subjectName}</td>

                              <td>{result.score}</td>

                              <td>
                                <strong>{result.grade}</strong>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className="signature-section">
                        <div>
                          <p>________________________</p>
                          <strong>Teacher's Signature</strong>
                        </div>

                        <div>
                          <p>________________________</p>
                          <strong>Principal's Signature</strong>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default TeacherDashboard;
