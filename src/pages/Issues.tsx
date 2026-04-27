import { useState } from "react";
import type { Issue } from "../types";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";

export default function Issues() {
  const { issues, staff, addIssue, updateIssue, deleteIssue, isLoading, error } = useData();
  const [form, setForm] = useState<Partial<Omit<Issue, "id" | "status" | "createdAt">>>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const saveIssue = async () => {
    if (!form.title?.trim()) return;

    setIsSubmitting(true);
    try {
      if (editingId) {
        await updateIssue(editingId, form);
        setEditingId(null);
      } else {
        await addIssue(form as Omit<Issue, "id" | "status" | "createdAt">);
      }
      setForm({});
    } catch (err) {
      console.error('Error saving issue:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteIssue = async (id: number) => {
    if (!confirm('Are you sure you want to delete this issue?')) return;

    try {
      await deleteIssue(id);
    } catch (err) {
      console.error('Error deleting issue:', err);
    }
  };

  return (
  <div className="page">
    <h1>Issue Management</h1>

    {error && <div className="error-message">{error}</div>}

    {isLoading ? (
      <div className="loading">Loading...</div>
    ) : (
      <>
        {/* FORM */}
        <div className="card">
          <h3>{editingId ? "Edit Issue" : "Add Issue"}</h3>

          <div className="form-group">
            <input className="form-control" placeholder="Title"
              value={form.title || ""}
              onChange={e => setForm({...form, title: e.target.value})}
            />
          </div>

          <div className="form-group">
            <textarea className="form-control" placeholder="Description"
              value={form.description || ""}
              onChange={e => setForm({...form, description: e.target.value})}
            />
          </div>

          <div className="form-group">
            <input className="form-control" placeholder="Category"
              value={form.category || ""}
              onChange={e => setForm({...form, category: e.target.value})}
            />
          </div>

          <div className="form-group">
            <input className="form-control" placeholder="Location"
              value={form.location || ""}
              onChange={e => setForm({...form, location: e.target.value})}
            />
          </div>

          <div className="form-group">
            <input type="file" className="form-control"
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () =>
                    setForm({...form, photo: reader.result as string});
                  reader.readAsDataURL(file);
                }
              }}
            />
          </div>

          <div className="actions">
            <button className="btn btn-primary" onClick={saveIssue}>
              {editingId ? "Update" : "Save"}
            </button>

            {editingId && (
              <button className="btn btn-secondary"
                onClick={() => { setEditingId(null); setForm({}); }}>
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* LIST */}
        <div className="grid">
          {issues.map(i => (
            <div key={i.id} className="card">
              <h3>{i.title}</h3>
              <p>{i.description}</p>

              <p><b>Status:</b> {i.status}</p>
              <p><b>Category:</b> {i.category}</p>
              <p><b>Location:</b> {i.location}</p>

              {i.photo && <img src={i.photo} width="100%" />}

              {isAdmin && (
                <>
                  <div className="form-group">
                    <select className="form-control"
                      value={i.assignedTo || ""}
                      onChange={e =>
                        updateIssue(i.id, {
                          assignedTo: Number(e.target.value)
                        })
                      }>
                      <option value="">Assign Staff</option>
                      {staff.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <select className="form-control"
                      value={i.status}
                      onChange={e =>
                        updateIssue(i.id, {
                          status: e.target.value as any
                        })
                      }>
                      <option>Open</option>
                      <option>In Progress</option>
                      <option>Resolved</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <textarea className="form-control"
                      placeholder="Resolution Notes"
                      value={i.resolutionNotes || ""}
                      onChange={e =>
                        updateIssue(i.id, {
                          resolutionNotes: e.target.value
                        })
                      }
                    />
                  </div>
                </>
              )}

              <div className="actions">
                {isAdmin && (
                  <button className="btn btn-secondary"
                    onClick={() => { setEditingId(i.id); setForm(i); }}>
                    Edit
                  </button>
                )}

                {isAdmin && (
                  <button className="btn btn-danger"
                    onClick={() => handleDeleteIssue(i.id)}>
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </>
    )}
  </div>
);
}