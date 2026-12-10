'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  FileText,
  Mail,
  MapPin,
  MessagesSquare,
  Phone,
  Send,
  Star,
  Users,
  Video,
  X,
} from 'lucide-react';
import type {
  Application,
  ApplicationStatus,
  Company,
  Job,
  ToastType,
  WorkType,
  WorkerProfile,
} from '@/app/types/jobfair';
import { formatRupiah, REJECTION_TEMPLATES } from '@/app/lib/jobfair-data';
import { StatusBadge } from '@/app/components/ui/StatusBadge';

interface HrdManageJobsProps {
  jobs: Job[];
  setJobs: React.Dispatch<React.SetStateAction<Job[]>>;
  hrdCompany: Company;
  isCompanyProfileComplete: boolean;
  applications: Application[];
  getApplicantById: (id: string) => WorkerProfile;
  onUpdateStatus: (appId: string, status: ApplicationStatus, rejectionReason?: string) => void;
  onToggleShortlist: (appId: string) => void;
  onSendMessage: (appId: string, text: string) => void;
  onStartVideoCall: (app: Application) => void;
  showToast: (message: string, type?: ToastType) => void;
  goToCompanyProfile: () => void;
}

const WORK_TYPES: WorkType[] = ['Hybrid', 'Remote', 'Onsite'];
const REJECTION_OPTIONS: string[] = [...REJECTION_TEMPLATES, 'Lainnya'];

const PANEL_BORDER_DEFAULT: React.CSSProperties = {
  border: '2.5px solid #232B33',
  backgroundColor: '#ffffff',
};

const PANEL_BORDER_ACTIVE: React.CSSProperties = {
  border: '2.5px solid transparent',
  backgroundImage:
    'linear-gradient(#ffffff, #ffffff), linear-gradient(90deg, #DF6A50, #B5186B)',
  backgroundOrigin: 'border-box',
  backgroundClip: 'padding-box, border-box',
};

const JOB_CARD_BORDER_DEFAULT: React.CSSProperties = {
  border: '1.5px solid #232B33',
  backgroundColor: '#ffffff',
};

const JOB_CARD_BORDER_HOVER: React.CSSProperties = {
  border: '1.5px solid transparent',
  backgroundImage:
    'linear-gradient(#232B33, #232B33), linear-gradient(90deg, #DF6A50, #B5186B)',
  backgroundOrigin: 'border-box',
  backgroundClip: 'padding-box, border-box',
};

const BANNER_DARK_GRADIENT_BORDER: React.CSSProperties = {
  border: '2px solid transparent',
  backgroundImage:
    'linear-gradient(#232B33, #232B33), linear-gradient(90deg, #DF6A50, #B5186B)',
  backgroundOrigin: 'border-box',
  backgroundClip: 'padding-box, border-box',
};

const APPLICANT_CARD_LIGHT: React.CSSProperties = {
  border: '1.5px solid transparent',
  backgroundImage:
    'linear-gradient(#ffffff, #ffffff), linear-gradient(90deg, #DF6A50, #B5186B)',
  backgroundOrigin: 'border-box',
  backgroundClip: 'padding-box, border-box',
};

const APPLICANT_CARD_DARK: React.CSSProperties = {
  border: '1.5px solid transparent',
  backgroundImage:
    'linear-gradient(#232B33, #232B33), linear-gradient(90deg, #DF6A50, #B5186B)',
  backgroundOrigin: 'border-box',
  backgroundClip: 'padding-box, border-box',
};

const CHAT_INPUT_BORDER: React.CSSProperties = {
  border: '1.5px solid transparent',
  backgroundImage:
    'linear-gradient(#232B33, #232B33), linear-gradient(90deg, #DF6A50, #B5186B)',
  backgroundOrigin: 'border-box',
  backgroundClip: 'padding-box, border-box',
};

function BackDoorIcon({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M11 4H21C22.1046 4 23 4.89543 23 6V22C23 23.1046 22.1046 24 21 24H11"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17 14H4M4 14L8.5 9.5M4 14L8.5 18.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StepperArrows({
  onIncrement,
  onDecrement,
}: {
  onIncrement: () => void;
  onDecrement: () => void;
}) {
  return (
    <div className="hidden group-focus-within:flex flex-col items-center justify-center pr-2 shrink-0">
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={onIncrement}
        className="text-[#C83E5E] hover:text-[#DF6A50] leading-none p-0.5 cursor-pointer"
        aria-label="Tambah nilai"
      >
        <svg viewBox="0 0 10 6" className="w-2.5 h-1.5 fill-current">
          <path d="M5 0L10 6H0L5 0Z" />
        </svg>
      </button>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={onDecrement}
        className="text-[#C83E5E] hover:text-[#DF6A50] leading-none p-0.5 cursor-pointer"
        aria-label="Kurangi nilai"
      >
        <svg viewBox="0 0 10 6" className="w-2.5 h-1.5 fill-current">
          <path d="M5 6L0 0H10L5 6Z" />
        </svg>
      </button>
    </div>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'P';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function HrdManageJobs({
  jobs,
  setJobs,
  hrdCompany,
  isCompanyProfileComplete,
  applications,
  getApplicantById,
  onUpdateStatus,
  onToggleShortlist,
  onSendMessage,
  onStartVideoCall,
  showToast,
  goToCompanyProfile,
}: HrdManageJobsProps) {
  // New Job Form State
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [salaryMin, setSalaryMin] = useState<string>('');
  const [salaryMax, setSalaryMax] = useState<string>('');
  const [workType, setWorkType] = useState<WorkType>('Hybrid');
  const [expiryDays, setExpiryDays] = useState<string>('14');
  const [isWorkTypeOpen, setIsWorkTypeOpen] = useState<boolean>(false);
  const workTypeRef = useRef<HTMLDivElement | null>(null);

  // Panel & Card Hover/Focus States for Gradient Stroke Transitions
  const [isPostPanelHovered, setIsPostPanelHovered] = useState<boolean>(false);
  const [isPostPanelFocused, setIsPostPanelFocused] = useState<boolean>(false);
  const [isHistoryPanelHovered, setIsHistoryPanelHovered] = useState<boolean>(false);
  const [hoveredJobCardId, setHoveredJobCardId] = useState<string | null>(null);

  // Selected Job Detail State
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [applicantFilter, setApplicantFilter] = useState<'Semua' | 'Shortlist'>('Semua');
  const [viewingApplicant, setViewingApplicant] = useState<WorkerProfile | null>(null);
  const [activeChatAppId, setActiveChatAppId] = useState<string | null>(null);
  const [hoveredApplicantAppId, setHoveredApplicantAppId] = useState<string | null>(null);
  const [hrdChatInput, setHrdChatInput] = useState<string>('');

  // Rejection Modal State (starts EMPTY — no option pre-selected!)
  const [rejectingApp, setRejectingApp] = useState<Application | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [customRejectNote, setCustomRejectNote] = useState<string>('');

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (workTypeRef.current && !workTypeRef.current.contains(e.target as Node)) {
        setIsWorkTypeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (rejectingApp) {
          setRejectingApp(null);
          setSelectedTemplate('');
          setCustomRejectNote('');
        } else if (viewingApplicant) {
          setViewingApplicant(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [rejectingApp, viewingApplicant]);

  const selectedJob = jobs.find((j) => j.id === selectedJobId);

  const openRejectModal = (app: Application) => {
    setSelectedTemplate('');
    setCustomRejectNote('');
    setRejectingApp(app);
  };

  const closeRejectModal = () => {
    setRejectingApp(null);
    setSelectedTemplate('');
    setCustomRejectNote('');
  };

  const stepSalary = (
    current: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
    delta: number
  ) => {
    const base = Number(current) || 0;
    const next = Math.max(0, base + delta);
    setter(String(next));
  };

  const stepDays = (delta: number) => {
    const base = Number(expiryDays) || 0;
    const next = Math.max(1, base + delta);
    setExpiryDays(String(next));
  };

  const handleUploadJob = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isCompanyProfileComplete) {
      showToast(
        'Lengkapi Profil Perusahaan terlebih dahulu sebelum mengunggah lowongan!',
        'warning'
      );
      goToCompanyProfile();
      return;
    }
    const rawMin = Number(salaryMin);
    const rawMax = Number(salaryMax);
    if (!title.trim() || !description.trim() || !rawMin || !rawMax) {
      showToast('Mohon lengkapi semua kolom lowongan termasuk rentang gaji.', 'warning');
      return;
    }
    const normalizedMin = rawMin < 1000 ? rawMin * 1000000 : rawMin;
    const normalizedMax = rawMax < 1000 ? rawMax * 1000000 : rawMax;

    if (normalizedMin > normalizedMax) {
      showToast('Gaji minimal tidak boleh lebih besar dari gaji maksimal.', 'warning');
      return;
    }

    const newJob: Job = {
      id: `job-${Date.now()}`,
      companyId: hrdCompany.id,
      title: title.trim(),
      description: description.trim(),
      salaryMin: normalizedMin,
      salaryMax: normalizedMax,
      workType,
      expiryDays: Math.max(1, Number(expiryDays) || 14),
      status: 'Dibuka',
      createdAt: 'Baru saja',
    };
    setJobs((prev) => [newJob, ...prev]);
    setTitle('');
    setDescription('');
    setSalaryMin('');
    setSalaryMax('');
    setExpiryDays('14');
    showToast('Lowongan baru berhasil dipublikasikan ke halaman Pekerja!', 'success');
  };

  const handleToggleJobStatus = (jobId: string) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId ? { ...j, status: j.status === 'Dibuka' ? 'Ditutup' : 'Dibuka' } : j
      )
    );
  };

  const handleUpdateExpiry = (jobId: string, days: string) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, expiryDays: Math.max(1, Number(days) || 1) } : j))
    );
  };

  const confirmReject = () => {
    if (!rejectingApp) return;
    if (!selectedTemplate) {
      showToast('Pilih salah satu alasan penolakan terlebih dahulu.', 'warning');
      return;
    }
    if (selectedTemplate === 'Lainnya' && !customRejectNote.trim()) {
      showToast('Tuliskan alasan penolakan pada kolom catatan tambahan.', 'warning');
      return;
    }
    const finalReason =
      selectedTemplate === 'Lainnya'
        ? customRejectNote.trim()
        : customRejectNote.trim()
        ? `${selectedTemplate}. Catatan: ${customRejectNote.trim()}`
        : selectedTemplate;
    onUpdateStatus(rejectingApp.id, 'Ditolak', finalReason);
    closeRejectModal();
  };

  const handleOpenApplicantDoc = (label: string, value: string) => {
    if (!value) {
      showToast(`Pelamar belum mengunggah ${label}.`, 'info');
      return;
    }
    if (/^https?:\/\//i.test(value)) {
      window.open(value, '_blank', 'noopener,noreferrer');
    } else {
      showToast(`Membuka pratinjau ${label}: ${value}`, 'info');
    }
  };

  // ============================================================================
  // SELECTED JOB DETAIL & APPLICANT MANAGEMENT VIEW (Canva 11.png - 15.png)
  // ============================================================================
  if (selectedJob) {
    const jobApplicants = applications
      .filter((a) => a.jobId === selectedJob.id)
      .sort((a, b) => a.queueNumber - b.queueNumber);

    const displayedApplicants =
      applicantFilter === 'Shortlist'
        ? jobApplicants.filter((a) => a.isShortlisted)
        : jobApplicants;

    const activeChatApp = activeChatAppId
      ? jobApplicants.find((a) => a.id === activeChatAppId) ?? null
      : null;

    const activeChatApplicant = activeChatApp
      ? getApplicantById(activeChatApp.applicantId)
      : null;

    return (
      <>
        <div className="space-y-5 animate-ios-tab">
          {/* Top-Left Coral Back Icon (Matching 11.png & 12.png) */}
          <div>
            <button
              type="button"
              onClick={() => {
                setSelectedJobId(null);
                setActiveChatAppId(null);
                setHoveredApplicantAppId(null);
                setHoveredJobCardId(null);
                setIsHistoryPanelHovered(false);
                setIsPostPanelHovered(false);
              }}
              className="inline-flex items-center gap-2 text-[#DF6A50] hover:text-[#B5186B] transition-colors cursor-pointer group"
              title="Kembali ke Kelola Lowongan"
              aria-label="Kembali ke Kelola Lowongan"
            >
              <BackDoorIcon className="w-7 h-7 group-hover:-translate-x-0.5 transition-transform" />
            </button>
          </div>

          {/* Dark Job Detail Banner with Gradient Stroke (Matching 11.png & 12.png) */}
          <div
            style={BANNER_DARK_GRADIENT_BORDER}
            className="rounded-[20px] px-6 py-5 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 text-white"
          >
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                {selectedJob.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {selectedJob.workType} • {formatRupiah(selectedJob.salaryMin)} -{' '}
                {formatRupiah(selectedJob.salaryMax)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Batas Waktu Box */}
              <div className="group flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg border border-white/25 text-xs text-white">
                <Clock className="w-4 h-4 text-slate-300 shrink-0" />
                <span>Batas Waktu :</span>
                <div className="flex items-center bg-white rounded-md overflow-hidden">
                  <input
                    type="number"
                    min="1"
                    value={selectedJob.expiryDays}
                    onChange={(e) => handleUpdateExpiry(selectedJob.id, e.target.value)}
                    className="w-11 px-1.5 py-0.5 text-center font-bold text-[#232B33] text-xs focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <div className="flex flex-col pr-1">
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateExpiry(selectedJob.id, String(selectedJob.expiryDays + 1))
                      }
                      className="text-[#232B33] hover:text-[#DF6A50] leading-none cursor-pointer"
                      aria-label="Tambah hari"
                    >
                      <svg viewBox="0 0 10 6" className="w-2 h-1.5 fill-current">
                        <path d="M5 0L10 6H0L5 0Z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateExpiry(
                          selectedJob.id,
                          String(Math.max(1, selectedJob.expiryDays - 1))
                        )
                      }
                      className="text-[#232B33] hover:text-[#DF6A50] leading-none cursor-pointer"
                      aria-label="Kurangi hari"
                    >
                      <svg viewBox="0 0 10 6" className="w-2 h-1.5 fill-current">
                        <path d="M5 6L0 0H10L5 6Z" />
                      </svg>
                    </button>
                  </div>
                </div>
                <span>Hari</span>
              </div>

              {/* Tutup Lowongan / Buka Lowongan Button (fixed size so it never shifts) */}
              <button
                type="button"
                onClick={() => handleToggleJobStatus(selectedJob.id)}
                className={`w-[136px] h-[36px] inline-flex items-center justify-center rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                  selectedJob.status === 'Dibuka'
                    ? 'bg-[#7F2A26]/65 hover:bg-[#992F2A]/85 text-white border border-[#DF6A50]'
                    : 'bg-emerald-700/55 hover:bg-emerald-600/75 text-white border border-emerald-400'
                }`}
              >
                {selectedJob.status === 'Dibuka' ? 'Tutup Lowongan' : 'Buka Lowongan'}
              </button>
            </div>
          </div>

          {/* 2-Column Body: Daftar Pelamar (Left) + Always-Visible Live Chat (Right) */}
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Daftar Pelamar */}
            <div className="lg:col-span-5">
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <h3 className="font-extrabold text-[#232B33] text-xl">
                  Daftar Pelamar ({displayedApplicants.length})
                </h3>
                <div className="flex items-center gap-1.5">
                  {(['Semua', 'Shortlist'] as const).map((tab) => (
                    <button
                      type="button"
                      key={tab}
                      onClick={() => setApplicantFilter(tab)}
                      className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        applicantFilter === tab
                          ? 'bg-gradient-to-r from-[#DF6A50] to-[#B5186B] text-white shadow-sm'
                          : 'bg-white border border-[#232B33]/60 text-[#232B33] hover:bg-slate-100'
                      }`}
                    >
                      {tab === 'Shortlist' ? '★ Shortlist' : 'Semua'}
                    </button>
                  ))}
                </div>
              </div>

              {displayedApplicants.length === 0 ? (
                <div className="bg-slate-50 rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
                  Belum ada pelamar pada filter ini.
                </div>
              ) : (
                <div className="h-[436px] overflow-y-scroll pl-3 pr-0.5 modal-scroll-inner [direction:rtl]">
                  <div className="[direction:ltr] space-y-3">
                  {displayedApplicants.map((app) => {
                    const applicant = getApplicantById(app.applicantId);
                    const isSelected = activeChatApp?.id === app.id;
                    const isHovered = hoveredApplicantAppId === app.id;
                    const isDark = isSelected || isHovered;

                    return (
                      <div
                        key={app.id}
                        onMouseEnter={() => setHoveredApplicantAppId(app.id)}
                        onMouseLeave={() =>
                          setHoveredApplicantAppId((curr) => (curr === app.id ? null : curr))
                        }
                        onClick={() => setActiveChatAppId(app.id)}
                        style={isDark ? APPLICANT_CARD_DARK : APPLICANT_CARD_LIGHT}
                        className="rounded-[18px] p-3.5 transition-all duration-200 cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2.5">
                          {/* Left: Avatar + Name + Email */}
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div
                              className={`w-12 h-12 rounded-xl font-extrabold text-sm flex items-center justify-center shrink-0 transition-colors ${
                                isDark
                                  ? 'bg-white text-[#232B33]'
                                  : 'bg-[#232B33] text-white'
                              }`}
                            >
                              {getInitials(applicant.name)}
                            </div>
                            <div className="min-w-0">
                              <div
                                className={`font-extrabold text-sm leading-snug truncate transition-colors ${
                                  isDark ? 'text-white' : 'text-[#232B33]'
                                }`}
                              >
                                {applicant.name}
                              </div>
                              <div
                                className={`text-[11px] truncate transition-colors ${
                                  isDark ? 'text-slate-300' : 'text-slate-500'
                                }`}
                              >
                                {applicant.email}
                              </div>
                              {(app.status === 'Diterima' || app.status === 'Ditolak') && (
                                <div className="mt-1">
                                  <StatusBadge status={app.status} />
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Right: Queue # + Star + 2x2 Action Buttons */}
                          <div className="flex flex-col items-end gap-1.5 shrink-0">
                            <span
                              className={`text-xs font-extrabold leading-none ${
                                isDark ? 'text-white' : 'text-[#C83E5E]'
                              }`}
                            >
                              #{app.queueNumber}
                            </span>

                            <div className="flex items-center gap-1.5">
                              {/* Shortlist Star */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleShortlist(app.id);
                                }}
                                className={`w-7 h-7 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
                                  app.isShortlisted
                                    ? 'border-amber-400 bg-amber-50 text-amber-400'
                                    : isDark
                                    ? 'border-white/50 bg-transparent text-white hover:border-amber-400 hover:text-amber-400'
                                    : 'border-slate-400 bg-white text-slate-400 hover:border-amber-400 hover:text-amber-400'
                                }`}
                                title="Tandai Shortlist / Favorit"
                              >
                                <Star
                                  className={`w-3.5 h-3.5 ${
                                    app.isShortlisted ? 'fill-amber-400 text-amber-400' : ''
                                  }`}
                                />
                              </button>

                              {/* Action Buttons: Profil (full width spanning Terima..Tolak) + Terima & Tolak */}
                              <div className="grid grid-cols-2 gap-1">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setHoveredApplicantAppId(null);
                                    setViewingApplicant(applicant);
                                  }}
                                  className={`col-span-2 w-full px-2.5 py-1 rounded-md text-[10px] font-bold text-center transition-colors cursor-pointer ${
                                    isDark
                                      ? 'bg-white text-[#232B33] hover:bg-slate-200'
                                      : 'bg-slate-200 text-[#232B33] hover:bg-slate-300'
                                  }`}
                                >
                                  Profil
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onUpdateStatus(app.id, 'Diterima');
                                  }}
                                  className="px-2.5 py-1 rounded-md text-[10px] font-bold border border-emerald-600 bg-emerald-600 hover:bg-emerald-700 hover:border-emerald-700 text-white transition-colors cursor-pointer"
                                >
                                  Terima
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setHoveredApplicantAppId(null);
                                    openRejectModal(app);
                                  }}
                                  className={`px-2.5 py-1 rounded-md text-[10px] font-bold border transition-colors cursor-pointer ${
                                    isDark
                                      ? 'bg-red-600 border-red-600 text-white hover:bg-red-700 hover:border-red-700'
                                      : 'bg-red-50 text-red-700 border-red-400 hover:bg-red-600 hover:border-red-600 hover:text-white'
                                  }`}
                                >
                                  Tolak
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Always-Visible Live Chat Panel (Matching 11.png & 12.png) */}
            <div className="lg:col-span-7 p-[2px] rounded-[24px] bg-gradient-to-r from-[#DF6A50] via-[#CC3E5F] to-[#B5186B] shadow-md">
              <div className="rounded-[22px] overflow-hidden flex flex-col h-[480px] bg-[#232B33]">
                {/* White Top Header */}
                <div className="shrink-0 bg-white px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="text-lg sm:text-xl font-extrabold text-[#C83E5E] shrink-0">
                      Live Chat
                    </span>
                    <span className="w-[1.5px] h-8 bg-slate-300 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-extrabold text-sm text-[#C83E5E] truncate">
                        {activeChatApplicant ? activeChatApplicant.name : 'Pilih Pelamar'}
                      </div>
                      <div className="text-[11px] font-medium text-[#DF6A50] truncate">
                        {activeChatApplicant
                          ? `${activeChatApplicant.email} • Antrean #${activeChatApp?.queueNumber}`
                          : 'Klik salah satu pelamar di sebelah kiri'}
                      </div>
                    </div>
                  </div>

                  {/* Green Video Call Button */}
                  {activeChatApp && (
                    <button
                      type="button"
                      onClick={() => onStartVideoCall(activeChatApp)}
                      className="w-9 h-9 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-sm transition-colors cursor-pointer shrink-0"
                      title="Mulai Video Call Interview"
                      aria-label="Mulai Video Call Interview"
                    >
                      <Video className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Dark Charcoal Chat Body */}
                <div className="flex-1 min-h-0 px-3 py-4 flex">
                  <div className="flex-1 overflow-y-auto px-3 pr-4 space-y-3 modal-scroll-dark">
                    {!activeChatApp || activeChatApp.messages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center px-6">
                        <MessagesSquare className="w-16 h-16 mb-3 text-slate-400/60" />
                        <p className="text-sm font-bold text-slate-200">Belum ada percakapan</p>
                        <p className="text-xs text-slate-400 mt-1 max-w-sm leading-relaxed">
                          Mulailah percakapan dengan pelamar yang telah dipilih (shortlist) untuk
                          membuka ruang diskusi.
                        </p>
                      </div>
                    ) : (
                      activeChatApp.messages.map((msg) => {
                        const isMine = msg.sender === 'hrd';
                        return (
                          <div
                            key={msg.id}
                            className={`animate-ios-bubble flex items-start gap-2.5 ${
                              isMine ? 'justify-end' : 'justify-start'
                            }`}
                          >
                            {!isMine && (
                              <div className="w-8 h-8 rounded-full bg-white text-[#232B33] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                                {activeChatApplicant
                                  ? getInitials(activeChatApplicant.name)
                                  : 'P'}
                              </div>
                            )}
                            <div
                              className={`max-w-[78%] rounded-xl px-4 py-2.5 text-sm shadow-sm bg-white text-[#232B33] ${
                                isMine ? 'rounded-tr-sm' : 'rounded-tl-sm'
                              }`}
                            >
                              <p className="leading-relaxed">{msg.text}</p>
                              <div className="flex items-center justify-end gap-1 text-[10px] mt-1 text-slate-400">
                                <span>{msg.time}</span>
                                <CheckCheck className="w-3.5 h-3.5 text-sky-500" />
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Bottom Input Bar */}
                <div className="shrink-0 bg-[#232B33] border-t border-[#C83E5E]/70 px-5 py-3.5">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!activeChatApp || !hrdChatInput.trim()) return;
                      onSendMessage(activeChatApp.id, hrdChatInput);
                      setHrdChatInput('');
                    }}
                    style={CHAT_INPUT_BORDER}
                    className="flex items-center gap-2 rounded-full pl-5 pr-1.5 py-1.5"
                  >
                    <input
                      type="text"
                      disabled={!activeChatApp}
                      value={hrdChatInput}
                      onChange={(e) => setHrdChatInput(e.target.value)}
                      placeholder={
                        activeChatApp ? 'Ketik pesan' : 'Pilih pelamar untuk mulai chat'
                      }
                      className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none disabled:opacity-50"
                    />
                    <button
                      type="submit"
                      disabled={!activeChatApp}
                      className="w-9 h-9 rounded-full bg-white hover:bg-rose-50 text-[#DF6A50] flex items-center justify-center shrink-0 transition-transform hover:scale-105 ios-press cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label="Kirim pesan ke pelamar"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pop-up 1: Detail Profil Pelamar (Matching Canva 13.png, with gradient outer stroke) */}
        {viewingApplicant && (
          <div
            onClick={() => setViewingApplicant(null)}
            className="fixed inset-0 m-0 z-50 bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-ios-backdrop"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[660px] max-h-[85vh] p-[2px] rounded-[28px] bg-gradient-to-r from-[#DF6A50] via-[#CC3E5F] to-[#B5186B] shadow-[0_24px_70px_rgba(15,23,42,0.45)] flex flex-col animate-ios-modal"
            >
              <div className="w-full flex-1 min-h-0 rounded-[26px] overflow-hidden flex flex-col bg-transparent">
                {/* Fixed Dark Charcoal Header */}
                <div className="shrink-0 bg-[#232B33] text-white px-6 sm:px-8 py-6 rounded-t-[26px] flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                      Detail Profil Pelamar
                    </h3>
                    <p className="text-sm font-medium text-[#DF6A50] mt-1">
                      {selectedJob.title}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewingApplicant(null)}
                    className="p-2 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer shrink-0"
                    aria-label="Tutup pop-up detail profil pelamar"
                  >
                    <X className="w-5 h-5 stroke-[2.5]" />
                  </button>
                </div>

                {/* White Scrollable Body */}
                <div className="flex-1 min-h-0 bg-white rounded-b-[26px] px-3 sm:px-4 py-4 flex">
                  <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-2 pr-4 sm:pr-5 space-y-5 modal-scroll-inner">
                    <div>
                      <span className="text-xs text-slate-500 block">Nama Lengkap :</span>
                      <h4 className="text-2xl sm:text-3xl font-extrabold text-[#232B33] mt-0.5">
                        {viewingApplicant.name}
                      </h4>
                    </div>

                    {/* Stacked Contact Details */}
                    <div className="space-y-2.5 text-sm text-slate-600">
                      <div className="flex items-start gap-3">
                        <MapPin className="w-4 h-4 text-[#DF6A50] mt-0.5 shrink-0" />
                        <span>{viewingApplicant.address}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Calendar className="w-4 h-4 text-[#DF6A50] shrink-0" />
                        <span>{viewingApplicant.birthPlaceDate}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="w-4 h-4 text-[#DF6A50] shrink-0" />
                        <span>{viewingApplicant.email}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="w-4 h-4 text-[#DF6A50] shrink-0" />
                        <span>{viewingApplicant.phone}</span>
                      </div>
                    </div>

                    {/* Dokumen Terlampir (dark hover flip per 13.png) */}
                    <div className="pt-1 pb-1">
                      <h5 className="font-bold text-sm text-[#232B33] mb-2.5">
                        Dokumen Terlampir
                      </h5>
                      <div className="space-y-2.5">
                        {[
                          { label: 'CV', value: viewingApplicant.documents.cv },
                          { label: 'Portofolio', value: viewingApplicant.documents.portfolio },
                          { label: 'Ijazah', value: viewingApplicant.documents.ijazah },
                        ].map((doc) => (
                          <button
                            key={doc.label}
                            type="button"
                            onClick={() => handleOpenApplicantDoc(doc.label, doc.value)}
                            style={{ border: '1.5px solid #232B33' }}
                            className="group w-full rounded-lg px-4 py-2.5 bg-white hover:bg-[#232B33] flex items-center justify-between gap-3 text-xs transition-colors duration-200 cursor-pointer"
                          >
                            <span className="inline-flex items-center gap-2.5 min-w-0 text-[#232B33] group-hover:text-white font-medium transition-colors">
                              <FileText className="w-4 h-4 text-[#DF6A50] shrink-0" />
                              <span className="truncate">
                                {doc.value || `Belum mengunggah ${doc.label}`}
                              </span>
                            </span>
                            <span className="font-bold text-[#C83E5E] group-hover:text-white shrink-0 transition-colors">
                              Buka
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Pop-up 2: Alasan Penolakan (Matching Canva 14.png & 15.png — NO pre-selected option!) */}
        {rejectingApp && (
          <div
            onClick={closeRejectModal}
            className="fixed inset-0 m-0 z-50 bg-slate-900/55 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-ios-backdrop"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[560px] max-h-[85vh] p-[2px] rounded-[28px] bg-gradient-to-r from-[#DF6A50] via-[#CC3E5F] to-[#B5186B] shadow-[0_24px_70px_rgba(15,23,42,0.45)] flex flex-col animate-ios-modal"
            >
              <div className="w-full flex-1 min-h-0 rounded-[26px] overflow-hidden flex flex-col bg-transparent">
                {/* Fixed Dark Charcoal Header */}
                <div className="shrink-0 bg-[#232B33] text-white px-6 sm:px-8 py-6 rounded-t-[26px] flex items-center justify-between gap-4">
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                    Alasan Penolakan
                  </h3>
                  <button
                    type="button"
                    onClick={closeRejectModal}
                    className="p-2 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer shrink-0"
                    aria-label="Tutup pop-up alasan penolakan"
                  >
                    <X className="w-5 h-5 stroke-[2.5]" />
                  </button>
                </div>

                {/* White Scrollable Body */}
                <div className="flex-1 min-h-0 bg-white rounded-b-[26px] px-3 sm:px-4 py-4 flex">
                  <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-2 pr-4 sm:pr-5 space-y-4 modal-scroll-inner">
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Pilih alasan cepat agar pelamar mendapatkan kejelasan status secara
                      profesional.
                    </p>

                    {/* Radio Options: Initially NONE selected; turns RED only when clicked */}
                    <div className="space-y-2.5">
                      {REJECTION_OPTIONS.map((tpl) => {
                        const isSelected = selectedTemplate === tpl;
                        return (
                          <button
                            key={tpl}
                            type="button"
                            onClick={() => setSelectedTemplate(tpl)}
                            className={`w-full text-left flex items-center gap-3 px-3.5 py-2.5 rounded-lg border text-xs transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-red-50 border-red-400 text-red-900 font-bold'
                                : 'bg-white border-slate-500 text-[#232B33] hover:bg-slate-50 font-medium'
                            }`}
                          >
                            <span
                              className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                                isSelected ? 'border-red-600' : 'border-[#232B33]'
                              }`}
                            >
                              {isSelected && (
                                <span className="w-2 h-2 rounded-full bg-red-600" />
                              )}
                            </span>
                            <span>{tpl}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Catatan Tambahan */}
                    <div className="pt-1">
                      <label className="block text-sm font-extrabold text-[#232B33] mb-1.5">
                        Catatan Tambahan (Opsional)
                      </label>
                      <textarea
                        rows={3}
                        value={customRejectNote}
                        onChange={(e) => setCustomRejectNote(e.target.value)}
                        placeholder="Contohnya : Tetap semangat yaa!!!"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-500 text-xs sm:text-sm text-[#232B33] placeholder:text-slate-400 focus:border-[#C83E5E] focus:ring-1 focus:ring-[#DF6A50]/40 focus:outline-none transition-colors resize-none"
                      />
                    </div>

                    {/* Footer Buttons: Batal & Kirim */}
                    <div className="flex justify-end gap-3 pt-1 pb-1">
                      <button
                        type="button"
                        onClick={closeRejectModal}
                        className="px-5 py-2.5 rounded-lg bg-[#D8DBDF] hover:bg-slate-300 text-[#232B33] text-xs font-extrabold transition-colors cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={confirmReject}
                        className="px-7 py-2.5 rounded-lg bg-[#FF0015] hover:bg-red-700 text-white text-xs font-extrabold shadow-sm transition-colors cursor-pointer"
                      >
                        Kirim
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // ============================================================================
  // DEFAULT HRD VIEW: TWO FRAMED PANELS (Canva 7.png & 8.png — preserved!)
  // ============================================================================
  const isPostPanelActive = isPostPanelHovered || isPostPanelFocused || isWorkTypeOpen;

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Framed Panel: Posting Lowongan */}
      <section
        onMouseEnter={() => setIsPostPanelHovered(true)}
        onMouseLeave={() => setIsPostPanelHovered(false)}
        onFocusCapture={() => setIsPostPanelFocused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsPostPanelFocused(false);
          }
        }}
        style={isPostPanelActive ? PANEL_BORDER_ACTIVE : PANEL_BORDER_DEFAULT}
        className="lg:col-span-5 rounded-[26px] flex flex-col max-h-[calc(100vh-175px)] min-h-[540px] overflow-hidden transition-all duration-200"
      >
        <div className="shrink-0 px-6 pt-6 pb-3">
          <h2 className="text-2xl font-extrabold text-[#232B33] leading-tight">
            Posting Lowongan
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Pastikan lowongan sudah terisi dengan benar
          </p>
        </div>

        <div className="flex-1 min-h-0 px-3 pb-5 flex">
          <form
            onSubmit={handleUploadJob}
            className="flex-1 overflow-y-auto px-3 pr-4 py-2 space-y-4 text-sm modal-scroll-inner flex flex-col justify-between"
          >
            <div className="space-y-4">
              {/* Judul Posisi */}
              <div>
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Judul Posisi*
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh : Backend Engineer"
                  className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#232B33]/65 bg-white text-sm text-[#232B33] placeholder:text-slate-400 focus:border-[#C83E5E] focus:ring-1 focus:ring-[#DF6A50]/35 focus:outline-none transition-colors"
                />
              </div>

              {/* Deskripsi Singkat */}
              <div>
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Deskripsi Singkat*
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan tanggung jawab dan detail pekerjaan yang akan dilakukan serta persyaratan pekerjaan"
                  className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#232B33]/65 bg-white text-sm text-[#232B33] placeholder:text-slate-400 focus:border-[#C83E5E] focus:ring-1 focus:ring-[#DF6A50]/35 focus:outline-none transition-colors resize-none"
                />
              </div>

              {/* Gaji Min & Gaji Max — stepper arrows appear ONLY when clicked/focused */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                    Gaji Min*
                  </label>
                  <div className="group flex items-center rounded-[10px] border border-[#232B33]/65 bg-white focus-within:border-[#C83E5E] focus-within:ring-1 focus-within:ring-[#DF6A50]/35 transition-colors overflow-hidden">
                    <span className="pl-3 pr-1 text-xs font-semibold text-[#232B33] shrink-0">
                      Rp
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="500000"
                      value={salaryMin}
                      onChange={(e) => setSalaryMin(e.target.value)}
                      placeholder="0"
                      className="w-full py-2 pr-2 text-xs sm:text-sm text-[#232B33] placeholder:text-slate-400 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <StepperArrows
                      onIncrement={() => stepSalary(salaryMin, setSalaryMin, 1000000)}
                      onDecrement={() => stepSalary(salaryMin, setSalaryMin, -1000000)}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                    Gaji Max*
                  </label>
                  <div className="group flex items-center rounded-[10px] border border-[#232B33]/65 bg-white focus-within:border-[#C83E5E] focus-within:ring-1 focus-within:ring-[#DF6A50]/35 transition-colors overflow-hidden">
                    <span className="pl-3 pr-1 text-xs font-semibold text-[#232B33] shrink-0">
                      Rp
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="500000"
                      value={salaryMax}
                      onChange={(e) => setSalaryMax(e.target.value)}
                      placeholder="0"
                      className="w-full py-2 pr-2 text-xs sm:text-sm text-[#232B33] placeholder:text-slate-400 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <StepperArrows
                      onIncrement={() => stepSalary(salaryMax, setSalaryMax, 1000000)}
                      onDecrement={() => stepSalary(salaryMax, setSalaryMax, -1000000)}
                    />
                  </div>
                </div>
              </div>

              {/* Tipe Pekerjaan (Custom Dropdown) & Waktu Lowongan (Hari) */}
              <div className="grid grid-cols-2 gap-3">
                <div ref={workTypeRef} className="relative">
                  <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                    Tipe Pekerjaan
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsWorkTypeOpen((prev) => !prev)}
                    className={`w-full px-3 py-2 rounded-[10px] border text-xs sm:text-sm text-left bg-white flex items-center justify-between transition-colors cursor-pointer focus:outline-none ${
                      isWorkTypeOpen
                        ? 'border-[#C83E5E] ring-1 ring-[#DF6A50]/35 text-[#232B33]'
                        : 'border-[#232B33]/65 text-[#232B33] hover:border-[#232B33]'
                    }`}
                  >
                    <span>{workType}</span>
                    {isWorkTypeOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#C83E5E]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#232B33]" />
                    )}
                  </button>

                  {isWorkTypeOpen && (
                    <div className="animate-ios-dropdown mt-1.5 rounded-[10px] border border-[#C83E5E] bg-transparent shadow-md overflow-hidden z-20 relative">
                      {WORK_TYPES.map((option, idx) => {
                        const isSelected = workType === option;
                        const cornerClass =
                          idx === 0
                            ? 'rounded-t-[9px]'
                            : idx === WORK_TYPES.length - 1
                            ? 'rounded-b-[9px]'
                            : '';
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => {
                              setWorkType(option);
                              setIsWorkTypeOpen(false);
                            }}
                            className={`block w-full px-3 py-2 text-left text-xs sm:text-sm transition-colors cursor-pointer focus:outline-none ${cornerClass} ${
                              isSelected
                                ? 'bg-[#232B33] text-white font-semibold'
                                : 'bg-white text-[#232B33] hover:bg-[#232B33] hover:text-white'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                    Waktu Lowongan (Hari)
                  </label>
                  <div className="group flex items-center rounded-[10px] border border-[#232B33]/65 bg-white focus-within:border-[#C83E5E] focus-within:ring-1 focus-within:ring-[#DF6A50]/35 transition-colors overflow-hidden">
                    <input
                      type="number"
                      min="1"
                      value={expiryDays}
                      onChange={(e) => setExpiryDays(e.target.value)}
                      placeholder="0"
                      className="w-full pl-3 py-2 text-xs sm:text-sm text-[#232B33] placeholder:text-slate-400 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="pr-2.5 group-focus-within:pr-1.5 text-xs text-slate-500 shrink-0">
                      Hari
                    </span>
                    <StepperArrows
                      onIncrement={() => stepDays(1)}
                      onDecrement={() => stepDays(-1)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#232B33] hover:bg-gradient-to-r hover:from-[#DF6A50] hover:to-[#B5186B] text-white font-bold text-sm shadow-sm transition-all ios-press cursor-pointer"
              >
                Upload Lowongan
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Right Framed Panel: Riwayat Lowongan */}
      <section
        onMouseEnter={() => setIsHistoryPanelHovered(true)}
        onMouseLeave={() => setIsHistoryPanelHovered(false)}
        style={isHistoryPanelHovered ? PANEL_BORDER_ACTIVE : PANEL_BORDER_DEFAULT}
        className="lg:col-span-7 rounded-[26px] flex flex-col max-h-[calc(100vh-175px)] min-h-[540px] overflow-hidden transition-all duration-200"
      >
        <div className="shrink-0 px-6 pt-6 pb-3">
          <h2 className="text-2xl font-extrabold text-[#232B33] leading-tight">
            Riwayat Lowongan ({jobs.length})
          </h2>
        </div>

        <div className="flex-1 min-h-0 px-3 pb-5 flex">
          <div className="flex-1 overflow-y-auto px-3 pr-4 py-2 space-y-3.5 modal-scroll-inner">
            {jobs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 text-sm p-8">
                Belum ada lowongan yang diposting. Gunakan formulir di sebelah kiri untuk membuat
                lowongan baru.
              </div>
            ) : (
              jobs.map((job) => {
                const count = applications.filter((a) => a.jobId === job.id).length;
                const shortlistCount = applications.filter(
                  (a) => a.jobId === job.id && a.isShortlisted
                ).length;
                const isCardHovered = hoveredJobCardId === job.id;

                return (
                  <div
                    key={job.id}
                    onMouseEnter={() => setHoveredJobCardId(job.id)}
                    onMouseLeave={() =>
                      setHoveredJobCardId((curr) => (curr === job.id ? null : curr))
                    }
                    onClick={() => {
                      setHoveredJobCardId(null);
                      setIsHistoryPanelHovered(false);
                      setActiveChatAppId(null);
                      setHoveredApplicantAppId(null);
                      setSelectedJobId(job.id);
                    }}
                    style={isCardHovered ? JOB_CARD_BORDER_HOVER : JOB_CARD_BORDER_DEFAULT}
                    className="group rounded-[14px] px-5 py-4 transition-all duration-200 ios-press cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3
                          className={`font-bold text-base leading-snug transition-colors ${
                            isCardHovered ? 'text-white' : 'text-[#232B33]'
                          }`}
                        >
                          {job.title}
                        </h3>
                        <div
                          className={`text-xs mt-0.5 transition-colors ${
                            isCardHovered ? 'text-slate-300' : 'text-slate-600'
                          }`}
                        >
                          {job.workType} › {formatRupiah(job.salaryMin)} -{' '}
                          {formatRupiah(job.salaryMax)}
                        </div>
                      </div>
                      {job.status === 'Ditutup' && <StatusBadge status={job.status} />}
                    </div>

                    <div
                      className={`pt-3 mt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs transition-colors ${
                        isCardHovered ? 'border-white/25' : 'border-[#232B33]/35'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <span
                          title={`${count} Pelamar`}
                          className={`inline-flex items-center gap-1.5 font-bold transition-colors ${
                            isCardHovered ? 'text-white' : 'text-[#232B33]'
                          }`}
                        >
                          <Users className="w-4 h-4 shrink-0" />
                          <span>{count}</span>
                        </span>
                        <span
                          title={`${shortlistCount} Shortlist`}
                          className={`inline-flex items-center gap-1.5 font-bold transition-colors ${
                            isCardHovered ? 'text-white' : 'text-[#232B33]'
                          }`}
                        >
                          <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
                          <span>{shortlistCount}</span>
                        </span>
                      </div>

                      <span
                        className={`font-bold inline-flex items-center gap-0.5 transition-colors ${
                          isCardHovered ? 'text-white' : 'text-[#232B33]'
                        }`}
                      >
                        Kelola Pelamar
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
