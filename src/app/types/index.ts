// ============================================
// TIPOS DE USUARIO Y AUTENTICACIÓN
// ============================================
export type UserRole = 'admin' | 'user';  // Backend usa roles en minúsculas
export type UserRoleDisplay = 'ADMIN' | 'USER';

export interface User {
  id: number;
  email: string;
  full_name: string;
  username?: string;                // alias para componentes legacy
  role: UserRole;
  rol?: UserRoleDisplay;            // alias en mayúsculas para mostrar en UI
  is_active: boolean;
  created_at?: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  full_name: string;
  password: string;
}

export interface DecodedToken {
  sub: string;
  role: UserRole;      
  exp: number;
}

// ============================================
// TIPOS DE CAJA
// ============================================

export interface CashBox {
  id: number;
  name: string;
  description?: string;
  active: boolean;       // era "is_active"
}

export interface CashSession {
  id: number;
  caja_box_id: number;
  opening_usuario_id: number;
  closing_usuario_id: number | null;
  operation_date: string;
  opened_at?: string;
  closed_at?: string | null;
  opening_amount: number;
  closing_physical_amount: number | null;
  theoretical_amount: number | null;
  closing_difference: number | null;
  status: 'ABIERTA' | 'CERRADA';
  cash_box?: CashBox;
}

export interface OpenCashRequest {
  caja_box_id: number;
  opening_amount: number;
  operation_date: string;
}

export interface CloseCashRequest {
  closing_physical_amount: number;
}

// ============================================
// TIPOS DE PRODUCTOS
// ============================================

export interface Category {
  id: number;
  name: string;
  description?: string;
}

export interface Product {
  id: number;
  code: string;
  sku?: string;
  barcode?: string;
  name: string;
  categoria_id?: number;
  category_id?: number;
  category?: Category;
  brand?: string;
  unit_measure?: string;
  price: number;
  venta_price: number;
  unit_cost?: number;
  stock_actual: number;
  stock_current: number;
  stock_minimo: number;
  stock_minimum: number;
  is_active: boolean;
  active: boolean;
}

export interface AjusteInventarioRequest {
  cantidad: number;
  motivo: string;
}
// ============================================
// TIPOS DE CLIENTES
// ============================================

export type CreditStatus = 'ACTIVO' | 'MOROSO' | 'BLOQUEADO';

export interface Client {
  id: number;
  document?: string;
  names: string;
  name: string;
  last_names?: string;
  phone?: string;
  email?: string;
  address?: string;
  credit_limit: number;
  pending_balance: number;
  credit_status: CreditStatus;
  created_at: string;
  is_active?: boolean;
  active?: boolean;
}

// ============================================
// TIPOS DE VENTAS
// ============================================

export type PaymentMethod = 'EFECTIVO' | 'TRANSFERENCIA' | 'YAPE' | 'PLIN' | 'TARJETA';
export type PaymentType = 'CONTADO' | 'FIADO';

export interface SaleDetailIn {
  producto_id: number;
  quantity: number;
  unit_price: number;
}

export interface CreateSaleRequest {
  number: string;
  venta_type: PaymentType;       
  cliente_id: number | null;
  caja_session_id: number;
  subtotal: number;
  tax: number;
  total: number;
  payment_method: PaymentMethod | null;
  details: SaleDetailIn[];
}

export interface Sale {
  id: number;
  number: string;               
  venta_type: PaymentType;        
  cliente_id: number | null;    
  caja_session_id: number;      
  usuario_id: number;           
  total: number;
  payment_method: PaymentMethod | null;
  status: string;
  // ojo: el backend NO devuelve subtotal ni igv en VentaResponse
}

// ============================================
// TIPOS DE CARRITO (FRONTEND)
// ============================================

export interface CartItem {
  product: Product;
  quantity: number;
  subtotal: number;
}

export interface CartTotals {
  subtotal: number;
  igv: number;
  total: number;
}

// ============================================
// TIPOS DE PROVEEDORES
// ============================================

export interface Supplier {
  id: number;
  tax_id?: string;           
  business_name: string;     
  contact_name?: string;     
  phone?: string;
  address?: string;
  active: boolean;           
}

// ============================================
// TIPOS DE COMPRAS
// ============================================

export interface PurchaseDetailIn {
  producto_id: number;       // era product_id
  quantity: number;
  unit_cost: number;         // era unit_price
}

export interface CreatePurchaseRequest {
  proveedor_id: number;      // era supplier_id
  document_type: string;     // faltaba
  document_number: string;   // faltaba
  subtotal: number;          // faltaba
  tax: number;               // faltaba
  total: number;             // faltaba
  details: PurchaseDetailIn[];
}

export interface Purchase {
  id: number;
  proveedor_id: number;      // era supplier_id
  usuario_id: number;        // era user_id
  document_type: string;     // faltaba
  document_number: string;   // era purchase_number
  subtotal: number;
  tax: number;               // era igv
  total: number;
  status: string;            // faltaba
}

// ============================================
// TIPOS DE CUENTAS POR COBRAR
// ============================================

export interface Receivable {
  id: number;
  venta_id: number;          // era sale_id
  cliente_id: number;        // era client_id
  original_amount: number;   // era amount
  current_balance: number;   // era balance
  issue_date: string;
  due_date?: string;
  status: 'PENDIENTE' | 'CANCELADA' | 'VENCIDA';  // era 'PAGADO' — no existe
}

export type DocumentType = 'RECIBO' | 'BOLETA';

export interface PaymentRequest {
  account_id: number;           // era receivable_id
  caja_session_id: number;      // faltaba
  document_type: DocumentType;  // faltaba
  document_number: string;      // faltaba
  amount: number;
  payment_method: PaymentMethod;
}

export interface PaymentResponse {
  id: number;
  account_id: number;
  caja_session_id: number;
  usuario_id: number;
  document_number: string;
  amount: number;
}

// ============================================
// TIPOS DE INVENTARIO
// ============================================

export type MovementType = 'ENTRADA' | 'SALIDA' | 'AJUSTE';

export interface InventoryMovement {
  id: number;
  producto_id: number;       // era product_id
  movement_type: MovementType;
  reason: string;            // faltaba
  quantity: number;
  reference_type?: string;
  reference_id?: number;
}

// ============================================
// TIPOS DE RESPUESTA API
// ============================================

export interface ApiError {
  detail: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
}
