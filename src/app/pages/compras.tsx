/**
 * Página de Compras a Proveedores (Solo ADMIN)
 */

import { useEffect, useMemo, useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { apiService } from '../services/api.service';
import { Supplier } from '../types';
import { toast } from 'sonner';

export function ComprasPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [newSupplier, setNewSupplier] = useState({
    business_name: '',
    tax_id: '',
    contact_name: '',
    phone: '',
    address: '',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const loadSuppliers = async () => {
      setIsLoading(true);
      try {
        const suppliersResult = await apiService.getSuppliers();
        setSuppliers(suppliersResult);
      } catch (error) {
        toast.error('No se pudieron cargar los proveedores.');
      } finally {
        setIsLoading(false);
      }
    };

    loadSuppliers();
  }, []);

  const filteredSuppliers = useMemo(
    () =>
      suppliers.filter((supplier) => {
        const query = searchQuery.trim().toLowerCase();
        return (
          supplier.business_name.toLowerCase().includes(query) ||
          supplier.tax_id?.toLowerCase().includes(query) ||
          supplier.contact_name?.toLowerCase().includes(query) ||
          supplier.phone?.toLowerCase().includes(query)
        );
      }),
    [searchQuery, suppliers]
  );

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setNewSupplier((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateSupplier = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newSupplier.business_name.trim()) {
      toast.error('Ingrese el nombre del proveedor.');
      return;
    }
    setIsSaving(true);

    try {
      const created = await apiService.createSupplier({
        business_name: newSupplier.business_name,
        tax_id: newSupplier.tax_id,
        contact_name: newSupplier.contact_name,
        phone: newSupplier.phone,
        address: newSupplier.address,
        active: true,
      });
      setSuppliers((prev) => [created, ...prev]);
      setNewSupplier({ business_name: '', tax_id: '', contact_name: '', phone: '', address: '' });
      setIsDialogOpen(false);
      toast.success('Proveedor creado correctamente.');
    } catch (error) {
      toast.error('No se pudo crear el proveedor.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Compras a Proveedores</h1>
        <p className="text-sm text-slate-600">Administra proveedores y registra compras al backend</p>
      </div>

      <Card className="p-6 mb-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex-1 min-w-0">
            <Input
              icon={<Search className="w-4 h-4" />}
              iconPosition="left"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Buscar proveedores..."
            />
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button icon={<Plus />} className="whitespace-nowrap">
                Nuevo proveedor
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Agregar proveedor</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateSupplier} className="space-y-4">
                <Input
                  label="Nombre del proveedor"
                  name="business_name"
                  value={newSupplier.business_name}
                  onChange={handleInputChange}
                  placeholder="Ej. Distribuidora Pérez"
                />
                <Input
                  label="RUC / Documento"
                  name="tax_id"
                  value={newSupplier.tax_id}
                  onChange={handleInputChange}
                  placeholder="Ej. 20512345678"
                />
                <Input
                  label="Persona de contacto"
                  name="contact_name"
                  value={newSupplier.contact_name}
                  onChange={handleInputChange}
                  placeholder="Ej. Juan Pérez"
                />
                <Input
                  label="Teléfono"
                  name="phone"
                  value={newSupplier.phone}
                  onChange={handleInputChange}
                  placeholder="Ej. 987 654 321"
                />
                <Input
                  label="Dirección"
                  name="address"
                  value={newSupplier.address}
                  onChange={handleInputChange}
                  placeholder="Ej. Av. La Marina 123"
                />
                <DialogFooter>
                  <Button type="button" variant="secondary" onClick={() => setIsDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? 'Guardando...' : 'Crear proveedor'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-medium text-slate-900 mb-4">Proveedores</h2>
        {isLoading ? (
          <div className="text-center text-slate-600">Cargando proveedores...</div>
        ) : filteredSuppliers.length === 0 ? (
          <div className="text-center text-slate-600">No se encontraron proveedores.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">RUC / ID</th>
                  <th className="px-4 py-3">Contacto</th>
                  <th className="px-4 py-3">Teléfono</th>
                  <th className="px-4 py-3">Activo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-900">{supplier.business_name}</td>
                    <td className="px-4 py-3 text-slate-600">{supplier.tax_id || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{supplier.contact_name || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{supplier.phone || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{supplier.active ? 'Sí' : 'No'}</td>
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
