import { Check } from 'lucide-react';
import { isVerifiedCompanyEmail } from '@/app/lib/jobfair-data';

interface VerifiedBadgeProps {
  email?: string | null;
  compact?: boolean;
}

export function VerifiedBadge({ email, compact = false }: VerifiedBadgeProps) {
  if (!isVerifiedCompanyEmail(email)) return null;

  if (compact) {
    return (
      <span
        className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#3897F0] text-white shrink-0"
        title="Perusahaan Terverifikasi (Email domain resmi)"
      >
        <Check className="w-2.5 h-2.5 stroke-[3.5]" />
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#2563EB] px-2.5 py-0.5 rounded-full"
      title="Email menggunakan domain resmi perusahaan"
    >
      <Check className="w-3 h-3 stroke-[3.2]" />
      Verified
    </span>
  );
}
