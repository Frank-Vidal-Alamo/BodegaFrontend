import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { AlertTriangle } from 'lucide-react';
import type { Product } from '../../types';
 
interface ProductoCardProps {
  producto: Product;
  onAgregar: (producto: Product) => void;
}
 
export function ProductoCard({ producto, onAgregar }: ProductoCardProps) {
  const esStockCritico = producto.stock_current < producto.stock_minimum;
  const sinStock = producto.stock_current === 0;
 
  return (
    <Card
      className={`p-3 h-full flex flex-col ${esStockCritico ? 'border-amber-500 border-2' : ''} ${sinStock ? 'opacity-50' : ''}`}
    >
      <div className="flex-1">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-sm font-medium leading-tight">{producto.name}</h3>
          {esStockCritico && (
            <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 ml-1" />
          )}
        </div>
 
        <p className="text-xs text-slate-500 mb-2">Cód: {producto.code}</p>
 
        <div className="flex items-center justify-between mb-2">
          <span className="text-lg font-semibold tabular-nums">S/ {producto.venta_price.toFixed(2)}</span>
          <div className="text-xs">
            <span className={`font-medium ${esStockCritico ? 'text-amber-600' : sinStock ? 'text-red-600' : 'text-slate-600'}`}>
              Stock: {producto.stock_current}
            </span>
          </div>
        </div>
 
        {esStockCritico && !sinStock && (
          <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 text-xs">
            Stock bajo
          </Badge>
        )}
        {sinStock && (
          <Badge className="bg-red-100 text-red-800 hover:bg-red-100 text-xs">
            Sin stock
          </Badge>
        )}
      </div>
 
      <Button
        onClick={() => onAgregar(producto)}
        disabled={sinStock}
        size="sm"
        className="w-full mt-3 bg-blue-600 hover:bg-blue-700"
      >
        Agregar
      </Button>
    </Card>
  );
}
