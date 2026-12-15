import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import AircraftList from "./pages/AircraftList";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import AircraftDetail from "./pages/AircraftDetail";
import Logbook from "./pages/Logbook";
import Tasks from "./pages/Tasks";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/aircraft" element={<AircraftList />} />
          <Route path="/aircraft/:id" element={<AircraftDetail />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/logbook" element={<Logbook />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}