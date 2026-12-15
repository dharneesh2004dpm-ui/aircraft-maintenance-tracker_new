import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../api";
import { canEdit } from "../auth";
import CompleteModal from "../components/CompleteModal";
import LogTable from "../components/LogTable";
import TaskTable from "../components/TaskTable";

export default function AircraftDetail() {
  const { id } = useParams();
  const [aircraft, setAircraft] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);
  const [hours, setHours] = useState("");
  const [completing, setCompleting] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadAll() {
    try {
      const [a, t, l] = await Promise.all([
        api.get(`aircraft/${id}/`),
        api.get("tasks/", { params: { aircraft: id } }),
        api.get("logs/", { params: { aircraft: id } }),
      ]);
      setAircraft(a.data);
      setTasks(t.data);
      setLogs(l.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    loadAll();
  }, [id]);

  async function handleAddHours(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await api.post(`aircraft/${id}/add-hours/`, { hours_added: hours });
      setHours("");
      setMessage("Flight hours updated.");
      loadAll();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  if (!aircraft) return <p>{error || "Loading..."}</p>;

  return (
    <div>
      <p><Link className="link-btn" to="/aircraft">← Back to aircraft</Link></p>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>{aircraft.registration} - {aircraft.name}</h2>
        <p>Type: {aircraft.aircraft_type} | Status: {aircraft.status}</p>
        <h3>Total flight hours: {aircraft.total_flight_hours}</h3>

        {canEdit() && (
          <form onSubmit={handleAddHours} className="row">
            <input type="number" step="0.1" min="0.1" placeholder="Hours flown" value={hours} onChange={(e) => setHours(e.target.value)} required />
            <button type="submit">Add flight hours</button>
          </form>
        )}
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Maintenance tasks</h3>
        <TaskTable tasks={tasks} onComplete={(task) => setCompleting(task)} />
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Logbook</h3>
        <LogTable logs={logs} />
      </div>

      {completing && (
        <CompleteModal
          task={completing}
          onClose={() => setCompleting(null)}
          onDone={() => {
            setCompleting(null);
            loadAll();
          }}
        />
      )}
    </div>
  );
}