import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface RequireAuthProps {
  allowedRoles: Array<"admin" | "user" | "staff">;
  children: JSX.Element;
}

export default function RequireAuth({ allowedRoles, children }: RequireAuthProps) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/" replace />;
  if (!allowedRoles.includes(user.role)) {
    if (user.role === "user") return <Navigate to="/issues" replace />;
    else if (user.role === "staff") return <Navigate to="/staff-portal" replace />;
    else return <Navigate to="/dashboard" replace />;
  }

  return children;
}
