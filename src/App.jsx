import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// LAYOUTS
import AdminLayout from "./layouts/AdminLayout";
import AgentLayout from "./layouts/AgentLayout";
import SupervisorLayout from "./layouts/SupervisorLayout";
import ManagerLayout from "./layouts/ManagerLayout";

// AUTH & GENERAL
import Login from "./pages/admin/auth/Login";
import ProtectedRoute from "./utils/ProtectedRoute";

// ADMIN PAGES
import AdminDashboard from "./pages/admin/Dashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminBranches from "./pages/admin/AdminBranches";
import AdminServices from "./pages/admin/AdminServices";
import AdminCounters from "./pages/admin/AdminCounters";
import AgentReport from "./pages/admin/AgentReport";
import WaitTrends from "./pages/admin/WaitTrends";

// AGENT PAGES
import AgentDashboard from "./pages/admin/agent/AgentDashboard";
import Performance from "./pages/admin/agent/Performance";

// SUPERVISOR PAGES
import SupervisorDashboard from "./pages/supervisor/SupervisorDashboard";
import AgentStatus from "./pages/supervisor/AgentStatus";
import CounterLoad from "./pages/supervisor/CounterLoad";
import QueueSettings from "./pages/supervisor/QueueSettings";
import SupervisorReports from "./pages/supervisor/Reports";

// MANAGER PAGES
import ManagerDashboard from "./pages/manager/Dashboard";
import AgentPerformance from "./pages/manager/AgentPerformance";
import AgentMonthlyPerformance from "./pages/manager/AgentMonthPerformance";

// CUSTOMER
import CustomerKiosk from "./pages/customer/CustomerKiosk";

// OPTIONAL
const Unauthorized = () => (
  <div className="h-screen flex items-center justify-center text-xl font-semibold">
    🚫 Unauthorized Access
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* DEFAULT */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/kiosk" element={<CustomerKiosk />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* ADMIN */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={[1]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="branches" element={<AdminBranches />} />
          <Route path="services" element={<AdminServices />} />
          <Route path="counters" element={<AdminCounters />} />
          <Route path="reports/agent" element={<AgentReport />} />
          <Route path="reports/wait-trend" element={<WaitTrends />} />
        </Route>

        {/* AGENT */}
        <Route
          path="/agent"
          element={
            <ProtectedRoute allowedRoles={[2]}>
              <AgentLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AgentDashboard />} />
          <Route path="performance" element={<Performance />} />
        </Route>

        {/* SUPERVISOR */}
        <Route
          path="/supervisor"
          element={
            <ProtectedRoute allowedRoles={[3]}>
              <SupervisorLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<SupervisorDashboard />} />
          <Route path="agents" element={<AgentStatus />} />
          <Route path="counters" element={<CounterLoad />} />
          <Route path="queue-settings" element={<QueueSettings />} />
          <Route path="reports" element={<SupervisorReports />} />
        </Route>

        {/* MANAGER */}
        <Route
          path="/manager"
          element={
            <ProtectedRoute allowedRoles={[4]}>
              <ManagerLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ManagerDashboard />} />
          <Route path="performance" element={<AgentPerformance />} />
          <Route path="agents/:agentId" element={<AgentMonthlyPerformance />} />
        </Route>

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
