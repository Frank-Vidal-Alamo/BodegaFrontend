import { Badge, BadgeStatus } from "./badge";

export interface ClientCardProps {
  name: string;
  status: "ACTIVO" | "MOROSO" | "BLOQUEADO";
  creditLimit: number;
  currentDebt: number;
}

export function ClientCard({ name, status, creditLimit, currentDebt }: ClientCardProps) {
  const availableCredit = creditLimit - currentDebt;
  const creditUsagePercent = (currentDebt / creditLimit) * 100;

  return (
    <div className={`
      p-4 rounded-lg border
      ${status === "MOROSO" ? "bg-red-50 border-red-200" : "bg-white border-slate-200"}
    `}>
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="font-medium text-slate-900">{name}</h4>
          </div>
          <Badge status={status} />
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-600">Límite de crédito:</span>
            <span className="font-semibold text-slate-900">S/ {creditLimit.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Saldo pendiente:</span>
            <span className="font-semibold text-red-600">S/ {currentDebt.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Crédito disponible:</span>
            <span className={`font-semibold ${availableCredit > 0 ? "text-emerald-600" : "text-red-600"}`}>
              S/ {availableCredit.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                creditUsagePercent >= 100 ? "bg-red-600" :
                creditUsagePercent >= 80 ? "bg-amber-500" :
                "bg-emerald-500"
              }`}
              style={{ width: `${Math.min(creditUsagePercent, 100)}%` }}
            />
          </div>
          <div className="text-xs text-slate-500 text-right">
            {creditUsagePercent.toFixed(0)}% utilizado
          </div>
        </div>

        {status === "MOROSO" && (
          <div className="text-xs text-red-700 bg-red-100 rounded p-2">
            ⚠️ Cliente con mora. No puede realizar compras al fiado.
          </div>
        )}
      </div>
    </div>
  );
}
