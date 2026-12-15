import {
  CheckCircle2,
  Clock,
  Hammer,
  PackageCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import React from 'react';
import {StatusPesanan} from '../types/babunj';

const STATUS_STYLES: Record<
  StatusPesanan,
  {bg: string; text: string; border: string; Icon: React.ComponentType<{className?: string}>}
> = {
  'Menunggu petugas': {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    Icon: Clock,
  },
  Diterima: {
    bg: 'bg-sky-50',
    text: 'text-sky-800',
    border: 'border-sky-200',
    Icon: UserCheck,
  },
  'Sedang dikerjakan': {
    bg: 'bg-indigo-50',
    text: 'text-indigo-800',
    border: 'border-indigo-200',
    Icon: Hammer,
  },
  'Menunggu konfirmasi': {
    bg: 'bg-orange-50',
    text: 'text-orange-800',
    border: 'border-orange-200',
    Icon: PackageCheck,
  },
  Selesai: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    Icon: CheckCircle2,
  },
  Dibatalkan: {
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-200',
    Icon: XCircle,
  },
};

export const StatusBadge: React.FC<{status: StatusPesanan}> = ({status}) => {
  const cfg = STATUS_STYLES[status];
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
};
