/**
 * Página de Apertura de Caja
 * Se muestra cuando no hay caja abierta y el cajero intenta acceder a ventas
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useCash } from '../context/CashContext';
import { apiService } from '../services/api.service';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card } from '../components/ui/card';
import { LockOpen, DollarSign } from 'lucide-react';
import type { CashBox } from '../types';
import { toast } from 'sonner';

export function AperturaCajaPage() {
  const { openCash, hasCashOpen } = useCash();
  const navigate = useNavigate();
  const [cashBoxes, setCashBoxes] = useState<CashBox[]>([]);
  const [selectedBoxId, setSelectedBoxId] = useState<number | null>(null);
  const [manualBoxId, setManualBoxId] = useState('');
  const [openingAmount, setOpeningAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingBoxes, setIsLoadingBoxes] = useState(true);
  const [hasCashBoxFetchError, setHasCashBoxFetchError] = useState(false);

  useEffect(() => {
    if (hasCashOpen) {
      navigate('/caja');
      return;
    }
    loadCashBoxes();
  }, [hasCashOpen, navigate]);

  const loadCashBoxes = async () => {
    try {
      const boxes = await apiService.getCashBoxes();
      setCashBoxes(boxes);
      if (boxes.length === 1) {
        setSelectedBoxId(boxes[0].id);
      }
    } catch (error) {
      setHasCashBoxFetchError(true);
      toast.error('No se pudo cargar la lista de cajas. Ingresa el ID manualmente.');
    } finally {
      setIsLoadingBoxes(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const boxId = selectedBoxId ?? Number(manualBoxId);
    if (!boxId || Number.isNaN(boxId)) {
      toast.error('Selecciona o ingresa un ID de caja válido');
      return;
    }

    const amount = parseFloat(openingAmount);
    if (isNaN(amount) || amount < 0) {
      toast.error('El monto inicial debe ser un número válido');
      return;
    }

    setIsLoading(true);

    try {
      const today = new Date().toISOString().slice(0, 10);
      await openCash({
        caja_box_id: boxId,
        opening_amount: amount,
        operation_date: today,
      });
      toast.success('Caja abierta correctamente');
      navigate('/pos');
    } catch (error) {
      if (error instanceof Error && error.message.includes('Ya existe una caja abierta')) {
        toast.error(error.message);
      } else {
        toast.error('Error al abrir la caja. Verifica que no haya una sesión de caja abierta para la fecha actual.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingBoxes) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-slate-600">Cargando cajas disponibles...</div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6 bg-slate-50">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4 rounded-xl bg-emerald-100">
            <LockOpen className="w-8 h-8 text-emerald-600" />
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 mb-2">Apertura de Caja</h1>
          <p className="text-sm text-slate-600">
            Debes abrir caja antes de realizar ventas
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Selector de caja */}
          {(cashBoxes.length > 0 && !hasCashBoxFetchError) ? (
            <div className="space-y-2">
              <Label htmlFor="cashBox">Caja física *</Label>
              <select
                id="cashBox"
                value={selectedBoxId ?? ''}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  setSelectedBoxId(Number.isNaN(value) ? null : value);
                }}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                required
              >
                <option value="">Selecciona una caja</option>
                {cashBoxes.map((box) => (
                  <option key={box.id} value={box.id}>
                    {box.name} {box.description && `- ${box.description}`}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="cashBoxId">ID de caja física *</Label>
              <Input
                id="cashBoxId"
                type="number"
                step="1"
                min="1"
                value={manualBoxId}
                onChange={(e) => setManualBoxId(e.target.value)}
                placeholder="Ej. 1"
                className="w-full"
                required
              />
              <p className="text-xs text-slate-500">
                La API actual no expone un listado de cajas. Ingresa el ID de caja manualmente.
              </p>
            </div>
          )}

          {/* Monto inicial */}
          <div className="space-y-2">
            <Label htmlFor="openingAmount">Monto inicial (S/) *</Label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <DollarSign size={18} />
              </div>
              <Input
                id="openingAmount"
                type="number"
                step="0.01"
                min="0"
                value={openingAmount}
                onChange={(e) => setOpeningAmount(e.target.value)}
                placeholder="0.00"
                className="pl-10"
                required
                autoFocus
              />
            </div>
            <p className="text-xs text-slate-500">
              Ingresa el efectivo en caja al inicio del turno
            </p>
          </div>

          {/* Botones */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => navigate('/dashboard')}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-emerald-600 hover:bg-emerald-700"
              disabled={isLoading}
            >
              {isLoading ? 'Abriendo...' : 'Abrir Caja'}
            </Button>
          </div>
        </form>

        {cashBoxes.length === 0 && (
          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-sm text-amber-800">
              No hay cajas físicas disponibles. Contacta al administrador.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
