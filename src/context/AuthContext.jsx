/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    return localStorage.getItem("authUser") || null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem("authUser", user);
    } else {
      localStorage.removeItem("authUser");
    }
  }, [user]);

  const login = (username, password) => {
    if (username === "testuser" && password === "Test123") {
      setUser(username);
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};