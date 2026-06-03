import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { apiService } from '../services/api.service';
import { useAuth } from './AuthContext';
import { useCash } from './CashContext';
import {
  User,
  Product,
  Client,
  CartItem,
  CartTotals,
  Sale,
  CashSession,
  PaymentType,
  CreateSaleRequest,
  Receivable,
  PaymentRequest,
  PaymentResponse,
} from '../types';
 
// ──────────────────────────────────────────────────────────────
// Tipos de estado interno (no vienen del backend)
// ──────────────────────────────────────────────────────────────
 
interface CajaLocal {
  id: number;
  estado: 'ABIERTA' | 'CERRADA';
  cajero: string;
  saldo_inicial: number;
  ingresos: number;
  egresos: number;
  saldo_teorico: number;
  fecha_apertura?: Date;
  fecha_cierre?: Date;
  efectivo_fisico?: number;
  diferencia?: number;
}
 
interface MovimientoCajaLocal {
  id: string;
  fecha: Date;
  tipo: 'INGRESO' | 'EGRESO';
  concepto: string;
  monto: number;
  usuario: string;
}
 
interface VentaLocal {
  id: number | string;
  fecha: Date;
  tipo: PaymentType;
  cliente_id?: string;
  cliente_nombre?: string;
  items: CartItem[];
  subtotal: number;
  igv: number;
  total: number;
  estado: 'COMPLETADA' | 'ANULADA';
  cajero: string;
}
 
// ──────────────────────────────────────────────────────────────
// Interfaz del contexto
// ──────────────────────────────────────────────────────────────
 
interface AppContextType {
  usuario: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
 
  productos: Product[];
  buscarProductos: (query: string) => Product[];
  filtrarPorCategoria: (categoria: string) => Product[];
 
  clientes: Client[];
  obtenerCliente: (id: string | number) => Client | undefined;
  actualizarCliente: (cliente: Client) => void;
  agregarCliente: (cliente: Client) => void;

  carrito: CartItem[];
  agregarAlCarrito: (producto: Product, cantidad: number) => void;
  actualizarCantidad: (productoId: string | number, cantidad: number) => void;
  eliminarDelCarrito: (productoId: string | number) => void;
  vaciarCarrito: () => void;
  calcularTotales: () => CartTotals;
 
  ventas: VentaLocal[];
  registrarVenta: (tipo: PaymentType, clienteId?: string) => Promise<{ success: boolean; message?: string }>;
  agregarVentaLocal: (venta: VentaLocal) => void;
  ventasDelDia: () => VentaLocal[];

  caja: CajaLocal;
  abrirCaja: (saldoInicial: number) => void;
  cerrarCaja: (efectivoFisico: number) => void;
  movimientosCaja: MovimientoCajaLocal[];
 
  cuentasPorCobrar: Receivable[];
  obtenerCuentasCliente: (clienteId: string) => Receivable[];
  registrarAbono: (cuentaId: number, monto: number, cajaSessionId: number, documentType: 'RECIBO' | 'BOLETA', documentNumber: string, paymentMethod: PaymentRequest['payment_method']) => Promise<PaymentResponse | null>;
}
 
// ──────────────────────────────────────────────────────────────
// Contexto y Provider
// ──────────────────────────────────────────────────────────────
 
const AppContext = createContext<AppContextType | undefined>(undefined);
 
export function AppProvider({ children }: { children: ReactNode }) {
  const { user: authUser, login: authLogin, logout: authLogout } = useAuth();
  const usuario = authUser;
  const [productos, setProductos] = useState<Product[]>([]);
  const [clientes, setClientes] = useState<Client[]>([]);
  const [carrito, setCarrito] = useState<CartItem[]>([]);
  const [ventas, setVentas] = useState<VentaLocal[]>([]);
  const [caja, setCaja] = useState<CajaLocal>({
    id: 0,
    estado: 'CERRADA',
    cajero: '',
    saldo_inicial: 0,
    ingresos: 0,
    egresos: 0,
    saldo_teorico: 0,
  });
  const [movimientosCaja, setMovimientosCaja] = useState<MovimientoCajaLocal[]>([]);
  const [cuentasPorCobrar, setCuentasPorCobrar] = useState<Receivable[]>([]);
  const { cashSession } = useCash();

  // ── Carga inicial desde backend ──────────────────────────────
  useEffect(() => {
    let mounted = true;

    const loadFromApi = async () => {
      if (!authUser) return;
      try {
        const [apiProducts, apiClients] = await Promise.all([
          apiService.getProducts(),
          apiService.getClients(),
        ]);

        if (!mounted) return;

        if (apiProducts?.length) setProductos(apiProducts as Product[]);
        if (apiClients?.length) setClientes(apiClients as Client[]);
      } catch {
        // Si falla la API, la app sigue funcionando con estado vacío
      }
    };

    loadFromApi();
    return () => { mounted = false; };
  }, [authUser]);

  useEffect(() => {
    if (cashSession?.status === 'ABIERTA') {
      setCaja(prev => ({
        ...prev,
        id: cashSession.id,
        estado: 'ABIERTA',
        cajero: usuario?.full_name || prev.cajero,
        saldo_inicial: cashSession.opening_amount,
        saldo_teorico: cashSession.theoretical_amount ?? cashSession.opening_amount,
      }));
    } else {
      setCaja(prev => ({
        ...prev,
        estado: 'CERRADA',
      }));
    }
  }, [cashSession, usuario?.full_name]);
 
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      await authLogin({ email, password });
      return true;
    } catch {
      return false;
    }
  };
 
  const logout = () => {
    authLogout();
    setCarrito([]);
  };
 
  // ── Productos ────────────────────────────────────────────────
 
  const buscarProductos = (query: string): Product[] => {
    const q = query.toLowerCase();
    return productos.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q)
    );
  };
 
  const filtrarPorCategoria = (categoria: string): Product[] => {
    if (categoria === 'Todos') return productos;
    // categoria puede ser el nombre de la categoría
    return productos.filter(p => {
      const cat = (p as any).categoria ?? (p as any).category ?? '';
      const catName = typeof cat === 'object' ? cat?.name : cat;
      return catName === categoria;
    });
  };
 
  // ── Clientes ─────────────────────────────────────────────────
 
  const obtenerCliente = (id: string | number): Client | undefined =>
    clientes.find(c => String(c.id) === String(id));
 
  const actualizarCliente = (cliente: Client) => {
    setClientes(prev => prev.map(c => c.id === cliente.id ? cliente : c));
  };

  const agregarCliente = (cliente: Client) => {
    setClientes(prev => [cliente, ...prev]);
  };
 
  // ── Carrito ──────────────────────────────────────────────────
 
  const agregarAlCarrito = (producto: Product, cantidad: number) => {
    if (producto.stock_current < cantidad) return;
 
    setCarrito(prev => {
      const existe = prev.find(item => item.product.id === producto.id);
      if (existe) {
        return prev.map(item =>
          item.product.id === producto.id
            ? {
                ...item,
                quantity: item.quantity + cantidad,
                subtotal: (item.quantity + cantidad) * producto.venta_price,
              }
            : item
        );
      }
      return [...prev, { product: producto, quantity: cantidad, subtotal: cantidad * producto.venta_price }];
    });
  };
 
  const actualizarCantidad = (productoId: string | number, cantidad: number) => {
    if (cantidad <= 0) {
      eliminarDelCarrito(productoId);
      return;
    }
    setCarrito(prev =>
      prev.map(item =>
        String(item.product.id) === String(productoId)
          ? { ...item, quantity: cantidad, subtotal: cantidad * item.product.venta_price }
          : item
      )
    );
  };
 
  const eliminarDelCarrito = (productoId: string | number) => {
    setCarrito(prev => prev.filter(item => String(item.product.id) !== String(productoId)));
  };
 
  const vaciarCarrito = () => setCarrito([]);
 
  const calcularTotales = (): CartTotals => {
    const subtotal = carrito.reduce((sum, item) => sum + item.subtotal, 0);
    const igv = subtotal * 0.18;
    return { subtotal, igv, total: subtotal + igv };
  };
 
  // ── Ventas ───────────────────────────────────────────────────
 
  const registrarVenta = async (
    tipo: PaymentType,
    clienteId?: string
  ): Promise<{ success: boolean; message?: string }> => {
    if (caja.estado !== 'ABIERTA') return { success: false, message: 'Caja no está abierta' };
    if (carrito.length === 0)      return { success: false, message: 'Carrito vacío' };
 
    // Validaciones para venta al fiado
    if (tipo === 'FIADO') {
      if (!clienteId) return { success: false, message: 'Debe seleccionar un cliente para venta al fiado' };
      const cliente = obtenerCliente(clienteId);
      if (!cliente) return { success: false, message: 'Cliente no encontrado' };
      if (cliente.credit_status === 'MOROSO' || cliente.credit_status === 'BLOQUEADO') {
        return { success: false, message: `Cliente ${cliente.credit_status.toLowerCase()}. No puede comprar al fiado` };
      }
      const totales = calcularTotales();
      const creditoDisponible = cliente.credit_limit - cliente.pending_balance;
      if (totales.total > creditoDisponible) {
        return { success: false, message: `Límite de crédito excedido. Disponible: S/ ${creditoDisponible.toFixed(2)}` };
      }
    }
 
    try {
      if (!cashSession) return { success: false, message: 'No hay sesión de caja activa' };
 
      const totales = calcularTotales();
 
      const salePayload: CreateSaleRequest = {
        number: `V${Date.now()}`,
        venta_type: tipo,
        cliente_id: tipo === 'FIADO' ? Number(clienteId) : null,
        caja_session_id: cashSession.id,
        subtotal: totales.subtotal,
        tax: totales.igv,
        total: totales.total,
        payment_method: tipo === 'CONTADO' ? 'EFECTIVO' : null,
        details: carrito.map(item => ({
          producto_id: item.product.id,
          quantity: item.quantity,
          unit_price: item.product.venta_price,
        })),
      };
 
      const created: Sale = await apiService.createSale(salePayload as any).catch((err) => { console.error(err); throw err; });
      if (!created) return { success: false, message: 'No se creó la venta' };
 
      const nuevaVenta: VentaLocal = {
        id: created.id,
        fecha: new Date(),
        tipo,
        cliente_id: clienteId,
        cliente_nombre: clienteId ? obtenerCliente(clienteId)?.names : undefined,
        items: [...carrito],
        subtotal: totales.subtotal,
        igv: totales.igv,
        total: totales.total,
        estado: 'COMPLETADA',
        cajero: usuario?.full_name || 'Sistema',
      };
 
      setVentas(prev => [...prev, nuevaVenta]);
 
      // Refrescar productos para reflejar stocks actualizados
      try {
        const apiProducts = await apiService.getProducts();
        if (apiProducts?.length) setProductos(apiProducts as Product[]);
      } catch { /* ignore */ }
 
      vaciarCarrito();
      return { success: true };
    } catch (error) {
      console.error('Error registrando venta:', error);
      return { success: false, message: (error as any)?.message ?? String(error) };
    }
  };

  const agregarVentaLocal = (venta: VentaLocal) => {
    setVentas(prev => [...prev, venta]);
  };
 
  const ventasDelDia = (): VentaLocal[] => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return ventas.filter(v => {
      const d = new Date(v.fecha);
      d.setHours(0, 0, 0, 0);
      return d.getTime() === hoy.getTime();
    });
  };
 
  // ── Caja ─────────────────────────────────────────────────────
 
  const abrirCaja = (saldoInicial: number) => {
    setCaja({
      id: Math.floor(Date.now() / 1000),
      estado: 'ABIERTA',
      fecha_apertura: new Date(),
      cajero: usuario?.full_name || 'Sistema',
      saldo_inicial: saldoInicial,
      ingresos: 0,
      egresos: 0,
      saldo_teorico: saldoInicial,
    });
  };
 
  const cerrarCaja = (efectivoFisico: number) => {
    setCaja(prev => ({
      ...prev,
      estado: 'CERRADA',
      fecha_cierre: new Date(),
      efectivo_fisico: efectivoFisico,
      diferencia: efectivoFisico - prev.saldo_teorico,
    }));
  };
 
  // ── Cuentas por cobrar ───────────────────────────────────────
 
  const obtenerCuentasCliente = (clienteId: string): Receivable[] =>
    cuentasPorCobrar.filter(c => String(c.cliente_id) === clienteId);
 
  const registrarAbono = async (
    cuentaId: number,
    monto: number,
    cajaSessionId: number,
    documentType: 'RECIBO' | 'BOLETA',
    documentNumber: string,
    paymentMethod: PaymentRequest['payment_method']
  ): Promise<PaymentResponse | null> => {
    const cuenta = cuentasPorCobrar.find(c => c.id === cuentaId);
    if (!cuenta || monto <= 0 || monto > cuenta.current_balance) return null;
 
    const payload: PaymentRequest = {
      account_id: cuentaId,
      caja_session_id: cajaSessionId,
      document_type: documentType,
      document_number: documentNumber,
      amount: monto,
      payment_method: paymentMethod,
    };
 
    try {
      const response = await apiService.registerPayment(payload);

      // Actualizar cuenta localmente
      setCuentasPorCobrar(prev =>
        prev.map(c => {
          if (c.id !== cuentaId) return c;
          const nuevoSaldo = c.current_balance - monto;
          return {
            ...c,
            current_balance: nuevoSaldo,
            status: nuevoSaldo === 0 ? 'CANCELADA' : c.status,
          };
        })
      );
 
      // Actualizar saldo del cliente localmente
      const cliente = obtenerCliente(cuenta.cliente_id);
      if (cliente) {
        const nuevoSaldo = cliente.pending_balance - monto;
        actualizarCliente({
          ...cliente,
          pending_balance: nuevoSaldo,
          credit_status: nuevoSaldo === 0 ? 'ACTIVO' : nuevoSaldo > cliente.credit_limit ? 'MOROSO' : cliente.credit_status,
        });
      }
 
      // Registrar movimiento en caja local
      if (caja.estado === 'ABIERTA') {
        setCaja(prev => ({
          ...prev,
          ingresos: prev.ingresos + monto,
          saldo_teorico: prev.saldo_teorico + monto,
        }));
        setMovimientosCaja(prev => [
          ...prev,
          {
            id: `M${Date.now()}`,
            fecha: new Date(),
            tipo: 'INGRESO',
            concepto: `Abono cuenta ${cuentaId}`,
            monto,
            usuario: usuario?.full_name || 'Sistema',
          },
        ]);
      }
 
      return response;
    } catch (error) {
      console.error('Error registrando abono:', error);
      return null;
    }
  };
 
  // ── Provider ─────────────────────────────────────────────────
 
  return (
    <AppContext.Provider
      value={{
        usuario,
        login,
        logout,
        productos,
        buscarProductos,
        filtrarPorCategoria,
        clientes,
        obtenerCliente,
        actualizarCliente,
        agregarCliente,
        carrito,
        agregarAlCarrito,
        actualizarCantidad,
        eliminarDelCarrito,
        vaciarCarrito,
        calcularTotales,
        ventas,
        registrarVenta,
        agregarVentaLocal,
        ventasDelDia,
        caja,
        abrirCaja,
        cerrarCaja,
        movimientosCaja,
        cuentasPorCobrar,
        obtenerCuentasCliente,
        registrarAbono,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
 
export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp debe ser usado dentro de un AppProvider');
  }
  return context;
}