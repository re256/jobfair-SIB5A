'use client';

import { useEffect } from 'react';
import { Clock, Globe, Mail, MapPin, Phone, X } from 'lucide-react';
import type { Company, Job } from '@/app/types/jobfair';
import { VerifiedBadge } from '@/app/components/ui/VerifiedBadge';

interface JobDetailModalProps {
  job: Job;
  company?: Company;
  alreadyApplied: boolean;
  onClose: () => void;
  onApply: (jobId: string) => void;
  onOpenCompany?: (company: Company) => void;
}

function formatNumberId(num: number): string {
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(num);
}

export function JobDetailModal({
  job,
  company,
  alreadyApplied,
  onClose,
  onApply,
  onOpenCompany,
}: JobDetailModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 m-0 z-50 bg-slate-950/65 flex items-center justify-center p-4 sm:p-6 animate-ios-backdrop"
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[680px] max-h-[85vh] rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col animate-ios-modal"
      >
        {/* Clean Light Header */}
        <div className="shrink-0 bg-[#F8FAFC] border-b border-slate-200 px-6 sm:px-7 py-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#232B33] leading-tight">
                {job.title}
              </h3>
              <span className="inline-flex items-center bg-[#232B33] text-white text-xs font-semibold px-3 py-1 rounded-full shrink-0">
                {job.workType}
              </span>
            </div>
            {company && (
              <button
                type="button"
                onClick={() => onOpenCompany?.(company)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#DF6A50] hover:underline mt-1.5 cursor-pointer"
              >
                <span>{company.name}</span>
                <VerifiedBadge email={company.email} compact />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-200/80 text-slate-500 hover:text-[#232B33] transition-colors cursor-pointer shrink-0"
            aria-label="Tutup pop-up lowongan"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* White Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-7 py-5 space-y-5 modal-scroll-inner">
          <p className="text-sm text-slate-600 leading-relaxed">{job.description}</p>

          {/* Stacked Vertical Contact Info */}
          {company && (
            <div className="space-y-2.5 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#DF6A50] mt-0.5 shrink-0" />
                <span>{company.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Globe className="w-4 h-4 text-[#DF6A50] shrink-0" />
                <a
                  href={company.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-600 hover:text-[#DF6A50] hover:underline break-all"
                >
                  {company.website}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#DF6A50] shrink-0" />
                <span>{company.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#DF6A50] shrink-0" />
                <span>{company.phone}</span>
              </div>
            </div>
          )}

          {/* Informasi Gaji & Batas Waktu Terbukanya Lowongan */}
          <div className="pt-1">
            <h4 className="font-bold text-sm text-[#232B33] mb-2.5">
              Informasi Gaji &amp; Batas Waktu Lowongan
            </h4>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1 bg-[#16A34A] text-white font-bold text-xs px-3.5 py-2 rounded-lg">
                Rp {formatNumberId(job.salaryMin)} - {formatNumberId(job.salaryMax)}
              </span>
              <span className="inline-flex items-center gap-1.5 bg-slate-100 text-[#232B33] font-semibold text-xs px-3.5 py-2 rounded-lg">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                {job.expiryDays} Hari
              </span>
            </div>
          </div>

          {/* Footer Divider + Timestamp + Solid Lamar Sekarang / Sudah Lamar Button */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
            <span className="text-xs sm:text-sm text-slate-500">{job.createdAt}</span>
            <button
              type="button"
              disabled={alreadyApplied}
              onClick={() => onApply(job.id)}
              className={`w-[156px] h-[42px] inline-flex items-center justify-center rounded-xl text-sm font-bold transition-colors ios-press shrink-0 ${
                alreadyApplied
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : 'bg-[#DF6A50] hover:bg-[#C8563D] text-white shadow-xs cursor-pointer'
              }`}
            >
              {alreadyApplied ? 'Sudah Lamar' : 'Lamar Sekarang'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
