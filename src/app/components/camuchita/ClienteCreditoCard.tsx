import { Card } from '../ui/card';
import { Progress } from '../ui/progress';
import { EstadoBadge } from './EstadoBadge';
import type { Client } from '../../types';
 
interface ClienteCreditoCardProps {
  cliente: Client;
  className?: string;
}
 
export function ClienteCreditoCard({ cliente, className }: ClienteCreditoCardProps) {
  const creditoDisponible = cliente.credit_limit - cliente.pending_balance;
  const porcentajeUsado = cliente.credit_limit > 0
    ? (cliente.pending_balance / cliente.credit_limit) * 100
    : 0;
 
  return (
    <Card className={`p-4 ${cliente.credit_status === 'MOROSO' ? 'bg-red-50 border-red-200' : ''} ${className || ''}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold">{cliente.names}</h3>
          <p className="text-xs text-slate-500">Doc: {cliente.document}</p>
        </div>
        <EstadoBadge estado={cliente.credit_status} />
      </div>
 
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-slate-600">Límite de crédito:</span>
          <span className="font-semibold tabular-nums">S/ {cliente.credit_limit.toFixed(2)}</span>
        </div>
 
        <div className="flex justify-between">
          <span className="text-slate-600">Saldo pendiente:</span>
          <span className={`font-semibold tabular-nums ${cliente.pending_balance > 0 ? 'text-red-600' : ''}`}>
            S/ {cliente.pending_balance.toFixed(2)}
          </span>
        </div>
 
        <div className="flex justify-between">
          <span className="text-slate-600">Crédito disponible:</span>
          <span className={`font-semibold tabular-nums ${creditoDisponible < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
            S/ {creditoDisponible.toFixed(2)}
          </span>
        </div>
 
        <div className="pt-2">
          <Progress
            value={Math.min(porcentajeUsado, 100)}
            className={`h-2 ${porcentajeUsado > 100 ? 'bg-red-200' : ''}`}
          />
          <p className="text-xs text-slate-500 mt-1">
            {porcentajeUsado.toFixed(0)}% del crédito utilizado
          </p>
        </div>
      </div>
 
      {cliente.credit_status === 'MOROSO' && (
        <div className="mt-3 p-2 bg-red-100 border border-red-300 rounded text-xs text-red-800">
          ⚠️ Cliente excedió su límite de crédito. No puede realizar compras al fiado.
        </div>
      )}
 
      {cliente.credit_status === 'BLOQUEADO' && (
        <div className="mt-3 p-2 bg-slate-100 border border-slate-300 rounded text-xs text-slate-700">
          🔒 Cliente bloqueado. Contacte al administrador.
        </div>
      )}
    </Card>
  );
}