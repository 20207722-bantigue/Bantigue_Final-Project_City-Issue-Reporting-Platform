import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import RequireAuth from "./components/RequireAuth";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Issues from "./pages/Issues";
import Staff from "./pages/Staff";
import "./App.css";

export default function App() {
  return (
    <div className="app">
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <RequireAuth allowedRoles={["admin"]}>
                <Dashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/issues"
            element={
              <RequireAuth allowedRoles={["admin", "user"]}>
                <Issues />
              </RequireAuth>
            }
          />
          <Route
            path="/staff"
            element={
              <RequireAuth allowedRoles={["admin"]}>
                <Staff />
              </RequireAuth>
            }
          />
        </Routes>
      </BrowserRouter>
    </div>
  );
}