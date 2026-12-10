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
        className="animate-ios-dock bg-white/95 backdrop-blur-md rounded-full px-4 py-2 shadow-[0_12px_35px_rgba(35,43,51,0.22)] border border-slate-200/80 flex items-center gap-3 sm:gap-5"
      >
        {/* Home */}
        <button
          type="button"
          onClick={() => setWorkerTab('home')}
          title="Home — Lowongan & Perusahaan"
          className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-200 ios-press cursor-pointer ${
            workerTab === 'home'
              ? 'bg-gradient-to-r from-[#DF6A50] to-[#B5186B] text-white shadow-md scale-105'
              : 'text-[#DF6A50] hover:bg-rose-50 hover:scale-105'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="sr-only">Home</span>
        </button>

        {/* Kelola Lamaran */}
        <button
          type="button"
          onClick={() => setWorkerTab('applications')}
          title="Kelola Lamaran & Live Chat"
          className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-200 ios-press cursor-pointer ${
            workerTab === 'applications'
              ? 'bg-gradient-to-r from-[#DF6A50] to-[#B5186B] text-white shadow-md scale-105'
              : 'text-[#DF6A50] hover:bg-rose-50 hover:scale-105'
          }`}
        >
          <FileText className="w-5 h-5" />
          {myAppCount > 0 && (
            <span
              className={`absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white ${
                workerTab === 'applications'
                  ? 'bg-[#232B33] text-white'
                  : 'bg-[#B5186B] text-white'
              }`}
            >
              {myAppCount}
            </span>
          )}
          <span className="sr-only">Kelola Lamaran</span>
        </button>

        {/* Profil Pekerja */}
        <button
          type="button"
          onClick={() => setWorkerTab('profile')}
          title="Profil Pelamar"
          className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-200 ios-press cursor-pointer ${
            workerTab === 'profile'
              ? 'bg-gradient-to-r from-[#DF6A50] to-[#B5186B] text-white shadow-md scale-105'
              : 'text-[#DF6A50] hover:bg-rose-50 hover:scale-105'
          }`}
        >
          <User className="w-5 h-5" />
          {!isWorkerProfileComplete && (
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 border-2 border-white absolute top-1 right-1" />
          )}
          <span className="sr-only">Profil</span>
        </button>
      </nav>
    </div>
  );
}
