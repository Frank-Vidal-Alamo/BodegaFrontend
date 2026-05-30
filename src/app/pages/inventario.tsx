/**
 * Página de Movimientos de Inventario (Solo ADMIN)
 */

import { Package } from 'lucide-react';
import { Card } from '../components/ui/card';

export function InventarioPage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Movimientos de Inventario (Kardex)</h1>
        <p className="text-sm text-slate-600">Historial de entradas, salidas y ajustes de stock</p>
      </div>

      <Card className="p-12 text-center">
        <Package className="w-16 h-16 mx-auto mb-4 text-slate-300" />
        <h3 className="text-lg font-medium text-slate-700 mb-2">Módulo en construcción</h3>
        <p className="text-sm text-slate-500">
          El kardex de inventario estará disponible próximamente
        </p>
      </Card>
    </div>
  );
}
