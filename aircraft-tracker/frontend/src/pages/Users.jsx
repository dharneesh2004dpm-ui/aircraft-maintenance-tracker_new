import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  async function loadUsers() {
    try {
      const res = await api.get("users/");
      setUsers(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function changeRole(id, role) {
    try {
      await api.patch(`users/${id}/`, { role });
      loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>Users</h2>
      <p>New users: Django admin-la add pannunga. Inga role maathalaam.</p>
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr><th>Username</th><th>Email</th><th>Role</th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.username}</td>
              <td>{u.email}</td>
              <td>
                <select value={u.role} onChange={(e) => changeRole(u.id, e.target.value)}>
                  <option value="admin">admin</option>
                  <option value="engineer">engineer</option>
                  <option value="viewer">viewer</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}