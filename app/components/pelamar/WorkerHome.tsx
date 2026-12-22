'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import type { Application, Company, Job } from '@/app/types/jobfair';
import { VerifiedBadge } from '@/app/components/ui/VerifiedBadge';
import { CompanyDetailModal } from '@/app/components/pelamar/CompanyDetailModal';
import { JobDetailModal } from '@/app/components/pelamar/JobDetailModal';

interface WorkerHomeProps {
  jobs: Job[];
  companies: Company[];
  applications: Application[];
  workerId: string;
  onApply: (jobId: string) => void;
}

function formatNumberId(num: number): string {
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(num);
}

function HeroBuildingOutline({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left main tower */}
      <path
        d="M24 216V48H110V216"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      {/* Left tower horizontal stripes */}
      <line x1="40" y1="74" x2="94" y2="74" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <line x1="40" y1="94" x2="94" y2="94" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <line x1="40" y1="114" x2="94" y2="114" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <line x1="40" y1="134" x2="94" y2="134" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <line x1="40" y1="154" x2="94" y2="154" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <line x1="40" y1="174" x2="94" y2="174" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <rect x="44" y="192" width="46" height="24" stroke="currentColor" strokeWidth="6" />
      <line x1="67" y1="192" x2="67" y2="216" stroke="currentColor" strokeWidth="5" />

      {/* Slanted back roof */}
      <path
        d="M84 48V18L164 46V80"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinejoin="round"
      />

      {/* Right annex building */}
      <path
        d="M110 80H202V216"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      {/* Grid windows on right tower */}
      {[98, 124, 150, 176].map((y) => (
        <g key={y}>
          <rect x="124" y={y} width="16" height="16" stroke="currentColor" strokeWidth="5" />
          <rect x="150" y={y} width="16" height="16" stroke="currentColor" strokeWidth="5" />
          <rect x="176" y={y} width="16" height="16" stroke="currentColor" strokeWidth="5" />
        </g>
      ))}
    </svg>
  );
}

export function WorkerHome({
  jobs,
  companies,
  applications,
  workerId,
  onApply,
}: WorkerHomeProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [workTypeFilter, setWorkTypeFilter] = useState<string>('Semua');
  const [minSalaryFilter, setMinSalaryFilter] = useState<string>('');
  const [maxSalaryFilter, setMaxSalaryFilter] = useState<string>('');
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [isWorkTypeOpen, setIsWorkTypeOpen] = useState<boolean>(false);
  const workTypeRef = useRef<HTMLDivElement | null>(null);
  const [activeView, setActiveView] = useState<'jobs' | 'companies'>('jobs');

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (workTypeRef.current && !workTypeRef.current.contains(e.target as Node)) {
        setIsWorkTypeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Popups State
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  // Hover Focus (GPU-Only Spotlight Dimming + Slight Zoom) State
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearHoverFocus = useCallback(() => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setHoveredCardId(null);
  }, []);

  const handleCardEnter = useCallback((cardKey: string) => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
    }
    hoverTimerRef.current = setTimeout(() => {
      setHoveredCardId(cardKey);
      hoverTimerRef.current = null;
    }, 55);
  }, []);

  const handleCardLeave = useCallback((cardKey: string) => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setHoveredCardId((curr) => (curr === cardKey ? null : curr));
  }, []);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  const featuredCompany = companies[0];
  const openJobs = useMemo(() => jobs.filter((j) => j.status === 'Dibuka'), [jobs]);

  const hasActiveFilters = Boolean(
    workTypeFilter !== 'Semua' || minSalaryFilter || maxSalaryFilter
  );

  const isAnyModalOpen = Boolean(selectedCompany || selectedJob);
  const isCardFocusActive = Boolean(hoveredCardId && !isAnyModalOpen);

  const openCompanyPopup = (company: Company) => {
    clearHoverFocus();
    setSelectedJob(null);
    setSelectedCompany(company);
  };

  const openJobPopup = (job: Job) => {
    clearHoverFocus();
    setSelectedCompany(null);
    setSelectedJob(job);
  };

  const filteredJobs = useMemo(() => {
    const q = searchQuery.toLowerCase();
    const minVal = minSalaryFilter ? Number(minSalaryFilter) * 1000000 : 0;
    const maxVal = maxSalaryFilter ? Number(maxSalaryFilter) * 1000000 : Infinity;

    return openJobs.filter((job) => {
      const company = companies.find((c) => c.id === job.companyId);
      const matchesSearch =
        job.title.toLowerCase().includes(q) ||
        Boolean(company && company.name.toLowerCase().includes(q));
      const matchesType = workTypeFilter === 'Semua' || job.workType === workTypeFilter;
      const matchesSalary = job.salaryMax >= minVal && job.salaryMin <= maxVal;
      return matchesSearch && matchesType && matchesSalary;
    });
  }, [openJobs, companies, searchQuery, workTypeFilter, minSalaryFilter, maxSalaryFilter]);

  const filteredCompanies = useMemo(() => {
    const q = searchQuery.toLowerCase();
    const minVal = minSalaryFilter ? Number(minSalaryFilter) * 1000000 : 0;
    const maxVal = maxSalaryFilter ? Number(maxSalaryFilter) * 1000000 : Infinity;

    return companies.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(q) || c.industry.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (!hasActiveFilters) return true;

      const companyOpenJobs = openJobs.filter((j) => j.companyId === c.id);
      return companyOpenJobs.some((job) => {
        const matchesType = workTypeFilter === 'Semua' || job.workType === workTypeFilter;
        const matchesSalary = job.salaryMax >= minVal && job.salaryMin <= maxVal;
        return matchesType && matchesSalary;
      });
    });
  }, [companies, openJobs, searchQuery, hasActiveFilters, workTypeFilter, minSalaryFilter, maxSalaryFilter]);

  const selectedJobCompany = selectedJob
    ? companies.find((c) => c.id === selectedJob.companyId)
    : undefined;
  const isSelectedJobApplied = selectedJob
    ? applications.some((a) => a.jobId === selectedJob.id && a.applicantId === workerId)
    : false;

  return (
    <>
      {/* Full-Viewport GPU-Only Spotlight Dimming Overlay (opacity-only, zero backdrop-filter lag) */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 w-screen h-dvh m-0 z-[35] pointer-events-none bg-slate-950/35 transition-opacity duration-200 ease-out ${
          isCardFocusActive ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div className="space-y-6">
        {/* Featured Company Banner (Coral -> Magenta Gradient) */}
        {featuredCompany && (
          <div className="relative rounded-[26px] bg-gradient-to-r from-[#DF6A50] via-[#CC3E5F] to-[#B5186B] p-6 sm:p-9 text-white overflow-hidden shadow-[0_14px_35px_rgba(181,24,107,0.22)]">
            <div className="relative z-10 max-w-xl">
              <div className="inline-flex items-center bg-white/25 backdrop-blur-sm px-4 py-1.5 rounded-full text-xs font-semibold mb-4">
                Perusahaan unggulan bulan ini
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold uppercase tracking-wide mb-2.5 leading-tight">
                {featuredCompany.name}
              </h2>
              <p className="text-white/90 text-xs sm:text-sm mb-6 leading-relaxed">
                {featuredCompany.description} Semua lowongan mencantumkan rentang gaji transparan dan
                jaminan feedback yang jelas.
              </p>
              <button
                type="button"
                onClick={() => openCompanyPopup(featuredCompany)}
                className="px-6 py-3 rounded-full bg-white text-[#C22B5B] hover:bg-rose-50 font-bold text-sm transition-all ios-press inline-flex items-center gap-2 shadow-sm cursor-pointer"
              >
                Cek Profil Perusahaan
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
            <HeroBuildingOutline className="w-56 h-56 sm:w-64 sm:h-64 text-white/25 absolute right-4 -bottom-4 pointer-events-none hidden sm:block" />
          </div>
        )}

        {/* Search Bar & Pill Toggle Row */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Pill Search Input */}
            <div className="relative flex-1 flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari posisi atau perusahaan"
                className="w-full pl-11 pr-12 py-2.5 rounded-full border border-slate-300 bg-white text-sm text-[#232B33] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#DF6A50] focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => {
                  setShowFilters((prev) => {
                    if (prev) setIsWorkTypeOpen(false);
                    return !prev;
                  });
                }}
                className={`absolute right-2 p-2 rounded-full transition-colors cursor-pointer ${
                  showFilters
                    ? 'bg-[#DF6A50] text-white'
                    : 'text-slate-400 hover:text-[#232B33] hover:bg-slate-100'
                }`}
                title="Filter tipe kerja & rentang gaji"
                aria-label="Toggle filter lanjutan"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Lowongan / Perusahaan Pill Switchers */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  clearHoverFocus();
                  setActiveView('jobs');
                }}
                className={`flex-1 sm:flex-none px-7 py-2.5 rounded-full text-sm font-bold transition-all ios-press cursor-pointer ${
                  activeView === 'jobs'
                    ? 'bg-gradient-to-r from-[#DF6A50] to-[#B5186B] text-white shadow-sm'
                    : 'bg-[#E5E7EB] text-[#232B33] hover:bg-slate-300'
                }`}
              >
                Lowongan
              </button>
              <button
                type="button"
                onClick={() => {
                  clearHoverFocus();
                  setActiveView('companies');
                }}
                className={`flex-1 sm:flex-none px-7 py-2.5 rounded-full text-sm font-bold transition-all ios-press cursor-pointer ${
                  activeView === 'companies'
                    ? 'bg-gradient-to-r from-[#DF6A50] to-[#B5186B] text-white shadow-sm'
                    : 'bg-[#E5E7EB] text-[#232B33] hover:bg-slate-300'
                }`}
              >
                Perusahaan
              </button>
            </div>
          </div>

          {/* Collapsible Extra Filters (Work Type Custom Dropdown & Salary Range) */}
          {showFilters && (
            <div className="animate-ios-dropdown bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex flex-wrap items-center gap-3">
              {/* Custom Tipe Kerja Dropdown (Matching Posting Lowongan dropdown design) */}
              <div ref={workTypeRef} className="relative min-w-[170px]">
                <button
                  type="button"
                  onClick={() => setIsWorkTypeOpen((prev) => !prev)}
                  className={`w-full px-4 py-2 rounded-[10px] border text-xs font-semibold text-left bg-white flex items-center justify-between gap-2 transition-colors cursor-pointer focus:outline-none ${
                    isWorkTypeOpen
                      ? 'border-[#C83E5E] ring-1 ring-[#DF6A50]/35 text-[#232B33]'
                      : 'border-[#232B33]/65 text-[#232B33] hover:border-[#232B33]'
                  }`}
                >
                  <span>
                    {workTypeFilter === 'Semua' ? 'Semua Tipe Kerja' : workTypeFilter}
                  </span>
                  {isWorkTypeOpen ? (
                    <ChevronUp className="w-3.5 h-3.5 text-[#C83E5E] shrink-0" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-[#232B33] shrink-0" />
                  )}
                </button>

                {isWorkTypeOpen && (
                  <div className="animate-ios-dropdown absolute left-0 top-full mt-1.5 w-full rounded-[10px] border border-[#C83E5E] bg-transparent shadow-lg overflow-hidden z-30">
                    {[
                      { value: 'Semua', label: 'Semua Tipe Kerja' },
                      { value: 'Remote', label: 'Remote' },
                      { value: 'Hybrid', label: 'Hybrid' },
                      { value: 'Onsite', label: 'Onsite' },
                    ].map((option, idx, arr) => {
                      const isSelected = workTypeFilter === option.value;
                      const cornerClass =
                        idx === 0
                          ? 'rounded-t-[9px]'
                          : idx === arr.length - 1
                          ? 'rounded-b-[9px]'
                          : '';
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            setWorkTypeFilter(option.value);
                            setIsWorkTypeOpen(false);
                          }}
                          className={`block w-full px-3.5 py-2 text-left text-xs transition-colors cursor-pointer focus:outline-none ${cornerClass} ${
                            isSelected
                              ? 'bg-[#232B33] text-white font-semibold'
                              : 'bg-white text-[#232B33] hover:bg-[#232B33] hover:text-white'
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              <input
                type="number"
                min="0"
                value={minSalaryFilter}
                onChange={(e) => setMinSalaryFilter(e.target.value)}
                placeholder="Gaji Min (Juta)"
                className="w-36 px-4 py-2 rounded-full border border-slate-300 text-xs bg-white text-[#232B33] focus:outline-none focus:ring-2 focus:ring-[#DF6A50]"
              />
              <input
                type="number"
                min="0"
                value={maxSalaryFilter}
                onChange={(e) => setMaxSalaryFilter(e.target.value)}
                placeholder="Gaji Max (Juta)"
                className="w-36 px-4 py-2 rounded-full border border-slate-300 text-xs bg-white text-[#232B33] focus:outline-none focus:ring-2 focus:ring-[#DF6A50]"
              />
              {(searchQuery || hasActiveFilters) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setWorkTypeFilter('Semua');
                    setMinSalaryFilter('');
                    setMaxSalaryFilter('');
                  }}
                  className="text-xs font-bold text-[#C22B5B] hover:underline ml-auto cursor-pointer"
                >
                  Reset Filter
                </button>
              )}
            </div>
          )}
        </div>

        {/* Cards Grid */}
        {activeView === 'jobs' ? (
          <div key="jobs-grid" className="grid md:grid-cols-2 gap-5 animate-ios-tab">
            {filteredJobs.length === 0 ? (
              <div className="md:col-span-2 bg-slate-50 rounded-[24px] border border-slate-200 p-12 text-center text-slate-500 text-sm">
                Tidak ada lowongan yang cocok dengan filter pencarian Anda.
              </div>
            ) : (
              filteredJobs.map((job) => {
                const company = companies.find((c) => c.id === job.companyId);
                const cardKey = `job-${job.id}`;
                const isHovered = hoveredCardId === cardKey && !isAnyModalOpen;

                return (
                  <div
                    key={job.id}
                    onMouseEnter={() => handleCardEnter(cardKey)}
                    onMouseLeave={() => handleCardLeave(cardKey)}
                    onClick={() => openJobPopup(job)}
                    className={`relative group p-[2.5px] rounded-[24px] ios-card-fluid cursor-pointer ${
                      isHovered
                        ? 'z-[40] scale-[1.03] bg-gradient-to-r from-[#DF6A50] via-[#CC3E5F] to-[#B5186B] shadow-xl'
                        : 'z-0 scale-100 bg-[#232B33] shadow-sm'
                    }`}
                  >
                    <div className="bg-[#232B33] rounded-[21.5px] p-5 sm:p-6 h-full flex flex-col justify-between text-white">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-bold text-lg text-white leading-snug">
                              {job.title}
                            </h3>
                            {company && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openCompanyPopup(company);
                                }}
                                className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-300 hover:text-white mt-1 cursor-pointer"
                              >
                                <span>{company.name}</span>
                                <VerifiedBadge email={company.email} compact />
                              </button>
                            )}
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-white/10 text-slate-200 text-[11px] font-semibold shrink-0">
                            {job.workType}
                          </span>
                        </div>

                        <p className="text-xs text-slate-300/85 line-clamp-3 leading-relaxed my-4">
                          {job.description}
                        </p>

                        {/* Salary (Green Pill) + Expiry Days (Gray Pill) */}
                        <div className="flex flex-wrap items-center gap-2.5 mb-4">
                          <span className="inline-flex items-center gap-1 bg-[#9BD39A] text-[#1D5B22] font-bold text-xs px-3 py-1.5 rounded-lg">
                            Rp {formatNumberId(job.salaryMin)} - {formatNumberId(job.salaryMax)}
                          </span>
                          <span className="inline-flex items-center gap-1.5 bg-[#C8CDD3] text-[#232B33] font-semibold text-xs px-3 py-1.5 rounded-lg">
                            <Clock className="w-3.5 h-3.5" />
                            {job.expiryDays} Hari
                          </span>
                        </div>
                      </div>

                      {/* Footer Divider + Timestamp + Plain Detail Text Link (no shape) */}
                      <div className="pt-3.5 border-t border-white/20 flex items-center justify-between gap-3 text-xs">
                        <span className="text-slate-300">{job.createdAt}</span>
                        <span className="font-bold text-white group-hover:text-[#DF6A50] transition-colors inline-flex items-center gap-0.5">
                          Detail <ChevronRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          /* Companies 2-Column Grid */
          <div key="companies-grid" className="grid md:grid-cols-2 gap-5 animate-ios-tab">
            {filteredCompanies.length === 0 ? (
              <div className="md:col-span-2 bg-slate-50 rounded-[24px] border border-slate-200 p-12 text-center text-slate-500 text-sm">
                Tidak ada perusahaan yang cocok dengan pencarian Anda.
              </div>
            ) : (
              filteredCompanies.map((company) => {
                const activeJobCount = openJobs.filter((j) => j.companyId === company.id).length;
                const cardKey = `comp-${company.id}`;
                const isHovered = hoveredCardId === cardKey && !isAnyModalOpen;

                return (
                  <div
                    key={company.id}
                    onMouseEnter={() => handleCardEnter(cardKey)}
                    onMouseLeave={() => handleCardLeave(cardKey)}
                    onClick={() => openCompanyPopup(company)}
                    className={`relative group p-[2.5px] rounded-[24px] ios-card-fluid cursor-pointer ${
                      isHovered
                        ? 'z-[40] scale-[1.03] bg-gradient-to-r from-[#DF6A50] via-[#CC3E5F] to-[#B5186B] shadow-xl'
                        : 'z-0 scale-100 bg-[#232B33] shadow-sm'
                    }`}
                  >
                    <div className="bg-[#232B33] rounded-[21.5px] p-5 sm:p-6 h-full flex flex-col justify-between text-white">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-lg text-white leading-snug">
                            {company.name}
                          </h3>
                          <VerifiedBadge email={company.email} compact />
                        </div>
                        <p className="text-xs text-slate-300 mt-1">{company.industry}</p>
                        <p className="text-xs text-slate-300/85 line-clamp-3 leading-relaxed my-4">
                          {company.description}
                        </p>
                      </div>

                      <div className="pt-3.5 border-t border-white/20 flex items-center justify-between text-xs">
                        <span className="font-semibold text-white">
                          {activeJobCount} Lowongan Aktif
                        </span>
                        <span className="font-bold text-white group-hover:text-[#DF6A50] transition-colors inline-flex items-center gap-0.5">
                          Detail <ChevronRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Modals placed outside space-y-6 so backdrop blur covers 100% full screen edge-to-edge */}
      {selectedCompany && (
        <CompanyDetailModal
          company={selectedCompany}
          activeJobs={openJobs.filter((j) => j.companyId === selectedCompany.id)}
          onClose={() => setSelectedCompany(null)}
          onSelectJob={(job) => openJobPopup(job)}
        />
      )}

      {selectedJob && (
        <JobDetailModal
          job={selectedJob}
          company={selectedJobCompany}
          alreadyApplied={isSelectedJobApplied}
          onClose={() => setSelectedJob(null)}
          onApply={onApply}
          onOpenCompany={(company) => openCompanyPopup(company)}
        />
      )}
    </>
  );
}
