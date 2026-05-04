import { useState } from "react";
import type { Staff } from "../types";
import { useData } from "../context/DataContext";

export default function StaffPage() {
  const { staff, issues, addStaff, updateStaff, deleteStaff, isLoading, error } = useData();
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingStaff, setUpdatingStaff] = useState<number | null>(null);
  const [deletingStaff, setDeletingStaff] = useState<number | null>(null);

  const handleAddStaff = async () => {
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      await addStaff({
        name: name.trim(),
        role: "Responder",
        contact: "N/A",
        available: true,
        taskHistory: []
      });
      setName("");
    } catch (err) {
      console.error('Error adding staff:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStaff = async (id: number, updates: Partial<Staff>) => {
    setUpdatingStaff(id);
    try {
      await updateStaff(id, updates);
    } catch (err) {
      console.error('Error updating staff:', err);
    } finally {
      setUpdatingStaff(null);
    }
  };

  const handleDeleteStaff = async (id: number) => {
    if (!confirm('Are you sure you want to delete this staff member?')) return;

    setDeletingStaff(id);
    try {
      await deleteStaff(id);
    } catch (err) {
      console.error('Error deleting staff:', err);
    } finally {
      setDeletingStaff(null);
    }
  };

  return (
  <div className="container py-4">
    <h1>Staff Management</h1>

    {error && <div className="error-message">{error}</div>}

    {/* ADD STAFF */}
    <div className="card mb-4">
      <div className="card-body">
        <h3 className="card-title">Add Staff</h3>

        <div className="mb-3">
          <label className="form-label">Name</label>
          <input className="form-control"
            placeholder="Name"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </div>

        <button className="btn btn-primary" onClick={handleAddStaff}>
          Add Staff
        </button>
      </div>
    </div>

    {/* STAFF LIST */}
    <div className="row g-3">
      {staff.map(s => (
        <div key={s.id} className="col-md-6 col-lg-4">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">{s.name}</h5>

              <p><b>Role:</b> {s.role}</p>
              <p><b>Available:</b> {s.available ? "Yes" : "No"}</p>

              <h6 className="mt-3">Tasks</h6>
              {issues.filter(i => i.assignedTo === s.id).map(i => (
                <p key={i.id} className="mb-1">
                  • {i.title} 
                  <span className={`badge ms-2 ${
                    i.status === 'Open' ? 'bg-danger' : 
                    i.status === 'In Progress' ? 'bg-success' : 
                    'bg-secondary'
                  }`}>
                    {i.status}
                  </span>
                </p>
              ))}

              <div className="d-flex gap-2 mt-3">
                <button className="btn btn-outline-secondary btn-sm"
                  onClick={() =>
                    handleUpdateStaff(s.id, { available: !s.available })
                  }>
                  Toggle Availability
                </button>

                <button className="btn btn-outline-danger btn-sm"
                  onClick={() => handleDeleteStaff(s.id)}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);
}