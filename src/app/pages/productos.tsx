/**
 * Página de Gestión de Productos
 */

import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { apiService } from '../services/api.service';
import { Product } from '../types';
import { toast } from 'sonner';

export function ProductosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Record<number, string>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    code: '',
    barcode: '',
    categoria_id: 0,
    brand: '',
    unit_measure: 'UND',
    venta_price: 0,
    unit_cost: 0,
    stock_current: 0,
    stock_minimum: 0,
  });

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const [productsResult, categoriesResult] = await Promise.allSettled([
          apiService.getProducts(),
          apiService.getCategories(),
        ]);

        if (productsResult.status === 'fulfilled') {
          setProducts(productsResult.value);
        } else {
          throw productsResult.reason;
        }

        if (categoriesResult.status === 'fulfilled') {
          setCategories(
            categoriesResult.value.reduce((map, category) => {
              map[category.id] = category.name;
              return map;
            }, {} as Record<number, string>)
          );
        }
      } catch (error) {
        toast.error('No se pudieron cargar los productos desde el backend.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = useMemo(
    () => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return products;
      return products.filter((product) =>
        product.name.toLowerCase().includes(q) ||
        product.code.toLowerCase().includes(q) ||
        product.sku?.toLowerCase().includes(q) ||
        product.category?.name.toLowerCase().includes(q) ||
        categories[product.category_id ?? product.categoria_id ?? 0]?.toLowerCase().includes(q)
      );
    },
    [searchQuery, products, categories]
  );

  const handleNewProductChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    const numericFields = ['venta_price', 'unit_cost', 'stock_current', 'stock_minimum', 'categoria_id'];
    setNewProduct((prev) => ({
      ...prev,
      [name]: numericFields.includes(name) ? Number(value) : value,
    }));
  };

  const handleCreateProduct = async () => {
    if (!newProduct.name.trim()) {
      toast.error('Ingrese el nombre del producto.');
      return;
    }

    if (newProduct.venta_price <= 0) {
      toast.error('Ingrese un precio válido.');
      return;
    }

    if (newProduct.stock_current < 0) {
      toast.error('Ingrese un stock inicial válido.');
      return;
    }

    try {
      const created = await apiService.createProduct({
        code: newProduct.code,
        barcode: newProduct.barcode || undefined,
        name: newProduct.name,
        categoria_id: newProduct.categoria_id || undefined,
        brand: newProduct.brand || undefined,
        unit_measure: newProduct.unit_measure,
        venta_price: newProduct.venta_price,
        unit_cost: newProduct.unit_cost > 0 ? newProduct.unit_cost : undefined,
        stock_current: newProduct.stock_current,
        stock_minimum: newProduct.stock_minimum,
      });
      setProducts((prev) => [created, ...prev]);
      setNewProduct({
        name: '',
        code: '',
        barcode: '',
        categoria_id: 0,
        brand: '',
        unit_measure: 'UND',
        venta_price: 0,
        unit_cost: 0,
        stock_current: 0,
        stock_minimum: 0,
      });
      setIsDialogOpen(false);
      toast.success('Producto creado correctamente.');
    } catch (error) {
      toast.error('No se pudo crear el producto.');
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Gestión de Productos</h1>
        <p className="text-sm text-slate-600">Administra el catálogo de productos</p>
      </div>

      <Card className="p-6 mb-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex-1 min-w-0 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Buscar productos..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="pl-10"
            />
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button icon={<Plus />} className="whitespace-nowrap">
                Nuevo producto
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Nuevo producto</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="product-name">Nombre</Label>
                  <Input
                    id="product-name"
                    name="name"
                    value={newProduct.name}
                    onChange={handleNewProductChange}
                    placeholder="Ej. Arroz 5kg"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="product-code">Código</Label>
                  <Input
                    id="product-code"
                    name="code"
                    value={newProduct.code}
                    onChange={handleNewProductChange}
                    placeholder="Ej. ARZ-5KG"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="product-barcode">Barcode</Label>
                  <Input
                    id="product-barcode"
                    name="barcode"
                    value={newProduct.barcode}
                    onChange={handleNewProductChange}
                    placeholder="Opcional"
                    className="mt-1"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="product-price">Precio de venta</Label>
                    <Input
                      id="product-price"
                      name="venta_price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={newProduct.venta_price}
                      onChange={handleNewProductChange}
                      placeholder="0.00"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="product-cost">Costo unitario</Label>
                    <Input
                      id="product-cost"
                      name="unit_cost"
                      type="number"
                      min="0"
                      step="0.01"
                      value={newProduct.unit_cost}
                      onChange={handleNewProductChange}
                      placeholder="Opcional"
                      className="mt-1"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="product-stock">Stock inicial</Label>
                    <Input
                      id="product-stock"
                      name="stock_current"
                      type="number"
                      min="0"
                      value={newProduct.stock_current}
                      onChange={handleNewProductChange}
                      placeholder="0"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="product-stock-min">Stock mínimo</Label>
                    <Input
                      id="product-stock-min"
                      name="stock_minimum"
                      type="number"
                      min="0"
                      value={newProduct.stock_minimum}
                      onChange={handleNewProductChange}
                      placeholder="0"
                      className="mt-1"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="product-unit">Unidad</Label>
                    <Input
                      id="product-unit"
                      name="unit_measure"
                      value={newProduct.unit_measure}
                      onChange={handleNewProductChange}
                      placeholder="UND"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="product-brand">Marca</Label>
                    <Input
                      id="product-brand"
                      name="brand"
                      value={newProduct.brand}
                      onChange={handleNewProductChange}
                      placeholder="Opcional"
                      className="mt-1"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="product-category">Categoría</Label>
                  <select
                    id="product-category"
                    name="categoria_id"
                    value={newProduct.categoria_id}
                    onChange={handleNewProductChange}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                  >
                    <option value={0}>Sin categoría</option>
                    {Object.entries(categories).map(([id, name]) => (
                      <option key={id} value={Number(id)}>{name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <DialogFooter className="mt-4">
                <Button type="button" variant="secondary" onClick={() => setIsDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="button" onClick={handleCreateProduct}>
                  Guardar producto
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </Card>

      <Card className="p-6">
        {isLoading ? (
          <div className="text-center text-slate-600">Cargando productos...</div>
        ) : products.length === 0 ? (
          <div className="text-center text-slate-600">No se encontraron productos.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Categoría</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Precio</th>
                  <th className="px-4 py-3">Activo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredProducts.map((product) => {
                  const price = Number(product.venta_price ?? product.price ?? 0);

                  return (
                    <tr key={product.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-slate-900">{product.name ?? 'Producto sin nombre'}</td>
                      <td className="px-4 py-3 text-slate-600">{product.sku || product.code || '—'}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {product.category?.name ?? categories[product.category_id ?? product.categoria_id ?? 0] ?? 'Sin categoría'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{product.stock_current ?? product.stock_actual ?? 0}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {Number.isFinite(price) ? `S/ ${price.toFixed(2)}` : '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{product.is_active ? 'Sí' : 'No'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
