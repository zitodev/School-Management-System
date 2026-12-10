import { useState } from "react";
import axios from "axios";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import AdmissionApplication from "./pages/ApplicationPage";
import StudentProfile from "./pages/StudentReport";
import AdminDashboard from "./pages/AdminDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";

import { useAuth } from "./context/AuthContext";

const API_URL = "http://localhost:3000";

function App() {
  const { user, setUser, checkingAuth } = useAuth();

  const [showLogin, setShowLogin] = useState(false);
  const [showAdmission, setShowAdmission] = useState(false);

  const handleLogout = async () => {
    try {
      await axios.post(
        `${API_URL}/api/auth/logout`,
        {},
        { withCredentials: true },
      );

      setUser(null);
    } catch (error) {
      console.error("Logout failed:", error);
      alert(
        error.response?.data?.message || "Unable to log out. Please try again.",
      );
    }
  };

  if (checkingAuth) {
    return <div className="loading">Checking your session...</div>;
  }

  // Public pages
  if (!user) {
    if (showAdmission) {
      return (
        <AdmissionApplication
          onBackToLogin={() => {
            setShowAdmission(false);
            setShowLogin(true);
          }}
          onBackToHome={() => setShowAdmission(false)}
        />
      );
    }

    if (showLogin) {
      return (
        <Login
          onLoginSuccess={setUser}
          onApplyClick={() => {
            setShowLogin(false);
            setShowAdmission(true);
          }}
          onBackToHome={() => setShowLogin(false)}
        />
      );
    }

    return (
      <LandingPage
        onLoginClick={() => setShowLogin(true)}
        onApplyClick={() => setShowAdmission(true)}
      />
    );
  }

  // Admin dashboard
  if (user.role === "admin") {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  // Teacher dashboard
  if (user.role === "teacher") {
    return <TeacherDashboard onLogout={handleLogout} />;
  }

  // Student portal
  return <StudentProfile />;
}

export default App;
