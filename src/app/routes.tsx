import { createBrowserRouter, Outlet } from "react-router";
import { LoginPage } from "./pages/login";
import { DashboardPage } from "./pages/dashboard";
import { POSPage } from "./pages/pos";
import { CajaPage } from "./pages/caja";
import { AperturaCajaPage } from "./pages/apertura-caja";
import { ClientesPage } from "./pages/clientes";
import { ProductosPage } from "./pages/productos";
import { UsuariosPage } from "./pages/usuarios";
import { ComprasPage } from "./pages/compras";
import { InventarioPage } from "./pages/inventario";
import { Layout } from "./components/layout";
import { ProtectedRoute } from "./components/guards/ProtectedRoute";
import { AdminRoute } from "./components/guards/AdminRoute";
import { CashRoute } from "./components/guards/CashRoute";
import { AuthProvider } from "./context/AuthContext";
import { CashProvider } from "./context/CashContext";
import { AppProvider } from "./context/AppContext";

function RootLayout() {
  return (
    <AuthProvider>
      <CashProvider>
        <AppProvider>
          <Outlet /> {/* Aquí se renderizan tus páginas de forma segura */}
        </AppProvider>
      </CashProvider>
    </AuthProvider>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />, // <-- Aquí es donde deben vivir los providers ahora
    children: [
      
  {
    path: "/",
    element: <LoginPage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <Layout>
          <DashboardPage />
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/pos",
    element: (
      <CashRoute>
        <Layout>
          <POSPage />
        </Layout>
      </CashRoute>
    ),
  },
  {
    path: "/caja",
    element: (
      <ProtectedRoute>
        <Layout>
          <CajaPage />
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/caja/apertura",
    element: (
      <ProtectedRoute>
        <Layout>
          <AperturaCajaPage />
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/clientes",
    element: (
      <ProtectedRoute>
        <Layout>
          <ClientesPage />
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/productos",
    element: (
      <ProtectedRoute>
        <Layout>
          <ProductosPage />
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: "/usuarios",
    element: (
      <AdminRoute>
        <Layout>
          <UsuariosPage />
        </Layout>
      </AdminRoute>
    ),
  },
  {
    path: "/compras",
    element: (
      <AdminRoute>
        <Layout>
          <ComprasPage />
        </Layout>
      </AdminRoute>
    ),
  },
  {
    path: "/inventario",
    element: (
      <AdminRoute>
        <Layout>
          <InventarioPage />
        </Layout>
      </AdminRoute>
    ),
  },
  {
    path: "*",
    element: <LoginPage />,
  },
  ]
  }
]);
