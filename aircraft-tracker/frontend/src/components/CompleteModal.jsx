import { useState } from "react";
import api, { getErrorMessage } from "../api";

export default function CompleteModal({ task, onClose, onDone }) {
  const today = new Date().toISOString().slice(0, 10);
  const [performedOn, setPerformedOn] = useState(today);
  const [hours, setHours] = useState(task.aircraft_hours);
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post(`tasks/${task.id}/complete/`, {
        performed_on: performedOn,
        hours_at_completion: hours,
        remarks,
      });
      onDone();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="modal-bg">
      <div className="modal">
        <h3>Complete: {task.title}</h3>
        <p>Aircraft: {task.aircraft_registration} (now {task.aircraft_hours} h)</p>
        <form onSubmit={handleSubmit}>
          <div>
            <label>Date done: </label>
            <input type="date" value={performedOn} max={today} onChange={(e) => setPerformedOn(e.target.value)} required />
          </div>
          <div>
            <label>Hours at completion: </label>
            <input type="number" step="0.1" value={hours} onChange={(e) => setHours(e.target.value)} required />
          </div>
          <div>
            <textarea placeholder="Remarks" rows="3" style={{ width: "100%" }} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
          </div>
          {error && <p className="error">{error}</p>}
          <button type="submit">Save</button>{" "}
          <button type="button" className="secondary" onClick={onClose}>Cancel</button>
        </form>
      </div>
    </div>
  );
}