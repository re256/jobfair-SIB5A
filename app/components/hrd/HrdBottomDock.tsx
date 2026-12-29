'use client';

import { FileText, Power, User } from 'lucide-react';
import { useJobFair } from '@/app/components/context/JobFairContext';

export function HrdBottomDock() {
  const {
    hrdTab,
    setHrdTab,
    isCompanyProfileComplete,
    hrdOnline,
    setHrdOnline,
    showToast,
  } = useJobFair();

  const handleToggleOnline = () => {
    const nextOnline = !hrdOnline;
    setHrdOnline(nextOnline);
    showToast(
      nextOnline
        ? 'Status HRD sekarang ONLINE (terlihat oleh pelamar)'
        : 'Status HRD sekarang OFFLINE',
      'info'
    );
  };

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30">
      <nav
        aria-label="Navigasi Dashboard Perusahaan"
        className="animate-ios-dock bg-white/95 rounded-full p-1.5 shadow-[0_12px_35px_rgba(35,43,51,0.18)] border border-slate-200/90 flex items-center gap-1 sm:gap-1.5"
      >
        {/* Kelola Lowongan */}
        <button
          type="button"
          onClick={() => setHrdTab('jobs')}
          title="Kelola Lowongan"
          className={`relative flex items-center justify-center gap-2 h-10 px-3.5 sm:px-4 rounded-full text-xs font-bold transition-[color,background-color,transform] duration-200 ios-press cursor-pointer ${
            hrdTab === 'jobs'
              ? 'bg-[#DF6A50] text-white shadow-xs'
              : 'text-[#232B33] hover:bg-slate-100 hover:text-[#DF6A50]'
          }`}
        >
          <FileText
            className={`w-4 h-4 shrink-0 ${hrdTab === 'jobs' ? 'text-white' : 'text-[#DF6A50]'}`}
          />
          <span>Lowongan</span>
        </button>

        {/* Profil Perusahaan */}
        <button
          type="button"
          onClick={() => setHrdTab('profile')}
          title="Profil Perusahaan"
          className={`relative flex items-center justify-center gap-2 h-10 px-3.5 sm:px-4 rounded-full text-xs font-bold transition-[color,background-color,transform] duration-200 ios-press cursor-pointer ${
            hrdTab === 'profile'
              ? 'bg-[#DF6A50] text-white shadow-xs'
              : 'text-[#232B33] hover:bg-slate-100 hover:text-[#DF6A50]'
          }`}
        >
          <User
            className={`w-4 h-4 shrink-0 ${hrdTab === 'profile' ? 'text-white' : 'text-[#DF6A50]'}`}
          />
          <span>Profil</span>
          {!isCompanyProfileComplete && (
            <span
              className="w-2 h-2 rounded-full bg-amber-400 ring-2 ring-white shrink-0"
              title="Profil perusahaan belum lengkap"
            />
          )}
        </button>

        {/* Visual Divider separating Page Tabs from Live Status Toggle */}
        <span aria-hidden="true" className="w-px h-6 bg-slate-200 mx-0.5 sm:mx-1 shrink-0" />

        {/* Live Status Toggle: Online / Offline (Solid colors) */}
        <button
          type="button"
          onClick={handleToggleOnline}
          title={
            hrdOnline
              ? 'Status HRD: ONLINE (klik untuk Offline — auto-offline saat tab ditutup)'
              : 'Status HRD: OFFLINE (klik untuk Online)'
          }
          className={`relative flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-full text-xs font-bold shadow-xs transition-[background-color,transform] duration-200 ios-press cursor-pointer ${
            hrdOnline
              ? 'bg-[#16A34A] hover:bg-[#15803D] text-white'
              : 'bg-[#334155] hover:bg-[#1E293B] text-white'
          }`}
        >
          <Power className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
          <span>{hrdOnline ? 'Online' : 'Offline'}</span>
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              hrdOnline ? 'bg-white animate-pulse' : 'bg-slate-400'
            }`}
          />
        </button>
      </nav>
    </div>
  );
}
