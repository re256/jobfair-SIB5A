'use client';

import { useEffect } from 'react';
import {
  ChevronRight,
  FileText,
  Globe,
  Mail,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import type { Company, Job } from '@/app/types/jobfair';
import { triggerFileDownload } from '@/app/lib/jobfair-data';
import { VerifiedBadge } from '@/app/components/ui/VerifiedBadge';

interface CompanyDetailModalProps {
  company: Company;
  activeJobs: Job[];
  onClose: () => void;
  onSelectJob: (job: Job) => void;
}

function formatNumberId(num: number): string {
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(num);
}

export function CompanyDetailModal({
  company,
  activeJobs,
  onClose,
  onSelectJob,
}: CompanyDetailModalProps) {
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
                {company.name}
              </h3>
              <VerifiedBadge email={company.email} compact />
            </div>
            <p className="text-sm font-semibold text-[#DF6A50] mt-1">{company.industry}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-200/80 text-slate-500 hover:text-[#232B33] transition-colors cursor-pointer shrink-0"
            aria-label="Tutup pop-up perusahaan"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* White Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-7 py-5 space-y-5 modal-scroll-inner">
          <p className="text-sm text-slate-600 leading-relaxed">{company.description}</p>

          {/* Stacked Vertical Contact Info */}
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

          {/* Dokumen & Aset Perusahaan */}
          <div className="pt-1">
            <h4 className="font-bold text-sm text-[#232B33] mb-2.5">
              Dokumen &amp; Aset Perusahaan
            </h4>
            {company.documents.length === 0 ? (
              <p className="text-xs text-slate-400 italic">
                Belum ada dokumen yang diunggah.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {company.documents.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => triggerFileDownload(doc.name, doc.url)}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F8FAFC] hover:bg-slate-100 hover:border-slate-300 px-3.5 py-2 text-xs font-medium text-[#232B33] transition-colors cursor-pointer"
                    title={`Unduh ${doc.name}`}
                  >
                    <FileText className="w-3.5 h-3.5 text-[#DF6A50] shrink-0" />
                    <span>{doc.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Lowongan Aktif */}
          <div className="pt-1 pb-1">
            <h4 className="font-bold text-sm text-[#232B33] mb-2.5">Lowongan Aktif</h4>
            {activeJobs.length === 0 ? (
              <p className="text-xs text-slate-400 italic">
                Saat ini belum ada lowongan aktif di perusahaan ini.
              </p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {activeJobs.map((job) => (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => onSelectJob(job)}
                    className="group rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-white hover:border-[#DF6A50]/65 hover:shadow-sm px-4 py-3 text-left flex items-center justify-between gap-2 transition-[background-color,border-color,box-shadow,transform] duration-200 ios-press cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-sm text-[#232B33] group-hover:text-[#DF6A50] truncate transition-colors">
                        {job.title}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {job.workType} • Rp {formatNumberId(job.salaryMin)} -{' '}
                        {formatNumberId(job.salaryMax)}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#DF6A50] inline-flex items-center gap-0.5 shrink-0">
                      Detail
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
