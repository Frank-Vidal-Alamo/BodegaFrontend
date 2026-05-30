/**
 * CashRoute - Guard para rutas que requieren caja abierta
 *
 * Verifica que el cajero tenga una caja abierta antes de permitir
 * el acceso al módulo de ventas. Si no hay caja abierta, redirige
 * a la pantalla de apertura de caja.
 */

import { Navigate } from 'react-router';
import { useCash } from '../../context/CashContext';
import { ProtectedRoute } from './ProtectedRoute';

interface CashRouteProps {
  children: React.ReactNode;
}

export function CashRoute({ children }: CashRouteProps) {
  const { hasCashOpen, isLoading } = useCash();

  return (
    <ProtectedRoute>
      {isLoading ? (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-slate-600">Verificando caja...</div>
        </div>
      ) : hasCashOpen ? (
        <>{children}</>
      ) : (
        <Navigate to="/caja/apertura" replace />
      )}
    </ProtectedRoute>
  );
}
