import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");
  const roleId = Number(localStorage.getItem("role_id"));

  // Not logged in → Login
  if (!token) {
    return <Navigate to="/login" />;
  }

  // Role mismatch → Unauthorized
  if (allowedRoles && !allowedRoles.includes(roleId)) {
    return <Navigate to="/unauthorized" />;
  }

  return children;
}
