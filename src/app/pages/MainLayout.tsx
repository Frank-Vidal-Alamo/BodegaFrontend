import { Outlet, useNavigate } from 'react-router';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/button';
import {
  Home,
  Monitor,
  Wallet,
  Package,
  Users,
  Truck,
  ClipboardList,
  Settings,
  LogOut,
  LockKeyhole,
} from 'lucide-react';
import { useEffect } from 'react';

const menuItems = [
  { icon: Home, label: 'Dashboard', path: '/dashboard', enabled: true },
  { icon: Monitor, label: 'Terminal POS', path: '/pos', enabled: true },
  { icon: Wallet, label: 'Control de Caja', path: '/caja', enabled: true },
  { icon: Package, label: 'Productos', path: '/productos', enabled: false },
  { icon: Users, label: 'Clientes', path: '/clientes', enabled: true },
  { icon: Truck, label: 'Compras / Proveedores', path: '/compras', enabled: false },
  { icon: ClipboardList, label: 'Kardex', path: '/kardex', enabled: false },
  { icon: Settings, label: 'Configuración', path: '/configuracion', enabled: false },
];

export default function MainLayout() {
  const navigate = useNavigate();
  const { usuario, logout } = useApp();

  useEffect(() => {
    if (!usuario) {
      navigate('/');
    }
  }, [usuario, navigate]);

  if (!usuario) return null;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <div className="w-60 bg-slate-900 text-white flex flex-col">
        <div className="p-4 border-b border-slate-700">
          <div className="bg-blue-600 px-3 py-2 rounded-lg text-center">
            <h1 className="font-bold">Camuchita</h1>
          </div>
          <p className="text-xs text-slate-400 mt-2 text-center">Sistema de Gestión</p>
        </div>

        <nav className="flex-1 p-3 overflow-y-auto">
          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <button
                  key={item.path}
                  onClick={() => item.enabled && navigate(item.path)}
                  disabled={!item.enabled}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors
                    ${isActive 
                      ? 'bg-blue-600 text-white' 
                      : item.enabled
                        ? 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        : 'text-slate-600 cursor-not-allowed'
                    }
                  `}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1 text-left">{item.label}</span>
                  {!item.enabled && <LockKeyhole className="w-3 h-3" />}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="mb-3 px-2">
            <p className="text-xs text-slate-400">Sesión activa</p>
            <p className="text-sm font-medium">{usuario.nombre}</p>
            <p className="text-xs text-slate-400">{usuario.email}</p>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
            size="sm"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Cerrar sesión
          </Button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}
