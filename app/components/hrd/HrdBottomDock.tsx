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
        className="animate-ios-dock bg-white/95 backdrop-blur-md rounded-full px-4 py-2 shadow-[0_12px_35px_rgba(35,43,51,0.22)] border border-slate-200/80 flex items-center gap-3 sm:gap-5"
      >
        {/* Kelola Lowongan */}
        <button
          type="button"
          onClick={() => setHrdTab('jobs')}
          title="Kelola Lowongan"
          className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-200 ios-press cursor-pointer ${
            hrdTab === 'jobs'
              ? 'bg-gradient-to-r from-[#DF6A50] to-[#B5186B] text-white shadow-md scale-105'
              : 'text-[#DF6A50] hover:bg-rose-50 hover:scale-105'
          }`}
        >
          <FileText className="w-5 h-5" />
          <span className="sr-only">Kelola Lowongan</span>
        </button>

        {/* Profil Perusahaan */}
        <button
          type="button"
          onClick={() => setHrdTab('profile')}
          title="Profil Perusahaan"
          className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-200 ios-press cursor-pointer ${
            hrdTab === 'profile'
              ? 'bg-gradient-to-r from-[#DF6A50] to-[#B5186B] text-white shadow-md scale-105'
              : 'text-[#DF6A50] hover:bg-rose-50 hover:scale-105'
          }`}
        >
          <User className="w-5 h-5" />
          {!isCompanyProfileComplete && (
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 border-2 border-white absolute top-1 right-1" />
          )}
          <span className="sr-only">Profil Perusahaan</span>
        </button>

        {/* Power Toggle: Online (Coral per 8.png) / Offline (Dark Charcoal per 7.png) */}
        <button
          type="button"
          onClick={handleToggleOnline}
          title={
            hrdOnline
              ? 'Status: ONLINE (klik untuk Offline — auto-offline saat tab ditutup)'
              : 'Status: OFFLINE (klik untuk Online)'
          }
          className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-200 ios-press cursor-pointer ${
            hrdOnline
              ? 'text-[#DF6A50] hover:bg-rose-50 hover:scale-105'
              : 'text-[#232B33] hover:bg-slate-100 hover:scale-105'
          }`}
        >
          <Power className="w-5 h-5 stroke-[2.6]" />
          <span
            className={`w-2.5 h-2.5 rounded-full border-2 border-white absolute top-1.5 right-1.5 ${
              hrdOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
            }`}
          />
          <span className="sr-only">
            {hrdOnline ? 'Status Online' : 'Status Offline'}
          </span>
        </button>
      </nav>
    </div>
  );
}
