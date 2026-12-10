'use client';

import { useEffect, useState } from 'react';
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

const GRADIENT_STROKE_LIGHT: React.CSSProperties = {
  border: '1.5px solid transparent',
  backgroundImage:
    'linear-gradient(#ffffff, #ffffff), linear-gradient(90deg, #DF6A50, #B5186B)',
  backgroundOrigin: 'border-box',
  backgroundClip: 'padding-box, border-box',
};

const GRADIENT_STROKE_DARK: React.CSSProperties = {
  border: '1.5px solid transparent',
  backgroundImage:
    'linear-gradient(#232B33, #232B33), linear-gradient(90deg, #DF6A50, #B5186B)',
  backgroundOrigin: 'border-box',
  backgroundClip: 'padding-box, border-box',
};

export function CompanyDetailModal({
  company,
  activeJobs,
  onClose,
  onSelectJob,
}: CompanyDetailModalProps) {
  const [hoveredJobId, setHoveredJobId] = useState<string | null>(null);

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
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                {company.name}
              </h3>
              <VerifiedBadge email={company.email} compact />
            </div>
            <p className="text-sm font-medium text-[#DF6A50] mt-1">{company.industry}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Tutup pop-up perusahaan"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* White Body with Inset Scrollbar */}
        <div className="flex-1 min-h-0 bg-white rounded-b-[26px] px-3 sm:px-4 py-4 flex">
          <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-2 pr-4 sm:pr-5 space-y-5 modal-scroll-inner">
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

            {/* Dokumen & Aset Perusahaan (native CSS border for 100% symmetrical 4-sided stroke) */}
            <div className="pt-1">
              <h4 className="font-bold text-sm text-[#232B33] mb-2.5">
                Dokumen &amp; Aset Perusahaan
              </h4>
              {company.documents.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Belum ada dokumen yang diunggah.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {company.documents.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => triggerFileDownload(doc.name, doc.url)}
                      style={GRADIENT_STROKE_LIGHT}
                      className="inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium text-[#232B33] hover:opacity-85 transition-opacity cursor-pointer"
                      title={`Unduh ${doc.name}`}
                    >
                      <FileText className="w-3.5 h-3.5 text-[#DF6A50] shrink-0" />
                      <span>{doc.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Lowongan Aktif (same symmetrical 1.5px native border + dark charcoal hover) */}
            <div className="pt-1 pb-1">
              <h4 className="font-bold text-sm text-[#232B33] mb-2.5">Lowongan Aktif</h4>
              {activeJobs.length === 0 ? (
                <p className="text-xs text-slate-400 italic">
                  Saat ini belum ada lowongan aktif di perusahaan ini.
                </p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {activeJobs.map((job) => {
                    const isHovered = hoveredJobId === job.id;
                    return (
                      <button
                        key={job.id}
                        type="button"
                        onMouseEnter={() => setHoveredJobId(job.id)}
                        onMouseLeave={() =>
                          setHoveredJobId((curr) => (curr === job.id ? null : curr))
                        }
                        onClick={() => onSelectJob(job)}
                        style={isHovered ? GRADIENT_STROKE_DARK : GRADIENT_STROKE_LIGHT}
                        className="group rounded-lg px-4 py-3 text-left flex items-center justify-between gap-2 transition-all duration-200 ios-press cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div
                            className={`font-bold text-xs sm:text-sm truncate transition-colors ${
                              isHovered ? 'text-white' : 'text-[#232B33]'
                            }`}
                          >
                            {job.title}
                          </div>
                          <div
                            className={`text-[11px] mt-0.5 truncate transition-colors ${
                              isHovered ? 'text-slate-300' : 'text-slate-400'
                            }`}
                          >
                            {job.workType} • Rp {formatNumberId(job.salaryMin)} -{' '}
                            {formatNumberId(job.salaryMax)}
                          </div>
                        </div>
                        <span
                          className={`text-xs font-bold inline-flex items-center gap-0.5 shrink-0 transition-colors ${
                            isHovered ? 'text-white' : 'text-[#C22B5B]'
                          }`}
                        >
                          Detail
                          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
