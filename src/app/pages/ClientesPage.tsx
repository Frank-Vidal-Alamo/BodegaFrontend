import { ChangeEvent, useState } from 'react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../components/ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '../components/ui/dialog';
import { EstadoBadge } from '../components/camuchita/EstadoBadge';
import { ClienteCreditoCard } from '../components/camuchita/ClienteCreditoCard';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api.service';
import { Client, PaymentMethod, DocumentType } from '../types'; // 💡 Agregados PaymentMethod y DocumentType
import { Search, UserPlus, Eye, Edit, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';

export default function ClientesPage() {
  const { clientes, obtenerCuentasCliente, registrarAbono, caja, agregarCliente } = useApp();
  const [busqueda, setBusqueda] = useState('');
  const [clienteSeleccionado, setClienteSeleccionado] = useState<Client | null>(null);
  const [panelAbierto, setPanelAbierto] = useState(false);
  
  // Estados para el flujo del Abono
  const [modalCliente, setModalCliente] = useState(false);
  const [clienteForm, setClienteForm] = useState({
    names: '',
    document: '',
    phone: '',
    email: '',
    address: '',
  });
  const [modalAbono, setModalAbono] = useState(false);
  const [cuentaIdAbono, setCuentaIdAbono] = useState('');
  const [montoAbono, setMontoAbono] = useState('');
  const [tipoDocumento, setTipoDocumento] = useState<DocumentType>('RECIBO');
  const [nroDocumento, setNroDocumento] = useState('');
  const [metodoPago, setMetodoPago] = useState<PaymentMethod>('EFECTIVO');

  // 💡 Protección agregada con encadenamiento opcional (?.) para evitar caídas si son undefined
  const clientesFiltrados = clientes.filter(c =>
    c.names.toLowerCase().includes(busqueda.toLowerCase()) ||
    (c.document && c.document.includes(busqueda)) ||
    (c.phone && c.phone.includes(busqueda))
  );

  const handleVerDetalle = (cliente: Client) => {
    setClienteSeleccionado(cliente);
    setPanelAbierto(true);
  };

  const handleAbrirModalAbono = (cuentaId: number) => {
    if (caja.estado !== 'ABIERTA') {
      toast.error('La caja debe estar abierta para registrar abonos');
      return;
    }
    setCuentaIdAbono(String(cuentaId));
    setModalAbono(true);
  };

  const handleClienteInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setClienteForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAgregarCliente = async () => {
    if (!clienteForm.names.trim() || !clienteForm.document.trim()) {
      toast.error('Complete el nombre y el documento del cliente.');
      return;
    }

    try {
      const createdClient = await apiService.createClient({
        names: clienteForm.names,
        document: clienteForm.document,
        phone: clienteForm.phone,
        email: clienteForm.email,
        address: clienteForm.address,
        credit_limit: 0,
        pending_balance: 0,
        credit_status: 'ACTIVO',
        active: true,
      });
      agregarCliente(createdClient);
      toast.success('Cliente agregado correctamente.');
      setClienteForm({ names: '', document: '', phone: '', email: '', address: '' });
      setModalCliente(false);
    } catch (error) {
      toast.error('No se pudo crear el cliente.');
    }
  };

  const handleRegistrarAbono = async () => {
    const monto = parseFloat(montoAbono);
    if (isNaN(monto) || monto <= 0) {
      toast.error('Ingrese un monto válido');
      return;
    }
    if (!nroDocumento.trim()) {
      toast.error('Ingrese el número de comprobante/recibo');
      return;
    }

    // 💡 Envío de los 6 parámetros requeridos por el AppContext
    const response = await registrarAbono(
      Number(cuentaIdAbono),
      monto,
      caja.id,
      tipoDocumento,
      nroDocumento,
      metodoPago
    );

    if (response) {
      toast.success('Abono registrado exitosamente');
      setModalAbono(false);
      setMontoAbono('');
      setCuentaIdAbono('');
      setNroDocumento('');
      
      // Actualizar información visual del cliente seleccionado en el panel lateral
      if (clienteSeleccionado) {
        const clienteActualizado = clientes.find(c => c.id === clienteSeleccionado.id);
        if (clienteActualizado) {
          setClienteSeleccionado(clienteActualizado);
        }
      }
    } else {
      toast.error('Ocurrió un error al procesar el abono en el servidor');
    }
  };

  // 💡 Casteo del ID del cliente a String para cumplir la firma del método
  const cuentasCliente = clienteSeleccionado ? obtenerCuentasCliente(String(clienteSeleccionado.id)) : [];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Gestión de Clientes</h1>
        <p className="text-sm text-slate-600">Administración de clientes y créditos</p>
      </div>

      {/* Barra superior */}
      <div className="flex gap-3 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Buscar por nombre, DNI o teléfono..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="pl-10"
          />
        </div>
        <Dialog open={modalCliente} onOpenChange={setModalCliente}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <UserPlus className="w-4 h-4 mr-2" />
              Nuevo cliente
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Nuevo cliente</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="cliente-nombre">Nombre completo</Label>
                <Input
                  id="cliente-nombre"
                  name="names"
                  value={clienteForm.names}
                  onChange={handleClienteInputChange}
                  placeholder="Ej. Juan Pérez"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="cliente-documento">Documento</Label>
                <Input
                  id="cliente-documento"
                  name="document"
                  value={clienteForm.document}
                  onChange={handleClienteInputChange}
                  placeholder="DNI o RUC"
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="cliente-telefono">Teléfono</Label>
                  <Input
                    id="cliente-telefono"
                    name="phone"
                    value={clienteForm.phone}
                    onChange={handleClienteInputChange}
                    placeholder="Ej. 987654321"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="cliente-email">Email</Label>
                  <Input
                    id="cliente-email"
                    name="email"
                    value={clienteForm.email}
                    onChange={handleClienteInputChange}
                    placeholder="Ej. cliente@dominio.com"
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="cliente-direccion">Dirección</Label>
                <Input
                  id="cliente-direccion"
                  name="address"
                  value={clienteForm.address}
                  onChange={handleClienteInputChange}
                  placeholder="Ej. Av. Siempre Viva 123"
                  className="mt-1"
                />
              </div>
            </div>
            <DialogFooter className="mt-4">
              <Button type="button" variant="secondary" onClick={() => setModalCliente(false)}>
                Cancelar
              </Button>
              <Button type="button" onClick={handleAgregarCliente}>
                Guardar cliente
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabla de clientes */}
      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>DNI</TableHead>
              <TableHead>Teléfono</TableHead>
              <TableHead className="text-right">Límite crédito</TableHead>
              <TableHead className="text-right">Saldo pendiente</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clientesFiltrados.map((cliente) => (
              <TableRow 
                key={cliente.id}
                className={cliente.credit_status === 'MOROSO' ? 'bg-red-50' : ''}
              >
                <TableCell className="font-medium">{cliente.names}</TableCell>
                <TableCell className="text-sm">{cliente.document || '---'}</TableCell>
                <TableCell className="text-sm">{cliente.phone || '---'}</TableCell>
                <TableCell className="text-right tabular-nums">
                  S/ {cliente.credit_limit.toFixed(2)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  <span className={cliente.pending_balance > 0 ? 'text-red-600 font-semibold' : ''}>
                    S/ {cliente.pending_balance.toFixed(2)}
                  </span>
                </TableCell>
                <TableCell>
                  <EstadoBadge estado={cliente.credit_status} />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleVerDetalle(cliente)}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      Ver detalle
                    </Button>
                    <Button variant="outline" size="sm">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {clientesFiltrados.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            No se encontraron clientes
          </div>
        )}
      </Card>

      {/* Panel lateral (Slide-over) */}
      <Sheet open={panelAbierto} onOpenChange={setPanelAbierto}>
        <SheetContent className="w-[480px] overflow-y-auto">
          {clienteSeleccionado && (
            <>
              <SheetHeader>
                <SheetTitle>Detalle del cliente</SheetTitle>
              </SheetHeader>

              <div className="mt-6 space-y-6">
                {/* Tarjeta de crédito */}
                <ClienteCreditoCard cliente={clienteSeleccionado} />

                {/* Información adicional */}
                <Card className="p-4">
                  <h3 className="font-semibold mb-3">Información de contacto</h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-slate-600">Teléfono:</span>
                      <span className="ml-2 font-medium">{clienteSeleccionado.phone || 'No registrado'}</span>
                    </div>
                    <div>
                      <span className="text-slate-600">Dirección:</span>
                      <span className="ml-2 font-medium">{clienteSeleccionado.address || 'No registrada'}</span>
                    </div>
                  </div>
                </Card>

                {/* Cuentas por cobrar */}
                <div>
                  <h3 className="font-semibold mb-3">Cuentas por cobrar</h3>
                  {cuentasCliente.length === 0 ? (
                    <Card className="p-8 text-center text-slate-500">
                      No hay cuentas pendientes
                    </Card>
                  ) : (
                    <div className="space-y-3">
                      {cuentasCliente.map((cuenta) => (
                        <Card key={cuenta.id} className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="text-xs text-slate-500">
                                {/* ⚙️ Corregido de cuenta.fecha a cuenta.issue_date */}
                                {format(new Date(cuenta.issue_date), "dd/MM/yyyy", { locale: es })}
                              </p>
                              <p className="text-sm font-medium">Venta {cuenta.venta_id}</p>
                            </div>
                            {/* ⚙️ Corregido de cuenta.due_date a cuenta.status */}
                            <EstadoBadge estado={cuenta.status} />
                          </div>
                          <div className="space-y-1 text-sm mb-3">
                            <div className="flex justify-between">
                              <span className="text-slate-600">Monto original:</span>
                              <span className="font-semibold tabular-nums">
                                {/* ⚙️ Corregido de cuenta.monto_original a cuenta.original_amount */}
                                S/ {cuenta.original_amount.toFixed(2)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-600">Saldo actual:</span>
                              <span className="font-bold tabular-nums text-red-600">
                                {/* ⚙️ Corregido de cuenta.saldo_actual a cuenta.current_balance */}
                                S/ {cuenta.current_balance.toFixed(2)}
                              </span>
                            </div>
                          </div>
                          {/* ⚙️ Corregido de cuenta.estado a cuenta.status */}
                          {cuenta.status === 'PENDIENTE' && (
                            <Button
                              size="sm"
                              className="w-full bg-emerald-600 hover:bg-emerald-700"
                              onClick={() => handleAbrirModalAbono(cuenta.id)}
                            >
                              <DollarSign className="w-4 h-4 mr-1" />
                              Registrar abono
                            </Button>
                          )}
                        </Card>
                      ))}
                    </div>
                  )}
                </div>

                {/* Historial de abonos */}
                <div>
                  <h3 className="font-semibold mb-3">Últimos abonos</h3>
                  <Card className="p-4">
                    <p className="text-sm text-slate-500 text-center py-4">
                      No hay abonos registrados en esta sesión
                    </p>
                  </Card>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Modal para registrar abono */}
      <Dialog open={modalAbono} onOpenChange={setModalAbono}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Registrar Abono</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            
            {/* Campo Monto */}
            <div>
              <Label htmlFor="monto-abono">Monto del abono (S/)</Label>
              <Input
                id="monto-abono"
                type="number"
                step="0.01"
                value={montoAbono}
                onChange={(e) => setMontoAbono(e.target.value)}
                className="mt-1"
                placeholder="0.00"
              />
            </div>

            {/* Fila Tipo Documento & Método de Pago */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="tipo-doc">Tipo Documento</Label>
                <select
                  id="tipo-doc"
                  value={tipoDocumento}
                  onChange={(e) => setTipoDocumento(e.target.value as DocumentType)}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 mt-1"
                >
                  <option value="RECIBO">Recibo</option>
                  <option value="BOLETA">Boleta</option>
                </select>
              </div>

              <div>
                <Label htmlFor="metodo-pago">Método de Pago</Label>
                <select
                  id="metodo-pago"
                  value={metodoPago}
                  onChange={(e) => setMetodoPago(e.target.value as PaymentMethod)}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 mt-1"
                >
                  <option value="EFECTIVO">Efectivo</option>
                  <option value="YAPE">Yape</option>
                  <option value="PLIN">Plin</option>
                  <option value="TRANSFERENCIA">Transferencia</option>
                  <option value="TARJETA">Tarjeta</option>
                </select>
              </div>
            </div>

            {/* Campo Número de Documento */}
            <div>
              <Label htmlFor="nro-doc">Número de Comprobante / Recibo</Label>
              <Input
                id="nro-doc"
                type="text"
                value={nroDocumento}
                onChange={(e) => setNroDocumento(e.target.value)}
                className="mt-1"
                placeholder="Ej: REC-00054 o B001-000243"
              />
            </div>

          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalAbono(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleRegistrarAbono}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              Registrar abono
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}