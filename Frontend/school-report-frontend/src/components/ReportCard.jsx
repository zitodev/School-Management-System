const ReportCard = ({ report }) => {
  const { student, subjects, summary, academicYear, academicSession } = report;

  const studentName =
    [student.firstName, student.secondName, student.surname]
      .filter(Boolean)
      .join(" ") || student.name;

  return (
    <div className="report-container">
      <div className="report-header">
        <img
          src="/bright-future-logo.png"
          alt="Bright Future School Logo"
          className="school-logo"
        />
        <h1>BRIGHT FUTURE SCHOOL</h1>
        <p>Excellence and Integrity</p>
        <h2>STUDENT REPORT CARD</h2>
        <p>{academicYear} Academic Session</p>
        <p>{academicSession}</p>
      </div>

      <div className="student-info">
        <p>
          <strong>Student Name:</strong> {studentName}
        </p>

        <p>
          <strong>Admission Number:</strong> {student.admissionNumber}
        </p>

        <p>
          <strong>Class:</strong>{" "}
          {student.studentClass?.className ||
            student.studentClass?.name ||
            "Not specified"}
        </p>

        <p>
          <strong>Section:</strong> {student.section}
        </p>
      </div>

      <table className="results-table">
        <thead>
          <tr>
            <th>S/N</th>
            <th>Subject</th>
            <th>Score</th>
            <th>Grade</th>
          </tr>
        </thead>

        <tbody>
          {subjects.map((item, index) => (
            <tr key={index}>
              <td>{index + 1}</td>

              <td>
                {item.subject?.name ||
                  item.subject?.subjectName ||
                  item.subject?.title ||
                  "Subject"}
              </td>

              <td>{item.score}</td>
              <td>{item.grade}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="result-summary">
        <p>
          <strong>Total Subjects:</strong> {summary.totalSubjects}
        </p>

        <p>
          <strong>Total Score:</strong> {summary.totalScore}
        </p>

        <p>
          <strong>Average:</strong> {summary.averageScore}%
        </p>

        <p>
          <strong>Overall Grade:</strong> {summary.overallGrade}
        </p>

        <p>
          <strong>Class Position:</strong> {summary.classPosition}
        </p>

        <p>
          <strong>Class Size:</strong> {summary.classSize}
        </p>
      </div>

      <div className="report-footer">
        <p>Class Teacher's Signature: ______________</p>
        <p>Principal's Signature: ______________</p>
      </div>

      <div className="report-actions">
        <button onClick={() => window.print()}>Print Report Card</button>
      </div>
    </div>
  );
};

export default ReportCard;
