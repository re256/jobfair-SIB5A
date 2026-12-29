import type { BadgeStatus } from '@/app/types/jobfair';

interface StatusBadgeProps {
  status: BadgeStatus | string;
}

const STATUS_STYLES: Record<string, string> = {
  Menunggu: 'bg-[#D97706] text-white',
  Shortlist: 'bg-[#4F46E5] text-white',
  Diterima: 'bg-[#16A34A] text-white',
  Ditolak: 'bg-[#DC2626] text-white',
  Dibuka: 'bg-[#16A34A] text-white',
  Ditutup: 'bg-[#475569] text-white',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
        STATUS_STYLES[status] || 'bg-[#475569] text-white'
      }`}
    >
      {status}
    </span>
  );
}
