/**
 * AdminRoute - Guard para rutas exclusivas de ADMIN
 *
 * Bloquea el acceso a usuarios con rol 'USER' y redirige al dashboard
 */

import { Navigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { ProtectedRoute } from './ProtectedRoute';

interface AdminRouteProps {
  children: React.ReactNode;
}

export function AdminRoute({ children }: AdminRouteProps) {
  const { isAdmin } = useAuth();

  return (
    <ProtectedRoute>
      {isAdmin ? (
        <>{children}</>
      ) : (
        <Navigate to="/dashboard" replace />
      )}
    </ProtectedRoute>
  );
}
