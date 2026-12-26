import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Only logged-in users can open the page
export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center">Loading...</p>;
  return user ? children : <Navigate to="/login" replace />;
}

// Login and Register are only for people who are NOT logged in yet
export function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center">Loading...</p>;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

// Limits a page to certain roles, for example <RoleRoute roles={["warden"]}>
export function RoleRoute({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center">Loading...</p>;
  if (!user || !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}
