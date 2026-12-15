import { Link } from "react-router-dom";
import { canEdit } from "../auth";
import StatusBadge from "./StatusBadge";

function intervalText(task) {
  const parts = [];
  if (task.interval_days) parts.push(`${task.interval_days} days`);
  if (task.interval_hours) parts.push(`${task.interval_hours} h`);
  return parts.join(" / ") || "-";
}

function dueText(task) {
  const parts = [];
  if (task.next_due_date) parts.push(task.next_due_date);
  if (task.next_due_hours) parts.push(`${task.next_due_hours} h`);
  return parts.join(" / ") || "-";
}

// onComplete kuduthaa mattum "Complete" button kaattum
export default function TaskTable({ tasks, onComplete }) {
  if (tasks.length === 0) return <p>No tasks found.</p>;

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Aircraft</th>
            <th>Task</th>
            <th>Every</th>
            <th>Next due</th>
            <th>Status</th>
            {onComplete && <th></th>}
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id}>
              <td>
                <Link className="link-btn" to={`/aircraft/${task.aircraft}`}>
                  {task.aircraft_registration}
                </Link>
              </td>
              <td>{task.title}</td>
              <td>{intervalText(task)}</td>
              <td>{dueText(task)}</td>
              <td><StatusBadge status={task.status} /></td>
              {onComplete && (
                <td>
                  {canEdit() && task.is_active && (
                    <button onClick={() => onComplete(task)}>Complete</button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}