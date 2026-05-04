import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import RequireAuth from "./components/RequireAuth";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Issues from "./pages/Issues";
import Staff from "./pages/Staff";
import StaffPortal from "./pages/StaffPortal";

export default function App() {
  return (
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
        <Route
          path="/staff-portal"
          element={
            <RequireAuth allowedRoles={["staff"]}>
              <StaffPortal />
            </RequireAuth>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}