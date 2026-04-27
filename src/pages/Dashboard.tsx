import { useData } from "../context/DataContext";

export default function Dashboard() {
  const { issues } = useData();

  const open = issues.filter(i => i.status === "Open").length;
  const progress = issues.filter(i => i.status === "In Progress").length;
  const resolved = issues.filter(i => i.status === "Resolved").length;

  return (
    <div className="page">
      <h1>Dashboard</h1>

      <div className="stats">
        <div className="stat">
          <h3>Total Issues</h3>
          <p>{issues.length}</p>
        </div>

        <div className="stat">
          <h3>Open</h3>
          <p>{open}</p>
        </div>

        <div className="stat">
          <h3>In Progress</h3>
          <p>{progress}</p>
        </div>

        <div className="stat">
          <h3>Resolved</h3>
          <p>{resolved}</p>
        </div>
      </div>
    </div>
  );
}