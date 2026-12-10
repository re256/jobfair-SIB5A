import type { BadgeStatus } from '@/app/types/jobfair';

interface StatusBadgeProps {
  status: BadgeStatus | string;
}

const STATUS_STYLES: Record<string, string> = {
  Menunggu: 'bg-amber-50 text-amber-700 border-amber-200',
  Shortlist: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Diterima: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Ditolak: 'bg-red-50 text-red-700 border-red-200',
  Dibuka: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Ditutup: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {status}
    </span>
  );
}
