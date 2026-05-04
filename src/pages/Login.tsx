import { useState, useEffect, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const users = [
  { username: "admin", password: "1234", role: "admin" as const },
  { username: "user", password: "1234", role: "user" as const },
  { username: "staff", password: "1234", role: "staff" as const },
];

export default function Login() {
  const { login, user } = useAuth();
  const nav = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    if (user.role === "user") nav("/issues");
    else if (user.role === "staff") nav("/staff-portal");
    else nav("/dashboard");
  }, [user, nav]);

  const handleLogin = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const foundUser = users.find(
      u => u.username === username && u.password === password
    );

    if (!foundUser) {
      setError("Invalid username or password");
      return;
    }

    login(foundUser.username, foundUser.role);
    if (foundUser.role === "user") nav("/issues");
    else if (foundUser.role === "staff") nav("/staff-portal");
    else nav("/dashboard");
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100">
      <div className="card" style={{ width: "380px" }}>
        <div className="card-body">
          <h2 className="text-center mb-4">Welcome Back</h2>

          {/* ERROR */}
          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleLogin}>
            {/* USERNAME */}
            <div className="mb-3">
              <label className="form-label">Username</label>
              <input
                className="form-control"
                placeholder="Enter username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
              />
            </div>

            {/* PASSWORD */}
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input
                className="form-control"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            {/* BUTTON */}
            <button className="btn btn-primary w-100" type="submit">
              Login
            </button>
          </form>

          {/* DEMO INFO */}
          <div className="mt-4 text-center small text-muted">
            <p className="mb-1 fw-bold">Demo Accounts</p>
            <p className="mb-0">Admin: admin / 1234</p>
            <p className="mb-0">User: user / 1234</p>
            <p>Staff: staff / 1234</p>
          </div>
        </div>
      </div>
    </div>
  );
}