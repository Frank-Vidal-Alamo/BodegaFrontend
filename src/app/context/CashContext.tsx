/**
 * CashContext - Control de flujo de caja
 *
 * Responsabilidades:
 * - Verificar si el cajero tiene caja abierta
 * - Guardar el ID de la sesión de caja activa
 * - Permitir apertura y cierre de caja
 * - Bloquear ventas si no hay caja abierta
 */

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService } from '../services/api.service';
import type { CashSession, OpenCashRequest, CloseCashRequest } from '../types';
import { useAuth } from './AuthContext';

interface CashContextType {
  cashSession: CashSession | null;
  isLoading: boolean;
  hasCashOpen: boolean;
  openCash: (data: OpenCashRequest) => Promise<void>;
  closeCash: (data: CloseCashRequest) => Promise<void>;
  refreshCashSession: () => Promise<void>;
}

const CashContext = createContext<CashContextType | undefined>(undefined);

export function CashProvider({ children }: { children: ReactNode }) {
  const [cashSession, setCashSession] = useState<CashSession | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { isAuthenticated, user } = useAuth();

  // Cargar la sesión de caja desde el almacenamiento local cuando el usuario se autentica.
  useEffect(() => {
    if (isAuthenticated && user) {
      loadStoredCashSession();
    } else {
      setCashSession(null);
      // No eliminamos la sesión activa de caja del almacenamiento local aquí,
      // porque el usuario puede haber cerrado sesión sin cerrar la caja.
    }
  }, [isAuthenticated, user]);

  const loadStoredCashSession = () => {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem('active_cash_session');
      if (stored) {
        const parsed = JSON.parse(stored) as CashSession;
        if (parsed.status === 'ABIERTA') {
          setCashSession(parsed);
        } else {
          setCashSession(null);
          saveCashSession(null);
        }
      } else {
        setCashSession(null);
      }
    } catch {
      setCashSession(null);
    }
  };

  const saveCashSession = (session: CashSession | null) => {
    if (typeof window === 'undefined') return;
    if (session) {
      localStorage.setItem('active_cash_session', JSON.stringify(session));
    } else {
      localStorage.removeItem('active_cash_session');
    }
  };

  const openCash = async (data: OpenCashRequest) => {
    if (cashSession?.status === 'ABIERTA') {
      throw new Error(
        'Ya tienes una sesión de caja abierta. Ingresa a la vista de Caja para cerrarla antes de abrir otra.'
      );
    }

    try {
      const session = await apiService.openCashSession(data);
      setCashSession(session);
      saveCashSession(session);
    } catch (error) {
      if (error instanceof Error && error.message.includes('Ya existe una sesión abierta')) {
        throw new Error(
          'Ya existe una caja abierta con ese número y fecha. Usa la vista de Caja para continuar o cierra la caja actual antes de abrir una nueva.'
        );
      }
      throw error;
    }
  };

  const closeCash = async (data: CloseCashRequest) => {
    if (!cashSession) {
      throw new Error('No hay caja abierta');
    }

    try {
      await apiService.closeCashSession(cashSession.id, data);
      setCashSession(null);
      saveCashSession(null);
    } catch (error) {
      throw error;
    }
  };

  const refreshCashSession = async () => {
    loadStoredCashSession();
  };

  const value: CashContextType = {
    cashSession,
    isLoading,
    hasCashOpen: cashSession?.status === 'ABIERTA',
    openCash,
    closeCash,
    refreshCashSession,
  };

  return <CashContext.Provider value={value}>{children}</CashContext.Provider>;
}

export function useCash() {
  const context = useContext(CashContext);
  if (context === undefined) {
    throw new Error('useCash must be used within a CashProvider');
  }
  return context;
}
