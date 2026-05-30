import { AlertTriangle, TrendingUp, Users, DollarSign, Package } from "lucide-react";
import { Badge } from "../components/ui/badge";

const mockSales = [
  { id: "V001", time: "14:35", customer: "Contado", amount: 45.50, type: "CONTADO" },
  { id: "V002", time: "14:22", customer: "Juan Pérez", amount: 120.00, type: "FIADO" },
  { id: "V003", time: "14:10", customer: "Contado", amount: 33.20, type: "CONTADO" },
  { id: "V004", time: "13:55", customer: "María García", amount: 85.50, type: "FIADO" },
  { id: "V005", time: "13:40", customer: "Contado", amount: 67.80, type: "CONTADO" },
];

const lowStockProducts = [
  { name: "Arroz Costeño 1kg", stock: 5, minStock: 20 },
  { name: "Aceite Primor 1L", stock: 8, minStock: 15 },
  { name: "Azúcar Rubia 1kg", stock: 12, minStock: 25 },
  { name: "Leche Gloria 400g", stock: 6, minStock: 30 },
];

export function DashboardPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-600 mt-1">Resumen de operaciones del día</p>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-600">Ventas del día</p>
              <p className="text-2xl font-semibold text-slate-900 mt-1">S/ 352.00</p>
              <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                <TrendingUp className="size-3" />
                +12% vs ayer
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="size-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-600">Caja actual</p>
              <p className="text-2xl font-semibold text-slate-900 mt-1">S/ 1,245.50</p>
              <Badge status="ABIERTA" />
            </div>
            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
              <DollarSign className="size-6 text-emerald-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-600">Cuentas por cobrar</p>
              <p className="text-2xl font-semibold text-slate-900 mt-1">S/ 2,890.00</p>
              <p className="text-xs text-slate-500 mt-1">15 clientes</p>
            </div>
            <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
              <Users className="size-6 text-amber-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-600">Alertas de stock</p>
              <p className="text-2xl font-semibold text-slate-900 mt-1">{lowStockProducts.length}</p>
              <Badge status="PENDIENTE">Requiere atención</Badge>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <Package className="size-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Últimas ventas */}
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h3 className="font-semibold text-slate-900 mb-4">Últimas ventas del día</h3>
          <div className="space-y-2">
            {mockSales.map((sale) => (
              <div key={sale.id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <div>
                  <div className="text-sm font-medium text-slate-900">{sale.id}</div>
                  <div className="text-xs text-slate-500">{sale.time} • {sale.customer}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-slate-900">S/ {sale.amount.toFixed(2)}</div>
                  <Badge status={sale.type === "CONTADO" ? "ACTIVO" : "PENDIENTE"}>
                    {sale.type}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Productos con stock bajo */}
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <AlertTriangle className="size-5 text-amber-500" />
            Productos con stock bajo
          </h3>
          <div className="space-y-3">
            {lowStockProducts.map((product, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-200">
                <div>
                  <div className="text-sm font-medium text-slate-900">{product.name}</div>
                  <div className="text-xs text-slate-600 mt-1">
                    Mínimo requerido: {product.minStock} unidades
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-semibold text-amber-800">{product.stock}</div>
                  <div className="text-xs text-amber-600">en stock</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
