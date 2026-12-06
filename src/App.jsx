import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Equipment from "./pages/Equipment";
import Categories from "./pages/Categories";
import DashboardLayout from "./layouts/DashboardLayout";
import Schedules from "./pages/Schedules";
import DamageReports from "./pages/DamageReports";
import MaintenanceTasks from "./pages/MaintenanceTasks";
import MaintenanceHistory from "./pages/MaintenanceHistory";
import CostReports from "./pages/CostReports";
import Users from "./pages/Users";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      {/* Halaman Login */}
      <Route path="/login" element={<Login />} />

      {/* Semua halaman yang membutuhkan login */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/equipment" element={<Equipment />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/schedules" element={<Schedules />} />
          <Route path="/damage-reports" element={<DamageReports />} />
          <Route path="/tasks" element={<MaintenanceTasks />} />
          <Route path="/history" element={<MaintenanceHistory />} />

          {/* Khusus Admin */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/cost-reports" element={<CostReports />} />
            <Route path="/users" element={<Users />} />
          </Route>
        </Route>
      </Route>

      {/* Halaman tidak ditemukan */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
