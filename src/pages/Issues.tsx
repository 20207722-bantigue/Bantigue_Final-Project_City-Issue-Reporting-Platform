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
  <div className="container py-4">
    <h1>Issue Management</h1>

    {error && <div className="error-message">{error}</div>}

    {isLoading ? (
      <div className="loading">Loading...</div>
    ) : (
      <>
        {/* FORM */}
        <div className="card mb-4">
          <div className="card-body">
            <h3 className="card-title">{editingId ? "Edit Issue" : "Add Issue"}</h3>

            <div className="mb-3">
              <label className="form-label">Title</label>
              <input className="form-control" placeholder="Title"
                value={form.title || ""}
                onChange={e => setForm({...form, title: e.target.value})}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea className="form-control" placeholder="Description"
                value={form.description || ""}
                onChange={e => setForm({...form, description: e.target.value})}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Category</label>
              <input className="form-control" placeholder="Category"
                value={form.category || ""}
                onChange={e => setForm({...form, category: e.target.value})}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Location</label>
              <input className="form-control" placeholder="Location"
                value={form.location || ""}
                onChange={e => setForm({...form, location: e.target.value})}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Photo</label>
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

            <div className="d-flex gap-2">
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
        </div>

        {/* LIST */}
        <div className="row g-3">
          {issues.map(i => (
            <div key={i.id} className="col-md-6 col-lg-4">
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title">{i.title}</h5>
                  <p className="card-text">{i.description}</p>

                  <p><b>Status:</b> {i.status}</p>
                  <p><b>Category:</b> {i.category}</p>
                  <p><b>Location:</b> {i.location}</p>

                  {i.photo && <img src={i.photo} className="img-fluid mb-3" />}

                  {isAdmin && (
                    <>
                      <div className="mb-3">
                        <label className="form-label">Assign Staff</label>
                        <select className="form-select"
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

                      <div className="mb-3">
                        <label className="form-label">Status</label>
                        <select className="form-select"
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

                      <div className="mb-3">
                        <label className="form-label">Resolution Notes</label>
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

                      <div className="d-flex gap-2">
                        <button className="btn btn-outline-primary btn-sm"
                          onClick={() => { setEditingId(i.id); setForm(i); }}>
                          Edit
                        </button>

                        <button className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDeleteIssue(i.id)}>
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </>
    )}
  </div>
);
}