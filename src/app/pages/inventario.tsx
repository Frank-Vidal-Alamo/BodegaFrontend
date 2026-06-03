/**
 * Página de Movimientos de Inventario (Solo ADMIN)
 */

import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { apiService } from '../services/api.service';
import { InventoryMovement, Product } from '../types';
import { toast } from 'sonner';

export function InventarioPage() {
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [stockEntry, setStockEntry] = useState({
    productId: 0,
    quantity: 0,
    reason: '',
  });

  useEffect(() => {
    const loadMovements = async () => {
      setIsLoading(true);
      try {
        const [result, productsResult] = await Promise.all([
          apiService.getInventoryMovements(),
          apiService.getProducts(),
        ]);
        setMovements(result);
        setProducts(productsResult);
      } catch (error) {
        toast.error('No se pudieron cargar los datos de inventario.');
      } finally {
        setIsLoading(false);
      }
    };

    loadMovements();
  }, []);

  const filteredMovements = useMemo(
    () => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return movements;
      return movements.filter((movement) =>
        String(movement.id).includes(q) ||
        String(movement.producto_id).includes(q) ||
        String(movement.movement_type).toLowerCase().includes(q) ||
        String(movement.reason ?? '').toLowerCase().includes(q) ||
        String(movement.reference_type ?? '').toLowerCase().includes(q)
      );
    },
    [searchQuery, movements]
  );

  const handleStockEntryChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setStockEntry((prev) => ({
      ...prev,
      [name]: name === 'quantity' || name === 'productId' ? Number(value) : value,
    }));
  };

  const handleRegisterStockEntry = async () => {
    if (!stockEntry.productId) {
      toast.error('Seleccione un producto.');
      return;
    }
    if (stockEntry.quantity <= 0) {
      toast.error('Ingrese una cantidad válida.');
      return;
    }

    try {
      await apiService.adjustProductStock(stockEntry.productId, {
        quantity: stockEntry.quantity,
        reason: stockEntry.reason.trim() || 'AJUSTE',
      });
      const refreshedMovements = await apiService.getInventoryMovements();
      setMovements(refreshedMovements);
      setStockEntry({ productId: 0, quantity: 0, reason: '' });
      setIsDialogOpen(false);
      toast.success('Ajuste registrado correctamente.');
    } catch (error) {
      toast.error('No se pudo registrar el ajuste de inventario.');
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Movimientos de Inventario (Kardex)</h1>
        <p className="text-sm text-slate-600">Historial de entradas, salidas y ajustes de stock</p>
      </div>

      <Card className="p-6 mb-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex-1 min-w-0 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Buscar movimientos..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="pl-10"
            />
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button icon={<Plus />} className="whitespace-nowrap">
                Registrar ajuste
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Registrar ajuste de inventario</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="inventory-product">Producto</Label>
                  <select
                    id="inventory-product"
                    name="productId"
                    value={stockEntry.productId}
                    onChange={handleStockEntryChange}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                  >
                    <option value={0}>Seleccione un producto</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>{product.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="inventory-quantity">Cantidad</Label>
                  <Input
                    id="inventory-quantity"
                    name="quantity"
                    type="number"
                    min="1"
                    value={stockEntry.quantity}
                    onChange={handleStockEntryChange}
                    placeholder="Cantidad"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="inventory-reason">Motivo</Label>
                  <Input
                    id="inventory-reason"
                    name="reason"
                    value={stockEntry.reason}
                    onChange={handleStockEntryChange}
                    placeholder="Ej. Compra de stock, devolución, ajuste"
                    className="mt-1"
                  />
                </div>
              </div>
              <DialogFooter className="mt-4">
                <Button type="button" variant="secondary" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="button" onClick={handleRegisterStockEntry}>
                  Guardar entrada
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </Card>

      <Card className="p-6">
        {isLoading ? (
          <div className="text-center text-slate-600">Cargando movimientos...</div>
        ) : movements.length === 0 ? (
          <div className="text-center text-slate-600">No se encontraron movimientos de inventario.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600 text-left">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Producto ID</th>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Cantidad</th>
                  <th className="px-4 py-3">Motivo</th>
                  <th className="px-4 py-3">Referencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredMovements.map((movement) => (
                  <tr key={movement.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-600">{movement.id}</td>
                    <td className="px-4 py-3 text-slate-900">{movement.producto_id ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 font-medium ${
                        movement.movement_type === 'ENTRADA'
                          ? 'text-emerald-700'
                          : movement.movement_type === 'SALIDA'
                          ? 'text-red-600'
                          : 'text-amber-600'
                      }`}>
                        {movement.movement_type === 'ENTRADA' ? '↑' : movement.movement_type === 'SALIDA' ? '↓' : '~'}
                        {' '}{movement.movement_type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 tabular-nums">{movement.quantity}</td>
                    <td className="px-4 py-3 text-slate-600">{movement.reason || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {movement.reference_type
                        ? `${movement.reference_type} #${movement.reference_id ?? '-'}`
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}