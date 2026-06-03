import { Badge, BadgeStatus } from '../ui/badge';
import type { CreditStatus } from '../../types';
 
// Todos los estados posibles en la app
type EstadoApp = CreditStatus | 'ABIERTA' | 'CERRADA' | 'PENDIENTE' | 'COMPLETADA' | 'CANCELADA' | 'CANCELADO' | 'VENCIDA';
 
interface EstadoBadgeProps {
  estado: EstadoApp;
  className?: string;
}
 
// Mapea cualquier estado de la app al BadgeStatus que acepta el Badge custom
const toStatus = (estado: EstadoApp): BadgeStatus => {
  const map: Record<EstadoApp, BadgeStatus> = {
    'ACTIVO':     'ACTIVO',
    'MOROSO':     'MOROSO',
    'BLOQUEADO':  'BLOQUEADO',
    'PENDIENTE':  'PENDIENTE',
    'COMPLETADA': 'ACTIVO',    // verde — completada es positivo
    'CANCELADA':  'CANCELADO',
    'CANCELADO':  'CANCELADO',
    'ABIERTA':    'ABIERTA',
    'CERRADA':    'CERRADA',
    'VENCIDA':    'PENDIENTE',
  };
  return map[estado] ?? 'PENDIENTE';
};
 
export function EstadoBadge({ estado, className }: EstadoBadgeProps) {
  return (
    <Badge status={toStatus(estado)} className={className}>
      {estado}
    </Badge>
  );
}
 