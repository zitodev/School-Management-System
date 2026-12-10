import { createContext, useContext, useEffect, useState, useRef } from "react";

import axios from "axios";

const AuthContext = createContext();

const API_URL = "http://localhost:3000";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const requestStarted = useRef(false);

  useEffect(() => {
    if (requestStarted.current) return;

    requestStarted.current = true;
    const restoreSession = async () => {
      try {
        const response = await axios.post(
          `${API_URL}/api/auth/refreshToken`,
          {},
          { withCredentials: true },
        );

        setUser(response.data.user);
      } catch (error) {
        setUser(null);
      } finally {
        setCheckingAuth(false);
      }
    };

    restoreSession();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, checkingAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
