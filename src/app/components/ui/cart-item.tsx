import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "./button";

export interface CartItemProps {
  id: number;
  name: string;
  price: number;
  quantity: number;
  onIncrement?: (id: number) => void;
  onDecrement?: (id: number) => void;
  onRemove?: (id: number) => void;
}

export function CartItem({
  id,
  name,
  price,
  quantity,
  onIncrement,
  onDecrement,
  onRemove,
}: CartItemProps) {
  const subtotal = price * quantity;

  return (
    <div className="flex items-center gap-2 h-12 px-2 rounded hover:bg-slate-50">
      <div className="flex-1 min-w-0">
        <div className="text-xs text-slate-900 truncate">{name}</div>
        <div className="text-xs text-slate-500">S/ {price.toFixed(2)}</div>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={() => onDecrement?.(id)}
          className="w-6 h-6 flex items-center justify-center rounded border border-slate-200 hover:bg-slate-100 text-slate-600"
        >
          <Minus className="size-3" />
        </button>
        <div className="w-8 text-center text-xs font-medium">{quantity}</div>
        <button
          onClick={() => onIncrement?.(id)}
          className="w-6 h-6 flex items-center justify-center rounded border border-slate-200 hover:bg-slate-100 text-slate-600"
        >
          <Plus className="size-3" />
        </button>
      </div>

      <div className="text-xs font-semibold text-slate-900 w-16 text-right">
        S/ {subtotal.toFixed(2)}
      </div>

      <button
        onClick={() => onRemove?.(id)}
        className="w-6 h-6 flex items-center justify-center rounded hover:bg-red-50 text-red-600"
      >
        <Trash2 className="size-3" />
      </button>
    </div>
  );
}
