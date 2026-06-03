/**
 * Servicio centralizado para todas las llamadas API
 * Mapea exactamente los endpoints del backend FastAPI
 */

import type {
  LoginCredentials,
  RegisterRequest,
  AuthTokens,
  User,
  CashBox,
  CashSession,
  OpenCashRequest,
  CloseCashRequest,
  Product,
  Category,
  Client,
  Supplier,
  CreateSaleRequest,
  Sale,
  CreatePurchaseRequest,
  Purchase,
  PaymentRequest,
  PaymentResponse,
  InventoryMovement,
} from '../types';

// Configuración base de la API
// En desarrollo usamos proxy de Vite para evitar problemas de CORS.
const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || '';

class ApiService {
  private refreshPromise: Promise<AuthTokens> | null = null;

  private getAuthHeader(): HeadersInit {
    const token = localStorage.getItem('access_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  private async refreshAuthToken(): Promise<boolean> {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
      return false;
    }

    if (!this.refreshPromise) {
      this.refreshPromise = (async () => {
        const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });

        if (!response.ok) {
          const error = await response.json().catch(() => ({ message: 'No se pudo refrescar sesión' }));
          throw new Error((error as any).message || 'No se pudo refrescar sesión');
        }

        const json = await response.json().catch(() => null);
        if (json && typeof json === 'object' && 'success' in json) {
          return ((json as any).data ?? json) as AuthTokens;
        }

        return json as AuthTokens;
      })();
    }

    try {
      const tokens = await this.refreshPromise;
      localStorage.setItem('access_token', tokens.access_token);
      localStorage.setItem('refresh_token', tokens.refresh_token);
      return true;
    } catch (error) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      return false;
    } finally {
      this.refreshPromise = null;
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    retry = true
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...this.getAuthHeader(),
      ...options.headers,
    };

    const response = await fetch(url, { ...options, headers });

    const parseJson = async () => {
      const json = await response.json().catch(() => null);
      if (json && typeof json === 'object' && 'success' in json) {
        if (json.success === false) {
          const message = (json as any).message || 'Error desconocido';
          throw new Error(message);
        }
        return (json as any).data !== undefined ? (json as any).data : json;
      }
      return json as any;
    };

    if (response.status === 401 && retry) {
      const refreshed = await this.refreshAuthToken();
      if (refreshed) {
        const retryHeaders = {
          'Content-Type': 'application/json',
          ...this.getAuthHeader(),
          ...options.headers,
        };
        const retryResponse = await fetch(url, { ...options, headers: retryHeaders });
        if (!retryResponse.ok) {
          const error = await retryResponse.json().catch(() => ({ message: 'Error desconocido' }));
          throw new Error((error as any).message || `Error ${retryResponse.status}`);
        }
        if (retryResponse.status === 204) {
          return {} as T;
        }
        const retryJson = await retryResponse.json().catch(() => null);
        if (retryJson && typeof retryJson === 'object' && 'success' in retryJson) {
          return ((retryJson as any).data !== undefined ? (retryJson as any).data : retryJson) as T;
        }
        return retryJson as T;
      }
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: `Error ${response.status}` }));
      const message = (error as any).message || `Error ${response.status}`;
      const err = new Error(message);
      (err as any).status = response.status;
      throw err;
    }

    if (response.status === 204) {
      return {} as T;
    }

    return parseJson();
  }

  // ============================================
  // AUTENTICACIÓN
  // ============================================

  async login(credentials: LoginCredentials): Promise<AuthTokens> {
    return this.request<AuthTokens>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async registerUser(data: RegisterRequest): Promise<AuthTokens> {
    return this.request<AuthTokens>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    return this.request<AuthTokens>('/api/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
  }

  async getMe(): Promise<User> {
    return this.request<User>('/api/auth/me');
  }

  // ============================================
  // USUARIOS (Solo ADMIN)
  // ============================================

  async getUsers(): Promise<User[]> {
    return this.request<User[]>('/api/users');
  }

  async getUser(id: number): Promise<User> {
    return this.request<User>(`/api/users/${id}`);
  }

  async updateUser(id: number, data: Partial<User>): Promise<User> {
    return this.request<User>(`/api/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteUser(id: number): Promise<void> {
    return this.request<void>(`/api/users/${id}`, {
      method: 'DELETE',
    });
  }

  // ============================================
  // CAJA
  // ============================================

  async getCashBoxes(): Promise<CashBox[]> {
    throw new Error('GET /api/cash/boxes no está soportado por el backend actual');
  }

  async openCashSession(data: OpenCashRequest): Promise<CashSession> {
    return this.request<CashSession>('/api/cash/sessions/open', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getActiveCashSession(): Promise<CashSession | null> {
    // El backend actual no expone un endpoint para obtener la sesión activa.
    return null;
  }

  async closeCashSession(sessionId: number, data: CloseCashRequest): Promise<CashSession> {
    return this.request<CashSession>(`/api/cash/sessions/${sessionId}/close`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ============================================
  // PRODUCTOS
  // ============================================

  private normalizeProduct(raw: any): Product {
    const categoryId = raw.categoria_id ?? raw.category_id ?? null;
    const rawCategory = raw.category ?? raw.categoria ?? undefined;

    const categoryName =
      rawCategory && typeof rawCategory === 'object'
        ? rawCategory.name
        : typeof rawCategory === 'string'
        ? rawCategory
        : categoryId
        ? `Categoría ${categoryId}`
        : undefined;

    const product: Product = {
      id: raw.id,
      name: raw.name ?? raw.nombre ?? '',
      code: raw.code ?? raw.sku ?? '',
      sku: raw.sku ?? raw.code ?? undefined,
      barcode: raw.barcode ?? null,
      categoria_id: raw.categoria_id ?? null,
      category_id: raw.category_id ?? raw.categoria_id ?? null,
      category: categoryName ? { id: categoryId ?? 0, name: categoryName } : undefined,
      brand: raw.brand ?? null,
      unit_measure: raw.unit_measure ?? undefined,
      price: Number(raw.venta_price ?? raw.price ?? 0),
      venta_price: Number(raw.venta_price ?? raw.price ?? 0),
      unit_cost: raw.unit_cost != null ? Number(raw.unit_cost) : undefined,
      stock_actual: Number(raw.stock_current ?? raw.stock_actual ?? 0),
      stock_current: Number(raw.stock_current ?? raw.stock_actual ?? 0),
      stock_minimo: Number(raw.stock_minimum ?? raw.min_stock ?? raw.stock_minimo ?? 0),
      stock_minimum: Number(raw.stock_minimum ?? raw.min_stock ?? raw.stock_minimo ?? 0),
      is_active: raw.active ?? raw.is_active ?? false,
      active: raw.active ?? raw.is_active ?? false,
    };

    return product;
  }

  private normalizeClient(raw: any): Client {
    const names = raw.names ?? raw.name ?? '';
    const name = raw.name ?? raw.names ?? names;

    return {
      id: raw.id,
      document: raw.document ?? raw.dni ?? '',
      names,
      name,
      last_names: raw.last_names ?? raw.lastName ?? undefined,
      phone: raw.phone ?? raw.telefono ?? undefined,
      email: raw.email ?? undefined,
      address: raw.address ?? raw.direccion ?? undefined,
      credit_limit: Number(raw.credit_limit ?? raw.creditLimit ?? 0),
      pending_balance: Number(raw.pending_balance ?? raw.pendingBalance ?? 0),
      credit_status: (raw.credit_status ?? raw.status ?? 'ACTIVO') as any,
      created_at: raw.created_at ?? raw.createdAt ?? '',
      is_active: raw.active ?? raw.is_active ?? true,
      active: raw.active ?? raw.is_active ?? true,
    };
  }

  async getProducts(): Promise<Product[]> {
    const rawProducts = await this.request<any[]>('/api/products');
    return rawProducts.map((raw) => this.normalizeProduct(raw));
  }

  async getProduct(id: number): Promise<Product> {
    const rawProduct = await this.request<any>(`/api/products/${id}`);
    return this.normalizeProduct(rawProduct);
  }

  async createProduct(data: Partial<Product>): Promise<Product> {
    return this.request<Product>('/api/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async adjustProductStock(
    id: number,
    data: { quantity: number; reason: string }
  ): Promise<Product> {
    // El backend espera los campos `cantidad` y `motivo` en el body
    const payload = {
      cantidad: data.quantity,
      motivo: data.reason,
    };
    return this.request<Product>(`/api/products/${id}/ajustes`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // ============================================
  // CATEGORÍAS
  // ============================================

  async getCategories(): Promise<Category[]> {
    return this.request<Category[]>('/api/categories');
  }

  async createCategory(data: Partial<Category>): Promise<Category> {
    return this.request<Category>('/api/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ============================================
  // CLIENTES
  // ============================================

  async getClients(): Promise<Client[]> {
    const rawClients = await this.request<any[]>('/api/clients');
    return rawClients.map((raw) => this.normalizeClient(raw));
  }

  async getClient(id: number): Promise<Client> {
    const rawClient = await this.request<any>(`/api/clients/${id}`);
    return this.normalizeClient(rawClient);
  }

  async createClient(data: Partial<Client>): Promise<Client> {
    return this.request<Client>('/api/clients', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ============================================
  // PROVEEDORES (Solo ADMIN)
  // ============================================

  async getSuppliers(): Promise<Supplier[]> {
    return this.request<Supplier[]>('/api/suppliers');
  }

  async createSupplier(data: Partial<Supplier>): Promise<Supplier> {
    return this.request<Supplier>('/api/suppliers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ============================================
  // VENTAS
  // ============================================

  async createSale(data: CreateSaleRequest): Promise<Sale> {
    return this.request<Sale>('/api/sales', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getSale(id: number): Promise<Sale> {
    return this.request<Sale>(`/api/sales/${id}`);
  }

  // ============================================
  // COMPRAS (Solo ADMIN)
  // ============================================

  async createPurchase(data: CreatePurchaseRequest): Promise<Purchase> {
    return this.request<Purchase>('/api/purchases', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ============================================
  // CUENTAS POR COBRAR
  // ============================================

  async registerPayment(data: PaymentRequest): Promise<PaymentResponse> {
    return this.request<PaymentResponse>('/api/receivables/payments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ============================================
  // INVENTARIO (Solo ADMIN)
  // ============================================

  async getInventoryMovements(): Promise<InventoryMovement[]> {
    return this.request<InventoryMovement[]>('/api/inventory/movements');
  }
}

export const apiService = new ApiService();
