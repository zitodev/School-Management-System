import { useState } from "react";

import UploadResults from "../components/UploadResult";
import ReportPage from "./ReportPage";
import StudentsPage from "./StudentsPage";
import AdmissionApplications from "./AdmissionApplications";

import SubjectsPage from "./SubjectsPage";
import ClassesPage from "./ClassesPage";
import TeachersPage from "./TeachersPage";

function AdminDashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("upload");

  return (
    <div className="admin-dashboard">
      <header>
        <img
          src="/bright-future-logo.png"
          alt="Bright Future School Logo"
          className="school-logo"
        />
        <h1>School Management System</h1>
        <p>Administrator Dashboard</p>

        <nav className="admin-nav">
          <button
            className={activePage === "upload" ? "active" : ""}
            onClick={() => setActivePage("upload")}
          >
            Upload Results
          </button>

          <button
            className={activePage === "reports" ? "active" : ""}
            onClick={() => setActivePage("reports")}
          >
            Generate Result Reports
          </button>

          <button
            className={activePage === "students" ? "active" : ""}
            onClick={() => setActivePage("students")}
          >
            All Students
          </button>

          <button
            className={activePage === "subjects" ? "active" : ""}
            onClick={() => setActivePage("subjects")}
          >
            Manage Subjects
          </button>

          <button
            className={activePage === "classes" ? "active" : ""}
            onClick={() => setActivePage("classes")}
          >
            Manage Classes
          </button>

          <button
            className={activePage === "teachers" ? "active" : ""}
            onClick={() => setActivePage("teachers")}
          >
            Manage Teachers
          </button>

          <button
            className={activePage === "admissions" ? "active" : ""}
            onClick={() => setActivePage("admissions")}
          >
            Admission Applications
          </button>

          <button className="logout-btn" onClick={onLogout}>
            Logout
          </button>
        </nav>
      </header>

      <main>
        {activePage === "upload" && <UploadResults />}
        {activePage === "reports" && <ReportPage />}
        {activePage === "students" && <StudentsPage />}
        {activePage === "subjects" && <SubjectsPage />}
        {activePage === "classes" && <ClassesPage />}
        {activePage === "teachers" && <TeachersPage />}
        {activePage === "admissions" && <AdmissionApplications />}
      </main>
    </div>
  );
}

export default AdminDashboard;
