import { useState } from 'react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog';
import { EstadoBadge } from '../components/camuchita/EstadoBadge';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { LockOpen, Lock } from 'lucide-react';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';

export default function CajaPage() {
  const { caja, abrirCaja, cerrarCaja, movimientosCaja } = useApp();
  const [modalApertura, setModalApertura] = useState(false);
  const [modalCierre, setModalCierre] = useState(false);
  const [saldoInicial, setSaldoInicial] = useState('200');
  const [efectivoFisico, setEfectivoFisico] = useState('');

  const handleAbrirCaja = () => {
    const monto = parseFloat(saldoInicial);
    if (isNaN(monto) || monto < 0) {
      toast.error('Ingrese un monto válido');
      return;
    }
    abrirCaja(monto);
    setModalApertura(false);
    toast.success('Caja abierta exitosamente');
  };

  const handleCerrarCaja = () => {
    const monto = parseFloat(efectivoFisico);
    if (isNaN(monto) || monto < 0) {
      toast.error('Ingrese un monto válido');
      return;
    }
    cerrarCaja(monto);
    setModalCierre(false);
    setEfectivoFisico('');
    toast.success('Caja cerrada exitosamente');
  };

  const diferencia = efectivoFisico ? parseFloat(efectivoFisico) - caja.saldo_teorico : 0;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Control de Caja</h1>
        <p className="text-sm text-slate-600">Gestión de apertura, cierre y movimientos</p>
      </div>

      {caja.estado === 'CERRADA' ? (
        // Estado: Caja Cerrada
        <Card className="p-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-4">
            <Lock className="w-10 h-10 text-red-600" />
          </div>
          <EstadoBadge estado="CERRADA" className="mb-4" />
          <h2 className="text-xl font-semibold mb-2">Caja cerrada</h2>
          <p className="text-slate-600 mb-6">
            Abrir caja para iniciar operaciones del día
          </p>
          <Button 
            onClick={() => setModalApertura(true)}
            className="bg-emerald-600 hover:bg-emerald-700"
            size="lg"
          >
            <LockOpen className="w-5 h-5 mr-2" />
            Abrir caja
          </Button>
        </Card>
      ) : (
        // Estado: Caja Abierta
        <div className="space-y-6">
          {/* Card de estado */}
          <Card className="p-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-xl font-semibold">Estado de caja</h2>
                  <EstadoBadge estado="ABIERTA" />
                </div>
                <div className="space-y-1 text-sm text-slate-600">
                  <p>Cajero: <span className="font-medium text-slate-900">{caja.cajero}</span></p>
                  <p>
                    Apertura: {' '}
                    <span className="font-medium text-slate-900">
                      {caja.fecha_apertura && format(caja.fecha_apertura, "dd/MM/yyyy HH:mm", { locale: es })}
                    </span>
                  </p>
                </div>
              </div>
              <Button
                onClick={() => setModalCierre(true)}
                variant="destructive"
                className="bg-red-600 hover:bg-red-700"
              >
                <Lock className="w-4 h-4 mr-2" />
                Cerrar caja
              </Button>
            </div>

            {/* Resumen financiero */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-sm text-slate-600 mb-1">Saldo inicial</p>
                <p className="text-xl font-bold tabular-nums">S/ {caja.saldo_inicial.toFixed(2)}</p>
              </div>
              <div className="p-4 bg-emerald-50 rounded-lg">
                <p className="text-sm text-slate-600 mb-1">Ingresos del día</p>
                <p className="text-xl font-bold tabular-nums text-emerald-600">
                  S/ {caja.ingresos.toFixed(2)}
                </p>
              </div>
              <div className="p-4 bg-red-50 rounded-lg">
                <p className="text-sm text-slate-600 mb-1">Egresos del día</p>
                <p className="text-xl font-bold tabular-nums text-red-600">
                  S/ {caja.egresos.toFixed(2)}
                </p>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-slate-600 mb-1">Saldo teórico actual</p>
                <p className="text-xl font-bold tabular-nums text-blue-600">
                  S/ {caja.saldo_teorico.toFixed(2)}
                </p>
              </div>
            </div>
          </Card>

          {/* Últimos movimientos */}
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Últimos movimientos de caja</h3>
            {movimientosCaja.length === 0 ? (
              <p className="text-center text-slate-500 py-8">No hay movimientos registrados</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Concepto</TableHead>
                    <TableHead>Usuario</TableHead>
                    <TableHead className="text-right">Monto</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movimientosCaja.slice(-10).reverse().map((mov) => (
                    <TableRow key={mov.id}>
                      <TableCell className="text-sm">
                        {format(mov.fecha, "dd/MM/yyyy HH:mm", { locale: es })}
                      </TableCell>
                      <TableCell>
                        <EstadoBadge 
                          estado={mov.tipo === 'INGRESO' ? 'ACTIVO' : 'MOROSO'} 
                        />
                      </TableCell>
                      <TableCell className="text-sm">{mov.concepto}</TableCell>
                      <TableCell className="text-sm">{mov.usuario}</TableCell>
                      <TableCell className={`text-right font-semibold tabular-nums ${
                        mov.tipo === 'INGRESO' ? 'text-emerald-600' : 'text-red-600'
                      }`}>
                        {mov.tipo === 'INGRESO' ? '+' : '-'} S/ {mov.monto.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        </div>
      )}

      {/* Modal de apertura */}
      <Dialog open={modalApertura} onOpenChange={setModalApertura}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Abrir Caja</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="saldo-inicial">Saldo inicial (S/)</Label>
            <Input
              id="saldo-inicial"
              type="number"
              step="0.01"
              value={saldoInicial}
              onChange={(e) => setSaldoInicial(e.target.value)}
              className="mt-2"
              placeholder="200.00"
            />
            <p className="text-xs text-slate-500 mt-2">
              Ingrese el monto en efectivo con el que iniciará la caja
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalApertura(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAbrirCaja} className="bg-emerald-600 hover:bg-emerald-700">
              Abrir caja
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de cierre */}
      <Dialog open={modalCierre} onOpenChange={setModalCierre}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Cerrar Caja</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <Label htmlFor="efectivo-fisico">Efectivo físico contado (S/)</Label>
              <Input
                id="efectivo-fisico"
                type="number"
                step="0.01"
                value={efectivoFisico}
                onChange={(e) => setEfectivoFisico(e.target.value)}
                className="mt-2"
                placeholder="0.00"
              />
              <p className="text-xs text-slate-500 mt-2">
                Cuente el efectivo físico disponible en caja
              </p>
            </div>

            {efectivoFisico && (
              <div className="p-4 bg-slate-50 rounded-lg space-y-3">
                <h4 className="font-medium text-sm">Comparación</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Saldo teórico del sistema:</span>
                    <span className="font-semibold tabular-nums">S/ {caja.saldo_teorico.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Efectivo físico ingresado:</span>
                    <span className="font-semibold tabular-nums">S/ {parseFloat(efectivoFisico).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t">
                    <span className="font-medium">Diferencia:</span>
                    <span className={`text-lg font-bold tabular-nums ${
                      diferencia > 0 ? 'text-emerald-600' : diferencia < 0 ? 'text-red-600' : 'text-slate-900'
                    }`}>
                      {diferencia > 0 ? '+' : ''} S/ {diferencia.toFixed(2)}
                    </span>
                  </div>
                </div>
                {diferencia !== 0 && (
                  <p className={`text-xs ${diferencia > 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                    {diferencia > 0 ? '✓ Sobrante en caja' : '⚠️ Faltante en caja'}
                  </p>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalCierre(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleCerrarCaja}
              className="bg-red-600 hover:bg-red-700"
              disabled={!efectivoFisico}
            >
              Confirmar cierre
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
