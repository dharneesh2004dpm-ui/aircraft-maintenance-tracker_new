import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api";
import { canEdit } from "../auth";
import CompleteModal from "../components/CompleteModal";
import TaskTable from "../components/TaskTable";

const EMPTY_FORM = {
  aircraft: "",
  title: "",
  category: "inspection",
  interval_type: "hours",
  interval_days: "",
  interval_hours: "",
  next_due_date: "",
  next_due_hours: "",
  is_recurring: true,
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [aircraftList, setAircraftList] = useState([]);
  const [status, setStatus] = useState("");
  const [aircraftFilter, setAircraftFilter] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [completing, setCompleting] = useState(null);
  const [error, setError] = useState("");

  async function loadTasks() {
    try {
      const res = await api.get("tasks/", {
        params: { status, aircraft: aircraftFilter, search },
      });
      setTasks(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    loadTasks();
  }, [status, aircraftFilter, search]);

  useEffect(() => {
    api.get("aircraft/").then((res) => setAircraftList(res.data));
  }, []);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  async function handleAdd(e) {
    e.preventDefault();
    setError("");
    // empty text boxes-a null-a maathurom (Django-ku empty string venaam)
    const payload = {};
    for (const key in form) {
      payload[key] = form[key] === "" ? null : form[key];
    }
    try {
      await api.post("tasks/", payload);
      setForm(EMPTY_FORM);
      setShowForm(false);
      loadTasks();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  const needsDays = form.interval_type === "calendar" || form.interval_type === "both";
  const needsHours = form.interval_type === "hours" || form.interval_type === "both";

  return (
    <div>
      <div className="card">
        <div className="row">
          <h2 style={{ margin: 0 }}>Maintenance Tasks</h2>
          <span style={{ flex: 1 }} />
          {canEdit() && (
            <button onClick={() => setShowForm(!showForm)}>{showForm ? "Cancel" : "+ Add Task"}</button>
          )}
        </div>

        <div className="row">
          <input placeholder="Search task / aircraft" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All status</option>
            <option value="overdue">Overdue</option>
            <option value="due_soon">Due Soon</option>
            <option value="upcoming">Upcoming</option>
            <option value="inactive">Inactive</option>
          </select>
          <select value={aircraftFilter} onChange={(e) => setAircraftFilter(e.target.value)}>
            <option value="">All aircraft</option>
            {aircraftList.map((a) => (
              <option key={a.id} value={a.id}>{a.registration}</option>
            ))}
          </select>
        </div>

        {error && <p className="error">{error}</p>}

        {showForm && (
          <form onSubmit={handleAdd}>
            <div className="row">
              <select name="aircraft" value={form.aircraft} onChange={handleChange} required>
                <option value="">Select aircraft</option>
                {aircraftList.map((a) => (
                  <option key={a.id} value={a.id}>{a.registration}</option>
                ))}
              </select>
              <input name="title" placeholder="Task title (Engine oil change)" value={form.title} onChange={handleChange} required />
              <select name="category" value={form.category} onChange={handleChange}>
                <option value="inspection">Inspection</option>
                <option value="lubrication">Lubrication</option>
                <option value="replacement">Replacement</option>
                <option value="overhaul">Overhaul</option>
                <option value="other">Other</option>
              </select>
              <select name="interval_type" value={form.interval_type} onChange={handleChange}>
                <option value="hours">Every X flight hours</option>
                <option value="calendar">Every X days</option>
                <option value="both">Both (whichever first)</option>
              </select>
            </div>
            <div className="row">
              {needsDays && (
                <>
                  <input name="interval_days" type="number" min="1" placeholder="Every (days)" value={form.interval_days} onChange={handleChange} />
                  <label>First due date: <input name="next_due_date" type="date" value={form.next_due_date} onChange={handleChange} /></label>
                </>
              )}
              {needsHours && (
                <>
                  <input name="interval_hours" type="number" step="0.1" min="0.1" placeholder="Every (hours)" value={form.interval_hours} onChange={handleChange} />
                  <input name="next_due_hours" type="number" step="0.1" placeholder="First due at (hours)" value={form.next_due_hours} onChange={handleChange} />
                </>
              )}
              <label>
                <input name="is_recurring" type="checkbox" checked={form.is_recurring} onChange={handleChange} /> Recurring
              </label>
              <button type="submit">Save Task</button>
            </div>
          </form>
        )}
      </div>

      <div className="card">
        <TaskTable tasks={tasks} onComplete={(task) => setCompleting(task)} />
      </div>

      {completing && (
        <CompleteModal
          task={completing}
          onClose={() => setCompleting(null)}
          onDone={() => {
            setCompleting(null);
            loadTasks();
          }}
        />
      )}
    </div>
  );
}