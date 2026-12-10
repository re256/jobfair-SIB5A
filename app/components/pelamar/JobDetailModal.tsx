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
      className="fixed inset-0 m-0 z-50 bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-ios-backdrop"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[700px] max-h-[85vh] p-[2px] rounded-[28px] bg-gradient-to-r from-[#DF6A50] via-[#CC3E5F] to-[#B5186B] shadow-[0_24px_70px_rgba(15,23,42,0.45)] flex flex-col animate-ios-modal"
      >
        <div className="w-full flex-1 min-h-0 rounded-[26px] overflow-hidden flex flex-col bg-transparent">
          {/* Fixed Dark Charcoal Header (own top radius, no white behind corners) */}
          <div className="shrink-0 bg-[#232B33] text-white px-6 sm:px-8 py-6 rounded-t-[26px] flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                {job.title}
              </h3>
              <span className="inline-flex items-center bg-white text-[#C22B5B] text-xs font-bold px-3.5 py-1 rounded-full shrink-0">
                {job.workType}
              </span>
            </div>
            {company && (
              <button
                type="button"
                onClick={() => onOpenCompany?.(company)}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#DF6A50] hover:underline mt-1.5 cursor-pointer"
              >
                <span>{company.name}</span>
                <VerifiedBadge email={company.email} compact />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Tutup pop-up lowongan"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* White Body with Inset Scrollbar */}
        <div className="flex-1 min-h-0 bg-white rounded-b-[26px] px-3 sm:px-4 py-4 flex">
          <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-2 pr-4 sm:pr-5 space-y-5 modal-scroll-inner">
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
                    className="text-slate-600 hover:text-[#C22B5B] hover:underline break-all"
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
                Informasi Gaji &amp; Batas Waktu Terbukanya Lowongan
              </h4>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1 bg-[#9BD39A] text-[#1D5B22] font-bold text-xs px-3.5 py-2 rounded-lg">
                  Rp {formatNumberId(job.salaryMin)} - {formatNumberId(job.salaryMax)}
                </span>
                <span className="inline-flex items-center gap-1.5 bg-[#232B33] text-white font-semibold text-xs px-3.5 py-2 rounded-lg">
                  <Clock className="w-3.5 h-3.5" />
                  {job.expiryDays} Hari
                </span>
              </div>
            </div>

            {/* Footer Divider + Timestamp + Fixed-Size Lamar Sekarang / Sudah Lamar Button */}
            <div className="pt-4 border-t border-[#232B33]/30 flex items-center justify-between gap-4">
              <span className="text-sm text-[#232B33]">{job.createdAt}</span>
              <button
                type="button"
                disabled={alreadyApplied}
                onClick={() => onApply(job.id)}
                className={`w-[156px] h-[42px] inline-flex items-center justify-center rounded-xl text-sm font-bold transition-all ios-press shrink-0 ${
                  alreadyApplied
                    ? 'bg-[#D8DBDF] text-[#7D848D] cursor-not-allowed'
                    : 'bg-gradient-to-r from-[#DF6A50] to-[#B5186B] hover:brightness-110 text-white shadow-sm cursor-pointer'
                }`}
              >
                {alreadyApplied ? 'Sudah Lamar' : 'Lamar Sekarang'}
              </button>
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
