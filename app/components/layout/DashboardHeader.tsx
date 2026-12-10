'use client';

import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeftRight } from 'lucide-react';
import { useJobFair } from '@/app/components/context/JobFairContext';
import { JobfairLogoMark } from '@/app/components/ui/JobfairLogoMark';

export function DashboardHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { setWorkerTab, setHrdTab, resetNavigationState } = useJobFair();

  const isHrd = pathname?.startsWith('/dashboard/hrd');
  const role = isHrd ? 'hrd' : 'worker';

  const handleSwitchRole = () => {
    if (role === 'worker') {
      router.push('/dashboard/hrd');
    } else {
      router.push('/dashboard/pelamar');
    }
  };

  return (
    <header className="shrink-0 w-full z-30 bg-[#232B33] text-white shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left: Clean Coral J Brand Mark Only (Identical for Pelamar & Perusahaan) */}
        <button
          type="button"
          onClick={() => {
            if (role === 'worker') {
              setWorkerTab('home');
            } else {
              setHrdTab('jobs');
            }
          }}
          className="flex items-center shrink-0 cursor-pointer group focus:outline-none"
          aria-label="JOBFAIR Home"
          title="JOBFAIR"
        >
          <JobfairLogoMark className="w-7 h-8 group-hover:scale-105 transition-transform" />
        </button>

        {/* Right: Role Switcher + Minimalist "Keluar" Button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSwitchRole}
            className="inline-flex items-center justify-center gap-1.5 sm:min-w-[186px] px-4 py-2 rounded-full text-xs sm:text-sm font-bold text-white bg-white/10 border border-white/15 hover:bg-gradient-to-r hover:from-[#DF6A50] hover:to-[#B5186B] hover:border-transparent transition-all duration-200 ios-press cursor-pointer focus:outline-none"
            title="Uji integrasi dua arah tanpa kehilangan data"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              Ganti ke {role === 'worker' ? 'Perusahaan' : 'Pelamar'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              resetNavigationState();
              router.push('/login');
            }}
            className="px-5 py-2 rounded-full text-sm font-bold text-white bg-transparent hover:bg-white hover:text-[#C83E5E] hover:shadow-sm transition-all duration-200 ios-press cursor-pointer focus:outline-none"
            title="Keluar ke halaman Login"
          >
            Keluar
          </button>
        </div>
      </div>
    </header>
  );
}
