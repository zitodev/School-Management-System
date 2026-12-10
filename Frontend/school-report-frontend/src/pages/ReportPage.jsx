import { useState } from "react";
import axios from "axios";
import API_URL from "../config/api";

import ReportSearch from "../components/ReportSearch";
import ReportCard from "../components/ReportCard";
import "../App.css";

function App() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerateReport = async ({
    studentId,
    academicYear,
    academicSession,
  }) => {
    try {
      setLoading(true);
      setError("");
      setReport(null);

      const response = await axios.get(
        `${API_URL}/api/reports/${encodeURIComponent(studentId)}`,
        {
          params: {
            academicYear,
            academicSession,
          },
          withCredentials: true,
        },
      );

      setReport(response.data.reportCard);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to generate report card. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <ReportSearch onGenerate={handleGenerateReport} />

      {loading && <p>Generating report card...</p>}

      {error && <p className="error-message">{error}</p>}

      {report && <ReportCard report={report} />}
    </div>
  );
}

export default App;
