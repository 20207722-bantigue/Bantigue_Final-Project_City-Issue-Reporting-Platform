import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface RequireAuthProps {
  allowedRoles: Array<"admin" | "user">;
  children: JSX.Element;
}

export default function RequireAuth({ allowedRoles, children }: RequireAuthProps) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/" replace />;
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === "user" ? "/issues" : "/dashboard"} replace />;
  }

  return children;
}
