import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { EvaluationStatus } from '../types/fridge';

interface StatusBadgeProps {
  status: EvaluationStatus;
  compact?: boolean;
}

const STATUS_STYLES: Record<
  EvaluationStatus,
  {
    label: string;
    container: string;
    iconClass: string;
    Icon: typeof CheckCircle2;
  }
> = {
  aprovado: {
    label: 'Aprovado',
    container: 'bg-green-50 text-green-700 border-green-200',
    iconClass: 'text-green-600',
    Icon: CheckCircle2,
  },
  eliminado: {
    label: 'Eliminado',
    container: 'bg-red-50 text-red-700 border-red-200',
    iconClass: 'text-red-600',
    Icon: XCircle,
  },
  pendente: {
    label: 'Pendente',
    container: 'bg-amber-50 text-amber-800 border-amber-200',
    iconClass: 'text-amber-600',
    Icon: Clock,
  },
};

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const cfg = STATUS_STYLES[status];
  const Icon = cfg.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium whitespace-nowrap shrink-0 ${
        compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      } ${cfg.container}`}
    >
      <Icon className={`h-3.5 w-3.5 shrink-0 ${cfg.iconClass}`} aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}
