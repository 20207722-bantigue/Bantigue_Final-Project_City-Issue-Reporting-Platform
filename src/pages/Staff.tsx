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
  <div className="page">
    <h1>Staff Management</h1>

    {error && <div className="error-message">{error}</div>}

    {/* ADD STAFF */}
    <div className="card">
      <h3>Add Staff</h3>

      <div className="form-group">
        <input className="form-control"
          placeholder="Name"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </div>

      <div className="actions">
        <button className="btn btn-primary" onClick={handleAddStaff}>
          Add Staff
        </button>
      </div>
    </div>

    {/* STAFF LIST */}
    <div className="grid">
      {staff.map(s => (
        <div key={s.id} className="card">
          <h3>{s.name}</h3>

          <p><b>Role:</b> {s.role}</p>
          <p><b>Available:</b> {s.available ? "Yes" : "No"}</p>

          <h4>Tasks</h4>
          {issues.filter(i => i.assignedTo === s.id).map(i => (
            <p key={i.id}>• {i.title} ({i.status})</p>
          ))}

          <div className="actions">
            <button className="btn btn-secondary"
              onClick={() =>
                handleUpdateStaff(s.id, { available: !s.available })
              }>
              Toggle Availability
            </button>

            <button className="btn btn-danger"
              onClick={() => handleDeleteStaff(s.id)}>
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);
}