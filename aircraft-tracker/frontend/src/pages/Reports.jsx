import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api";
import TaskTable from "../components/TaskTable";

export default function Reports() {
  const [tasks, setTasks] = useState([]);
  const [aircraftList, setAircraftList] = useState([]);
  const [aircraft, setAircraft] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("aircraft/").then((res) => setAircraftList(res.data));
  }, []);

  useEffect(() => {
    api
      .get("tasks/", { params: { aircraft, status } })
      .then((res) => setTasks(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [aircraft, status]);

  async function downloadCsv() {
    try {
      const res = await api.get("reports/tasks.csv", {
        params: { aircraft, status },
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = "maintenance_report.csv";
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>Maintenance Report</h2>
      <div className="row no-print">
        <select value={aircraft} onChange={(e) => setAircraft(e.target.value)}>
          <option value="">All aircraft</option>
          {aircraftList.map((a) => (
            <option key={a.id} value={a.id}>{a.registration}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All status</option>
          <option value="overdue">Overdue</option>
          <option value="due_soon">Due Soon</option>
          <option value="upcoming">Upcoming</option>
          <option value="inactive">Inactive</option>
        </select>
        <button onClick={downloadCsv}>Download CSV</button>
        <button className="secondary" onClick={() => window.print()}>Print / Save as PDF</button>
      </div>
      {error && <p className="error">{error}</p>}
      <p>Generated on {new Date().toLocaleDateString()}</p>
      <TaskTable tasks={tasks} />
    </div>
  );
}