const LABELS = {
  overdue: "Overdue",
  due_soon: "Due Soon",
  upcoming: "Upcoming",
  inactive: "Inactive",
};

export default function StatusBadge({ status }) {
  return <span className={`badge ${status}`}>{LABELS[status] || status}</span>;
}