/**
 * AuthContext - Manejo de autenticación y sesión del usuario
 *
 * Responsabilidades:
 * - Almacenar y gestionar el JWT de forma segura
 * - Decodificar el token para extraer el rol del usuario
 * - Proveer información del usuario autenticado
 * - Manejar login y logout
 */

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService } from '../services/api.service';
import type { User, LoginCredentials, UserRole } from '../types';

interface BackendUser {
  id: number;
  email: string;
  full_name?: string;
  role?: string;
  rol?: string;
  is_active: boolean;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  hasRole: (role: UserRole) => boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Función para decodificar JWT (simple, sin validación de firma)
function decodeToken(token: string): { sub: string; role?: string; exp: number } | null {
  try {
    const base64Url = token.split('.')[1];
    let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
}

function normalizeUser(user: BackendUser): User {
  const normalizedRole = ((user.role ?? user.rol ?? 'user') as string).toLowerCase() as UserRole;
  const displayRole = normalizedRole === 'admin' ? 'ADMIN' : 'USER';

  return {
    id: user.id,
    full_name: user.full_name ?? (user as any).username ?? '',
    username: user.full_name ?? (user as any).username ?? '',
    email: user.email,
    role: normalizedRole,
    rol: displayRole,
    is_active: user.is_active,
    created_at: user.created_at,
  };
}

async function refreshSession(): Promise<boolean> {
  const refreshToken = localStorage.getItem('refresh_token');
  if (!refreshToken) {
    return false;
  }

  try {
    const tokens = await apiService.refreshToken(refreshToken);
    localStorage.setItem('access_token', tokens.access_token);
    localStorage.setItem('refresh_token', tokens.refresh_token);
    return true;
  } catch (error) {
    console.warn('No se pudo refrescar sesión:', error);
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Cargar usuario desde token al iniciar
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('access_token');
      const refreshTokenValue = localStorage.getItem('refresh_token');

      if (!token) {
        setIsLoading(false);
        return;
      }

      let decoded = decodeToken(token);
      if (!decoded || decoded.exp * 1000 < Date.now()) {
        if (!refreshTokenValue) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          setIsLoading(false);
          return;
        }

        const refreshed = await refreshSession();
        if (!refreshed) {
          setIsLoading(false);
          return;
        }

        const newToken = localStorage.getItem('access_token');
        decoded = newToken ? decodeToken(newToken) : null;
        if (!decoded) {
          setIsLoading(false);
          return;
        }
      }

      try {
        const userData = await apiService.getMe();
        setUser(normalizeUser(userData as BackendUser));
      } catch (error) {
        console.error('Error loading user:', error);
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (credentials: LoginCredentials) => {
    try {
      // 1. Hacer login
      const tokens = await apiService.login(credentials);

      // 2. Guardar tokens
      localStorage.setItem('access_token', tokens.access_token);
      localStorage.setItem('refresh_token', tokens.refresh_token);

      // 3. Cargar datos del usuario
      const userData = await apiService.getMe();
      setUser(normalizeUser(userData as BackendUser));
    } catch (error) {
      // Limpiar tokens en caso de error
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    // Preserve active cash session state so the user can recover an open caja
    // if cerró sesión sin cerrar caja en el backend.
    setUser(null);
    window.location.href = '/login';
  };

  const hasRole = (role: UserRole): boolean => {
    return user?.role === role;
  };

  const isAdmin = user?.role === 'admin';

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    hasRole,
    isAdmin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
