import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useStore';

export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
