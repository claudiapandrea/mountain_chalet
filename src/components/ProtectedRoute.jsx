import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, managerOnly = false }) {
  const { user, profile, loading } = useAuth();
  if (loading) return <p>Loading...</p>;

  if (!user) return <Navigate to="/login" replace />;

  if (managerOnly && profile?.role !== "manager") {
    return <Navigate to="/" replace />;
  }

  return children;
}