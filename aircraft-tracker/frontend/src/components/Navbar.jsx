import { NavLink, useNavigate } from "react-router-dom";
import { getRole, getUsername, isAdmin, logout } from "../auth";

export default function Navbar() {
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="navbar">
      <strong>✈ Aircraft Tracker</strong>
      <NavLink to="/" end>Dashboard</NavLink>
      <NavLink to="/aircraft">Aircraft</NavLink>
      <NavLink to="/tasks">Tasks</NavLink>
      <NavLink to="/logbook">Logbook</NavLink>
      <NavLink to="/reports">Reports</NavLink>
      {isAdmin() && <NavLink to="/users">Users</NavLink>}
      <span className="spacer" />
      <span>{getUsername()} ({getRole()})</span>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}