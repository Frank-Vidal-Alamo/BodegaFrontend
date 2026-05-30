import { useState } from "react";
import { useApp } from "../context/AppContext";
import { Search, Plus, Edit, DollarSign, X } from "lucide-react";
import { Badge, BadgeStatus } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { ClientCard } from "../components/ui/client-card";
import { Client } from "../types";

export function ClientesPage() {
  const [search, setSearch] = useState("");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showPaymentInput, setShowPaymentInput] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");

  // 1. CORRECCIÓN: Traemos 'caja' y 'movimientosCaja' ya que 'abonos' no existe en el Contexto
  const { clientes, obtenerCuentasCliente, registrarAbono, caja, movimientosCaja } = useApp();

  // 2. CORRECCIÓN: Búsqueda segura usando las propiedades tipadas en inglés (names, document, phone)
  const filteredClients = clientes.filter((client: Client) =>
    (client.names ?? '').toLowerCase().includes(search.toLowerCase()) ||
    String(client.document ?? '').includes(search) ||
    String(client.phone ?? '').includes(search)
  );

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
            <Button variant="primary" icon={<Plus className="size-4" />}>
              Nuevo cliente
            </Button>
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
                    className={`hover:bg-slate-50 cursor-pointer ${
                      client.credit_status === "MOROSO" ? "bg-red-50/50" : ""
                    }`}
                    onClick={() => setSelectedClient(client)}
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
                        <button className="p-1.5 hover:bg-slate-100 rounded text-slate-600">
                          <Edit className="size-4" />
                        </button>
                        <button className="p-1.5 hover:bg-emerald-50 rounded text-emerald-600">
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
            <ClientCard {...selectedClient} />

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
