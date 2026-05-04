import { useData } from "../context/DataContext";

export default function Dashboard() {
  const { issues } = useData();

  const open = issues.filter(i => i.status === "Open").length;
  const progress = issues.filter(i => i.status === "In Progress").length;
  const resolved = issues.filter(i => i.status === "Resolved").length;

  return (
    <div className="container py-4">
      <h1 className="mb-4">Dashboard</h1>

      <div className="row g-4">
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title">Total Issues</h5>
              <p className="display-4 fw-bold text-primary">{issues.length}</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title">Open</h5>
              <p className="display-4 fw-bold text-danger">{open}</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title">In Progress</h5>
              <p className="display-4 fw-bold text-warning">{progress}</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center">
            <div className="card-body">
              <h5 className="card-title">Resolved</h5>
              <p className="display-4 fw-bold text-success">{resolved}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}