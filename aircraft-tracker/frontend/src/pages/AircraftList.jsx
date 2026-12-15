import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api";
import { canEdit, isAdmin } from "../auth";

const EMPTY_FORM = { registration: "", name: "", aircraft_type: "", total_flight_hours: "0" };

export default function AircraftList() {
  const [aircraft, setAircraft] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  async function loadAircraft() {
    try {
      const res = await api.get("aircraft/", { params: { search } });
      setAircraft(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  // page load aagum bodhu, search maarum bodhu list-a thirumba edukkum
  useEffect(() => {
    loadAircraft();
  }, [search]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleAdd(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post("aircraft/", form);
      setForm(EMPTY_FORM);
      setShowForm(false);
      loadAircraft();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this aircraft and all its tasks?")) return;
    try {
      await api.delete(`aircraft/${id}/`);
      loadAircraft();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div>
      <div className="card">
        <div className="row">
          <h2 style={{ margin: 0 }}>Aircraft</h2>
          <span style={{ flex: 1 }} />
          <input
            placeholder="Search registration / name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {canEdit() && (
            <button onClick={() => setShowForm(!showForm)}>
              {showForm ? "Cancel" : "+ Add Aircraft"}
            </button>
          )}
        </div>

        {error && <p className="error">{error}</p>}

        {showForm && (
          <form onSubmit={handleAdd} className="row">
            <input name="registration" placeholder="Registration (VT-ABC)" value={form.registration} onChange={handleChange} required />
            <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
            <input name="aircraft_type" placeholder="Type (Cessna 172)" value={form.aircraft_type} onChange={handleChange} required />
            <input name="total_flight_hours" type="number" step="0.1" min="0" placeholder="Current hours" value={form.total_flight_hours} onChange={handleChange} required />
            <button type="submit">Save</button>
          </form>
        )}
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Registration</th>
              <th>Name</th>
              <th>Type</th>
              <th>Flight hours</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {aircraft.map((a) => (
              <tr key={a.id}>
                <td><Link className="link-btn" to={`/aircraft/${a.id}`}>{a.registration}</Link></td>
                <td>{a.name}</td>
                <td>{a.aircraft_type}</td>
                <td>{a.total_flight_hours}</td>
                <td>{a.status}</td>
                <td>
                  {isAdmin() && (
                    <button className="danger" onClick={() => handleDelete(a.id)}>Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {aircraft.length === 0 && <p>No aircraft found.</p>}
      </div>
    </div>
  );
}