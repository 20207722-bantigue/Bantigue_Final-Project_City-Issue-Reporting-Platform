import { useState } from "react";
import type { Issue, Staff } from "../types";
import { useData } from "../context/DataContext";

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

export default function StaffPortal() {
  const { issues, staff, addStaff, updateStaff, deleteStaff, updateIssue, isLoading, error } = useData();
  const [activeTab, setActiveTab] = useState<"issues" | "staff">("issues");
  const [staffName, setStaffName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingStaff, setUpdatingStaff] = useState<number | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);

  // Handle add staff
  const handleAddStaff = async () => {
    if (!staffName.trim()) return;

    setIsSubmitting(true);
    try {
      await addStaff({
        name: staffName.trim(),
        role: "Responder",
        contact: "N/A",
        available: true,
        taskHistory: []
      });
      setStaffName("");
    } catch (err) {
      console.error('Error adding staff:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle update staff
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

  // Note: staff deletion is not available in the staff portal (admin-only)

  return (
    <div className="container py-4">
      <h1>Staff Portal</h1>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* TABS */}
      <ul className="nav nav-tabs mb-4" role="tablist">
        <li className="nav-item" role="presentation">
          <button
            className={`nav-link ${activeTab === "issues" ? "active" : ""}`}
            onClick={() => setActiveTab("issues")}
            type="button"
            role="tab"
          >
            Manage Issues
          </button>
        </li>
        <li className="nav-item" role="presentation">
          <button
            className={`nav-link ${activeTab === "staff" ? "active" : ""}`}
            onClick={() => setActiveTab("staff")}
            type="button"
            role="tab"
          >
            Manage Staff
          </button>
        </li>
      </ul>

      {isLoading ? (
        <div className="alert alert-info">Loading...</div>
      ) : (
        <>
          {/* ISSUES TAB */}
          {activeTab === "issues" && (
            <div>
              <h2 className="mb-4">Issue Management</h2>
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

                        {i.photo && <img src={i.photo} className="img-fluid mb-3" />}

                        {i.assignedTo && (
                          <p><b>Assigned Staff:</b> {staff.find(s => s.id === i.assignedTo)?.name || 'Unknown'}</p>
                        )}

                        {i.resolutionNotes && (
                          <div className="alert alert-info mb-3">
                            <b>Resolution Notes:</b>
                            <p className="mb-0">{i.resolutionNotes}</p>
                          </div>
                        )}

                        {/* ASSIGN STAFF */}
                        <div className="mb-3">
                          <label className="form-label">Assign Staff</label>
                          <select className="form-select"
                            value={i.assignedTo ?? ""}
                            onChange={e => {
                              const raw = e.target.value;
                              const assigned = raw ? Number(raw) : undefined;
                              updateIssue(i.id, {
                                assignedTo: assigned,
                                assignedDepartment: i.assignedDepartment || CATEGORY_TO_DEPARTMENT[i.category]
                              });
                            }}>
                            <option value="">Assign Staff</option>
                            {staff.filter(s => s.available).map(s => (
                              <option key={s.id} value={s.id}>{s.name}</option>
                            ))}
                          </select>
                        </div>

                        {/* STATUS */}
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

                        {/* ASSIGNED DEPARTMENT */}
                        <div className="mb-3">
                          <label className="form-label">Assigned Department</label>
                          <select className="form-select"
                            value={i.assignedDepartment || ""}
                            onChange={e =>
                              updateIssue(i.id, {
                                assignedDepartment: e.target.value
                              })
                            }>
                            <option value="">Select Department</option>
                            <option value="Public Works">Public Works</option>
                            <option value="Utilities">Utilities</option>
                            <option value="Transportation">Transportation</option>
                            <option value="Environmental Services">Environmental Services</option>
                            <option value="Public Safety">Public Safety</option>
                            <option value="Planning & Development">Planning & Development</option>
                            <option value="Other">Other</option>
                          </select>
                          <small className="text-muted">Auto-assigned based on category, can be overridden</small>
                        </div>

                        {/* RESOLUTION TIMELINE */}
                        <div className="mb-3">
                          <label className="form-label">Resolution Timeline</label>
                          <select className="form-select"
                            value={i.resolutionTimeline || ""}
                            onChange={e =>
                              updateIssue(i.id, {
                                resolutionTimeline: e.target.value
                              })
                            }>
                            <option value="">Select Timeline</option>
                            <option value="Immediate (1-2 days)">Immediate (1-2 days)</option>
                            <option value="Short-term (1 week)">Short-term (1 week)</option>
                            <option value="Medium-term (2-4 weeks)">Medium-term (2-4 weeks)</option>
                            <option value="Long-term (1-3 months)">Long-term (1-3 months)</option>
                            <option value="Extended (3+ months)">Extended (3+ months)</option>
                          </select>
                        </div>

                        {/* RESOLUTION NOTES */}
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

                        <div className="mt-2">
                          <button className="btn btn-sm btn-outline-primary" onClick={() => setSelectedIssue(i)}>
                            View Details
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STAFF TAB */}
          {activeTab === "staff" && (
            <div>
              <h2 className="mb-4">Staff Management</h2>

              {/* ADD STAFF */}
              <div className="card mb-4">
                <div className="card-body">
                  <h3 className="card-title">Add Staff</h3>

                  <div className="mb-3">
                    <label className="form-label">Name</label>
                    <input className="form-control"
                      placeholder="Name"
                      value={staffName}
                      onChange={e => setStaffName(e.target.value)}
                    />
                  </div>

                  <button className="btn btn-primary" onClick={handleAddStaff} disabled={isSubmitting}>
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
                        {issues.filter(i => i.assignedTo === s.id).length > 0 ? (
                          <div>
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
                          </div>
                        ) : (
                          <p className="text-muted">No assigned tasks</p>
                        )}

                        <div className="d-flex gap-2 mt-3">
                          <button className="btn btn-outline-secondary btn-sm"
                            onClick={() =>
                              handleUpdateStaff(s.id, { available: !s.available })
                            }
                            disabled={updatingStaff === s.id}
                          >
                            Toggle Availability
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      {/* Issue details modal */}
      {selectedIssue && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" style={{background: 'rgba(0,0,0,0.5)', zIndex: 1050}}>
          <div className="card" style={{maxWidth: 800, width: '95%'}}>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <h5 className="card-title">{selectedIssue.title}</h5>
                <button className="btn btn-sm btn-outline-secondary" onClick={() => setSelectedIssue(null)}>Close</button>
              </div>

              <p className="text-muted">{selectedIssue.category} — {selectedIssue.location}</p>
              <p>{selectedIssue.description}</p>

              <p><b>Status:</b> {selectedIssue.status}</p>
              {selectedIssue.assignedDepartment && <p><b>Department:</b> {selectedIssue.assignedDepartment}</p>}
              {selectedIssue.resolutionTimeline && <p><b>Timeline:</b> {selectedIssue.resolutionTimeline}</p>}
              {selectedIssue.assignedTo && <p><b>Assigned Staff:</b> {staff.find(s => s.id === selectedIssue.assignedTo)?.name || 'Unknown'}</p>}

              {selectedIssue.resolutionNotes && (
                <div className="alert alert-info">
                  <b>Resolution Notes:</b>
                  <p className="mb-0">{selectedIssue.resolutionNotes}</p>
                </div>
              )}

              {selectedIssue.photo && <img src={selectedIssue.photo} className="img-fluid mb-2" />}

              <div className="d-flex justify-content-end">
                <button className="btn btn-primary" onClick={() => setSelectedIssue(null)}>OK</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
