'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  CheckCheck,
  CheckCircle2,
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
  getUnreadCount: (appId: string) => number;
  onMarkChatRead: (appId: string) => void;
  onStartVideoCall: (app: Application) => void;
  showToast: (message: string, type?: ToastType) => void;
  goToCompanyProfile: () => void;
}

const WORK_TYPES: WorkType[] = ['Hybrid', 'Remote', 'Onsite'];
const REJECTION_OPTIONS: string[] = [...REJECTION_TEMPLATES, 'Lainnya'];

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
        className="text-[#DF6A50] hover:text-[#C8563D] leading-none p-0.5 cursor-pointer"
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
        className="text-[#DF6A50] hover:text-[#C8563D] leading-none p-0.5 cursor-pointer"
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
  const trimmed = name.trim();
  if (!trimmed) return 'P';
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function parseNumericInput(raw: string): number {
  const digits = raw.replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

function formatThousandsInput(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(digits));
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
  getUnreadCount,
  onMarkChatRead,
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

  // Selected Job Detail State
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [applicantFilter, setApplicantFilter] = useState<'Semua' | 'Shortlist'>('Semua');
  const [viewingApplicant, setViewingApplicant] = useState<WorkerProfile | null>(null);
  const [activeChatAppId, setActiveChatAppId] = useState<string | null>(null);
  const [hrdChatInput, setHrdChatInput] = useState<string>('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Accept Confirmation Modal State
  const [acceptingApp, setAcceptingApp] = useState<Application | null>(null);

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
        if (acceptingApp) {
          setAcceptingApp(null);
        } else if (rejectingApp) {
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
  }, [acceptingApp, rejectingApp, viewingApplicant]);

  const selectedJob = jobs.find((j) => j.id === selectedJobId);
  const activeChatMessageCount = activeChatAppId
    ? applications.find((a) => a.id === activeChatAppId)?.messages.length ?? 0
    : 0;

  useEffect(() => {
    if (!activeChatAppId) return;
    onMarkChatRead(activeChatAppId);
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeChatAppId, activeChatMessageCount, onMarkChatRead]);

  const confirmAccept = () => {
    if (!acceptingApp) return;
    onUpdateStatus(acceptingApp.id, 'Diterima');
    setAcceptingApp(null);
  };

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
    const base = parseNumericInput(current);
    const next = Math.max(0, base + delta);
    setter(next > 0 ? formatThousandsInput(String(next)) : '');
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
    const parsedMin = parseNumericInput(salaryMin);
    const parsedMax = parseNumericInput(salaryMax);
    if (!title.trim() || !description.trim() || !parsedMin || !parsedMax) {
      showToast('Mohon lengkapi semua kolom lowongan termasuk rentang gaji.', 'warning');
      return;
    }

    if (parsedMin > parsedMax) {
      showToast('Gaji minimal tidak boleh lebih besar dari gaji maksimal.', 'warning');
      return;
    }

    const newJob: Job = {
      id: `job-${Date.now()}`,
      companyId: hrdCompany.id,
      title: title.trim(),
      description: description.trim(),
      salaryMin: parsedMin,
      salaryMax: parsedMax,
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
    showToast('Lowongan baru berhasil dipublikasikan ke beranda Pelamar!', 'success');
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
              }}
              className="inline-flex items-center gap-2 text-[#DF6A50] hover:text-[#C8563D] transition-colors cursor-pointer group"
              title="Kembali ke Kelola Lowongan"
              aria-label="Kembali ke Kelola Lowongan"
            >
              <BackDoorIcon className="w-7 h-7 group-hover:-translate-x-0.5 transition-transform" />
            </button>
          </div>

          {/* Clean Dark Editorial Job Detail Banner (no gradient stroke) */}
          <div className="rounded-2xl bg-[#1E252D] border border-slate-800 px-6 py-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 text-white">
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
              <div className="group flex items-center gap-2 bg-[#2E3843] px-3 py-1.5 rounded-lg border border-[#475569] text-xs text-white">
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

              {/* Tutup Lowongan / Buka Lowongan Button (Solid high-contrast colors) */}
              <button
                type="button"
                onClick={() => handleToggleJobStatus(selectedJob.id)}
                className={`w-[136px] h-[36px] inline-flex items-center justify-center rounded-lg text-xs font-bold shadow-xs transition-colors ios-press cursor-pointer shrink-0 ${
                  selectedJob.status === 'Dibuka'
                    ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white'
                    : 'bg-[#16A34A] hover:bg-[#15803D] text-white'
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
                      className={`px-3.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        applicantFilter === tab
                          ? 'bg-[#232B33] text-white shadow-xs'
                          : 'bg-white border border-slate-300 text-[#232B33] hover:bg-slate-100'
                      }`}
                    >
                      {tab === 'Shortlist' ? '★ Shortlist' : 'Semua'}
                    </button>
                  ))}
                </div>
              </div>

              {displayedApplicants.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
                  Belum ada pelamar pada filter ini.
                </div>
              ) : (
                <div className="lg:max-h-[436px] lg:overflow-y-auto pr-1.5 space-y-3 modal-scroll-inner">
                  {displayedApplicants.map((app) => {
                    const applicant = getApplicantById(app.applicantId);
                    const isSelected = activeChatApp?.id === app.id;
                    const unreadCount = isSelected ? 0 : getUnreadCount(app.id);
                    const isFinalized = app.status === 'Diterima' || app.status === 'Ditolak';

                    return (
                      <div
                        key={app.id}
                        onClick={() => setActiveChatAppId(app.id)}
                        className={`rounded-2xl p-3.5 bg-white transition-[border-color,box-shadow] duration-200 cursor-pointer ${
                          isSelected
                            ? 'border-2 border-[#DF6A50] shadow-sm'
                            : 'border border-slate-200 hover:border-slate-300 hover:shadow-xs'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2.5">
                          {/* Left: Avatar + Name + Email */}
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div
                              className={`w-12 h-12 rounded-xl font-extrabold text-sm flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? 'bg-[#DF6A50] text-white'
                                  : 'bg-[#232B33] text-white'
                              }`}
                            >
                              {getInitials(applicant.name)}
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-sm leading-snug truncate text-[#232B33]">
                                {applicant.name}
                              </div>
                              <div className="text-[11px] truncate text-slate-500">
                                {applicant.email}
                              </div>
                              {(app.status === 'Diterima' || app.status === 'Ditolak') && (
                                <div className="mt-1">
                                  <StatusBadge status={app.status} />
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Right: Queue # + Unread Badge + Star + 2x2 Action Buttons */}
                          <div className="flex flex-col items-end gap-1.5 shrink-0">
                            <div className="flex items-center gap-1.5">
                              {unreadCount > 0 && (
                                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] leading-4 font-bold bg-[#DF6A50] text-white shadow-xs whitespace-nowrap">
                                  {unreadCount} baru
                                </span>
                              )}
                              <span className="inline-flex items-center text-xs leading-4 font-extrabold text-[#DF6A50]">
                                #{app.queueNumber}
                              </span>
                            </div>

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
                                    ? 'border-[#F59E0B] bg-[#F59E0B] text-white'
                                    : 'border-slate-300 bg-white text-slate-400 hover:border-[#F59E0B] hover:text-[#F59E0B]'
                                }`}
                                title="Tandai Shortlist / Favorit"
                              >
                                <Star
                                  className={`w-3.5 h-3.5 ${
                                    app.isShortlisted ? 'fill-white text-white' : ''
                                  }`}
                                />
                              </button>

                              {/* Action Buttons: Profil (full width spanning Terima..Tolak) + Terima & Tolak */}
                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setViewingApplicant(applicant);
                                  }}
                                  className="col-span-2 w-full px-2.5 py-1 rounded-md text-[10px] font-bold text-center bg-slate-200 text-[#232B33] hover:bg-slate-300 transition-colors cursor-pointer"
                                >
                                  Profil
                                </button>
                                <button
                                  type="button"
                                  disabled={isFinalized}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setAcceptingApp(app);
                                  }}
                                  title={
                                    isFinalized
                                      ? `Keputusan final: ${app.status}`
                                      : 'Terima pelamar untuk posisi ini'
                                  }
                                  className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-colors ${
                                    isFinalized
                                      ? app.status === 'Diterima'
                                        ? 'bg-[#15803D] text-white cursor-not-allowed'
                                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                      : 'bg-[#16A34A] hover:bg-[#15803D] text-white cursor-pointer'
                                  }`}
                                >
                                  {app.status === 'Diterima' ? 'Diterima' : 'Terima'}
                                </button>
                                <button
                                  type="button"
                                  disabled={isFinalized}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openRejectModal(app);
                                  }}
                                  title={
                                    isFinalized
                                      ? `Keputusan final: ${app.status}`
                                      : 'Tolak pelamar dengan alasan transparan'
                                  }
                                  className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-colors ${
                                    isFinalized
                                      ? app.status === 'Ditolak'
                                        ? 'bg-[#B91C1C] text-white cursor-not-allowed'
                                        : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                      : 'bg-[#DC2626] hover:bg-[#B91C1C] text-white cursor-pointer'
                                  }`}
                                >
                                  {app.status === 'Ditolak' ? 'Ditolak' : 'Tolak'}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Column: Unified Clean Light Live Chat Panel */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden flex flex-col h-[480px]">
              {/* Top Header */}
              <div className="shrink-0 bg-white px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="text-base sm:text-lg font-extrabold text-[#232B33] shrink-0">
                    Live Chat
                  </span>
                  <span className="w-px h-7 bg-slate-200 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[#DF6A50] truncate">
                      {activeChatApplicant ? activeChatApplicant.name : 'Pilih Pelamar'}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 truncate">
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
                    className="w-9 h-9 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer shrink-0"
                    title="Mulai Video Call Interview"
                    aria-label="Mulai Video Call Interview"
                  >
                    <Video className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Calm Light Chat Body (#F8FAFC) */}
              <div className="flex-1 min-h-0 bg-[#F8FAFC] overflow-y-auto px-5 py-4 space-y-3 modal-scroll-inner">
                {!activeChatApp || activeChatApp.messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center px-6">
                    <MessagesSquare className="w-14 h-14 mb-3 text-slate-300" />
                    <p className="text-sm font-bold text-[#232B33]">Belum ada percakapan</p>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm leading-relaxed">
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
                          <div className="w-8 h-8 rounded-full bg-[#232B33] text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                            {activeChatApplicant
                              ? getInitials(activeChatApplicant.name)
                              : 'P'}
                          </div>
                        )}
                        <div
                          className={`max-w-[78%] rounded-xl px-4 py-2.5 text-sm shadow-xs ${
                            isMine
                              ? 'bg-[#DF6A50] text-white rounded-tr-sm'
                              : 'bg-white border border-slate-200 text-[#232B33] rounded-tl-sm'
                          }`}
                        >
                          <p className="leading-relaxed">{msg.text}</p>
                          <div
                            className={`flex items-center justify-end gap-1 text-[10px] mt-1 ${
                              isMine ? 'text-white/80' : 'text-slate-400'
                            }`}
                          >
                            <span>{msg.time}</span>
                            {isMine && <CheckCheck className="w-3.5 h-3.5 text-white/90" />}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Bottom Input Bar */}
              <div className="shrink-0 bg-white border-t border-slate-200 px-5 py-3.5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!activeChatApp || !hrdChatInput.trim()) return;
                    onSendMessage(activeChatApp.id, hrdChatInput);
                    setHrdChatInput('');
                  }}
                  className="flex items-center gap-2 rounded-full border border-slate-300 bg-[#F8FAFC] focus-within:border-[#DF6A50] focus-within:bg-white pl-4 pr-1.5 py-1.5 transition-colors"
                >
                  <input
                    type="text"
                    disabled={!activeChatApp}
                    value={hrdChatInput}
                    onChange={(e) => setHrdChatInput(e.target.value)}
                    placeholder={
                      activeChatApp ? 'Ketik pesan...' : 'Pilih pelamar untuk mulai chat'
                    }
                    className="flex-1 bg-transparent text-sm text-[#232B33] placeholder:text-slate-400 focus:outline-none disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={!activeChatApp}
                    className="w-9 h-9 rounded-full bg-[#DF6A50] hover:bg-[#C8563D] text-white flex items-center justify-center shrink-0 transition-colors ios-press cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed"
                    aria-label="Kirim pesan ke pelamar"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* Pop-up 1: Detail Profil Pelamar (Clean Modal without Gradient Border) */}
        {viewingApplicant && (
          <div
            onClick={() => setViewingApplicant(null)}
            className="fixed inset-0 m-0 z-50 bg-slate-950/65 flex items-center justify-center p-4 sm:p-6 animate-ios-backdrop"
          >
            <div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[620px] max-h-[85vh] rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col animate-ios-modal"
            >
              {/* Clean Light Header */}
              <div className="shrink-0 bg-[#F8FAFC] border-b border-slate-200 px-6 sm:px-7 py-5 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#232B33] leading-tight">
                    Detail Profil Pelamar
                  </h3>
                  <p className="text-sm font-semibold text-[#DF6A50] mt-1">
                    {selectedJob.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingApplicant(null)}
                  className="p-2 rounded-full hover:bg-slate-200/80 text-slate-500 hover:text-[#232B33] transition-colors cursor-pointer shrink-0"
                  aria-label="Tutup pop-up detail profil pelamar"
                >
                  <X className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>

              {/* White Scrollable Body */}
              <div className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-7 py-5 space-y-5 modal-scroll-inner">
                <div>
                  <span className="text-xs text-slate-500 block">Nama Lengkap</span>
                  <h4 className="text-xl sm:text-2xl font-extrabold text-[#232B33] mt-0.5">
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

                {/* Dokumen Terlampir */}
                <div className="pt-1 pb-1">
                  <h5 className="font-bold text-sm text-[#232B33] mb-2.5">
                    Dokumen Terlampir
                  </h5>
                  <div className="space-y-2">
                    {[
                      { label: 'CV', value: viewingApplicant.documents.cv },
                      { label: 'Portofolio', value: viewingApplicant.documents.portfolio },
                      { label: 'Ijazah', value: viewingApplicant.documents.ijazah },
                    ].map((doc) => (
                      <button
                        key={doc.label}
                        type="button"
                        onClick={() => handleOpenApplicantDoc(doc.label, doc.value)}
                        className="group w-full rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-[#232B33] hover:border-[#232B33] px-4 py-2.5 flex items-center justify-between gap-3 text-xs transition-colors duration-200 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2.5 min-w-0 text-[#232B33] group-hover:text-white font-medium transition-colors">
                          <FileText className="w-4 h-4 text-[#DF6A50] group-hover:text-[#F3A593] shrink-0" />
                          <span className="truncate">
                            {doc.value || `Belum mengunggah ${doc.label}`}
                          </span>
                        </span>
                        <span className="font-bold text-[#DF6A50] group-hover:text-white shrink-0 transition-colors">
                          Buka
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Pop-up 2: Alasan Penolakan (Clean Modal without Gradient Border) */}
        {rejectingApp && (
          <div
            onClick={closeRejectModal}
            className="fixed inset-0 m-0 z-50 bg-slate-950/65 flex items-center justify-center p-4 sm:p-6 animate-ios-backdrop"
          >
            <div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[540px] max-h-[85vh] rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col animate-ios-modal"
            >
              {/* Clean Light Header */}
              <div className="shrink-0 bg-[#F8FAFC] border-b border-slate-200 px-6 sm:px-7 py-5 flex items-center justify-between gap-4">
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#232B33] leading-tight">
                  Alasan Penolakan
                </h3>
                <button
                  type="button"
                  onClick={closeRejectModal}
                  className="p-2 rounded-full hover:bg-slate-200/80 text-slate-500 hover:text-[#232B33] transition-colors cursor-pointer shrink-0"
                  aria-label="Tutup pop-up alasan penolakan"
                >
                  <X className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>

              {/* White Scrollable Body */}
              <div className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-7 py-5 space-y-4 modal-scroll-inner">
                <p className="text-sm text-slate-600 leading-relaxed">
                  Pilih alasan cepat agar pelamar mendapatkan kejelasan status secara
                  profesional.
                </p>

                {/* Radio Options: Initially NONE selected; turns RED only when clicked */}
                <div className="space-y-2">
                  {REJECTION_OPTIONS.map((tpl) => {
                    const isSelected = selectedTemplate === tpl;
                    return (
                      <button
                        key={tpl}
                        type="button"
                        onClick={() => setSelectedTemplate(tpl)}
                        className={`w-full text-left flex items-center gap-3 px-3.5 py-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B] font-bold'
                            : 'bg-white border-slate-300 text-[#232B33] hover:bg-slate-50 font-medium'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                            isSelected ? 'border-[#DC2626]' : 'border-slate-400'
                          }`}
                        >
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-[#DC2626]" />
                          )}
                        </span>
                        <span>{tpl}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Catatan Tambahan */}
                <div className="pt-1">
                  <label className="block text-xs font-bold text-[#232B33] mb-1.5">
                    Catatan Tambahan (Opsional)
                  </label>
                  <textarea
                    rows={3}
                    value={customRejectNote}
                    onChange={(e) => setCustomRejectNote(e.target.value)}
                    placeholder="Contoh: Terima kasih atas waktu Anda, kami sangat mengapresiasi portofolio yang dikirimkan."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm text-[#232B33] placeholder:text-slate-400 focus:border-[#DF6A50] focus:ring-1 focus:ring-[#DF6A50]/30 focus:outline-none transition-colors resize-none"
                  />
                </div>

                {/* Footer Buttons: Batal & Kirim */}
                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={closeRejectModal}
                    className="px-5 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-[#232B33] text-xs font-bold transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={confirmReject}
                    className="px-7 py-2.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    Kirim
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Pop-up 3: Konfirmasi Terima Pelamar (Clean Modal without Gradient Border) */}
        {acceptingApp && (() => {
          const acceptingApplicant = getApplicantById(acceptingApp.applicantId);
          return (
            <div
              onClick={() => setAcceptingApp(null)}
              className="fixed inset-0 m-0 z-50 bg-slate-950/65 flex items-center justify-center p-4 sm:p-6 animate-ios-backdrop"
            >
              <div
                role="dialog"
                aria-modal="true"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[460px] rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col animate-ios-modal"
              >
                {/* Clean Light Header */}
                <div className="shrink-0 bg-[#F8FAFC] border-b border-slate-200 px-6 py-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                    <h3 className="text-lg font-extrabold text-[#232B33] leading-tight">
                      Konfirmasi Penerimaan
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAcceptingApp(null)}
                    className="p-1.5 rounded-full hover:bg-slate-200/80 text-slate-500 hover:text-[#232B33] transition-colors cursor-pointer shrink-0"
                    aria-label="Tutup konfirmasi penerimaan"
                  >
                    <X className="w-5 h-5 stroke-[2.5]" />
                  </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-4">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Apakah Anda yakin ingin menerima{' '}
                    <span className="font-bold text-[#232B33]">{acceptingApplicant.name}</span>{' '}
                    (Antrean #{acceptingApp.queueNumber}) untuk posisi{' '}
                    <span className="font-bold text-[#232B33]">{selectedJob.title}</span>?
                  </p>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                    Status lamaran akan berubah menjadi <span className="font-bold text-[#16A34A]">Diterima</span>{' '}
                    secara final dan langsung terlihat di dashboard pelamar.
                  </div>
                  <div className="flex justify-end gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setAcceptingApp(null)}
                      className="px-5 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-[#232B33] text-xs font-bold transition-colors cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={confirmAccept}
                      className="px-6 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold shadow-xs transition-colors ios-press cursor-pointer"
                    >
                      Ya, Terima Pelamar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </>
    );
  }

  // ============================================================================
  // DEFAULT HRD VIEW: TWO CLEAN FRAMED PANELS (no nested scroll trap, calm hover)
  // ============================================================================
  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Left Framed Panel: Posting Lowongan */}
      <section className="lg:col-span-5 rounded-[26px] border border-slate-200 bg-white shadow-[0_8px_28px_rgba(35,43,51,0.06)] focus-within:border-[#DF6A50]/65 transition-colors p-6">
        <div className="mb-5">
          <h2 className="text-2xl font-extrabold text-[#232B33] leading-tight">
            Posting Lowongan
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Pastikan lowongan sudah terisi dengan benar
          </p>
        </div>

        <form onSubmit={handleUploadJob} className="space-y-4 text-sm">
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
                placeholder="Contoh: Backend Engineer"
                className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#232B33]/65 bg-white text-sm text-[#232B33] placeholder:text-slate-400 focus:border-[#DF6A50] focus:ring-1 focus:ring-[#DF6A50]/35 focus:outline-none transition-colors"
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
                className="w-full px-3.5 py-2.5 rounded-[10px] border border-[#232B33]/65 bg-white text-sm text-[#232B33] placeholder:text-slate-400 focus:border-[#DF6A50] focus:ring-1 focus:ring-[#DF6A50]/35 focus:outline-none transition-colors resize-none"
              />
            </div>

            {/* Gaji Min & Gaji Max — formatted with Indonesian thousand separators */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#232B33] mb-1.5">
                  Gaji Min*
                </label>
                <div className="group flex items-center rounded-[10px] border border-[#232B33]/65 bg-white focus-within:border-[#DF6A50] focus-within:ring-1 focus-within:ring-[#DF6A50]/35 transition-colors overflow-hidden">
                  <span className="pl-3 pr-1 text-xs font-semibold text-[#232B33] shrink-0">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={salaryMin}
                    onChange={(e) => setSalaryMin(formatThousandsInput(e.target.value))}
                    placeholder="8.000.000"
                    className="w-full py-2 pr-2 text-xs sm:text-sm text-[#232B33] placeholder:text-slate-400 focus:outline-none"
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
                <div className="group flex items-center rounded-[10px] border border-[#232B33]/65 bg-white focus-within:border-[#DF6A50] focus-within:ring-1 focus-within:ring-[#DF6A50]/35 transition-colors overflow-hidden">
                  <span className="pl-3 pr-1 text-xs font-semibold text-[#232B33] shrink-0">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={salaryMax}
                    onChange={(e) => setSalaryMax(formatThousandsInput(e.target.value))}
                    placeholder="12.000.000"
                    className="w-full py-2 pr-2 text-xs sm:text-sm text-[#232B33] placeholder:text-slate-400 focus:outline-none"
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
                      ? 'border-[#DF6A50] ring-1 ring-[#DF6A50]/35 text-[#232B33]'
                      : 'border-[#232B33]/65 text-[#232B33] hover:border-[#232B33]'
                  }`}
                >
                  <span>{workType}</span>
                  {isWorkTypeOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#DF6A50]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#232B33]" />
                  )}
                </button>

                {isWorkTypeOpen && (
                  <div className="animate-ios-dropdown absolute left-0 top-full mt-1.5 w-full rounded-[10px] border border-[#DF6A50] bg-transparent shadow-md overflow-hidden z-20">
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
                <div className="group flex items-center rounded-[10px] border border-[#232B33]/65 bg-white focus-within:border-[#DF6A50] focus-within:ring-1 focus-within:ring-[#DF6A50]/35 transition-colors overflow-hidden">
                  <input
                    type="number"
                    min="1"
                    value={expiryDays}
                    onChange={(e) => setExpiryDays(e.target.value)}
                    placeholder="14"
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
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#232B33] hover:bg-[#DF6A50] text-white font-bold text-sm shadow-xs transition-colors ios-press cursor-pointer"
            >
              Upload Lowongan
            </button>
          </div>
        </form>
      </section>

      {/* Right Framed Panel: Riwayat Lowongan */}
      <section className="lg:col-span-7 rounded-[26px] border border-slate-200 bg-white shadow-[0_8px_28px_rgba(35,43,51,0.06)] p-6 flex flex-col">
        <div className="mb-4">
          <h2 className="text-2xl font-extrabold text-[#232B33] leading-tight">
            Riwayat Lowongan ({jobs.length})
          </h2>
        </div>

        <div className="lg:max-h-[620px] lg:overflow-y-auto pr-1.5 space-y-3.5 modal-scroll-inner">
          {jobs.length === 0 ? (
            <div className="py-16 flex flex-col items-center justify-center text-center text-slate-400 text-sm">
              Belum ada lowongan yang diposting. Gunakan formulir di sebelah kiri untuk membuat
              lowongan baru.
            </div>
          ) : (
            jobs.map((job) => {
              const count = applications.filter((a) => a.jobId === job.id).length;
              const shortlistCount = applications.filter(
                (a) => a.jobId === job.id && a.isShortlisted
              ).length;

              return (
                <div
                  key={job.id}
                  onClick={() => {
                    setActiveChatAppId(null);
                    setSelectedJobId(job.id);
                  }}
                  className="group rounded-[14px] border border-slate-200 bg-white hover:border-[#DF6A50]/75 hover:bg-orange-50/40 hover:shadow-md px-5 py-4 transition-[background-color,border-color,box-shadow,transform] duration-200 ios-press cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-bold text-base leading-snug text-[#232B33] group-hover:text-[#DF6A50] transition-colors">
                        {job.title}
                      </h3>
                      <div className="text-xs mt-0.5 text-slate-500">
                        {job.workType} • {formatRupiah(job.salaryMin)} -{' '}
                        {formatRupiah(job.salaryMax)}
                      </div>
                    </div>
                    {job.status === 'Ditutup' && <StatusBadge status={job.status} />}
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-4">
                      <span
                        title={`${count} Pelamar`}
                        className="inline-flex items-center gap-1.5 font-bold text-[#232B33]"
                      >
                        <Users className="w-4 h-4 text-slate-500 shrink-0" />
                        <span>{count}</span>
                      </span>
                      <span
                        title={`${shortlistCount} Shortlist`}
                        className="inline-flex items-center gap-1.5 font-bold text-[#232B33]"
                      >
                        <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
                        <span>{shortlistCount}</span>
                      </span>
                    </div>

                    <span className="font-bold text-[#232B33] group-hover:text-[#DF6A50] inline-flex items-center gap-0.5 transition-colors">
                      Kelola Pelamar
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
