import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api, { getErrorMessage } from "../api";
import LogTable from "../components/LogTable";
import TaskTable from "../components/TaskTable";

const STATUS_COLORS = {
  overdue: "#d32f2f",
  due_soon: "#f57c00",
  upcoming: "#2e7d32",
  inactive: "#757575",
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("dashboard/")
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (!data) return <p>{error || "Loading..."}</p>;

  const statusData = Object.entries(data.by_status).map(([name, value]) => ({ name, value }));

  return (
    <div>
      <div className="kpis">
        <div className="kpi"><h2>{data.aircraft_count}</h2><p>Aircraft</p></div>
        <div className="kpi"><h2>{data.task_count}</h2><p>Tasks</p></div>
        <div className="kpi"><h2 style={{ color: STATUS_COLORS.overdue }}>{data.by_status.overdue}</h2><p>Overdue</p></div>
        <div className="kpi"><h2 style={{ color: STATUS_COLORS.due_soon }}>{data.by_status.due_soon}</h2><p>Due Soon</p></div>
      </div>

      <div className="charts">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Tasks by status</h3>
          <div style={{ height: 260 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={85} label>
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Tasks by category</h3>
          <div style={{ height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={data.by_category}>
                <XAxis dataKey="category" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#1f6feb" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Flight hours per aircraft</h3>
          <div style={{ height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={data.hours_per_aircraft}>
                <XAxis dataKey="registration" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="hours" fill="#0f2a43" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Needs attention</h3>
        <TaskTable tasks={data.attention} />
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Recent work</h3>
        <LogTable logs={data.recent_logs} />
      </div>
    </div>
  );
}