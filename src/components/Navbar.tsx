import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const nav = useNavigate();

  if (!user) return null;

  return (
    <nav className={`navbar navbar-expand-lg ${theme === "dark" ? "navbar-dark bg-dark" : "navbar-light bg-light"}`}>
      <div className="container-fluid">
        <div className="navbar-nav me-auto">
          {user.role === "admin" && <Link className="nav-link" to="/dashboard">Dashboard</Link>}
          {user.role !== "staff" && <Link className="nav-link" to="/issues">Issues</Link>}
          {user.role === "admin" && <Link className="nav-link" to="/staff">Staff</Link>}
          {user.role === "staff" && <Link className="nav-link" to="/staff-portal">Portal</Link>}
        </div>
        <div className="d-flex gap-2">
          <button
            className={`btn ${theme === "dark" ? "btn-outline-light" : "btn-outline-dark"}`}
            onClick={toggleTheme}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? "🌙" : "☀️"}
          </button>
          <button className="btn btn-outline-danger" onClick={() => { logout(); nav("/"); }}>Logout</button>
        </div>
      </div>
    </nav>
  );
}