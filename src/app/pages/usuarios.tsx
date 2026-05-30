/**
 * Página de Gestión de Usuarios (Solo ADMIN)
 */

import { Users } from 'lucide-react';
import { Card } from '../components/ui/card';

export function UsuariosPage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Gestión de Usuarios</h1>
        <p className="text-sm text-slate-600">Administra los usuarios del sistema</p>
      </div>

      <Card className="p-12 text-center">
        <Users className="w-16 h-16 mx-auto mb-4 text-slate-300" />
        <h3 className="text-lg font-medium text-slate-700 mb-2">Módulo en construcción</h3>
        <p className="text-sm text-slate-500">
          La gestión de usuarios estará disponible próximamente
        </p>
      </Card>
    </div>
  );
}
