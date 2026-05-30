import { ReactNode } from "react";
import { 
  CheckCircle, 
  AlertCircle, 
  Ban, 
  Clock, 
  XCircle, 
  LockOpen,
  Lock
} from "lucide-react";

export type BadgeStatus = 
  | "ACTIVO" 
  | "MOROSO" 
  | "BLOQUEADO" 
  | "PENDIENTE" 
  | "CANCELADO" 
  | "ABIERTA" 
  | "CERRADA";

export interface BadgeProps {
  status: BadgeStatus;
  children?: ReactNode;
  className?: string;
}

const statusConfig: Record<BadgeStatus, {
  bg: string;
  text: string;
  icon: ReactNode;
}> = {
  ACTIVO: {
    bg: "bg-emerald-100",
    text: "text-emerald-800",
    icon: <CheckCircle className="size-3" />,
  },
  MOROSO: {
    bg: "bg-red-100",
    text: "text-red-800",
    icon: <AlertCircle className="size-3" />,
  },
  BLOQUEADO: {
    bg: "bg-slate-200",
    text: "text-slate-700",
    icon: <Ban className="size-3" />,
  },
  PENDIENTE: {
    bg: "bg-amber-100",
    text: "text-amber-800",
    icon: <Clock className="size-3" />,
  },
  CANCELADO: {
    bg: "bg-slate-100",
    text: "text-slate-500",
    icon: <XCircle className="size-3" />,
  },
  ABIERTA: {
    bg: "bg-emerald-100",
    text: "text-emerald-800",
    icon: <LockOpen className="size-3" />,
  },
  CERRADA: {
    bg: "bg-red-100",
    text: "text-red-700",
    icon: <Lock className="size-3" />,
  },
};

export function Badge({ status, children, className }: BadgeProps) {
  const config = statusConfig[status];

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${config.bg} ${config.text} ${className ?? ''}`}>
      {config.icon}
      {children || status}
    </span>
  );
}
