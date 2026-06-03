import { Card } from "../components/ui/card";
import { EstadoBadge } from "../components/camuchita/EstadoBadge";
import { DollarSign, Wallet, AlertCircle, ShoppingCart } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { useApp } from "../context/AppContext";
import { useCash } from "../context/CashContext";

export function DashboardPage() {
  const { ventasDelDia, productos, clientes } = useApp();
  const { cashSession } = useCash();
  const ventas = ventasDelDia();
  const totalVentasDia = ventas.reduce((sum, venta) => sum + venta.total, 0);
  const cuentasPorCobrarTotal = clientes.reduce((sum, cliente) => sum + (cliente.pending_balance ?? 0), 0);
  const productosStockBajo = productos.filter(
    (producto) => producto.stock_actual < producto.stock_minimo
  );
  const cajaSaldo = cashSession?.theoretical_amount ?? 0;
  const cajaEstado = cashSession?.status ?? 'CERRADA';

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-slate-600">Resumen de operaciones del día</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Ventas del día</p>
              <p className="text-2xl font-bold tabular-nums">S/ {totalVentasDia.toFixed(2)}</p>
              <p className="text-xs text-slate-500 mt-1">{ventas.length} ventas</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Caja actual</p>
              <p className="text-2xl font-bold tabular-nums">S/ {cajaSaldo.toFixed(2)}</p>
              <div className="mt-1">
                <EstadoBadge estado={cajaEstado} />
              </div>
            </div>
            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
              <Wallet className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Cuentas por cobrar</p>
              <p className="text-2xl font-bold tabular-nums text-red-600">
                S/ {cuentasPorCobrarTotal.toFixed(2)}
              </p>
              <p className="text-xs text-slate-500 mt-1">De {clientes.length} clientes</p>
            </div>
            <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
              <ShoppingCart className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Alertas de stock</p>
              <p className="text-2xl font-bold">{productosStockBajo.length}</p>
              <p className="text-xs text-slate-500 mt-1">Productos bajo mínimo</p>
            </div>
            <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-4">
          <h2 className="font-semibold mb-4">Últimas 5 ventas del día</h2>
          {ventas.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">No hay ventas registradas hoy</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ventas.slice(0, 5).map((venta) => (
                  <TableRow key={venta.id}>
                    <TableCell className="font-medium text-xs">{venta.id}</TableCell>
                    <TableCell>
                      <Badge status={venta.tipo === 'CONTADO' ? 'ACTIVO' : 'PENDIENTE'}>
                        {venta.tipo}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{venta.cliente_nombre || '-'}</TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      S/ {venta.total.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>

        <Card className="p-4">
          <h2 className="font-semibold mb-4">Productos con stock bajo mínimo</h2>
          {productosStockBajo.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">
              ✓ Todos los productos tienen stock adecuado
            </p>
          ) : (
            <div className="space-y-2">
              {productosStockBajo.map((producto) => (
                <div
                  key={producto.id}
                  className="flex items-center justify-between p-3 bg-amber-50 border border-amber-200 rounded-lg"
                >
                  <div>
                    <p className="text-sm font-medium">{producto.name}</p>
                    <p className="text-xs text-slate-600">Cód: {producto.code}</p>
                  </div>
                  <div className="text-right">
                    <Badge status="PENDIENTE" className="bg-amber-100 text-amber-800">
                      Stock: {producto.stock_actual}
                    </Badge>
                    <p className="text-xs text-slate-500 mt-1">
                      Mín: {producto.stock_minimo}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
