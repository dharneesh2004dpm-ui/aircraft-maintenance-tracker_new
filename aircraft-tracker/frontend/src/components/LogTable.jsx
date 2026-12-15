export default function LogTable({ logs }) {
  if (logs.length === 0) return <p>No log entries yet.</p>;

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Aircraft</th>
            <th>Task</th>
            <th>Hours</th>
            <th>By</th>
            <th>Remarks</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id}>
              <td>{log.performed_on}</td>
              <td>{log.aircraft_registration}</td>
              <td>{log.task_title}</td>
              <td>{log.hours_at_completion}</td>
              <td>{log.performed_by_name}</td>
              <td style={{ whiteSpace: "normal" }}>{log.remarks}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}