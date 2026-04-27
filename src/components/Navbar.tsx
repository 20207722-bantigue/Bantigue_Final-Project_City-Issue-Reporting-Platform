import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  if (!user) return null;

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light">
      <div className="container-fluid">
        <div className="navbar-nav me-auto">
          {user.role === "admin" && <Link className="nav-link" to="/dashboard">Dashboard</Link>}
          <Link className="nav-link" to="/issues">Issues</Link>
          {user.role === "admin" && <Link className="nav-link" to="/staff">Staff</Link>}
        </div>
        <button className="btn btn-outline-danger" onClick={() => { logout(); nav("/"); }}>Logout</button>
      </div>
    </nav>
  );
}