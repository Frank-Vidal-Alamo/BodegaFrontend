/**
 * Página de Gestión de Productos
 */

import { useEffect, useState } from 'react';
import { Card } from '../components/ui/card';
import { apiService } from '../services/api.service';
import { Product } from '../types';
import { toast } from 'sonner';

export function ProductosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Record<number, string>>({});
  const [isLoading, setIsLoading] = useState(true);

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

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Gestión de Productos</h1>
        <p className="text-sm text-slate-600">Administra el catálogo de productos</p>
      </div>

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
                {products.map((product) => {
                  const price = Number(product.price ?? 0);

                  return (
                    <tr key={product.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-slate-900">{product.name ?? 'Producto sin nombre'}</td>
                      <td className="px-4 py-3 text-slate-600">{product.sku || product.code || '—'}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {product.category?.name ?? categories[product.category_id ?? product.categoria_id ?? 0] ?? 'Sin categoría'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{product.stock_actual ?? 0}</td>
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
