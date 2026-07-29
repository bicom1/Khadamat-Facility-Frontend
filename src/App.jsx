import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import StudentForm from "./pages/StudentForm";
import ResubmitForm from "./pages/ResubmitForm";
import UniversityDashboard from "./pages/UniversityDashboard";
import OperationsDashboard from "./pages/OperationsDashboard";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";

const roleToPath = {
  university_admin: "/university",
  ops: "/operations",
  super_admin: "/admin"
};

const RootRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={roleToPath[user.role] || "/login"} replace />;
};

function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<Login />} />

      {/* Public student-facing routes */}
      <Route path="/submit/:token" element={<StudentForm />} />
      <Route path="/resubmit/:resubmitToken" element={<ResubmitForm />} />

      {/* Authenticated dashboards */}
      <Route
        path="/university"
        element={
          <ProtectedRoute allowedRoles={["university_admin"]}>
            <UniversityDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/operations"
        element={
          <ProtectedRoute allowedRoles={["ops", "super_admin"]}>
            <OperationsDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["super_admin"]}>
            <SuperAdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<div className="p-8">404 - Page not found</div>} />
    </Routes>
  );
}

export default App;
