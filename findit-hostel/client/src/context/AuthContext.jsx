import { createContext, useContext, useEffect, useState } from "react";
import { getCurrentUser, loginUser, logoutUser, registerUser } from "../services/authService.js";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // When the site opens, ask the backend if we are already logged in
  useEffect(() => {
    getCurrentUser()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const register = async (form) => setUser((await registerUser(form)).user);
  const login = async (form) => setUser((await loginUser(form)).user);
  const logout = async () => {
    await logoutUser();
    setUser(null);
  };
  // Called after a profile update so navbar and dashboard show the new data
  const updateUser = (newUser) => setUser((prev) => ({ ...prev, ...newUser }));

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
