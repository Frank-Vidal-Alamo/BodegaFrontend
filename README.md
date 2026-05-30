# Tienda Camuchita - Sistema de Gestión de Ventas

Sistema web de gestión de ventas, caja e inventario para tiendas de abarrotes, construido con React, TypeScript y Tailwind CSS.

## 🏗️ Arquitectura del Sistema

### Stack Tecnológico

- **Frontend**: React 18.3 + TypeScript
- **Routing**: React Router 7
- **Estilos**: Tailwind CSS 4
- **Componentes UI**: Radix UI + shadcn/ui
- **Formularios**: React Hook Form
- **Notificaciones**: Sonner
- **Backend (esperado)**: FastAPI con Python

### Estructura de Carpetas

```
src/
├── app/
│   ├── components/
│   │   ├── guards/          # Protección de rutas
│   │   │   ├── ProtectedRoute.tsx
│   │   │   ├── AdminRoute.tsx
│   │   │   └── CashRoute.tsx
│   │   ├── ui/              # Componentes reutilizables
│   │   └── layout.tsx       # Layout principal con sidebar
│   ├── context/
│   │   ├── AuthContext.tsx  # Autenticación y roles
│   │   └── CashContext.tsx  # Control de flujo de caja
│   ├── pages/               # Páginas de la aplicación
│   │   ├── login.tsx
│   │   ├── dashboard.tsx
│   │   ├── pos.tsx          # Terminal de ventas (POS)
│   │   ├── caja.tsx
│   │   ├── apertura-caja.tsx
│   │   ├── clientes.tsx
│   │   ├── productos.tsx
│   │   ├── usuarios.tsx     # Solo ADMIN
│   │   ├── compras.tsx      # Solo ADMIN
│   │   └── inventario.tsx   # Solo ADMIN
│   ├── services/
│   │   └── api.service.ts   # Cliente HTTP para FastAPI
│   ├── types/
│   │   └── index.ts         # Tipos TypeScript
│   ├── App.tsx
│   └── routes.tsx           # Configuración de rutas
└── styles/
    └── theme.css            # Tokens de diseño
```

## 🔐 Roles y Permisos

### ADMIN (Administrador)
- Control total del sistema
- Acceso a reportes, compras, inventario
- Gestión de usuarios
- Ajustes manuales de stock

### USER (Cajero/Empleado)
- Operación de ventas (Terminal POS)
- Apertura y cierre de su propia caja
- Consulta de clientes
- **Restricción**: No puede vender sin caja abierta

## 🚀 Reglas de Negocio Implementadas

### 1. Sistema de Autenticación con Roles

- **AuthService**: Manejo de JWT con `localStorage`
- **AuthGuard**: Bloquea rutas que requieren autenticación
- **AdminGuard**: Redirige a `/dashboard` si un USER intenta acceder a rutas de ADMIN
- Decodificación del token JWT para extraer el rol del usuario

### 2. Control de Flujo de Caja

- Al iniciar sesión, se verifica automáticamente si hay caja abierta (`GET /api/cash/sessions/active`)
- **CashService**: Almacena globalmente el `cash_session_id` en un contexto reactivo
- **CashGuard**: Bloquea `/pos` y redirige a `/caja/apertura` si no hay caja abierta
- Pantalla de apertura muestra selector de cajas físicas (`GET /api/cash/boxes`)
- Input de `opening_amount` (monto inicial)
- Envío de apertura: `POST /api/cash/sessions/open`

### 3. Módulo de Ventas (POS)

#### Escenario A: Venta al Contado
- Campo `client_id` se envía como `null`
- No se solicitan datos del cliente en la interfaz
- Venta rápida sin validaciones adicionales

#### Escenario B: Venta al Fiado (Crédito)
- Al activar "Venta al Fiado", aparece selector de cliente
- Se carga lista de clientes: `GET /api/clients`
- **Validación en tiempo real**:
  - `credit_status` debe ser `'ACTIVO'`
  - `total` del carrito ≤ `credit_limit - pending_balance`
  - Si no se cumple, botón "Confirmar Venta" se deshabilita
  - Se muestra alerta roja con el motivo

#### Validaciones Adicionales
- No se puede agregar producto sin stock
- No se puede vender cantidad mayor al stock disponible
- Cálculo automático de IGV 18%

### 4. Mapeo de Endpoints del Backend

```typescript
// Autenticación
POST /api/auth/login
POST /api/auth/refresh
GET  /api/auth/me

// Usuarios (Solo ADMIN)
GET    /api/users
GET    /api/users/{id}
PUT    /api/users/{id}
DELETE /api/users/{id}

// Productos
GET  /api/products
POST /api/products
POST /api/products/{id}/ajustes  // Solo ADMIN

// Categorías
GET  /api/categories
POST /api/categories

// Clientes
GET  /api/clients
POST /api/clients

// Proveedores (Solo ADMIN)
GET  /api/suppliers
POST /api/suppliers

// Caja
POST /api/cash/boxes
POST /api/cash/sessions/open
POST /api/cash/sessions/{id}/close
GET  /api/cash/sessions/active

// Ventas
POST /api/sales
GET  /api/sales/{id}

// Compras (Solo ADMIN)
POST /api/purchases

// Cuentas por Cobrar
POST /api/receivables/payments

// Inventario (Solo ADMIN)
GET /api/inventory/movements
```

## 📦 Instalación y Configuración

### 1. Instalar dependencias

```bash
pnpm install
```

### 2. Configurar variables de entorno

Copia el archivo `.env.example` a `.env`:

```bash
cp .env.example .env
```

Edita `.env` y configura la URL de tu backend:

```
VITE_API_URL=http://localhost:8000
```

### 3. Iniciar el servidor de desarrollo

```bash
pnpm dev
```

La aplicación estará disponible en `http://localhost:5173`

## 🔑 Credenciales de Prueba

### Administrador
- Email: `admin@camuchita.com`
- Password: `admin123`

### Cajero
- Email: `cajero@camuchita.com`
- Password: `cajero123`

## 🎨 Sistema de Diseño

### Paleta de Colores

| Rol           | Color        | Tailwind      | Uso                                  |
|---------------|--------------|---------------|--------------------------------------|
| Primario      | Slate Blue   | blue-600/700  | Acciones principales, sidebar activo |
| Éxito/Ingreso | Emerald      | emerald-500/600 | Confirmar venta, caja abierta       |
| Peligro/Deuda | Crimson      | red-600/700   | Alertas, stock crítico, morosos     |
| Advertencia   | Amber        | amber-500     | Stock bajo mínimo, crédito agotándose |
| Neutro        | Slate        | slate-50 a 900 | Fondos, textos, bordes              |

### Tipografía

- **Display/Headings**: DM Sans (600-700)
- **Body/Labels**: Inter (400-500)
- **Datos numéricos**: Tabular figures

### Espaciado

- Grid base: 8px
- Bordes: `rounded-lg` (8px) para componentes, `rounded-xl` (12px) para cards
- Sombras: `shadow-sm` únicamente
- Densidad: compacta para uso en laptops

## 📱 Pantallas Principales

1. **Login** (`/login`): Autenticación con email y contraseña
2. **Dashboard** (`/dashboard`): Métricas y resumen del día
3. **Terminal POS** (`/pos`): Módulo de ventas con carrito
4. **Apertura de Caja** (`/caja/apertura`): Selección de caja física y monto inicial
5. **Control de Caja** (`/caja`): Apertura, cierre y movimientos
6. **Gestión de Clientes** (`/clientes`): CRUD de clientes y créditos

## 🛡️ Seguridad

- JWT almacenado en `localStorage`
- Validación de expiración de token
- Rutas protegidas con guards
- Separación de permisos por rol
- Validación de entrada en formularios

## 🔄 Flujo de Trabajo Típico

### Cajero (USER)

1. Login → Dashboard
2. Si no hay caja abierta → Redirige a Apertura de Caja
3. Abrir Caja → Seleccionar caja física + ingresar monto inicial
4. Terminal POS disponible
5. Realizar ventas (contado/fiado)
6. Al final del turno: Cerrar Caja

### Administrador (ADMIN)

- Acceso a todas las funcionalidades del cajero
- Gestión de usuarios
- Compras a proveedores
- Ajustes de inventario
- Kardex de movimientos

## 📝 Notas Técnicas

### Context API

- **AuthContext**: Gestiona autenticación, usuario actual y roles
- **CashContext**: Gestiona sesión de caja activa y validaciones

### React Router Guards

- **ProtectedRoute**: Requiere autenticación
- **AdminRoute**: Requiere autenticación + rol ADMIN
- **CashRoute**: Requiere autenticación + caja abierta

### Servicios

- **apiService**: Clase centralizada para todas las llamadas HTTP
- Manejo automático de headers de autenticación
- Interceptación de errores HTTP

## 🚧 Estado del Proyecto

### ✅ Implementado

- [x] Sistema de autenticación con JWT
- [x] Guards de rutas (Protected, Admin, Cash)
- [x] Context de Auth y Cash
- [x] Servicio de API completo
- [x] Terminal POS con validaciones
- [x] Control de flujo de caja
- [x] Validación de crédito de clientes
- [x] Layout con sidebar y navegación por roles

### 🔨 En Desarrollo

- [ ] Páginas de Usuarios, Compras, Inventario, Productos
- [ ] Dashboard con métricas reales
- [ ] Gestión completa de clientes
- [ ] Impresión de tickets
- [ ] Reportes y estadísticas

## 🤝 Integración con Backend

El frontend está listo para conectarse a un backend FastAPI. Asegúrate de que:

1. El backend esté corriendo en la URL configurada en `VITE_API_URL`
2. Los endpoints coincidan exactamente con los especificados en `api.service.ts`
3. El backend retorne los tipos de datos esperados según `types/index.ts`
4. El backend genere JWTs con el formato esperado (campos: `sub`, `rol`, `exp`)

## 📄 Licencia

Este proyecto es privado y confidencial.

---

**Desarrollado para Tienda Camuchita** 🛒
Sistema de Gestión de Ventas v1.0
