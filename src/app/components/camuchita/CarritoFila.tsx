import { Button } from '../ui/button';
import { Minus, Plus, X } from 'lucide-react';
import { CartItem  } from '../../types';

interface CarritoFilaProps {
  item: CartItem ;
  onActualizarCantidad: (productoId: any, cantidad: number) => void;
  onEliminar: (productoId: string) => void;
}

export function CarritoFila({ item, onActualizarCantidad, onEliminar }: CarritoFilaProps) {
  const handleIncrement = () => {
    // CORRECCIÓN: Se cambió 'stock_actual' por 'stock'
    if (item.quantity < item.product.stock_current) {
      onActualizarCantidad(item.product.id, item.quantity + 1);
    }
  };

  const handleDecrement = () => {
    if (item.quantity > 1) {
      onActualizarCantidad(item.product.id, item.quantity - 1);
    }
  };

  return (
    <div className="flex items-center gap-2 py-2 border-b border-slate-200">
      <div className="flex-1 min-w-0">
        {/* CORRECCIÓN: Se cambió 'nombre' por 'name' */}
        <p className="text-sm font-medium truncate">{item.product.name}</p>
        {/* CORRECCIÓN: Se cambió 'precio' por 'price' */}
        <p className="text-xs text-slate-500 tabular-nums">S/ {item.product.venta_price.toFixed(2)}</p>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          className="h-7 w-7 p-0"
          onClick={handleDecrement}
        >
          <Minus className="h-3 w-3" />
        </Button>
        <span className="w-8 text-center text-sm font-medium tabular-nums">{item.cantidad}</span>
        <Button
          variant="outline"
          size="sm"
          className="h-7 w-7 p-0"
          onClick={handleIncrement}
          // CORRECCIÓN: Se cambió 'stock_actual' por 'stock'
          disabled={item.quantity >= item.product.stock_current}
        >
          <Plus className="h-3 w-3" />
        </Button>
      </div>

      <span className="text-sm font-semibold w-20 text-right tabular-nums">
        S/ {item.subtotal.toFixed(2)}
      </span>

      <Button
        variant="ghost"
        size="sm"
        className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
        onClick={() => onEliminar(item.product.id)}
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}
