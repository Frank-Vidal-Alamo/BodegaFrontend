import { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import {
  Home,
  Monitor,
  DollarSign,
  Package,
  Users,
  ShoppingCart,
  ClipboardList,
  Settings,
  Lock,
  LogOut,
  User
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Badge } from "./ui/badge";

interface NavItem {
  name: string;
  path: string;
  icon: typeof Home;
  adminOnly?: boolean;
  disabled?: boolean;
}

const navigation: NavItem[] = [
  { name: "Dashboard", path: "/dashboard", icon: Home },
  { name: "Terminal POS", path: "/pos", icon: Monitor },
  { name: "Control de Caja", path: "/caja", icon: DollarSign },
  { name: "Productos", path: "/productos", icon: Package },
  { name: "Clientes", path: "/clientes", icon: Users },
  { name: "Compras / Proveedores", path: "/compras", icon: ShoppingCart, adminOnly: true },
  { name: "Inventario", path: "/inventario", icon: ClipboardList, adminOnly: true },
  { name: "Usuarios", path: "/usuarios", icon: User, adminOnly: true },
];

export interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const { user, logout, isAdmin } = useAuth();

  // Filtrar navegación según el rol del usuario
  const visibleNavigation = navigation.filter((item) => {
    if (item.adminOnly && !isAdmin) {
      return false;
    }
    return true;
  });

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-60 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-blue-600 rounded-lg">
              <span className="text-lg font-bold text-white">C</span>
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Camuchita</h2>
              <p className="text-xs text-slate-500">Sistema de Gestión</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 overflow-y-auto">
          <ul className="space-y-1">
            {visibleNavigation.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;

              return (
                <li key={item.path}>
                  {item.disabled ? (
                    <div className="flex items-center gap-3 px-3 py-2 text-sm text-slate-400 cursor-not-allowed">
                      <Icon className="size-5" />
                      <span>{item.name}</span>
                      <Lock className="size-3 ml-auto" />
                    </div>
                  ) : (
                    <Link
                      to={item.path}
                      className={`
                        flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors
                        ${isActive
                          ? "bg-blue-600 text-white"
                          : "text-slate-700 hover:bg-slate-100"
                        }
                      `}
                    >
                      <Icon className="size-5" />
                      <span>{item.name}</span>
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-3 border-t border-slate-200 space-y-3">
          {user && (
            <div className="px-3 py-2 bg-slate-50 rounded-lg">
              <div className="text-xs text-slate-500 mb-1">Usuario</div>
              <div className="text-sm font-medium text-slate-900">{user.username}</div>
              <div className="mt-2">
                <Badge status="ACTIVO">{user.rol}</Badge>
              </div>
            </div>
          )}
          <button
            onClick={logout}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-100 transition-colors w-full"
          >
            <LogOut className="size-5" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
