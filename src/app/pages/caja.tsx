import { useState } from "react";
import { useNavigate } from "react-router";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Modal } from "../components/ui/modal";
import { DollarSign, TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { useCash } from "../context/CashContext";
import { toast } from "sonner";

const mockMovements = [
  { id: 1, type: "Ingreso", concept: "Venta #V001", amount: 45.5, time: "14:35" },
  { id: 2, type: "Ingreso", concept: "Venta #V002", amount: 120.0, time: "14:22" },
  { id: 3, type: "Egreso", concept: "Compra de productos", amount: -250.0, time: "14:00" },
  { id: 4, type: "Ingreso", concept: "Venta #V003", amount: 33.2, time: "13:55" },
  { id: 5, type: "Ingreso", concept: "Abono cliente", amount: 100.0, time: "13:40" },
];

export function CajaPage() {
  const navigate = useNavigate();
  const { cashSession, isLoading, hasCashOpen, closeCash } = useCash();
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [cashCounted, setCashCounted] = useState("");
  const [isClosing, setIsClosing] = useState(false);

  const cashCountedNum = parseFloat(cashCounted) || 0;
  const saldoInicial = cashSession?.opening_amount ?? 0;
  const ingresos = 298.7;
  const egresos = 250.0;
  const saldoTeorico = saldoInicial + ingresos - egresos;
  const difference = cashCountedNum - saldoTeorico;

  const isCajaOpen = hasCashOpen && cashSession?.status === "ABIERTA";

  const handleCloseCaja = async () => {
    if (!cashSession) {
      return;
    }

    if (cashCounted.trim().length === 0 || Number.isNaN(cashCountedNum)) {
      toast.error("Ingresa el total de efectivo contado antes de cerrar caja.");
      return;
    }

    setIsClosing(true);
    try {
      await closeCash({ closing_physical_amount: cashCountedNum });
      toast.success("Caja cerrada correctamente.");
      setShowCloseModal(false);
      setCashCounted("");
    } catch (error) {
      toast.error("No se pudo cerrar la caja. Intenta nuevamente.");
    } finally {
      setIsClosing(false);
    }
  };

  const handleOpenCaja = () => {
    navigate("/caja/apertura");
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-slate-600">Cargando información de caja...</div>
      </div>
    );
  }

  if (!isCajaOpen) {
    return (
      <div className="p-6">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-xl border-2 border-red-200 p-8 text-center">
            <Badge status="CERRADA" />
            <h2 className="text-xl font-semibold text-slate-900 mt-4">Caja cerrada</h2>
            <p className="text-sm text-slate-600 mt-2">
              No hay una caja abierta en este momento. Debes abrirla para comenzar las operaciones del día.
            </p>
            <Button
              variant="success"
              size="lg"
              className="mt-6"
              onClick={handleOpenCaja}
            >
              Abrir caja
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Control de Caja</h1>
        <p className="text-sm text-slate-600 mt-1">Gestión de ingresos y egresos del día</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-4">
          <div>
            <Badge status="ABIERTA" />
            <p className="text-sm text-slate-600 mt-2">
              <span className="font-medium">Caja:</span> {cashSession?.cash_box?.name ?? `Caja #${cashSession?.cash_box_id ?? ''}`}
            </p>
            <p className="text-sm text-slate-600">
              <span className="font-medium">Apertura:</span>{' '}
              {cashSession?.opened_at
                ? new Date(cashSession.opened_at).toLocaleString('es-PE', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : 'Hoy'}
            </p>
          </div>
          <Button
            variant="danger"
            size="md"
            onClick={() => setShowCloseModal(true)}
          >
            Cerrar caja
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-slate-600 mb-1">
            <DollarSign className="size-4" />
            <span className="text-xs">Saldo inicial</span>
          </div>
          <p className="text-xl font-semibold text-slate-900">S/ {saldoInicial.toFixed(2)}</p>
        </div>

        <div className="bg-emerald-50 rounded-lg border border-emerald-200 p-4">
          <div className="flex items-center gap-2 text-emerald-700 mb-1">
            <TrendingUp className="size-4" />
            <span className="text-xs">Ingresos del día</span>
          </div>
          <p className="text-xl font-semibold text-emerald-700">S/ {ingresos.toFixed(2)}</p>
        </div>

        <div className="bg-red-50 rounded-lg border border-red-200 p-4">
          <div className="flex items-center gap-2 text-red-700 mb-1">
            <TrendingDown className="size-4" />
            <span className="text-xs">Egresos del día</span>
          </div>
          <p className="text-xl font-semibold text-red-700">S/ {egresos.toFixed(2)}</p>
        </div>

        <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
          <div className="flex items-center gap-2 text-blue-700 mb-1">
            <DollarSign className="size-4" />
            <span className="text-xs">Saldo teórico actual</span>
          </div>
          <p className="text-xl font-semibold text-blue-700">S/ {saldoTeorico.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-900">Últimos movimientos</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {mockMovements.map((mov) => (
            <div key={mov.id} className="flex items-center justify-between p-4 hover:bg-slate-50">
              <div>
                <div className="flex items-center gap-2">
                  {mov.type === "Ingreso" ? (
                    <TrendingUp className="size-4 text-emerald-600" />
                  ) : (
                    <TrendingDown className="size-4 text-red-600" />
                  )}
                  <span className="text-sm font-medium text-slate-900">{mov.concept}</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{mov.time}</p>
              </div>
              <div className={`text-sm font-semibold ${mov.type === "Ingreso" ? "text-emerald-600" : "text-red-600"}`}>
                {mov.amount > 0 ? "+" : ""}S/ {mov.amount.toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        isOpen={showCloseModal}
        onClose={() => setShowCloseModal(false)}
        title="Cerrar caja del día"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowCloseModal(false)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleCloseCaja} disabled={!cashCounted || isClosing}>
              {isClosing ? 'Cerrando...' : 'Confirmar cierre'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Efectivo físico contado (S/)"
            type="number"
            step="0.01"
            placeholder="0.00"
            value={cashCounted}
            onChange={(e) => setCashCounted(e.target.value)}
          />

          {cashCounted && (
            <div className="space-y-3 p-4 bg-slate-50 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Saldo teórico del sistema:</span>
                <span className="font-semibold text-slate-900">S/ {saldoTeorico.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Efectivo físico contado:</span>
                <span className="font-semibold text-slate-900">S/ {cashCountedNum.toFixed(2)}</span>
              </div>
              <div className="pt-3 border-t border-slate-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-slate-700">Diferencia:</span>
                  <span className={`text-xl font-bold ${difference >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                    {difference > 0 ? "+" : ""}S/ {difference.toFixed(2)}
                  </span>
                </div>
              </div>

              {difference !== 0 && (
                <div className={`flex items-start gap-2 p-3 rounded-lg ${
                  difference > 0 ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"
                }`}>
                  <AlertCircle className="size-4 mt-0.5 flex-shrink-0" />
                  <p className="text-xs">
                    {difference > 0
                      ? "Hay un sobrante de efectivo. Verifica los movimientos del día."
                      : "Falta efectivo. Revisa cuidadosamente todas las transacciones."}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
