import { useState, useEffect } from "react";
import type { Issue } from "../types";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";

const CATEGORIES = [
  "Roads & Potholes",
  "Water & Drainage",
  "Street Lights",
  "Garbage & Waste",
  "Parks & Green Spaces",
  "Building & Infrastructure",
  "Traffic & Parking",
  "Noise & Pollution",
  "Other"
];

const CATEGORY_TO_DEPARTMENT: { [key: string]: string } = {
  "Roads & Potholes": "Public Works",
  "Water & Drainage": "Utilities",
  "Street Lights": "Public Works",
  "Garbage & Waste": "Environmental Services",
  "Parks & Green Spaces": "Public Works",
  "Building & Infrastructure": "Planning & Development",
  "Traffic & Parking": "Transportation",
  "Noise & Pollution": "Public Safety",
  "Other": "Other"
};

const RESOLUTION_NOTES: { [key: string]: string[] } = {
  "Roads & Potholes": [
    "Road repaired and resurfaced",
    "Pothole filled with asphalt",
    "Road markings repainted",
    "Temporary patch applied"
  ],
  "Water & Drainage": [
    "Drainage line cleared",
    "Water line repaired",
    "Drainage pipe replaced",
    "Blockage removed"
  ],
  "Street Lights": [
    "Light bulb replaced",
    "Fixture repaired",
    "Electrical connection fixed",
    "Scheduled for maintenance"
  ],
  "Garbage & Waste": [
    "Area cleaned and sanitized",
    "Waste collected and disposed",
    "Sweeping and cleaning completed",
    "Bins installed"
  ],
  "Parks & Green Spaces": [
    "Grass cut and maintained",
    "Trees trimmed",
    "Playground equipment repaired",
    "Garden cleaned up"
  ],
  "Building & Infrastructure": [
    "Building inspected",
    "Structure reinforced",
    "Repairs completed",
    "Referred to authorities"
  ],
  "Traffic & Parking": [
    "Traffic sign installed",
    "Parking space marked",
    "Traffic flow improved",
    "Signage repaired"
  ],
  "Noise & Pollution": [
    "Source identified and addressed",
    "Environmental survey completed",
    "Noise barriers installed",
    "Complaint logged"
  ],
  "Other": [
    "Issue investigated",
    "Resolved",
    "Pending further action",
    "Forwarded to relevant department"
  ]
};

// Spam keywords
const SPAM_KEYWORDS = [
  "click here", "buy now", "viagra", "casino", "lottery", "prize",
  "free money", "urgent", "act now", "limited time", "http", "www",
  "contact us", "limited offer", "click link"
];

// Utility functions for validation
const calculateSimilarity = (str1: string, str2: string): number => {
  const s1 = str1.toLowerCase();
  const s2 = str2.toLowerCase();
  const longer = s1.length > s2.length ? s1 : s2;
  const shorter = s1.length > s2.length ? s2 : s1;
  
  if (longer.length === 0) return 1.0;
  
  const editDistance = getEditDistance(longer, shorter);
  return (longer.length - editDistance) / longer.length;
};

const getEditDistance = (s1: string, s2: string): number => {
  const costs = [];
  for (let i = 0; i <= s1.length; i++) {
    let lastValue = i;
    for (let j = 0; j <= s2.length; j++) {
      if (i === 0) {
        costs[j] = j;
      } else if (j > 0) {
        let newValue = costs[j - 1];
        if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
          newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
        }
        costs[j - 1] = lastValue;
        lastValue = newValue;
      }
    }
    if (i > 0) costs[s2.length] = lastValue;
  }
  return costs[s2.length];
};

const isDuplicate = (issue: Issue, existingIssues: Issue[]): boolean => {
  return existingIssues.some(existing => {
    const titleSimilarity = calculateSimilarity(issue.title, existing.title);
    const locationMatch = issue.location.toLowerCase() === existing.location.toLowerCase();
    return titleSimilarity > 0.85 && locationMatch;
  });
};

const isSpam = (issue: Issue): boolean => {
  const content = `${issue.title} ${issue.description}`.toLowerCase();
  return SPAM_KEYWORDS.some(keyword => content.includes(keyword));
};

const isInvalid = (issue: Issue): boolean => {
  // Check if title is too short
  if (!issue.title || issue.title.trim().length < 3) return true;
  
  // Check if description is too short
  if (!issue.description || issue.description.trim().length < 5) return true;
  
  // Check if location is empty
  if (!issue.location || issue.location.trim().length === 0) return true;
  
  // Check if category is missing
  if (!issue.category) return true;
  
  return false;
};

export default function Issues() {
  const { issues, staff, addIssue, updateIssue, deleteIssue, isLoading, error } = useData();
  const [form, setForm] = useState<Partial<Omit<Issue, "id" | "status" | "createdAt">>>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [invalidReports, setInvalidReports] = useState<Array<{ id: number; reason: string }>>([]);
  const [showDeleteWarning, setShowDeleteWarning] = useState(false);

  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  // Automatically delete duplicate, spam, or invalid reports
  useEffect(() => {
    const detectInvalidReports = () => {
      const reportsToDelete: Array<{ id: number; reason: string }> = [];

      for (const issue of issues) {
        let reason = "";

        if (isInvalid(issue)) {
          reason = "Invalid (missing required fields)";
        } else if (isSpam(issue)) {
          reason = "Detected as spam";
        } else if (isDuplicate(issue, issues.filter(i => i.id !== issue.id))) {
          reason = "Duplicate report";
        }

        if (reason) {
          reportsToDelete.push({ id: issue.id, reason });
        }
      }

      if (reportsToDelete.length > 0) {
        setInvalidReports(reportsToDelete);
        setShowDeleteWarning(true);
      }
    };

    detectInvalidReports();
  }, [issues]);

  // Auto-delete invalid reports after showing warning
  useEffect(() => {
    if (showDeleteWarning && invalidReports.length > 0) {
      const timer = setTimeout(async () => {
        for (const report of invalidReports) {
          try {
            await deleteIssue(report.id);
            console.log(`Auto-deleted issue #${report.id}: ${report.reason}`);
          } catch (err) {
            console.error(`Error deleting issue #${report.id}:`, err);
          }
        }
        setInvalidReports([]);
        setShowDeleteWarning(false);
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [showDeleteWarning, invalidReports, deleteIssue]);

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
              <select className="form-select"
                value={form.category || ""}
                onChange={e => {
                  const category = e.target.value;
                  setForm({
                    ...form,
                    category,
                    assignedDepartment: category ? CATEGORY_TO_DEPARTMENT[category] : ""
                  });
                }}
              >
                <option value="">Select Category</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Location</label>
              <input className="form-control" placeholder="e.g., 123 Main Street, Downtown, Near City Hall"
                value={form.location || ""}
                onChange={e => setForm({...form, location: e.target.value})}
              />
            </div>

            {isAdmin && (
              <>
                <div className="mb-3">
                  <label className="form-label">Assigned Department</label>
                  <select className="form-select"
                    value={form.assignedDepartment || ""}
                    onChange={e => setForm({...form, assignedDepartment: e.target.value})}
                  >
                    <option value="">Select Department</option>
                    <option value="Public Works">Public Works</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Transportation">Transportation</option>
                    <option value="Environmental Services">Environmental Services</option>
                    <option value="Public Safety">Public Safety</option>
                    <option value="Planning & Development">Planning & Development</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Resolution Timeline</label>
                  <select className="form-select"
                    value={form.resolutionTimeline || ""}
                    onChange={e => setForm({...form, resolutionTimeline: e.target.value})}
                  >
                    <option value="">Select Timeline</option>
                    <option value="Immediate (1-2 days)">Immediate (1-2 days)</option>
                    <option value="Short-term (1 week)">Short-term (1 week)</option>
                    <option value="Medium-term (2-4 weeks)">Medium-term (2-4 weeks)</option>
                    <option value="Long-term (1-3 months)">Long-term (1-3 months)</option>
                    <option value="Extended (3+ months)">Extended (3+ months)</option>
                  </select>
                </div>
              </>
            )}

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
                  {i.assignedDepartment && <p><b>Department:</b> {i.assignedDepartment}</p>}
                  {i.resolutionTimeline && <p><b>Timeline:</b> {i.resolutionTimeline}</p>}
                  <p><b>Created:</b> {new Date(i.createdAt).toLocaleDateString()}</p>
                  {i.updatedAt && <p><b>Last Updated:</b> {new Date(i.updatedAt).toLocaleDateString()}</p>}

                  {i.assignedTo && (
                    <p><b>Assigned Staff:</b> {staff.find(s => s.id === i.assignedTo)?.name || 'Unknown'}</p>
                  )}

                  {i.resolutionNotes && (
                    <div className="alert alert-info mb-3">
                      <b>Resolution Notes:</b>
                      <p className="mb-0">{i.resolutionNotes}</p>
                    </div>
                  )}

                  <button className="btn btn-info btn-sm mb-3"
                    onClick={() => setSelectedIssue(i)}>
                    View Details
                  </button>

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
                          {staff.filter(s => s.available).map(s => (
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
                        <select className="form-select mb-2"
                          defaultValue=""
                          onChange={e => {
                            if (e.target.value) {
                              updateIssue(i.id, {
                                resolutionNotes: e.target.value
                              });
                            }
                          }}
                        >
                          <option value="">-- Select a template --</option>
                          {RESOLUTION_NOTES[i.category]?.map(note => (
                            <option key={note} value={note}>{note}</option>
                          ))}
                        </select>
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

    {/* DELETE WARNING MODAL */}
    {showDeleteWarning && invalidReports.length > 0 && (
      <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header bg-warning">
              <h5 className="modal-title">⚠️ Invalid Reports - Auto-Deleting</h5>
            </div>
            <div className="modal-body">
              <p className="mb-3"><strong>The following invalid, spam, or duplicate reports will be permanently deleted:</strong></p>
              <div className="list-group">
                {invalidReports.map(report => (
                  <div key={report.id} className="list-group-item">
                    <div className="d-flex w-100 justify-content-between">
                      <h6 className="mb-1">Report #{report.id}</h6>
                      <span className="badge bg-danger">{report.reason}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-center">
                <div className="spinner-border spinner-border-sm text-primary" role="status">
                  <span className="visually-hidden">Deleting...</span>
                </div>
                <p className="mt-2 text-muted">Deleting in 3 seconds...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    )}

    {/* DETAILS MODAL */}
    {selectedIssue && (
      <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <div className="modal-dialog modal-lg">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{selectedIssue.title}</h5>
              <button type="button" className="btn-close"
                onClick={() => setSelectedIssue(null)}></button>
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <h6>Description</h6>
                <p>{selectedIssue.description}</p>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <h6>Status</h6>
                  <p>{selectedIssue.status}</p>
                </div>
                <div className="col-md-6">
                  <h6>Category</h6>
                  <p>{selectedIssue.category}</p>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <h6>Location</h6>
                  <p>{selectedIssue.location}</p>
                </div>
                <div className="col-md-6">
                  <h6>Created Date</h6>
                  <p>{new Date(selectedIssue.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              {selectedIssue.updatedAt && (
                <div className="row mb-3">
                  <div className="col-md-6">
                    <h6>Last Updated</h6>
                    <p>{new Date(selectedIssue.updatedAt).toLocaleDateString()}</p>
                  </div>
                </div>
              )}

              {selectedIssue.assignedDepartment && (
                <div className="row mb-3">
                  <div className="col-md-6">
                    <h6>Department</h6>
                    <p>{selectedIssue.assignedDepartment}</p>
                  </div>
                </div>
              )}

              {selectedIssue.resolutionTimeline && (
                <div className="row mb-3">
                  <div className="col-md-6">
                    <h6>Resolution Timeline</h6>
                    <p>{selectedIssue.resolutionTimeline}</p>
                  </div>
                </div>
              )}

              {selectedIssue.assignedTo && (
                <div className="row mb-3">
                  <div className="col-md-6">
                    <h6>Assigned Staff</h6>
                    <p>{staff.find(s => s.id === selectedIssue.assignedTo)?.name || 'Unknown'}</p>
                  </div>
                </div>
              )}

              {selectedIssue.resolutionNotes && (
                <div className="mb-3">
                  <h6>Resolution Notes</h6>
                  <div className="alert alert-info">
                    <p className="mb-0">{selectedIssue.resolutionNotes}</p>
                  </div>
                </div>
              )}

              {selectedIssue.photo && (
                <div className="mb-3">
                  <h6>Photo</h6>
                  <img src={selectedIssue.photo} alt="Issue photo" className="img-fluid" style={{ maxHeight: '300px' }} />
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary"
                onClick={() => setSelectedIssue(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    )}
  </div>
);
}