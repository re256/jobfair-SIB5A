'use client';

import { FileText, Home, User } from 'lucide-react';
import { useJobFair } from '@/app/components/context/JobFairContext';

export function PelamarBottomDock() {
  const { workerTab, setWorkerTab, applications, workerProfile, isWorkerProfileComplete } =
    useJobFair();

  const myAppCount = applications.filter((a) => a.applicantId === workerProfile.id).length;

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30">
      <nav
        aria-label="Navigasi Dashboard Pelamar"
        className="animate-ios-dock bg-white/95 rounded-full p-1.5 shadow-[0_12px_35px_rgba(35,43,51,0.18)] border border-slate-200/90 flex items-center gap-1 sm:gap-1.5"
      >
        {/* Home */}
        <button
          type="button"
          onClick={() => setWorkerTab('home')}
          title="Beranda — Lowongan & Perusahaan"
          className={`relative flex items-center justify-center gap-2 h-10 px-3.5 sm:px-4 rounded-full text-xs font-bold transition-[color,background-color,transform] duration-200 ios-press cursor-pointer ${
            workerTab === 'home'
              ? 'bg-[#DF6A50] text-white shadow-xs'
              : 'text-[#232B33] hover:bg-slate-100 hover:text-[#DF6A50]'
          }`}
        >
          <Home
            className={`w-4 h-4 shrink-0 ${workerTab === 'home' ? 'text-white' : 'text-[#DF6A50]'}`}
          />
          <span>Beranda</span>
        </button>

        {/* Kelola Lamaran */}
        <button
          type="button"
          onClick={() => setWorkerTab('applications')}
          title="Kelola Lamaran & Live Chat"
          className={`relative flex items-center justify-center gap-2 h-10 px-3.5 sm:px-4 rounded-full text-xs font-bold transition-[color,background-color,transform] duration-200 ios-press cursor-pointer ${
            workerTab === 'applications'
              ? 'bg-[#DF6A50] text-white shadow-xs'
              : 'text-[#232B33] hover:bg-slate-100 hover:text-[#DF6A50]'
          }`}
        >
          <FileText
            className={`w-4 h-4 shrink-0 ${
              workerTab === 'applications' ? 'text-white' : 'text-[#DF6A50]'
            }`}
          />
          <span>Lamaran</span>
          {myAppCount > 0 && (
            <span
              className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] leading-4 font-bold rounded-full ${
                workerTab === 'applications'
                  ? 'bg-white/25 text-white'
                  : 'bg-[#DF6A50] text-white'
              }`}
            >
              {myAppCount}
            </span>
          )}
        </button>

        {/* Profil Pelamar */}
        <button
          type="button"
          onClick={() => setWorkerTab('profile')}
          title="Profil Pelamar"
          className={`relative flex items-center justify-center gap-2 h-10 px-3.5 sm:px-4 rounded-full text-xs font-bold transition-[color,background-color,transform] duration-200 ios-press cursor-pointer ${
            workerTab === 'profile'
              ? 'bg-[#DF6A50] text-white shadow-xs'
              : 'text-[#232B33] hover:bg-slate-100 hover:text-[#DF6A50]'
          }`}
        >
          <User
            className={`w-4 h-4 shrink-0 ${
              workerTab === 'profile' ? 'text-white' : 'text-[#DF6A50]'
            }`}
          />
          <span>Profil</span>
          {!isWorkerProfileComplete && (
            <span
              className="w-2 h-2 rounded-full bg-amber-400 ring-2 ring-white shrink-0"
              title="Profil belum lengkap"
            />
          )}
        </button>
      </nav>
    </div>
  );
}
