import { useState } from 'react';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { useApp } from '../context/AppContext';
import { ProductoCard } from '../components/camuchita/ProductoCard';
import { CarritoFila } from '../components/camuchita/CarritoFila';
import { ClienteCreditoCard } from '../components/camuchita/ClienteCreditoCard';
import type { PaymentType, Product } from '../types';
import { Search, ShoppingCart, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function POSPage() {
  const {
    productos,
    buscarProductos,
    filtrarPorCategoria,
    carrito,
    agregarAlCarrito,
    actualizarCantidad,
    eliminarDelCarrito,
    calcularTotales,
    registrarVenta,
    clientes,
    obtenerCliente,
    caja,
  } = useApp();

  const [busqueda, setBusqueda] = useState('');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todos');
  const [tipoVenta, setTipoVenta] = useState<PaymentType>('CONTADO');
  const [clienteId, setClienteId] = useState<string>('');

  // Los productos del backend traen la categoría anidada como objeto o string
  const getCatName = (p: Product): string => {
    const cat = (p as any).categoria ?? (p as any).category ?? '';
    return typeof cat === 'object' ? (cat?.name ?? 'Sin categoría') : (cat || 'Sin categoría');
  };

 const categorias = ['Todos', ...Array.from(new Set(productos.map(getCatName)))];
  
  const productosVisibles = busqueda 
    ? buscarProductos(busqueda)
    : filtrarPorCategoria(categoriaSeleccionada);

  const totales = calcularTotales();
  const clienteSeleccionado = clienteId ? obtenerCliente(clienteId) : undefined;
  
  const creditoDisponible = clienteSeleccionado 
    ? clienteSeleccionado.credit_limit - clienteSeleccionado.pending_balance 
    : 0;

  const puedeVenderFiado = 
    tipoVenta === 'CONTADO' || 
    (clienteSeleccionado && 
     clienteSeleccionado.credit_status === 'ACTIVO' && 
     creditoDisponible >= totales.total);

  const handleAgregarProducto = (producto: any) => {
    if (caja.estado !== 'ABIERTA') {
      toast.error('No se puede vender con la caja cerrada');
      return;
    }
    agregarAlCarrito(producto, 1);
    toast.success(`${producto.nombre} agregado al carrito`);
  };

  const handleConfirmarVenta = () => {
    if (caja.estado !== 'ABIERTA') {
      toast.error('No se puede vender con la caja cerrada');
      return;
    }

    if (carrito.length === 0) {
      toast.error('El carrito está vacío');
      return;
    }

    if (tipoVenta === 'FIADO' && !clienteId) {
      toast.error('Debe seleccionar un cliente para venta al fiado');
      return;
    }

    if (tipoVenta === 'FIADO' && !puedeVenderFiado) {
      toast.error('El cliente no puede comprar al fiado');
      return;
    }

    (async () => {
      const res = await registrarVenta(tipoVenta, tipoVenta === 'FIADO' ? clienteId : undefined);
      if (res.success) {
        toast.success('Venta registrada exitosamente');
        setClienteId('');
        setTipoVenta('CONTADO');
      } else {
        toast.error(res.message || 'Error al registrar la venta');
      }
    })();
  };

  return (
    <div className="h-screen flex">
      {/* Columna izquierda - Catálogo */}
      <div className="flex-1 flex flex-col bg-white">
        <div className="p-4 border-b">
          <h1 className="text-xl font-semibold mb-3">Terminal POS</h1>
          
          {/* Barra de búsqueda */}
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Buscar producto o escanear código..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Filtros por categoría */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categorias.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setCategoriaSeleccionada(cat);
                  setBusqueda('');
                }}
                className={`
                  px-3 py-1 rounded-full text-sm whitespace-nowrap transition-colors
                  ${categoriaSeleccionada === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }
                `}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Cuadrícula de productos */}
        <div className="flex-1 overflow-y-auto p-4">
          {caja.estado !== 'ABIERTA' && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
              <AlertCircle className="inline w-5 h-5 mr-2" />
              <span className="font-medium">Caja cerrada.</span> No se pueden realizar ventas.
            </div>
          )}
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {productosVisibles.map((producto) => (
              <ProductoCard
                key={producto.id}
                producto={producto}
                onAgregar={handleAgregarProducto}
              />
            ))}
          </div>

          {productosVisibles.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              No se encontraron productos
            </div>
          )}
        </div>
      </div>

      {/* Columna derecha - Carrito */}
      <div className="w-[420px] bg-slate-50 border-l flex flex-col">
        <div className="p-4 bg-white border-b">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold">Venta actual</h2>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <ShoppingCart className="w-4 h-4" />
              <span>{carrito.length} ítems</span>
            </div>
          </div>

          {/* Selector tipo de venta */}
          <Tabs value={tipoVenta} onValueChange={(v) => setTipoVenta(v as PaymentType)}>
            <TabsList className="w-full">
              <TabsTrigger value="CONTADO" className="flex-1">CONTADO</TabsTrigger>
              <TabsTrigger value="FIADO" className="flex-1">FIADO</TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Selector de cliente para fiado */}
          {tipoVenta === 'FIADO' && (
            <div className="mt-3">
              <Select value={clienteId} onValueChange={setClienteId}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clientes.map((cliente) => (
                    <SelectItem key={cliente.id} value={String(cliente.id)}>
                      {cliente.names} - {cliente.document}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        {/* Tarjeta de crédito del cliente */}
        {tipoVenta === 'FIADO' && clienteSeleccionado && (
          <div className="p-4">
            <ClienteCreditoCard cliente={clienteSeleccionado} />
          </div>
        )}

        {/* Lista de productos en el carrito */}
        <div className="flex-1 overflow-y-auto p-4">
          {carrito.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Carrito vacío</p>
            </div>
          ) : (
            <div className="space-y-1">
              {carrito.map((item) => (
                <CarritoFila
                  key={item.product.id}
                  item={item}
                  onActualizarCantidad={actualizarCantidad}
                  onEliminar={eliminarDelCarrito}
                />
              ))}
            </div>
          )}
        </div>

        {/* Totales y botón confirmar */}
        <div className="p-4 bg-white border-t">
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">Subtotal:</span>
              <span className="font-medium tabular-nums">S/ {totales.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-600">IGV (18%):</span>
              <span className="font-medium tabular-nums">S/ {totales.igv.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t pt-2">
              <span>Total:</span>
              <span className="tabular-nums">S/ {totales.total.toFixed(2)}</span>
            </div>
          </div>

          {tipoVenta === 'FIADO' && clienteSeleccionado && !puedeVenderFiado && (
            <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-800">
              <AlertCircle className="inline w-4 h-4 mr-1" />
              Cliente {clienteSeleccionado.credit_status === 'MOROSO' ? 'MOROSO' : 'BLOQUEADO'}.
              No puede comprar al fiado.
            </div>
          )}

          <Button
            onClick={handleConfirmarVenta}
            disabled={carrito.length === 0 || !puedeVenderFiado || caja.estado !== 'ABIERTA'}
            className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-lg"
          >
            Confirmar venta
          </Button>
        </div>
      </div>
    </div>
  );
}
