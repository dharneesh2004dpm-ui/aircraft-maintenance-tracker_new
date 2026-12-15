import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api";
import LogTable from "../components/LogTable";

export default function Logbook() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("logs/", { params: { search } })
      .then((res) => setLogs(res.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [search]);

  return (
    <div className="card">
      <div className="row">
        <h2 style={{ margin: 0 }}>Logbook</h2>
        <span style={{ flex: 1 }} />
        <input placeholder="Search task / remarks / aircraft" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {error && <p className="error">{error}</p>}
      <LogTable logs={logs} />
    </div>
  );
}