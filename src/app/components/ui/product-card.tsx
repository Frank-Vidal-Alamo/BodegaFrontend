import { AlertTriangle, Plus } from "lucide-react";
import { Badge } from "./badge";
import { Button } from "./button";

export interface ProductCardProps {
  id: number;
  name: string;
  price: number;
  stock: number;
  minStock: number;
  category?: string;
  onAddToCart?: (id: number) => void;
}

export function ProductCard({ 
  id, 
  name, 
  price, 
  stock, 
  minStock, 
  category,
  onAddToCart 
}: ProductCardProps) {
  const isLowStock = stock < minStock;
  const isOutOfStock = stock === 0;

  return (
    <div className={`
      p-4 rounded-lg border bg-white transition-all hover:shadow-md
      ${isLowStock ? "border-amber-500 bg-amber-50/30" : "border-slate-200"}
    `}>
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <h4 className="text-sm font-medium text-slate-900 line-clamp-2">{name}</h4>
            {category && (
              <p className="text-xs text-slate-500">{category}</p>
            )}
          </div>
          {isLowStock && (
            <Badge status="PENDIENTE">
              <AlertTriangle className="size-3" />
            </Badge>
          )}
        </div>
        
        <div className="space-y-1">
          <div className="text-lg font-semibold text-slate-900">
            S/ {price.toFixed(2)}
          </div>
          <div className={`text-xs ${isLowStock ? "text-amber-800" : "text-slate-500"}`}>
            Stock: {stock} {isLowStock && "(⚠️ Bajo)"}
          </div>
        </div>

        <Button
          variant="primary"
          size="sm"
          className="w-full mt-2"
          icon={<Plus className="size-4" />}
          disabled={isOutOfStock}
          onClick={() => onAddToCart?.(id)}
        >
          {isOutOfStock ? "Sin stock" : "Agregar"}
        </Button>
      </div>
    </div>
  );
}
