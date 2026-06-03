import { ChangeEvent, useState } from "react";
import { useApp } from "../context/AppContext";
import { Search, Plus, UserPlus, Edit, DollarSign, X } from "lucide-react";
import { Badge, BadgeStatus } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "../components/ui/dialog";
import { apiService } from "../services/api.service";
import { toast } from "sonner";
import { ClientCard } from "../components/ui/client-card";
import { Client } from "../types";

export function ClientesPage() {
  const [search, setSearch] = useState("");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showPaymentInput, setShowPaymentInput] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [modalCliente, setModalCliente] = useState(false);
  const [clienteForm, setClienteForm] = useState({
    names: '',
    last_names: '',
    document: '',
    phone: '',
    email: '',
    address: '',
    credit_limit: 0,
  });

  // 1. CORRECCIÓN: Traemos 'agregarCliente', 'caja' y 'movimientosCaja'
  const { clientes, obtenerCuentasCliente, registrarAbono, caja, movimientosCaja, agregarCliente } = useApp();

  // 2. CORRECCIÓN: Búsqueda segura usando las propiedades tipadas en inglés (names, document, phone)
  const filteredClients = clientes.filter((client: Client) =>
    (client.names ?? '').toLowerCase().includes(search.toLowerCase()) ||
    String(client.document ?? '').includes(search) ||
    String(client.phone ?? '').includes(search)
  );

  const handleClienteInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setClienteForm((prev) => ({
      ...prev,
      [name]: name === 'credit_limit' ? Number(value) : value,
    }));
  };

  const handleAgregarCliente = async () => {
    if (!clienteForm.names.trim()) {
      alert('Ingrese el nombre del cliente.');
      return;
    }
    if (clienteForm.credit_limit < 0) {
      alert('El límite de crédito no puede ser negativo.');
      return;
    }

    try {
      const createdClient = await apiService.createClient({
        names: clienteForm.names,
        last_names: clienteForm.last_names || undefined,
        document: clienteForm.document || undefined,
        phone: clienteForm.phone || undefined,
        email: clienteForm.email || undefined,
        address: clienteForm.address || undefined,
        credit_limit: clienteForm.credit_limit,
      });
      agregarCliente(createdClient);
      setClienteForm({
        names: '',
        last_names: '',
        document: '',
        phone: '',
        email: '',
        address: '',
        credit_limit: 0,
      });
      setModalCliente(false);
      toast.success('Cliente agregado correctamente.');
    } catch (error) {
      toast.error('No se pudo crear el cliente.');
    }
  };

  return (
    <div className="h-screen flex">
      {/* Lista de clientes */}
      <div className="flex-1 flex flex-col bg-slate-50">
        <div className="p-6 bg-white border-b border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-semibold text-slate-900">Gestión de Clientes</h1>
              <p className="text-sm text-slate-600 mt-1">Administra clientes y cuentas por cobrar</p>
            </div>
            <Dialog open={modalCliente} onOpenChange={setModalCliente}>
              <DialogTrigger asChild>
                <Button variant="primary" icon={<UserPlus className="size-4" />}>
                  Nuevo cliente
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Nuevo cliente</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="cliente-nombre">Nombre</Label>
                    <Input
                      id="cliente-nombre"
                      name="names"
                      value={clienteForm.names}
                      onChange={handleClienteInputChange}
                      placeholder="Ej. Juan"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cliente-apellido">Apellidos</Label>
                    <Input
                      id="cliente-apellido"
                      name="last_names"
                      value={clienteForm.last_names}
                      onChange={handleClienteInputChange}
                      placeholder="Ej. Pérez Gómez"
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
                  <div>
                    <Label htmlFor="cliente-limite">Límite de crédito</Label>
                    <Input
                      id="cliente-limite"
                      name="credit_limit"
                      type="number"
                      min="0"
                      step="0.01"
                      value={clienteForm.credit_limit}
                      onChange={handleClienteInputChange}
                      placeholder="0.00"
                      className="mt-1"
                    />
                  </div>
                </div>
                <DialogFooter>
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

          <Input
            placeholder="Buscar por nombre, DNI o teléfono..."
            icon={<Search className="size-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left text-xs font-medium text-slate-600 px-4 py-3">Nombre</th>
                  <th className="text-left text-xs font-medium text-slate-600 px-4 py-3">DNI</th>
                  <th className="text-left text-xs font-medium text-slate-600 px-4 py-3">Teléfono</th>
                  <th className="text-right text-xs font-medium text-slate-600 px-4 py-3">Límite crédito</th>
                  <th className="text-right text-xs font-medium text-slate-600 px-4 py-3">Saldo pendiente</th>
                  <th className="text-center text-xs font-medium text-slate-600 px-4 py-3">Estado</th>
                  <th className="text-center text-xs font-medium text-slate-600 px-4 py-3">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredClients.map((client: Client) => (
                  <tr
                    key={client.id}
                    className={`hover:bg-slate-50 ${
                      client.credit_status === "MOROSO" ? "bg-red-50/50" : ""
                    }`}
                  >
                    {/* 3. CORRECCIÓN: Mapeo de campos de la tabla a la interfaz real */}
                    <td className="px-4 py-3 text-sm text-slate-900">{client.names}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{client.document || '---'}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{client.phone || '---'}</td>
                    <td className="px-4 py-3 text-sm text-slate-900 text-right">
                      S/ {Number(client.credit_limit || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-red-600 text-right">
                      S/ {Number(client.pending_balance || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex justify-center">
                        <Badge status={client.credit_status as any} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                        className="p-1.5 hover:bg-slate-100 rounded text-slate-600"
                        onClick={() => setSelectedClient(client)}
                        type="button"
                      >
                        <Edit className="size-4" />
                      </button>
                      <button
                        className="p-1.5 hover:bg-emerald-50 rounded text-emerald-600"
                        onClick={() => setSelectedClient(client)}
                        type="button"
                      >
                        <DollarSign className="size-4" />
                      </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Panel lateral - Detalle del cliente */}
      {selectedClient && (
        <div className="w-[480px] bg-white border-l border-slate-200 flex flex-col">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Detalle del cliente</h3>
            <button
              onClick={() => {
                setSelectedClient(null);
                setShowPaymentInput(false);
                setPaymentAmount("");
              }}
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {/* Tarjeta de crédito */}
            <ClientCard
            name={selectedClient.names}
            status={selectedClient.credit_status}
            creditLimit={selectedClient.credit_limit}
            currentDebt={selectedClient.pending_balance}
          />

            {/* Historial de cuentas por cobrar */}
            <div>
              <h4 className="font-medium text-slate-900 mb-3">Cuentas por cobrar</h4>
              <div className="bg-slate-50 rounded-lg border border-slate-200 overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-slate-100 border-b border-slate-200">
                    <tr>
                      <th className="text-left px-3 py-2 text-slate-600">Fecha</th>
                      <th className="text-right px-3 py-2 text-slate-600">Monto</th>
                      <th className="text-right px-3 py-2 text-slate-600">Saldo</th>
                      <th className="text-center px-3 py-2 text-slate-600">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {obtenerCuentasCliente(String(selectedClient.id)).map((account: any) => (
                      <tr key={account.id} className="bg-white">
                        {/* 4. CORRECCIÓN: Nombres de propiedades de Receivable corregidos */}
                        <td className="px-3 py-2 text-slate-700">
                          {account.issue_date ? new Date(account.issue_date).toLocaleDateString() : '---'}
                        </td>
                        <td className="px-3 py-2 text-right text-slate-900">
                          S/ {Number(account.original_amount || 0).toFixed(2)}
                        </td>
                        <td className="px-3 py-2 text-right font-medium text-red-600">
                          S/ {Number(account.current_balance || 0).toFixed(2)}
                        </td>
                        <td className="px-3 py-2 text-center">
                          <Badge status={account.status as BadgeStatus} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Historial de abonos (Filtrado inteligente desde movimientosCaja) */}
            <div>
              <h4 className="font-medium text-slate-900 mb-3">Abonos recientes</h4>
              <div className="space-y-2">
                {movimientosCaja
                  .filter((m: any) => {
                    const cuentas = obtenerCuentasCliente(String(selectedClient.id));
                    return cuentas.some((c: any) => m.concepto.includes(`Abono cuenta ${c.id}`));
                  })
                  .map((payment: any) => (
                    <div key={payment.id} className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                      <div>
                        <div className="text-xs text-emerald-800 font-medium">{payment.concepto}</div>
                        <div className="text-xs text-emerald-600 mt-0.5">
                          {new Date(payment.fecha).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-sm font-semibold text-emerald-700">
                        S/ {Number(payment.monto).toFixed(2)}
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Registrar abono */}
            {showPaymentInput ? (
              <div className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <Input
                  label="Monto del abono (S/)"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                />
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setShowPaymentInput(false);
                      setPaymentAmount("");
                    }}
                  >
                    Cancelar
                  </Button>
                  <Button
                    variant="success"
                    size="sm"
                    className="flex-1"
                    disabled={!paymentAmount || parseFloat(paymentAmount) <= 0}
                    onClick={async () => {
                      if (caja?.estado !== 'ABIERTA') {
                        alert('La caja debe estar abierta para registrar abonos');
                        return;
                      }

                      const cuentas = obtenerCuentasCliente(String(selectedClient.id));
                      const target = cuentas.find((c: any) => c.status === 'PENDIENTE');
                      
                      if (target) {
                        // 5. CORRECCIÓN: Firma exacta de 6 argumentos requerida por AppContext
                        const response = await registrarAbono(
                          Number(target.id),          // cuentaId
                          Number(paymentAmount),      // monto
                          caja.id,                    // cajaSessionId
                          'RECIBO',                   // documentType
                          `REC-${Date.now()}`,        // documentNumber
                          'EFECTIVO'                  // paymentMethod
                        );

                        if (response) {
                          setShowPaymentInput(false);
                          setPaymentAmount('');
                          // Refrescar el cliente seleccionado visualmente
                          const clienteActualizado = clientes.find(c => c.id === selectedClient.id);
                          if (clienteActualizado) setSelectedClient(clienteActualizado);
                        }
                      } else {
                        alert('Este cliente no tiene cuentas pendientes de pago.');
                      }
                    }}
                  >
                    Confirmar abono
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="success"
                className="w-full"
                icon={<DollarSign className="size-4" />}
                onClick={() => {
                  if (caja?.estado !== 'ABIERTA') {
                    alert('Debe abrir caja antes de recibir un abono de crédito.');
                    return;
                  }
                  setShowPaymentInput(true);
                }}
              >
                Registrar abono
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
