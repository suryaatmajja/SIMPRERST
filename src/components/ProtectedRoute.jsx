import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { LoaderCircle } from "lucide-react";

function ProtectedRoute({ allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth();

  // Menunggu proses pemeriksaan sesi
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoaderCircle className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // Jika belum login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Jika role tidak memiliki izin
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
